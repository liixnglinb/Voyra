// POST /api/checkin/admin/codes {count, days, note}  Header: X-Admin-Pass
// 生成卡密（数据库只存哈希，明文仅本次返回，请管理员自行保存/录入发卡平台）。
import { json, preflight, prepare, readBody, requireAdminPass, handleAdminCodes } from '../../../_checkin_license.js'

export const onRequestOptions = () => preflight()

export async function onRequestPost({ request, env }) {
  if (!(await prepare(env))) return json({ ok: false, msg: '服务尚未启用（缺少 D1 绑定 DB）' }, 503)
  const denied = await requireAdminPass(request, env)
  if (denied) return denied
  const body = await readBody(request)
  return handleAdminCodes(env, body)
}
