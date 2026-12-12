import React, { useLayoutEffect, useRef, useState } from 'react';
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

  function switchTo(next) {
    chooseStyle(next);
    if (next === style) return;
    switched.current = true;
    setStyle(next);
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
        <button key={id} type="button" aria-pressed={style === id} onClick={() => switchTo(id)}>
          <Icon size={16} strokeWidth={1.9} aria-hidden="true" />{name}
        </button>
      ))}
    </div>
  );
  const Page = style === 'classic' ? ClassicDashboard : CoastDashboard;
  return <Page stylePicker={picker} restoreScroll={!switched.current} />;
}
