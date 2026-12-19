import React, { memo, useId } from 'react';
import EditionDetails from './EditionDetails';
import '../styles/edition-ornaments.css';

// The pitch radii, tooth counts and periods are all 2:1. Animate the two
// finished wheels, never the individual teeth or spokes.
function gearPath(teeth) {
  const points = [];
  const root = 50 - 126 / teeth;
  for (let i = 0; i < teeth; i++) {
    for (const [step, r] of [[0, root], [.22, root], [.3, 50], [.7, 50], [.78, root]]) {
      const a = ((i + step) / teeth) * Math.PI * 2;
      points.push((r * Math.cos(a)).toFixed(2) + ',' + (r * Math.sin(a)).toFixed(2));
    }
  }
  return 'M' + points.join('L') + 'Z';
}

const Wheel = memo(function Wheel({ small = false }) {
  const teeth = small ? 16 : 32;
  return <svg viewBox="-52 -52 104 104" className={small ? 'ed-pinion' : 'ed-wheel'} fill="none"
    stroke="currentColor" strokeWidth={small ? 1.3 : .7} strokeLinejoin="round">
    <path d={gearPath(teeth)} fill="#f9eed6" />
    <circle r="40" /><circle r="36" /><circle r="14" />
    <circle r="10" fill="#deba81" /><circle r="5" />
    {[0,60,120,180,240,300].map(angle =>
      <g key={angle} transform={'rotate(' + angle + ')'}>
        <path d="M-3-14 -2-36 M3-14 2-36" />
        <circle cy="-38" r="1.25" fill="currentColor" />
      </g>)}
    <circle r="32" strokeDasharray="1 3.19" />
  </svg>;
});

function Clockwork() {
  return <div className="ed-clock"><Wheel /><Wheel small /></div>;
}

function Butterfly() {
  const id = useId();
  return <svg className="ed-butterfly" viewBox="-50 -40 100 80" fill="none" strokeWidth=".65"
    strokeLinejoin="round" stroke="#f0efff">
    <defs>
      <linearGradient id={id} x1="5%" y1="100%" x2="90%" y2="0%">
        <stop stopColor="#b4ffff" /><stop offset=".37" stopColor="#8768cd" />
        <stop offset=".62" stopColor="#ffe8fd" /><stop offset="1" stopColor="#78cafa" />
      </linearGradient>
    </defs>
    {[-1,1].map(side => <g key={side} transform={'scale(' + side + ' 1)'}>
      <g className="ed-wing">
        <path fill={'url(#' + id + ')'} d="M0 5 12-19 45-34 37-6 24 3 31 16 19 28 6 18Z" />
        <path fill="#30407d99" d="M0 5 29-14 45-34 37-6 24 3Z" />
        <path fill="#fff6" d="M0 5 12-19 18-8 45-34Z" />
        <path fill="#f7ade966" d="M0 5 31 16 19 28 12 11Z" />
        <path d="M12-19 29-14 37-6 18-8 24 3 12 11 6 18 M0 5 18-8 29-14 24 3 19 28" />
      </g>
      <path d="M0 0Q2-15 11-16" />
    </g>)}
    <path d="M0-3V12" strokeWidth="2.3" strokeLinecap="round" />
  </svg>;
}

function Plane() {
  return <svg className="ed-plane" viewBox="0 0 78 45" stroke="#567fa4" strokeLinejoin="round">
    <path d="M2 10 76 2 26 42 23 24Z" fill="#fff" /><path d="M23 24 76 2 32 30 26 42Z" fill="#96c5e5" />
    <path d="M32 30 76 2 45 43Z" fill="#edf8ff" />
  </svg>;
}

function Leaves() {
  return <svg className="ed-leaves" viewBox="0 0 90 70" fill="currentColor">
    <path d="M-4 15Q28 28 78 42" stroke="currentColor" fill="none"/>
    <path d="M6 19Q16 18 22 66Q9 49 6 19M17 23Q29 22 44 55Q26 43 17 23M28 27Q46 23 71 5Q46 8 28 27M44 32Q65 26 89 20Q60 18 44 32M48 33Q62 30 82 63Q59 51 48 33" />
  </svg>;
}

const motifs = { brass: Clockwork, prism: Butterfly, sky: Plane, jade: Leaves };

// A single visible edition owns both the header and the margin ornaments.
export default memo(function EditionOrnaments({ themeId, margin = false }) {
  const Motif = motifs[themeId];
  return <div className={'ed-decor ' + (margin ? 'ed-margin' : 'ed-front')} aria-hidden="true">
    <div className="ed-motif">{Motif && <Motif />}</div>
    <div className="ed-motif">{Motif && <Motif />}</div>
    {!margin && <EditionDetails themeId={themeId} />}
    <i className="ed-detail" /><i className="ed-detail" />
  </div>;
});
