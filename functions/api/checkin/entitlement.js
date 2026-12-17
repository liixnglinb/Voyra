// POST /api/checkin/entitlement {deviceId, appVersion}
// 查询（不存在则创建设备）当前试用次数与会员到期时间。
import { json, preflight, prepare, limit, readBody, handleEntitlement } from '../../_checkin_license.js'

export const onRequestOptions = () => preflight()

export async function onRequestPost({ request, env }) {
  if (!(await prepare(env))) return json({ ok: false, msg: '服务尚未启用（缺少 D1 绑定 DB）' }, 503)
  const rl = await limit(env, request, 'checkin_entitlement', 90, 60, 120)
  if (rl) return rl
  const body = await readBody(request)
  return handleEntitlement(env, body)
}
