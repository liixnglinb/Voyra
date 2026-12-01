import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App'
import './index.css'
import electronAPI from './browser-api'

// 云端版本：用 HTTP 实现的 electronAPI 注入全局，页面代码无需改动
window.electronAPI = electronAPI

// 生产环境注册 Service Worker：回访时 HTML 壳与首屏资源直接从本地缓存取，
// 不再为跨境链路反复付 1s+ 的往返。注册失败不影响功能，静默降级为纯网络加载。
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js', { scope: '/', updateViaCache: 'none' })
      .then((registration) => {
        // 回访时顺手查一次新版本，10 分钟内不重复查，避免每次开页都多一次请求。
        if (!navigator.serviceWorker.controller) return
        const last = Number(localStorage.getItem('voyra-sw-check') || 0)
        if (Date.now() - last < 10 * 60 * 1000) return
        localStorage.setItem('voyra-sw-check', String(Date.now()))
        registration.update().catch(() => {})
      })
      .catch(() => {})
  })
}

// 分包加载失败自愈：部署换版后旧 hash 分包 404、或网络抖动导致动态 import 失败时，
// 页面会一直停在加载动画。监听 Vite 的 preloadError，自动整页重载一次拉取新资源；
// 用 sessionStorage 防止资源真损坏时陷入无限刷新循环。
window.addEventListener('vite:preloadError', () => {
  if (!sessionStorage.getItem('voyra-preload-retry')) {
    sessionStorage.setItem('voyra-preload-retry', '1');
    window.location.reload();
  } else {
    sessionStorage.removeItem('voyra-preload-retry');
  }
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </React.StrictMode>
)
