import React, { useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { chooseStyle, drawStyle, homeStyle, homeStyles, prepareStyle } from '../lib/home-style';
import HomeTreasure from '../components/HomeTreasure';
import CoastDashboard, { dashboardCSS } from './CoastDashboard';
import InkDashboard from './InkDashboard';
import EditionDashboard, { editionCSS } from './EditionDashboard';
import '../styles/home-switch.css';

// Classic has a separate layout and several large embedded stylesheets. Keep
// them out of the other 11 entry paths. During a draw the old page stays
// mounted until both the renderer and the dial are ready for the snapshot.
const pages = { coast: CoastDashboard, ink: InkDashboard };
async function loadClassic() {
  const module = await import('./Dashboard');
  pages.classic = module.default;
  return module;
}
const InitialClassic = React.lazy(loadClassic);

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
      ink: { opacity: .32, transform: 'scale(1.04)' },
      bricks: { transform: 'translateY(8vh)', opacity: .42 },
      neon: { clipPath: 'inset(47% 0)', transform: 'translateX(-2vw)' },
      clay: { transform: 'scale(1.05,.82)', opacity: .6 },
      prism: { transform: 'scale(.86) rotate(-5deg)', opacity: .25 },
      studio: { transform: 'translateX(-8vw) skew(-4deg)', opacity: .45 },
      sky: { transform: 'translateY(6vh)', opacity: .15 },
      holo: { clipPath: 'inset(0 0 98%)', opacity: .5 },
      jade: { clipPath: 'inset(0 49%)' },
      brass: { transform: 'scale(.95) rotate(5deg)', opacity: .4 },
    };
    const layer = controls.current.closest('.vr-home');
    layer.style.transformOrigin = '50% 32svh';
    const animation = layer.animate?.([frames[next], { opacity: 1, transform: 'none', clipPath: 'inset(0)' }],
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
      const classic = next === 'classic' && !pages.classic ? loadClassic().catch(() => null) : null;
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        if (classic && !await classic) {
          pending.current = 0;
          return;
        }
        update();
      } else {
        const ready = prepareStyle(next);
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
        // Avoid taking a snapshot of an empty hero. Keep the wait bounded
        // when mobile data is slow or a second tap is already queued.
        if (pending.current === 1) {
          await Promise.race([ready, new Promise(resolve => setTimeout(resolve, 620))]);
        }
        if (classic && !await classic) {
          pending.current = 0;
          resetTransition();
          return;
        }
        if (!controls.current) return;
        // Every queued draw still commits. Avoid taking two high-DPI screen
        // snapshots for a transition that would be skipped immediately.
        if (pending.current > 1) {
          update();
          resetTransition();
          pending.current--;
          continue;
        }
        active.current = reveal(next, controls, () => {
          if (!controls.current) return;
          root.dataset.drawing = 'land';
          update();
        });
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
  const Page = pages[style] || (style === 'classic' ? InitialClassic : EditionDashboard);
  return <>
    {style !== 'classic' && <style>{dashboardCSS}</style>}
    {Page === EditionDashboard && <style>{editionCSS}</style>}
    <Page key={style} styleId={style} stylePicker={picker} restoreScroll={!switched.current} />
    <span className="home-switch-status" role="status">{homeStyles[style]}风格</span>
  </>;
}
