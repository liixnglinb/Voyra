/* Voyra Service Worker
 *
 * 目标：大陆访问时跨境链路每次往返约 1.2s，回访不再为同一份壳子反复付这个成本。
 *
 * 策略：
 *   - 导航请求（HTML 壳）：stale-while-revalidate。命中缓存立即返回，后台静默更新。
 *     只有首次访问、或缓存被清空时才真正等网络。
 *   - /assets/、/hero/、/unicomp/assets/ 等带 hash 或不变资源：cache-first。
 *   - /auth、/cloud-data、/likes 等接口：完全不拦截，避免缓存登录态与业务数据。
 *   - 跨域请求：不拦截。
 *
 * 版本：构建时由 build-tools/build-sw-manifest.mjs 把 __SW_VERSION__ 替换成
 * 入口文件名派生出的 hash；只要重新构建，sw.js 字节就会变，浏览器才会装新版本。
 */

const CACHE = 'voyra-__SW_VERSION__'
const MAX_ASSET_ENTRIES = 160

const API_PREFIXES = ['/auth', '/cloud-data', '/likes', '/api/']

// 关键：浏览器交给 Cache API 的 body 已经解压，但响应头里仍带着
// content-encoding: br/gzip。直接 cache.put 后再取出来，浏览器会按头再解一次，
// 结果是 ERR_CONTENT_DECODING_FAILED / net::ERR_FAILED（线上 Brotli 下必现）。
// 所以入库前统一剥掉编码与长度头，用解压后的 body 重新构造响应。
async function putCleaned(cache, key, response) {
  const buffer = await response.arrayBuffer()
  const headers = new Headers(response.headers)
  headers.delete('content-encoding')
  headers.delete('content-length')
  headers.delete('transfer-encoding')
  await cache.put(
    key,
    new Response(buffer, {
      status: response.status,
      statusText: response.statusText,
      headers,
    }),
  )
}

self.addEventListener('install', (event) => {
  self.skipWaiting()
  event.waitUntil(
    (async () => {
      let manifest = null
      try {
        const res = await fetch('/sw-manifest.json', { cache: 'no-store' })
        if (res.ok) manifest = await res.json()
      } catch {
        return
      }
      if (!manifest || !Array.isArray(manifest.files)) return

      const cache = await caches.open(CACHE)
      await Promise.all(
        manifest.files.map(async (url) => {
          try {
            const res = await fetch(new Request(url, { cache: 'reload' }))
            if (res.ok) await putCleaned(cache, url, res)
          } catch {
            /* 单个文件失败不阻断整体安装 */
          }
        }),
      )
    })(),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys()
      await Promise.all(
        names
          .filter((name) => name.startsWith('voyra-') && name !== CACHE)
          .map((name) => caches.delete(name)),
      )
      await self.clients.claim()
    })(),
  )
})

async function trimCache(cache) {
  const keys = await cache.keys()
  if (keys.length <= MAX_ASSET_ENTRIES) return
  await Promise.all(keys.slice(0, keys.length - MAX_ASSET_ENTRIES).map((key) => cache.delete(key)))
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (API_PREFIXES.some((prefix) => url.pathname.startsWith(prefix))) return
  if (url.pathname === '/sw.js' || url.pathname === '/sw-manifest.json') return
  if (request.headers.has('range')) return

  const isNavigation = request.mode === 'navigate'
  const isStaticAsset =
    url.pathname.startsWith('/assets/') ||
    url.pathname.startsWith('/hero/') ||
    url.pathname.startsWith('/unicomp/assets/')

  if (isNavigation) {
    event.respondWith(handleNavigation(event, url))
    return
  }

  if (isStaticAsset) {
    event.respondWith(handleAsset(event, request))
  }
})

async function handleNavigation(event, url) {
  const cache = await caches.open(CACHE)
  const cacheKey = url.pathname === '/' ? '/index.html' : url.pathname

  const cached = await cache.match(cacheKey)

  const network = fetch(event.request)
    .then((response) => {
      if (response && response.ok) {
        putCleaned(cache, cacheKey, response.clone()).catch(() => {})
      }
      return response
    })
    .catch(() => null)

  if (cached) {
    event.waitUntil(network)
    return cached
  }

  const response = await network
  if (response) return response

  return new Response(
    '<!doctype html><meta charset="utf-8"><title>离线</title><body style="font-family:system-ui;padding:48px;color:#1b1b1b"><h1 style="font-size:20px">当前离线</h1><p style="color:#666;font-size:14px">网络恢复后刷新即可继续。</p></body>',
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
  )
}

async function handleAsset(event, request) {
  const cache = await caches.open(CACHE)
  const cached = await cache.match(request)
  if (cached) return cached

  try {
    const response = await fetch(request)
    if (response && response.ok) {
      event.waitUntil(
        putCleaned(cache, request, response.clone())
          .then(() => trimCache(cache))
          .catch(() => {}),
      )
    }
    return response
  } catch {
    return new Response('', { status: 504, statusText: 'Offline' })
  }
}
