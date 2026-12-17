// POST /api/checkin/order/status {orderNo, token}
// 买家购买页轮询订单状态：pending（等待卖家确认到账）/ paid（已到账，返回卡密或已开通）/ cancelled。
import { json, preflight, prepare, limit, readBody, handleOrderStatus } from '../../../_checkin_license.js'

export const onRequestOptions = () => preflight()

export async function onRequestPost({ request, env }) {
  if (!(await prepare(env))) return json({ ok: false, msg: '服务尚未启用（缺少 D1 绑定 DB）' }, 503)
  const rl = await limit(env, request, 'checkin_order_status', 180, 60, 120)
  if (rl) return rl
  const body = await readBody(request)
  return handleOrderStatus(env, body)
}
