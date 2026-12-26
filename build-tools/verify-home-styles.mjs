// Run after npm run build. Exercise each draw deterministically on the local server.
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { homeStyles } from '../src/lib/home-themes.js'

const server = process.env.VOYRA_URL ? null : await preview({ preview: { host: '127.0.0.1', port: 0 } })
const base = process.env.VOYRA_URL || 'http://127.0.0.1:' + server.httpServer.address().port + '/'
const styles = Object.keys(homeStyles)
const original = {
  classic: '.vr-person-frame.is-ready',
  coast: '.vr-coast.is-ready',
  ink: '.ink-hero[data-painted=true]',
}
let browser
try {
  browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
  for (const width of [320, 390, 768, 1440, 1895]) {
    const mobile = width < 640
    const page = await browser.newPage({
      viewport: { width, height: width === 1895 ? 999 : 880 }, isMobile: mobile, hasTouch: mobile,
      serviceWorkers: 'allow', reducedMotion: 'reduce',
    })
    const errors = []
    const emblems = new Set()
    const images = []
    page.on('request', req => {
      const { pathname } = new URL(req.url())
      if (/^\/hero\/(editions\/|voyra-person-|voyra-ink\.|coast-).*\.webp$/.test(pathname)) images.push(pathname)
    })
    page.on('pageerror', err => errors.push(err.message))
    await page.route('**/*', route => {
      const r = route.request()
      return r.url().startsWith(base) && r.method() === 'GET' ? route.continue() : route.abort()
    })
    // Reload gets the same draw, so the manual selection must survive via session state.
    await page.addInitScript(count => {
      const index = Number(new URL(location.href).searchParams.get('draw'))
      Math.random = () => (index + .5) / count
    }, styles.length)
    const picker = page.locator('.home-switch')
    const treasure = picker.getByRole('button', { name: '百宝囊，随机换个风格', exact: true })
    const select = (from, to) => {
      const remaining = styles.filter(name => name !== from)
      assert.ok(remaining.includes(to), 'Invalid draw ' + from + ' to ' + to)
      return page.evaluate(n => { Math.random = () => n }, (remaining.indexOf(to) + .5) / remaining.length)
    }
    async function check(id) {
      await page.locator(original[id] ?? '.vr-' + id + ' .edition-hero h1').waitFor()
      assert.equal(await page.locator('html').getAttribute('data-voyra-style'), id)
      assert.equal(await page.locator('.vr-home').count(), 1)
      assert.equal(await picker.locator('button').count(), 1)
      assert.equal(await picker.locator('[aria-pressed]').count(), 0)
      assert.equal(await treasure.getAttribute('data-palette'), id)
      assert.ok(await treasure.isVisible())
      assert.equal(await page.locator('.vr-tab.is-active').getAttribute('id'), 'work-tab-skills')
      const bounds = await treasure.evaluate(button => {
        const { left, right, width, height } = button.getBoundingClientRect()
        const controls = [...document.querySelectorAll('.vr-top :is(.vr-brand, button, a)')]
          .filter(el => el.getClientRects().length).map(el => el.getBoundingClientRect())
        return Math.abs(left + right - innerWidth) <= 2 && Math.abs(width - height) <= 1 && width >= 44 &&
          controls.every((a, i) => a.left >= -1 && a.right <= innerWidth + 1 && controls.slice(i + 1).every(b =>
            Math.min(a.right, b.right) - Math.max(a.left, b.left) <= 1 ||
            Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) <= 1))
      })
      assert.ok(bounds, id + ' header at ' + width)
    }
    // Start each style via the random entry point, without a preview override.
    for (const [index, first] of styles.entries()) {
      images.length = 0
      await page.goto(base + '?draw=' + index + '#/?tab=skills')
      await check(first)
      emblems.add(await treasure.locator('.treasure-emblem').innerHTML())
      if (original[first]) {
        assert.ok(images.every(path => !path.includes('/editions/')), first + ' loaded another edition')
      } else {
        const img = page.locator('.edition-hero img.edition-art')
        const path = await img.evaluate(async el => {
          await el.decode()
          return new URL(el.currentSrc).pathname
        })
        assert.equal(path, '/hero/editions/' + first + (mobile ? '-mobile' : '') + '.webp')
        assert.deepEqual(images, [path], first + ' should only request the visible hero at ' + width)
      }
      const next = styles.find(id => id !== first)
      await select(first, next)
      await treasure.press('Enter')
      await check(next)
      if (original[first] || width === 390) {
        await page.reload()
        await check(next)
      }
      // Exercise the other end of the pool, including touch activation.
      const last = styles.filter(id => id !== next).at(-1)
      await select(next, last)
      if (mobile) await treasure.tap()
      else await treasure.click()
      await check(last)
    }
    assert.equal(emblems.size, styles.length, 'Every style needs its own draw button')
    // Every layout and view must expose the same destinations.
    await page.goto(base + '?draw=0')
    const products = ['api', 'timetable', 'voyraai-mall', 'health', 'opengym', 'huhst']
    const visibleProducts = () => page.locator('#panel-products [data-card-id]').evaluateAll(cards => cards.map(c => c.dataset.cardId))
    await page.waitForSelector('.vr-person-frame.is-ready')
    assert.deepEqual(await visibleProducts(), products)
    if (width === 1895) {
      const [text, portrait, selector] = await Promise.all(
        ['.vr-hero h1', '.vr-person-frame', '.home-switch'].map(s => page.locator(s).boundingBox()))
      assert.ok(text.y > selector.y + selector.height + 35 && text.y < 210)
      assert.ok(Math.abs(text.y - portrait.y) < 8 && portrait.y + portrait.height < 825)
    }
    await select('classic', 'coast')
    await treasure.click()
    await page.waitForSelector('.vr-gallery')
    assert.deepEqual(await visibleProducts(), products)
    await page.getByRole('button', { name: '动态演示列表' }).click()
    await page.waitForSelector('.vr-demo')
    assert.deepEqual(await visibleProducts(), products)
    await select('coast', 'ink')
    await treasure.click()
    await page.waitForSelector('.vr-ink .ink-hero')
    for (const element of ['h1', '.ink-words', '.ink-portrait']) {
      const box = await page.locator('.ink-hero ' + element).boundingBox()
      assert.ok(box && box.x >= -1 && box.x + box.width <= width + 1, 'ink ' + element + ' at ' + width)
    }
    assert.deepEqual(await visibleProducts(), products)
    assert.equal(await page.locator('.voyra-boot').count(), 0)
    assert.equal(await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length), 0)
    if (width === 390) {
      await page.goto(base + '?style=ink')
      await page.locator('.ink-hero[data-painted=true]').waitFor()
      assert.equal(new URL(page.url()).search, '')
      await page.reload()
      await page.locator('.ink-hero[data-painted=true]').waitFor()

      // With the remote hero files unavailable, the small bundled pictures stay visible.
      await page.route('**/hero/*.webp', r => r.abort())
      await page.goto(base + '?draw=0')
      await page.locator('.vr-person-motion').waitFor()
      assert.ok(await page.locator('.vr-person-motion').evaluate(el =>
        getComputedStyle(el).backgroundImage.includes('data:image/webp') &&
        [...el.querySelectorAll('img')].every(i => getComputedStyle(i).visibility === 'hidden')))
      await select('classic', 'coast')
      await treasure.click()
      await page.waitForFunction(() => {
        const preview = document.querySelector('.vr-coast-preview img')
        return preview?.currentSrc.startsWith('data:image/webp') && preview.naturalWidth > 0
      })
    }
    assert.deepEqual(errors, [])
    console.log(width + 'px passed ' + styles.length + ' entries, hero requests, draw buttons, tabs and reload')
    await page.close()
  }
} finally {
  await browser?.close()
  server?.httpServer.close()
}
