/* ============================================================
   旧站（Bmob）一次性迁移
   - 只在 D1 里查不到账号时调用：用用户刚输入的账号密码向 Bmob 验证一次
   - 验证通过后把账号、user_data、点赞计数带回 D1，之后彻底本地化
   - Bmob 已停服/额度耗尽时返回 ok:false，调用方按“账号或密码不正确”处理
   ============================================================ */
import md5 from 'hydrogen-js-sdk/src/lib/utf8md5.js';

const API = 'https://api.bmobcloud.com';
const enc = new TextEncoder();
const hex = bytes => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');

export function legacyConfigured(env) {
  return !!(env?.VITE_BMOB_APPLICATION_ID && env?.VITE_BMOB_REST_API_KEY);
}

async function call(env, path, method = 'GET', data = null, sessionToken = '', query = null) {
  const applicationId = env.VITE_BMOB_APPLICATION_ID;
  const apiKey = env.VITE_BMOB_REST_API_KEY;
  if (!applicationId || !apiKey) return { ok: false, reason: 'UNAVAILABLE' };
  const headers = { 'Content-Type': 'application/json' };
  const body = data === null ? '' : JSON.stringify(data);
  if (String(apiKey).length === 32) {
    headers['X-Bmob-Application-Id'] = applicationId;
    headers['X-Bmob-REST-API-Key'] = apiKey;
  } else {
    const timestamp = String(Math.round(Date.now() / 1000));
    const nonce = hex(crypto.getRandomValues(new Uint8Array(8)));
    Object.assign(headers, {
      'X-Bmob-SDK-Type': 'wechatApp',
      'X-Bmob-Safe-Timestamp': timestamp,
      'X-Bmob-Noncestr-Key': nonce,
      'X-Bmob-Secret-Key': applicationId,
      'X-Bmob-SDK-Version': '10',
      'X-Bmob-Safe-Sign': md5.utf8MD5(path + timestamp + apiKey + nonce + body + '10'),
    });
  }
  if (sessionToken) headers['X-Bmob-Session-Token'] = sessionToken;
  const url = new URL(API + path);
  if (query) for (const [key, value] of Object.entries(query)) url.searchParams.set(key, String(value));
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await (typeof env.__fetch === 'function' ? env.__fetch : fetch)(url.href, {
      method, headers, body: body || undefined, signal: controller.signal, redirect: 'manual',
    });
    if (response.status >= 300 && response.status < 400) return { ok: false, reason: 'UNAVAILABLE' };
    let result;
    try { result = await response.json(); } catch { return { ok: false, reason: 'UNAVAILABLE' }; }
    if (!response.ok || result?.error) {
      return { ok: false, reason: Number(result?.code) === 101 ? 'INVALID' : 'UNAVAILABLE', code: result?.code };
    }
    return { ok: true, data: result };
  } catch {
    return { ok: false, reason: 'UNAVAILABLE' };
  } finally { clearTimeout(timer); }
}

/* Bmob 的日期是 "2026-10-26 00:00:00"（UTC），换成毫秒时间戳 */
function timeOf(value, fallback) {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value) {
    const ms = Date.parse(value.includes('T') ? value : value.replace(' ', 'T') + 'Z');
    if (Number.isFinite(ms)) return ms;
  }
  return fallback;
}

async function collectRows(env, uid, sessionToken) {
  const rows = [];
  for (let skip = 0; skip < 20000; skip += 1000) {
    const page = await call(env, '/1/classes/user_data', 'GET', null, sessionToken, {
      where: JSON.stringify({ userKey: uid }), order: 'createdAt', limit: 1000, skip,
    });
    if (!page.ok) return null;
    const batch = Array.isArray(page.data?.results) ? page.data.results : [];
    const now = Date.now();
    for (const row of batch) {
      if (!row?.objectId || typeof row.key !== 'string' || !row.key) continue;
      rows.push({
        objectId: String(row.objectId),
        key: row.key,
        value: typeof row.value === 'string' ? row.value : JSON.stringify(row.value ?? null),
        createdAt: timeOf(row.createdAt, now),
        updatedAt: timeOf(row.updatedAt, now),
      });
    }
    if (batch.length < 1000) break;
  }
  return rows;
}

async function collectLikes(env, sessionToken) {
  const page = await call(env, '/1/classes/pelican_like', 'GET', null, sessionToken, { limit: 1000 });
  if (!page.ok || !Array.isArray(page.data?.results)) return [];
  return page.data.results
    .filter(row => row && typeof row.file === 'string' && row.file)
    .map(row => ({ file: row.file, count: Math.max(0, Number(row.count) || 0) }));
}

/**
 * @returns {{ok:true,uid:string,username:string,passHash:string,rows:Array,likes:Array}|{ok:false,reason:string}}
 */
let legacyDownUntil = 0;

export async function legacyImport(env, username, password, hashPassword) {
  if (!legacyConfigured(env)) return { ok: false, reason: 'DISABLED' };
  /* 旧服务明确不可用（欠费/停服）时冷却 10 分钟，避免每次未知账号登录都去撞一遍 */
  if (Date.now() < legacyDownUntil) return { ok: false, reason: 'COOLDOWN' };
  const login = await call(env, '/1/login', 'POST', { username, password });
  if (!login.ok) {
    if (login.reason === 'UNAVAILABLE') legacyDownUntil = Date.now() + 10 * 60 * 1000;
    return { ok: false, reason: login.reason };
  }
  const user = login.data || {};
  const uid = String(user.objectId || '');
  if (!/^[A-Za-z0-9_-]{1,80}$/.test(uid) || !user.sessionToken) return { ok: false, reason: 'UNAVAILABLE' };

  const rows = await collectRows(env, uid, user.sessionToken);
  if (!rows) return { ok: false, reason: 'UNAVAILABLE' };
  const likes = await collectLikes(env, user.sessionToken);

  let passHash;
  try { passHash = await hashPassword(password); }
  catch { return { ok: false, reason: 'UNAVAILABLE' }; }

  return { ok: true, uid, username: String(user.username || username), passHash, rows, likes };
}
