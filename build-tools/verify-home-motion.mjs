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
const transitions = { classic: 'voyra-reveal', coast: 'voyra-wave', ink: 'voyra-ink' };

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
  // Use the same draw for the first switch and the double click. The two
  // chosen styles form a cycle at one end of the list with the current style removed.
  const other = style === 'coast' ? 'classic' : 'coast';
  const random = style === 'ink' ? 0.9 : 0.1;
  await page.goto(base.href + '?style=' + other, { waitUntil: 'domcontentloaded' });
  const switcher = page.locator('.home-switch');
  const treasure = switcher.getByRole('button', { name: /百宝囊/ });
  const settle = async target => {
    await page.waitForFunction(id => document.documentElement.dataset.voyraStyle === id &&
      !document.documentElement.hasAttribute('data-style-transition'), target);
    assert.equal(await treasure.getAttribute('data-palette'), target);
    assert.equal(await page.locator('.vr-home').count(), 1);
  };
  await settle(other);
  await page.evaluate(random => {
    Math.random = () => random;
    window.treasureEffects = new Set();
    document.addEventListener('animationstart', e => window.treasureEffects.add(e.animationName));
  }, random);
  if (mobile) await treasure.tap();
  else {
    await treasure.hover();
    await page.waitForFunction(() => window.treasureEffects.has('treasure-hover'));
    await treasure.click();
  }
  await page.waitForFunction(name => document.getAnimations().some(a => a.animationName === name), transitions[style]);
  await settle(style);
  assert.ok(await page.evaluate(() => window.treasureEffects.has('treasure-spin')));
  assert.ok(await treasure.evaluate(el => el === document.activeElement));
  // Both clicks should be honoured, even when they arrive before the first paint.
  await treasure.evaluate(button => {
    window.draws = [];
    const root = document.documentElement;
    new MutationObserver(() => window.draws.push(root.dataset.voyraStyle))
      .observe(root, { attributeFilter: ['data-voyra-style'] });
    button.click();
    button.click();
  });
  await page.waitForFunction(() => window.draws.length >= 2);
  await settle(style);
  assert.deepEqual(await page.evaluate(() => window.draws), [other, style]);
  const card = id => page.locator('[data-card-id="' + id + '"]');
  if (style === 'coast') await page.locator('.vr-theme').click();
  const expected = style === 'coast' ? 'night' : style;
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
  if (style !== 'classic' && !mobile) await page.getByRole('button', { name: '动态演示列表' }).click();
  await card('opengym').press('Enter');
  await page.locator('[data-loading-card="opengym"]').waitFor();
  await page.keyboard.press('Escape');
  await pause(450);
  await switcher.waitFor();
  assert.equal(await page.locator('[data-loading-card]').count(), 0);
  // A full-document card may have recreated the homepage on back navigation.
  await page.evaluate(value => { Math.random = () => value; }, random);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await treasure.click();
  await settle(other);
  assert.equal(await page.evaluate(names =>
    document.getAnimations().some(a => names.includes(a.animationName)), Object.values(transitions)), false);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.evaluate(() => { document.startViewTransition = undefined; });
  await treasure.click();
  await settle(style);
  assert.deepEqual(errors, []);
  console.log(width + 'px ' + style + ' passed switching, all card destinations, return, cancel and fallback');
  await context.close();
}

let browser;
try {
  browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' });
  await Promise.all([verify(browser, 390, 'classic'), verify(browser, 1440, 'coast'), verify(browser, 320, 'ink')]);
} finally {
  await browser?.close();
  server?.httpServer.close();
}
