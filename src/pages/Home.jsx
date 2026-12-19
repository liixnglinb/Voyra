import React, { useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { PanelsTopLeft, Waves } from 'lucide-react';
import { chooseStyle, homeStyle } from '../lib/home-style';
import ClassicDashboard from './Dashboard';
import CoastDashboard from './CoastDashboard';
import '../styles/home-switch.css';

const styles = [
  ['classic', '经典', PanelsTopLeft],
  ['coast', '海岸', Waves],
];

export default function Home() {
  const [style, setStyle] = useState(homeStyle);
  const controls = useRef(null);
  const switched = useRef(false);

  const transition = useRef(null);
  const requested = useRef(homeStyle);
  useLayoutEffect(() => () => transition.current?.skipTransition(), []);

  function switchTo(next, button) {
    // A skipped transition still runs its update callback. Only the last
    // choice may commit, even when two clicks arrive before the first paint.
    if (transition.current && next === requested.current) return;
    requested.current = next;
    transition.current?.skipTransition();
    if (next === style) return chooseStyle(next);
    const update = () => {
      if (!controls.current || requested.current !== next) return;
      chooseStyle(next);
      switched.current = true;
      flushSync(() => setStyle(next));
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return update();

    // Capture the old page before swapping its styles. Only one dashboard is
    // mounted, so its SVG paint servers and scroll listeners stay unique.
    if (!document.startViewTransition) {
      update();
      controls.current?.closest('.vr-home')?.animate?.(
        [{ opacity: .6 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' },
      );
      return;
    }
    const { left, top, width, height } = button.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    const radius = Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)));
    const root = document.documentElement;
    root.style.setProperty('--voyra-origin', x + 'px ' + y + 'px');
    root.style.setProperty('--voyra-radius', radius + 'px');
    root.dataset.styleTransition = next;
    const current = document.startViewTransition(update);
    transition.current = current;
    // Rapid clicks or leaving the page can skip the snapshot before it is ready.
    current.ready.catch(() => {});
    current.finished.finally(() => {
      if (transition.current !== current) return;
      transition.current = null;
      delete root.dataset.styleTransition;
      root.style.removeProperty('--voyra-origin');
      root.style.removeProperty('--voyra-radius');
    });
  }

  useLayoutEffect(() => {
    if (!switched.current) return;
    const group = controls.current;
    group.closest('.vr-fullscreen-scroll')?.scrollTo({ top: 0, behavior: 'instant' });
    group.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
  }, [style]);

  const picker = (
    <div className="home-switch" role="group" aria-label="首页风格" ref={controls}>
      {styles.map(([id, name, Icon]) => (
        <button key={id} type="button" aria-pressed={style === id} onClick={event => switchTo(id, event.currentTarget)}>
          <Icon size={16} strokeWidth={1.9} aria-hidden="true" />{name}
        </button>
      ))}
    </div>
  );
  const Page = style === 'classic' ? ClassicDashboard : CoastDashboard;
  return <Page stylePicker={picker} restoreScroll={!switched.current} />;
}
