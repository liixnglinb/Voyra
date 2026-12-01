/* 本地 Pages Functions + D1 端到端验证
   前置：npm run build && npx wrangler pages dev dist --port 8788
   运行：node build-tools/verify-d1-backend.mjs */
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const BASE = process.env.VOYRA_VERIFY_BASE || 'http://127.0.0.1:8788';
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const username = `d1check${Date.now().toString(36)}`;
const password = 'secret-123';

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const pageErrors = [];
page.on('pageerror', error => pageErrors.push(error.message));

try {
  const response = await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  assert.equal(response.status(), 200);

  const api = await page.evaluate(async ({ username, password }) => {
    const post = async (path, body, token = '') => {
      const res = await fetch(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
        body: JSON.stringify(body),
      });
      let parsed = null;
      try { parsed = await res.json(); } catch { /* 非 JSON */ }
      return { status: res.status, body: parsed };
    };
    const ready = await fetch('/auth').then(res => res.json());
    const account = await post('/auth', { action: 'register', username, password });
    const token = account.body?.deviceToken || '';
    const saved = await post('/cloud-data', { action: 'save', key: 'e2e-note-v1', value: '{"hello":"d1"}' }, token);
    const listed = await post('/cloud-data', { action: 'list', key: 'e2e-note-v1' }, token);
    const relogin = await post('/auth', { action: 'login', username, password });
    const likeOn = await post('/likes', { action: 'toggle', file: 'glm-5.3-flash.html', liked: true, voter: 'e2e-voter-1234' });
    const likeAgain = await post('/likes', { action: 'toggle', file: 'glm-5.3-flash.html', liked: true, voter: 'e2e-voter-1234' });
    const counts = await post('/likes', { action: 'counts', voter: 'e2e-voter-1234' });
    return { ready, account, saved, listed, relogin, likeOn, likeAgain, counts };
  }, { username, password });

  assert.equal(api.ready.ready, true);
  assert.equal(api.ready.backend, 'd1');
  assert.equal(api.account.status, 200);
  assert.match(api.account.body.deviceToken, /^[a-f0-9]{64}$/);
  assert.equal(api.saved.body.ok, true);
  assert.equal(api.listed.body.results.length, 1);
  assert.equal(api.listed.body.results[0].value, '{"hello":"d1"}');
  assert.equal(api.relogin.body.ok, true);
  assert.notEqual(api.relogin.body.deviceToken, api.account.body.deviceToken);
  assert.equal(api.likeOn.body.count >= 1, true);
  assert.equal(api.likeAgain.body.count, api.likeOn.body.count);
  assert.equal(api.counts.body.liked.includes('glm-5.3-flash.html'), true);

  /* 真实 UI：登录弹窗 → 头像与用户名出现 → localStorage 会话可复用 */
  await page.goto(BASE + '/#/timetable', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: '登录', exact: true }).click();
  await page.locator('#agm-user').fill(username);
  await page.locator('#agm-pass').fill(password);
  await page.locator('form.agm-card button[type="submit"]').click();
  await page.waitForSelector('.ag-fab-name', { timeout: 15000 });
  const session = await page.evaluate(() => JSON.parse(localStorage.getItem('voyra_session_v1') || 'null'));
  assert.equal(session?.username, username);
  assert.match(session?.deviceToken || '', /^[a-f0-9]{64}$/);

  await page.reload({ waitUntil: 'networkidle' });
  assert.equal(await page.locator('.ag-fab-name').textContent(), username);
  assert.deepEqual(pageErrors, []);

  console.log('D1 端到端验证通过：', JSON.stringify({
    uid: api.account.body.user.objectId,
    register: api.account.status,
    data: api.listed.body.results.length,
    login: api.relogin.status,
    likes: api.likeOn.body.count,
    ui: 'login + reload session ok',
  }));
} finally {
  await browser.close();
}
