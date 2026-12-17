// GET/POST /api/checkin/admin/orders  Header: X-Admin-Pass
// 查看最近 80 条订单（待确认 + 已处理）。
import { json, preflight, prepare, requireAdminPass, handleAdminOrders } from '../../../_checkin_license.js'

export const onRequestOptions = () => preflight()

async function run({ request, env }) {
  if (!(await prepare(env))) return json({ ok: false, msg: '服务尚未启用（缺少 D1 绑定 DB）' }, 503)
  const denied = await requireAdminPass(request, env)
  if (denied) return denied
  return handleAdminOrders(env)
}

export async function onRequestGet(ctx) {
  return run(ctx)
}
export async function onRequestPost(ctx) {
  return run(ctx)
}
