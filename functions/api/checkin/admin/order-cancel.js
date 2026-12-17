// POST /api/checkin/admin/order-cancel {orderNo}  Header: X-Admin-Pass
// 取消未支付的订单（例如未收到款项或买家放弃）。
import { json, preflight, prepare, readBody, requireAdminPass, handleAdminOrderCancel } from '../../../_checkin_license.js'

export const onRequestOptions = () => preflight()

export async function onRequestPost({ request, env }) {
  if (!(await prepare(env))) return json({ ok: false, msg: '服务尚未启用（缺少 D1 绑定 DB）' }, 503)
  const denied = await requireAdminPass(request, env)
  if (denied) return denied
  const body = await readBody(request)
  return handleAdminOrderCancel(env, body)
}
