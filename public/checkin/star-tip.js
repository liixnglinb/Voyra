(() => {
  const tip = document.getElementById('starTip');
  const toastEl = document.querySelector('.dp-toast');
  // 记下「刚点过下载」：有的浏览器会把下载当成一次跳转，页面被带走又回来时靠它补弹
  const KEY = 'checkin-star-tip';
  let shown = false;
  const show = () => {
    if (shown) return;
    shown = true;
    tip.hidden = false;
  };
  const toast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    setTimeout(() => { toastEl.hidden = true; }, 4200);
  };
  // 点下载按钮：文件照常开始下载，点星引导同时弹出来（每次进页面只弹一次）。
  // 监听挂在 document 的捕获阶段：点击落在链接里的图标 / 文字上都收得到，也不依赖事件冒泡
  document.addEventListener('click', (ev) => {
    const hit = ev.target instanceof Element ? ev.target.closest('[data-download-kind]') : null;
    if (!hit) return;
    try { sessionStorage.setItem(KEY, String(Date.now())); } catch (e) { /* 隐私模式下存不了：只影响补弹 */ }
    show();
  }, true);
  document.getElementById('starTipClose').addEventListener('click', () => { tip.hidden = true; });
  // 30 秒内刚点过下载、页面又被重新加载：直接补弹
  try {
    const at = Number(sessionStorage.getItem(KEY) || 0);
    sessionStorage.removeItem(KEY);
    if (at && Date.now() - at < 30000) show();
  } catch (e) { /* 读不到就当没点过 */ }
  // 从 GitHub 授权回来：/checkin/?starred=ok|fail
  const starred = new URLSearchParams(location.search).get('starred');
  if (starred) {
    history.replaceState(null, '', location.pathname + location.hash);
    toast(starred === 'ok' ? '已为你点星，谢谢支持 ⭐' : '自动点星没成功，可以打开仓库页手动点一下');
  }
})();
