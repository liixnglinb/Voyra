import React, { useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { chooseStyle, drawStyle, homeStyle, homeStyles, preloadStyle } from '../lib/home-style';
import HomeTreasure from '../components/HomeTreasure';
import ClassicDashboard from './Dashboard';
import CoastDashboard from './CoastDashboard';
import InkDashboard from './InkDashboard';
import '../styles/home-switch.css';

const pages = { classic: ClassicDashboard, coast: CoastDashboard, ink: InkDashboard };

function resetTransition() {
  const root = document.documentElement;
  delete root.dataset.styleTransition;
  delete root.dataset.drawing;
  root.style.removeProperty('--voyra-origin');
  root.style.removeProperty('--voyra-radius');
}

function reveal(next, controls, update) {
  if (!document.startViewTransition) {
    update();
    const frames = {
      classic: { opacity: .55, transform: 'scale(.975)' },
      coast: { opacity: .45, transform: 'translateY(3vh)' },
      ink: { opacity: .32, filter: 'blur(5px)' },
    };
    const layer = controls.current.closest('.vr-home');
    const animation = layer.animate?.([frames[next], { opacity: 1, transform: 'none', filter: 'none' }],
      { duration: 600, easing: 'ease-out' });
    return { skipTransition: () => animation?.finish(), finished: animation?.finished ?? Promise.resolve() };
  }
  const { left, top, width, height } = controls.current.getBoundingClientRect();
  const x = left + width / 2;
  const y = top + height / 2;
  const radius = Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)));
  document.documentElement.style.setProperty('--voyra-origin', x + 'px ' + y + 'px');
  document.documentElement.style.setProperty('--voyra-radius', radius + 'px');
  const transition = document.startViewTransition(update);
  // Skipping a snapshot rejects ready, but still commits its update.
  transition.ready.catch(() => {});
  return transition;
}

export default function Home() {
  const [style, setStyle] = useState(homeStyle);
  const controls = useRef(null);
  const switched = useRef(false);
  const active = useRef(null);
  const pending = useRef(0);

  useLayoutEffect(() => () => {
    pending.current = 0;
    active.current?.skipTransition();
    resetTransition();
  }, []);

  async function draw() {
    // Each tap gets a draw. Fast taps shorten the previous reveal, and the
    // next draw always excludes the style that actually made it to the screen.
    if (++pending.current > 1) {
      active.current?.skipTransition();
      return;
    }

    while (pending.current && controls.current) {
      const next = drawStyle(homeStyle);
      const update = () => {
        if (!controls.current) return;
        chooseStyle(next);
        switched.current = true;
        flushSync(() => setStyle(next));
      };
      preloadStyle(next);
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        update();
      } else {
        const root = document.documentElement;
        root.dataset.styleTransition = next;
        root.dataset.drawing = 'spin';
        // Wait for the dial's actual spin, even if the first frame is delayed
        // by image decoding. Bound the wait if rendering is throttled.
        const spin = controls.current.querySelector('.treasure-rim').getAnimations?.()
          .find(animation => animation.animationName === 'treasure-spin');
        const timeout = pending.current > 1 ? 90 : spin ? 650 : 260;
        await Promise.race([
          new Promise(resolve => setTimeout(resolve, timeout)),
          ...(spin ? [spin.finished.catch(() => {})] : []),
        ]);
        if (!controls.current) return;
        active.current = reveal(next, controls, () => {
          if (!controls.current) return;
          root.dataset.drawing = 'land';
          update();
        });
        if (pending.current > 1) active.current.skipTransition();
        await active.current.finished;
        if (!controls.current) return;
        active.current = null;
        resetTransition();
      }
      pending.current--;
    }
  }

  useLayoutEffect(() => {
    if (!switched.current) return;
    const group = controls.current;
    group.closest('.vr-fullscreen-scroll')?.scrollTo({ top: 0, behavior: 'instant' });
    group.querySelector('button').focus({ preventScroll: true });
  }, [style]);

  const picker = (
    <div className="home-switch" ref={controls} data-first-draw={!switched.current || undefined}>
      <HomeTreasure styleId={style} onClick={draw} />
    </div>
  );
  const Page = pages[style];
  return <>
    <Page stylePicker={picker} restoreScroll={!switched.current} />
    <span className="home-switch-status" role="status">{homeStyles[style]}风格</span>
  </>;
}
