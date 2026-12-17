// 学习通签到助手 · 会员 / 试用授权服务（Cloudflare Pages Functions + D1，绑定名 DB）
// 规则：免费试用 3 次（按成功签到计），用完后需用月卡卡密兑换；每次兑换在原有到期时间上叠加 30 天。
// 订单：买家在购买页创建 6 元订单并付款，管理员在后台确认到账后才发放卡密 / 直接为设备开通。
// 数据库只存卡密的 SHA-256，不存明文。管理接口复用 Voyra 现有管理密码（meta.admin_pass_hash）。
import { ensure, readBody, getClientIP, checkRateLimit, checkAdmin, hashCode, sha256Hex, safeEqual } from './_mf.js'

export const TRIAL_LIMIT = 3
export const MONTH_DAYS = 30
export const DAY_MS = 86400000
export const ORDER_AMOUNT_CENTS = 600
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const DEVICE_RE = /^[a-f0-9]{16,80}$/
const EVENT_RE = /^[A-Za-z0-9:_.-]{1,120}$/

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type,X-Admin-Pass',
  'Access-Control-Max-Age': '86400',
}

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...CORS,
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}

export function preflight() {
  return new Response(null, { status: 204, headers: CORS })
}

export { readBody }

export async function ensureCheckin(db) {
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS checkin_devices(
      device_id TEXT PRIMARY KEY,
      trial_used INTEGER NOT NULL DEFAULT 0,
      expire_at INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      last_seen_at INTEGER NOT NULL,
      note TEXT DEFAULT ''
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS checkin_trial_events(
      device_id TEXT NOT NULL,
      event_id TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      PRIMARY KEY (device_id, event_id)
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS checkin_codes(
      code_hash TEXT PRIMARY KEY,
      days INTEGER NOT NULL DEFAULT 30,
      note TEXT DEFAULT '',
      created_at INTEGER NOT NULL,
      used_at INTEGER NOT NULL DEFAULT 0,
      used_by TEXT DEFAULT ''
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS checkin_orders(
      order_no TEXT PRIMARY KEY,
      token_hash TEXT NOT NULL,
      device_id TEXT DEFAULT '',
      days INTEGER NOT NULL DEFAULT 30,
      amount_cents INTEGER NOT NULL DEFAULT 600,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at INTEGER NOT NULL,
      paid_at INTEGER NOT NULL DEFAULT 0,
      confirmed_by TEXT DEFAULT '',
      code_plain TEXT DEFAULT '',
      activated INTEGER NOT NULL DEFAULT 0,
      note TEXT DEFAULT ''
    )`),
  ])
}

/** 确保 D1 可用并建好表（幂等） */
export async function prepare(env) {
  if (!env || !env.DB) return false
  await ensure(env.DB)
  await ensureCheckin(env.DB)
  return true
}

export async function limit(env, request, action, max, windowSec, banSec) {
  const rl = await checkRateLimit(env.DB, getClientIP(request), action, max, windowSec, banSec)
  if (!rl.allowed) return json({ ok: false, msg: `请求过于频繁，请 ${rl.retryAfter} 秒后再试` }, 429)
  return null
}

export function normDevice(raw) {
  const s = String(raw || '').trim().toLowerCase()
  return DEVICE_RE.test(s) ? s : ''
}

async function ensureDevice(db, deviceId) {
  const t = Date.now()
  await db
    .prepare('INSERT OR IGNORE INTO checkin_devices(device_id, created_at, updated_at, last_seen_at) VALUES(?,?,?,?)')
    .bind(deviceId, t, t, t)
    .run()
  return db.prepare('SELECT device_id, trial_used, expire_at FROM checkin_devices WHERE device_id=?').bind(deviceId).first()
}

async function touchDevice(db, deviceId) {
  await db.prepare('UPDATE checkin_devices SET last_seen_at=? WHERE device_id=?').bind(Date.now(), deviceId).run()
}

export function entitlementPayload(row, extra = {}) {
  const now = Date.now()
  const trialUsed = Math.max(0, Number(row && row.trial_used) || 0)
  const expireAt = Math.max(0, Number(row && row.expire_at) || 0)
  return {
    ok: true,
    deviceId: row ? row.device_id : '',
    trialLimit: TRIAL_LIMIT,
    trialUsed,
    trialLeft: Math.max(0, TRIAL_LIMIT - trialUsed),
    expireAt,
    active: expireAt > now,
    serverTime: now,
    ...extra,
  }
}

export async function handleEntitlement(env, body) {
  const deviceId = normDevice(body.deviceId)
  if (!deviceId) return json({ ok: false, msg: '设备标识无效' }, 400)
  const row = await ensureDevice(env.DB, deviceId)
  await touchDevice(env.DB, deviceId)
  return json(entitlementPayload(row))
}

export async function handleConsume(env, body) {
  const deviceId = normDevice(body.deviceId)
  const eventId = String(body.eventId || '').trim().slice(0, 120)
  if (!deviceId || !EVENT_RE.test(eventId)) return json({ ok: false, msg: '参数无效' }, 400)

  let row = await ensureDevice(env.DB, deviceId)
  const now = Date.now()
  await touchDevice(env.DB, deviceId)

  if ((Number(row.expire_at) || 0) > now) {
    return json(entitlementPayload(row, { consumed: false, reason: 'active' }))
  }
  if ((Number(row.trial_used) || 0) >= TRIAL_LIMIT) {
    return json(entitlementPayload(row, { consumed: false, blocked: true }))
  }

  const ins = await env.DB
    .prepare('INSERT OR IGNORE INTO checkin_trial_events(device_id, event_id, created_at) VALUES(?,?,?)')
    .bind(deviceId, eventId, now)
    .run()
  if (!ins.meta || ins.meta.changes !== 1) {
    row = await env.DB.prepare('SELECT device_id, trial_used, expire_at FROM checkin_devices WHERE device_id=?').bind(deviceId).first()
    return json(entitlementPayload(row, { consumed: false, duplicate: true }))
  }

  const upd = await env.DB
    .prepare(
      'UPDATE checkin_devices SET trial_used=trial_used+1, updated_at=?, last_seen_at=? WHERE device_id=? AND trial_used < ?',
    )
    .bind(now, now, deviceId, TRIAL_LIMIT)
    .run()
  if (!upd.meta || upd.meta.changes !== 1) {
    await env.DB.prepare('DELETE FROM checkin_trial_events WHERE device_id=? AND event_id=?').bind(deviceId, eventId).run()
    row = await env.DB.prepare('SELECT device_id, trial_used, expire_at FROM checkin_devices WHERE device_id=?').bind(deviceId).first()
    return json(entitlementPayload(row, { consumed: false, blocked: true }))
  }
  row = await env.DB.prepare('SELECT device_id, trial_used, expire_at FROM checkin_devices WHERE device_id=?').bind(deviceId).first()
  return json(entitlementPayload(row, { consumed: true }))
}

export function normalizeCode(raw) {
  const s = String(raw || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
  return /^[A-Z0-9]{12,32}$/.test(s) ? s : ''
}

export function makeCode() {
  const buf = new Uint8Array(16)
  crypto.getRandomValues(buf)
  let core = ''
  for (let i = 0; i < 16; i++) core += CODE_ALPHABET[buf[i] % CODE_ALPHABET.length]
  return { canonical: 'SC' + core, display: 'SC-' + core.match(/.{1,4}/g).join('-') }
}

function randomHex(bytes) {
  const buf = new Uint8Array(bytes)
  crypto.getRandomValues(buf)
  return Array.from(buf, (b) => b.toString(16).padStart(2, '0')).join('')
}

export async function handleRedeem(env, body) {
  const deviceId = normDevice(body.deviceId)
  const code = normalizeCode(body.code)
  if (!deviceId || !code) return json({ ok: false, msg: '卡密格式不正确' }, 400)

  const codeHash = await hashCode(code)
  const row = await env.DB.prepare('SELECT code_hash, days, used_at FROM checkin_codes WHERE code_hash=?').bind(codeHash).first()
  if (!row) return json({ ok: false, msg: '卡密无效或不存在' }, 404)
  if (Number(row.used_at) > 0) return json({ ok: false, msg: '该卡密已被使用' }, 409)

  const now = Date.now()
  await ensureDevice(env.DB, deviceId)
  const claim = await env.DB
    .prepare('UPDATE checkin_codes SET used_at=?, used_by=? WHERE code_hash=? AND used_at=0')
    .bind(now, deviceId, codeHash)
    .run()
  if (!claim.meta || claim.meta.changes !== 1) return json({ ok: false, msg: '该卡密已被使用' }, 409)

  const days = Math.max(1, Math.min(Number(row.days) || MONTH_DAYS, 3650))
  const addMs = days * DAY_MS
  let upd
  try {
    upd = await env.DB
      .prepare(
        'UPDATE checkin_devices SET expire_at = (CASE WHEN expire_at > ? THEN expire_at ELSE ? END) + ?, updated_at=?, last_seen_at=? WHERE device_id=?',
      )
      .bind(now, now, addMs, now, now, deviceId)
      .run()
  } catch (e) {
    upd = null
  }
  if (!upd || !upd.meta || upd.meta.changes !== 1) {
    await env.DB.prepare("UPDATE checkin_codes SET used_at=0, used_by='' WHERE code_hash=?").bind(codeHash).run()
    return json({ ok: false, msg: '兑换失败，请稍后重试' }, 500)
  }
  const dev = await env.DB.prepare('SELECT device_id, trial_used, expire_at FROM checkin_devices WHERE device_id=?').bind(deviceId).first()
  return json(entitlementPayload(dev, { addedDays: days }))
}

// —— 订单：创建 / 查询 / 后台确认到账 ——

function makeOrderNo() {
  const d = new Date(Date.now() + 8 * 3600 * 1000)
  const ymd = `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}`
  const buf = new Uint8Array(2)
  crypto.getRandomValues(buf)
  const n = ((buf[0] << 8) | buf[1]) % 10000
  return `SC${ymd}-${String(n).padStart(4, '0')}`
}

export async function handleOrderCreate(env, body) {
  const deviceId = normDevice(body.deviceId)
  const now = Date.now()
  let orderNo = ''
  for (let i = 0; i < 8; i++) {
    orderNo = makeOrderNo()
    const exist = await env.DB.prepare('SELECT order_no FROM checkin_orders WHERE order_no=?').bind(orderNo).first()
    if (!exist) break
  }
  const token = randomHex(16)
  const tokenHash = await sha256Hex(token)
  await env.DB
    .prepare(
      'INSERT INTO checkin_orders(order_no, token_hash, device_id, days, amount_cents, status, created_at) VALUES(?,?,?,?,?,?,?)',
    )
    .bind(orderNo, tokenHash, deviceId, MONTH_DAYS, ORDER_AMOUNT_CENTS, 'pending', now)
    .run()
  return json({
    ok: true,
    orderNo,
    token,
    status: 'pending',
    amountCents: ORDER_AMOUNT_CENTS,
    days: MONTH_DAYS,
    serverTime: now,
  })
}

export async function handleOrderStatus(env, body) {
  const orderNo = String(body.orderNo || '').trim().toUpperCase()
  const token = String(body.token || '').trim()
  if (!orderNo || !token) return json({ ok: false, msg: '参数缺失' }, 400)
  const row = await env.DB.prepare('SELECT * FROM checkin_orders WHERE order_no=?').bind(orderNo).first()
  if (!row) return json({ ok: false, msg: '订单不存在' }, 404)
  const tokenHash = await sha256Hex(token)
  if (!safeEqual(tokenHash, row.token_hash)) return json({ ok: false, msg: '订单凭证无效' }, 403)
  if (row.status === 'pending') {
    return json({ ok: true, status: 'pending', orderNo: row.order_no, amountCents: row.amount_cents, days: row.days, createdAt: row.created_at, serverTime: Date.now() })
  }
  if (row.status === 'cancelled') {
    return json({ ok: true, status: 'cancelled', orderNo: row.order_no, serverTime: Date.now() })
  }
  const out = {
    ok: true,
    status: 'paid',
    orderNo: row.order_no,
    amountCents: row.amount_cents,
    days: row.days,
    paidAt: row.paid_at,
    activated: !!row.activated,
    code: row.code_plain || '',
    serverTime: Date.now(),
  }
  if (row.activated && row.device_id) {
    const dev = await env.DB.prepare('SELECT expire_at FROM checkin_devices WHERE device_id=?').bind(row.device_id).first()
    out.expireAt = Number(dev && dev.expire_at) || 0
  }
  return json(out)
}

export async function handleAdminOrders(env) {
  const { results } = await env.DB
    .prepare(
      'SELECT order_no, device_id, days, amount_cents, status, created_at, paid_at, activated, code_plain FROM checkin_orders ORDER BY created_at DESC LIMIT 80',
    )
    .all()
  return json({ ok: true, orders: results || [], serverTime: Date.now() })
}

export async function handleAdminOrderConfirm(env, body) {
  const orderNo = String(body.orderNo || '').trim().toUpperCase()
  if (!orderNo) return json({ ok: false, msg: '缺少订单号' }, 400)
  const row = await env.DB.prepare('SELECT * FROM checkin_orders WHERE order_no=?').bind(orderNo).first()
  if (!row) return json({ ok: false, msg: '订单不存在' }, 404)
  if (row.status !== 'pending') return json({ ok: false, msg: row.status === 'paid' ? '该订单已确认过' : '该订单已取消' }, 409)
  const now = Date.now()
  const days = Math.max(1, Math.min(Number(row.days) || MONTH_DAYS, 3650))
  const addMs = days * DAY_MS
  const deviceId = normDevice(row.device_id)

  if (deviceId) {
    // 有设备 ID：确认后直接把时长加到该设备，买家回 App 刷新即可到账
    await ensureDevice(env.DB, deviceId)
    const claim = await env.DB
      .prepare("UPDATE checkin_orders SET status='paid', paid_at=?, confirmed_by='admin', activated=1 WHERE order_no=? AND status='pending'")
      .bind(now, orderNo)
      .run()
    if (!claim.meta || claim.meta.changes !== 1) return json({ ok: false, msg: '该订单已处理' }, 409)
    let upd
    try {
      upd = await env.DB
        .prepare(
          'UPDATE checkin_devices SET expire_at = (CASE WHEN expire_at > ? THEN expire_at ELSE ? END) + ?, updated_at=?, last_seen_at=? WHERE device_id=?',
        )
        .bind(now, now, addMs, now, now, deviceId)
        .run()
    } catch (e) {
      upd = null
    }
    if (!upd || !upd.meta || upd.meta.changes !== 1) {
      await env.DB.prepare("UPDATE checkin_orders SET status='pending', paid_at=0, activated=0 WHERE order_no=?").bind(orderNo).run()
      return json({ ok: false, msg: '开通失败，请重试' }, 500)
    }
    const dev = await env.DB.prepare('SELECT expire_at FROM checkin_devices WHERE device_id=?').bind(deviceId).first()
    return json({ ok: true, orderNo, status: 'paid', activated: true, addedDays: days, expireAt: Number(dev && dev.expire_at) || 0 })
  }

  // 没带设备 ID：生成一张卡密给买家（页面显示，让买家回 App 兑换）
  const made = makeCode()
  const codeHash = await hashCode(made.canonical)
  await env.DB
    .prepare('INSERT INTO checkin_codes(code_hash, days, note, created_at) VALUES(?,?,?,?)')
    .bind(codeHash, days, `订单 ${orderNo}`, now)
    .run()
  const claim = await env.DB
    .prepare(
      "UPDATE checkin_orders SET status='paid', paid_at=?, confirmed_by='admin', activated=0, code_plain=? WHERE order_no=? AND status='pending'",
    )
    .bind(now, made.display, orderNo)
    .run()
  if (!claim.meta || claim.meta.changes !== 1) {
    await env.DB.prepare('DELETE FROM checkin_codes WHERE code_hash=?').bind(codeHash).run()
    return json({ ok: false, msg: '该订单已处理' }, 409)
  }
  return json({ ok: true, orderNo, status: 'paid', activated: false, addedDays: days, code: made.display })
}

export async function handleAdminOrderCancel(env, body) {
  const orderNo = String(body.orderNo || '').trim().toUpperCase()
  if (!orderNo) return json({ ok: false, msg: '缺少订单号' }, 400)
  const upd = await env.DB.prepare("UPDATE checkin_orders SET status='cancelled' WHERE order_no=? AND status='pending'").bind(orderNo).run()
  if (!upd.meta || upd.meta.changes !== 1) return json({ ok: false, msg: '订单不存在或已处理' }, 409)
  return json({ ok: true, orderNo, status: 'cancelled' })
}

// —— 管理接口（复用 Voyra 现有管理密码） ——

export async function requireAdminPass(request, env) {
  const pass = String(request.headers.get('X-Admin-Pass') || '').trim()
  if (!pass) return json({ ok: false, msg: '缺少管理员密码' }, 401)
  const r = await checkAdmin(env, pass)
  if (!r.ok) {
    return json({ ok: false, msg: r.reason === 'not_setup' ? '管理后台尚未初始化（请先在 /modelflow/admin 设置管理密码）' : '管理密码错误' }, 403)
  }
  return null
}

export async function handleAdminCodes(env, body) {
  const count = Math.max(1, Math.min(parseInt(body.count, 10) || 1, 100))
  const days = Math.max(1, Math.min(parseInt(body.days, 10) || MONTH_DAYS, 3650))
  const note = String(body.note || '').trim().slice(0, 60)
  const t = Date.now()
  const out = []
  for (let i = 0; i < count; i++) {
    let made = null
    let hash = ''
    for (let tries = 0; tries < 10; tries++) {
      made = makeCode()
      hash = await hashCode(made.canonical)
      const exist = await env.DB.prepare('SELECT code_hash FROM checkin_codes WHERE code_hash=?').bind(hash).first()
      if (!exist) break
    }
    await env.DB.prepare('INSERT INTO checkin_codes(code_hash, days, note, created_at) VALUES(?,?,?,?)').bind(hash, days, note, t).run()
    out.push({ code: made.display, days })
  }
  return json({ ok: true, codes: out, days, note })
}

export async function handleAdminGrant(env, body) {
  const deviceId = normDevice(body.deviceId)
  const days = Math.max(1, Math.min(parseInt(body.days, 10) || MONTH_DAYS, 3650))
  if (!deviceId) return json({ ok: false, msg: '设备标识无效' }, 400)
  const now = Date.now()
  await ensureDevice(env.DB, deviceId)
  await env.DB
    .prepare(
      'UPDATE checkin_devices SET expire_at = (CASE WHEN expire_at > ? THEN expire_at ELSE ? END) + ?, updated_at=?, last_seen_at=? WHERE device_id=?',
    )
    .bind(now, now, days * DAY_MS, now, now, deviceId)
    .run()
  const row = await env.DB.prepare('SELECT device_id, trial_used, expire_at FROM checkin_devices WHERE device_id=?').bind(deviceId).first()
  return json(entitlementPayload(row, { addedDays: days }))
}

export async function handleAdminStats(env) {
  const now = Date.now()
  const total = await env.DB.prepare('SELECT COUNT(*) AS c FROM checkin_devices').first()
  const active = await env.DB.prepare('SELECT COUNT(*) AS c FROM checkin_devices WHERE expire_at > ?').bind(now).first()
  const exhausted = await env.DB
    .prepare('SELECT COUNT(*) AS c FROM checkin_devices WHERE trial_used >= ? AND expire_at <= ?')
    .bind(TRIAL_LIMIT, now)
    .first()
  const codes = await env.DB
    .prepare(
      'SELECT COUNT(*) AS total, SUM(CASE WHEN used_at=0 THEN 1 ELSE 0 END) AS unused, SUM(CASE WHEN used_at>0 THEN 1 ELSE 0 END) AS used FROM checkin_codes',
    )
    .first()
  const orders = await env.DB
    .prepare(
      "SELECT SUM(CASE WHEN status='pending' THEN 1 ELSE 0 END) AS pending, SUM(CASE WHEN status='paid' THEN 1 ELSE 0 END) AS paid FROM checkin_orders",
    )
    .first()
  const recent = await env.DB
    .prepare('SELECT device_id, trial_used, expire_at, last_seen_at FROM checkin_devices ORDER BY last_seen_at DESC LIMIT 20')
    .all()
  return json({
    ok: true,
    serverTime: now,
    devices: Number(total && total.c) || 0,
    activePaid: Number(active && active.c) || 0,
    trialExhausted: Number(exhausted && exhausted.c) || 0,
    codes: {
      total: Number(codes && codes.total) || 0,
      unused: Number(codes && codes.unused) || 0,
      used: Number(codes && codes.used) || 0,
    },
    orders: {
      pending: Number(orders && orders.pending) || 0,
      paid: Number(orders && orders.paid) || 0,
    },
    recent: recent.results || [],
  })
}
