import test from 'node:test';
import assert from 'node:assert/strict';
import {authHandler, cloudHandler} from '../functions/_device-sessions.js';
import {likesHandler} from '../functions/_likes.js';
import {sessionFixture} from './device-session-fixtures.mjs';

const ORIGIN = 'http://127.0.0.1:8798';

async function post(handler, env, path, body, token = '', origin = ORIGIN) {
  const pending = [];
  const request = new Request(origin + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: origin, ...(token ? { Authorization: 'Bearer ' + token } : {}) },
    body: JSON.stringify(body),
  });
  const response = await handler({ request, env, waitUntil: promise => pending.push(promise) });
  await Promise.all(pending.map(item => Promise.resolve(item).catch(() => {})));
  return { status: response.status, body: await response.json(), headers: response.headers };
}

const register = (f, username = '阿历', password = 'secret-123') => post(authHandler, f.env, '/auth', { action: 'register', username, password });
const login = (f, username = '阿历', password = 'secret-123', token = '') => post(authHandler, f.env, '/auth', { action: 'login', username, password }, token);
const save = (f, token, key, value, objectId) => post(cloudHandler, f.env, '/cloud-data', { action: 'save', key, value, ...(objectId ? { objectId } : {}) }, token);
const list = (f, token, key) => post(cloudHandler, f.env, '/cloud-data', { action: 'list', key }, token);

test('auth service reports ready and registers accounts with hashed passwords', async () => {
  const f = sessionFixture();
  try {
    const ready = await authHandler({ request: new Request(ORIGIN + '/auth', { headers: { Origin: ORIGIN } }), env: f.env });
    assert.equal((await ready.json()).ready, true);

    const created = await register(f);
    assert.equal(created.status, 200);
    assert.equal(created.body.ok, true);
    assert.match(created.body.deviceToken, /^[a-f0-9]{64}$/);
    const uid = created.body.user.objectId;

    const account = f.sql.prepare('SELECT username,pass_hash FROM voyra_users WHERE uid=?').get(uid);
    assert.equal(account.username, '阿历');
    assert.ok(account.pass_hash.startsWith('pbkdf2-sha256$'));
    assert.ok(!account.pass_hash.includes('secret-123'));

    const session = f.sql.prepare('SELECT token_hash FROM voyra_device_sessions WHERE uid=?').get(uid);
    assert.ok(session.token_hash);
    assert.notEqual(session.token_hash, created.body.deviceToken);
  } finally { f.close(); }
});

test('data round-trips through D1 with server-owned identity', async () => {
  const f = sessionFixture();
  try {
    const { body } = await register(f);
    const token = body.deviceToken;

    const created = await save(f, token, 'planner-v1', '{"tasks":[]}');
    assert.equal(created.body.ok, true);
    assert.equal(created.headers.get('Cache-Control'), 'no-store');

    const listed = await list(f, token, 'planner-v1');
    assert.equal(listed.body.results.length, 1);
    assert.equal(listed.body.results[0].value, '{"tasks":[]}');
    assert.equal(listed.body.results[0].userKey, body.user.objectId);

    const updated = await save(f, token, 'planner-v1', '{"tasks":[1]}', listed.body.results[0].objectId);
    assert.equal(updated.body.ok, true);
    assert.equal((await list(f, token, 'planner-v1')).body.results[0].value, '{"tasks":[1]}');

    const removed = await post(cloudHandler, f.env, '/cloud-data', { action: 'delete', key: 'planner-v1', objectId: listed.body.results[0].objectId }, token);
    assert.equal(removed.body.ok, true);
    assert.equal((await list(f, token, 'planner-v1')).body.results.length, 0);
  } finally { f.close(); }
});

test('wrong credentials and duplicate accounts return safe, distinct errors', async () => {
  const f = sessionFixture();
  try {
    await register(f, 'Alice', 'secret-123');
    const wrong = await login(f, 'Alice', 'incorrect-password');
    assert.equal(wrong.status, 401);
    assert.equal(wrong.body.code, 101);
    assert.equal(wrong.body.error, '账号或密码不正确。');

    const duplicate = await register(f, 'alice', 'another-123');
    assert.equal(duplicate.status, 409);
    assert.equal(duplicate.body.code, 202);

    const unknown = await login(f, 'nobody', 'secret-123');
    assert.equal(unknown.status, 401);
    assert.equal(unknown.body.code, 101);
  } finally { f.close(); }
});

test('each device keeps its own session; reauth and logout only revoke the caller', async () => {
  const f = sessionFixture();
  try {
    const first = await register(f);
    const second = await login(f);
    assert.notEqual(first.body.deviceToken, second.body.deviceToken);
    await save(f, first.body.deviceToken, 'note-v1', '"hi"');
    assert.equal((await list(f, second.body.deviceToken, 'note-v1')).body.results.length, 1);

    const third = await login(f, '阿历', 'secret-123', second.body.deviceToken);
    assert.equal((await list(f, second.body.deviceToken, 'note-v1')).status, 401);
    assert.equal((await list(f, first.body.deviceToken, 'note-v1')).body.ok, true);

    await post(authHandler, f.env, '/auth', { action: 'logout' }, third.body.deviceToken);
    assert.equal((await list(f, third.body.deviceToken, 'note-v1')).status, 401);
    assert.equal((await list(f, first.body.deviceToken, 'note-v1')).body.ok, true);

    const table = f.sql.prepare('SELECT * FROM voyra_device_sessions').all();
    assert.ok(table.every(row => !Object.values(row).includes('secret-123') && !Object.values(row).includes(first.body.deviceToken)));
  } finally { f.close(); }
});

test('forged, expired and foreign-origin requests never reach user data', async () => {
  const f = sessionFixture();
  try {
    const { body } = await register(f);
    assert.equal((await list(f, 'a'.repeat(64), 'note-v1')).status, 401);

    f.sql.prepare('UPDATE voyra_device_sessions SET expires_at=?').run(Date.now() - 1);
    assert.equal((await list(f, body.deviceToken, 'note-v1')).status, 401);

    const denied = await post(authHandler, f.env, '/auth', { action: 'login', username: '阿历', password: 'secret-123' }, '', 'https://untrusted.example');
    assert.equal(denied.status, 403);
    assert.equal(denied.body.code, 'ORIGIN_DENIED');
  } finally { f.close(); }
});

test('account ownership is enforced by the server, never accepted from the client', async () => {
  const f = sessionFixture();
  try {
    const alice = (await register(f, 'alice', 'secret-123')).body;
    const bob = (await register(f, 'bob', 'secret-123')).body;
    const row = (await save(f, alice.deviceToken, 'note-v1', '"alice"')).body;

    const stolen = await save(f, bob.deviceToken, 'note-v1', '"hacked"', row.objectId);
    assert.equal(stolen.status, 403);
    assert.equal(stolen.body.code, 'ACCESS_DENIED');
    assert.equal((await list(f, alice.deviceToken, 'note-v1')).body.results[0].value, '"alice"');

    const spoof = await post(cloudHandler, f.env, '/cloud-data', { action: 'save', key: 'note-v1', value: '"bob"', userKey: alice.user.objectId, ACL: { '*': { write: true } } }, bob.deviceToken);
    assert.equal(spoof.body.ok, true);
    const stored = f.sql.prepare('SELECT user_key FROM voyra_user_data WHERE object_id=?').get(spoof.body.objectId);
    assert.equal(stored.user_key, bob.user.objectId);

    const removal = await post(cloudHandler, f.env, '/cloud-data', { action: 'delete', key: 'note-v1', objectId: row.objectId }, bob.deviceToken);
    assert.equal(removal.status, 403);
    assert.equal((await list(f, alice.deviceToken, 'note-v1')).body.results.length, 1);
  } finally { f.close(); }
});

test('pagination, keys and schedule history keep their server-side guards', async () => {
  const f = sessionFixture();
  try {
    const token = (await register(f)).body.deviceToken;
    assert.equal((await post(cloudHandler, f.env, '/cloud-data', { action: 'list', key: 'note-v1', offset: 5000 }, token)).status, 400);
    assert.equal((await post(cloudHandler, f.env, '/cloud-data', { action: 'list', key: 'note-v1', limit: 101 }, token)).status, 400);
    assert.equal((await post(cloudHandler, f.env, '/cloud-data', { action: 'list', key: 'bad key!' }, token)).status, 400);

    const row = (await save(f, token, 'schedule-classes-v1', '{"courses":[]}')).body;
    const denied = await post(cloudHandler, f.env, '/cloud-data', { action: 'delete', key: 'schedule-classes-v1', objectId: row.objectId }, token);
    assert.equal(denied.status, 400);
    assert.equal((await list(f, token, 'schedule-classes-v1')).body.results.length, 1);
  } finally { f.close(); }
});

test('repeated failed logins are throttled instead of allowing unlimited guesses', async () => {
  const f = sessionFixture();
  try {
    await register(f, 'target', 'secret-123');
    for (let i = 0; i < 10; i++) assert.equal((await login(f, 'target', 'wrong-' + i)).status, 401);
    const blocked = await login(f, 'target', 'secret-123');
    assert.equal(blocked.status, 429);
    assert.equal(blocked.body.code, 'TOO_MANY_ATTEMPTS');
  } finally { f.close(); }
});

test('legacy Bmob accounts and rows migrate on first login, then work offline', async () => {
  const f = sessionFixture({
    legacy: true,
    rows: [{ objectId: 'legacyrow1', userKey: 'legacyuid0001', key: 'planner-v1', value: '{"x":1}', createdAt: '2026-10-01 00:00:00', updatedAt: '2026-10-02 00:00:00' }],
    likes: [{ file: 'glm-5.3-flash.html', count: 3 }],
  });
  try {
    const migrated = await login(f, 'legacy-user', 'legacy-pass-123');
    assert.equal(migrated.status, 200);
    assert.equal(migrated.body.user.objectId, 'legacyuid0001');

    const rows = await list(f, migrated.body.deviceToken, 'planner-v1');
    assert.equal(rows.body.results.length, 1);
    assert.equal(rows.body.results[0].value, '{"x":1}');
    assert.equal(rows.body.results[0].objectId, 'legacyrow1');

    const counts = await post(likesHandler, f.env, '/likes', { action: 'counts', voter: 'anon-voter-1' });
    assert.equal(counts.body.counts['glm-5.3-flash.html'], 3);

    f.env.__fetch = async () => { throw Error('bmob is gone'); };
    const again = await login(f, 'legacy-user', 'legacy-pass-123');
    assert.equal(again.status, 200);
    assert.equal(again.body.user.objectId, 'legacyuid0001');
  } finally { f.close(); }
});

test('likes are deduplicated per browser and never exceed one vote', async () => {
  const f = sessionFixture();
  try {
    const on = await post(likesHandler, f.env, '/likes', { action: 'toggle', file: 'glm-5.3-flash.html', liked: true, voter: 'anon-voter-1' });
    assert.equal(on.body.ok, true);
    assert.equal(on.body.count, 1);

    const repeat = await post(likesHandler, f.env, '/likes', { action: 'toggle', file: 'glm-5.3-flash.html', liked: true, voter: 'anon-voter-1' });
    assert.equal(repeat.body.count, 1);

    const other = await post(likesHandler, f.env, '/likes', { action: 'toggle', file: 'glm-5.3-flash.html', liked: true, voter: 'anon-voter-2' });
    assert.equal(other.body.count, 2);

    const counts = await post(likesHandler, f.env, '/likes', { action: 'counts', voter: 'anon-voter-1' });
    assert.equal(counts.body.counts['glm-5.3-flash.html'], 2);
    assert.deepEqual(counts.body.liked, ['glm-5.3-flash.html']);

    const off = await post(likesHandler, f.env, '/likes', { action: 'toggle', file: 'glm-5.3-flash.html', liked: false, voter: 'anon-voter-1' });
    assert.equal(off.body.count, 1);
  } finally { f.close(); }
});

test('legacy device sessions keep their uid by setting a password', async () => {
  const f = sessionFixture();
  try {
    const created = (await register(f, 'old-device-user', 'secret-123')).body;
    const token = created.deviceToken;
    const uid = created.user.objectId;

    /* 模拟 Bmob 时代签发的会话：设备凭证有效，但新库里没有账号 */
    f.sql.prepare('DELETE FROM voyra_users WHERE uid=?').run(uid);
    const status = await authHandler({ request: new Request(ORIGIN + '/auth', { headers: { Authorization: 'Bearer ' + token, Origin: ORIGIN } }), env: f.env });
    const info = await status.json();
    assert.equal(info.claim.needed, true);
    assert.equal(info.claim.uid, uid);

    const claimed = await post(authHandler, f.env, '/auth', { action: 'claim', password: 'new-pass-123' }, token);
    assert.equal(claimed.status, 200);
    assert.equal(claimed.body.user.objectId, uid);

    const relogin = await login(f, 'old-device-user', 'new-pass-123');
    assert.equal(relogin.status, 200);
    assert.equal(relogin.body.user.objectId, uid);

    const twice = await post(authHandler, f.env, '/auth', { action: 'claim', password: 'another-123' }, token);
    assert.equal(twice.status, 409);
  } finally { f.close(); }
});
