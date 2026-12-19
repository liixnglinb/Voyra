// Run against the production build. Keep all third-party destinations offline.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { preview } from 'vite';
import { CARD_BY_ID, SHOWCASE_GROUPS } from '../src/data/showcase-cards.js';

const csp = readFileSync(new URL('../public/_headers', import.meta.url), 'utf8')
  .match(/^ +Content-Security-Policy: (.+)$/m)[1];
const server = process.env.VOYRA_URL ? null : await preview({ preview: {
  host: '127.0.0.1', port: 0, headers: { 'Content-Security-Policy': csp, 'Cross-Origin-Opener-Policy': 'same-origin' },
} });
const base = new URL(process.env.VOYRA_URL || 'http://127.0.0.1:' + server.httpServer.address().port + '/');
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

async function verify(browser, width, style) {
  const mobile = width < 600;
  const context = await browser.newContext({ viewport: { width, height: 844 }, isMobile: mobile, hasTouch: mobile });
  context.setDefaultTimeout(server ? 9000 : 45000);
  const errors = [];
  const requests = [];
  context.on('page', p => p.on('pageerror', e => errors.push(e.message)));
  await context.route('**/*', async route => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.origin !== base.origin) {
      if (!req.isNavigationRequest()) return route.abort();
      requests.push([req.url(), req.headers().referer]);
      await pause(500);
      return route.fulfill({ contentType: 'text/html', body: '<title>External destination</title>' });
    }
    if (req.method() !== 'GET') return route.abort();
    // Hold the real route chunks past the minimum entrance time.
    if (/\/(ScheduleHub|HealthLog)-.*\.js$/.test(url.pathname)) await pause(1000);
    return route.continue();
  });
  const page = await context.newPage();
  await page.goto(base.href, { waitUntil: 'domcontentloaded' });
  const switcher = page.locator('.home-switch');
  const button = name => switcher.getByRole('button', { name });
  const settle = () => page.waitForFunction(() => !document.documentElement.hasAttribute('data-style-transition'));
  const pick = async name => {
    await button(name).click();
    await settle();
    assert.equal(await button(name).getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('.vr-home').count(), 1);
  };
  await pick(style === '经典' ? '海岸' : '经典');
  await button(style).click();
  await page.waitForFunction(() => document.getAnimations().some(a => a.animationName === 'voyra-reveal'));
  await settle();
  assert.equal(await button(style).evaluate(el => el === document.activeElement), true);
  await switcher.evaluate(el => {
    el.querySelector('[aria-pressed=false]').click();
    el.querySelector('[aria-pressed=true]').click();
  });
  await settle();
  assert.equal(await button(style).getAttribute('aria-pressed'), 'true');
  const card = id => page.locator('[data-card-id="' + id + '"]');
  if (style === '海岸') await page.locator('.vr-theme').click();
  const expected = style === '经典' ? 'classic' : 'night';
  for (const [group, ids] of Object.entries(SHOWCASE_GROUPS)) {
    await page.locator('#work-tab-' + group).click();
    for (const id of ids) {
      const item = CARD_BY_ID[id];
      const href = await card(id).evaluate(a => a.href);
      const popup = item.external && context.waitForEvent('page');
      if (mobile) await card(id).tap();
      else await card(id).click();
      const dest = popup ? await popup : page;
      const loader = dest.locator('[data-loading-card="' + id + '"]');
      await loader.waitFor();
      assert.equal(await loader.locator('strong').textContent(), item.name);
      assert.equal(await loader.getAttribute('data-theme'), expected);
      assert.equal(await loader.evaluate(el => el.getAnimations({ subtree: true })
        .some(a => a.animationName === 'voyra-orbit')), true);
      if (popup) {
        assert.equal(await dest.evaluate(() => window.opener === null && innerWidth === visualViewport.width), true);
      } else if (!item.staticPage) {
        await pause(490);
        assert.equal(await loader.isVisible(), true, 'loader must remain until the chunk arrives');
      }
      await dest.waitForURL(href, { waitUntil: 'domcontentloaded' });
      await loader.waitFor({ state: 'detached' });
      if (popup) {
        assert.deepEqual(requests.pop(), [item.href, undefined]);
        assert.equal(await dest.evaluate(() => window.opener), null);
        await dest.close();
      } else {
        await page.goBack({ waitUntil: 'domcontentloaded' });
        await switcher.waitFor();
      }
      assert.equal(await page.locator('[data-loading-card]').count(), 0);
    }
  }
  await page.locator('#work-tab-products').click();
  if (style === '海岸' && !mobile) await page.getByRole('button', { name: '动态演示列表' }).click();
  await card('opengym').press('Enter');
  await page.locator('[data-loading-card="opengym"]').waitFor();
  await page.keyboard.press('Escape');
  await pause(450);
  await switcher.waitFor();
  assert.equal(await page.locator('[data-loading-card]').count(), 0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await pick(style === '经典' ? '海岸' : '经典');
  assert.equal(await page.evaluate(() => document.getAnimations().some(a => a.animationName === 'voyra-reveal')), false);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.evaluate(() => { document.startViewTransition = undefined; });
  await pick(style);
  assert.deepEqual(errors, []);
  console.log(width + 'px ' + style + ' passed switching, all card destinations, return, cancel and fallback');
  await context.close();
}

let browser;
try {
  browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' });
  await Promise.all([verify(browser, 390, '经典'), verify(browser, 1440, '海岸')]);
} finally {
  await browser?.close();
  server?.httpServer.close();
}
