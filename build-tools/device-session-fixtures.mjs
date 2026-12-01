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

export function sessionFixture() {
  const database = d1Database();
  return {
    env: { DB: database },
    sql: database.sql,
    close() { database.sql.close(); },
  };
}
