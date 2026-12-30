// Exercise the real static bundle under its public path. Only use sample data.
import assert from 'node:assert/strict'
import { mkdir, readFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

const csp = (await readFile('public/_headers', 'utf8')).match(/^ +Content-Security-Policy: (.+)$/m)[1]
const server = process.env.VOYRA_URL ? null : await preview({
  preview: { host: '127.0.0.1', port: 0, headers: { 'Content-Security-Policy': csp } },
})
const base = process.env.VOYRA_URL || 'http://127.0.0.1:' + server.httpServer.address().port + '/'
const path = new URL('/huhst/', base).href
const out = 'output/playwright/huhst/' + (server ? 'local' : 'live')
let browser
try {
  await mkdir(out, { recursive: true })
  browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'zh-CN',
  })
  const page = await context.newPage()
  page.setDefaultTimeout(server ? 10000 : 35000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  const card = page.locator('#panel-products [data-card-id=huhst]')
  const button = name => page.getByRole('button', { name, exact: true }).first()
  await page.goto(new URL('?style=classic', base).href, { waitUntil: 'domcontentloaded' })
  await card.scrollIntoViewIfNeeded()
  await page.locator('[data-card-id=huhst][data-card-visible]').waitFor()
  assert.equal(await card.getAttribute('href'), '/huhst/')
  assert.equal(await card.getAttribute('target'), null)
  assert.match(await card.innerText(), /人文日课/)
  await card.screenshot({ path: out + '/card.png', animations: 'disabled' })
  await card.tap()
  await page.waitForURL(path, { waitUntil: 'domcontentloaded' })
  await button('先看示例').waitFor()
  await page.screenshot({ path: out + '/home.png', animations: 'disabled' })
  const ready = await page.evaluate(async () => {
    const timeout = new Promise(resolve => setTimeout(() => resolve(null), 12000))
    const sw = await Promise.race([navigator.serviceWorker.ready, timeout])
    return sw?.scope
  })
  assert.equal(ready, path)
  await page.waitForFunction(() => navigator.serviceWorker.controller)
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
  const scenery = page.locator('[data-scenery]')
  assert.equal(await scenery.getAttribute('data-scenery'), 'gate')
  await button('更换校园风景').tap()
  await button('预览夜景').tap()
  await page.locator('.landscapeCard[data-night="true"]').waitFor()
  await page.screenshot({ path: out + '/gate-night.png', animations: 'disabled' })
  await page.locator('.sceneTabs').getByRole('button', { name: '图书馆' }).tap()
  await button('设为首页风景').tap()
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.locator('[data-scenery=library]').waitFor()
  await page.screenshot({ path: out + '/library.png', animations: 'disabled' })
  await button('更换校园风景').tap()
  await button('海园广场').tap()
  await button('设为首页风景').tap()
  await page.locator('[data-scenery=garden]').waitFor()
  await page.screenshot({ path: out + '/garden.png', animations: 'disabled' })
  await button('登录学校教务').tap()
  await page.getByText('登录后自动同步课表', { exact: true }).waitFor()
  await button('校内直连').tap()
  assert.equal(await button('校内直连').getAttribute('aria-pressed'), 'true')
  await button('校外 WebVPN').tap()
  await button('安装指南').tap()
  await page.getByText('启用课表同步助手', { exact: true }).waitFor()
  const helper = await page.getByRole('link', { name: '安装同步助手' }).getAttribute('href')
  assert.equal(helper, 'https://lxlrwxs.top/huhst/renwen-calendar.user.js')
  const scriptResponse = await page.request.get(new URL('renwen-calendar.user.js', page.url()).href)
  assert.equal(scriptResponse.status(), 200)
  assert.match(await scriptResponse.text(), /^\/\/ ==UserScript==/)
  await button('返回登录').tap()
  assert.equal(await page.locator('input[type=password],input[type=file]').count(), 0)
  await button('体验示例日程').tap()
  await button('退出示例').waitFor()
  await page.locator('nav').getByRole('button', { name: '课表' }).tap()
  await button('全屏课表').waitFor()
  await page.locator('.dayRow').waitFor()
  await button('整周').tap()
  await page.locator('.weekDigest').waitFor()
  await page.screenshot({ path: out + '/week.png', animations: 'disabled' })
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
  await context.setOffline(true)
  const offline = await page.reload({ waitUntil: 'domcontentloaded' })
  assert.ok(offline.fromServiceWorker())
  await page.locator('.brand').waitFor()
  await context.setOffline(false)
  await page.goBack({ waitUntil: 'domcontentloaded' })
  await card.waitFor()
  assert.equal(await page.evaluate(() => !!navigator.serviceWorker.controller), false)
  assert.deepEqual(errors, [])
  console.log('PASS', path, 'mobile card, landmarks, saved scenery, school routes, helper, demo week, offline reload and return to Voyra')
} finally {
  await browser?.close()
  server?.httpServer.close()
}
