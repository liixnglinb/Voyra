// POST /api/checkin/consume {deviceId, eventId}
// 一次成功签到后扣减 1 次试用（会员有效期内不扣；同一 eventId 只记一次）。
import { json, preflight, prepare, limit, readBody, handleConsume } from '../../_checkin_license.js'

export const onRequestOptions = () => preflight()

export async function onRequestPost({ request, env }) {
  if (!(await prepare(env))) return json({ ok: false, msg: '服务尚未启用（缺少 D1 绑定 DB）' }, 503)
  const rl = await limit(env, request, 'checkin_consume', 120, 60, 180)
  if (rl) return rl
  const body = await readBody(request)
  return handleConsume(env, body)
}
