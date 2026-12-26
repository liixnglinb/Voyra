import React, { Suspense, useLayoutEffect, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { CalendarRange, ClipboardCheck, Code2, Dumbbell, GraduationCap, HeartPulse, Languages, ShoppingBag, Sigma } from 'lucide-react';
import { CARD_BY_ID } from '../data/showcase-cards';
import { CARD_ILLUSTRATIONS } from '../data/card-illustrations';
import { homeStyle } from '../lib/home-style';
import styles from '../styles/card-loading.css?inline';

const icons = {
  api: Code2, timetable: CalendarRange, 'voyraai-mall': ShoppingBag, health: HeartPulse,
  opengym: Dumbbell, huhst: GraduationCap, mathmodel: Sigma, editorial: Languages, checkin: ClipboardCheck,
};
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const entrance = 360;
const exit = 180;

function currentTheme() {
  if (homeStyle !== 'coast') return homeStyle;
  try { return localStorage.getItem('voyra-home-scene') === 'night' ? 'night' : 'day'; }
  catch { return 'day'; }
}

function CardLoading({ card, leaving = false }) {
  const Icon = icons[card.id] || Code2;
  const palette = CARD_ILLUSTRATIONS[card.id] || CARD_ILLUSTRATIONS.api;
  const theme = currentTheme();
  const showTide = theme === 'day' || theme === 'night';
  return (
    <div className={'voyra-loading' + (leaving ? ' is-leaving' : '')}
      data-loading-card={card.id} data-theme={theme} role="status"
      style={{ '--launch-color': palette.accent, '--launch-light': palette.light, '--launch-exit': exit + 'ms' }}>
      <style>{styles}</style>
      {showTide && <svg className="voyra-loading-tide" viewBox="0 0 1100 200" preserveAspectRatio="none" fill="none" aria-hidden="true">
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d="M-20 64C243 -58 350 158 614 68S950 31 1120 75"
            transform={'translate(0 ' + i * 11 + ')'} stroke="currentColor" vectorEffect="non-scaling-stroke" />
        ))}
      </svg>}
      <div className="voyra-loading-content">
        <div className="voyra-loading-mark" aria-hidden="true">
          <svg viewBox="0 0 110 110" fill="none">
            <circle cx="55" cy="55" r="50" stroke="currentColor" strokeOpacity=".13" strokeWidth="2" />
            <circle cx="55" cy="55" r="50" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeDasharray="86 228.16" strokeDashoffset="86" />
            <circle cx="105" cy="55" r="4" fill="currentColor" />
          </svg>
          <span><Icon size={32} strokeWidth={1.85} /></span>
        </div>
        <strong>{card.name}</strong>
        <span className="voyra-loading-hint">正在打开<span aria-hidden="true"><i /><i /><i /></span></span>
        {card.external && <a className="voyra-loading-retry" href={card.href} rel="noopener noreferrer"
          referrerPolicy="no-referrer">继续前往 ↗</a>}
      </div>
    </div>
  );
}

function Ready({ onReady }) {
  useLayoutEffect(() => { onReady(true); }, [onReady]);
  return null;
}

// Start loading the route immediately. Suspense commits Ready with the actual
// page, including on a cache hit, so there is only one indicator throughout.
export function CardRoute({ id, children }) {
  const start = useRef(performance.now());
  const [ready, setReady] = useState(false);
  const [phase, setPhase] = useState('opening');
  useLayoutEffect(() => {
    if (!ready) return;
    if (reduced()) return setPhase('done');
    const remaining = Math.max(0, entrance - (performance.now() - start.current));
    const fade = setTimeout(() => setPhase('leaving'), remaining);
    const cleanup = setTimeout(() => setPhase('done'), remaining + exit);
    return () => { clearTimeout(fade); clearTimeout(cleanup); };
  }, [ready]);

  return (
    <>
      <Suspense fallback={null}>{children}<Ready onReady={setReady} /></Suspense>
      {phase !== 'done' && createPortal(
        <CardLoading card={CARD_BY_ID[id]} leaving={phase === 'leaving'} />, document.body,
      )}
    </>
  );
}

// A full document navigation destroys the React tree. Give the short-lived
// screen its own root so pagehide (including BFCache) can remove it cleanly.
function launchDocument(target, card) {
  const doc = target.document;
  const host = doc.createElement('div');
  doc.body.append(host);
  const root = createRoot(host);
  flushSync(() => root.render(<CardLoading card={card} />));

  const go = target.setTimeout(() => {
    if (card.external) {
      host.querySelector('a').click();
    } else {
      target.location.assign(card.href);
    }
  }, entrance);
  // A cancelled same-tab navigation must never trap the visitor behind the screen.
  const timeout = card.external ? null : target.setTimeout(cleanup, 10000);
  function cleanup() {
    target.clearTimeout(go);
    target.clearTimeout(timeout);
    target.removeEventListener('pagehide', cleanup);
    target.removeEventListener('popstate', cleanup);
    target.removeEventListener('keydown', escape);
    root.unmount();
    host.remove();
  }
  function escape(event) {
    if (event.key !== 'Escape') return;
    cleanup();
    if (card.external) target.close();
  }
  target.addEventListener('pagehide', cleanup);
  target.addEventListener('popstate', cleanup);
  target.addEventListener('keydown', escape);
}

export function openCard(event, card) {
  if ((!card.external && !card.staticPage) || event.defaultPrevented || event.button !== 0 ||
    event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || reduced()) return;

  if (card.external) {
    // Open synchronously within the click gesture. Isolate the new tab before
    // handoff. Leave the original noreferrer anchor alone if a popup is denied.
    let tab;
    try {
      tab = window.open('', '_blank');
      if (!tab) return;
      tab.opener = null;
      const doc = tab.document;
      doc.documentElement.lang = 'zh-CN';
      doc.title = card.name + ' · Voyra';
      const viewport = doc.createElement('meta');
      viewport.name = 'viewport';
      viewport.content = 'width=device-width, initial-scale=1';
      doc.head.append(viewport);
      launchDocument(tab, card);
    } catch {
      tab?.close();
      return;
    }
  } else {
    if (!document.querySelector('[data-loading-card]')) launchDocument(window, card);
  }
  event.preventDefault();
}
