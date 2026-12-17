(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // 滚动进入动效
  const reveals = [...document.querySelectorAll('.reveal')];
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }
  // 卡片指针高光（仅下载页 Bento 卡片）
  const cards = [...document.querySelectorAll('.bento-card')];
  if (!reduce && cards.length && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let frame = 0, pending = null;
    document.addEventListener('pointermove', (ev) => {
      const card = ev.target instanceof Element ? ev.target.closest('.bento-card') : null;
      if (!card) return;
      pending = { card, x: ev.clientX, y: ev.clientY };
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (!pending) return;
        const rect = pending.card.getBoundingClientRect();
        pending.card.style.setProperty('--mx', `${Math.min(100, Math.max(0, (pending.x - rect.left) / rect.width * 100))}%`);
        pending.card.style.setProperty('--my', `${Math.min(100, Math.max(0, (pending.y - rect.top) / rect.height * 100))}%`);
      });
    }, { passive: true });
  }
  // 顶栏滚动后加深玻璃
  const head = document.getElementById('siteHead');
  const onScroll = () => head && head.classList.toggle('is-scrolled', scrollY > 12);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  // 年份
  const copy = document.querySelector('.foot-bottom span');
  if (copy && copy.textContent.includes('2026')) copy.textContent = copy.textContent.replace('2026', String(new Date().getFullYear()));
})();
