import React, { useState } from 'react';
import { ChevronDown, Github } from 'lucide-react';
import CoastDashboard from './CoastDashboard';
import '../styles/ink.css';

const source = '/hero/voyra-ink.webp';
const sheet = [810, 230, 1100, 1040];
const lettering = [760, 222, 744, 900];

// Coordinates are in the supplied 2720 × 1530 artwork. Each layer crops only
// its own painted area. All controls, metadata and descriptions are live HTML.
function region([x, y, w, h], [left, top, width, height] = sheet) {
  const pct = n => (100 * n) + '%';
  return {
    left: pct((x - left) / width), top: pct((y - top) / height),
    width: pct(w / width), height: pct(h / height),
    backgroundSize: pct(2720 / w) + ' ' + pct(1530 / h),
    backgroundPosition: pct(x / (2720 - w)) + ' ' + pct(y / (1530 - h)),
  };
}

const words = [
  ['Voyra', [760, 222, 744, 302]],
  ['makes', [760, 459, 744, 211]],
  ['ideas', [760, 670, 744, 196]],
  ['useful.', [760, 866, 744, 256]],
];

function InkHero({ stylePicker, onExplore, github, onHome }) {
  const [painted, setPainted] = useState(false);
  return <section className="ink-hero" aria-label="Voyra" data-painted={painted}>
    <header className="vr-top">
      <a className="vr-brand" href="#/" onClick={onHome} aria-label="Voyra 主页">VOYRA<sup>®</sup></a>
      {stylePicker}
      <a className="vr-github" href={github} target="_blank" rel="noopener noreferrer" aria-label="GitHub（新标签页）">
        <Github size={19} strokeWidth={1.7} /><span>{github.replace('https://', '')}</span>
      </a>
    </header>
    <div className="ink-rail" aria-hidden="true"><i />○○</div>
    <div className="ink-scroll">
      <div className="ink-composition">
        <img src={source} alt="" className="ink-source" fetchpriority="high" onLoad={() => setPainted(true)} />
        <div aria-hidden="true" className="ink-paint ink-cloud ink-cloud-west" style={region([385, 382, 428, 188])} />
        <div aria-hidden="true" className="ink-paint ink-cloud ink-cloud-east" style={region([1855, 295, 504, 205])} />
        <div aria-hidden="true" className="ink-paint ink-hills ink-hills-west" style={region([80, 581, 720, 492])} />
        <div aria-hidden="true" className="ink-paint ink-hills ink-hills-east" style={region([1855, 520, 854, 516])} />
        <h1 lang="en" className="ink-words" style={region(lettering)} aria-label="Voyra makes ideas useful.">
          {words.map(([word, box]) => <span className="ink-paint" key={word} style={region(box, lettering)}>{word} </span>)}
        </h1>
        <div className="ink-paint ink-portrait" aria-hidden="true" style={region([1390, 242, 586, 1040])} />
        <div className="ink-paint ink-seal" aria-hidden="true" style={region([1844, 1073, 64, 68])} />
      </div>
      <div className="ink-colophon">
        <div><span>2026 EDITION</span><strong>帅帅你阿历</strong><small>PERSONAL TOOLS &nbsp;/&nbsp; AI &nbsp;/&nbsp; OPEN-SOURCE</small></div>
        <button type="button" className="ink-explore" onClick={onExplore}><ChevronDown size={17} />向下探索</button>
      </div>
    </div>
  </section>;
}

// One shared atlas for the eight projects. The ninth miniature is used in the biography.
const vignettes = ['api', 'timetable', 'voyraai-mall', 'health', 'opengym', 'mathmodel', 'editorial', 'checkin'];
function artwork(id) {
  const index = vignettes.indexOf(id);
  if (index < 0) return null;
  return <img className="ink-vignette" src="/hero/ink-vignettes.webp" alt="" loading="lazy" decoding="async"
    width="1254" height="1254" style={{ left: -(index % 3) * 100 + '%', top: -Math.floor(index / 3) * 100 + '%' }} />;
}

export default function InkDashboard(props) {
  return <CoastDashboard {...props} Hero={InkHero} themeId="ink" artwork={artwork} />;
}
