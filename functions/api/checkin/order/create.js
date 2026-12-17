// POST /api/checkin/order/create {deviceId?}
// 创建 6 元月卡订单（待付款 / 待确认到账）。
import { json, preflight, prepare, limit, readBody, handleOrderCreate } from '../../../_checkin_license.js'

export const onRequestOptions = () => preflight()

export async function onRequestPost({ request, env }) {
  if (!(await prepare(env))) return json({ ok: false, msg: '服务尚未启用（缺少 D1 绑定 DB）' }, 503)
  const rl = await limit(env, request, 'checkin_order_create', 20, 60, 300)
  if (rl) return rl
  const body = await readBody(request)
  return handleOrderCreate(env, body)
}
