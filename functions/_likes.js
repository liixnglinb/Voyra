/* ============================================================
   AI 模型对比秀 · 点赞接口（D1）
   - 每个浏览器对同一模型只能点一次，去重键是 voter（登录用户 uid 或匿名设备 id）
   - 旧的 Bmob 全局计数从 voyra_pelican_legacy 叠加进来，不丢历史票数
   ============================================================ */
import { ServiceError, bodyJSON, checkOrigin, ensureSchema, json, optionalSession, serviceFailure } from './_device-sessions.js';

const FILE_RE = /^[A-Za-z0-9._-]{1,120}$/;
const ANON_RE = /^[A-Za-z0-9-]{8,64}$/;

async function voterOf(env, request, anonId) {
  const session = await optionalSession(env, request);
  if (session) return `u:${session.uid}`;
  const value = String(anonId || '');
  if (!ANON_RE.test(value)) throw new ServiceError('AUTH_REQUIRED', '请刷新页面后重试点赞。', 401);
  return `a:${value}`;
}

async function totals(env, files) {
  const counts = {};
  const legacy = await env.DB.prepare('SELECT file,count FROM voyra_pelican_legacy').all();
  for (const row of legacy.results || []) counts[row.file] = Number(row.count) || 0;
  const rows = files?.length
    ? await env.DB.prepare(`SELECT file,COUNT(*) AS n FROM voyra_pelican_votes WHERE file IN (${files.map(() => '?').join(',')}) GROUP BY file`).bind(...files).all()
    : await env.DB.prepare('SELECT file,COUNT(*) AS n FROM voyra_pelican_votes GROUP BY file LIMIT 1000').all();
  for (const row of rows.results || []) counts[row.file] = (counts[row.file] || 0) + Number(row.n || 0);
  return counts;
}

export async function likesHandler({ request, env }) {
  try {
    checkOrigin(request);
    if (request.method === 'GET') return json({ ok: true, ready: !!env.DB });
    if (request.method !== 'POST') return json({ ok: false, code: 'METHOD_NOT_ALLOWED', error: '仅支持 POST。' }, 405);
    const input = await bodyJSON(request, 16384);
    await ensureSchema(env);

    const files = Array.isArray(input.files) ? input.files.filter(file => typeof file === 'string' && FILE_RE.test(file)).slice(0, 200) : null;

    if (input.action === 'counts') {
      const voter = await voterOf(env, request, input.voter).catch(error => {
        if (error instanceof ServiceError && error.code === 'AUTH_REQUIRED') return null;
        throw error;
      });
      const counts = await totals(env, files);
      let liked = [];
      if (voter) {
        const rows = await env.DB.prepare('SELECT file FROM voyra_pelican_votes WHERE voter=?').bind(voter).all();
        liked = (rows.results || []).map(row => row.file);
      }
      return json({ ok: true, counts, liked });
    }

    if (input.action === 'toggle') {
      const file = String(input.file || '');
      if (!FILE_RE.test(file)) throw new ServiceError('BAD_REQUEST', '模型编号无效。');
      if (typeof input.liked !== 'boolean') throw new ServiceError('BAD_REQUEST', '点赞状态无效。');
      const voter = await voterOf(env, request, input.voter);
      if (input.liked) {
        await env.DB.prepare('INSERT OR IGNORE INTO voyra_pelican_votes(file,voter,created_at) VALUES(?,?,?)').bind(file, voter, Date.now()).run();
      } else {
        await env.DB.prepare('DELETE FROM voyra_pelican_votes WHERE file=? AND voter=?').bind(file, voter).run();
      }
      const counts = await totals(env, [file]);
      return json({ ok: true, file, liked: input.liked, count: counts[file] || 0, counts });
    }

    throw new ServiceError('BAD_REQUEST', '操作无效。');
  } catch (error) { return serviceFailure(error); }
}
