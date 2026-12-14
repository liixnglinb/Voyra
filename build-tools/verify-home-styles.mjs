// Run after npm run build. Test both sides of the random choice without relying on chance.
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const base = 'http://127.0.0.1:' + server.httpServer.address().port + '/'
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
    page.on('pageerror', err => errors.push(err.message))
    await page.route('**/*', route => {
      const r = route.request()
      return r.url().startsWith(base) && r.method() === 'GET' ? route.continue() : route.abort()
    })
    // Test only on our ephemeral local server. Reload gets the same draw, so a
    // manual switch to the other theme must survive it via session state.
    await page.addInitScript(() => {
      Math.random = () => location.search === '?low' ? 0.1 : 0.9
    })
    for (const [query, first, other] of [['low', '经典', '海岸'], ['high', '海岸', '经典']]) {
      await page.goto(base + '?' + query + '#/?tab=skills')
      const picker = page.getByRole('group', { name: '首页风格' })
      const button = name => picker.getByRole('button', { name })
      async function check(name) {
        await page.locator(name === '经典' ? '.vr-person-frame.is-ready' : '.vr-coast.is-ready').waitFor()
        assert.equal(await button(name).getAttribute('aria-pressed'), 'true')
        assert.equal(await page.locator('.vr-tab.is-active').getAttribute('id'), 'work-tab-skills')
        const bounds = await page.evaluate(() => {
          const rect = s => document.querySelector(s).getBoundingClientRect()
          const { left, right } = rect('.home-switch')
          return left >= rect('.vr-brand').right && right <= rect('.vr-actions,.vr-github').left &&
            Math.abs(left + right - innerWidth) <= 2
        })
        assert.ok(bounds, name + ' header at ' + width)
      }
      await check(first)
      await button(other).focus()
      await page.keyboard.press('Enter')
      await check(other)
      await page.reload()
      await check(other)
      await button(first).click()
      await check(first)
    }
    // The two layouts and both coast views must expose the same destinations.
    await page.goto(base + '?low')
    const products = ['api', 'timetable', 'voyraai-mall', 'health', 'opengym']
    const visibleProducts = () => page.locator('#panel-products [data-card-id]').evaluateAll(cards => cards.map(c => c.dataset.cardId))
    await page.waitForSelector('.vr-person-frame.is-ready')
    assert.deepEqual(await visibleProducts(), products)
    if (width === 1895) {
      const [text, portrait, selector] = await Promise.all(
        ['.vr-hero h1', '.vr-person-frame', '.home-switch'].map(s => page.locator(s).boundingBox()))
      assert.ok(text.y > selector.y + selector.height + 35 && text.y < 210)
      assert.ok(Math.abs(text.y - portrait.y) < 8 && portrait.y + portrait.height < 825)
    }
    await page.getByRole('button', { name: '海岸' }).click()
    await page.waitForSelector('.vr-gallery')
    assert.deepEqual(await visibleProducts(), products)
    await page.getByRole('button', { name: '动态演示列表' }).click()
    await page.waitForSelector('.vr-demo')
    assert.deepEqual(await visibleProducts(), products)
    assert.equal(await page.locator('.voyra-boot').count(), 0)
    assert.equal(await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length), 0)
    if (width === 390) {
      // With the remote hero files unavailable, the small bundled pictures stay visible.
      await page.route('**/hero/*.webp', r => r.abort())
      await page.goto(base + '?low')
      await page.locator('.vr-person-motion').waitFor()
      assert.ok(await page.locator('.vr-person-motion').evaluate(el =>
        getComputedStyle(el).backgroundImage.includes('data:image/webp') &&
        [...el.querySelectorAll('img')].every(i => getComputedStyle(i).visibility === 'hidden')))
      await page.getByRole('button', { name: '海岸' }).click()
      await page.waitForFunction(() => {
        const preview = document.querySelector('.vr-coast-preview img')
        return preview?.currentSrc.startsWith('data:image/webp') && preview.naturalWidth > 0
      })
    }
    assert.deepEqual(errors, [])
    console.log(width + 'px passed both entries, switching, tab state and reload')
    await page.close()
  }
} finally {
  await browser?.close()
  server.httpServer.close()
}
