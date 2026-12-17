// POST /api/checkin/redeem {deviceId, code}
// 兑换月卡卡密：一次性核销 + 绑定设备 + 顺延 30 天（可叠加）。
import { json, preflight, prepare, limit, readBody, handleRedeem } from '../../_checkin_license.js'

export const onRequestOptions = () => preflight()

export async function onRequestPost({ request, env }) {
  if (!(await prepare(env))) return json({ ok: false, msg: '服务尚未启用（缺少 D1 绑定 DB）' }, 503)
  const rl = await limit(env, request, 'checkin_redeem', 10, 60, 600)
  if (rl) return rl
  const body = await readBody(request)
  return handleRedeem(env, body)
}
