// Use a fresh, temporary browser profile. All records and downloads stay in this profile.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

const csp = readFileSync(new URL('../../public/_headers', import.meta.url), 'utf8')
  .match(/^ +Content-Security-Policy: (.+)$/m)[1]
const server = process.env.VOYRA_URL ? null : await preview({ preview: {
  host: '127.0.0.1', port: 0, headers: { 'Content-Security-Policy': csp },
} })
const base = new URL(process.env.VOYRA_URL || 'http://127.0.0.1:' + server.httpServer.address().port + '/')
const gym = new URL('opengym/', base).href
const errors = []
let browser
try {
  browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
  const page = await browser.newPage({ viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true })
  if (!server) page.setDefaultTimeout(60000)
  page.on('pageerror', err => errors.push(err.message))
  page.on('request', req => {
    if (req.url().startsWith(gym + 'api/')) errors.push('Unexpected backend request ' + req.url())
  })
  const button = name => page.getByRole('button', { name, exact: true }).first()
  const tap = name => button(name).tap()
  const ready = async () => {
    await page.getByRole('heading', { name: 'openGym' }).waitFor()
    await page.locator('#boot').waitFor({ state: 'detached' })
  }
  const fits = async label => {
    const ok = await page.evaluate(() => [document.documentElement, document.body, ...document.querySelectorAll('.sheet')]
      .every(el => el.scrollWidth <= el.clientWidth + 1))
    assert.ok(ok, label + ' overflow')
  }
  const count = () => page.evaluate(() => JSON.parse(localStorage.gym_state_v1 || '{}').workouts?.length || 0)
  await page.goto(base.href + '#/?tab=products')
  const card = page.locator('#panel-products [data-card-id="opengym"]')
  await card.waitFor()
  assert.equal(await card.getAttribute('href'), '/opengym/')
  await card.tap()
  // The home card also has an openGym heading during the launch transition.
  await page.waitForURL(url => url.href.startsWith(gym))
  await ready()
  assert.ok(page.url().startsWith(gym))
  assert.ok(await page.locator('script[src^="./"], link[rel="modulepreload"], link[rel="stylesheet"]').count() <= 10,
    'Avoid loading a separate script per shared module on phones')
  assert.equal(await count(), 0)
  await fits('Home')
  await tap('选择训练模板')
  const sheet = page.getByRole('dialog', { name: '选择入门计划' })
  await sheet.waitFor()
  assert.equal(await sheet.getByRole('button', { name: /每周/ }).count(), 8)
  await fits('Templates')
  await page.keyboard.press('Escape')
  await sheet.waitFor({ state: 'detached' })
  for (const tab of ['计划', '统计', '动作库']) {
    await tap(tab)
    await page.getByRole('heading', { name: tab, exact: true }).first().waitFor()
    await fits(tab)
  }
  await page.getByText(/5632 个带动画的动作/).waitFor()
  await page.getByRole('textbox').first().fill('俯卧撑')
  await tap('俯卧撑 胸肌 · 自重')
  await page.waitForFunction(() => [...document.querySelectorAll('video')].some(v => v.videoWidth === 180 && v.currentTime > 0))
  await fits('Exercise detail')
  console.log('320px passed product entry, empty profile, templates, tabs, catalogue and playback')

  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(gym + '#/home')
  await ready()
  await tap('开始训练')
  await tap('添加动作')
  await page.getByRole('textbox').first().fill('俯卧撑')
  await tap('添加“俯卧撑”')
  const added = page.getByRole('button', { name: /已添加 1 个动作/ })
  await added.waitFor()
  await fits('Picker')
  const rect = await added.boundingBox()
  assert.ok(rect.y >= 0 && rect.y + rect.height <= 845, 'Quick-add action should be in view')
  await added.tap()
  await page.getByRole('checkbox', { name: '第 1 组完成' }).tap()
  await tap('跳过')
  await tap('结束')
  await tap('结束并保存')
  await tap('太棒了！')
  await ready()
  assert.equal(await count(), 1)
  await tap('本机数据与备份')
  const [download] = await Promise.all([page.waitForEvent('download'), tap('导出备份（JSON）')])
  assert.equal(JSON.parse(readFileSync(await download.path(), 'utf8')).workouts.length, 1)
  await tap('首页')
  await ready()
  await page.waitForFunction(() => navigator.serviceWorker.controller?.scriptURL === new URL('sw.js', location.href).href,
    null, { timeout: 90000 })
  await page.context().setOffline(true)
  await page.reload({ waitUntil: 'domcontentloaded' })
  await ready()
  assert.equal(await count(), 1)
  await page.getByText(/自由训练（已完成）/).waitFor()
  await tap('统计')
  await page.getByRole('heading', { name: '统计', exact: true }).first().waitFor()
  await tap('首页')
  await ready()
  await page.context().setOffline(false)
  await page.getByRole('link', { name: '返回 Voyra 产品' }).tap()
  await card.waitFor()
  assert.equal(await page.evaluate(() => navigator.serviceWorker.controller?.scriptURL || null), null)
  assert.deepEqual(errors, [])
  console.log('390px passed workout, rest timer, backup, offline reload and return to Voyra')
} finally {
  await browser?.close()
  server?.httpServer.close()
}
