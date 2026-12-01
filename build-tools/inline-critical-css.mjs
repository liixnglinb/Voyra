// 首屏样式内联：把构建产物里唯一的外链样式表写回 index.html。
//
// 为什么要做：站点部署在 Cloudflare 海外节点，大陆访问时一次往返约 1.2s。
// 外链 CSS 是渲染阻塞资源，必须等 HTML 到达、解析、再发一次请求才能上屏，
// 首屏就白白多付一个 RTT。把样式内联进 HTML 后，浏览器拿到 HTML 即可首绘。
// 代价是 HTML 从 ~1KB 变成 ~150KB（gzip 后约 30KB），但省掉的是整次往返。
// 回访由 public/sw.js 直接从缓存返回 HTML，不再重复下载这部分体积。
//
// 约束：只在 CSS 无 @import、体积可控时内联；出现异常直接报错，不静默降级。

import { readFile, writeFile, stat } from 'node:fs/promises'
import path from 'node:path'

const DIST = path.resolve('dist')
const MAX_INLINE_BYTES = 300 * 1024

const htmlPath = path.join(DIST, 'index.html')
let html = await readFile(htmlPath, 'utf8')

const linkRe = /<link\b[^>]*\brel="stylesheet"[^>]*>/i
const match = html.match(linkRe)
if (!match) {
  console.log('[inline-css] 未找到外链样式表，跳过')
  process.exit(0)
}

const hrefMatch = match[0].match(/\bhref="([^"]+)"/)
if (!hrefMatch) throw new Error('[inline-css] 样式表链接缺少 href')

const href = hrefMatch[1]
const cssPath = path.join(DIST, href.replace(/^\.?\//, ''))
const css = await readFile(cssPath, 'utf8')
const { size } = await stat(cssPath)

if (/@import\b/.test(css)) throw new Error('[inline-css] 样式表包含 @import，不能直接内联')
if (size > MAX_INLINE_BYTES) throw new Error(`[inline-css] 样式表 ${(size / 1024).toFixed(1)}KB 超过内联上限`)

const styleTag = `<style data-voyra-inline-css="1">${css}</style>`
html = html.replace(match[0], styleTag)
await writeFile(htmlPath, html, 'utf8')

console.log(`[inline-css] 已内联 ${href}（${(size / 1024).toFixed(1)}KB）`)
