// 生成 Service Worker 预缓存清单。
//
// 只预缓存"首屏必需 + 每次构建都会换名"的文件：
//   - index.html（含内联样式）
//   - Vite 在 index.html 里引用的入口分包（index / vendor / lucide 及其 modulepreload）
//   - 首页 Hero 分层图（4 张 webp）
// 业务功能分包（ScheduleHub、PromptLibrary 等）按需运行时缓存，不占安装带宽。
//
// manifest 里的 version 由入口文件名派生：只要重新构建，名字就会变，
// Service Worker 据此判断是否需要换缓存。

import { readFile, writeFile, access } from 'node:fs/promises'
import path from 'node:path'
import { createHash } from 'node:crypto'

const DIST = path.resolve('dist')
const html = await readFile(path.join(DIST, 'index.html'), 'utf8')

const refs = new Set()
for (const m of html.matchAll(/(?:src|href)="(\.?\/assets\/[^"]+)"/g)) {
  refs.add(m[1].replace(/^\./, ''))
}

const heroImages = [
  '/hero/voyra-person-skin-v3.webp',
  '/hero/voyra-person-body-v2.webp',
  '/hero/voyra-person-hair-v2.webp',
  '/hero/voyra-person-collar-v2.webp',
]

const files = ['/index.html', ...refs]
for (const img of heroImages) {
  try {
    await access(path.join(DIST, img))
    files.push(img)
  } catch {
    console.warn(`[sw-manifest] 缺少 ${img}，已跳过`)
  }
}

const version = createHash('sha256').update(files.join('|')).digest('hex').slice(0, 12)
await writeFile(
  path.join(DIST, 'sw-manifest.json'),
  JSON.stringify({ version, files }, null, 2),
  'utf8',
)

// 把构建版本写进 sw.js：内容一变，浏览器才会判定有新版本并重新预缓存。
const swPath = path.join(DIST, 'sw.js')
const sw = await readFile(swPath, 'utf8')
if (!sw.includes('__SW_VERSION__')) throw new Error('[sw-manifest] dist/sw.js 缺少 __SW_VERSION__ 占位符')
await writeFile(swPath, sw.replaceAll('__SW_VERSION__', version), 'utf8')

console.log(`[sw-manifest] ${files.length} 个预缓存文件，version=${version}`)
