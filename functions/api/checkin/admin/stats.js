// POST/GET /api/checkin/admin/stats  Header: X-Admin-Pass
// 后台统计：设备数、有效会员数、试用用完数、卡密库存/已用、最近设备。
import { json, preflight, prepare, requireAdminPass, handleAdminStats } from '../../../_checkin_license.js'

export const onRequestOptions = () => preflight()

async function run({ request, env }) {
  if (!(await prepare(env))) return json({ ok: false, msg: '服务尚未启用（缺少 D1 绑定 DB）' }, 503)
  const denied = await requireAdminPass(request, env)
  if (denied) return denied
  return handleAdminStats(env)
}

export async function onRequestGet(ctx) {
  return run(ctx)
}
export async function onRequestPost(ctx) {
  return run(ctx)
}
