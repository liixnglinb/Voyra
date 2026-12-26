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

function Swallows() {
  return <svg viewBox="0 0 150 74" width="150" height="74" className="ink-swallows" fill="#332c24" stroke="none">
    {[[27,43,.8],[69,26,1.16],[118,41,.58]].map(([x,y,scale],i) =>
      <g key={x} transform={`translate(${x} ${y}) scale(${scale})`}>
        <path d="M-21 7-4-2Q3-7 8-3L13-2 8 0Q1 6-6 2L-19 13-10 3Z" />
        <path className="ink-wing" style={{ animationDelay: -i * .46 + 's' }}
          d="M-5 1Q-8-8-22-18L-15-16-17-19Q-1-14 3-1L-1-1Q-8 11-18 15Z" />
        <path d="M2 1 8-1 5 2Z" fill="#ba3725" />
      </g>)}
  </svg>;
}

function Landscape() {
  return <div className="ed-decor ink-landscape" aria-hidden="true">
    <div className="ink-paint ink-cloud ink-cloud-west" style={region([385, 382, 428, 188])} />
    <div className="ink-paint ink-cloud ink-cloud-east" style={region([1855, 295, 504, 205])} />
    <div className="ink-paint ink-hills ink-hills-west" style={region([80, 581, 720, 492])} />
    <div className="ink-paint ink-hills ink-hills-east" style={region([1855, 520, 854, 516])} />
    <Swallows />
    <svg className="ink-breeze" viewBox="0 0 300 86" fill="none" stroke="#8c7857" strokeLinecap="round">
      <path d="M8 49C68 76 100 8 169 32S221 66 277 33M93 50Q138 30 179 52T277 49M14 61Q48 64 74 53" />
    </svg>
  </div>;
}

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
        <picture>
          <source media="(max-width: 640px)" srcSet="/hero/voyra-ink-mobile.webp" />
          <img src={source} alt="" className="ink-source" fetchpriority="high" onLoad={() => setPainted(true)} />
        </picture>
        <Landscape />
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
const scrolls = {
  api: ['请求', '路由', '响应', '连桥'], timetable: ['课程', '安排', '提醒', '朝夕'],
  'voyraai-mall': ['选购', '付款', '领取', '小铺'], health: ['测量', '记录', '趋势', '观脉'],
  opengym: ['计划', '训练', '休息', '强身'], mathmodel: ['审题', '建模', '成文', '筹算'],
  editorial: ['初译', '润色', '校核', '译笔'], checkin: ['监听', '签到', '完成', '留印'],
  huhst: ['作息', '课表', '待办', '日课'],
};

// Each mark is drawn directly in the coordinate system of its painted tile.
function Brushwork({ id }) {
  switch (id) {
    case 'api': return <>
      <g transform="translate(286 118) scale(.56)"><Swallows /></g>
      <path className="ink-path" d="M112 214Q255 112 380 211" strokeDasharray="5 16" />
    </>;
    case 'huhst': return <>
      <path className="ink-ring" d="M175 186a34 34 0 1 0 68 0 34 34 0 1 0-68 0" strokeWidth="3" />
      <path className="ink-flow" d="M129 329q67-8 172 0l-92 5Z" strokeWidth="2" />
    </>;
    case 'timetable': return <>
      <path className="ink-ring" d="M254 218C265 196 286 231 256 235Q234 229 259 209" />
      {[0,1,2].map(i => <path key={i} className="ink-petal" style={{ animationDelay: -i*1.45 + 's' }} stroke="none" fill="#bf493a"
        d="M70 202Q51 195 57 184Q70 180 70 202" />)}
    </>;
    case 'voyraai-mall': return [99,321].map((x,i) =>
      <g key={x} transform={`translate(${x} ${i ? 211 : 221})`}>
        <ellipse className="ink-lantern" rx="21" ry="27" stroke="none" fill="#ffd385" style={{ animationDelay: i + 's' }} />
        <path className="ink-tassel" d="M0 21V51M2 32 1 50" strokeWidth="3" />
      </g>);
    case 'health': return <>
      <path d="M261 235C180 182 248 167 261 199 280 164 334 180 261 235Z" fill="#c63a28" className="ink-beat" stroke="none" />
      <path d="M170 224H211L221 206 235 241 249 186 266 223H352" className="ink-flow" />
    </>;
    case 'opengym': return <path d="M83 142 69 99 91 138M115 120 119 73 127 116M299 130 325 90 307 136" stroke="none" fill="#af3825" className="ink-burst" />;
    case 'mathmodel': return <g transform="translate(182 111) rotate(-15)">
      <ellipse className="ink-bead" cx="0" cy="42" rx="15" ry="8" fill="#b4412c" />
    </g>;
    case 'editorial': return <path d="M191 283Q135 266 106 285L134 280Q108 289 107 304Q142 284 191 289Z" fill="#28231d" stroke="none" className="ink-brushstroke" />;
    case 'checkin': return <path d="M143 306 172 324 218 258" strokeWidth="15" className="ink-confirm" />;
  }
}

function InkScene({ card, demo }) {
  const index = Object.keys(scrolls).indexOf(card.id);
  if (index < 0) return null;
  const miniature = <>
    {card.id === 'huhst' ?
      <img className="ink-school" data-cover="/hero/objects/huhst-ink.svg" alt="" decoding="async" width="418" height="418" /> :
    <img className="ink-vignette" data-cover="/hero/ink-vignettes.webp" alt="" decoding="async"
      width="1254" height="1254" style={{ left: -(index % 3) * 100 + '%', top: -Math.floor(index / 3) * 100 + '%' }} />}
    <svg viewBox="0 0 418 418" className="ink-details" fill="none" stroke="#a63827" strokeLinecap="round" strokeWidth="5">
      <Brushwork id={card.id} />
    </svg>
  </>;
  if (!demo) return miniature;
  return <>
    <div className="ink-miniature">{miniature}</div>
    <svg className="vc-scene ink-process" viewBox="0 0 660 418" fill="none">
      <path d="M46 58Q50 242 45 365M614 52Q610 230 617 368" stroke="#927843" strokeWidth="1.6" />
      <path className="ink-flow" d="M94 365Q332 395 554 357L462 371 543 368Q309 406 94 365" fill="#483522" opacity=".55" />
      {scrolls[card.id].slice(0,3).map((word,i) => <g key={word} transform={`translate(87 ${88+i*89})`}>
        <circle cx="-40" r="8" fill="#b13722" className="ink-dot" style={{ animationDelay: i * 1.35 + 's' }} />
        <text fill="#342418" x="0" y="11" textAnchor="middle" fontSize="29">{word[0]}<tspan x="0" dy="32">{word[1]}</tspan></text>
      </g>)}
      <g transform="translate(563 266) rotate(-5)">
        <rect className="ink-dot" y="-35" x="-22" width="44" height="84" fill="#a43222" rx="5" />
        <text textAnchor="middle" fill="#fff7e6" fontSize="33">{scrolls[card.id][3][0]}<tspan x="0" dy="36">{scrolls[card.id][3][1]}</tspan></text>
      </g>
    </svg>
  </>;
}

export default function InkDashboard(props) {
  return <CoastDashboard {...props} Hero={InkHero} themeId="ink" Scene={InkScene} />;
}
