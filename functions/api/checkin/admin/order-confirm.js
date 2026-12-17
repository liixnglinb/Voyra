// POST /api/checkin/admin/order-confirm {orderNo}  Header: X-Admin-Pass
// 卖家确认已收到 6 元款项（请先在微信/支付宝核对到账）后调用：
// 有设备 ID 的订单直接把 30 天加到该设备；没有设备 ID 的订单生成一张卡密供买家在页面查看。
import { json, preflight, prepare, readBody, requireAdminPass, handleAdminOrderConfirm } from '../../../_checkin_license.js'

export const onRequestOptions = () => preflight()

export async function onRequestPost({ request, env }) {
  if (!(await prepare(env))) return json({ ok: false, msg: '服务尚未启用（缺少 D1 绑定 DB）' }, 503)
  const denied = await requireAdminPass(request, env)
  if (denied) return denied
  const body = await readBody(request)
  return handleAdminOrderConfirm(env, body)
}
