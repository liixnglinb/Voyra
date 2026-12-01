import {DatabaseSync} from 'node:sqlite';

/* 本机用 node:sqlite 模拟 Cloudflare D1 的最小接口：prepare/bind/first/all/run/batch */
export function d1Database() {
  const sql = new DatabaseSync(':memory:');
  const prepare = text => {
    let args = [];
    const statement = {
      bind(...values) { args = values; return statement; },
      async first() { return sql.prepare(text).get(...args) ?? null; },
      async all() { return { results: sql.prepare(text).all(...args) }; },
      async run() {
        const result = sql.prepare(text).run(...args);
        return { success: true, meta: { changes: Number(result.changes || 0), last_row_id: Number(result.lastInsertRowid || 0) } };
      },
    };
    return statement;
  };
  return {
    prepare,
    async batch(statements) {
      sql.exec('BEGIN');
      try {
        const results = [];
        for (const statement of statements) results.push(await statement.run());
        sql.exec('COMMIT');
        return results;
      } catch (error) { sql.exec('ROLLBACK'); throw error; }
    },
    sql,
  };
}

const LEGACY_UID = 'legacyuid0001';

/**
 * @param {{legacy?: boolean, rows?: Array, likes?: Array}} options
 * legacy=true 时挂一份 Bmob 假服务，用来验证“旧账号首次登录自动迁入”
 */
export function sessionFixture({ legacy = false, rows = [], likes = [] } = {}) {
  const database = d1Database();
  const env = { DB: database };
  const calls = [];
  const legacyRows = structuredClone(rows);
  const legacyLikes = structuredClone(likes);
  const accounts = new Map([['legacy-user', { objectId: LEGACY_UID, username: 'legacy-user', password: 'legacy-pass-123' }]]);
  const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });

  if (legacy) {
    env.VITE_BMOB_APPLICATION_ID = 'legacy-application-id';
    env.VITE_BMOB_REST_API_KEY = '0'.repeat(32);
    env.__fetch = async (input, options = {}) => {
      const url = new URL(input);
      const method = options.method || 'GET';
      const headers = new Headers(options.headers);
      const token = headers.get('X-Bmob-Session-Token');
      const body = options.body ? JSON.parse(options.body) : null;
      calls.push({ path: url.pathname, method });
      if (url.pathname === '/1/login') {
        const account = accounts.get(body?.username);
        if (!account || account.password !== body?.password) return json({ code: 101, error: 'incorrect password' }, 400);
        return json({ objectId: account.objectId, username: account.username, sessionToken: 'legacy-token-' + account.objectId });
      }
      if (token !== 'legacy-token-' + LEGACY_UID) return json({ code: 122, error: 'invalid session' }, 401);
      if (url.pathname === '/1/classes/user_data') {
        const where = JSON.parse(url.searchParams.get('where') || '{}');
        const skip = Number(url.searchParams.get('skip') || 0);
        const limit = Number(url.searchParams.get('limit') || 100);
        const selected = legacyRows.filter(row => row.userKey === where.userKey);
        return json({ results: selected.slice(skip, skip + limit) });
      }
      if (url.pathname === '/1/classes/pelican_like') return json({ results: legacyLikes });
      return json({ code: 404, error: 'not found' }, 404);
    };
  }

  return {
    env,
    sql: database.sql,
    calls,
    accounts,
    legacyRows,
    close() { database.sql.close(); },
  };
}
