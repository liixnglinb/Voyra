// Exercise the built homepage with both reduced motion and full animation.
// npm run build && npm run cards:verify
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { preview } from 'vite';
import { CARD_BY_ID, SHOWCASE_GROUPS } from '../src/data/showcase-cards.js';
import { homeStyles } from '../src/lib/home-themes.js';

const output = 'output/playwright/cards';
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } });
const base = 'http://127.0.0.1:' + server.httpServer.address().port + '/';
let browser;

async function verify(width, reduced) {
  const mobile = width <= 640;
  const page = await browser.newPage({
    viewport: { width, height: 900 }, isMobile: mobile, hasTouch: mobile,
    reducedMotion: reduced ? 'reduce' : 'no-preference',
  });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => {
    const req = route.request();
    return req.url().startsWith(base) && req.method() === 'GET' ? route.continue() : route.abort();
  });
  await page.goto(base + '?style=classic');
  await page.waitForSelector('.vr-classic');
  await page.evaluate(() => document.fonts.ready);

  const links = {};
  for (const [tab, ids] of Object.entries(SHOWCASE_GROUPS)) {
    await page.locator('#work-tab-' + tab).click();
    const cards = page.locator('#panel-' + tab + ' .vc-card');
    await cards.first().waitFor();
    assert.deepEqual(await cards.evaluateAll(nodes => nodes.map(n => n.dataset.cardId)), ids);

    for (const [index, id] of ids.entries()) {
      const card = cards.nth(index);
      const item = CARD_BY_ID[id];
      await card.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await page.waitForSelector('[data-card-id="' + id + '"][data-card-visible]');
      await card.evaluate(el => Promise.all(el.parentElement.getAnimations().map(a => a.finished)));
      const info = await card.evaluate(el => {
        const stage = el.querySelector('.vc-art');
        const scene = stage.querySelector(':scope > svg');
        const box = el.getBoundingClientRect();
        const animations = stage.getAnimations({ subtree: true });
        return {
          label: el.getAttribute('aria-label'),
          link: [el.getAttribute('href'), el.target],
          art: stage.getAttribute('aria-hidden') === 'true' && scene?.querySelector('path') &&
            Math.abs(scene.clientWidth - stage.clientWidth) <= 1 &&
            Math.abs(scene.clientHeight - stage.clientHeight) <= 1,
          overflow: box.left < -1 || box.right > innerWidth + 1 || document.documentElement.scrollWidth > innerWidth ||
            [el, ...el.querySelectorAll('.vc-copy, h2, p')].some(n => n.scrollWidth > n.clientWidth + 1),
          animations: animations.map(a => a.playState),
          order: getComputedStyle(stage).order,
          sideBySide: el.querySelector('.vc-copy').offsetTop < stage.offsetTop + stage.clientHeight,
        };
      });
      const context = width + 'px ' + id;
      assert.ok(info.label.includes(item.name) && info.label.includes(item.cta), context);
      assert.deepEqual(info.link, [
        item.external || item.staticPage ? item.href : base + '#' + item.href,
        item.external ? '_blank' : '',
      ], context);
      links[id] = info.link;
      assert.ok(info.art && !info.overflow, context);
      assert.equal(info.sideBySide, !mobile, context);
      assert.equal(Number(info.order), mobile ? 0 : index % 2, context);
      if (reduced) assert.deepEqual(info.animations, [], context);
      else assert.ok(info.animations.length && info.animations.every(s => s === 'running'), context);
      await card.screenshot({ path: output + '/' + width + '-' + id + '.png' });
    }
  }
  if (!reduced) {
    const inactive = page.locator('.vc-card:not([data-card-visible]) .vc-art');
    assert.ok(await inactive.evaluateAll(nodes => nodes.every(n =>
      n.getAnimations({ subtree: true }).every(a => a.playState === 'paused'))));
    if (!mobile) {
      const card = page.locator('#panel-apps .vc-card');
      await card.hover({ position: { x: 75, y: 85 } });
      await page.waitForSelector('.vc-card[data-pointer-active]');
      await page.waitForFunction(() =>
        getComputedStyle(document.querySelector('.vc-card[data-pointer-active] .vc-art svg')).transform !== 'none');
      await page.screenshot({ path: output + '/desktop-hover.png' });
    }
  }

  // Both gallery and demo presentations must retain the same navigation.
  const styles = Object.keys(homeStyles);
  for (const style of styles.filter(id => id !== 'classic')) {
    await page.goto(base + '?style=' + style);
    await page.locator('html[data-voyra-style=' + style + '] .home-treasure').waitFor();
    await verifyViews(page, links, width, reduced, style);
  }
  assert.deepEqual(errors, []);
  console.log(width + 'px passed ' + styles.length + ' styles, both card views and motion');
  await page.close();
}

async function verifyViews(page, links, width, reduced, style) {
  for (const view of ['插画卡片', '动态演示列表']) {
    const control = page.locator('.vr-view button[aria-label="' + view + '"]');
    if ((await control.getAttribute('aria-pressed')) === 'false') await control.click();
    for (const [tab, ids] of Object.entries(SHOWCASE_GROUPS)) {
      await page.locator('#work-tab-' + tab).click();
      const entries = page.locator('#panel-' + tab + ' [data-card-id]');
      await entries.first().waitFor();
      assert.deepEqual(await entries.evaluateAll(nodes =>
        nodes.map(n => [n.dataset.cardId, n.getAttribute('href'), n.target])),
        ids.map(id => [id, ...links[id]]), style + ' ' + view + ' ' + tab);
      assert.deepEqual(await entries.evaluateAll(nodes => nodes.filter(card => {
        const body = card.querySelector('.sc-body');
        const box = body.getBoundingClientRect();
        return box.width === 0 || box.height === 0 || card.scrollWidth > card.clientWidth + 1 ||
          [...card.querySelectorAll('.sc-title, .sc-desc, .sc-cta')].some(el =>
            el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1);
      }).map(card => card.dataset.cardId)), [], style + ' ' + width + 'px ' + view + ' ' + tab + ' overflow');
      if (view === '插画卡片' && (style === 'coast' || style === 'ink')) {
        assert.equal(await entries.locator('.sc-stage > img').count(), ids.length);
        continue;
      }
      for (const [index, id] of ids.entries()) {
        const card = entries.nth(index);
        await card.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
        await page.waitForSelector('[data-card-id="' + id + '"][data-card-visible]');
        if (view === '插画卡片') {
          const art = card.locator('.sc-stage > svg.ed-scene');
          await art.waitFor();
          const check = await art.evaluate(svg => ({
            width: svg.clientWidth, height: svg.clientHeight,
            paths: svg.querySelectorAll('path').length,
            animations: svg.getAnimations({ subtree: true }).map(a => a.playState),
          }));
          assert.ok(check.width >= 96 && check.height >= 96 && check.paths, style + ' gallery ' + id + ' ' + JSON.stringify(check));
          if (reduced) assert.deepEqual(check.animations, []);
          else assert.ok(check.animations.includes('running'), style + ' animation ' + id);
          continue;
        }
        await card.locator('.vc-scene').waitFor();
        const state = await card.evaluate(el => {
          const stage = el.querySelector('.sc-stage');
          const scene = stage.querySelector('.vc-scene');
          const copy = el.querySelector('.sc-copy').getBoundingClientRect();
          const art = stage.getBoundingClientRect();
          return {
            visible: scene?.clientWidth > 150 && scene.clientHeight > 130 &&
              stage.getAttribute('aria-hidden') === 'true' && el.scrollWidth <= el.clientWidth + 1,
            stacked: art.bottom <= copy.top + 1,
            beside: copy.right <= art.left + 1,
            motion: scene?.getAnimations({ subtree: true }).map(a => a.playState),
          };
        });
        const context = style + ' ' + width + 'px ' + id;
        assert.ok(state.visible && (width <= 640 ? state.stacked : state.beside), context);
        if (reduced) assert.deepEqual(state.motion, [], context);
        else assert.ok(state.motion.length && state.motion.every(s => s === 'running'), context);
      }
    }
  }
}

try {
  browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' });
  for (const width of [320, 390, 768, 1440]) await verify(width, width === 320 || width === 768);
} finally {
  await browser?.close();
  server.httpServer.close();
}
