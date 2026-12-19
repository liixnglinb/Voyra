import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import {
  Activity, ArrowUpRight, Bot, CalendarRange, Check, ChevronDown, ClipboardCheck, Code2, Dices, Film, Github,
  Globe, HardDrive, LayoutGrid, Lightbulb, ListTree, Receipt, Rows2, Shapes,
  NotebookPen, BookOpen, Route, Sparkles, Star,
  Mail, Send, Twitter,
} from 'lucide-react';
import ArticleCover from '../components/ArticleCover';
import { ARTICLES } from '../data/articles';
import { PELICAN_MODEL_COUNT } from '../data/pelican-models';
import useCardEffects from '../hooks/useCardEffects';
import { SHOWCASE_GROUPS, CARD_BY_ID } from '../data/showcase-cards';
import ClassicCard from '../components/ClassicCard';
import { toHashUrl } from '../lib/hash-url';
import classicPreview from '../assets/home/classic.webp';
import cards from '../styles/dashboard-cards.css?inline';
import classicCards from '../styles/classic-cards.css?inline';

const FEATURED = [
  { theme: 'theme-api', to: 'https://voyra-relay-test.onrender.com/', external: true, no: '01', name: 'Voyra Relay API', desc: '统一 API 网关，接入海量 AI 模型，集中管理请求、路由与成本。', cta: '访问网关', Icon: Globe, art: 'api' },
  { theme: 'theme-timetable', to: '/timetable', no: '02', name: '日程中心', desc: '课程表与日历日程二合一，每周课程与每日安排一站管理。', cta: '打开日程', Icon: CalendarRange, art: 'timetable' },
  { theme: 'theme-pelican', to: '/pelican-gallery', no: '03', name: 'AI 模型对比秀', desc: '同一题交给 16 个 AI 模型分别生成，效果一页对比。', cta: '查看对比', Icon: Film, art: 'pelican' },
  { theme: 'theme-prompts', to: '/prompts', no: '04', name: '提示词库', desc: '把常用指令、模板和使用场景放在一个随时可检索的位置。', cta: '管理提示词', Icon: Lightbulb, art: 'prompts' },
  { theme: 'theme-uikit', to: '/uikit', no: '05', name: '组件图鉴', desc: '网页与后台常见界面组件：名称、外观、场景与原理一页讲清。', cta: '查看图鉴', Icon: Shapes, art: 'uikit' },
  { theme: 'theme-skills', to: '/skills', no: '06', name: 'Skill 热榜', desc: 'GitHub 优质 Skill 与每周热点，星数排行每天自动刷新。', cta: '查看热榜', Icon: Sparkles, art: 'skills' },
  { theme: 'theme-agents', to: '/agents', no: '07', name: 'AI Agent', desc: '汇集 Agent 与 Skill 的实用入口，快速进入合适的工作流。', cta: '查看资源', Icon: Bot, art: 'agents' },
  { theme: 'theme-mindmap', to: '/mindmap', no: '08', name: '思维导图', desc: '将学习与创作中的线索展开为可继续补充的结构。', cta: '打开导图', Icon: Route, art: 'mindmap' },
  { theme: 'theme-care', to: '/baby-care', no: '09', name: '宝宝护理', desc: '记录宝宝的作息、喂养和成长数据，让日常护理有迹可循。', cta: '进入护理', Icon: Sparkles, art: 'care' },
  { theme: 'theme-draw', to: '/draw', no: '10', name: '随机抽人', desc: '课堂点名、活动抽奖随机抽取，支持花名册识别。', cta: '开始抽取', Icon: Dices, art: 'draw' },
  { theme: 'theme-diet', to: '/diet-checkin', no: '11', name: '饮食打卡', desc: '三餐执行、饮水与力量训练每日打卡，多端同步。', cta: '今日打卡', Icon: ClipboardCheck, art: 'diet' },
];


const APPS = [
  { to: '/modelflow/', external: false, no: '01', name: '织流 Jacquard', desc: '本地智能体流水线工作台：流程可编辑，交给本机 Claude Code / Codex CLI 逐步执行，产物实时落盘。仅支持 Windows 10/11。', cta: '下载软件', Icon: Sparkles, art: 'modelflow' },
  { to: '/checkin/', external: false, no: '02', name: '学习通自动签到助手', desc: '桌面端常驻后台，自动监听课程签到活动，支持普通、位置、二维码三种签到（手势/拍照推送提醒，需 APP 手动完成），内置智能防风控，手机可远程查看。', cta: '下载软件', Icon: CalendarRange, art: 'checkin' },
  { to: '/local-toolbox/', external: false, no: '03', name: '磁盘清理助手', desc: 'Windows 磁盘清理工作台：扫描、分类与目录分析一站完成，完整路径预览后再确认清理，实际释放容量与失败明细清楚可见。', cta: '下载软件', Icon: HardDrive, art: 'toolbox' },
  { to: '/billtrace/', external: false, no: '04', name: '账迹 BillTrace', desc: 'Android 自动记账 App：付款后 2 秒自动入库、智能分类，通知监听 + 银行短信双引擎全自动采集，数据只存本机不上传，全程零打扰。', cta: '下载 APK', Icon: Receipt, art: 'billtrace' },
  { to: '/zenew/', external: false, no: '06', name: '知新 Zenew', desc: '把英语单词变成记得住的练习：四级 / 六级 / 高频 / 基础四本词书内置在安装包里，断网可用；四选一作答、答完看词根词缀与易混词辨析，FSRS 算法安排每次复习。无需注册。仅支持 Windows 10/11。', cta: '下载软件', Icon: BookOpen, art: 'zenew' },
];

/* 手机端专用短文案：应用卡在 390 宽下描述会占 4 行（实测 73~90 字），
   卡片竖向因此多出 42px。这里换成两行以内的版本，桌面端仍用完整描述。
   单独一张表按 to 关联，避免改动应用的完整描述。 */
const APP_SHORT = {
  '/modelflow/': '本地智能体流水线工作台：流程可编辑，交给本机 CLI 逐步执行。仅支持 Windows。',
  '/checkin/': '桌面端常驻后台，自动监听签到活动，支持普通 / 位置 / 二维码三种签到。',
  '/local-toolbox/': 'Windows 磁盘清理工作台：扫描分类、目录百科，预览完整路径再确认清理。',
  '/billtrace/': 'Android 自动记账：付款后 2 秒自动入库、智能分类，数据只存本机不上传。',
  '/zenew/': '把单词变成记得住的练习：内置词书 + FSRS 复习调度，完全离线、无需注册。',
  '/draw': '随机抽人：导入花名册或手动添加姓名，设置人数一键抽取。',
};

const MATHMODEL_SKILL = {
  href: 'https://github.com/liixnglinb/math-modeling-skill',
  name: '数学建模 Skill',
  tagline: '国赛（CUMCM）数学建模十阶段工作流',
  cta: '打开 Skill 仓库',
};
/* 十阶段：既是右侧演示面板的流程节点，也是这张卡的正文内容（桌面/手机一字不差） */
const MATHMODEL_STEPS = ['题意', '假设', '变量', '建模', '求解', '检验', '评价', '图表', '论文', '提交'];

/* 「关于我」的经历卡。2026-10 按用户「现在的范围内容不太合理」重做：
   旧的三条是 Voyra 个人站 / Cloudflare Pages / Bmob 云后端 —— 后两条是
   **技术选型**，不是「经历」，摆在「经历 / EXPERIENCE」下面名不副实。
   现在改成「我在做什么」的三条事实：在线工具、桌面软件、技术栈，
   每条都能在站内找到对应入口，读者读完知道这里有什么、怎么做的。 */
const EXPERIENCES = [
  {
    no: '01',
    state: '产品矩阵 / CLOUD & AI INFRA',
    name: 'AI 网关与自营数字服务',
    desc: '构建 Voyra Relay API 统一大模型网关（集中管理 OpenAI / Claude / Gemini 路由与成本），打造「日程中心」课表日历二合一工作台，并运营 VoyraAI 官方商城与 719F2E 推荐通道（数字商品 24h 自动发卡、凭单号秒查）。',
    meta: '4 大核心产品 · 24H 在线',
    Icon: Bot,
  },
  {
    no: '02',
    state: '技能工程 / AGENT WORKFLOW',
    name: '数学建模国赛十阶段 Skill',
    desc: '围绕全国大学生数学建模竞赛（CUMCM）研发标准化智能体流水线，串联「题意 → 假设 → 变量 → 建模 → 求解 → 检验 → 评价 → 图表 → 论文 → 提交」十个核心阶段，实现从问题拆解到 LaTeX 论文产出的工程化闭环。',
    meta: '10 阶段闭环 · GitHub 开源',
    Icon: Route,
  },
  {
    no: '03',
    state: '原生软件 / LOCAL-FIRST APPS',
    name: 'Windows 与 Android 本机效率矩阵',
    desc: '坚持「本机优先、数据零上传、全程零打扰」：研发学习通自动签到助手（后台常驻监听普通/位置/二维码签到）、磁盘清理助手（目录级扫描预览清理）、账迹 BillTrace（Android 付款 2 秒自动入库记账）、Token Monitor（81+ 源 AI 用量看板）与 AI 轨迹（12 数据源会话日报与趋势观测）。',
    meta: '5+ 原生软件 · 零云端上传',
    Icon: LayoutGrid,
  },
  {
    no: '04',
    state: '技术底座 / FULL-STACK CRAFT',
    name: '全栈工程体系与极客审美',
    desc: '前端采用 React 18 + Vite 模块化架构并部署于 Cloudflare Pages 边缘网络；桌面与移动端深度整合 CLI 编排、系统级通知监听、防风控守护与 FSRS 记忆调度算法，将高频真实痛点打磨成开箱即用的趁手工具。',
    meta: 'React 18 · Cloudflare · CLI',
    Icon: Code2,
  },
];

const CONTACTS = [
  { id: 'qqmail', label: 'QQ 邮箱', value: 'lixingli1024@qq.com', copy: true, Icon: Mail },
  { id: 'gmail', label: '谷歌邮箱 (Gmail)', value: 'lixingli986@gmail.com', copy: true, Icon: Mail },
  { id: 'telegram', label: 'Telegram 电报', value: '@lixinglirwxs', href: 'https://t.me/lixinglirwxs', Icon: Send },
  { id: 'x', label: 'X (Twitter)', value: '@Voyravdmb', href: 'https://x.com/Voyravdmb', Icon: Twitter },
  { id: 'github', label: 'GitHub', value: 'github.com/liixnglinb', href: 'https://github.com/liixnglinb', Icon: Github },
];

const TABS = [['products', '产品'], ['skills', 'Skills'], ['apps', '应用'], ['me', '关于我'], ['contact', '交流']];
function getTabFromHash() {
  const query = window.location.hash.split('?')[1] || '';
  const tab = new URLSearchParams(query).get('tab');
  return TABS.some(([id]) => id === tab) ? tab : 'products';
}

/* 手机断点与首页自己那套 @media(max-width:720px) 对齐。
   额外要求「粗指针」：电脑上把窗口拖窄、或者把页面缩放放大，都会让 CSS 视口
   掉到 720 以下；那条线以内有一套为手指做的压缩（列表只留 2 行、文案换短版），
   用鼠标的用户不该莫名其妙看到内容变少，所以只有触屏设备才走。 */
const HOME_MOBILE_MQ = '(max-width: 720px) and (pointer: coarse)';
function useIsMobileHome() {
  const [mobile, setMobile] = useState(
    () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(HOME_MOBILE_MQ).matches : false),
  );
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia(HOME_MOBILE_MQ);
    const on = (e) => setMobile(e.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return mobile;
}

function useNativeSmoothScroll(rootRef) {
  useEffect(() => {
    const scroller = rootRef.current?.parentElement;
    if (!scroller) return undefined;
    const previous = scroller.style.scrollBehavior;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => { scroller.style.scrollBehavior = motion.matches ? 'auto' : 'smooth'; };
    update();
    motion.addEventListener('change', update);
    return () => { motion.removeEventListener('change', update); scroller.style.scrollBehavior = previous; };
  }, [rootRef]);
}

/* 手机上首页滚的是 .vr-home 外面那个 overflow:auto 容器，而卡片是 window.open
   到另一个文档（/checkin/ 等），内置浏览器里返回等于整页重载。浏览器只恢复
   「文档」滚动位置，不管内层容器，于是实测 1379 → 0（tab 能恢复是因为它写在 URL hash 里）。
   这里按 tab 把 scrollTop 记进 sessionStorage，重新挂载后贴回去。 */
const SCROLL_MEM_KEY = 'voyra-home-scroll-v1';
function readScrollMap() {
  try { return JSON.parse(window.sessionStorage.getItem(SCROLL_MEM_KEY) || '{}') || {}; } catch { return {}; }
}
function writeScrollMap(map) {
  try { window.sessionStorage.setItem(SCROLL_MEM_KEY, JSON.stringify(map)); } catch { /* 隐私模式写不进就不记 */ }
}
function useScrollMemory(rootRef, initialTab, restoreScroll) {
  const tabRef = useRef(initialTab);
  tabRef.current = initialTab;
  useEffect(() => {
    const scroller = rootRef.current?.parentElement;
    if (!scroller || !window.matchMedia('(max-width: 720px)').matches) return undefined;
    const saved = restoreScroll ? Number(readScrollMap()[tabRef.current]) || 0 : 0;
    let pending = 0;
    let bound = false;
    let raf = 0;
    let lockTimer = 0;

    const onScroll = () => {
      if (pending) return;
      pending = requestAnimationFrame(() => {
        pending = 0;
        const map = readScrollMap();
        map[tabRef.current] = Math.round(scroller.scrollTop);
        writeScrollMap(map);
      });
    };
    const bind = () => {
      if (bound) return;
      bound = true;
      scroller.addEventListener('scroll', onScroll, { passive: true });
    };

    if (saved <= 4) { bind(); return () => scroller.removeEventListener('scroll', onScroll); }

    /* 光在挂载时贴一次不够：浏览器自己也会恢复这个容器的滚动位置，
       而且它跑在我们的赋值之后。又因为 useNativeSmoothScroll 把
       scroll-behavior 设成了 smooth，那次恢复表现为一段
       「1398 → 1394 → … → 588」的下滑动画（实测返回后只有 1 次程序赋值，
       其余位移全是浏览器发的），把我们刚贴好的位置又拖走。
       所以贴到位之前每帧重申，直到用户真的自己滚动（触摸/滚轮/键盘）
       或超时才放手；放手之前不开始记录，免得把这段恢复过程存成新位置。 */
    const prev = scroller.style.scrollBehavior;
    scroller.style.scrollBehavior = 'auto';
    let frames = 0;
    const release = () => {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      clearTimeout(lockTimer);
      scroller.style.scrollBehavior = prev;
      scroller.removeEventListener('touchstart', release, true);
      scroller.removeEventListener('wheel', release, true);
      window.removeEventListener('keydown', release, true);
      bind();
    };
    const hold = () => {
      scroller.scrollTop = saved;
      frames += 1;
      if (frames > 150) { release(); return; }
      raf = requestAnimationFrame(hold);
    };
    scroller.addEventListener('touchstart', release, { capture: true, passive: true });
    scroller.addEventListener('wheel', release, { capture: true, passive: true });
    window.addEventListener('keydown', release, true);
    lockTimer = setTimeout(release, 2000);
    raf = requestAnimationFrame(hold);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      if (pending) cancelAnimationFrame(pending);
      clearTimeout(lockTimer);
      scroller.removeEventListener('touchstart', release, true);
      scroller.removeEventListener('wheel', release, true);
      window.removeEventListener('keydown', release, true);
      scroller.style.scrollBehavior = prev;
      scroller.removeEventListener('scroll', onScroll);
    };
  }, [rootRef]);
}

function useReveal(rootRef, activeTab) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const scroller = root.parentElement;
    const nodes = root.querySelectorAll('[data-reveal]');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('vr-is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { root: scroller || null, threshold: 0.15 });
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [activeTab, rootRef]);
}

function useScrollRoll(rootRef, activeTab) {
  useEffect(() => {
    const root = rootRef.current;
    const scroller = root?.parentElement;
    if (!root || !scroller || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let frame = 0;
    let needsUpdate = true;
    const activeNodes = new Set();
    /* 每个节点记住上一帧写过的值，值没变就跳过这次写入。
       滚动时相邻两帧的角度往往只差 0.1deg，而每一次 setProperty 都会让该元素
       的样式失效、下一帧重新计算 —— 跳过没必要的写入能实打实省下合成开销。 */
    const lastValues = new WeakMap();
    const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
    const smoothStep = (value) => value * value * (3 - (2 * value));
    const update = () => {
      frame = 0;
      if (!needsUpdate) return;
      needsUpdate = false;
      const viewport = scroller.getBoundingClientRect();
      /* ── 读写分离（关键）────────────────────────────────────────────────
         原来是一个 forEach 里「读 rect → 写 style → 读下一个 rect → 写…」。
         交替读写会让浏览器在每次 getBoundingClientRect() 时**强制同步布局**
         （layout thrashing）：写完样式布局就脏了，下一次读又必须先把布局算回来。
         一屏 13 个 [data-roll] 节点 = 每帧最多 13 次强制重排，滚动自然发涩。

         现在先跑一遍只读的 rect（不碰样式，布局保持干净、可批量缓存），
         把结果收进数组，再统一写。读阶段零强制布局，写阶段零读取。 */
      const reads = [];
      activeNodes.forEach((node) => {
        const rect = node.getBoundingClientRect();
        const local = clamp((viewport.height - (rect.top - viewport.top)) / Math.max(1, viewport.height + rect.height), 0, 1);
        reads.push({
          node,
          entering: smoothStep(clamp((0.3 - local) / 0.3, 0, 1)),
          leaving: smoothStep(clamp((local - 0.7) / 0.3, 0, 1)),
        });
      });
      for (const { node, entering, leaving } of reads) {
        /* 角度/位移/透明度合成一个字符串一起比，四个变量要么都写、要么都不写
           （它们由同一组 entering/leaving 派生，不会出现只变一个的情况）。 */
        const angle = `${(-14 * entering) + (28 * leaving)}deg`;
        const angleMobile = `${(-9 * entering) + (18 * leaving)}deg`;
        const shiftY = `${(6 * entering) - (10 * leaving)}px`;
        const opacity = `${1 - (0.1 * entering) - (0.14 * leaving)}`;
        const key = `${angle}|${shiftY}|${opacity}`;
        if (lastValues.get(node) === key) continue;
        lastValues.set(node, key);
        node.style.setProperty('--roll-origin-y', entering > 0 ? '4%' : leaving > 0 ? '96%' : '50%');
        node.style.setProperty('--roll-angle', angle);
        node.style.setProperty('--roll-angle-mobile', angleMobile);
        node.style.setProperty('--roll-y', shiftY);
        node.style.setProperty('--roll-opacity', opacity);
      }
    };
    const requestUpdate = () => {
      needsUpdate = true;
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle('vr-scroll-active', entry.isIntersecting);
        if (entry.isIntersecting) activeNodes.add(entry.target);
        else activeNodes.delete(entry.target);
      });
      requestUpdate();
    }, { root: scroller, rootMargin: '100% 0px 100% 0px' });
    const nodes = root.querySelectorAll('[data-roll]');
    nodes.forEach((node) => observer.observe(node));
    scroller.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    requestUpdate();
    return () => {
      scroller.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
      observer.disconnect();
      activeNodes.clear();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [activeTab, rootRef]);
}

/* 光斑跟随：缓存卡片 rect（滚动后失效），避免每次 pointermove 都触发强制布局 */
const spotlightCache = new WeakMap();
let spotlightStamp = 0;
function updateSpotlight(event) {
  const card = event.currentTarget;
  let cached = spotlightCache.get(card);
  if (!cached || cached.stamp !== spotlightStamp) {
    cached = { stamp: spotlightStamp, rect: card.getBoundingClientRect() };
    spotlightCache.set(card, cached);
  }
  card.style.setProperty('--spot-x', `${event.clientX - cached.rect.left}px`);
  card.style.setProperty('--spot-y', `${event.clientY - cached.rect.top}px`);
}

/* 站内链接构造统一走 src/lib/hash-url —— 卡片（ClassicCard）与本文件的
   openProduct 共用同一份实现，避免两边各拼一次、哪天只改了一处。 */
const getToolUrl = toHashUrl;

/* 各卡片演示的节点数——驱动自动轮播 */
const ART_CYCLE = { api: 4, prompts: 3, agents: 3, timetable: 5, skills: 3, learning: 3, mindmap: 4, uikit: 3, modelflow: 6, checkin: 3, toolbox: 4, pelican: 3, billtrace: 3, tokenmonitor: 3, zenew: 3, aichronicle: 4, draw: 6, mathmodel: MATHMODEL_STEPS.length, diet: 3 };

/* 抓取 GLM-5.3 生成页并只取其中的 SVG 画面注入卡片：
   天空渐变随 SVG 铺满、无深色留边，也不标注具体模型 */
function GlmSceneStage() {
  const [scene, setScene] = useState('');
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await fetch('/pelican-gallery/glm-5.3.html');
        const html = await res.text();
        const m = html.match(/<svg[^>]*>[\s\S]*?<\/svg>/);
        if (m && alive) setScene(m[0]);
      } catch { /* 拉取失败则保持轻色占位 */ }
    })();
    return () => { alive = false; };
  }, []);
  return <div className="vr-pelican-stage" dangerouslySetInnerHTML={{ __html: scene }} />;
}

function FeatureArt({ type }) {
  const [active, setActive] = useState(0);
  const [checked, setChecked] = useState(false);
  const artRef = useRef(null);
  const pausedRef = useRef(false);

  /* 自动轮播：每 2.6s 推进一个节点；指针悬停时暂停，让演示"可读" */
  useEffect(() => {
    const n = ART_CYCLE[type];
    if (!n) return undefined;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let timer;
    const update = () => {
      clearInterval(timer);
      if (visible && !document.hidden && !motion.matches) {
        timer = setInterval(() => { if (!pausedRef.current) setActive((a) => (a + 1) % n); }, 2600);
      }
    };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); });
    if (artRef.current) observer.observe(artRef.current);
    motion.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
    return () => { clearInterval(timer); observer.disconnect(); motion.removeEventListener('change', update); document.removeEventListener('visibilitychange', update); };
  }, [type]);

  /* API 卡指标数字滚动：进入视口时从 0 递增到目标值（尊重 prefers-reduced-motion）。
     不用 @property+counter：Firefox/Safari 对自定义属性动画插值支持不一，JS rAF 更稳。 */
  useEffect(() => {
    if (type !== 'api') return undefined;
    const art = artRef.current;
    if (!art) return undefined;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const targets = [...art.querySelectorAll('.is-rolling')];
    if (!targets.length) return undefined;
    const showFinal = () => targets.forEach((b) => { b.textContent = b.dataset.target; });
    if (reduce.matches) { showFinal(); return undefined; }
    let raf = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || raf) return;
      const duration = 1600;
      const t0 = performance.now();
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        targets.forEach((b) => { b.textContent = Math.round(eased * Number(b.dataset.target)); });
        if (p < 1) raf = requestAnimationFrame(tick);
        else raf = 0;
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.2 });
    targets.forEach((b) => { b.dataset.target ||= b.textContent; b.textContent = '0'; });
    observer.observe(art);
    return () => { if (raf) cancelAnimationFrame(raf); observer.disconnect(); };
  }, [type]);

  if (type === 'api') {
    const protocols = ['Chat', 'Responses', 'Claude', 'Gemini'];
    const endpoints = ['/v1/chat/completions', '/v1/responses', '/v1/messages', '/v1beta/models'];
    return <div ref={artRef} onPointerEnter={() => { pausedRef.current = true; }} onPointerLeave={() => { pausedRef.current = false; }} className="vr-art vr-tool-art vr-api-art">
      <div className="vr-api-tabs" role="tablist" aria-label="API 协议预览">{protocols.map((protocol, index) => <button type="button" key={protocol} role="tab" aria-selected={active === index} className={active === index ? 'is-active' : ''} onClick={() => setActive(index)}>{protocol}</button>)}</div>
      <div className="vr-api-route"><span><i /> 200 OK</span><b>POST</b><code>{endpoints[active]}</code></div>
      <div className="vr-api-pane"><div><span>REQUEST</span><code>{active === 2 ? 'model: claude-sonnet-4' : active === 3 ? 'model: gemini-2.5-pro' : 'model: gpt-5'}</code></div><div><span>RESPONSE</span><code>stream: connected</code></div></div>
      <div className="vr-api-metrics"><span><b className="is-rolling" data-target="142">142</b> MS</span><span><b className="is-rolling" data-target="27">27</b> TOKENS</span><span><b>$0.002</b> COST</span></div>
    </div>;
  }

  if (type === 'prompts') return <div ref={artRef} onPointerEnter={() => { pausedRef.current = true; }} onPointerLeave={() => { pausedRef.current = false; }} className="vr-art vr-tool-art vr-pp2-art">
    <div className="pp2-paper">
      <p>请作为<mark className="hl-yellow">资深前端架构师</mark>，基于以下代码片段，提炼出<mark className="hl-blue">3 个重构行动项</mark>，要求保持<mark className="hl-pink">严谨专业的语气</mark><span className="vr-cursor-blink">|</span>。</p>
    </div>
  </div>;

  if (type === 'diet') return <div ref={artRef} onPointerEnter={() => { pausedRef.current = true; }} onPointerLeave={() => { pausedRef.current = false; }} className="vr-art vr-tool-art vr-diet-art">
    <div className="vr-preview-top" style={{ borderBottom: '1px solid #F0EDE4' }}><ClipboardCheck size={15} /><span>今日打卡</span><b>{active + 1}/3</b></div>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '10px 2px 2px' }}>
      {[['早餐', '按方案', 'ok'], ['午餐', '按方案', 'ok'], ['晚餐', active === 2 ? '待打卡' : '按方案', 'ok']].map(([meal, state, st], i) => (
        <div key={meal} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 10px', borderRadius: 8,
          border: `1px solid ${active >= i ? '#A48830' : '#EDEAE0'}`, background: active >= i ? '#FBF7EA' : '#FCFCFA', transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)' }}>
          <i style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 18, height: 18, borderRadius: 6,
            fontSize: 11, fontWeight: 700, color: '#fff', background: active >= i ? '#A48830' : '#C9C4B4', transition: 'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)', transform: active === i ? 'scale(1.12)' : 'scale(1)' }}>{active >= i ? '✓' : '·'}</i>
          <span style={{ fontSize: 13, color: '#333', fontWeight: 500 }}>{meal}</span>
          <span style={{ marginLeft: 'auto', fontSize: 11, color: '#A48830', fontWeight: 600 }}>{state}</span>
        </div>
      ))}
    </div>
    <div style={{ marginTop: 8, fontSize: 11.5, color: '#8A8574', display: 'flex', gap: 10 }}>
      <span>体重 <b style={{ color: '#333' }}>93.2kg</b></span><span>7 日均线 ↓0.6</span><span>连续 <b style={{ color: '#A48830' }}>12</b> 天</span>
    </div>
  </div>;

  if (type === 'agents') return <div ref={artRef} onPointerEnter={() => { pausedRef.current = true; }} onPointerLeave={() => { pausedRef.current = false; }} className="vr-art vr-tool-art vr-agents-art">
    <style>{`
      .vr-home .vr-agents-art .vr-agent-log { display: grid; gap: 4px; margin-top: 10px; padding: 9px 11px;
        border-radius: 8px; background: #16181d; font: 10px/1.55 ui-monospace, SFMono-Regular, Menlo, monospace; }
      .vr-home .vr-agents-art .vr-agent-log span { color: #9fd3ae; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
      .vr-home .vr-agents-art .vr-agent-log span:last-child { color: #d8b34a; }
      .vr-log-caret { display: inline-block; width: 6px; height: 10px; margin-left: 3px; background: #d8b34a;
        vertical-align: -1px; animation: vr-blink 1s step-start infinite; }
    `}</style>
    <div className="vr-preview-top"><Bot size={15} /><span>工作流</span><b>{active + 1}/3</b></div>
    <div className="vr-agent-flow">{['检索', '分析', '交付'].map((item, index) => <React.Fragment key={item}><button onClick={() => setActive(index)} className={active === index ? 'is-active' : ''}><i>{String(index + 1).padStart(2, '0')}</i>{item}</button>{index < 2 && <span />}</React.Fragment>)}</div>
    <p>当前节点：{['收集资料', '整理判断', '输出结果'][active]}</p>
    {/* Agent 的代表性内容 = 执行日志：每个节点配一行命令 + 一行结果，光标随轮播闪烁 */}
    <div className="vr-agent-log" aria-hidden="true">
      <span>{['$ web.search("Voyra 生态")', '$ memory.recall("用户偏好")', '$ report.render("本周交付")'][active]}</span>
      <span>{['→ 命中 12 篇资料，已摘要', '→ 简洁中文 · 表格优先', '→ 已生成 1 页摘要'][active]}<i className="vr-log-caret" /></span>
    </div>
  </div>;

  if (type === 'timetable') {
    /* 实体纸片日程：周几表头 + 两张错落课程卡 + 底部事件条（事件随轮播切换） */
    const events = ['15:00 项目周报复盘', '09:30 课程资料整理', '20:30 晚间阅读', '12:00 图书馆还书', '18:00 篮球局'];
    return <div ref={artRef} onPointerEnter={() => { pausedRef.current = true; }} onPointerLeave={() => { pausedRef.current = false; }} className="vr-art vr-tool-art vr-tt2-art">
      <div className="tt2-grid">
        {['一', '二', '三', '四', '五'].map((d) => <div className="tt2-day" key={d}>周{d}</div>)}
        <div className="tt2-card tt2-alg">算法设计</div>
        <div className="tt2-card tt2-math">高等数学</div>
        <div className="tt2-event"><i /><span>{events[active]}</span></div>
      </div>
    </div>;
  }

  if (type === 'skills') {
    const rows = [['anthropics/skills', '44.2k'], ['obra/superpowers', '17.9k'], ['fastmcp', '11.6k']];
    return <div ref={artRef} onPointerEnter={() => { pausedRef.current = true; }} onPointerLeave={() => { pausedRef.current = false; }} className="vr-art vr-tool-art vr-skills-art">
      <style>{`
        .vr-home .vr-skills-art .vr-skill-rank button em { font-variant-numeric: tabular-nums;
          transition: transform .3s cubic-bezier(.34,1.56,.64,1), color .3s ease; }
        .vr-home .vr-skills-art .vr-skill-rank button.is-active em { transform: scale(1.18); color: #A48830; }
        .vr-home .vr-skills-art .vr-skill-rank button.is-active i { background: #24292f; color: #fff; border-color: #24292f; }
        .vr-home .vr-skills-art .vr-skill-foot { gap: 5px; }
        .vr-home .vr-skills-art .vr-skill-foot svg { animation: vr-star-pulse 2.2s ease-in-out infinite; }
        @keyframes vr-star-pulse {
          0%, 100% { filter: drop-shadow(0 0 0 rgba(224,168,31,0)); transform: scale(1); }
          50% { filter: drop-shadow(0 0 4px rgba(224,168,31,.8)); transform: scale(1.12); }
        }
      `}</style>
      <div className="vr-preview-top"><Sparkles size={15} /><span>GitHub Skill 热榜</span><b>每日更新</b></div>
      <div className="vr-skill-rank">{rows.map((r, i) => <button key={r[0]} className={active === i ? 'is-active' : ''} onClick={() => setActive(i)}><i>{String(i + 1).padStart(2, '0')}</i><span>{r[0]}</span><em>{r[1]}</em></button>)}</div>
      <div className="vr-skill-foot"><Star size={11} />优质精选 · 每周热点</div>
    </div>;
  }

  /* 数学建模 Skill 卡的右侧演示：十阶段带 hairline 连接线的竖向流程，
     金色「当前阶段」按 ART_CYCLE 每 2.6s 自动推进一格，指针悬停时暂停（与其它卡同机制）。
     动效分层：推进只碰子元素的 background / border-color（transition），
     卡片自身的 [data-reveal] 入场用的是 transform —— 两者不在同一层，不会互相覆盖。 */
  if (type === 'mathmodel') return <div ref={artRef} onPointerEnter={() => { pausedRef.current = true; }} onPointerLeave={() => { pausedRef.current = false; }} className="vr-art vr-tool-art vr-mathmodel-art">
    <div className="vr-preview-top"><ListTree size={15} /><span>十阶段工作流</span><b>{String(active + 1).padStart(2, '0')}/{String(MATHMODEL_STEPS.length).padStart(2, '0')}</b></div>
    <div className="vr-model-steps" aria-label="数学建模十阶段工作流">{MATHMODEL_STEPS.map((step, index) => <span className={`vr-model-step${index === active ? ' is-active' : ''}${index < active ? ' is-done' : ''}`} key={step}><i>{String(index + 1).padStart(2, '0')}</i><b>{step}</b></span>)}</div>
  </div>;

  if (type === 'learning') return <div ref={artRef} onPointerEnter={() => { pausedRef.current = true; }} onPointerLeave={() => { pausedRef.current = false; }} className="vr-art vr-tool-art vr-learning-art">
    <style>{`
      .vr-home .vr-learning-art .vr-material-stack { gap: 8px; }
      .vr-home .vr-learning-art .vr-material-stack button { display: grid; grid-template-columns: 34px 1fr auto;
        align-items: center; gap: 9px; padding: 10px 12px; border-radius: 12px;
        border: 1px solid rgba(20,24,33,.09); background: rgba(255,255,255,.78); cursor: pointer;
        transition: border-color .25s, background .25s, transform .25s cubic-bezier(.16,1,.3,1); }
      .vr-home .vr-learning-art .vr-material-stack button:hover { transform: translateY(-1px); }
      .vr-home .vr-learning-art .vr-material-stack button.is-active { border-color: rgba(13,130,83,.45); background: #fff;
        box-shadow: 0 4px 14px -6px rgba(13,130,83,.28); }
      .vr-home .vr-learning-art .vr-doc-badge { display: grid; place-items: center; width: 34px; height: 40px;
        border-radius: 6px; font: 800 9px/1 ui-monospace, Menlo, Consolas, monospace; color: #fff; letter-spacing: .04em;
        box-shadow: inset 0 -13px 0 -8px rgba(255,255,255,.4); }
      .vr-home .vr-learning-art .vr-doc-badge.is-pdf { background: #C94F3D; }
      .vr-home .vr-learning-art .vr-doc-badge.is-md { background: #3B6EC1; }
      .vr-home .vr-learning-art .vr-doc-badge.is-js { background: #C99A2E; }
      .vr-home .vr-learning-art .vr-doc-meta { display: grid; gap: 4px; min-width: 0; }
      .vr-home .vr-learning-art .vr-doc-meta > span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        font-size: 12.5px; font-weight: 650; color: #1b1b1b; }
      .vr-home .vr-learning-art .vr-doc-bar { height: 3px; border-radius: 2px; background: #E7ECE9; overflow: hidden; }
      .vr-home .vr-learning-art .vr-doc-bar i { display: block; height: 100%; border-radius: 2px; background: #0D8253;
        transition: width .5s cubic-bezier(.16,1,.3,1); }
      .vr-home .vr-learning-art .vr-doc-pct { font: 700 10px/1 ui-monospace, Menlo, Consolas, monospace; color: #0D8253;
        font-variant-numeric: tabular-nums; }
    `}</style>
    <div className="vr-preview-top"><LayoutGrid size={15} /><span>资料库</span><b>24 条</b></div>
    {/* 学习资料的代表性内容 = 文档本体：类型徽章 + 标题 + 阅读进度，激活项进度条充能 */}
    <div className="vr-material-stack">
      {[['论文精读', 'PDF', 72], ['课程笔记', 'MD', 45], ['代码片段', 'JS', 88]].map(([item, ext, pct], index) => (
        <button onClick={() => setActive(index)} className={active === index ? 'is-active' : ''} key={item}>
          <span className={`vr-doc-badge is-${String(ext).toLowerCase()}`}>{ext}</span>
          <span className="vr-doc-meta">
            <span>{item}</span>
            <span className="vr-doc-bar"><i style={{ width: `${active === index ? pct : Math.max(12, pct - 34)}%` }} /></span>
          </span>
          <span className="vr-doc-pct">{pct}%</span>
        </button>
      ))}
    </div>
  </div>;

  if (type === 'mindmap') return <div ref={artRef} onPointerEnter={() => { pausedRef.current = true; }} onPointerLeave={() => { pausedRef.current = false; }} className="vr-art vr-tool-art vr-mindmap-art">
    <div className="vr-preview-top"><ListTree size={15} /><span>项目规划</span><b>导图</b></div>
    <div className="vr-map-stage"><button className="vr-map-root" onClick={() => setActive(0)}>Voyra</button>{['内容', '产品', '迭代'].map((item, index) => <button className={`vr-map-node n${index}${active === index + 1 ? ' is-active' : ''}`} onClick={() => setActive(index + 1)} key={item}>{item}</button>)}</div>
  </div>;

  if (type === 'uikit') {
    /* 真实可拨动的微型组件：Switch / Slider / Segmented 随轮播切换状态 */
    return <div ref={artRef} onPointerEnter={() => { pausedRef.current = true; }} onPointerLeave={() => { pausedRef.current = false; }} className="vr-art vr-tool-art vr-uikit-art">
      <style>{`
        .vr-ui-showcase { display: flex; flex-direction: column; gap: 12px; padding: 10px 2px 2px; height: 100%; justify-content: center; }
        .vr-ui-row { display: flex; align-items: center; justify-content: space-between; padding: 10px 14px;
          background: rgba(255,255,255,.72); border: 1px solid rgba(20,24,33,.09); border-radius: 12px;
          box-shadow: 0 4px 12px rgba(0,0,0,.02); }
        .vr-ui-label { font-size: 11.5px; font-weight: 600; color: #333; }
        .vr-ui-switch { width: 38px; height: 21px; border-radius: 12px; position: relative; cursor: pointer;
          background: ${active % 2 === 0 ? '#0EA5E9' : '#e2e2e2'}; transition: background .3s cubic-bezier(.16,1,.3,1); }
        .vr-ui-switch::after { content: ''; position: absolute; top: 2px; width: 17px; height: 17px; background: #fff;
          border-radius: 50%; box-shadow: 0 2px 5px rgba(0,0,0,.22);
          left: ${active % 2 === 0 ? '19px' : '2px'}; transition: left .3s cubic-bezier(.16,1,.3,1); }
        .vr-ui-slider { width: 84px; height: 4px; background: #e5e5e5; border-radius: 2px; position: relative; }
        .vr-ui-slider::before { content: ''; position: absolute; left: 0; top: 0; height: 100%; border-radius: 2px;
          width: ${active === 1 ? '78%' : '38%'}; background: #0EA5E9; transition: width .5s cubic-bezier(.16,1,.3,1); }
        .vr-ui-slider::after { content: ''; position: absolute; top: 50%; width: 13px; height: 13px; background: #fff;
          border: 2px solid #0EA5E9; border-radius: 50%; transform: translate(-50%, -50%);
          left: ${active === 1 ? '78%' : '38%'}; transition: left .5s cubic-bezier(.16,1,.3,1);
          box-shadow: 0 1px 4px rgba(0,0,0,.18); }
        .vr-ui-seg2 { display: flex; background: #efefef; padding: 3px; border-radius: 8px; gap: 2px; }
        .vr-ui-seg2 span { padding: 4px 12px; font-size: 10px; font-weight: 700; border-radius: 6px; color: #777;
          transition: all .2s cubic-bezier(.16,1,.3,1); }
        .vr-ui-seg2 span.is-active { background: #fff; color: #0EA5E9; box-shadow: 0 1px 3px rgba(0,0,0,.12); }
      `}</style>
      <div className="vr-preview-top"><Shapes size={15} /><span>UI 组件图鉴</span><b>交互预览</b></div>
      <div className="vr-ui-showcase">
        <div className="vr-ui-row"><span className="vr-ui-label">状态开关</span><div className="vr-ui-switch" role="switch" aria-checked={active % 2 === 0} /></div>
        <div className="vr-ui-row"><span className="vr-ui-label">范围滑块</span><div className="vr-ui-slider" role="slider" aria-valuenow={active === 1 ? 78 : 38} /></div>
        <div className="vr-ui-row">
          <span className="vr-ui-label">分段选择</span>
          <div className="vr-ui-seg2"><span className={active !== 2 ? 'is-active' : ''}>日</span><span className={active === 2 ? 'is-active' : ''}>月</span></div>
        </div>
      </div>
    </div>;
  }


  if (type === 'modelflow') {
    const steps = ['需求', '方案', '收集', '执行', '复核', '修订', '交付'];
    return <div ref={artRef} onPointerEnter={() => { pausedRef.current = true; }} onPointerLeave={() => { pausedRef.current = false; }} className="vr-art vr-tool-art vr-modelflow-art">
      <div className="vr-preview-top"><Sparkles size={15} /><span>织流 Jacquard 流程</span><b>7 步</b></div>
      <div className="vr-model-flow">{steps.map((step, index) => <React.Fragment key={step}><button className={active === index ? 'is-active' : ''} onClick={() => setActive(index)}><i>{String(index + 1).padStart(2, '0')}</i>{step}</button>{index < steps.length - 1 && <span />}</React.Fragment>)}</div>
      <div className="vr-model-flow-status"><span>当前阶段：{['钉死需求', '拆解方案', '收集备料', '逐项执行', '自检复核', '修订打磨', '交付整合'][active]}</span><b>{active + 1}/7</b></div>
    </div>;
  }

  if (type === 'checkin') {
    const courses = ['自动控制原理', '电力电子技术', '单片机原理'];
    const statuses = ['监听中', '已签到', '监听中'];
    return <div ref={artRef} onPointerEnter={() => { pausedRef.current = true; }} onPointerLeave={() => { pausedRef.current = false; }} className="vr-art vr-tool-art vr-checkin-art">
      <div className="vr-preview-top"><CalendarRange size={15} /><span>签到监控</span><b>18 门课</b></div>
      <div className="vr-checkin-stats"><span><b>6</b> 今日成功</span><span><b>1</b> 待处理</span><span><b>156</b> 累计</span></div>
      <div className="vr-checkin-list">{courses.map((course, index) => <button key={course} className={active === index ? 'is-active' : ''} onClick={() => setActive(index)}><span>{course}</span><em className={statuses[index] === '已签到' ? 'done' : 'monitoring'}>{statuses[index]}</em></button>)}</div>
    </div>;
  }

  if (type === 'toolbox') {
    const cats = [['系统文件', '12.4G'], ['软件缓存', '8.1G'], ['下载文件', '3.2G'], ['大文件', '1.9G']];
    return <div ref={artRef} onPointerEnter={() => { pausedRef.current = true; }} onPointerLeave={() => { pausedRef.current = false; }} className="vr-art vr-tool-art vr-toolbox-art">
      <div className="vr-preview-top"><HardDrive size={15} /><span>磁盘扫描</span><b>{active ? '已清理 3.6G' : '24 万+ 文件'}</b></div>
      <div className="vr-toolbox-drive"><span>C: 系统盘</span><i className={active ? 'is-done' : ''} style={{ '--fill': '62%' }}><b /></i><em>{active ? '已清理 3.6 GB' : '已用 62% · 可清理 18.4 GB'}</em></div>
      <div className="vr-toolbox-cats">{cats.map((c, index) => <button key={c[0]} className={active === index ? 'is-active' : ''} onClick={() => setActive(index)}><span>{c[0]}</span><em>{c[1]}</em></button>)}</div>
      <div className="vr-toolbox-foot"><b>9 大功能</b><span>扫描 · 缓存清理 · 目录百科 · 重复文件</span></div>
    </div>;
  }

  if (type === 'billtrace') {
    const txns = [['美团外卖', '餐饮-外卖', '−35.80', 'meituan'], ['瑞幸咖啡', '餐饮-咖啡', '−15.90', 'luckin'], ['工资到账', '金融-工资', '+8500.00', 'cmb']];
    return <div ref={artRef} onPointerEnter={() => { pausedRef.current = true; }} onPointerLeave={() => { pausedRef.current = false; }} className="vr-art vr-tool-art vr-bt-art">
      <style>{`
        .vr-bt-art{background:linear-gradient(160deg,#E9F7F0,#F7F8FA 60%);color:#14161A}
        .vr-bt-art .vr-bt-screen{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;gap:6px;margin-top:9px;padding:11px;border:1px solid #E3EBE7;border-radius:12px;background:#fff;color:#14161A;box-shadow:0 1px 2px rgba(16,24,40,.05)}
        .vr-bt-art .vr-bt-big{font-size:22px;font-weight:800;font-variant-numeric:tabular-nums;letter-spacing:-.5px}
        .vr-bt-art .vr-bt-head{display:flex;align-items:baseline;gap:8px;justify-content:space-between}
        .vr-bt-art .vr-bt-head em{margin-left:auto;color:#7A7F87;font-size:10px;font-style:normal;text-align:right}
        .vr-bt-art .vr-bt-bar{height:4px;background:#E7E9EC;border-radius:3px;overflow:hidden;margin-top:5px}
        .vr-bt-art .vr-bt-bar i{display:block;height:100%;width:68%;background:#0BA360;border-radius:3px}
        .vr-bt-art .vr-bt-rows{flex:1 1 auto;min-height:0;display:grid;gap:5px;align-content:start}
        .vr-bt-art .vr-bt-row{display:flex;align-items:center;gap:9px;background:#FCFDFD;border:1px solid #EDF1EF;border-radius:10px;padding:6px 9px;transition:background .25s ease, border-color .25s ease}
        .vr-bt-art .vr-bt-row.is-hot{background:#F3FBF7;border-color:rgba(11,163,96,.45)}
        .vr-bt-art .vr-bt-brand{width:26px;height:26px;flex-shrink:0;border-radius:8px;overflow:hidden;background:#F1F3F5}
        .vr-bt-art .vr-bt-brand img{width:100%;height:100%;display:block;object-fit:cover}
        .vr-bt-art .vr-bt-name{font-size:12px;font-weight:700;line-height:1.3}
        .vr-bt-art .vr-bt-sub{font-size:9.5px;color:#7A7F87;line-height:1.3}
        .vr-bt-art .vr-bt-amt{margin-left:auto;font-size:12px;font-weight:700;font-variant-numeric:tabular-nums}
        .vr-bt-art .vr-bt-amt.pos{color:#0BA360}
        .vr-bt-art .vr-bt-auto{display:flex;align-items:center;gap:6px;font-size:10px;font-weight:700;color:#0BA360}
        .vr-bt-art .vr-bt-auto img{width:15px;height:15px;flex-shrink:0;border-radius:4px;box-shadow:0 1px 3px rgba(11,163,96,.35)}
        .vr-bt-art .vr-bt-label{min-width:0;overflow:hidden}
      `}</style>
      <div className="vr-preview-top"><Receipt size={15} /><span>自动记账</span><b>本月 23 笔</b></div>
      <div className="vr-bt-screen">
        <div className="vr-bt-head"><b className="vr-bt-big">¥3,420.50</b><em>本月支出 · 预算 68%</em></div>
        <div className="vr-bt-bar"><i /></div>
        <div className="vr-bt-rows">
          {txns.map((t, index) => (
            <div key={t[0]} className={`vr-bt-row${active === index ? ' is-hot' : ''}`}>
              <span className="vr-bt-brand"><img src={`/billtrace/icons/${t[3]}.png`} alt="" /></span>
              <div className="vr-bt-label"><div className="vr-bt-name">{t[0]}</div><div className="vr-bt-sub">{t[1]} · 自动归类</div></div>
              <span className={`vr-bt-amt${t[2].startsWith('+') ? ' pos' : ''}`}>{t[2]}</span>
            </div>
          ))}
        </div>
        <div className="vr-bt-auto"><img src="/billtrace/icon-192.png" alt="" />付款后 2 秒自动入库 · 零手动</div>
      </div>
    </div>;
  }

  if (type === 'zenew') {
    const opts = [['不存在', false], ['1', true], ['∞', false]];
    return <div ref={artRef} onPointerEnter={() => { pausedRef.current = true; }} onPointerLeave={() => { pausedRef.current = false; }} className="vr-art vr-tool-art vr-zenew-art">
      <style>{`
        .vr-home .vr-zenew-art{padding:0;color:#6B6455;background:#FDFBF4;border-color:rgba(184,139,23,.22);box-shadow:0 18px 38px -26px rgba(88,72,28,.38)}
        .vr-home .vr-zenew-art .vr-preview-top{padding:10px 13px;border-bottom-color:#EEE8D8;color:#5F5A4E;font-size:10.5px}
        .vr-home .vr-zenew-art .vr-preview-top b{color:#A87F14}
        .vr-home .vr-zenew-art .vr-zn-q{padding:13px 14px 4px;color:#211E19;font-size:13px;font-weight:600;line-height:1.5}
        .vr-home .vr-zenew-art .vr-zn-q small{display:block;color:#8D8880;font:500 9px/1 ui-monospace,SFMono-Regular,Menlo,Consolas,"Microsoft YaHei UI",monospace;letter-spacing:.14em;margin-bottom:7px}
        .vr-home .vr-zenew-art .vr-zn-opt{display:flex;align-items:center;gap:8px;margin:5px 14px 0;padding:7px 10px;border:1px solid #E7E1D2;border-radius:9px;background:rgba(255,255,255,.72);font-size:11.5px;color:#6B6455;transition:border-color .3s ease,background .3s ease,color .3s ease}
        .vr-home .vr-zenew-art .vr-zn-opt .k{display:grid;place-items:center;width:17px;height:17px;flex:0 0 auto;border:1px solid #DFD8C6;border-radius:999px;color:#8D8880;font:600 9px/1 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;transition:all .3s ease}
        .vr-home .vr-zenew-art .vr-zn-opt.is-on{border-color:rgba(184,139,23,.45);background:#FFF7DC;color:#211E19}
        .vr-home .vr-zenew-art .vr-zn-opt.is-on .k{border-color:#C89A1B;color:#A87F14}
        .vr-home .vr-zenew-art .vr-zn-ans{margin:11px 14px 0;padding:8px 11px;background:#FFF8DE;border-left:2px solid #E0B33C;border-radius:0 8px 8px 0;font-size:10.5px;color:#6B6455;line-height:1.55}
        .vr-home .vr-zenew-art .vr-zn-ans b{display:block;color:#A87F14;font:500 8.5px/1 ui-monospace,SFMono-Regular,Menlo,Consolas,"Microsoft YaHei UI",monospace;letter-spacing:.14em;margin-bottom:3px}
        .vr-home .vr-zenew-art .vr-zn-grade{display:flex;gap:5px;padding:12px 14px 14px}
        .vr-home .vr-zenew-art .vr-zn-grade span{flex:1;text-align:center;padding:5px 0;border:1px solid #E7E1D2;border-radius:8px;background:rgba(255,255,255,.72);font-size:9.5px;color:#8D8880;transition:all .3s ease}
        .vr-home .vr-zenew-art .vr-zn-grade span.is-on{border-color:rgba(184,139,23,.45);background:#FFF7DC;color:#A87F14}
      `}</style>
      <div className="vr-preview-top"><BookOpen size={15} /><span>zenew &#183; 今日复习</span><b>FSRS 调度</b></div>
      <div className="vr-zn-q"><small>RECALL · 高等数学（上）</small>极限 lim(x→0) sin x / x 的值是？</div>
      {opts.map((o, i) => <div key={i} className={`vr-zn-opt${active === i ? ' is-on' : ''}`}><span className="k">{i + 1}</span>{o[0]}</div>)}
      <div className="vr-zn-ans"><b>WHY</b>由夹逼准则可证 sin x / x → 1，等价无穷小替换的基础。</div>
      <div className="vr-zn-grade">{['忘了 · 1', '想起 · 2', '记得 · 3', '秒答 · 4'].map((g, i) => <span key={g} className={active === i % 4 && i === 2 ? 'is-on' : ''}>{g}</span>)}</div>
    </div>;
  }

  if (type === 'draw') {
    const dwNames = ['张三', '李四', '王五', '赵六', '钱七'];
    return <div ref={artRef} onPointerEnter={() => { pausedRef.current = true; }} onPointerLeave={() => { pausedRef.current = false; }} className="vr-art vr-tool-art vr-draw-art">
      <style>{`
        .vr-home .vr-draw-art{padding:0;color:#6B6455;background:#FDFBF4;border-color:rgba(184,139,23,.22);box-shadow:0 18px 38px -26px rgba(88,72,28,.38)}
        .vr-home .vr-draw-art .vr-preview-top{padding:10px 13px;border-bottom-color:#EEE8D8;color:#5F5A4E;font-size:10.5px}
        .vr-home .vr-draw-art .vr-preview-top b{color:#A87F14}
        .vr-home .vr-draw-art .vr-dw-stage{display:flex;align-items:center;justify-content:center;margin:14px 14px 0;padding:17px 0;border:1px dashed #DFD8C6;border-radius:10px;background:rgba(255,255,255,.72)}
        .vr-home .vr-draw-art .vr-dw-stage b{font-size:25px;font-weight:800;letter-spacing:.14em;color:#211E19;transition:color .3s ease}
        .vr-home .vr-draw-art .vr-dw-stage.is-hit b{color:#A87F14}
        .vr-home .vr-draw-art .vr-dw-pool{display:flex;flex-wrap:wrap;gap:5px;padding:11px 14px 0}
        .vr-home .vr-draw-art .vr-dw-pool span{padding:3px 9px;border:1px solid #E7E1D2;border-radius:999px;background:rgba(255,255,255,.72);font-size:9.5px;color:#8D8880;transition:border-color .3s ease,background .3s ease,color .3s ease}
        .vr-home .vr-draw-art .vr-dw-pool span.is-on{border-color:rgba(184,139,23,.45);background:#FFF7DC;color:#A87F14}
        .vr-home .vr-draw-art .vr-dw-foot{display:flex;align-items:center;justify-content:space-between;margin:11px 14px 13px;padding:7px 11px;background:#FFF8DE;border-left:2px solid #E0B33C;border-radius:0 8px 8px 0;font-size:10.5px;color:#6B6455}
        .vr-home .vr-draw-art .vr-dw-foot b{color:#A87F14;font-weight:700}
      `}</style>
      <div className="vr-preview-top"><Dices size={15} /><span>随机抽人 &#183; 课堂点名</span><b>本机运行</b></div>
      <div className={`vr-dw-stage${active === dwNames.length ? ' is-hit' : ''}`}><b>{active === dwNames.length ? '🎉 抽中了！' : '？ ？ ？'}</b></div>
      <div className="vr-dw-pool">{dwNames.map((n, i) => <span key={n} className={active === i ? 'is-on' : ''}>{n}</span>)}</div>
      <div className="vr-dw-foot"><span>已抽中</span><b>{active === dwNames.length ? dwNames[dwNames.length - 1] : '等待抽取'}</b></div>
    </div>;
  }

  if (type === 'tokenmonitor') {
    const cols = [[3, 3, 3, 33, 34, 112, 3], [3, 3, 3, 35, 8, 5, 3], [3, 3, 3, 3, 3, 53, 46], [3, 3, 3, 3, 3, 3, 3]];
    const svc = [["zcode", "1.17 B", "#4D6BFE", "Z", 100], ["claude-code", "696.8 M", "#7C93FF", "C", 59], ["codex", "643.1 M", "#5DC3F0", "X", 55]];
    return <div ref={artRef} onPointerEnter={() => { pausedRef.current = true; }} onPointerLeave={() => { pausedRef.current = false; }} className="vr-art vr-tool-art vr-tm-art">
      <style>{`
        .vr-home .vr-tm-art{padding:0;color:#5A6579;border-color:rgba(47,95,224,.16);background:linear-gradient(168deg,#F3F6FE 0%,#FDFDFF 52%,#FFF9EE 100%);box-shadow:0 20px 44px -26px rgba(28,44,92,.35),inset 0 1px 0 #fff}
        .vr-home .vr-tm-art .vr-preview-top{padding:10px 12px;border-bottom-color:rgba(47,95,224,.12);color:#48576E;font-size:10.5px}
        .vr-home .vr-tm-art .vr-preview-top b{color:#2F5FE0}
        .vr-home .vr-tm-art .vr-tm-kpi{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
        .vr-home .vr-tm-art .vr-tm-kpi>div{padding:9px 12px;border-right:1px solid rgba(47,95,224,.1);transition:background .35s ease}
        .vr-home .vr-tm-art .vr-tm-kpi>div:last-child{border-right:0}
        .vr-home .vr-tm-art .vr-tm-kpi>div.is-on{background:rgba(47,95,224,.07)}
        .vr-home .vr-tm-art .vr-tm-kpi span{display:block;color:#8792A6;font-size:9.5px;font-weight:600;letter-spacing:.05em}
        .vr-home .vr-tm-art .vr-tm-kpi b{display:block;margin-top:4px;color:#16202E;font:600 15px/1.1 ui-monospace,SFMono-Regular,Menlo,Consolas,"Microsoft YaHei UI",monospace;font-variant-numeric:tabular-nums}
        .vr-home .vr-tm-art .vr-tm-kpi>div.is-on b{color:#2F5FE0}
        .vr-home .vr-tm-art .vr-tm-kpi em{display:block;margin-top:3px;color:#93A0B4;font:9.5px/1.2 ui-monospace,SFMono-Regular,Menlo,Consolas,"Microsoft YaHei UI",monospace;font-style:normal}
        .vr-home .vr-tm-art .vr-tm-chart{display:flex;flex:1 1 auto;min-height:48px;align-items:flex-end;gap:5px;margin:0 12px;padding:11px 0 0;border-top:1px solid rgba(47,95,224,.1)}
        .vr-home .vr-tm-art .vr-tm-col{flex:1;display:flex;flex-direction:column;justify-content:flex-end;gap:1px;height:100%}
        .vr-home .vr-tm-art .vr-tm-col i{display:block;border-radius:1.5px;opacity:.24;transition:opacity .35s ease}
        .vr-home .vr-tm-art .vr-tm-col i:nth-child(1){background:#3A57E8}
        .vr-home .vr-tm-art .vr-tm-col i:nth-child(2){background:#5B7CFF}
        .vr-home .vr-tm-art .vr-tm-col i:nth-child(3){background:#7C93FF}
        .vr-home .vr-tm-art .vr-tm-col i:nth-child(4){background:#5DC3F0}
        .vr-home .vr-tm-art .vr-tm-col.is-on i{opacity:.92}
        .vr-home .vr-tm-art .vr-tm-list{display:flex;flex:0 0 auto;flex-direction:column;gap:0;padding:8px 12px 12px;overflow:hidden}
        .vr-home .vr-tm-art .vr-tm-row{display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px solid rgba(47,95,224,.08);transition:padding-left .3s cubic-bezier(.16,1,.3,1)}
        .vr-home .vr-tm-art .vr-tm-row:first-child{border-top:0}
        .vr-home .vr-tm-art .vr-tm-row.is-on{padding-left:4px}
        .vr-home .vr-tm-art .vr-tm-logo{display:grid;place-items:center;width:18px;height:18px;flex:0 0 auto;border-radius:5px;color:#fff;font:700 9px/1 ui-monospace,SFMono-Regular,Menlo,monospace;box-shadow:0 1px 3px rgba(28,44,92,.25)}
        .vr-home .vr-tm-art .vr-tm-name{flex:1 1 auto;min-width:0;overflow:hidden;color:#5A6579;font:11px/1 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;text-overflow:ellipsis;white-space:nowrap;transition:color .3s ease}
        .vr-home .vr-tm-art .vr-tm-row.is-on .vr-tm-name{color:#16202E}
        .vr-home .vr-tm-art .vr-tm-val{flex:0 0 auto;color:#16202E;font:600 11px/1 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-variant-numeric:tabular-nums}
        .vr-home .vr-tm-art .vr-tm-track{width:46px;height:3px;flex:0 0 auto;border-radius:2px;background:rgba(47,95,224,.14);overflow:hidden}
        .vr-home .vr-tm-art .vr-tm-track i{display:block;height:100%;border-radius:2px;background:#B9C4DE;transition:background .35s ease}
        .vr-home .vr-tm-art .vr-tm-row.is-on .vr-tm-track i{background:#3A57E8}
        @media (prefers-reduced-motion:reduce){.vr-home .vr-tm-art .vr-tm-col i{animation:none}}
      `}</style>
      <div className="vr-preview-top"><Activity size={15} /><span>token-monitor &#183; 用量总览</span><b>81 个已知源</b></div>
      <div className="vr-tm-kpi">
        <div className={active === 0 ? 'is-on' : ''}><span>TOKENS</span><b>3.50 B</b><em>缓存命中 82.3%</em></div>
        <div className={active === 1 ? 'is-on' : ''}><span>API 请求</span><b>12,099</b><em>逐条计价</em></div>
        <div className={active === 2 ? 'is-on' : ''}><span>估算成本</span><b>&#165;9,335</b><em>按模型单价</em></div>
      </div>
      <div className="vr-tm-chart">{cols[0].map((_, i) => <div key={i} className={`vr-tm-col${active === i % 3 ? ' is-on' : ''}`}>{[...cols].reverse().map((col, ci) => <i key={ci} style={{ height: `${Math.max(col[i] * 0.47, 3)}%` }} />)}</div>)}</div>
      <div className="vr-tm-list">{svc.map((row, index) => <div key={row[0]} className={`vr-tm-row${active === index ? ' is-on' : ''}`}>
        <span className="vr-tm-logo" style={{ background: row[2] }}>{row[3]}</span>
        <span className="vr-tm-name">{row[0]}</span>
        <span className="vr-tm-val">{row[1]}</span>
        <span className="vr-tm-track"><i style={{ width: `${row[4]}%` }} /></span>
      </div>)}</div>
    </div>;
  }

  if (type === 'aichronicle') {
    const acBars = [36, 58, 45, 74, 52, 91, 68, 84, 62, 96, 72, 88];
    const acSources = [
      ['Codex', '#10A37F'],
      ['Claude Code', '#D97757'],
      ['WorkBuddy', '#2F9E77'],
      ['CatPaw', '#F2B33D'],
    ];
    const acTasks = [
      ['01', '重构下载页信息架构', 'Codex', '已完成'],
      ['02', '盘点本机 AI 软件与数据源', 'Claude Code', '已完成'],
      ['03', '设计历史档案与月历浏览', 'WorkBuddy', '进行中'],
      ['04', '撰写自动更新合规清单', 'CatPaw', '待开始'],
    ];
    return <div ref={artRef} onPointerEnter={() => { pausedRef.current = true; }} onPointerLeave={() => { pausedRef.current = false; }} className="vr-art vr-tool-art vr-ac-art">
      <style>{`
        .vr-home .vr-ac-art{padding:0;color:#5E6A66;background:#F7FAF8;border-color:rgba(15,157,138,.2);box-shadow:0 20px 42px -28px rgba(20,50,44,.45)}
        .vr-home .vr-ac-art .vr-preview-top{padding:10px 13px;border-bottom-color:#E5ECE9;color:#48554F;font-size:10.5px}
        .vr-home .vr-ac-art .vr-preview-top b{color:#0F9D8A}
        .vr-home .vr-ac-kpis{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border-bottom:1px solid #E5ECE9}
        .vr-home .vr-ac-art .vr-ac-kpi{padding:9px 11px;border-right:1px solid #E5ECE9;transition:background .3s ease}
        .vr-home .vr-ac-art .vr-ac-kpi:last-child{border-right:0}.vr-home .vr-ac-art .vr-ac-kpi.is-on{background:#E7F6F1}
        .vr-home .vr-ac-art .vr-ac-kpi span{display:block;color:#82908A;font-size:9px;font-weight:650}.vr-home .vr-ac-art .vr-ac-kpi b{display:block;margin-top:3px;color:#17201E;font:700 15px/1.1 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
        .vr-home .vr-ac-art .vr-ac-chart{display:flex;align-items:flex-end;gap:4px;height:48px;margin:10px 13px 0;padding-bottom:8px;border-bottom:1px solid #E5ECE9}
        .vr-home .vr-ac-art .vr-ac-chart i{flex:1;min-width:3px;border-radius:3px 3px 1px 1px;background:#B8DDD4;transition:background .3s ease,height .3s ease}
        .vr-home .vr-ac-art .vr-ac-chart i.is-on{background:#0F9D8A}
        .vr-home .vr-ac-art .vr-ac-srcs{display:flex;gap:5px;flex-wrap:wrap;margin:10px 13px 0}
        .vr-home .vr-ac-art .vr-ac-src{display:inline-flex;align-items:center;gap:5px;padding:3px 8px;border:1px solid #E5ECE9;border-radius:99px;font-size:8.5px;font-weight:650;color:#82908A;background:#fff;transition:border-color .3s ease,color .3s ease,transform .3s ease}
        .vr-home .vr-ac-art .vr-ac-src i{width:5px;height:5px;border-radius:50%}
        .vr-home .vr-ac-art .vr-ac-src.is-on{border-color:rgba(15,157,138,.45);color:#0B8475;background:#F2FAF7;transform:translateY(-1px)}
        .vr-home .vr-ac-art .vr-ac-task{display:grid;grid-template-columns:25px minmax(0,1fr) auto;align-items:center;gap:8px;margin:10px 13px 0;padding:9px 10px;border:1px solid #DCE8E4;border-radius:9px;background:#fff;transition:border-color .3s ease,transform .3s ease}
        .vr-home .vr-ac-art .vr-ac-task.is-on{border-color:rgba(15,157,138,.5);transform:translateX(3px)}
        .vr-home .vr-ac-art .vr-ac-task em{display:grid;place-items:center;width:24px;height:24px;border-radius:7px;background:#E7F6F1;color:#0B8475;font:700 9px/1 ui-monospace,SFMono-Regular,Menlo,monospace;font-style:normal}
        .vr-home .vr-ac-art .vr-ac-task strong{overflow:hidden;color:#26332F;font-size:11px;text-overflow:ellipsis;white-space:nowrap}
        .vr-home .vr-ac-art .vr-ac-task small{display:block;margin-top:2px;color:#87938E;font-size:8.5px}
        .vr-home .vr-ac-art .vr-ac-state{font-size:8.5px;font-weight:700;white-space:nowrap}
        .vr-home .vr-ac-art .vr-ac-state.is-done{color:#0F9D8A}
        .vr-home .vr-ac-art .vr-ac-state.is-run{color:#B4720F}
        .vr-home .vr-ac-art .vr-ac-state.is-wait{color:#87938E}
        .vr-home .vr-ac-art .vr-ac-foot{display:flex;align-items:center;justify-content:space-between;margin:10px 13px 12px;color:#87938E;font-size:9px}
        .vr-home .vr-ac-art .vr-ac-foot b{color:#0F9D8A;font-family:ui-monospace,SFMono-Regular,Menlo,monospace}
        @media (prefers-reduced-motion:reduce){.vr-home .vr-ac-art *{transition:none!important}}
      `}</style>
      <div className="vr-preview-top"><img className="vr-app-icon" src="/ai-chronicle/icon.png?v=2" alt="" width="18" height="18" /><span>AI 轨迹 &#183; 今日工作</span><b>v0.8.0</b></div>
      <div className="vr-ac-kpis">
        <div className={`vr-ac-kpi${active % 3 === 0 ? ' is-on' : ''}`}><span>有效会话</span><b>20</b></div>
        <div className={`vr-ac-kpi${active % 3 === 1 ? ' is-on' : ''}`}><span>今日任务</span><b>3 / 7</b></div>
        <div className={`vr-ac-kpi${active % 3 === 2 ? ' is-on' : ''}`}><span>生成成果</span><b>8</b></div>
      </div>
      <div className="vr-ac-chart">{acBars.map((height, index) => <i key={index} className={Math.floor(index / 3) === active ? 'is-on' : ''} style={{ height: `${height}%` }} />)}</div>
      <div className="vr-ac-srcs">{acSources.map((src, index) => <span key={src[0]} className={`vr-ac-src${active === index ? ' is-on' : ''}`}><i style={{ background: src[1] }} />{src[0]}</span>)}</div>
      {acTasks.map((task, index) => <div className={`vr-ac-task${active === index ? ' is-on' : ''}`} key={task[0]}><em>{task[0]}</em><div><strong>{task[1]}</strong><small>{task[2]}</small></div><span className={`vr-ac-state ${task[3] === '已完成' ? 'is-done' : task[3] === '进行中' ? 'is-run' : 'is-wait'}`}>{task[3]}</span></div>)}
      <div className="vr-ac-foot"><span>12 个数据源 · 数据留在本机</span><b>7h 14m</b></div>
    </div>;
  }

  if (type === 'pelican') {
    return <div ref={artRef} onPointerEnter={() => { pausedRef.current = true; }} onPointerLeave={() => { pausedRef.current = false; }} className="vr-art vr-tool-art vr-pelican-art">
      <style>{`
        .vr-pelican-art .vr-pelican-stage{position:relative;width:100%;aspect-ratio:10/6;border-radius:12px;overflow:hidden;border:1px solid rgba(27,27,27,.12);background:#a5dbf2}
        .vr-pelican-art .vr-pelican-stage svg{display:block;width:100%;height:100%}
      `}</style>
      <div className="vr-preview-top"><Film size={15} /><span>同题动画对比</span><b>{PELICAN_MODEL_COUNT} 个模型</b></div>
      <GlmSceneStage />
    </div>;
  }

  return <div ref={artRef} onPointerEnter={() => { pausedRef.current = true; }} onPointerLeave={() => { pausedRef.current = false; }} className="vr-art vr-tool-art vr-care-art">
    <div className="vr-preview-top"><Sparkles size={15} /><span>今日护理</span><b>{checked ? '已记录' : '待记录'}</b></div>
    <div className="vr-care-stats"><span><b>02</b> 喂养</span><span><b>03</b> 睡眠</span><span><b>01</b> 护理</span></div>
    <button className={`vr-care-check${checked ? ' is-active' : ''}`} onClick={() => setChecked((value) => !value)}>{checked ? <Check size={14} /> : '+'}{checked ? ' 今日记录完成' : ' 标记一条护理记录'}</button>
  </div>;
}

/* 统一的两行截断样式：所有卡片描述强制不超过 2 行，超长部分省略，
   完整文案保留在 title 属性中悬停可读 */
const clampStyle = {
  display: '-webkit-box',
  WebkitBoxOrient: 'vertical',
  WebkitLineClamp: 2,
  overflow: 'hidden',
};

function ShowcaseCard({ item, index, application = false, themeClass = '', lead = false }) {
  const isMobile = useIsMobileHome();
  const Icon = item.Icon;
  const href = application ? item.to : item.external ? item.to : getToolUrl(item.to);
  const mode = application
    ? (item.to === '/billtrace/' ? 'ANDROID' : item.to === '/checkin/' ? 'WINDOWS / PWA' : 'WINDOWS')
    : item.external ? 'EXTERNAL' : 'ONLINE';
  /* 手机端换两行以内的短文案（APP_SHORT），把竖向空间还给橱窗切片；
     完整描述留在 title 里，悬停/读屏仍可读到 */
  const desc = (isMobile && APP_SHORT[item.to]) ? APP_SHORT[item.to] : item.desc;
  return <div className={`vr-roll-wrap vr-unified-wrap ${themeClass}${lead ? ' is-lead' : ''}`} data-roll>
    <div className="vr-card-entry" data-reveal style={{ '--reveal-delay': `${Math.min(index * .04, .2)}s` }}>
      <a className="vr-feature vr-card vr-unified-card" data-voyra-card href={href} target={isMobile ? undefined : '_blank'} rel="noopener noreferrer" aria-label={`${item.name}：${item.cta}${isMobile ? '' : '（新标签页）'}`}>
        <span className="vr-spotlight" aria-hidden="true" />
        <div className="vr-unified-content">
          <div className="vr-card-eyebrow"><span>{application ? 'DESKTOP & MOBILE' : item.external ? 'CONNECTED SERVICE' : 'WEB APPLICATION'}</span><span>{String(index + 1).padStart(2, '0')}</span></div>
          <div className="vr-feature-title">
            <span className="vr-icon-box">{item.iconSrc ? <img src={item.iconSrc} alt="" width="24" height="24" /> : <Icon size={20} strokeWidth={2} />}</span>
            <h2 style={{ textWrap: 'balance' }}>{item.name}</h2>
          </div>
          <p style={clampStyle} title={item.desc}>{desc}</p>
          <div className="vr-card-bottom"><span className="vr-arrow-link">{item.cta}<ArrowUpRight size={16} /></span><span className="vr-card-mode">{mode}</span></div>
        </div>
        <div className="vr-unified-visual" aria-hidden="true" inert=""><FeatureArt type={item.art} /></div>
      </a>
    </div>
  </div>;
}

/* The card handles its own entrance. Keep the copy on a flat, unfiltered layer. */
function SpecCardSlot({ id, index }) {
  const card = CARD_BY_ID[id];
  return card ? <ClassicCard card={card} index={index} /> : null;
}

function ProductPanel() {
  return <div className="vr-section-wrapper">
    <div className="vr-product-list">{SHOWCASE_GROUPS.products.map((id, index) => <SpecCardSlot key={id} id={id} index={index} />)}</div>
  </div>;
}

function SkillsPanel() {
  return <div className="vr-product-list">
    {SHOWCASE_GROUPS.skills.map((id, index) => <SpecCardSlot key={id} id={id} index={index} />)}
  </div>;
}

function AppsPanel() {
  return <div className="vr-product-list">{SHOWCASE_GROUPS.apps.map((id, index) => <SpecCardSlot key={id} id={id} index={index} />)}</div>;
}

function HomeTabs({ activeTab, onChange, gallery, onView }) {
  const onKey = (event, index) => {
    const keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End'];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? TABS.length - 1 :
      (index + (event.key === 'ArrowRight' ? 1 : -1) + TABS.length) % TABS.length;
    onChange(TABS[next][0]);
    event.currentTarget.parentElement.querySelectorAll('[role="tab"]')[next].focus({ preventScroll: true });
  };
  return <div className="vc-index">
    <div className="vr-tabs" role="tablist" aria-label="内容分类">
      {TABS.map(([id, label], index) => <button type="button" id={'work-tab-'+id} key={id} role="tab"
        tabIndex={activeTab === id ? 0 : -1} aria-controls={'panel-'+id} aria-selected={activeTab === id}
        className={'vr-tab' + (activeTab === id ? ' is-active' : '')}
        onKeyDown={event => onKey(event, index)} onClick={() => onChange(id)}>
        <span className="vr-tab-num" aria-hidden="true">{String(index+1).padStart(2, '0')}</span>{label}
      </button>)}
    </div>
    {SHOWCASE_GROUPS[activeTab] && <div className="vc-views" role="group" aria-label="浏览方式">
      <button type="button" title="插画卡片" aria-label="插画卡片" aria-pressed={gallery} onClick={() => onView(true)}>
        <LayoutGrid size={18} />
      </button>
      <button type="button" title="动态演示列表" aria-label="动态演示列表" aria-pressed={!gallery} onClick={() => onView(false)}>
        <Rows2 size={19} />
      </button>
    </div>}
  </div>;
}

// Keep scroll-driven updates local to this indicator. Re-rendering the whole
// dashboard for a one-digit change also reconciles all five content sections.
function ReadingRail({ rootRef, activeTab, gallery }) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const scroller = rootRef.current?.parentElement;
    if (!scroller) return;
    const update = () => {
      const available = scroller.scrollHeight - scroller.clientHeight;
      const value = available > 0 ? Math.round((scroller.scrollTop / available) * 100) : 0;
      setProgress(Math.max(0, Math.min(100, value)));
    };
    scroller.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
    return () => {
      scroller.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [rootRef,activeTab,gallery]);
  return <>
    <div className="vr-rail" aria-hidden="true">
      <div className="vr-rail-line" style={{ '--rail-y': progress * .86 + 'px' }} />
      <span>{String(progress).padStart(2, '0')}</span>
    </div>
    <span className="vr-progress-label">阅读进度 {progress}%</span>
  </>;
}

function PencilMarks() {
  return <svg className="vc-pencil" aria-hidden="true" viewBox="0 0 72 64" fill="none" strokeLinecap="round">
    <path d="M9 31L12 12M24 36L40 11M32 45L62 32" stroke="#ffd255" strokeWidth="8"/>
    <path d="M7 26L11 8M21 31L38 7M30 40L58 28" stroke="#221e19" strokeWidth="3"/>
  </svg>;
}

function AboutPanel() {
  /* 结构对齐参考站的「关于我」：kicker（等宽小字身份）→ 一段自述 → 标签组
     → 分隔线 → 「经历」区（等宽小标签 + 右侧一句结论）→ 一排全宽卡。

     左溢出的两处根因（用户反馈「内容左边有点超出范围」）都在样式层修掉：
       ① .about-watermark 用 left:-24px 故意出血，在 858px 容器里看起来就是
          「内容左边冒出来了」。参考站根本没有这个水印，直接不再渲染。
       ② [data-roll] 带 perspective(900px) rotateX(±14deg)，3D 旋转会让元素的
          可视包围盒横向外扩约 1.6%（实测 about-intro 858 → 859.6，
          contact-panel 858 → 861.6）。关于我 / 交流这两块是长文本，
          滚动倾斜只会让边缘发虚，去掉这两个节点的 data-roll。 */
  return <div className="vr-about-panel">
    <section className="vr-about-intro"><span>SHUAI SHUAI / VOYRA</span><p>个人开发者，把灵感、工具和 AI 能力整理成真正能反复使用的产品。</p><div className="vr-tags" aria-label="个人标签">{['VOYRA', 'FRONTEND', 'AI', 'CREATOR', 'CLOUDFLARE', 'D1'].map((tag) => <span key={tag}>{tag}</span>)}</div></section>
    <section className="vr-experience" data-reveal><div className="vr-experience-label"><span>经历 / EXPERIENCE</span><b>在做什么</b></div><div className="vr-experience-list">{EXPERIENCES.map((item, index) => {
      const Icon = item.Icon;
      return <article className="vr-experience-card vr-card" data-reveal style={{ '--reveal-delay': `${Math.min(index * 0.08, 0.2)}s` }} onPointerMove={updateSpotlight} key={item.name}><span className="vr-spotlight" aria-hidden="true" /><span className="vr-experience-index">{String(index + 1).padStart(2, '0')}</span><div className="vr-experience-copy"><span>{item.state}</span><h2>{item.name}</h2><p>{item.desc}</p></div><span className="vr-experience-meta">{item.meta}</span>{Icon ? <Icon className="vr-experience-icon" size={30} strokeWidth={1.4} /> : null}</article>;
    })}</div></section>
  </div>;
}

function ContactPanel() {
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const [copyTarget, setCopyTarget] = useState('');
  const copyTimer = useRef(null);
  useEffect(() => () => clearTimeout(copyTimer.current), []);
  const copyEmail = async (event) => {
    const trigger = event.currentTarget;
    const email = trigger.dataset.email || 'hello@lxlrwxs.top';
    setCopyTarget(email);
    let success = false;
    try { await navigator.clipboard.writeText(email); } catch {
      const ta = document.createElement('textarea');
      ta.value = email;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { success = document.execCommand('copy'); } catch { success = false; }
      document.body.removeChild(ta);
      trigger.focus({ preventScroll: true });
      setCopied(success);
      setCopyFailed(!success);
      clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => { setCopied(false); setCopyFailed(false); }, 4000);
      return;
    }
    setCopied(true);
    setCopyFailed(false);
    clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied(false), 2000);
  };
  return <section className="vr-contact-panel"><div className="vr-contact-head" data-reveal><span>联系 / ELSEWHERE</span><b>保持交流</b></div><div className="vr-contact-list">{CONTACTS.map((contact, index) => {
    const Icon = contact.Icon;
    const reveal = { '--reveal-delay': `${index * 0.08}s` };
    const feedback = contact.copy && copied;
    /* 渠道行结构：图标 + 标题 + 右侧值/箭头。眉标(no/eyebrow/summary/meta)
       为可选字段 —— v5 起 CONTACTS 精简为 label/value/copy/href 四件套，
       数据不提供时不渲染，避免出现空槽位。 */
    const inner = <React.Fragment>
      <span className="vr-contact-icon" aria-hidden="true">{Icon ? <Icon size={20} strokeWidth={1.6} /> : null}</span>
      <span className="vr-contact-copy">
        <strong>{contact.label}</strong>
      </span>
      <span className="vr-contact-side">
        <em>{feedback ? '已复制，可直接粘贴' : contact.meta}</em>
        <b>{contact.value}</b>
      </span>
      {feedback ? <Check className="vr-contact-arrow" size={18} /> : <ArrowUpRight className="vr-contact-arrow" size={18} />}
    </React.Fragment>;
    return contact.copy ? (
      <button type="button" className="vr-contact-row" data-reveal style={reveal} key={contact.label} onClick={copyEmail} title="点击复制邮箱" data-email={contact.value}>{inner}</button>
    ) : (
      <a href={contact.href} className="vr-contact-row" data-reveal style={reveal} key={contact.label} target="_blank" rel="noreferrer">{inner}</a>
    );
  })}</div><p className="vr-contact-feedback" role="status" aria-live="polite">{copyFailed ? `无法访问剪贴板，请手动复制邮箱：${copyTarget}` : copied ? '邮箱已复制，可直接粘贴。' : ''}</p></section>;
}

export default function Dashboard({ stylePicker, restoreScroll = true }) {
  const navigate = useNavigate();
  const isMobile = useIsMobileHome();
  const [activeTab, setActiveTab] = useState(getTabFromHash);
  const [gallery, setGallery] = useState(() => {
    try { return sessionStorage.getItem('voyra-classic-gallery') === '1'; } catch { return false; }
  });
  const [personReady, setPersonReady] = useState(false);
  const rootRef = useRef(null);
  const panelRefs = useRef({});
  useCardEffects(rootRef, activeTab);
  useNativeSmoothScroll(rootRef);
  useScrollMemory(rootRef, activeTab, restoreScroll);
  useReveal(rootRef, activeTab);
  useScrollRoll(rootRef, activeTab);

  /* 滚动后使光斑 rect 缓存失效 */
  useEffect(() => {
    const bump = () => { spotlightStamp += 1; };
    document.addEventListener('scroll', bump, { capture: true, passive: true });
    return () => document.removeEventListener('scroll', bump, { capture: true });
  }, []);

  /* Hero 移出视口后暂停人物呼吸/发丝动画（合成器开销归零，滚回来自动恢复） */
  useEffect(() => {
    const shell = rootRef.current?.querySelector('.vr-hero-shell');
    if (!shell || !('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver(([entry]) => {
      shell.classList.toggle('is-out', !entry.isIntersecting);
    }, { rootMargin: '80px' });
    io.observe(shell);
    return () => io.disconnect();
  }, []);

  // Keep the complete thumbnail until all four real layers are available.
  // A fixed timeout can reveal fragments of the portrait on a slow connection.
  useEffect(() => {
    const layers = [...rootRef.current.querySelectorAll('.vr-person-motion img')];
    let cancelled = false;
    let decoding = false;
    const check = () => {
      if (decoding || !layers.length || !layers.every(img => img.complete && img.naturalWidth > 0)) return;
      decoding = true;
      Promise.all(layers.map(img => img.decode?.())).then(() => {
        if (!cancelled) setPersonReady(true);
      }).catch(() => { /* Keep the embedded thumbnail if decoding failed. */ });
    };
    layers.forEach(img => img.addEventListener('load', check));
    check();
    return () => {
      cancelled = true;
      layers.forEach(img => img.removeEventListener('load', check));
    };
  }, []);

  const go = useCallback((to) => navigate(to), [navigate]);
  const openProduct = useCallback((target, external = false) => {
    const url = external ? target : getToolUrl(target);
    /* 手机端站内目标就地跳转，不开新页：window.open 开出来那个文档的 history.length
       实测为 1（首页是 2），内置浏览器里「返回」无处可去，只能退出整个站点。
       就地跳转则首页留在历史里，返回即回网站首页。外链仍开新页 ——
       那是别人的站，不该顶掉我们自己的历史。 */
    if (!external && isMobile) { window.location.href = url; return; }
    window.open(url, '_blank', 'noopener,noreferrer');
  }, [isMobile]);
  const changeTab = useCallback((next, updateHash = true) => {
    setActiveTab(next);
    if (updateHash) {
      const url = new URL(window.location.href);
      url.hash = `/?tab=${next}`;
      window.history.replaceState(window.history.state, '', url);
    }
  }, []);
  function scrollToIndex() {
    const zone = rootRef.current?.querySelector('.vr-tab-zone');
    if (zone?.getBoundingClientRect().top < 0) zone.scrollIntoView({ block: 'start' });
  }
  function showTab(id) {
    changeTab(id);
    requestAnimationFrame(scrollToIndex);
  }
  function switchView(next) {
    setGallery(next);
    try { sessionStorage.setItem('voyra-classic-gallery', next ? '1' : '0'); } catch { /* Optional. */ }
    requestAnimationFrame(scrollToIndex);
  }
  function explore() {
    rootRef.current.querySelector('.vr-tab-zone').scrollIntoView({ block: 'start' });
    rootRef.current.querySelector('[aria-selected=true]').focus({ preventScroll: true });
  }
  const panels = useMemo(() => ({
    products: <ProductPanel openProduct={openProduct} />,
    skills: <SkillsPanel />,
    apps: <AppsPanel openProduct={openProduct} />,
    me: <AboutPanel />,
    contact: <ContactPanel />,
  }), [go, openProduct]);

  useEffect(() => {
    const syncTabFromHash = () => {
      changeTab(getTabFromHash(), false);
    };
    window.addEventListener('hashchange', syncTabFromHash);
    window.addEventListener('popstate', syncTabFromHash);
    return () => {
      window.removeEventListener('hashchange', syncTabFromHash);
      window.removeEventListener('popstate', syncTabFromHash);
    };
  }, [changeTab]);

  useEffect(() => {
    const panel = panelRefs.current[activeTab];
    if (!panel) return undefined;
    panel.classList.remove('vr-panel-enter');
    void panel.offsetWidth;
    panel.classList.add('vr-panel-enter');
    return undefined;
  }, [activeTab]);

  return <div className="vr-home vr-classic" ref={rootRef}>
    <style>{cards}</style>
    <style>{`
      .vr-home{--ink:#1b1b1b;--muted:#8d8d8d;--line:rgba(27,27,27,.11);--paper:#fff;min-height:100%;color:var(--ink);background-color:var(--paper);background-image:linear-gradient(rgba(0,0,0,.031) 1px,transparent 1px),linear-gradient(90deg,rgba(0,0,0,.031) 1px,transparent 1px);background-size:32px 32px;font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;overflow:hidden}.vr-home *,.vr-home *::before,.vr-home *::after{box-sizing:border-box}.vr-home button,.vr-home a{font:inherit}.vr-home button{cursor:pointer}.vr-home button:focus-visible,.vr-home a:focus-visible{outline:2px solid #1b1b1b;outline-offset:4px}.vr-stage{width:min(100% - 48px,756px);margin:0 auto}.vr-rail{position:fixed;left:28px;top:42%;z-index:30;display:grid;grid-template-columns:2px 30px;align-items:end;gap:9px;color:#9c9c9c;font:10px/1 ui-monospace,SFMono-Regular,Menlo,monospace}.vr-rail-line{position:relative;height:120px;background:var(--line)}.vr-rail-line::before{content:"";position:absolute;top:0;left:0;width:2px;height:34px;background:var(--ink);transform:translateY(var(--rail-y));transition:transform .16s linear}.vr-progress-label{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}.vr-top{width:min(100% - 48px,756px);margin:0 auto;padding:40px 0 0;display:flex;align-items:center;justify-content:space-between;color:#666;font:14px/1 ui-monospace,SFMono-Regular,Menlo,monospace}.vr-brand{display:inline-flex;gap:6px;align-items:center;color:#555}.vr-brand::before{content:"";width:7px;height:7px;border:1px solid #a48830;border-radius:50%}.vr-brand sup{font-size:8px}.vr-github{display:inline-flex;align-items:center;gap:6px;color:inherit;text-decoration:none;transition:color .2s ease}.vr-github:hover{color:var(--ink)}.vr-hero{min-height:555px;display:flex;flex-direction:column;justify-content:center;padding:72px 0 48px}.vr-hero h1{max-width:620px;margin:0;font-size:106px;font-weight:780;line-height:.99}.vr-hero h1 span{display:block;animation:vr-word-in .72s cubic-bezier(.16,1,.3,1) both}.vr-hero h1 span:nth-child(2){animation-delay:.07s}.vr-hero h1 span:nth-child(3){animation-delay:.14s}@keyframes vr-word-in{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:translateY(0)}}.vr-hero-meta{display:flex;gap:18px;align-items:center;flex-wrap:wrap;margin-top:36px;color:#686868;font-size:13px}.vr-hero-meta strong{color:var(--ink);font-size:17px}.vr-scroll-cue{display:inline-flex;gap:7px;align-items:center;margin-top:28px;color:#999;font-size:13px;animation:vr-cue 1.7s ease-in-out infinite}@keyframes vr-cue{50%{transform:translateY(5px)}}.vr-tab-zone{position:relative;padding-top:26px}.vr-tab-zone::after{content:"01";position:absolute;top:-4px;right:4px;color:transparent;-webkit-text-stroke:1px rgba(27,27,27,.08);font-size:190px;font-weight:800;line-height:1;pointer-events:none}.vr-tabs{position:sticky;top:0;z-index:20;display:flex;gap:38px;align-items:flex-end;padding:0 0 24px;background:rgba(255,255,255,.78);backdrop-filter:blur(10px);border-bottom:1px solid var(--line)}.vr-tab{position:relative;flex:0 0 auto;border:0;padding:0;background:transparent;color:#c5c5c5;font-size:48px;font-weight:760;line-height:1;transition:color .25s var(--vr-ease-out),transform .35s var(--vr-ease-out)}.vr-tab:hover{color:#777;transform:translateY(-2px)}.vr-tab.is-active{color:var(--ink)}.vr-tab.is-active::after{content:"";position:absolute;left:-3px;right:-3px;bottom:1px;z-index:-1;height:13px;background:#ffe08a;transform-origin:left;animation:vr-marker .5s var(--vr-ease-out) both}@keyframes vr-marker{from{transform:scaleX(0)}to{transform:scaleX(1)}}.vr-panel{position:relative;padding:42px 0 110px;min-height:520px;animation:vr-panel-in .48s cubic-bezier(.16,1,.3,1) both}@keyframes vr-panel-in{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}[data-reveal]{opacity:0;transform:translateY(18px);transition:opacity .64s cubic-bezier(.16,1,.3,1),transform .64s cubic-bezier(.16,1,.3,1)}[data-reveal].vr-is-visible{opacity:1;transform:translateY(0)}.vr-card{position:relative;overflow:hidden;border:1px solid var(--line);border-radius:8px;background:rgba(255,255,255,.88);box-shadow:0 1px 0 rgba(0,0,0,.02);transition:transform .3s cubic-bezier(.16,1,.3,1),box-shadow .3s ease,border-color .3s ease}.vr-card:hover{border-color:rgba(27,27,27,.18);box-shadow:0 18px 34px rgba(34,30,15,.1);transform:translateY(-3px)}.vr-spotlight{position:absolute;inset:0;z-index:0;pointer-events:none;opacity:0;background:radial-gradient(220px circle at var(--spot-x,50%) var(--spot-y,50%),rgba(255,224,134,.3),transparent 72%);transition:opacity .22s ease}.vr-card:hover .vr-spotlight{opacity:1}.vr-product-list{display:grid;gap:18px}.vr-feature{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);min-height:278px}.vr-feature.is-reverse .vr-feature-copy{order:2}.vr-feature.is-reverse .vr-art{order:1}.vr-feature-copy{position:relative;z-index:1;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;padding:40px 32px}.vr-feature-index,.vr-skill-number,.vr-article-index,.vr-experience-index{position:absolute;color:transparent;-webkit-text-stroke:1px rgba(27,27,27,.12);font-size:44px;font-weight:760;line-height:1}.vr-feature-index{bottom:18px;left:25px}.vr-feature-title{display:flex;align-items:center;gap:12px}.vr-feature-title h2{margin:0;font-size:40px;font-weight:760;line-height:1}.vr-feature-copy p{max-width:285px;margin:18px 0 22px;color:#626262;font-size:15px;line-height:1.8}.vr-arrow-link{display:inline-flex;align-items:center;gap:7px;border:0;padding:0;color:#666;background:transparent;font-size:14px;transition:color .2s ease,transform .2s ease}.vr-arrow-link:hover{color:var(--ink);transform:translateX(4px)}.vr-art{position:relative;z-index:1;align-self:center;justify-self:stretch;min-height:202px;margin:24px;border:1px solid rgba(27,27,27,.1);border-radius:8px;background:#fcfcfc;box-shadow:0 12px 22px rgba(30,30,30,.07)}.vr-note-art{padding:18px;transform:rotate(-1deg)}.vr-note-toolbar,.vr-browser-bar{display:flex;gap:5px;align-items:center;padding-bottom:12px;border-bottom:1px solid #ececec}.vr-note-toolbar span,.vr-browser-bar span{width:7px;height:7px;border-radius:50%;background:#d8d8d8}.vr-note-title{margin-top:17px;font-size:13px;font-weight:700}.vr-note-line{height:7px;width:68%;margin-top:13px;background:#e5e5e5;border-radius:2px}.vr-note-line.wide{width:90%}.vr-note-line.short{width:44%}.vr-note-chip{position:absolute;right:15px;bottom:16px;display:inline-flex;gap:4px;align-items:center;padding:5px 8px;border:1px solid #dbe4d7;border-radius:99px;background:#f3f8f1;color:#608059;font-size:10px}.vr-prompt-art{padding:17px 20px;transform:rotate(1deg);font-family:ui-monospace,SFMono-Regular,Menlo,monospace}.vr-code-top{display:flex;align-items:center;gap:7px;color:#666;font-size:11px}.vr-code-top i{margin-left:auto;width:7px;height:7px;border-radius:50%;background:#f2c641}.vr-prompt-art p{margin:15px 0 0;color:#4e4e4e;font-size:12px}.vr-prompt-art mark{padding:2px 3px;background:#f2e4a4;color:inherit}.vr-code-status{display:flex;justify-content:space-between;margin-top:25px;color:#929292;font-size:10px}.vr-code-status b{color:#71976b;font-weight:600}.vr-motion-art{display:grid;grid-template-rows:auto 1fr auto;padding:14px;overflow:hidden}.vr-motion-title{display:flex;align-items:center;gap:7px;color:#626262;font-size:11px;font-weight:700}.vr-motion-stage{display:grid;min-height:121px;place-items:center}.vr-hover-sample,.vr-spring-sample{border:1px solid #222;border-radius:7px;padding:13px 17px;background:#fff;color:var(--ink);font-weight:700;transition:transform .25s cubic-bezier(.16,1,.3,1),background .25s ease,color .25s ease}.vr-hover-sample:hover{background:var(--ink);color:#fff;transform:translateY(-5px) rotate(-2deg)}.vr-hover-sample span{padding-left:5px}.vr-spring-sample{animation:vr-spring .82s cubic-bezier(.34,1.56,.64,1) both}.vr-spring-sample:hover{background:#ffe08a;transform:translateY(-3px)}@keyframes vr-spring{0%{opacity:0;transform:scale(.5)}55%{opacity:1;transform:scale(1.12)}100%{transform:scale(1)}}.vr-glass-sample{position:relative;width:88%;padding:14px;overflow:hidden;border:1px solid rgba(27,27,27,.12);border-radius:7px;background:rgba(255,255,255,.64)}.vr-glass-sample::before{content:"";position:absolute;inset:-20px;background:repeating-linear-gradient(135deg,#f2d760 0 16px,#fff 16px 32px,#8bd0d2 32px 48px)}.vr-glass-sample.is-blurred{backdrop-filter:blur(9px)}.vr-glass-copy,.vr-glass-sample button{position:relative;z-index:1}.vr-glass-copy{display:flex;justify-content:space-between;align-items:center}.vr-glass-copy b{font-size:14px}.vr-glass-copy span{color:#666;font-size:10px}.vr-glass-sample button{margin-top:13px;border:1px solid rgba(27,27,27,.16);border-radius:99px;padding:4px 7px;background:rgba(255,255,255,.82);color:#555;font-size:10px}.vr-motion-controls{display:flex;justify-content:center;align-items:center;gap:8px}.vr-motion-controls button{display:grid;place-items:center;width:19px;height:19px;border:0;padding:0;color:#8a8a8a;background:transparent}.vr-control-dot::after{content:"";width:5px;height:5px;border-radius:50%;background:#c6c6c6}.vr-control-dot.is-active{width:24px}.vr-control-dot.is-active::after{width:20px;height:3px;border-radius:99px;background:var(--ink)}.vr-calendar-art{padding:15px;transform:rotate(-1deg)}.vr-calendar-head{display:flex;align-items:center;gap:7px;border-bottom:1px solid #e8e8e8;padding-bottom:9px;color:#555;font-size:11px}.vr-calendar-head span{margin-left:auto;color:#999}.vr-days,.vr-date-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;text-align:center}.vr-days{margin-top:10px;color:#aaa;font-size:8px;font-style:normal}.vr-date-grid{margin-top:8px}.vr-date-grid span{display:grid;place-items:center;width:19px;height:18px;justify-self:center;color:#666;font-size:9px}.vr-date-grid span.is-marked{border-radius:50%;background:#f6da73;color:#333;font-weight:700}.vr-calendar-event{margin-top:10px;border-left:3px solid #6d9875;padding:4px 7px;background:#f4f8f1;color:#5e735a;font-size:9px}.vr-link-art{padding:14px;transform:rotate(1deg)}.vr-browser-bar{padding-bottom:11px}.vr-browser-bar b{margin-left:8px;color:#999;font-size:10px;font-weight:500}.vr-link-row{display:grid;grid-template-columns:24px 1fr auto;align-items:center;gap:7px;padding:12px 2px;border-bottom:1px solid #ededed;color:#555;font-size:12px}.vr-link-row:last-child{border-bottom:0}.vr-link-row i{display:grid;place-items:center;width:20px;height:20px;border:1px solid #ddd;border-radius:50%;color:#999;font-size:9px;font-style:normal}.vr-skill-groups{display:grid;gap:53px}.vr-group-label,.vr-experience-label,.vr-contact-head{display:flex;align-items:baseline;justify-content:space-between;padding-bottom:18px;color:#444;font-size:13px;font-weight:700}.vr-group-label b{color:#999;font:11px/1 ui-monospace,SFMono-Regular,Menlo,monospace}.vr-skill-grid,.vr-article-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.vr-skill-card{min-height:186px;border:1px solid var(--line);padding:22px;text-align:left;color:var(--ink)}.vr-skill-card>*:not(.vr-spotlight){position:relative;z-index:1}.vr-skill-number{right:15px;bottom:13px;font-size:38px}.vr-skill-icon{display:grid;place-items:center;width:41px;height:41px;border:1px solid #e3e3e3;border-radius:7px;background:#fff;transition:transform .25s cubic-bezier(.16,1,.3,1),background .25s ease,color .25s ease}.vr-skill-card:hover .vr-skill-icon{background:var(--ink);color:#fff;transform:rotate(-6deg) scale(1.08)}.vr-skill-name{display:block;margin-top:27px;font-size:28px;font-weight:760;line-height:1.05}.vr-skill-hint{display:block;margin-top:8px;color:#707070;font-size:13px}.vr-skill-open{position:absolute;top:19px;right:19px;display:grid;place-items:center;width:29px;height:29px;border:1px solid #dedede;border-radius:50%;color:#777;transition:background .2s ease,color .2s ease,transform .2s ease}.vr-skill-card:hover .vr-skill-open{background:#fff;color:var(--ink);transform:translate(2px,-2px)}.vr-article-card{min-height:235px;border:1px solid var(--line);padding:26px 24px 22px;text-align:left;color:var(--ink)}.vr-article-card>*:not(.vr-spotlight){position:relative;z-index:1}.vr-article-index{right:16px;bottom:14px;font-size:42px}.vr-article-date{display:block;color:#999;font:11px/1 ui-monospace,SFMono-Regular,Menlo,monospace}.vr-article-card strong{display:block;max-width:260px;margin-top:17px;font-size:23px;line-height:1.34}.vr-article-desc{display:block;margin-top:12px;color:#666;font-size:13px;line-height:1.65}.vr-article-open{position:absolute;left:24px;bottom:20px;display:inline-flex;gap:5px;color:#777;font-size:12px;transition:color .2s ease,transform .2s ease}.vr-article-card:hover .vr-article-open{color:var(--ink);transform:translateX(3px)}.vr-all-link{grid-column:1/-1;justify-self:start;display:inline-flex;gap:8px;align-items:center;border:0;padding:3px 0;color:#555;background:transparent;font-size:14px;text-decoration:underline;text-decoration-color:#df6262;text-decoration-thickness:2px;text-underline-offset:5px}.vr-about-panel{display:grid;gap:66px}.vr-about-intro>span{color:#888;font:12px/1 ui-monospace,SFMono-Regular,Menlo,monospace}.vr-about-intro p{max-width:590px;margin:26px 0 22px;color:#666;font-size:19px;line-height:1.9}.vr-tags{display:flex;flex-wrap:wrap;gap:8px}.vr-tags span{border:1px solid #dedede;border-radius:99px;padding:7px 10px;color:#666;background:rgba(255,255,255,.7);font:11px/1 ui-monospace,SFMono-Regular,Menlo,monospace;transition:background .2s ease,border-color .2s ease,color .2s ease}.vr-tags span:hover{border-color:#e7c750;background:#fff4c8;color:var(--ink)}.vr-experience{border-top:1px solid var(--line);padding-top:24px}.vr-experience-label b,.vr-contact-head b{color:#999;font:12px/1 ui-monospace,SFMono-Regular,Menlo,monospace;font-weight:400}.vr-experience-list{display:grid;gap:14px}.vr-experience-card{display:grid;grid-template-columns:58px 1fr auto;align-items:center;min-height:154px;padding:26px 28px}.vr-experience-card>*:not(.vr-spotlight){position:relative;z-index:1}.vr-experience-index{left:22px;bottom:15px;font-size:40px}.vr-experience-card div>span{color:#999;font-size:12px}.vr-experience-card h2{margin:7px 0 8px;font-size:28px;line-height:1}.vr-experience-card p{max-width:425px;margin:0;color:#666;font-size:13px;line-height:1.65}.vr-experience-icon{color:#7c7c7c}.vr-contact-panel{border-top:1px solid var(--line);padding-top:24px}.vr-contact-list{display:grid}.vr-contact-row{display:grid;grid-template-columns:38px 34px minmax(124px,1fr) minmax(0,1fr) 24px;gap:10px;align-items:center;border-bottom:1px solid var(--line);padding:20px 3px;color:var(--ink);text-decoration:none;transition:padding .25s cubic-bezier(.16,1,.3,1),background .25s ease}.vr-contact-row:hover{padding-left:16px;background:rgba(255,255,255,.52)}.vr-contact-row>span{color:#999;font:11px/1 ui-monospace,SFMono-Regular,Menlo,monospace}.vr-contact-row strong{font-size:24px;line-height:1}.vr-contact-row em{overflow:hidden;color:#777;font-size:13px;font-style:normal;text-overflow:ellipsis;white-space:nowrap}.vr-contact-row svg:last-child{justify-self:end;color:#777;opacity:0;transform:translateX(-5px);transition:opacity .2s ease,transform .2s ease}/* 图标 svg 也是父级的 last-child，必须显式排除，否则会被推向右沿 */
.vr-contact-row .vr-contact-icon>svg{justify-self:center;align-self:center;transform:none}.vr-contact-row:hover svg:last-child{opacity:1;transform:translateX(0)}.vr-footer{width:min(100% - 48px,756px);margin:0 auto;padding:0 0 42px;color:#999;font-size:12px}@media(max-width:720px){.vr-stage,.vr-top,.vr-footer{width:min(100% - 40px,756px)}.vr-top{padding-top:24px;font-size:11px}.vr-github{max-width:170px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.vr-rail{display:none}.vr-hero{min-height:465px;padding:72px 0 38px}.vr-hero h1{font-size:62px}.vr-hero-meta{gap:10px;margin-top:28px;color:#686868;font-size:11px}.vr-hero-meta strong{color:var(--ink);font-size:14px}.vr-tab-zone{padding-top:10px}.vr-tab-zone::after{top:10px;right:-12px;font-size:116px}.vr-tabs{gap:26px;overflow-x:auto;padding:0 0 16px;scrollbar-width:none}.vr-tabs::-webkit-scrollbar{display:none}.vr-tab{font-size:28px}.vr-tab.is-active::after{height:8px}.vr-panel{padding:30px 0 72px}.vr-feature{grid-template-columns:1fr;min-height:0}.vr-feature.is-reverse .vr-feature-copy,.vr-feature.is-reverse .vr-art{order:initial}.vr-art{min-height:192px;margin:18px 18px 18px}.vr-feature-copy{padding:26px 24px 30px}.vr-feature-title h2{font-size:31px}.vr-feature-copy p{margin:14px 0 18px;font-size:14px}.vr-feature-index{left:17px;bottom:13px;font-size:38px}.vr-skill-groups{gap:38px}.vr-skill-grid,.vr-article-grid{grid-template-columns:1fr}.vr-skill-card{min-height:166px}.vr-skill-name{margin-top:22px;font-size:27px}.vr-article-card{min-height:208px}.vr-article-card strong{font-size:21px}.vr-about-panel{gap:46px}.vr-about-intro p{margin-top:20px;font-size:17px}.vr-experience-card{grid-template-columns:44px 1fr;padding:24px 20px}.vr-experience-icon{display:none}.vr-contact-row{grid-template-columns:28px 27px minmax(82px,1fr) 18px;gap:8px}.vr-contact-row em{display:none}.vr-contact-row strong{font-size:19px}.vr-contact-row svg:last-child{opacity:1;transform:none}}@media(prefers-reduced-motion:reduce){.vr-home *,.vr-home *::before,.vr-home *::after{animation-duration:.01ms!important;animation-iteration-count:1!important;scroll-behavior:auto!important;transition-duration:.01ms!important}}
    `}</style>
    <style>{`
      html { scroll-behavior: smooth; }
      /* ── 背景网格：从「容器上的 fixed 背景」改为「独立固定层」（2026-10）────
         原来写的是
           .vr-home { background-image: …; background-attachment: fixed }
         这是滚动掉帧的经典成因：background-attachment:fixed 会让浏览器**每次滚动**
         都重新光栅化整张背景（它的坐标系不随滚动移动，只能每帧重画），
         而 .vr-home 又是包住全部卡片的大容器 —— 它一重绘，整页跟着重绘，
         已经合成好的卡片图层也被拖下来重新走一遍。
         参考站的做法正好相反：网格放在**独立的 position:fixed 元素**（.bg-grid）上，
         容器本身不带背景。这样网格是一次性光栅化的独立图层，滚动时合成器
         只需平移内容层，背景层原地不动 —— 零重绘。

         这里沿用参考站的方案：容器只留 background-color，
         网格交给下面 .vr-bg-grid 这个 fixed 层（z-index:0，在内容之下）。 */
      .vr-home { position: relative; isolation: isolate; background-color: #fff; }
      .vr-home > .vr-top, .vr-home > main, .vr-home > .vr-footer { position: relative; z-index: 1; }
      /* 固定网格层：与容器原背景同样的 32px 方格，一次性光栅化后不再重绘 */
      .vr-home .vr-bg-grid {
        position: fixed; z-index: 0; inset: 0; pointer-events: none;
        background-image:
          linear-gradient(rgba(0,0,0,.031) 1px, transparent 1px),
          linear-gradient(90deg, rgba(0,0,0,.031) 1px, transparent 1px);
        background-size: 32px 32px;
      }
      .vr-home .vr-bg-fade { position: fixed; z-index: 0; inset: 0; pointer-events: none; background: radial-gradient(80% 50% at 50% -10%, rgba(255,226,138,.2), transparent 70%); }
      .vr-home .vr-ambient { position: fixed; z-index: 0; inset: 0; overflow: clip; pointer-events: none; opacity: .16; }
      .vr-home .vr-ambient i { position: absolute; display: block; width: 40vmax; height: 40vmax; border-radius: 50%; background: radial-gradient(circle, #ffe28af5 0%, #ffe28a94 45%, #ffe28a00 74%); }
      .vr-home .vr-ambient-left { top: -12vmax; left: -10vmax; animation: vr-ambient-left 36s ease-in-out infinite alternate; }
      .vr-home .vr-ambient-right { top: 40vh; right: -12vmax; bottom: auto; width: 32vmax; height: 32vmax; animation: vr-ambient-right 44s ease-in-out infinite alternate; }
      @keyframes vr-ambient-left { from { transform: translate(0); } to { transform: translate(10vmax, 8vmax); } }
      @keyframes vr-ambient-right { from { transform: translate(0); } to { transform: translate(-8vmax, 10vmax); } }
      .vr-home .vr-tab-zone::after { display: none; }
      .vr-home .vr-tab-reel { position: absolute; z-index: 0; top: -5px; right: 4px; display: flex; color: transparent; -webkit-text-stroke: 1px rgba(27,27,27,.09); font-size: 190px; font-weight: 800; line-height: 1; perspective: 700px; pointer-events: none; }
      .vr-home .vr-tab-reel-digit { display: block; overflow: hidden; }
      .vr-home .vr-tab-reel-digit { animation: vr-tab-reel-in 1.15s cubic-bezier(.19,1,.22,1) var(--reel-delay) both; transform-origin: 50% 100%; }
      @keyframes vr-tab-reel-in { from { opacity: 0; transform: translateY(115%) rotateX(-42deg); } to { opacity: 1; transform: translateY(0) rotateX(0); } }
      .vr-home .vr-panel { position: relative; min-height: 520px; padding: 42px 0 110px; animation: none; }.vr-home .vr-panel[hidden] { display: none; }
      .vr-home .vr-panel.vr-panel-enter { animation: vr-panel-reference-in .9s cubic-bezier(.19,1,.22,1) both; }
      @keyframes vr-panel-reference-in { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
      .vr-home .vr-panel-enter .vr-panel-stagger { animation: vr-panel-stagger-in .9s cubic-bezier(.19,1,.22,1) var(--panel-delay, .05s) backwards; }
      .vr-home .vr-panel-enter .vr-panel-stagger:nth-child(2) { --panel-delay: .13s; }.vr-home .vr-panel-enter .vr-panel-stagger:nth-child(3) { --panel-delay: .21s; }.vr-home .vr-panel-enter .vr-panel-stagger:nth-child(4) { --panel-delay: .29s; }.vr-home .vr-panel-enter .vr-panel-stagger:nth-child(5) { --panel-delay: .37s; }
      @keyframes vr-panel-stagger-in { from { opacity: 0; } to { opacity: var(--roll-opacity, 1); } }
      .vr-home [data-roll] { --roll-y: 0px; --roll-angle: 0deg; --roll-angle-mobile: 0deg; --roll-opacity: 1; --roll-origin-y: 50%; min-width: 0; opacity: var(--roll-opacity); transform: perspective(900px) translate3d(0, var(--roll-y), 0) rotateX(var(--roll-angle)); transform-origin: 50% var(--roll-origin-y); transform-style: preserve-3d; backface-visibility: hidden; }
      .vr-home [data-roll].vr-scroll-active { will-change: transform, opacity; }
      .vr-home .vr-roll-wrap > .vr-feature, .vr-home .vr-roll-wrap > .vr-article-card { width: 100%; height: 100%; }
      /* 入场统一到参考站的 panelin 节奏：.9s + 强 ease-out（--vr-ease-out）。
         原来是 1.3s —— 比参考站慢 44%，位移早已走完、却还在慢慢收尾，
         观感是「拖」而不是「滑」。两处 [data-reveal]（这里与
         dashboard-cards.css 的 .vr-card-entry）现在同一条曲线、同一个时长。 */
      .vr-home [data-reveal] { opacity: 0; transform: translateY(24px); transition: opacity .9s var(--vr-ease-out) var(--reveal-delay, 0s), transform .9s var(--vr-ease-out) var(--reveal-delay, 0s); }
      .vr-home [data-reveal].vr-is-visible { opacity: 1; transform: translateY(0); }
      .vr-home .vr-card[data-reveal].vr-is-visible:hover { transform: translateY(-3px); }
      .vr-home .vr-top { width: min(100% - 48px, 756px); }
      .vr-home .vr-hero-shell { width: min(100% - 48px, 984px); min-height: calc(100svh - 34px); margin: 0 auto; }
      .vr-home .vr-hero { min-height: 0; align-items: center; padding: 50px 0 58px; text-align: center; justify-content: center; }
      .vr-home .vr-hero h1 { position: relative; z-index: 1; max-width: none; width: 100%; margin: 0; font-size: 164px; font-weight: 800; letter-spacing: 0; line-height: .82; text-shadow: 0 1px 0 rgba(255,255,255,.7); }
      .vr-home .vr-hero h1 span:nth-child(4) { animation-delay: .21s; }
      .vr-home .vr-hero-outline { position: relative; color: transparent; -webkit-text-stroke: 2px var(--ink); text-shadow: 7px 7px 0 rgba(255,226,138,.42); }
      .vr-home .vr-hero-meta { justify-content: center; margin-top: 40px; color: #5d5d5d; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; letter-spacing: 0; }
      .vr-home .vr-hero-meta strong { position: relative; padding-right: 18px; font-size: 15px; }.vr-home .vr-hero-meta strong::after { content: ""; position: absolute; top: 50%; right: 0; width: 8px; height: 1px; background: #c4a541; }
      .vr-home .vr-scroll-cue { margin-top: 34px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; }
      .vr-home .vr-tab { font-size: 48px; font-weight: 760; line-height: 1; }
      .vr-home .vr-arrow-link, .vr-home .vr-all-link { font-size: 14px; }
      .vr-home button.vr-contact-row { appearance: none; border: 0; border-bottom: 1px solid var(--line); background: transparent; font: inherit; width: 100%; text-align: left; cursor: pointer; }
      .vr-home .vr-solo-skill { max-width: 756px; }
      /* ── 数学建模 Skill 卡：左文右演示两栏（方案 A）────────────────────────
         1) 去掉了原来那枚 116px 巨型描边 "10" 水印 —— 它的描边正好穿过右上角
            「GitHub ↗」按钮（实测两者盒子重叠 29×29px，两个都读不清）。
            计数改为演示面板表头里的等宽小计数「01/10」（复用 .vr-preview-top b）。
         2) 十阶段不再是 5×2 平铺表格（行优先/列优先读不出来），改成带 hairline
            连接线的竖向流程，顺序只有一种读法；金色「当前阶段」每 2.6s 自动推进。
         3) 右侧面板拿掉纯白信息框的观感，与其它 8 张产品卡同一套演示面板语言
            （±1° 旋转 + 边框 + 阴影 + #fcfcfc 底）。
         配色只用站点既有令牌：纸白 #fff / 墨黑 #1b1b1b / 金 #A48830 #ffe08a #FFF9DF
         与灰阶，未引入任何新色值。 */
      .vr-home .vr-mathmodel-card { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 296px); align-items: center; gap: 24px; min-height: 344px; padding: 27px; color: var(--ink); text-decoration: none; }
      .vr-home .vr-mathmodel-card > *:not(.vr-spotlight) { position: relative; z-index: 1; }
      .vr-home .vr-mathmodel-copy { display: grid; align-content: center; min-width: 0; }
      .vr-home .vr-mathmodel-top { display: grid; grid-template-columns: minmax(0, 1fr) auto 29px; gap: 12px; align-items: center; }
      .vr-home .vr-mathmodel-kicker { color: #888; font: 10px/1 ui-monospace, SFMono-Regular, Menlo, monospace; font-weight: 700; }
      .vr-home .vr-mathmodel-meta { display: inline-flex; align-items: center; gap: 5px; color: #535353; font-size: 13px; font-weight: 700; }
      .vr-home .vr-mathmodel-meta svg { color: #d4a930; }
      .vr-home .vr-mathmodel-open { display: grid; place-items: center; width: 29px; height: 29px; border: 1px solid #dedede; border-radius: 50%; color: #777; transition: background .2s ease, color .2s ease, transform .2s ease; }
      .vr-home .vr-mathmodel-card:hover .vr-mathmodel-open { background: #fff; color: var(--ink); transform: translate(2px, -2px); }
      .vr-home .vr-mathmodel-heading { display: grid; gap: 8px; max-width: 520px; margin-top: 27px; }
      .vr-home .vr-mathmodel-heading strong { font-size: 37px; font-weight: 760; line-height: 1; }
      .vr-home .vr-mathmodel-heading > span { color: #777; font-size: 15px; font-weight: 650; }
      .vr-home .vr-model-caption { display: flex; align-items: baseline; gap: 7px; margin-top: 14px; color: #8e8e8e; font: 10px/1 ui-monospace, SFMono-Regular, Menlo, monospace; }
      .vr-home .vr-model-caption b { color: #a48830; font-size: 17px; }
      /* CTA 用全站通用的 .vr-arrow-link（与「打开日程」「查看对比」同款），不再是孤立药丸 */
      .vr-home .vr-mathmodel-card .vr-arrow-link { align-self: start; margin-top: 18px; color: #666; }
      .vr-home .vr-mathmodel-card:hover .vr-arrow-link { color: var(--ink); }
      /* 右侧演示面板：与其它产品卡的 .vr-art 同一套外壳（旋转 + 阴影）。
         上面「统一卡片尺寸」那条 @media(min-width:721px) 的 .vr-home .vr-art 会把
         面板 align-self:stretch + overflow:hidden 拉成跟卡片等高，十阶段最后一格会被
         裁掉 —— 这里用更高一级特异性改回按内容自定高，靠 align-items:center 居中。 */
      .vr-home .vr-mathmodel-card .vr-mathmodel-art { display: grid; align-content: start; align-self: center; height: auto; min-height: 0; margin: 0; padding: 12px 14px 14px; transform: rotate(1deg); }
      .vr-home .vr-mathmodel-art .vr-model-steps { display: grid; margin-top: 7px; }
      .vr-home .vr-mathmodel-art .vr-model-step { position: relative; display: grid; grid-template-columns: 20px auto; align-items: center; gap: 7px; min-height: 24px; padding: 0 5px 0 20px; border-radius: 6px; transition: background .34s ease, color .34s ease; }
      /* 节点圆点：压在连接线上，白底盖住线头 */
      .vr-home .vr-mathmodel-art .vr-model-step::before { content: ""; position: absolute; left: 5px; top: 50%; z-index: 1; width: 6px; height: 6px; margin-top: -3px; border-radius: 50%; background: #fff; border: 1px solid rgba(27, 27, 27, .28); transition: background .34s ease, border-color .34s ease, box-shadow .34s ease; }
      /* hairline 连接线：从本节点圆心垂直画到下一节点圆心，末节点不画 */
      .vr-home .vr-mathmodel-art .vr-model-step::after { content: ""; position: absolute; left: 8px; top: 50%; width: 1px; height: 100%; background: rgba(27, 27, 27, .14); }
      .vr-home .vr-mathmodel-art .vr-model-step:last-child::after { display: none; }
      .vr-home .vr-mathmodel-art .vr-model-step i { color: #9a9a9a; font: 9px/1 ui-monospace, SFMono-Regular, Menlo, monospace; font-style: normal; transition: color .34s ease; }
      .vr-home .vr-mathmodel-art .vr-model-step b { color: #535353; font-size: 13px; font-weight: 650; line-height: 1; transition: color .34s ease; }
      /* 已走过的阶段：圆点染金，连接线同步染金 —— 顺序一眼可读 */
      .vr-home .vr-mathmodel-art .vr-model-step.is-done::before { background: rgba(164, 136, 48, .45); border-color: rgba(164, 136, 48, .55); }
      .vr-home .vr-mathmodel-art .vr-model-step.is-done::after { background: rgba(164, 136, 48, .42); }
      .vr-home .vr-mathmodel-art .vr-model-step.is-done b { color: #535353; }
      /* 当前阶段：整条 #ffe08a 金底 + 实心金点，随轮播逐格往下推进 */
      .vr-home .vr-mathmodel-art .vr-model-step.is-active { background: #ffe08a; }
      .vr-home .vr-mathmodel-art .vr-model-step.is-active::before { background: #A48830; border-color: #A48830; box-shadow: 0 0 0 3px rgba(164, 136, 48, .18); }
      .vr-home .vr-mathmodel-art .vr-model-step.is-active::after { background: rgba(164, 136, 48, .42); }
      .vr-home .vr-mathmodel-art .vr-model-step.is-active i { color: #A48830; }
      .vr-home .vr-mathmodel-art .vr-model-step.is-active b { color: #1b1b1b; font-weight: 760; }
      @media (max-width: 720px) and (pointer: coarse) { .vr-home .vr-top { width: min(100% - 40px, 756px); } .vr-home .vr-hero-shell { width: min(100% - 40px, 756px); min-height: calc(100svh - 14px); } .vr-home .vr-hero { min-height: calc(100svh - 14px); padding: 78px 0 54px; } .vr-home .vr-hero h1 { font-size: 76px; line-height: .84; } .vr-home .vr-hero-outline { -webkit-text-stroke-width: 1.25px; text-shadow: 4px 4px 0 rgba(255,226,138,.42); } .vr-home .vr-hero-meta { gap: 11px; margin-top: 31px; font-size: 10px; } .vr-home .vr-hero-meta strong { padding-right: 12px; font-size: 13px; } .vr-home .vr-hero-meta strong::after { width: 6px; } .vr-home .vr-scroll-cue { margin-top: 30px; } .vr-home .vr-tab { font-size: 28px; } .vr-home [data-roll] { transform: perspective(900px) translate3d(0, var(--roll-y), 0) rotateX(var(--roll-angle-mobile)); } .vr-home [data-reveal] { filter: none; transform: translateY(30px); } .vr-home [data-reveal].vr-is-visible { transform: translateY(0); } }
      /* 手机端：内容与结构一字不改，只改排版 —— 演示面板从右栏移到文字下方。
         字号一律落在站点手机阶梯上（--fs-micro/--fs-meta/--fs-label/--fs-lead），
         必要信息（阶段名、阶段序号）不低于 --fs-meta 12px。 */
      @media (max-width: 720px) and (pointer: coarse) {
        .vr-home .vr-mathmodel-card { grid-template-columns: minmax(0, 1fr); gap: 20px; min-height: 0; padding: 22px; }
        .vr-home .vr-mathmodel-top { grid-template-columns: minmax(0, 1fr) 29px; gap: 9px; }
        .vr-home .vr-mathmodel-kicker { font-size: var(--fs-micro); }
        .vr-home .vr-mathmodel-meta { grid-column: 1 / -1; grid-row: 2; font-size: var(--fs-meta); }
        .vr-home .vr-mathmodel-open { grid-column: 2; grid-row: 1; }
        .vr-home .vr-mathmodel-heading { margin-top: 23px; gap: 9px; }
        .vr-home .vr-mathmodel-heading strong { font-size: 30px; }
        .vr-home .vr-mathmodel-heading > span { max-width: 250px; font-size: var(--fs-label); line-height: 1.55; }
        .vr-home .vr-model-caption { margin-top: 12px; }
        .vr-home .vr-model-caption b { font-size: var(--fs-lead); }
        .vr-home .vr-mathmodel-card .vr-arrow-link { margin-top: 16px; }
        .vr-home .vr-mathmodel-card .vr-mathmodel-art { min-height: 0; margin: 0; padding: 12px 12px 12px; }
        .vr-home .vr-mathmodel-art .vr-model-step { min-height: 30px; }
        /* 阶段序号是「读顺序」的必要信息，手机上抬到 --fs-meta；
           面板表头那 11px/10px 的标题与计数保持全站演示面板的同一套尺寸，不单独改 */
        .vr-home .vr-mathmodel-art .vr-model-step i { font-size: var(--fs-meta); }
        .vr-home .vr-mathmodel-art .vr-model-step b { font-size: var(--fs-meta); }
      }
    `}</style>
    <style>{`
      .vr-home .vr-hero-shell { width: min(100% - 48px, 820px); min-height: calc(100svh - 34px); }
      .vr-home .vr-hero { position: relative; display: grid; grid-template-columns: 460px 282px; align-items: end; justify-content: center; gap: 0; min-height: calc(100svh - 112px); padding: 28px 0 46px; text-align: left; }
      .vr-home .vr-hero-copy { position: relative; z-index: 2; align-self: end; }
      .vr-home .vr-hero h1 { width: auto; max-width: 460px; font-size: 140px; font-weight: 800; line-height: .94; }
      .vr-home .vr-hero-meta { justify-content: flex-start; margin-top: 24px; }
      .vr-home .vr-scroll-cue { margin-top: 24px; }
      .vr-home .vr-person-stage { position: relative; z-index: 1; align-self: end; width: 282px; height: 699px; min-height: 0; overflow: visible; }
      .vr-home .vr-person-stage::after { content: ""; position: absolute; right: -5%; bottom: 3%; width: 88%; height: 14px; border-radius: 50%; background: rgba(27,27,27,.11); filter: blur(9px); transform: rotate(-4deg); }
      .vr-home .vr-person-frame { position: absolute; right: 0; bottom: 0; z-index: 1; width: 282px; }
      .vr-home .vr-person-frame:not(.is-ready) .vr-person-motion {
        aspect-ratio: 480 / 1189;
        background: var(--portrait-preview) center / contain no-repeat;
      }
      .vr-home .vr-person-frame:not(.is-ready) img { visibility: hidden; }
      .vr-home .vr-person-motion { position: relative; transform: translateY(0) rotate(1deg); transform-origin: 51% 94%; }
      .vr-home .vr-person-frame.is-ready .vr-person-motion { animation: vr-person-breathe 5.4s ease-in-out .72s infinite; }
      .vr-home .vr-hero-shell.is-out :is(.vr-person-motion, .vr-person-hair, .vr-scroll-cue) { animation-play-state: paused !important; }
      .vr-home .vr-person-motion img { width: 100%; height: auto; }
      .vr-home .vr-person-skin, .vr-home .vr-person-hair, .vr-home .vr-person-collar { position: absolute; inset: 0; display: block; pointer-events: none; }
      .vr-home .vr-person-skin { z-index: 0; }
      .vr-home .vr-person-body { position: relative; z-index: 1; display: block; filter: drop-shadow(0 14px 18px rgba(0,0,0,.09)); }
      .vr-home .vr-person-hair { z-index: 2; }
      .vr-home .vr-person-collar { z-index: 3; }
      .vr-home .vr-person-hair { transform-origin: 49% 8%; }
      .vr-home .vr-person-collar { transform-origin: 50% 20%; }
      .vr-home .vr-person-frame.is-ready .vr-person-hair { animation: vr-hair-sway 6.8s ease-in-out .72s infinite; }
      .vr-home .vr-person-frame.is-ready .vr-person-collar { animation: vr-collar-sway 5.4s ease-in-out .72s infinite; }
      @keyframes vr-person-breathe { 0%, 100% { transform: translateY(0) rotate(1deg); } 50% { transform: translateY(-5px) rotate(.55deg); } }
      @keyframes vr-hair-sway { 0%, 100% { transform: rotate(0); } 50% { transform: translateX(1px) rotate(.65deg); } }
      @keyframes vr-collar-sway { 0%, 100% { transform: rotate(0); } 50% { transform: translateX(-.8px) rotate(-.45deg); } }
      @media (max-width: 720px) {
        /* hero 原本被强制撑到 88svh（约 733px）而内容只有 ~300px，
           人物图又是 absolute 钉底，左半屏因此空掉近一半。
           改成双栏网格、高度贴合内容，人物与文字同排。 */
        .vr-home .vr-hero-shell { width: min(100% - 40px, 756px); min-height: 0; }
        .vr-home .vr-hero { display: grid; grid-template-columns: minmax(0, 1fr) 43%; align-items: end; column-gap: 8px; min-height: 0; padding: 34px 0 22px; }
        .vr-home .vr-hero-copy { width: auto; align-self: end; }
        .vr-home .vr-hero h1 { max-width: none; font-size: 42px; line-height: .92; }
        /* 窄列里 strong 与 span 抢同一行会把 "OPEN-SOURCE" 从连字符处截断，改成上下堆叠 */
        .vr-home .vr-hero-meta { flex-direction: column; align-items: flex-start; gap: 8px; width: 100%; margin-top: 18px; font-size: var(--fs-meta); }
        .vr-home .vr-hero-meta strong { font-size: var(--fs-label); }
        .vr-home .vr-scroll-cue { margin-top: 18px; font-size: var(--fs-meta); }
        .vr-home .vr-top { font-size: var(--fs-meta); }
        .vr-home .vr-brand { font-size: var(--fs-meta); }
        .vr-home .vr-github { font-size: var(--fs-meta); max-width: 46%; }
        /* 「关于我」的技能标签是要读的信息，不是装饰纹理 */
        .vr-home .vr-tags span { font-size: var(--fs-meta); }
        /* frame 是 bottom:0 绝对定位，图的自然高度会向上溢出写死的 stage 高度、
           顶到导航栏上；改回文档流让 stage 跟着图片长。 */
        .vr-home .vr-person-stage { position: relative; right: auto; bottom: auto; width: 100%; min-height: 0; height: auto; justify-self: end; }
        .vr-home .vr-person-stage::before { top: 12%; right: -10%; width: 115%; }
        .vr-home .vr-person-stage::after { right: -8%; bottom: 6%; width: 100%; height: 10px; }
        .vr-home .vr-person-frame { position: relative; right: auto; bottom: auto; width: 100%; }
        /* 五个 tab 均匀铺满整行（保留 flex:0 0 auto，让金色下划线仍贴着字宽
           而不是被拉成整格；容器仍留 overflow-x:auto 兜底窄屏溢出） */
        .vr-home .vr-tabs { gap: 0; justify-content: space-between; padding-bottom: 18px; }
        .vr-home .vr-tab { font-size: 20px; }
        /* 基础样式给展示字用的是 line-height:1，而中文字形自然行盒约 1.15em，
           字形会顶出按钮盒上方约 3px；吸顶时条子贴滚动容器上沿、又没有 padding-top，
           这 3px 就被外层 overflow 裁掉（「应用」顶上那一横被削平）。
           手机上把行盒撑到能装下字形，字号不变。 */
        .vr-home .vr-tab { line-height: 1.25; }
        /* 巨型描边序号原本 190px 从不随断点缩放，在手机上横贯大半个屏、
           下沿伸进面板区，把「关于我」的眉标和正文穿过遮住。
           卡片内的那一枚（.vr-feature-index）改到右上角，见下面压缩段。 */
        .vr-home .vr-tab-reel { top: 4px; right: -2px; font-size: 78px; }
        /* ── tab 条吸顶失效的根因 ──
           .vr-home 基础样式是 overflow:hidden，而「hidden 也算滚动盒」，
           于是它成了 .vr-tabs(position:sticky) 最近的滚动容器；可 .vr-home
           自身 scrollHeight == clientHeight，永远不滚，sticky 便无从生效，
           整条 tab 直接跟着内容滚出 844px 视口、被外层 overflow:auto 裁掉
           （实测 scrollTop=600 时条顶到 -130px，字形被裁 2~10px）。
           clip 与 hidden 裁切范围相同，但不会创建滚动容器，sticky 于是
           回到真正在滚的那个外层容器上。只改手机断点，桌面端一字未动。 */
        .vr-home { overflow: clip; }
        /* 滚动驱动的 3D 倾斜本来是给卡片用的，落在吸顶条上会把文字
           再往上抬 6~10px 并斜 11~18°，字形看着被削掉一截 */
        .vr-home .vr-tabs[data-roll] { transform: none; }
      }
      @media (max-width: 720px) and (hover: none) {
        /* 手机上点过的元素会一直停在 :hover 里，translateY(-2px) 不撤，
           选中项就永久比别的 tab 高 2px。触屏没有悬停，这个位移没有意义。 */
        .vr-home .vr-tab:hover { transform: none; }
      }
      @media (max-width: 360px) and (pointer: coarse) {
        .vr-home .vr-tabs { gap: 0; }
        .vr-home .vr-tab { font-size: 18px; }
        .vr-home .vr-tab-reel { font-size: 66px; }
      }
    `}</style>
    <style>{`
      .vr-home .vr-tool-art { display: flex; min-width: 0; flex-direction: column; padding: 16px; color: #4f4f4f; font-size: 11px; transform: rotate(-1deg); }
      .vr-home .vr-feature.is-reverse .vr-tool-art { transform: rotate(1deg); }
      .vr-home .vr-preview-top { display: flex; align-items: center; gap: 7px; padding-bottom: 10px; border-bottom: 1px solid #e9e9e9; color: #666; font-size: 11px; font-weight: 700; }
      .vr-home .vr-preview-top b { margin-left: auto; color: #a48830; font: 10px/1 ui-monospace, SFMono-Regular, Menlo, monospace; font-weight: 700; }
      .vr-home .vr-tool-art button { border: 1px solid transparent; border-radius: 5px; background: transparent; color: inherit; transition: border-color .18s ease, background .18s ease, color .18s ease, transform .18s ease; }
      .vr-home .vr-tool-art button:hover { border-color: rgba(27,27,27,.18); background: #fff; transform: translateY(-1px); }
      .vr-home .vr-tool-art button.is-active { border-color: #e0c35f; background: #ffe08a; color: #1b1b1b; }
      .vr-home .vr-prompt-copy { display: grid; gap: 8px; padding: 18px 3px 13px; color: #5f5f5f; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; line-height: 1.35; }
      .vr-home .vr-prompt-copy mark { width: fit-content; padding: 2px 4px; background: #ffe08a; color: #1b1b1b; }
      .vr-home .vr-preview-actions, .vr-home .vr-tool-filter { display: flex; flex-wrap: wrap; gap: 6px; margin-top: auto; }
      .vr-home .vr-preview-actions button, .vr-home .vr-tool-filter button { padding: 5px 8px; color: #777; font-size: 10px; }
      .vr-home .vr-api-art { gap: 10px; padding: 14px; overflow: hidden; border-color: #d4e4ed; background: linear-gradient(145deg, #fbfdff 0%, #eefaf6 100%); color: #24527c; box-shadow: 0 13px 26px rgba(39, 93, 128, .12); transform: rotate(.65deg); }
      .vr-home .vr-feature.is-reverse .vr-api-art { transform: rotate(-.65deg); }
      .vr-home .vr-api-tabs { display: flex; gap: 3px; width: fit-content; max-width: 100%; padding: 3px; overflow-x: auto; border: 1px solid #dce9f0; border-radius: 6px; background: rgba(255, 255, 255, .76); scrollbar-width: none; }
      .vr-home .vr-api-tabs::-webkit-scrollbar { display: none; }
      .vr-home .vr-api-tabs button { flex: 0 0 auto; border: 0; border-radius: 4px; padding: 4px 7px; color: #5d7180; font: 9px/1 ui-monospace, SFMono-Regular, Menlo, monospace; }
      .vr-home .vr-api-tabs button:hover { border-color: transparent; background: #e6f2f8; color: #24527c; }
      .vr-home .vr-api-tabs button.is-active { border-color: transparent; background: #2589ed; color: #fff; box-shadow: 0 2px 5px rgba(37, 137, 237, .25); }
      .vr-home .vr-api-route { display: flex; min-width: 0; align-items: center; gap: 6px; padding: 7px 8px; border: 1px solid #dbe8ee; border-radius: 5px; background: rgba(255, 255, 255, .86); font: 9px/1 ui-monospace, SFMono-Regular, Menlo, monospace; }
      .vr-home .vr-api-route span { display: inline-flex; flex: 0 0 auto; align-items: center; gap: 4px; color: #3b9b71; }
      .vr-home .vr-api-route span i { width: 5px; height: 5px; border-radius: 50%; background: currentColor; box-shadow: 0 0 0 3px rgba(59, 155, 113, .12); animation: vr-pulse-ring 2s cubic-bezier(.16,1,.3,1) infinite; }
      @keyframes vr-pulse-ring {
        0% { box-shadow: 0 0 0 0 rgba(59, 155, 113, .4); }
        70% { box-shadow: 0 0 0 6px rgba(59, 155, 113, 0); }
        100% { box-shadow: 0 0 0 0 rgba(59, 155, 113, 0); }
      }
      .vr-cursor-blink { animation: vr-blink 1s step-start infinite; color: #1b1b1b; font-weight: 700; }
      @keyframes vr-blink { 50% { opacity: 0; } }
      .vr-home .vr-api-route b { flex: 0 0 auto; color: #9a60c4; font-weight: 800; }
      .vr-home .vr-api-route code { min-width: 0; overflow: hidden; color: #527286; text-overflow: ellipsis; white-space: nowrap; }
      .vr-home .vr-api-pane { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px; }
      .vr-home .vr-api-pane div { display: grid; min-width: 0; gap: 5px; padding: 7px; border: 1px solid #deebf0; border-radius: 5px; background: rgba(248, 252, 253, .94); }
      .vr-home .vr-api-pane span { color: #8b9fab; font: 8px/1 ui-monospace, SFMono-Regular, Menlo, monospace; }
      .vr-home .vr-api-pane code { overflow: hidden; color: #285879; font: 8px/1.35 ui-monospace, SFMono-Regular, Menlo, monospace; text-overflow: ellipsis; white-space: nowrap; }
      .vr-home .vr-api-metrics { display: flex; align-items: center; justify-content: space-between; gap: 7px; margin-top: auto; padding-top: 2px; color: #77909d; font: 8px/1 ui-monospace, SFMono-Regular, Menlo, monospace; }
      .vr-home .vr-api-metrics span { white-space: nowrap; }
      .vr-home .vr-api-metrics b { color: #24527c; font-weight: 800; }
      .vr-home .vr-feature-index { pointer-events: none; }
      .vr-home .vr-feature.is-api .vr-feature-index { right: 24px; left: auto; }
      .vr-home .vr-agent-flow { display: grid; grid-template-columns: 1fr 18px 1fr 18px 1fr; align-items: center; margin: auto 3px 12px; }
      .vr-home .vr-agent-flow button { display: grid; gap: 5px; place-items: center; min-height: 57px; padding: 7px 3px; font-size: 11px; }
      .vr-home .vr-agent-flow button i { color: #999; font: 9px/1 ui-monospace, SFMono-Regular, Menlo, monospace; font-style: normal; }
      .vr-home .vr-agent-flow span { height: 1px; background: #d5d5d5; }
      .vr-home .vr-agents-art p { margin: 0; color: #858585; font-size: 10px; }
      .vr-home .vr-agenda-row { display: grid; grid-template-columns: 18px 1fr auto; align-items: center; gap: 8px; padding: 9px 2px; border-radius: 0 !important; border-width: 0 0 1px !important; border-color: #ececec !important; text-align: left; }
      .vr-home .vr-agenda-row:last-child { border-bottom: 0 !important; }
      .vr-home .vr-agenda-row i { display: grid; width: 15px; height: 15px; place-items: center; border: 1px solid #d9d9d9; border-radius: 3px; font-style: normal; }
      .vr-home .vr-agenda-row em { color: #999; font: 9px/1 ui-monospace, SFMono-Regular, Menlo, monospace; font-style: normal; }
      .vr-home .vr-week-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px; margin: 16px 0 auto; }
      .vr-home .vr-week-grid button { display: grid; min-height: 88px; align-content: space-between; gap: 9px; padding: 7px; text-align: left; }
      .vr-home .vr-week-grid b { color: #a0a0a0; font: 9px/1 ui-monospace, SFMono-Regular, Menlo, monospace; }
      .vr-home .vr-week-grid span { display: block; overflow: hidden; color: #666; font-size: 10px; line-height: 1.35; overflow-wrap: anywhere; }
      .vr-home .vr-material-stack { display: grid; gap: 7px; margin-top: 12px; }
      .vr-home .vr-material-stack button { display: grid; grid-template-columns: 24px 1fr auto; align-items: center; gap: 8px; padding: 8px; text-align: left; }
      .vr-home .vr-material-stack i, .vr-home .vr-news-art i { color: #999; font: 9px/1 ui-monospace, SFMono-Regular, Menlo, monospace; font-style: normal; }
      .vr-home .vr-material-stack em { color: #999; font: 9px/1 ui-monospace, SFMono-Regular, Menlo, monospace; font-style: normal; }
      .vr-home .vr-tool-list { display: grid; gap: 7px; margin-top: 12px; }
      .vr-home .vr-tool-list span { display: flex; align-items: center; justify-content: space-between; padding: 5px 2px; border-bottom: 1px solid #ececec; color: #666; font-size: 11px; }
      .vr-home .vr-tool-list svg { color: #999; }
      .vr-home .vr-news-art button { display: grid; grid-template-columns: 20px 1fr; align-items: center; gap: 7px; padding: 9px 4px; border-radius: 0 !important; border-width: 0 0 1px !important; border-color: #ececec !important; text-align: left; font-size: 10px; }
      .vr-home .vr-news-art button:last-child { border-bottom: 0 !important; }
      .vr-home .vr-map-stage { position: relative; flex: 1; min-height: 128px; margin-top: 8px; }
      .vr-home .vr-map-stage::before, .vr-home .vr-map-stage::after { content: ""; position: absolute; left: 48%; width: 1px; height: 52px; background: #d7d7d7; transform-origin: top; }
      .vr-home .vr-map-stage::before { top: 43px; transform: rotate(-43deg); }.vr-home .vr-map-stage::after { top: 43px; transform: rotate(43deg); }
      .vr-home .vr-map-root, .vr-home .vr-map-node { position: absolute; z-index: 1; padding: 6px 9px !important; font-size: 10px; }
      .vr-home .vr-map-root { top: 27px; left: 50%; transform: translateX(-50%); border-color: #d7d7d7 !important; background: #fff !important; color: #1b1b1b !important; font-weight: 700; }
      .vr-home .vr-map-root:hover { transform: translateX(-50%) translateY(-1px) !important; }
      .vr-home .vr-map-node { bottom: 19px; }.vr-home .vr-map-node.n0 { left: 4%; }.vr-home .vr-map-node.n1 { left: 50%; transform: translateX(-50%); }.vr-home .vr-map-node.n2 { right: 4%; }
      .vr-home .vr-map-node.n1:hover { transform: translateX(-50%) translateY(-1px) !important; }
      .vr-home .vr-care-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px; margin: auto 0 13px; }
      .vr-home .vr-care-stats span { display: grid; gap: 4px; padding: 8px; border: 1px solid #e5e5e5; border-radius: 5px; color: #999; font-size: 9px; }
      .vr-home .vr-care-stats b { color: #444; font: 16px/1 ui-monospace, SFMono-Regular, Menlo, monospace; }
      .vr-home .vr-care-check { display: inline-flex; width: fit-content; align-items: center; gap: 5px; padding: 6px 9px; font-size: 10px; }
      .vr-home .vr-care-check.is-active { border-color: #e0c35f; background: #ffe08a; color: #1b1b1b; }
      .vr-home .vr-week-strip { display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px; margin-top: 14px; }
      .vr-home .vr-week-strip button { display: grid; gap: 4px; min-height: 64px; align-content: center; justify-items: center; padding: 6px 4px; }
      .vr-home .vr-week-strip b { color: #a0a0a0; font: 9px/1 ui-monospace, SFMono-Regular, Menlo, monospace; }
      .vr-home .vr-week-strip span { color: #666; font-size: 10px; }
      .vr-home .vr-day-line { display: flex; align-items: center; gap: 8px; margin-top: auto; padding-top: 10px; border-top: 1px solid #ececec; color: #555; font-size: 10.5px; }
      .vr-home .vr-day-line i { display: grid; width: 15px; height: 15px; flex: 0 0 15px; place-items: center; border: 1px solid #d9d9d9; border-radius: 3px; color: #1b1b1b; font-style: normal; }
      .vr-home .vr-day-line em { margin-left: auto; color: #999; font: 9px/1 ui-monospace, SFMono-Regular, Menlo, monospace; font-style: normal; }
      .vr-home .vr-skill-rank { display: grid; gap: 5px; margin-top: 12px; }
      .vr-home .vr-skill-rank button { display: grid; grid-template-columns: 20px 1fr auto; align-items: center; gap: 7px; padding: 7px 8px; text-align: left; }
      .vr-home .vr-skill-rank i { color: #c9a53f; font: 800 10px/1 ui-monospace, SFMono-Regular, Menlo, monospace; font-style: normal; }
      .vr-home .vr-skill-rank span { overflow: hidden; color: #555; font-size: 10.5px; text-overflow: ellipsis; white-space: nowrap; }
      .vr-home .vr-skill-rank em { color: #a48830; font: 700 9.5px/1 ui-monospace, SFMono-Regular, Menlo, monospace; font-style: normal; }
      .vr-home .vr-skill-foot { display: flex; align-items: center; gap: 5px; margin-top: auto; padding-top: 9px; border-top: 1px solid #ececec; color: #999; font-size: 9.5px; }
      .vr-home .vr-uikit-list { display: grid; gap: 5px; margin-top: 12px; }
      .vr-home .vr-uikit-list button { display: flex; align-items: center; justify-content: space-between; gap: 7px; padding: 8px 9px; border-radius: 6px; text-align: left; }
      .vr-home .vr-uikit-list span { color: #555; font-size: 10.5px; font-weight: 650; }
      .vr-home .vr-uikit-list em { color: #a0a0a0; font: 9px/1 ui-monospace, SFMono-Regular, Menlo, monospace; font-style: normal; }
      .vr-home .vr-uikit-foot { margin-top: auto; padding-top: 9px; border-top: 1px solid #ececec; color: #999; font-size: 9.5px; }
      @media (max-width: 720px) { .vr-home .vr-tool-art { min-height: 192px; }.vr-home .vr-week-grid button { min-height: 80px; padding: 5px; } }
    `}</style>
    <style>{`
.vr-modelflow-art{padding:18px}.vr-model-flow{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:14px}.vr-model-flow button{display:grid;gap:4px;place-items:center;padding:10px 6px;border:1px solid #e5e5e5;border-radius:8px;background:#fff;transition:all .2s;cursor:pointer}.vr-model-flow button.is-active{background:#dbe8fd;border-color:#2c62d6}.vr-model-flow button i{font-size:10px;color:#999;font-style:normal;font-family:ui-monospace,monospace}.vr-model-flow button b{font-size:12px;font-weight:600}.vr-model-flow>span{display:none}.vr-model-flow-status{display:flex;justify-content:space-between;align-items:center;margin-top:14px;padding-top:12px;border-top:1px solid #eee;font-size:11px;color:#888}.vr-model-flow-status b{color:#2f6fd0;font-family:ui-monospace,monospace}
.vr-checkin-art{padding:18px}.vr-checkin-stats{display:flex;gap:12px;margin-top:14px}.vr-checkin-stats span{flex:1;padding:10px 8px;border:1px solid #eee;border-radius:8px;background:#fff;text-align:center;font-size:10px;color:#999}.vr-checkin-stats span b{display:block;font-size:20px;font-weight:700;color:#1b1b1b;font-family:ui-monospace,monospace;margin-bottom:2px}.vr-checkin-list{display:grid;gap:6px;margin-top:14px}.vr-checkin-list button{display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border:1px solid #eee;border-radius:8px;background:#fff;transition:all .2s;cursor:pointer;text-align:left}.vr-checkin-list button.is-active{border-color:#FF6B35;background:#FFF3EE}.vr-checkin-list button span{font-size:12px;font-weight:600;color:#333}.vr-checkin-list button em{font-size:10px;font-style:normal;padding:3px 8px;border-radius:99px;font-weight:600}.vr-checkin-list button em.monitoring{background:#e8f5e9;color:#28a745}.vr-checkin-list button em.done{background:#fff3e0;color:#f57c00}
.vr-toolbox-art{padding:18px}.vr-toolbox-drive{margin-top:14px}.vr-toolbox-drive span{font-size:11px;font-weight:600;color:#333}.vr-toolbox-drive i{display:block;height:6px;border-radius:99px;background:#eee;margin-top:6px;position:relative;overflow:hidden}.vr-toolbox-drive i b{position:absolute;left:0;top:0;bottom:0;width:var(--fill);background:linear-gradient(90deg,#a48830,#d4a930);border-radius:99px}.vr-toolbox-drive i.is-done b{width:100%;background:linear-gradient(90deg,#34c759,#28a745)}.vr-toolbox-drive em{display:block;font-size:10px;font-style:normal;color:#999;margin-top:6px}.vr-toolbox-cats{display:grid;gap:6px;margin-top:14px}.vr-toolbox-cats button{display:flex;justify-content:space-between;align-items:center;padding:9px 12px;border:1px solid #eee;border-radius:8px;background:#fff;transition:all .2s;cursor:pointer;text-align:left}.vr-toolbox-cats button.is-active{border-color:#a48830;background:#FFFAEB}.vr-toolbox-cats button span{font-size:12px;font-weight:600;color:#333}.vr-toolbox-cats button em{font-size:10px;font-style:normal;color:#888;font-family:ui-monospace,monospace}.vr-toolbox-foot{display:flex;justify-content:space-between;align-items:center;margin-top:14px;padding-top:12px;border-top:1px solid #eee;font-size:10px;color:#999}.vr-toolbox-foot b{color:#a48830;font-family:ui-monospace,monospace}
`}</style>
    <div className="vr-bg-grid" aria-hidden="true" /><div className="vr-bg-fade" aria-hidden="true" /><div className="vr-ambient" aria-hidden="true"><i className="vr-ambient-left" /><i className="vr-ambient-right" /></div>
    <style>{`
      /* ============ 统一卡片尺寸：所有产品/应用卡片与首个卡片等高 ============ */
      @media (min-width: 721px) {
        .vr-home .vr-roll-wrap { min-height: 344px; height: auto; }
        .vr-home .vr-feature { min-height: 344px; height: auto; }
        .vr-home .vr-art { align-self: stretch; height: auto; min-height: 0; overflow: visible; }
        .vr-home .vr-feature .vr-art { margin: 18px 24px; }
      }
      @media (max-width: 720px) and (pointer: coarse) {
        .vr-home .vr-roll-wrap { height: auto; }
        .vr-home .vr-art { overflow: hidden; }
        .vr-home .vr-tm-art .vr-tm-kpi em { display: none; }
        .vr-home .vr-tm-art .vr-tm-kpi b { font-size: 14px; }
        .vr-home .vr-tm-art .vr-tm-chart { height: 32px; margin: 8px 0 7px; }
        .vr-home .vr-tm-art .vr-tm-row { padding: 6px 8px; }
        .vr-home .vr-bt-art .vr-bt-big { font-size: 20px; }
        .vr-home .vr-bt-art .vr-bt-screen { gap: 6px; padding: 10px; }
        .vr-home .vr-bt-art .vr-bt-brand { width: 24px; height: 24px; font-size: 11px; }
        /* 标签与箭头链接只有文字高，用伪元素撑出拇指命中区，不改变视觉位置 */
        .vr-home .vr-tab::before { content: ""; position: absolute; top: -12px; right: -8px; bottom: -14px; left: -8px; }
        .vr-home .vr-arrow-link::before,
        .vr-home .vr-all-link::before { content: ""; position: absolute; top: -12px; right: -6px; bottom: -12px; left: -6px; }
        .vr-home .vr-arrow-link, .vr-home .vr-all-link { position: relative; }
        .vr-home .vr-skill-open { width: 40px; height: 40px; top: 14px; right: 14px; }
        /* 卡片预览图里的小按钮只有 16px 高，手机上按不中也按不准；
           改成不可点，让 taps 落到整张卡片（卡片本身就是入口） */
        .vr-home .vr-art :is(button, [role="button"]) { pointer-events: none; }

        /* ── 卡片竖向压缩：只削余量，不删卡、不裁演示内容 ──
           实测产品卡 450px = copy 220 + art 192 + art 上下 margin 36，
           而 copy 的 220 里 padding 独占 84（26 顶 + 58 底），是最大一块纯余量。
           前后对比一律用「收敛式测量」取值（连读两次一致才算数，否则量到的是
           异步画面还没铺开的高度，会偏小 ~80px，本文件这几处曾因此报错数字）：
             产品 9 张 4135 → 3036px；应用 6 张 3406 → 2794px（且现为 7 张，
             多出的 AI 轨迹是另一会话新增）；Skills 658 → 566px。
           另外两处「规则值 ≠ 实际值」，别照声明值报数：
           场景图 max-height:120px 实际落地 112px；十阶段 min-height:24px
           实际行高 28px（min-height 是下限，行内容自己有高度）。 */
        .vr-home .vr-feature-copy { padding: 16px 18px 14px; }
        .vr-home .vr-feature-title h2 { font-size: 25px; }
        .vr-home .vr-app-icon { display: block; flex: 0 0 auto; object-fit: contain; border-radius: 6px; }
        .vr-home .vr-feature-icon { width: 24px; height: 24px; border: 1px solid rgba(15,157,138,.2); box-shadow: 0 4px 10px -6px rgba(16,48,40,.35); }
        .vr-home .vr-ac-art .vr-app-icon { width: 18px; height: 18px; border-radius: 5px; }
        .vr-home .vr-feature-copy p { max-width: none; margin: 10px 0 12px; font-size: 13.5px; line-height: 1.55; }
        .vr-home .vr-art { min-height: 0; margin: 12px; }
        /* 描边序号原本钉在卡片左下角，copy 只能留 40px 下边距躲它；
           挪到右上角空白区后这 26px 就还回来了（标题是左对齐，最长的一条
           到 230px 左右收笔，与右上角这枚不重叠）。 */
        .vr-home .vr-feature-index { top: 8px; right: 12px; bottom: auto; left: auto; font-size: 26px; }
        /* 应用卡最高的那几张卡在 art 里的七步流程：3 列 × 每格 60px = 196px。
           改 4 列并收掉格内余量，行数从 3 降到 2。 */
        .vr-home .vr-model-flow { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; margin-top: 9px; }
        .vr-home .vr-model-flow button { gap: 2px; padding: 6px 4px; }
        .vr-home .vr-model-flow-status { margin-top: 9px; padding-top: 9px; }
        /* 数学建模 Skill 卡：眉标与标题之间的 27px 桌面余量在单列里太奢侈 */
        .vr-home .vr-mathmodel-card { gap: 14px; padding: 18px; }
        .vr-home .vr-mathmodel-heading { margin-top: 14px; gap: 6px; }
        .vr-home .vr-mathmodel-heading strong { font-size: 28px; }
        .vr-home .vr-mathmodel-card .vr-arrow-link { margin-top: 12px; }
        /* 关于我 / 交流 / 文章卡：竖向余量基本都在 padding */
        .vr-home .vr-experience-card { min-height: 0; padding: 16px 18px; }
        .vr-home .vr-experience-card h2 { font-size: 24px; }
        .vr-home .vr-article-card { min-height: 0; padding: 20px 18px 18px; }
        .vr-home .vr-skill-card { min-height: 0; padding: 18px; }
        .vr-home .vr-skill-groups { gap: 30px; }
        .vr-home .vr-contact-row { padding: 14px 3px; }

        /* 演示面板里的列表在手机上只留前 2 行：面板是缩略示意而不是完整列表，
           但每行都真占高度（AI 轨迹 4 行 216px、签到/Token/图鉴/热榜各 3 行）。
           第 3 个起用相邻兄弟选择器定位，不依赖它在父级里的绝对序号。 */
        .vr-home .vr-ac-task ~ .vr-ac-task ~ .vr-ac-task,
        .vr-home .vr-art .vr-zn-opt ~ .vr-zn-opt ~ .vr-zn-opt,
        .vr-home .vr-checkin-list > *:nth-child(n+3),
        .vr-home .vr-uikit-list > *:nth-child(n+3),
        .vr-home .vr-skill-rank > *:nth-child(n+3),
        .vr-home .vr-tm-list > *:nth-child(n+3),
        .vr-home .vr-bt-rows > *:nth-child(n+3),
        .vr-home .vr-toolbox-cats > *:nth-child(n+3) { display: none; }
        /* AI 模型对比秀那张是 174px 高的 SVG 场景，等比压到 120，不裁画面 */
        .vr-home .vr-pelican-stage { max-height: 120px; }
        /* 十阶段面板 10 行 × 30px 是这张卡最大的一笔竖向支出，行高收到 24 */
        .vr-home .vr-mathmodel-art .vr-model-step { min-height: 24px; }
      }
      /* 以下间距/布局微调对桌面和手机都适用 */
      .vr-home .vr-toolbox-drive { margin-top: 12px; }
      .vr-home .vr-toolbox-foot { margin-top: auto; }
      .vr-home .vr-checkin-stats { margin-top: 12px; }
      .vr-home .vr-checkin-list { gap: 5px; margin-top: 12px; }
      .vr-home .vr-tm-list { margin-top: auto; }

      /* ── 以下仅在手机端生效：缩小字号/内边距，压缩面板高度 ──
         之前这些规则写在 media query 外面，导致桌面端也被压缩了。
         现在包进手机断点，桌面恢复基础样式（更大的字号和内边距）。 */
      @media (max-width: 720px) and (pointer: coarse) {
        .vr-home .vr-toolbox-cats { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px; margin-top: 12px; }
        .vr-home .vr-toolbox-cats button { padding: 8px 10px; }
        .vr-home .vr-toolbox-cats button span { font-size: 11px; }
        .vr-home .vr-toolbox-cats button em { color: #a48830; font-size: 11px; font-weight: 700; }
        .vr-home .vr-checkin-stats span { padding: 8px; font-size: 9px; }
        .vr-home .vr-checkin-stats span b { font-size: 18px; }
        .vr-home .vr-checkin-list button { padding: 9px 11px; }
        .vr-home .vr-checkin-list button span { font-size: 11.5px; }
      }

      /* ============ 动态效果：卡片轮播进度条 ============ */
      /* ── 已移除：整页网格漂移动画（vr-grid-drift 26s linear infinite）──
         这条把**整页背景的 background-position** 从 0,0 推到 32px,32px 无限循环。
         它是全站最贵的一条动画，也是滚动掉帧的主因：

           · background-position 不能交给合成器，每帧都要在主线程重新光栅化
             整张背景图（background-attachment:fixed 时更是整个视口那么大）；
           · .vr-home 是包含所有卡片的那个大容器 —— 它一重绘，**整页**跟着重绘，
             连带着把卡片已经合成好的图层也拖下来；
           · 26s 一个循环、永不停止，也就是说用户只要停在首页，主线程就一直在忙，
             滚动时 rAF 回调被迫和它抢时间。

         参考站根本不做这种「背景自己动」的效果（实测它的 .bg-grid 是静止的、
         且带 transform:none!important）。删掉之后网格仍在，只是不再漂移 ——
         观感差异几乎为零，但滚动时的每帧预算省下一大块。 */
      .vr-home .vr-preview-top { position: relative; }
      /* 分隔线本身是 1px 的 #e9e9e9。这条扫光必须与它同厚、同位：原来写
         height:1.5px + bottom:-1px，深金色会从线上沿露出 0.5px，手机上就是
         「分隔线边上多出来的一条线」（用户截图里圈的就是这里）。
         改 1px 后正好只盖住分隔线，线还是那条线，只是被扫过时变金。
         收尾用 mask 而不是渐变停止点：scaleX 会把整条渐变一起压缩，
         靠渐变末尾的透明收尾会被切出硬边，mask 随元素一起缩放才是软头。 */
      .vr-home .vr-preview-top::after {
        content: "";
        position: absolute;
        left: 0; right: 0; bottom: -1px;
        height: 1px;
        transform: scaleX(0);
        transform-origin: left center;
        background: linear-gradient(90deg, #a48830, #e0c35f);
        -webkit-mask-image: linear-gradient(90deg, #000 45%, rgba(0, 0, 0, 0));
        mask-image: linear-gradient(90deg, #000 45%, rgba(0, 0, 0, 0));
        animation: vr-art-progress 2.6s linear infinite;
        pointer-events: none;
      }
      @keyframes vr-art-progress {
        0% { transform: scaleX(0); opacity: 1; }
        84% { transform: scaleX(1); opacity: 1; }
        100% { transform: scaleX(1); opacity: 0; }
      }
      .vr-home .vr-tool-art:hover .vr-preview-top::after { animation-play-state: paused; }
      .vr-home .vr-tool-art button.is-active { animation: vr-pick 1.9s cubic-bezier(.16,1,.3,1) infinite; }
      @keyframes vr-pick {
        0%, 100% { box-shadow: 0 0 0 0 rgba(164,136,48,.24); }
        50% { box-shadow: 0 0 0 3px rgba(164,136,48,.17); }
      }
      /* 动态：进度条流光、看板柱呼吸、编号浮动、品牌点脉冲 */
      .vr-home .vr-art .vr-tm-col i { animation: vr-bar-pulse 2.6s ease-in-out infinite; }
      .vr-home .vr-art .vr-tm-col i:nth-child(2) { animation-delay: .18s; }
      .vr-home .vr-art .vr-tm-col i:nth-child(3) { animation-delay: .36s; }
      .vr-home .vr-art .vr-tm-col i:nth-child(4) { animation-delay: .54s; }
      @keyframes vr-bar-pulse {
        0%, 100% { filter: brightness(1); }
        50% { filter: brightness(1.2); }
      }
      .vr-home .vr-toolbox-drive i b, .vr-home .vr-bt-art .vr-bt-bar i { position: relative; overflow: hidden; }
      .vr-home .vr-toolbox-drive i b::after, .vr-home .vr-bt-art .vr-bt-bar i::after {
        content: "";
        position: absolute;
        inset: 0;
        transform: translateX(-110%);
        background: linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.72), rgba(255,255,255,0));
        animation: vr-shimmer 2.4s ease-in-out infinite;
      }
      .vr-home .vr-bt-art .vr-bt-bar i::after { animation-duration: 3s; animation-delay: .5s; }
      @keyframes vr-shimmer {
        0% { transform: translateX(-110%); }
        62%, 100% { transform: translateX(110%); }
      }
      .vr-home .vr-feature-index { animation: vr-index-float 7s ease-in-out infinite; }
      @keyframes vr-index-float {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-7px); }
      }
      .vr-home .vr-brand::before { animation: vr-dot-pulse 2.4s ease-in-out infinite; }
      @keyframes vr-dot-pulse {
        0%, 100% { box-shadow: 0 0 0 0 rgba(164,136,48,.34); }
        55% { box-shadow: 0 0 0 5px rgba(164,136,48,0); }
      }
      @media (prefers-reduced-motion: reduce) {
        .vr-home { animation: none; }
        .vr-home .vr-preview-top::after { animation: none; transform: scaleX(1); opacity: .5; }
        .vr-home .vr-tool-art button.is-active { animation: none; }
        .vr-home .vr-art .vr-tm-col i, .vr-home .vr-feature-index, .vr-home .vr-brand::before { animation: none; }
        .vr-home .vr-toolbox-drive i b::after, .vr-home .vr-bt-art .vr-bt-bar i::after { animation: none; opacity: 0; }
      }
    `}</style>
    <style>{classicCards}</style>
    <ReadingRail rootRef={rootRef} activeTab={activeTab} gallery={gallery} />
    <header className="vr-top"><span className="vr-brand">VOYRA<sup>®</sup></span>{stylePicker}<a aria-label="GitHub" className="vr-github" href="https://github.com/liixnglinb" target="_blank" rel="noreferrer"><Github size={15} /><span>github.com/liixnglinb</span></a></header>
    <main><section className="vr-hero-shell"><div className="vr-hero" data-roll><div className="vr-hero-copy"><h1><span>Voyra</span><span>makes</span><span className="vr-hero-outline">ideas</span><span>useful.</span></h1><div className="vr-hero-meta"><span className="vr-hero-badge">2026 EDITION</span><strong>帅帅你阿历</strong><span>PERSONAL TOOLS / AI / OPEN-SOURCE</span></div><button type="button" className="vr-scroll-cue" onClick={explore}><ChevronDown size={16} /> 向下探索</button></div><div className="vr-person-stage" aria-hidden="true" style={{ '--portrait-preview': 'url(' + classicPreview + ')' }}><div className={`vr-person-frame${personReady ? ' is-ready' : ''}`}><div className="vr-person-motion"><PencilMarks /><img className="vr-person-skin" src="/hero/voyra-person-skin-v3.webp" alt="" decoding="async" /><img className="vr-person-body" src="/hero/voyra-person-body-v2.webp" alt="" decoding="async" /* 必须小写：React 18 不识别 fetchPriority，会整个丢掉该属性（19 才支持） */ fetchpriority="high" /><img className="vr-person-hair" src="/hero/voyra-person-hair-v2.webp" alt="" decoding="async" /><img className="vr-person-collar" src="/hero/voyra-person-collar-v2.webp" alt="" decoding="async" /></div></div></div></div></section><section className="vr-stage vr-tab-zone" data-active-work={activeTab} aria-label="内容分类"><HomeTabs activeTab={activeTab} onChange={showTab} gallery={gallery} onView={switchView} /><div className="vr-panels" data-layout={gallery ? 'gallery' : 'demo'}>{TABS.map(([id, label]) => <div className="vr-panel" ref={(node) => { panelRefs.current[id] = node; }} id={`panel-${id}`} role="tabpanel" aria-labelledby={`work-tab-${id}`} aria-label={label} aria-hidden={activeTab !== id} hidden={activeTab !== id} key={id}>{activeTab === id && panels[id]}</div>)}</div></section></main>
    <footer className="vr-footer" data-roll><span>© 2026 Voyra®</span><span style={{ marginLeft: 14, color: '#bbb' }}>Based on <a href="https://www.oiloil.org" target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'underline', textDecorationColor: '#ddd', textUnderlineOffset: 3 }} onMouseOver={(e) => { e.currentTarget.style.color = '#666'; }} onMouseOut={(e) => { e.currentTarget.style.color = 'inherit'; }}>oiloil.org</a></span></footer>
  </div>;
}
