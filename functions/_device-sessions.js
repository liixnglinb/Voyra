/* ============================================================
   Voyra 账号与云数据后端 · Cloudflare D1 原生版
   - 账号、密码、设备会话、user_data、点赞全部落在 D1（绑定名 DB）
   - 不再依赖 Bmob 运行时；仅在旧账号首次登录时可选调用 Bmob 做一次性迁移
   - 对外协议保持不变：/auth 与 /cloud-data 的字段与返回结构与旧版一致
   ============================================================ */
import {legacyImport} from './_legacy.js';

const enc = new TextEncoder();
export const DEVICE_TTL = 30 * 86400000;
export const SESSION_DAYS = 30;
/* 2 万次 PBKDF2：单次约 5-6ms，落在 Workers 免费版 10ms CPU 预算内；
   迭代次数会写进哈希串，后续提高也不会让旧密码失效。 */
const PBKDF2_ITERATIONS = 20000;
const FAIL_WINDOW = 15 * 60 * 1000;
const FAIL_LIMIT = 10;
const UID_RE = /^[A-Za-z0-9_-]{1,80}$/;
const KEY_RE = /^[A-Za-z0-9_-]{1,100}$/;
const OBJECT_ID_RE = /^[A-Za-z0-9_-]{1,100}$/;

export class ServiceError extends Error {
  constructor(code, message, status = 400) { super(message); Object.assign(this, {code, status}); }
}

export const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Vary': 'Authorization, Origin',
    'X-Content-Type-Options': 'nosniff',
  },
});

export const hex = bytes => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
const randomHex = size => hex(crypto.getRandomValues(new Uint8Array(size)));
const sha256 = async value => hex(new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(value))));
const fromHex = value => Uint8Array.from(String(value).match(/.{2}/g) || [], byte => parseInt(byte, 16));

/* 常量时间比较，避免按字节提前返回泄露哈希前缀 */
function sameSecret(a, b) {
  const left = String(a || ''), right = String(b || '');
  if (left.length !== right.length) return false;
  let diff = 0;
  for (let i = 0; i < left.length; i++) diff |= left.charCodeAt(i) ^ right.charCodeAt(i);
  return diff === 0;
}

export function configured(env) { return !!env?.DB; }

export async function bodyJSON(request, max = 1048576) {
  if (Number(request.headers.get('content-length') || 0) > max) throw new ServiceError('TOO_LARGE', '请求过大，未修改云端数据。', 413);
  const reader = request.body?.getReader();
  if (!reader) throw new ServiceError('BAD_REQUEST', '请求内容为空。');
  let size = 0; const parts = [];
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > max) { await reader.cancel(); throw new ServiceError('TOO_LARGE', '请求过大，未修改云端数据。', 413); }
      parts.push(value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const part of parts) { bytes.set(part, offset); offset += part.length; }
  try {
    const result = JSON.parse(new TextDecoder().decode(bytes));
    if (!result || Array.isArray(result) || typeof result !== 'object') throw Error();
    return result;
  } catch { throw new ServiceError('BAD_REQUEST', '请求格式不正确。'); }
}

export function checkOrigin(request) {
  const origin = request.headers.get('Origin');
  if (!origin) return;
  const allowed = ['https://lxlrwxs.top', 'https://www.lxlrwxs.top', 'https://voyra-121.pages.dev', 'https://voyra-overseas.edgeone.dev'];
  if (!allowed.includes(origin) && !/^http:\/\/(?:127\.0\.0\.1|localhost):\d+$/.test(origin)) throw new ServiceError('ORIGIN_DENIED', '请求来源不受支持。', 403);
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS voyra_users (
     uid TEXT PRIMARY KEY,
     username TEXT NOT NULL,
     username_lc TEXT NOT NULL UNIQUE,
     pass_hash TEXT NOT NULL,
     created_at INTEGER NOT NULL,
     updated_at INTEGER NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS voyra_device_sessions (
     token_hash TEXT PRIMARY KEY,
     uid TEXT NOT NULL,
     username TEXT NOT NULL,
     upstream_token TEXT NOT NULL DEFAULT '',
     issued_at INTEGER NOT NULL,
     expires_at INTEGER NOT NULL,
     revoked_at INTEGER NOT NULL DEFAULT 0
   )`,
  'CREATE INDEX IF NOT EXISTS voyra_device_sessions_uid ON voyra_device_sessions(uid,issued_at)',
  `CREATE TABLE IF NOT EXISTS voyra_user_data (
     object_id TEXT PRIMARY KEY,
     uid TEXT NOT NULL,
     user_key TEXT NOT NULL,
     key TEXT NOT NULL,
     value TEXT NOT NULL,
     created_at INTEGER NOT NULL,
     updated_at INTEGER NOT NULL
   )`,
  'CREATE INDEX IF NOT EXISTS voyra_user_data_lookup ON voyra_user_data(uid,key,created_at,object_id)',
  `CREATE TABLE IF NOT EXISTS voyra_pelican_votes (
     file TEXT NOT NULL,
     voter TEXT NOT NULL,
     created_at INTEGER NOT NULL,
     PRIMARY KEY(file,voter)
   )`,
  'CREATE TABLE IF NOT EXISTS voyra_pelican_legacy (file TEXT PRIMARY KEY, count INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS voyra_auth_failures (username_lc TEXT NOT NULL, at INTEGER NOT NULL)',
  'CREATE INDEX IF NOT EXISTS voyra_auth_failures_lookup ON voyra_auth_failures(username_lc,at)',
];

let schemaCache = { db: null, promise: null };

/** 建表只跑一次；同一 isolate 内复用 Promise，避免每个请求重复 DDL。 */
export function ensureSchema(env) {
  if (!configured(env)) throw new ServiceError('SERVICE_UNAVAILABLE', '账号同步服务暂不可用，本机数据已保留。', 503);
  if (schemaCache.db === env.DB && schemaCache.promise) return schemaCache.promise;
  const promise = env.DB.batch(SCHEMA.map(sql => env.DB.prepare(sql))).catch(error => {
    schemaCache = { db: null, promise: null };
    throw error;
  });
  schemaCache = { db: env.DB, promise };
  return promise;
}

/** 兼容旧调用点 */
export const ensureSessions = ensureSchema;

/* ---------------- 密码 ---------------- */
async function pbkdf2(password, salt, iterations = PBKDF2_ITERATIONS) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations, hash: 'SHA-256' }, key, 256);
  return new Uint8Array(bits);
}

export async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await pbkdf2(password, salt);
  return `pbkdf2-sha256$${PBKDF2_ITERATIONS}$${hex(salt)}$${hex(hash)}`;
}

export async function verifyPassword(password, stored) {
  const [algo, iterations, saltHex, hashHex] = String(stored || '').split('$');
  if (algo !== 'pbkdf2-sha256' || !saltHex || !hashHex) return false;
  const hash = await pbkdf2(password, fromHex(saltHex), Number(iterations) || PBKDF2_ITERATIONS);
  return sameSecret(hex(hash), hashHex);
}

/* ---------------- 会话 ---------------- */
export function bearer(request) {
  const value = request.headers.get('Authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
  if (!value) throw new ServiceError('AUTH_REQUIRED', '请验证当前账号以恢复同步，本机数据已保留。', 401);
  return value;
}

export async function deviceSession(env, request) {
  await ensureSchema(env);
  const tokenHash = await sha256(bearer(request));
  const record = await env.DB.prepare('SELECT * FROM voyra_device_sessions WHERE token_hash=? AND revoked_at=0 AND expires_at>?').bind(tokenHash, Date.now()).first();
  if (!record) throw new ServiceError('AUTH_REQUIRED', '当前设备登录已到期，请验证账号。本机数据已保留。', 401);
  return record;
}

export async function optionalSession(env, request) {
  try { return await deviceSession(env, request); }
  catch (error) { if (error instanceof ServiceError && error.code === 'AUTH_REQUIRED') return null; throw error; }
}

export async function issueSession(env, user, request) {
  const uid = String(user.objectId || ''), username = String(user.username || '');
  if (!UID_RE.test(uid)) throw new ServiceError('SERVICE_UNAVAILABLE', '账号凭证异常，请重试。', 502);
  const token = randomHex(32), now = Date.now(), expiresAt = now + DEVICE_TTL;
  const statements = [env.DB.prepare('INSERT INTO voyra_device_sessions(token_hash,uid,username,upstream_token,issued_at,expires_at,revoked_at) VALUES(?,?,?,?,?,?,0)').bind(await sha256(token), uid, username, '', now, expiresAt)];
  const previous = request.headers.get('Authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
  if (previous) statements.push(env.DB.prepare('UPDATE voyra_device_sessions SET revoked_at=? WHERE token_hash=?').bind(now, await sha256(previous)));
  await env.DB.batch(statements);
  return { ok: true, user: { objectId: uid, username }, deviceToken: token, expiresAt };
}

/* ---------------- 登录限流 ---------------- */
async function assertNotThrottled(env, usernameLc, now) {
  const row = await env.DB.prepare('SELECT COUNT(*) AS n FROM voyra_auth_failures WHERE username_lc=? AND at>?').bind(usernameLc, now - FAIL_WINDOW).first();
  if (Number(row?.n || 0) >= FAIL_LIMIT) throw new ServiceError('TOO_MANY_ATTEMPTS', '尝试次数过多，请 15 分钟后再试。', 429);
}
const recordFailure = (env, usernameLc, now) => env.DB.prepare('INSERT INTO voyra_auth_failures(username_lc,at) VALUES(?,?)').bind(usernameLc, now).run();
const clearFailures = (env, usernameLc) => env.DB.prepare('DELETE FROM voyra_auth_failures WHERE username_lc=?').bind(usernameLc).run();

/* ---------------- 旧账号一次性迁移 ---------------- */
async function importLegacy(env, credential) {
  const now = Date.now();
  const user = env.DB.prepare('INSERT OR IGNORE INTO voyra_users(uid,username,username_lc,pass_hash,created_at,updated_at) VALUES(?,?,?,?,?,?)')
    .bind(credential.uid, credential.username, credential.username.toLowerCase(), credential.passHash, now, now);
  const statements = [user];
  for (const row of credential.rows || []) {
    statements.push(env.DB.prepare('INSERT OR IGNORE INTO voyra_user_data(object_id,uid,user_key,key,value,created_at,updated_at) VALUES(?,?,?,?,?,?,?)')
      .bind(row.objectId, credential.uid, credential.uid, row.key, row.value, row.createdAt || now, row.updatedAt || row.createdAt || now));
  }
  for (const item of credential.likes || []) {
    statements.push(env.DB.prepare('INSERT OR IGNORE INTO voyra_pelican_legacy(file,count) VALUES(?,?)').bind(item.file, item.count));
  }
  for (let i = 0; i < statements.length; i += 40) await env.DB.batch(statements.slice(i, i + 40));
}

/* ---------------- 认证入口 ---------------- */
const normalizeName = value => String(value || '').normalize('NFKC').trim();

export async function authHandler({ request, env, waitUntil }) {
  try {
    checkOrigin(request);
    if (request.method === 'GET') {
      /* 带设备凭证时顺带告诉前端：这台设备的旧账号还没落到 D1，可以补设密码完成迁移 */
      let claim = null;
      if (request.headers.get('Authorization')) {
        const session = await optionalSession(env, request);
        if (session) {
          const account = await env.DB.prepare('SELECT uid FROM voyra_users WHERE uid=?').bind(session.uid).first();
          claim = { needed: !account, uid: session.uid, username: session.username };
        }
      }
      return json({ ok: true, ready: configured(env), multiDevice: true, backend: 'd1', claim });
    }
    if (request.method !== 'POST') return json({ ok: false, error: 'METHOD_NOT_ALLOWED' }, 405);
    const input = await bodyJSON(request, 8192);
    await ensureSchema(env);

    if (input.action === 'logout') {
      const session = await deviceSession(env, request);
      await env.DB.prepare('UPDATE voyra_device_sessions SET revoked_at=? WHERE token_hash=?').bind(Date.now(), session.token_hash).run();
      return json({ ok: true });
    }

    /* 旧设备会话（Bmob 时代签发、仍有效）补设密码：保留原 uid 与云端数据，不依赖旧服务 */
    if (input.action === 'claim') {
      const session = await deviceSession(env, request);
      if (typeof input.password !== 'string' || input.password.length < 6 || input.password.length > 256) throw new ServiceError('BAD_REQUEST', '请设置至少 6 位密码。');
      const exists = await env.DB.prepare('SELECT uid FROM voyra_users WHERE uid=?').bind(session.uid).first();
      if (exists) throw new ServiceError(202, '当前账号已经在新数据库，无需迁移。', 409);
      const username = normalizeName(session.username);
      if (!username || username.length > 100) throw new ServiceError('BAD_REQUEST', '账号名异常，请重新注册。');
      const taken = await env.DB.prepare('SELECT uid FROM voyra_users WHERE username_lc=?').bind(username.toLowerCase()).first();
      if (taken) throw new ServiceError(202, '该账号名已被占用，请重新注册。', 409);
      try {
        await env.DB.prepare('INSERT INTO voyra_users(uid,username,username_lc,pass_hash,created_at,updated_at) VALUES(?,?,?,?,?,?)')
          .bind(session.uid, username, username.toLowerCase(), await hashPassword(input.password), Date.now(), Date.now()).run();
      } catch (error) {
        if (/UNIQUE/i.test(String(error?.message || ''))) throw new ServiceError(202, '该账号名已被占用，请重新注册。', 409);
        throw error;
      }
      return json({ ok: true, user: { objectId: session.uid, username } });
    }

    /* 旧客户端的多设备交换：D1 版会话本身就是设备令牌，不再向上游换取。 */
    if (input.action === 'exchange') {
      const session = await deviceSession(env, request);
      return json({ ok: true, user: { objectId: session.uid, username: session.username }, deviceToken: bearer(request), expiresAt: session.expires_at });
    }

    if (!['login', 'register'].includes(input.action)) throw new ServiceError('BAD_REQUEST', '操作无效。');
    const username = normalizeName(input.username);
    if (!username || username.length > 100) throw new ServiceError('BAD_REQUEST', '请填写有效的账号和密码。');
    if (typeof input.password !== 'string' || !input.password || input.password.length > 256) throw new ServiceError('BAD_REQUEST', '请填写有效的账号和密码。');
    const usernameLc = username.toLowerCase();
    const now = Date.now();

    if (input.action === 'register') {
      if (input.password.length < 6) throw new ServiceError('BAD_REQUEST', '密码至少 6 位。');
      const exists = await env.DB.prepare('SELECT uid FROM voyra_users WHERE username_lc=?').bind(usernameLc).first();
      if (exists) throw new ServiceError(202, '该账号已存在。', 409);
      const uid = randomHex(12);
      try {
        await env.DB.prepare('INSERT INTO voyra_users(uid,username,username_lc,pass_hash,created_at,updated_at) VALUES(?,?,?,?,?,?)')
          .bind(uid, username, usernameLc, await hashPassword(input.password), now, now).run();
      } catch (error) {
        if (/UNIQUE/i.test(String(error?.message || ''))) throw new ServiceError(202, '该账号已存在。', 409);
        throw error;
      }
      const result = await issueSession(env, { objectId: uid, username }, request);
      if (waitUntil) waitUntil(env.DB.prepare('DELETE FROM voyra_device_sessions WHERE expires_at<?').bind(now - 7 * 86400000).run().catch(() => {}));
      return json(result);
    }

    /* login */
    await assertNotThrottled(env, usernameLc, now);
    const account = await env.DB.prepare('SELECT uid,username,pass_hash FROM voyra_users WHERE username_lc=?').bind(usernameLc).first();
    if (account) {
      if (!(await verifyPassword(input.password, account.pass_hash))) {
        await recordFailure(env, usernameLc, now);
        throw new ServiceError(101, '账号或密码不正确。', 401);
      }
      await clearFailures(env, usernameLc);
      return json(await issueSession(env, { objectId: account.uid, username: account.username }, request));
    }

    /* 本地没有这个账号：尝试从 Bmob 一次性迁入（旧站用户首次登录时自动完成） */
    const migrated = await legacyImport(env, username, input.password, hashPassword);
    if (!migrated.ok) {
      await recordFailure(env, usernameLc, now);
      throw new ServiceError(101, '账号或密码不正确。', 401);
    }
    await importLegacy(env, migrated);
    await clearFailures(env, usernameLc);
    const result = await issueSession(env, { objectId: migrated.uid, username: migrated.username }, request);
    if (waitUntil) waitUntil(env.DB.prepare('DELETE FROM voyra_auth_failures WHERE at<?').bind(now - 86400000).run().catch(() => {}));
    return json(result);
  } catch (error) { return serviceFailure(error); }
}

export function serviceFailure(error) {
  if (!(error instanceof ServiceError)) {
    console.error('[voyra] unhandled', error?.stack || error?.message || error);
    return json({ ok: false, code: 'SERVICE_UNAVAILABLE', error: '同步服务暂不可用，本机数据已保留。' }, 503);
  }
  return json({ ok: false, code: error.code, error: error.message || '服务暂不可用。' }, error.status || 400);
}

/* ---------------- 云数据入口 ---------------- */
const iso = ms => new Date(Number(ms) || Date.now()).toISOString();

export async function cloudHandler({ request, env }) {
  try {
    checkOrigin(request);
    if (request.method !== 'POST') return json({ ok: false, code: 'METHOD_NOT_ALLOWED' }, 405);
    const input = await bodyJSON(request);
    const session = await deviceSession(env, request);
    const uid = session.uid;
    if (!KEY_RE.test(input.key || '')) throw new ServiceError('BAD_REQUEST', '数据类型无效。');

    if (input.action === 'list') {
      const offset = Number(input.offset || 0), limit = Number(input.limit || 100);
      if (!Number.isInteger(offset) || offset < 0 || offset >= 5000 || !Number.isInteger(limit) || limit < 1 || limit > 100) throw new ServiceError('BAD_REQUEST', '分页参数无效。');
      const rows = await env.DB.prepare('SELECT * FROM voyra_user_data WHERE uid=? AND key=? ORDER BY created_at,object_id LIMIT ? OFFSET ?').bind(uid, input.key, limit, offset).all();
      const results = (rows.results || []).map(row => ({ objectId: row.object_id, userKey: row.user_key, key: row.key, value: row.value, createdAt: iso(row.created_at), updatedAt: iso(row.updated_at) }));
      return json({ ok: true, results });
    }

    if (!['save', 'delete'].includes(input.action)) throw new ServiceError('BAD_REQUEST', '操作无效。');
    if (input.action === 'delete' && input.key === 'schedule-classes-v1') throw new ServiceError('BAD_REQUEST', '课表历史版本不支持整体删除。');

    const id = input.objectId;
    if (id !== undefined && !OBJECT_ID_RE.test(String(id))) throw new ServiceError('BAD_REQUEST', '记录编号无效。');

    if (input.action === 'delete') {
      if (!id) throw new ServiceError('BAD_REQUEST', '缺少记录编号。');
      const result = await env.DB.prepare('DELETE FROM voyra_user_data WHERE object_id=? AND uid=? AND key=?').bind(id, uid, input.key).run();
      if (!result?.meta?.changes) throw new ServiceError('ACCESS_DENIED', '这条记录不属于当前账号。', 403);
      return json({ ok: true });
    }

    if (typeof input.value !== 'string') throw new ServiceError('BAD_REQUEST', '数据内容格式无效。');
    const now = Date.now();
    if (id) {
      const result = await env.DB.prepare('UPDATE voyra_user_data SET value=?,updated_at=? WHERE object_id=? AND uid=? AND key=?').bind(input.value, now, id, uid, input.key).run();
      if (!result?.meta?.changes) throw new ServiceError('ACCESS_DENIED', '这条记录不属于当前账号。', 403);
      return json({ ok: true, objectId: id, updatedAt: iso(now) });
    }
    const objectId = randomHex(12);
    await env.DB.prepare('INSERT INTO voyra_user_data(object_id,uid,user_key,key,value,created_at,updated_at) VALUES(?,?,?,?,?,?,?)')
      .bind(objectId, uid, uid, input.key, input.value, now, now).run();
    return json({ ok: true, objectId, createdAt: iso(now), updatedAt: iso(now) });
  } catch (error) { return serviceFailure(error); }
}
