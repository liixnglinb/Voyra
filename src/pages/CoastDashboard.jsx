import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  AppWindow, ArrowUp, ArrowUpRight, Bot, Box, Check, Code2, Copy, Github, LayoutGrid,
  Mail, MessagesSquare, Route, Rows2, Send, Sparkles, Twitter, UserRound,
} from 'lucide-react';
import CoastHero, { VoyraMark } from '../components/CoastHero';
import { ProductCard, SHOWCASE_GROUPS, CARD_BY_ID } from '../components/ShowcaseCards';
import useCardEffects from '../hooks/useCardEffects';
import coast from '../styles/coast.css?inline';
import tabs from '../styles/home-tabs.css?inline';

const TABS = [
  ['products', '产品', Box], ['skills', 'Skills', Sparkles], ['apps', '应用', AppWindow],
  ['me', '关于我', UserRound], ['contact', '交流', MessagesSquare],
];

const PROJECTS = [
  [Bot, 'AI 与在线服务', '我用 Voyra Relay API 把不同模型接到同一个入口，方便切换模型、查看请求和管理花费。平时用的日程中心和 VoyraAI 商城也放在这里。'],
  [Route, '数学建模与翻译', '我把自己做建模竞赛的过程拆成十步，做成了数学建模 Skill。写英文时，我会用 Editorial 对照原文检查事实，再打磨句子。'],
  [LayoutGrid, '桌面与移动应用', '从课程签到、磁盘清理到手机记账，我喜欢给重复的操作写个小工具。能在本机完成的事，就尽量留在本机。'],
  [Code2, '开发与设计', '这个网站用 React 和 Vite 搭建，部署在 Cloudflare Pages，数据保存在 D1。我也会用命令行和系统通知，把网页和本地应用串起来。'],
];

const CONTACTS = [
  { id: 'qqmail', label: 'QQ 邮箱', value: 'lixingli1024@qq.com', copy: true, Icon: Mail },
  { id: 'gmail', label: '谷歌邮箱 (Gmail)', value: 'lixingli986@gmail.com', copy: true, Icon: Mail },
  { id: 'telegram', label: 'Telegram 电报', value: '@lixinglirwxs', href: 'https://t.me/lixinglirwxs', Icon: Send },
  { id: 'x', label: 'X (Twitter)', value: '@Voyravdmb', href: 'https://x.com/Voyravdmb', Icon: Twitter },
  { id: 'github', label: 'GitHub', value: 'github.com/liixnglinb', href: 'https://github.com/liixnglinb', Icon: Github },
];
function getTabFromHash() {
  const query = window.location.hash.split('?')[1] || '';
  const tab = new URLSearchParams(query).get('tab');
  return TABS.some(([id]) => id === tab) ? tab : 'products';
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

// This route scrolls inside Layout, so native document scroll restoration misses it.
// Capture the actual position before following a card, including keyboard activation.
function useScrollMemory(rootRef, tab, view, restoreScroll) {
  const key = 'voyra-home-scroll-v3:' + tab + ':' + view;
  const initialKey = useRef(key);

  useLayoutEffect(() => {
    const scroller = rootRef.current?.parentElement;
    if (!scroller || !restoreScroll) return;
    let saved;
    try {
      saved = Number(sessionStorage.getItem(initialKey.current));
    } catch { return; }
    if (!(saved > 0)) return;
    const restore = () => scroller.scrollTo({ top: saved, behavior: 'instant' });
    restore();
    // A history traversal can set the container back to zero after the first paint.
    const frame = requestAnimationFrame(restore);
    const cancel = () => cancelAnimationFrame(frame);
    scroller.addEventListener('pointerdown', cancel, { once: true });
    scroller.addEventListener('wheel', cancel, { once: true, passive: true });
    return () => {
      cancel();
      scroller.removeEventListener('pointerdown', cancel);
      scroller.removeEventListener('wheel', cancel);
    };
  }, [rootRef]);

  useEffect(() => {
    const root = rootRef.current;
    const scroller = root?.parentElement;
    if (!scroller) return;
    const save = () => {
      try { sessionStorage.setItem(key, String(Math.round(scroller.scrollTop))); } catch { /* Optional storage */ }
    };
    const onOpen = (event) => {
      if (event.target.closest('a[data-voyra-card]:not([target])')) save();
    };
    root.addEventListener('click', onOpen, true);
    window.addEventListener('pagehide', save);
    return () => {
      root.removeEventListener('click', onOpen, true);
      window.removeEventListener('pagehide', save);
    };
  }, [rootRef, key]);
}

function usePreference(key, fallback) {
  const [value, setValue] = useState(() => {
    try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; }
  });
  const save = (next) => {
    setValue(next);
    try { localStorage.setItem(key, next); } catch { /* Private browsing may disable storage. */ }
  };
  return [value, save];
}

// Keep the shared page stylesheet mounted between draws. Only the active
// theme's markup and illustration assets have to change.
export const dashboardCSS = coast + tabs;

function HomeTabs({ themeId, activeTab, onChange, gallery, onView }) {
  const marks = {
    ink: ['壹', '贰', '叁', '肆', '伍'],
    neon: ['P_01', 'S_02', 'A_03', 'M_04', 'C_05'],
    studio: ['01', '02', '03', '04', '05'],
    jade: ['一', '二', '三', '四', '五'],
    brass: ['I', 'II', 'III', 'IV', 'V'],
  }[themeId];
  const onKey = (event, index) => {
    const keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End'];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? TABS.length - 1 :
      (index + (event.key === 'ArrowRight' ? 1 : -1) + TABS.length) % TABS.length;
    event.currentTarget.parentElement.querySelectorAll('[role="tab"]')[next].focus({ preventScroll: true });
    onChange(TABS[next][0]);
  };

  return <div className="vr-toolbar">
    <div className="vr-toolbar-inner vr-container">
      <div className="vr-tabs" role="tablist" aria-label="内容分类">
        {TABS.map(([id, label, Icon], index) => (
          <button type="button" id={'work-tab-' + id} key={id} role="tab"
            tabIndex={activeTab === id ? 0 : -1} aria-controls={'panel-' + id}
            aria-selected={activeTab === id} className={'vr-tab' + (activeTab === id ? ' is-active' : '')}
            onKeyDown={(event) => onKey(event, index)} onClick={() => onChange(id)}>
            {marks ? <span className="vr-mark-no" aria-hidden="true">{marks[index]}</span> :
              <Icon aria-hidden="true" size={20} strokeWidth={1.85} />}
            <span>{label}</span>
          </button>
        ))}
      </div>
      {SHOWCASE_GROUPS[activeTab] && <div className="vr-view" role="group" aria-label="浏览方式">
        <button type="button" aria-label="插画卡片" title="插画卡片" aria-pressed={gallery} onClick={() => onView('gallery')}>
          <LayoutGrid size={18} />
        </button>
        <button type="button" aria-label="动态演示列表" title="动态演示列表" aria-pressed={!gallery} onClick={() => onView('demo')}>
          <Rows2 size={19} />
        </button>
      </div>}
    </div>
  </div>;
}

function AboutPanel({ onContact }) {
  return <div className="vr-about-panel">
    <section className="vr-intro">
      <p className="vr-caption">ABOUT VOYRA</p>
      <h2>你好，我是帅帅你阿历。</h2>
      <p>我是一名个人开发者。这里放着我做的工具，也记录了一些从日常小事里长出来的想法。</p>
      <button type="button" className="vr-link" onClick={onContact}>和我聊聊 <ArrowUpRight size={17} /></button>
    </section>
    <div className="vr-experiences">
      {PROJECTS.map(([Icon, name, description]) => (
        <article className="vr-experience-card" key={name}>
          <Icon size={24} aria-hidden="true" /><h3>{name}</h3><p>{description}</p>
        </article>
      ))}
    </div>
  </div>;
}

function ContactPanel() {
  const [feedback, setFeedback] = useState(null);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copyEmail(email) {
    let success = true;
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const field = document.createElement('textarea');
      const previous = document.activeElement;
      field.value = email;
      field.style.cssText = 'position:fixed;top:0;opacity:0';
      document.body.appendChild(field);
      field.select();
      try { success = document.execCommand('copy'); } catch { success = false; }
      field.remove();
      previous?.focus({ preventScroll: true });
    }
    clearTimeout(timer.current);
    setFeedback({ email, success });
    timer.current = setTimeout(() => setFeedback(null), success ? 2200 : 8000);
  }
  return <section className="vr-contact-panel">
    <div className="vr-intro">
      <p className="vr-caption">GET IN TOUCH</p>
      <h2>一起聊聊。</h2>
      <p>有想法、使用反馈，或是想聊聊项目，都可以在这里找到我。</p>
      <p className="vr-copy-note selectable" role="status">{feedback && (feedback.success ?
        '已复制 ' + feedback.email : '请手动复制 ' + feedback.email)}</p>
    </div>
    <div className="vr-contact-list">
      {CONTACTS.map(({ id, label, value, href, copy, Icon }) => {
        const copied = feedback?.success && feedback.email === value;
        const content = <>
          <span className="vr-contact-icon"><Icon size={20} /></span>
          <span className="vr-channel"><strong>{label}</strong><span>{value}</span></span>
          {copied ? <Check size={19} /> : copy ? <Copy size={18} /> : <ArrowUpRight size={20} />}
        </>;
        return copy ?
          <button key={id} className="vr-contact-row" type="button" aria-label={'复制邮箱 ' + value}
            onClick={() => copyEmail(value)} title="点击复制邮箱">{content}</button> :
          <a key={id} className="vr-contact-row" href={href} target="_blank" rel="noopener noreferrer">{content}</a>;
      })}
    </div>
  </section>;
}

export default function CoastDashboard({ stylePicker, restoreScroll, Hero = CoastHero, Scene, marginArt, prints, themeId = 'coast' }) {
  const rootRef = useRef(null);
  const workRef = useRef(null);
  const [activeTab, setActiveTab] = useState(getTabFromHash);
  const [theme, saveTheme] = usePreference('voyra-home-scene', 'day');
  const [view, saveView] = usePreference(themeId === 'coast' ? 'voyra-home-view' : 'voyra-home-view-' + themeId, 'gallery');
  const night = theme === 'night';
  const gallery = view !== 'demo';
  useCardEffects(rootRef, activeTab + view);
  useNativeSmoothScroll(rootRef);
  useScrollMemory(rootRef, activeTab, themeId === 'coast' ? view : themeId + ':' + view, restoreScroll);

  useEffect(() => {
    const sync = () => setActiveTab(getTabFromHash());
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  const scrollToWork = useCallback((focusTab = false) => {
    // Wait until the chosen panel has its final height before scrolling to it.
    requestAnimationFrame(() => {
      workRef.current?.scrollIntoView({ block: 'start' });
      if (focusTab) workRef.current?.querySelector('[aria-selected="true"]')?.focus({ preventScroll: true });
    });
  }, []);

  function showTab(id, jump = false) {
    setActiveTab(id);
    const url = new URL(window.location.href);
    url.hash = '/?tab=' + id;
    window.history.replaceState(window.history.state, '', url);
    if (jump || workRef.current.getBoundingClientRect().top < -1) scrollToWork(jump);
  }
  const backToTop = () => {
    rootRef.current.parentElement.scrollTo({ top: 0 });
    rootRef.current.querySelector('.vr-brand').focus({ preventScroll: true });
  };

  return <div className={themeId === 'coast' ? 'vr-home' : 'vr-home vr-' + themeId}
    data-edition={marginArt ? themeId : undefined} style={prints}
    data-scene={themeId === 'coast' ? (night ? 'night' : 'day') : undefined} ref={rootRef}>
    <main>
      <Hero themeId={themeId} stylePicker={stylePicker} night={night} onTheme={() => saveTheme(night ? 'day' : 'night')}
        onExplore={() => showTab('products', true)} github={CONTACTS.find(item => item.id === 'github').href}
        onHome={(event) => { event.preventDefault(); showTab('products'); backToTop(); }} />
      <section className="vr-tab-zone" data-active-work={activeTab} aria-label="内容分类" ref={workRef}>
        {marginArt}
        <HomeTabs themeId={themeId} activeTab={activeTab} gallery={gallery} onChange={showTab}
          onView={(mode) => {
            saveView(mode);
            if (workRef.current.getBoundingClientRect().top < -1) scrollToWork();
          }} />
        <div className="vr-panels vr-container">
          {TABS.map(([id]) => (
            <div className="vr-panel" id={'panel-' + id} role="tabpanel" aria-labelledby={'work-tab-' + id}
              hidden={activeTab !== id} key={id}>
              {id === activeTab && (id === 'me' ? <AboutPanel onContact={() => showTab('contact', true)} />
                : id === 'contact' ? <ContactPanel /> :
                  <div key={view} className={'vr-product-list ' + (gallery ? 'vr-gallery' : 'vr-demo')}>
                    {SHOWCASE_GROUPS[id].map(key => {
                      const card = CARD_BY_ID[key];
                      return <ProductCard coast key={key} card={card} gallery={gallery}
                        artwork={Scene ? <Scene themeId={themeId} card={card} demo={!gallery} /> : undefined} />;
                    })}
                  </div>)}
            </div>
          ))}
        </div>
      </section>
    </main>
    <footer className="vr-footer vr-container">
      <span><VoyraMark />© 2026 Voyra</span>
      <a href="https://www.oiloil.org" target="_blank" rel="noopener noreferrer">Based on oiloil.org</a>
      <button type="button" onClick={backToTop}>回到顶部 <ArrowUp size={16} /></button>
    </footer>
  </div>;
}
