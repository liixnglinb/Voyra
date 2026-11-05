import { FOODS, CATEGORIES, CATEGORY_IMAGES } from './foods.js';
import { MEALS, DEFAULT_PLAN, dateKey, shiftDate, calculatePlan, nutrients, sumEntries } from './nutrition.js';
import { mealForTime, mergeBackup, copyYesterdayMeal } from './diary-utils.js';

const icons = {
 leaf:'<path d="M20 4c-8-1-16 2-15 10a6 6 0 0 0 6 6c8 1 10-8 9-16Z"/><path d="M4 21 16 9"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
 book:'<path d="M12 5v16m0-16C8 2 3 3 3 3v16s5-1 9 2c4-3 9-2 9-2V3s-5-1-9 2Z"/>',
 chart:'<path d="M4 3v17h17M8 14l4-4 4 2 5-7"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 minus:'<path d="M5 12h14"/>',
 search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
 arrow:'<path d="M5 12h14m-5-5 5 5-5 5"/>',
 chevron:'<path d="m9 5 7 7-7 7"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 11h18m-13 4h2m4 0h2"/>',
 heart:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
 sunrise:'<path d="M3 18h18M5 22h14M7 15a5 5 0 0 1 10 0M12 2v5M3 9l3 2m12 0 3-2M12 10V3m-3 3 3-3 3 3"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
 moon:'<path d="M20.9 13a9 9 0 0 1-9.9-9.9A9 9 0 1 0 20.9 13Z"/>',
 apple:'<path d="M12 7C8 3 2 7 4 14s6 8 8 6c2 2 6 1 8-6s-4-11-8-7Zm0 0c0-4 3-5 5-5"/>',
 wheat:'<path d="m4 21 14-14M9 16c-4 0-6-2-6-6 4 0 6 2 6 6Zm4-4c-4 0-6-2-6-6 4 0 6 2 6 6Zm0 0c0 4 2 6 6 6 0-4-2-6-6-6Zm4-4c0 4 2 6 6 6 0-4-2-6-6-6Z"/>',
 egg:'<path d="M20 14c0 5-3.6 8-8 8s-8-3-8-8S8 2 12 2s8 7 8 12Z"/>',
 milk:'<path d="M8 3h8v4l3 4v10H5V11l3-4V3Zm0 4h8M5 12h14"/>',
 sprout:'<path d="M12 21v-9M12 13C4 14 2 9 3 5c5-1 10 2 9 8Zm0-3c0-6 4-8 9-7 1 5-3 9-9 7Z"/>',
 nut:'<path d="M5 12c-2-6 8-12 13-7s-1 15-7 13c-1 4-7 2-8-1s0-5 2-5Z"/><path d="m8 16 8-8"/>',
 bowl:'<path d="M3 11h18a9 9 0 0 1-18 0Zm3 10h12M8 2v5m4-4v4m4-5v5"/>',
 cup:'<path d="M4 8h13v8a6.5 6.5 0 0 1-13 0V8Zm13 1h2a3 3 0 1 1 0 6h-2M7 2v2m5-2v2M3 22h16"/>',
 drop:'<path d="M12 2C8 8 4 11 4 15a8 8 0 0 0 16 0c0-4-4-7-8-13Z"/>',
 flame:'<path d="M12 2c4 5 2 6 1 9 3 0 4-3 4-4 4 5 5 9 1 13a9 9 0 0 1-12-1C1 12 8 8 12 2Z"/>',
 check:'<path d="m5 12 4 4L19 6"/>',
 x:'<path d="m6 6 12 12M6 18 18 6"/>',
 trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',
 edit:'<path d="m16 3 5 5L9 20l-6 1 1-6L16 3Zm-2 2 5 5"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.1"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
 upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 16v5h16v-5"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
 spark:'<path d="m12 3 2.7 6.3L21 12l-6.3 2.7L12 21l-2.7-6.3L3 12l6.3-2.7L12 3Z"/>',
 scale:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M7 9a6 6 0 0 1 10 0m-5 2 2-4"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 shield:'<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Z"/><path d="m8 12 3 3 5-6"/>',
 dumbbell:'<path d="m6 5 13 13M3 8l5-5m8 18 5-5M2 5l3-3m14 20 3-3M5 11l6-6m2 14 6-6"/>',
 logout:'<path d="M9 3H4v18h5m5-14 5 5-5 5M8 12h12"/>',
};
function icon(name, cls='') { return `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]||icons.leaf}</svg>`; }
const esc = v => String(v ?? '').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const round = n => Math.round(n).toLocaleString('zh-CN');
const goalNames = {lose:'温和减脂',gain:'科学增肌',maintain:'保持状态'};
const STORAGE_KEY = 'shiwei:nutrition:v1';
const freshState = () => ({version:1,profile:null,days:{},favorites:[],customFoods:[],weights:[]});
let state=freshState(), storageWarning=false;
try { const raw = JSON.parse(localStorage.getItem(STORAGE_KEY)); if(raw && raw.version===1 && typeof raw.days==='object' && Array.isArray(raw.favorites) && Array.isArray(raw.customFoods)) state={...freshState(),...raw}; } catch {storageWarning=true;}
let selectedDate = dateKey(), view='today', category='all', subgroup='all', search='', filter='all', selectedMeal=null, limit=12, offset=0, period=7, modalReturnFocus=null;
let trayOpen=false, resumeTray=false;
let fallbacks={};
fetch('./assets/image-fallbacks.json').then(r=>r.json()).then(x=>fallbacks=x).catch(()=>{});
const allFoods = () => [...FOODS,...state.customFoods];
const day = () => state.days[selectedDate] || {entries:[],water:0};
const totals = () => sumEntries(day().entries);
function plan() { if(state.profile) {try{return calculatePlan(state.profile);}catch{}} return DEFAULT_PLAN; }
function save(mutator) {
 const next=structuredClone(state); mutator(next);
 try { localStorage.setItem(STORAGE_KEY,JSON.stringify(next)); state=next; return true; }
 catch {toast('浏览器存储空间不足或不可用，本次更改未保存。请先导出备份。','error'); return false;}
}
function ensureDay(s) { return s.days[selectedDate] ||= {entries:[],water:0}; }
let toastTimer;
function toast(message, type='success') { clearTimeout(toastTimer);let box=document.querySelector('#toast');if(!box){box=document.createElement('div');box.id='toast';box.setAttribute('role','status');box.setAttribute('aria-live','polite');}const active=document.querySelector('#modal-root dialog[open],#tray-sheet[open]');(active||document.body).appendChild(box);box.innerHTML=`${icon(type==='error'?'info':'check')}<span>${esc(message)}</span>`; box.className=`show ${type}`; toastTimer=setTimeout(()=>box.className='',4400); }
function dateLabel(key) {return new Date(key+'T12:00:00').toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'long'});}
function shortDate(key){return `${key.slice(5,7)}月${key.slice(8,10)}日`;}
function empty(title, subtitle, glyph='bowl') { return `<div class="empty">${icon(glyph)}<strong>${title}</strong><p>${subtitle}</p></div>`; }
function picture(food,cls='',lazy=true) {return `<img class="${cls}" src="${esc(food.img)}" alt="${esc(food.name)}${food.illustrative?'（同类食物示意图）':''}" ${lazy?'loading="lazy"':''} decoding="async">`;}
function currentMeal(){return selectedMeal||mealForTime();}
function mobileHeader(){return `<header class="mobile-header"><a href="#today" class="brand mobile-brand" aria-label="拾味首页"><span class="brand-mark">${icon('leaf')}</span><span>拾味<small>SHIWEI</small></span></a><div class="mobile-date"><button class="icon-btn prev" data-action="prev-date" aria-label="前一天">${icon('chevron')}</button><label><span>${selectedDate===dateKey()?'今天 · ':''}${shortDate(selectedDate)}</span><input type="date" id="mobile-record-date" aria-label="选择记录日期" value="${selectedDate}" max="${dateKey()}"></label><button class="icon-btn" data-action="next-date" aria-label="后一天" ${selectedDate>=dateKey()?'disabled':''}>${icon('chevron')}</button></div><details class="mobile-data-menu"><summary aria-label="导入或导出记录" title="导入或导出记录">${icon('download')}</summary><div class="mobile-data-popup"><button data-action="import">${icon('upload')}导入记录</button><button data-action="export">${icon('download')}导出记录</button></div></details><button class="header-icon" data-action="sources" aria-label="数据说明">${icon('info')}</button></header>`;}
function trayPreview(){const t=totals(),remaining=plan().kcal-t.kcal;return `<button class="tray-preview" data-action="open-tray" aria-label="查看餐盘和饮食总结"><span class="tray-preview-icon">${icon('bowl')}<b>${day().entries.length}</b></span><span class="tray-preview-info"><strong>${selectedDate===dateKey()?'今日':'当天'}已摄入 ${round(t.kcal)} <small>kcal</small></strong><span>${remaining<0?'超出':'剩余'} ${round(Math.abs(remaining))} kcal</span></span><span class="tray-preview-action">查看餐盘 ${icon('chevron')}</span></button>`;}

function render() {
 const p=plan();
 const trayScroll=trayOpen?document.querySelector('.tray-scroll')?.scrollTop||0:0;
 document.querySelector('#app').innerHTML=`
 <aside class="sidebar">
   <a href="#today" class="brand" aria-label="拾味首页"><span class="brand-mark">${icon('leaf')}</span><span>拾味<small>SHIWEI</small></span><i>®</i></a>
   <div class="sidebar-label">YOUR WELLNESS SPACE</div>
   <nav aria-label="主导航">${[['today','grid','今日饮食'],['foods','book','食物图鉴'],['trends','chart','饮食趋势'],['plan','target','我的计划']].map(([id,glyph,name])=>`<button class="nav-item ${view===id?'active':''}" data-view="${id}">${icon(glyph)}<span>${name}</span>${view===id?'<i></i>':''}</button>`).join('')}</nav>
   <div class="sidebar-note"><span class="note-leaf">${icon('sprout')}</span><span class="eyebrow">SMALL STEPS, BIG CHANGES</span><h3>好好吃饭，<br>就是在照顾自己。</h3><p>不必追求完美，<br>每一个小改变都算数。</p><span class="note-rule"></span><small>让健康成为一种日常</small></div>
   <div class="sidebar-bottom"><button class="subtle" data-action="sources">${icon('info')}数据与使用说明</button><button class="subtle" data-action="import">${icon('upload')}导入记录</button><button class="subtle" data-action="export">${icon('download')}导出我的记录</button><div class="privacy-note">${icon('shield')} 数据仅保存在此浏览器</div></div>
 </aside>
 <main class="main">
  ${mobileHeader()}
  <header class="topbar"><div class="breadcrumb"><span>我的健康空间</span><span>/</span><strong>${{today:'今日饮食',foods:'食物图鉴',trends:'饮食趋势',plan:'我的计划'}[view]}</strong></div><div class="topbar-right"><span class="live-dot"></span><span class="autosave">本地自动保存</span><button class="profile-pill" data-action="profile"><span class="avatar">${icon('user')}</span><span>${state.profile?'我的饮食计划':'设置我的计划'}</span>${icon('down')}</button></div></header>
  <div class="page">${view==='today'?todayPage():view==='foods'?foodsPage():view==='trends'?trendsPage():planPage()}</div>
  <footer class="page-footer"><span>拾味 SHIWEI <i>·</i> 每一餐，都向更好的自己靠近。</span><div class="footer-actions"><button data-action="import">导入记录 ${icon('upload')}</button><button data-action="export">导出我的记录 ${icon('download')}</button><button data-action="sources">营养数值为参考估算 ${icon('info')}</button></div></footer>
 </main>
 ${trayPreview()}<nav class="mobile-nav" aria-label="移动端导航">${[['today','grid','今日饮食'],['foods','book','食物图鉴'],['trends','chart','饮食趋势'],['plan','target','我的计划']].map(([id,glyph,name])=>`<button class="${view===id?'active':''}" data-view="${id}" ${view===id?'aria-current="page"':''}>${icon(glyph)}<span>${name}</span></button>`).join('')}</nav><dialog id="tray-sheet" class="tray-sheet" aria-label="我的餐盘"><div class="tray-handle" aria-hidden="true"></div><div class="tray-top"><div><span class="eyebrow">MY DAILY PLATE</span><h2>我的餐盘</h2><p>${dateLabel(selectedDate)} · ${day().entries.length} 份食物</p></div><button class="icon-btn" data-action="close-tray" aria-label="关闭餐盘">${icon('x')}</button></div><div class="tray-scroll">${diaryPanel(true)}${waterPanel()}</div></dialog><input id="import-file" class="sr-only" type="file" accept="application/json,.json" aria-label="选择拾味 JSON 备份">`;
 bindPage();
 if(trayOpen){const sheet=document.querySelector('#tray-sheet');sheet.showModal();document.querySelector('.tray-scroll').scrollTop=trayScroll;document.body.classList.add('modal-open');}
}
function switchView(next,event) {
 if(next===view)return;
 const change=()=>{view=next;render();window.scrollTo({top:0,behavior:'instant'});};
 if(!document.startViewTransition||matchMedia('(prefers-reduced-motion: reduce)').matches){change();return;}
 const rect=event.target.closest('button').getBoundingClientRect();
 const x=event.clientX||rect.left+rect.width/2,y=event.clientY||rect.top+rect.height/2;
 document.documentElement.style.setProperty('--reveal-x',`${x}px`);
 document.documentElement.style.setProperty('--reveal-y',`${y}px`);
 document.startViewTransition(change);
}
function animateNutrition(previous) {
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const current=totals(),p=plan(),ring=document.querySelector('.ring-value'),number=document.querySelector('.calorie-ring strong');
 document.querySelector('.nutrition-card')?.classList.add('nutrition-celebrate');
 if(ring)ring.animate([{strokeDasharray:`${Math.min(previous.kcal/p.kcal,1)*477.52} 477.52`},{strokeDasharray:`${Math.min(current.kcal/p.kcal,1)*477.52} 477.52`}],{duration:650,easing:'cubic-bezier(.2,.8,.2,1)'});
 if(number){const start=performance.now();const tick=now=>{if(!number.isConnected)return;const t=Math.min((now-start)/650,1),ease=1-(1-t)**3;number.textContent=round(previous.kcal+(current.kcal-previous.kcal)*ease);if(t<1)requestAnimationFrame(tick);};requestAnimationFrame(tick);}
 document.querySelectorAll('.macro .progress-track span').forEach((bar,i)=>{const key=['p','c','f'][i];bar.animate([{width:`${Math.min(previous[key]/p[key]*100,100)}%`},{width:`${Math.min(current[key]/p[key]*100,100)}%`}],{duration:650,easing:'cubic-bezier(.2,.8,.2,1)'});});
}
function heading(eyebrow,title,subtitle,action='') {return `<div class="page-heading"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1><p>${subtitle}</p></div>${action}</div>`;}
function datePicker() {return `<div class="date-picker"><button class="icon-btn prev" data-action="prev-date" aria-label="前一天">${icon('chevron')}</button><label>${icon('calendar')}<span>${selectedDate===dateKey()?'今天 · ':''}${dateLabel(selectedDate)}</span><input type="date" aria-label="选择记录日期" id="record-date" value="${selectedDate}" max="${dateKey()}"></label><button class="icon-btn" data-action="next-date" aria-label="后一天" ${selectedDate>=dateKey()?'disabled':''}>${icon('chevron')}</button></div>`;}
function todayPage() {
 const t=totals(),p=plan(),remaining=p.kcal-t.kcal,progress=Math.min(t.kcal/p.kcal,1);
 return heading('A LITTLE BETTER, EVERY DAY','今日饮食<span class="title-dot">.</span>','吃得均衡一点，离目标更近一点。',datePicker())+`
 <section class="overview-row" aria-label="每日营养概览">
  <div class="nutrition-card">
   <div class="card-top"><h2>今日能量</h2><span class="soft-badge">${state.profile?goalNames[state.profile.goal]:'初始参考目标'} ${icon('leaf')}</span></div>
   <div class="energy-body"><div class="calorie-ring" style="--progress:${progress*100}%"><svg viewBox="0 0 180 180" aria-hidden="true"><circle class="ring-bg" cx="90" cy="90" r="76"/><circle class="ring-value" cx="90" cy="90" r="76" stroke-dasharray="${progress*477.52} 477.52"/></svg><div><span>已摄入热量</span><strong>${round(t.kcal)}</strong><small>kcal</small></div></div>
    <div class="energy-detail"><div class="energy-target"><span>每日目标 <button class="inline-icon" data-action="profile" aria-label="编辑每日目标">${icon('edit')}</button></span><strong>${round(p.kcal)} <small>kcal</small></strong></div><div class="energy-remaining ${remaining<0?'over':''}"><span>${remaining<0?'超出参考目标':'还可摄入'}</span><strong>${round(Math.abs(remaining))} <small>kcal</small></strong></div><div class="tiny-note">${icon('info')}${state.profile?'按你的身体数据估算':'完善身体信息，获取个人目标'}</div></div>
   </div>
   <div class="macro-row">${[['p','蛋白质','protein'],['c','碳水化合物','carbs'],['f','脂肪','fat']].map(([key,label,cls])=>`<div class="macro ${cls}"><div><span><i></i>${label}</span><small>${Math.round(t[key])}<em> / ${p[key]} g</em></small></div><div class="progress-track"><span style="width:${Math.min(t[key]/p[key]*100,100)}%"></span></div></div>`).join('')}</div>
  </div>
  <div class="inspiration-card"><img src="./assets/hero-salad.jpg" alt="搭配多种新鲜蔬菜的均衡沙拉" fetchpriority="high"><div class="inspiration-overlay"></div><div class="inspiration-content"><span class="photo-eyebrow">EAT WELL. FEEL GOOD.</span><h2>给身体好的，<br>生活会还你更好的。</h2><p>让新鲜、均衡，成为每一餐的关键词。</p><button data-action="browse-veg">探索新鲜好食材 ${icon('arrow')}</button></div><span class="image-tag">${icon('sprout')} 你的健康，由每一餐开始</span></div>
 </section>
 <section class="meal-tabs" aria-label="选择餐次">${MEALS.map(m=>{const n=sumEntries(day().entries.filter(e=>e.meal===m.id));return `<button class="meal-tab ${currentMeal()===m.id?'selected':''}" data-meal="${m.id}" aria-pressed="${currentMeal()===m.id}"><span class="meal-tab-icon ${m.id}">${icon(m.icon)}</span><span class="meal-tab-info"><strong>${m.name}<small>${m.en}</small></strong><span><b>${round(n.kcal)}</b> / ${round(p.kcal*m.share)} <small>kcal</small></span></span>${icon('chevron')}</button>`;}).join('')}</section>
 <div class="content-columns"><section class="food-panel">${foodExplorer(false)}</section><aside class="diary-column">${diaryPanel()}${waterPanel()}<div class="gentle-note">${icon('spark')}<p>食物没有好坏之分。<br>找到适合自己的节奏，就很好。</p></div></aside></div>`;
}
function foodsPage() {return heading('KNOW YOUR FOOD','食物图鉴<span class="title-dot">.</span>','从一颗蓝莓到一顿家常饭，了解食物，也了解自己的选择。',`<button class="primary-btn" data-action="custom">${icon('plus')}自定义食物</button>`)+`<div class="library-banner"><div>${icon('book')}<span><strong>${allFoods().length} 种日常食物</strong><small>图片 · 热量 · 三大营养素 · 常用份量</small></span></div><p>所有食物都可以添加到任意餐次</p><button class="text-btn" data-action="sources">查看数据说明 ${icon('arrow')}</button></div><section class="food-panel standalone">${foodExplorer(true)}</section>`;}
function filteredFoods() {return allFoods().filter(f=> (category==='all'||f.category===category) && (subgroup==='all'||f.group===subgroup) && (!search||`${f.name} ${f.en} ${f.keywords||''}`.toLowerCase().includes(search.toLowerCase())) && (filter==='all'||filter==='favorite'&&state.favorites.includes(f.id)||filter==='protein'&&f.p>=10||filter==='light'&&f.kcal<=60));}
function foodExplorer(standalone) {
 const matches=filteredFoods();
 return `<div class="section-heading"><div><h2>${standalone?'发现每一种好食物':'今天，想吃点什么？'}</h2><p>${standalone?'为每一个选择，多了解一点。':'选一份喜欢的，记录一份好好生活。'}</p></div>${!standalone?`<button class="text-btn" data-action="custom">${icon('plus')}自定义</button>`:''}</div>
 <div class="discovery-controls"><div class="food-search">${icon('search')}<input id="food-search" type="search" placeholder="搜索鸡蛋、蓝莓、湘菜…" value="${esc(search)}" aria-label="搜索食物"><kbd>⌕</kbd></div>
 <div class="category-list" role="group" aria-label="食物分类">${CATEGORIES.map(([id,name,glyph])=>`<button class="category-chip ${category===id?'active':''}" data-category="${id}" aria-pressed="${category===id}">${icon(glyph)}${name}</button>`).join('')}</div></div>
 ${['chain','cuisine'].includes(category)?`<details class="brand-drawer" open><summary><span class="stack-mark"><i></i><i></i><i>${icon('cup')}</i></span><span><strong>${category==='chain'?'连锁餐饮 · 按品牌挑选':'中国家常菜 · 按菜系挑选'}</strong><small>点击展开或收起，横向滑动查看更多</small></span>${icon('down')}</summary><div class="brand-track" aria-label="按品牌筛选">${['all',...new Set(FOODS.filter(f=>f.category===category).map(f=>f.group))].map(name=>`<button class="brand-chip ${subgroup===name?'active':''}" data-group="${esc(name)}" aria-pressed="${subgroup===name}">${name==='all'?(category==='chain'?'全部品牌':'全部菜系'):esc(name)}</button>`).join('')}</div><p class="brand-note">${category==='chain'?'营养为人工估算，糖度、份量与门店做法不同会影响结果；以实际标签为准。':'家常菜热量受配方、用油和份量影响，按实际可食部记录。'}</p></details>`:''}
 <div class="filter-row"><div class="filter-tabs" role="group" aria-label="食物筛选">${[['all','全部'],['favorite','我的收藏'],['protein','高蛋白'],['light','低热量']].map(([id,label])=>`<button class="${filter===id?'active':''}" data-filter="${id}">${label}</button>`).join('')}</div><span class="food-unit-note">每 100 g 可食部分</span></div>
 <div id="food-results">${foodResults(matches)}</div>`;
}
function foodResults(matches=filteredFoods()) {
 return `<div class="food-grid">${matches.slice(offset,offset+limit).map(f=>`<article class="food-card"><div class="food-photo"><button class="food-photo-open" data-food="${f.id}" aria-label="查看${esc(f.name)}并添加">${picture(f)}</button><button class="favorite-btn ${state.favorites.includes(f.id)?'saved':''}" data-favorite="${f.id}" aria-label="${state.favorites.includes(f.id)?'取消收藏':'收藏'}${esc(f.name)}" aria-pressed="${state.favorites.includes(f.id)}">${icon('heart')}</button>${f.illustrative?'<span class="food-label illustrative">示意图片</span>':f.p>=10?'<span class="food-label">高蛋白</span>':f.kcal<=60?'<span class="food-label light">轻盈之选</span>':''}</div><div class="food-info"><button class="food-name" data-food="${f.id}"><h3>${esc(f.name)}</h3><span>${esc(f.en.split(' ').filter(w=>w.length>2).slice(0,2).join(' '))}</span></button><div class="compact-nutrition"><div><strong>${f.estimate?'≈':''}${f.kcal}</strong> kcal / 100g ${f.illustrative?'<small>图片示意</small>':''}</div><div class="compact-macros"><span>蛋白 ${f.p}g</span><span>碳水 ${f.c}g</span><span>脂肪 ${f.f}g</span></div></div><div class="food-info-bottom"><div class="food-calories"><strong>${f.estimate?'≈':''}${f.kcal}</strong><small> kcal <span>/ 100g</span></small></div><button class="add-food-btn" data-food="${f.id}" aria-label="添加${esc(f.name)}">${icon('plus')}</button></div></div></article>`).join('')}</div>${matches.length===0?empty('暂时没有找到','试试其他关键词，或添加自己的食物。','search'):''}<div class="food-grid-footer"><span>显示 ${matches.length?offset+1:0}–${Math.min(offset+limit,matches.length)} / ${matches.length} 种食物</span><div class="page-actions">${offset>0?`<button class="load-more" data-action="previous">${icon('chevron')}上一组</button>`:''}${matches.length>offset+limit?`<button class="load-more" data-action="more">${limit>=60?'下一组':'发现更多食物'} ${icon('down')}</button>`:`<span class="end-note">每一种食物，都有自己的营养</span>`}</div></div>`;
}
function diaryPanel(sheet=false) {
 const p=plan(), entries=day().entries, t=totals(),yesterday=shiftDate(selectedDate,-1),previous=state.days[yesterday]?.entries||[],copied=new Set(entries.map(e=>e.copiedFrom).filter(Boolean));
 return `<section class="diary-card ${sheet?'diary-card-sheet':''}"><div class="diary-title">${sheet?'<span class="diary-sheet-caption">按餐次查看与编辑</span>':'<h2>我的餐盘</h2>'}<div class="diary-title-actions"><span class="count-pill">${entries.length} 份食物</span><button class="clear-diary" data-action="clear-diary" ${entries.length?'':'disabled'}>清空</button></div></div><p class="diary-date">${dateLabel(selectedDate)} ${icon('bowl')}</p><div class="diary-meals">${MEALS.map(m=>{const list=entries.filter(e=>e.meal===m.id),n=sumEntries(list),source=previous.filter(e=>e.meal===m.id),available=source.filter(e=>!copied.has(`${yesterday}:${m.id}:${e.id}`));return `<div class="diary-meal"><div class="diary-meal-head"><span>${icon(m.icon)}<strong>${m.name}</strong></span><div class="diary-meal-actions">${source.length?`<button class="copy-meal" data-copy="${m.id}" aria-label="复制昨日${m.name}" ${available.length?'':'disabled'}>${available.length?'复制昨日':'已复制'}</button>`:''}<span>${round(n.kcal)} <small>kcal</small></span><button class="meal-add" data-add-meal="${m.id}" aria-label="为${m.name}添加食物">${icon('plus')}</button></div></div>${list.length?list.map(e=>`<div class="diary-entry"><button data-entry="${esc(e.id)}" class="entry-food">${picture(e.food,'entry-image')}<span><strong>${esc(e.food.name)}</strong><small>${e.grams} g · ${round(nutrients(e.food,e.grams).kcal)} kcal</small></span></button><button class="entry-delete" data-delete="${esc(e.id)}" aria-label="删除${esc(e.food.name)}">${icon('x')}</button></div>`).join(''):`<button class="meal-empty" data-add-meal="${m.id}">${icon('plus')}记录${m.name}，从这里开始</button>`}</div>`;}).join('')}</div><div class="diary-total"><span>当天总计</span><strong>${round(t.kcal)}<small> / ${round(p.kcal)} kcal</small></strong></div><button class="report-btn" data-action="report">查看今日饮食总结 ${icon('arrow')}</button></section>`;
}
function waterPanel() {const n=day().water||0;return `<section class="water-card"><div class="water-title"><span class="water-icon">${icon('drop')}</span><div><h3>也别忘了，喝点水</h3><p>每一小口，都是好习惯</p></div></div><div class="water-bottom"><strong>${n}<small> ml</small></strong><div><button class="water-minus" data-water="-250" aria-label="减少250毫升饮水" ${n===0?'disabled':''}>${icon('minus')}</button><button class="water-plus" data-water="250">${icon('plus')}250 ml</button></div></div></section>`;}
function trendsPage() {
 const keys=Array.from({length:period},(_,i)=>shiftDate(dateKey(),i-period+1));
 const values=keys.map(k=>sumEntries(state.days[k]?.entries));
 const recorded=keys.filter(k=>state.days[k]?.entries?.length).length;
 const avg=key=> recorded?values.reduce((s,v)=>s+v[key],0)/recorded:0;
 const max=Math.max(plan().kcal*1.2,...values.map(v=>v.kcal));
 return heading('PROGRESS, NOT PERFECTION','看见你的改变<span class="title-dot">.</span>','记录的意义，是更了解自己。每一次认真吃饭，都值得被看见。',`<div class="period-toggle"><button data-period="7" class="${period===7?'active':''}">近 7 天</button><button data-period="30" class="${period===30?'active':''}">近 30 天</button></div>`)+`
 <div class="trend-stats">${[[`${recorded}<small> / ${period} 天</small>`,'饮食记录天数','calendar'],[`${round(avg('kcal'))}<small> kcal</small>`,'记录日平均热量','flame'],[`${round(avg('p'))}<small> g</small>`,'记录日平均蛋白质','egg'],[`${state.weights.length?state.weights.at(-1).value:'—'}<small> kg</small>`,'最近记录体重','scale']].map(([value,label,glyph])=>`<div class="trend-stat">${icon(glyph)}<span>${label}</span><strong>${value}</strong></div>`).join('')}</div>
 <section class="chart-card"><div class="section-heading"><div><h2>能量摄入趋势</h2><p>空白日期表示尚未记录，平均值只计算有记录的日期。</p></div><span class="chart-legend"><i></i>摄入热量 <b></b>当前参考目标</span></div><div class="chart-body"><div class="chart-y"><span>${round(max)}</span><span>${round(max/2)}</span><span>0 kcal</span></div><div class="chart-plot"><div class="chart-grid"></div><div class="target-line" style="bottom:${plan().kcal/max*100}%"><span>${plan().kcal} kcal</span></div><div class="chart-bars ${period===30?'compact':''}">${keys.map((k,i)=>`<button class="chart-bar" data-chart-date="${k}" aria-label="${k}：${Math.round(values[i].kcal)}千卡"><span class="bar-area"><span class="bar-fill ${k===dateKey()?'is-today':''}" style="height:${values[i].kcal/max*100}%"><em>${round(values[i].kcal)}</em></span></span><span class="bar-date">${period===7||i%5===0||i===period-1?k.slice(5).replace('-','/'):'·'}</span></button>`).join('')}</div></div></div>${!recorded?'<div class="chart-empty-label">从今天的第一餐开始，慢慢画出你的健康轨迹。</div>':''}</section>
 <section class="weight-card"><div class="section-heading"><div><h2>体重记录</h2><p>体重会自然波动，请关注长期变化。</p></div><button class="secondary-btn" data-action="weight">${icon('plus')}记录体重</button></div>${state.weights.length?`<div class="weight-list">${state.weights.slice(-8).reverse().map(w=>`<div><span>${esc(w.date)}</span><strong>${w.value}<small> kg</small></strong><button class="icon-btn" data-weight-delete="${esc(w.id)}" aria-label="删除${esc(w.date)}的体重记录">${icon('x')}</button></div>`).join('')}</div>`:empty('还没有体重记录','开始记录，让变化有迹可循。','scale')}</section>`;
}
function planPage() {
 const p=plan(),profile=state.profile;
 return heading('YOUR PLAN, YOUR PACE','找到适合你的节奏<span class="title-dot">.</span>','以身体数据为起点，让每天的饮食更有方向。',`<button class="primary-btn" data-action="profile">${icon('edit')}${profile?'调整我的计划':'创建我的计划'}</button>`)+`
 <div class="plan-hero"><div><span class="eyebrow">PERSONAL NUTRITION PLAN</span><h2>${profile?goalNames[profile.goal]:'好好生活，从好好吃饭开始。'}</h2><p>${profile?'根据你的身体数据和活动水平，估算每日能量需求。':'填写身高、体重、年龄和日常活动量，获取自己的饮食参考目标。'}</p><button data-action="profile">${profile?'重新评估我的目标':'开启我的饮食计划'} ${icon('arrow')}</button></div><span class="plan-plant">${icon('sprout')}</span></div>
 <div class="plan-grid"><section class="plan-details"><div class="section-heading"><h2>我的身体档案</h2>${icon('user')}</div>${profile?`<div class="body-data">${[['身高',profile.height,'cm'],['体重',profile.weight,'kg'],['年龄',profile.age,'岁'],['BMI',p.bmi,''],['基础代谢估算',p.bmr,'kcal'],['日常消耗估算',p.tdee,'kcal']].map(([name,value,unit])=>`<div><span>${name}</span><strong>${value}<small> ${unit}</small></strong></div>`).join('')}</div>`:empty('先认识现在的自己','你的身体信息仅保存在当前浏览器。','user')}</section><section class="plan-details"><div class="section-heading"><h2>每日参考目标</h2><span class="soft-badge">${profile?'个人估算':'初始示例'}</span></div><div class="plan-calories"><strong>${round(p.kcal)}</strong><span>kcal / 天</span></div><div class="plan-macros">${[['p','蛋白质'],['c','碳水化合物'],['f','脂肪']].map(([key,label])=>`<div><span>${label}</span><strong>${p[key]}<small> g</small></strong></div>`).join('')}</div><p class="plan-smallprint">${profile?'目标为估算值，可随身体状态和活动变化重新评估。':'2000 kcal 仅为初始界面参考，请完善信息获取个人估算。'}</p></section></div>
 <section class="meal-plan-card"><div class="section-heading"><div><h2>把能量，分配给每一餐</h2><p>25% 早餐 · 35% 午餐 · 30% 晚餐 · 10% 加餐，可按生活作息灵活安排。</p></div>${icon('bowl')}</div><div class="meal-plan-row">${MEALS.map(m=>`<div><span class="meal-tab-icon ${m.id}">${icon(m.icon)}</span><span>${m.name}<small>${Math.round(m.share*100)}%</small></span><strong>${round(p.kcal*m.share)}<small> kcal</small></strong></div>`).join('')}</div></section><div class="method-note">${icon('info')}<p>使用 Mifflin–St Jeor 公式估算静息能量，再根据活动量和目标调整。这是成人日常记录工具，非个体化医疗方案。<button data-action="sources">了解计算方式与适用范围 ${icon('arrow')}</button></p></div>`;
}

function bindPage() {
 document.querySelector('#app').onclick=onPageClick;
 document.querySelector('#food-search')?.addEventListener('input',e=>{search=e.target.value;limit=12;offset=0;updateResults();});
 document.querySelectorAll('#record-date,#mobile-record-date').forEach(input=>input.addEventListener('change',e=>{if(e.target.value&&e.target.value<=dateKey()){selectedDate=e.target.value;render();}}));
 document.querySelector('#food-results')?.addEventListener('click',e=>{if(e.target.closest('[data-favorite],[data-food]')){e.stopPropagation();onPageClick(e);}});
 document.querySelector('#import-file').addEventListener('change',importData);
 const sheet=document.querySelector('#tray-sheet');
 sheet.addEventListener('cancel',e=>{e.preventDefault();closeTray();});
 sheet.addEventListener('click',e=>{if(e.target===sheet)closeTray();});
 const track=document.querySelector('.brand-track');
 if(track){let timer;track.addEventListener('scroll',()=>{clearTimeout(timer);timer=setTimeout(()=>{if(!track.isConnected)return;const x=track.getBoundingClientRect().left+15;const buttons=[...track.querySelectorAll('[data-group]')];const closest=buttons.reduce((a,b)=>Math.abs(b.getBoundingClientRect().left-x)<Math.abs(a.getBoundingClientRect().left-x)?b:a);if(closest.dataset.group!==subgroup){subgroup=closest.dataset.group;limit=12;offset=0;buttons.forEach(el=>{const active=el===closest;el.classList.toggle('active',active);el.setAttribute('aria-pressed',String(active));});updateResults();}},180);},{passive:true});}
}
function updateResults() {const el=document.querySelector('#food-results'); if(el)el.innerHTML=foodResults();}
function openTray(){if(!matchMedia('(max-width: 1023px)').matches)return;trayOpen=true;const sheet=document.querySelector('#tray-sheet');if(!sheet.open)sheet.showModal();document.body.classList.add('modal-open');}
function closeTray(){trayOpen=false;document.querySelector('#tray-sheet')?.close();document.body.classList.remove('modal-open');document.querySelector('.tray-preview')?.focus({preventScroll:true});}
function suspendTray(){if(trayOpen){resumeTray=true;trayOpen=false;document.querySelector('#tray-sheet')?.close();document.body.classList.remove('modal-open');}}
function scrollToFood(){requestAnimationFrame(()=>document.querySelector('.discovery-controls')?.scrollIntoView({behavior:'smooth',block:'start'}));}
function onPageClick(event) {
 const button=event.target.closest('button,a.brand'); if(!button)return;
 if(button.matches('a.brand')) {event.preventDefault();view='today';render();return;}
 const d=button.dataset;
 if(d.view) {switchView(d.view,event);return;}
 if(d.food) {openFood(allFoods().find(f=>f.id===d.food));return;}
 if(d.entry) {const entry=day().entries.find(e=>e.id===d.entry);if(entry){if(button.closest('#tray-sheet'))suspendTray();openFood(entry.food,entry);}return;}
 if(d.favorite){if(save(s=>{const i=s.favorites.indexOf(d.favorite);i<0?s.favorites.push(d.favorite):s.favorites.splice(i,1);})) updateResults();return;}
 if(d.category){category=d.category;subgroup='all';limit=12;offset=0;render();return;}
 if(d.group){subgroup=d.group;limit=12;offset=0;document.querySelectorAll('[data-group]').forEach(el=>{const active=el.dataset.group===subgroup;el.classList.toggle('active',active);el.setAttribute('aria-pressed',String(active));});button.scrollIntoView({behavior:'smooth',block:'nearest',inline:'start'});updateResults();return;}
 if(d.filter){filter=d.filter;limit=12;offset=0;render();return;}
 if(d.meal){selectedMeal=d.meal;render();scrollToFood();return;}
 if(d.addMeal){if(trayOpen)closeTray();selectedMeal=d.addMeal;view='today';render();scrollToFood();toast(`为${MEALS.find(m=>m.id===selectedMeal).name}选择食物`);return;}
 if(d.copy){const copied=copyYesterdayMeal(state.days,selectedDate,d.copy,()=>crypto.randomUUID());if(!copied.length){toast('昨日没有可复制的新记录','error');return;}const previous=totals();if(save(s=>ensureDay(s).entries.push(...copied))){render();animateNutrition(previous);toast(`已复制昨日${MEALS.find(m=>m.id===d.copy).name}的 ${copied.length} 份食物`);}return;}
 if(d.delete){if(save(s=>{ensureDay(s).entries=ensureDay(s).entries.filter(e=>e.id!==d.delete);})){render();toast('已移除这份食物');}return;}
 if(d.water){const next=Math.max(0,(day().water||0)+Number(d.water));if(next>10000){toast('今日饮水记录已达 10000 ml，请检查记录。','error');return;}if(save(s=>ensureDay(s).water=next))render();return;}
 if(d.period){period=+d.period;render();return;}
 if(d.chartDate){selectedDate=d.chartDate;view='today';render();return;}
 if(d.weightDelete){if(save(s=>s.weights=s.weights.filter(w=>w.id!==d.weightDelete)))render();return;}
 switch(d.action){
 case 'profile':openProfile();break;
 case 'custom':openCustom();break;
 case 'weight':openWeight();break;
 case 'prev-date':selectedDate=shiftDate(selectedDate,-1);render();break;
 case 'next-date':if(selectedDate<dateKey()){selectedDate=shiftDate(selectedDate,1);render();}break;
 case 'more':if(limit>=60){offset+=limit;limit=12;}else limit=Math.min(limit+12,60);updateResults();if(limit===12)document.querySelector('.food-panel')?.scrollIntoView({behavior:'smooth',block:'start'});break;
 case 'previous':offset=Math.max(0,offset-60);limit=60;updateResults();document.querySelector('.food-panel')?.scrollIntoView({behavior:'smooth',block:'start'});break;
 case 'browse-veg':category='veg';subgroup='all';filter='all';search='';render();document.querySelector('.food-panel').scrollIntoView({behavior:'smooth',block:'start'});break;
 case 'report':if(button.closest('#tray-sheet'))suspendTray();openReport();break;
 case 'sources':openSources();break;
 case 'import':document.querySelector('#import-file').click();break;
 case 'export':exportData();break;
 case 'open-tray':openTray();break;
 case 'close-tray':closeTray();break;
 case 'clear-diary':if(day().entries.length&&confirm(`清空 ${dateLabel(selectedDate)} 的所有饮食记录？饮水记录会保留。`)){if(save(s=>ensureDay(s).entries=[])){render();toast('已清空当天的饮食记录');}}break;
 }
}
function openModal(content, cls='') {
 modalReturnFocus=document.activeElement;
 document.querySelector('#modal-root').innerHTML=`<div class="modal-backdrop"><dialog class="modal ${cls}" aria-label="${cls==='food-modal'?'记录食物':cls==='profile-modal'?'我的饮食计划':'详情'}"><button class="modal-close icon-btn" aria-label="关闭">${icon('x')}</button>${content}</dialog></div>`;
 const dialog=document.querySelector('#modal-root dialog'),close=dialog.querySelector('.modal-close');
 const title=dialog.querySelector('h2')?.textContent||'详情';
 const scroll=document.createElement('div');scroll.className='modal-scroll-area';
 [...dialog.children].filter(node=>node!==close).forEach(node=>scroll.appendChild(node));
 const action=scroll.querySelector('form button[type="submit"],#report-close');
 const header=document.createElement('header');header.className='modal-sticky-header';header.innerHTML=`<span class="sheet-grabber" aria-hidden="true"></span><h2>${esc(title)}</h2>`;
 dialog.prepend(header);dialog.appendChild(scroll);
 if(action){const form=action.closest('form');if(form)action.setAttribute('form',form.id);const footer=document.createElement('div');footer.className='modal-action-bar';footer.appendChild(action);dialog.appendChild(footer);}
 dialog.showModal();document.body.classList.add('modal-open');
 dialog.addEventListener('cancel',e=>{e.preventDefault();closeModal();});
 close.onclick=closeModal;
 dialog.addEventListener('click',e=>{if(e.target===dialog)closeModal();});
}
function closeModal(){document.querySelector('#modal-root dialog')?.close();document.querySelector('#modal-root').innerHTML='';document.body.classList.remove('modal-open');if(resumeTray){resumeTray=false;trayOpen=true;requestAnimationFrame(()=>{const sheet=document.querySelector('#tray-sheet');if(sheet&&!sheet.open){sheet.showModal();document.body.classList.add('modal-open');}});}else modalReturnFocus?.isConnected&&modalReturnFocus.focus({preventScroll:true});}
function openFood(food, entry=null) {
 if(!food)return;
 const grams=entry?.grams||food.portion, meal=entry?.meal||currentMeal();let mealManuallyChosen=false;
 openModal(`<div class="food-modal-visual">${picture(food,'',false)}<span class="soft-badge">${esc(CATEGORIES.find(c=>c[0]===food.category)?.[1]||'自定义')}</span></div><div class="food-modal-body"><span class="eyebrow">A GOOD CHOICE FOR YOUR DAY</span><h2>${esc(food.name)}</h2><p class="food-en">${esc(food.en)}</p><div class="nutrition-facts"><div><strong>${food.kcal}</strong><span>kcal / 100g</span></div><div><strong>${food.p}g</strong><span>蛋白质</span></div><div><strong>${food.c}g</strong><span>碳水</span></div><div><strong>${food.f}g</strong><span>脂肪</span></div></div><form id="add-food-form"><label class="field-label" for="grams">这次吃了多少？</label><div class="portion-pills"><button type="button" data-portion="${food.portion}">1 份 · ${esc(food.unit)} (${food.portion}g)</button><button type="button" data-portion="100">100 g</button><button type="button" data-portion="${food.portion*2}">2 份</button></div><div class="grams-input"><button type="button" id="grams-minus" aria-label="减少10克">${icon('minus')}</button><input id="grams" name="grams" type="number" required min="1" max="3000" step="1" value="${grams}" aria-label="食用克数"><span>g</span><button type="button" id="grams-plus" aria-label="增加10克">${icon('plus')}</button></div><div class="wheel-caption">滑动选择常用克数 <small>也可直接输入</small></div><div class="portion-wheel" role="group" aria-label="常用份量，横向滑动选择">${[...new Set([25,50,75,100,125,150,200,250,300,400,500,750,1000,food.portion,grams])].filter(n=>n>=1&&n<=3000).sort((a,b)=>a-b).map(n=>`<button type="button" data-wheel="${n}" aria-label="${n}克">${n}<small>g</small></button>`).join('')}</div><label class="field-label" for="meal-select">记录到 ${dateLabel(selectedDate)}</label><select id="meal-select" name="meal">${MEALS.map(m=>`<option value="${m.id}" ${m.id===meal?'selected':''}>${m.name}</option>`).join('')}</select><div class="portion-total"><span>本次摄入</span><strong id="portion-kcal">${round(nutrients(food,grams).kcal)} <small>kcal</small></strong></div><p class="portion-macros" id="portion-macros"></p><button class="primary-btn full" type="submit">${icon(entry?'check':'plus')}${entry?'保存修改':'添加到我的餐盘'}</button><p class="food-disclaimer">${food.illustrative||fallbacks[food.imageKey]?'图片仅供示意 · ':''}${food.category==='chain'?'品牌营养数据为人工估算，并非商家官方数值 · ':''}可食部分参考值，实际营养因品牌和做法而异。</p></form></div>`,'food-modal');
 const input=document.querySelector('#grams');
 document.querySelector('#meal-select').addEventListener('change',()=>{mealManuallyChosen=true;});
 const update=()=>{const g=+input.value;const n=nutrients(food,g);document.querySelector('#portion-kcal').innerHTML=`${round(n.kcal)} <small>kcal</small>`;document.querySelector('#portion-macros').textContent=`蛋白质 ${n.p.toFixed(1)}g · 碳水 ${n.c.toFixed(1)}g · 脂肪 ${n.f.toFixed(1)}g`;document.querySelectorAll('[data-portion]').forEach(b=>b.classList.toggle('active',+b.dataset.portion===g));document.querySelectorAll('[data-wheel]').forEach(b=>b.classList.toggle('active',+b.dataset.wheel===g));};
 const wheel=document.querySelector('.portion-wheel');let wheelTimer,wheelTouched=false;
 input.addEventListener('input',()=>{wheelTouched=false;clearTimeout(wheelTimer);update();});
 const syncWheel=()=>{if(!wheel.isConnected)return;const box=wheel.getBoundingClientRect(),center=box.left+box.width/2;const candidates=[...wheel.querySelectorAll('button')];const closest=candidates.reduce((best,el)=>Math.abs(el.getBoundingClientRect().left+el.offsetWidth/2-center)<Math.abs(best.getBoundingClientRect().left+best.offsetWidth/2-center)?el:best);wheel.querySelectorAll('button').forEach(el=>el.classList.toggle('active',el===closest));if(+input.value!==+closest.dataset.wheel){input.value=closest.dataset.wheel;update();}};
 for(const type of ['pointerdown','wheel','keydown'])wheel.addEventListener(type,()=>{wheelTouched=true;},{passive:true});
 wheel.addEventListener('scroll',()=>{if(!wheelTouched)return;clearTimeout(wheelTimer);wheelTimer=setTimeout(syncWheel,140);},{passive:true});
 wheel.addEventListener('click',e=>{const b=e.target.closest('[data-wheel]');if(!b)return;input.value=b.dataset.wheel;update();b.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'nearest',inline:'center'});});
 requestAnimationFrame(()=>{const target=wheel.querySelector('[data-wheel="'+input.value+'"]');if(target){wheel.scrollLeft=target.offsetLeft-wheel.offsetLeft-wheel.clientWidth/2+target.offsetWidth/2;target.classList.add('active');}});
 document.querySelectorAll('[data-portion]').forEach(b=>b.onclick=()=>{input.value=b.dataset.portion;update();});
 document.querySelector('#grams-minus').onclick=()=>{input.value=Math.max(1,+input.value-10);update();};
 document.querySelector('#grams-plus').onclick=()=>{input.value=Math.min(3000,+input.value+10);update();};
 update();
 document.querySelector('#add-food-form').onsubmit=e=>{e.preventDefault();const g=+input.value;const m=document.querySelector('#meal-select').value;if(!Number.isFinite(g)||g<1||g>3000)return;const previous=totals();const ok=save(s=>{const record={id:entry?.id||crypto.randomUUID(),food:structuredClone(food),grams:g,meal:m,...(entry?.copiedFrom?{copiedFrom:entry.copiedFrom}:{})};const list=ensureDay(s).entries;const i=entry?list.findIndex(x=>x.id===entry.id):-1;if(i>=0)list[i]=record;else list.push(record);});if(ok){if(mealManuallyChosen&&!entry)selectedMeal=m;const submit=e.submitter;submit.disabled=true;submit.classList.add('completed');submit.innerHTML=`<span class="completion-check">${icon('check')}</span><span class="completion-particles" aria-hidden="true">✦ · ✧ · ✦</span><span class="sr-only">已保存</span>`;const dialog=document.querySelector('#modal-root dialog');const finish=()=>{if(dialog?.isConnected)closeModal();render();animateNutrition(previous);toast(entry?'已更新这份食物':`已将${food.name}添加到${MEALS.find(x=>x.id===m).name}`);};setTimeout(finish,matchMedia('(prefers-reduced-motion: reduce)').matches?0:550);}};
}
function openProfile() {
 const p=state.profile||{sex:'female',height:'',weight:'',age:'',activity:1.375,goal:'lose',special:false};
 openModal(`<div class="modal-heading"><span class="modal-symbol">${icon('target')}</span><span class="eyebrow">MAKE IT PERSONAL</span><h2>你的目标，值得认真对待。</h2><p>填一点身体信息，为每一餐找到方向。</p></div><form id="profile-form"><label class="field-label">你希望达到什么目标？</label><div class="goal-options">${[['lose','leaf','温和减脂','适度能量缺口'],['gain','dumbbell','科学增肌','适度能量盈余'],['maintain','target','保持状态','平衡日常消耗']].map(([id,glyph,label,sub])=>`<label class="goal-option"><input type="radio" name="goal" value="${id}" ${p.goal===id?'checked':''}>${icon(glyph)}<strong>${label}</strong><small>${sub}</small></label>`).join('')}</div><div class="form-grid"><label>生理性别<select name="sex"><option value="female" ${p.sex==='female'?'selected':''}>女性</option><option value="male" ${p.sex==='male'?'selected':''}>男性</option></select></label><label>年龄 <small>岁</small><input name="age" type="number" placeholder="例如 28" value="${p.age}" min="18" max="100" step="1" required></label><label>身高 <small>cm</small><input name="height" type="number" placeholder="例如 165" value="${p.height}" min="120" max="230" step="0.1" required></label><label>体重 <small>kg</small><input name="weight" type="number" placeholder="例如 60" value="${p.weight}" min="30" max="300" step="0.1" required></label></div><label class="field-label" for="activity">你的日常活动量</label><select id="activity" name="activity"><option value="1.2" ${p.activity===1.2?'selected':''}>久坐为主 · 很少运动</option><option value="1.375" ${p.activity===1.375?'selected':''}>轻度活动 · 每周运动 1–3 天</option><option value="1.55" ${p.activity===1.55?'selected':''}>中度活动 · 每周运动 3–5 天</option><option value="1.725" ${p.activity===1.725?'selected':''}>高度活动 · 每周运动 6–7 天</option></select><label class="checkbox-field"><input type="checkbox" name="special" ${p.special?'checked':''}>我处于孕期、哺乳期，或有需专业指导的饮食需求</label><div id="plan-preview" class="plan-preview"></div><p id="profile-error" class="form-error" role="alert"></p><button type="submit" class="primary-btn full">${icon('check')}生成并保存我的计划</button><p class="form-footnote">仅供 18 岁及以上一般健康成人参考。身体数据保存在此浏览器。</p></form>`,'profile-modal');
 const form=document.querySelector('#profile-form');
 const get=()=>{const f=new FormData(form);return {height:+f.get('height'),weight:+f.get('weight'),age:+f.get('age'),sex:f.get('sex'),activity:+f.get('activity'),goal:f.get('goal'),special:f.has('special')};};
 const update=()=>{try{const n=calculatePlan(get());document.querySelector('#plan-preview').innerHTML=`<span>你的每日能量参考目标<small>按当前资料估算</small></span><strong>${round(n.kcal)}<small> kcal</small></strong>`;}catch{document.querySelector('#plan-preview').innerHTML='<span>完成信息后，即可预览每日参考目标。</span>';}};
 form.addEventListener('input',()=>{document.querySelector('#profile-error').textContent='';update();});update();
 form.onsubmit=e=>{e.preventDefault();try{const profile=get();calculatePlan(profile);if(save(s=>s.profile=profile)){closeModal();render();toast('个人饮食计划已保存，今天也要好好吃饭。');}}catch(error){document.querySelector('#profile-error').textContent=error.message;}};
}
function openCustom() {
 openModal(`<div class="modal-heading"><span class="eyebrow">YOUR FOOD, YOUR WAY</span><h2>把喜欢的食物，也记下来。</h2><p>按包装营养表或可靠食谱填写每 100g 的数值。</p></div><form id="custom-form"><label class="field-label" for="custom-name">食物名称</label><input id="custom-name" name="name" placeholder="例如：我的早餐三明治" maxlength="40" required><div class="form-grid"><label>食物分类<select name="category">${CATEGORIES.slice(1).map(([id,name])=>`<option value="${id}">${name}</option>`).join('')}</select></label><label>每份重量 <small>g</small><input name="portion" type="number" min="1" max="3000" step="1" value="100" required></label><label>热量 <small>kcal / 100g</small><input name="kcal" type="number" min="0" max="900" step="0.1" required></label><label>蛋白质 <small>g / 100g</small><input name="p" type="number" min="0" max="100" step="0.1" required></label><label>碳水化合物 <small>g / 100g</small><input name="c" type="number" min="0" max="100" step="0.1" required></label><label>脂肪 <small>g / 100g</small><input name="f" type="number" min="0" max="100" step="0.1" required></label></div><label class="upload-field">${icon('upload')}<span>添加食物图片<small>可选 · JPG / PNG / WebP，最大 5 MB</small></span><input type="file" name="image" accept="image/jpeg,image/png,image/webp"></label><p id="custom-image-name" class="form-footnote">未上传时使用同类食物示意图。</p><p class="form-error" id="custom-error" role="alert"></p><button type="submit" class="primary-btn full">${icon('plus')}保存到我的食物库</button></form>`);
 let imageData=null;
 document.querySelector('[name="image"]').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>5*1024*1024)throw Error('图片请小于 5 MB');if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('请选择 JPG、PNG 或 WebP 图片');const bitmap=await createImageBitmap(file);const canvas=document.createElement('canvas');canvas.width=480;canvas.height=480;const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,480,480);const ratio=Math.min(480/bitmap.width,480/bitmap.height);ctx.drawImage(bitmap,(480-bitmap.width*ratio)/2,(480-bitmap.height*ratio)/2,bitmap.width*ratio,bitmap.height*ratio);bitmap.close();imageData=canvas.toDataURL('image/jpeg',.8);document.querySelector('#custom-image-name').textContent=`已选择：${file.name}`;document.querySelector('#custom-error').textContent='';}catch(error){imageData=null;e.target.value='';document.querySelector('#custom-error').textContent=error.message;}};
 document.querySelector('#custom-form').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);const name=f.get('name').trim();const foodCategory=f.get('category');const vals=['kcal','p','c','f'].map(k=>+f.get(k));if(!name){document.querySelector('#custom-error').textContent='请填写食物名称';return;}if(vals.slice(1).reduce((a,b)=>a+b,0)>100.5){document.querySelector('#custom-error').textContent='每 100g 的蛋白质、碳水和脂肪总量应不超过 100g。';return;}const food={id:'custom-'+crypto.randomUUID(),name,en:'Custom food',category:foodCategory,kcal:vals[0],p:vals[1],c:vals[2],f:vals[3],portion:+f.get('portion'),unit:'1 份',img:imageData||`assets/foods/${CATEGORY_IMAGES[foodCategory]}.jpg`,illustrative:!imageData};if(save(s=>s.customFoods.push(food))){closeModal();category='all';subgroup='all';filter='all';search=name;limit=12;offset=0;render();toast('食物已保存到你的专属食物库');}};
}
function openWeight(){openModal(`<div class="modal-heading"><span class="eyebrow">ONE SMALL STEP</span><h2>记录此刻的自己。</h2><p>尽量在相似的时间与条件下称重。</p></div><form id="weight-form"><label class="field-label" for="weight-date">记录日期</label><input id="weight-date" name="date" type="date" value="${dateKey()}" max="${dateKey()}" required><label class="field-label" for="weight-value">体重 · kg</label><input id="weight-value" name="value" type="number" step="0.1" min="30" max="300" value="${state.weights.at(-1)?.value||state.profile?.weight||''}" placeholder="例如 60.5" required><button class="primary-btn full" type="submit">${icon('check')}保存体重记录</button><p class="form-footnote">体重记录不会自动改写饮食计划，可在「我的计划」中重新评估。</p></form>`);document.querySelector('#weight-form').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),date=f.get('date'),value=+f.get('value');if(date>dateKey())return;if(save(s=>{s.weights=s.weights.filter(w=>w.date!==date);s.weights.push({id:crypto.randomUUID(),date,value});s.weights.sort((a,b)=>a.date.localeCompare(b.date));})){closeModal();render();toast('体重记录已保存');}};}
function openReport(){const t=totals(),p=plan();openModal(`<div class="modal-heading"><span class="modal-symbol">${icon('bowl')}</span><span class="eyebrow">YOUR DAILY REFLECTION</span><h2>每一餐，都有被认真对待。</h2><p>${dateLabel(selectedDate)} · 饮食总结</p></div><div class="report-energy"><strong>${round(t.kcal)}</strong><span> / ${round(p.kcal)} kcal</span></div><div class="report-list">${[['p','蛋白质'],['c','碳水化合物'],['f','脂肪']].map(([key,label])=>`<div><span>${label}</span><strong>${t[key].toFixed(1)} / ${p[key]} g</strong></div>`).join('')}${MEALS.map(m=>`<div><span>${m.name}</span><strong>${round(sumEntries(day().entries.filter(e=>e.meal===m.id)).kcal)} kcal</strong></div>`).join('')}<div><span>饮水</span><strong>${day().water||0} ml</strong></div></div><div class="report-note">${day().entries.length?'这份总结基于你已添加的食物。少记一餐、烹饪用油或酱汁，都会影响实际摄入。均衡与长期的习惯，比某一天的数字更重要。':'今天还没有记录食物。从一杯牛奶、一颗鸡蛋开始，慢慢建立自己的记录习惯。'}</div><button class="primary-btn full" id="report-close">继续好好吃饭 ${icon('arrow')}</button>`);document.querySelector('#report-close').onclick=closeModal;}
function openSources(){openModal(`<div class="modal-heading"><span class="eyebrow">A LITTLE MORE TRANSPARENCY</span><h2>关于食物，也关于你的数据。</h2></div><div class="source-content"><h3>营养数值怎么读？</h3><p>内置 ${FOODS.length} 种常见食物，均按每 100g 可食部分列出热量、蛋白质、碳水和脂肪。数值为常见成分的手工参考估算，未逐项接入或核验官方数据库。中式复合餐点尤其受配方与油量影响。连锁餐品与奶茶数值均为人工估算，不是品牌官方营养表；不同门店、糖度、冰量和份量差异很大。记录时优先使用包装营养表或自定义数值。</p><p>生重和熟重不能混用；名称中的生熟状态是计算依据。鸡蛋的“1个”、米饭的“1碗”是重量示例，请以实际称量为准。烹饪用油、调味酱请另行添加。</p><p><a href="https://fdc.nal.usda.gov/" target="_blank" rel="noopener noreferrer">USDA FoodData Central · 查询营养数据 ↗</a><br><a href="https://www.mcdonalds.com.cn/know_your_icon" target="_blank" rel="noopener noreferrer">麦当劳 · 常见产品与营养查询 ↗</a><br><a href="https://www.pizzahut.com.cn/product/menu/24" target="_blank" rel="noopener noreferrer">必胜客 · 门店菜单参考 ↗</a><br><a href="https://www.cyystea.com/newsCenter/" target="_blank" rel="noopener noreferrer">茶颜悦色 · 官方门店信息 ↗</a></p><h3>目标怎么估算？</h3><p>Mifflin–St Jeor 公式：10 × 体重(kg) + 6.25 × 身高(cm) − 5 × 年龄 + 性别常数（男性 +5、女性 −161）。乘以活动系数得到日常消耗估算。本工具的减脂目标设置为日常消耗的 85%，增肌为 110%，维持为 100%，且不低于估算基础代谢。它们是可调整的产品参考假设，不是个体化处方。</p><p>蛋白质参考分配：维持 1.2、减脂 1.4、增肌 1.6 g/kg，上限为总能量的 30%；脂肪占 28%，其余分配给碳水。餐次分配为 25% / 35% / 30% / 10%，都不是必须遵守的摄入要求。</p><p><a href="https://pubmed.ncbi.nlm.nih.gov/2305711/" target="_blank" rel="noopener noreferrer">Mifflin 等，1990 · 原始研究 ↗</a><br><a href="https://www.niddk.nih.gov/health-information/weight-management/body-weight-planner" target="_blank" rel="noopener noreferrer">NIDDK · 成人体重管理参考 ↗</a></p><h3>适合谁使用？</h3><p>能量估算面向 18 岁以上的一般健康成人；孕期、哺乳期和需特殊饮食管理者不生成自动目标。BMI 低于 18.5 时不生成减脂目标。食物记录可独立使用。</p><h3>图片与隐私</h3><p>食物图片来自 Spoonacular、Unsplash 及公开食物图片参考，<a href="./assets/image-credits.json" target="_blank" rel="noopener noreferrer">图片来源清单 ↗</a> 可供查阅。图片仅作外观参考，烹饪状态可能不同；标注“示意图片”的食物部分使用相近类别图片，不代表具体餐品。自定义食物未上传图片时也使用同类示意。所有图片随站点加载，身体信息与记录保存在本浏览器 localStorage，不上传服务器、不跨设备同步。清除浏览器数据会删除记录，请定期导出 JSON 备份。</p></div>`,'sources-modal');}
function exportData(){const blob=new Blob([JSON.stringify({app:'shiwei',exportedAt:new Date().toISOString(),...state},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`拾味-饮食记录-${dateKey()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('饮食记录已导出为 JSON 备份');}
async function importData(event){const input=event.currentTarget,file=input.files?.[0];if(!file)return;try{if(file.size>25*1024*1024)throw new Error('备份文件超过 25 MB');let raw;try{raw=JSON.parse(await file.text());}catch{throw new Error('文件不是有效的 JSON');}const merged=mergeBackup(state,raw,CATEGORIES.map(c=>c[0]));if(save(s=>Object.assign(s,merged.state))){document.querySelector('.mobile-data-menu')?.removeAttribute('open');render();const n=merged.summary;toast(`导入完成：新增 ${n.entries} 条饮食、${n.foods} 个自定义食物${n.conflicts?`，保留 ${n.conflicts} 处本地冲突`:''}`);}}catch(error){toast(`导入失败：${error.message}`,'error');}finally{input.value='';}}
function updateVisualViewport(){if(!window.visualViewport)return;const viewport=window.visualViewport;document.documentElement.style.setProperty('--visual-height',`${viewport.height}px`);document.documentElement.style.setProperty('--visual-bottom',`${Math.max(0,window.innerHeight-viewport.height-viewport.offsetTop)}px`);}
window.visualViewport?.addEventListener('resize',updateVisualViewport,{passive:true});
window.visualViewport?.addEventListener('scroll',updateVisualViewport,{passive:true});
matchMedia('(min-width: 1024px)').addEventListener('change',e=>{if(e.matches&&trayOpen)closeTray();});
updateVisualViewport();
render();
if(storageWarning)toast('未能读取原有数据。请检查浏览器存储设置。','error');
