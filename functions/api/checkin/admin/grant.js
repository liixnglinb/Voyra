// POST /api/checkin/admin/grant {deviceId, days, note}  Header: X-Admin-Pass
// 人工给指定设备增加会员天数（客服补单用）。
import { json, preflight, prepare, readBody, requireAdminPass, handleAdminGrant } from '../../../_checkin_license.js'

export const onRequestOptions = () => preflight()

export async function onRequestPost({ request, env }) {
  if (!(await prepare(env))) return json({ ok: false, msg: '服务尚未启用（缺少 D1 绑定 DB）' }, 503)
  const denied = await requireAdminPass(request, env)
  if (denied) return denied
  const body = await readBody(request)
  return handleAdminGrant(env, body)
}
