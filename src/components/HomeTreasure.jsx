import React from 'react';
import '../styles/home-treasure.css';

const sparkle = 'M0-5Q.7-.7 4.5 0Q.7.7 0 5Q-.7.7-4.5 0Q-.7-.7 0-5Z';
const burst = [[-34,-17],[-42,8],[-19,31],[29,25],[42,0],[27,-24]];

function ClassicDial() {
  return <>
    <circle cx="32" cy="32" r="30" fill="#201f1b" />
    <g className="treasure-rim" fill="none" stroke="#f8d775">
      <circle cx="32" cy="32" r="27.5" strokeWidth=".9" opacity=".7" />
      <circle cx="32" cy="32" r="24" strokeWidth="2.7" strokeDasharray="1 5.28" />
      <path d="M28 6.2h8l-4 5.5Z" fill="#ffe699" stroke="none" />
    </g>
    <g className="treasure-emblem">
      <g transform="rotate(-17 32 32)">
        <rect x="19" y="20.5" width="26" height="26" rx="6" fill="#b68436" />
        <rect x="19" y="18" width="26" height="26" rx="6" fill="#ffdf85" />
        <path d="M20.5 30v-5a5.5 5.5 0 0 1 5.5-5.5h7" fill="none" stroke="#fff6ca" strokeWidth="1.7" strokeLinecap="round" />
        {[[25.5,24.5],[38.5,24.5],[32,31],[25.5,37.5],[38.5,37.5]].map(([x,y]) =>
          <circle key={x + '-' + y} cx={x} cy={y} r="2.25" fill="#23211b" />)}
      </g>
      <path d={sparkle} transform="translate(47 17)" fill="#fffae0" />
    </g>
  </>;
}

function TideCompass() {
  return <>
    <circle cx="32" cy="32" r="29" fill="#084789" stroke="#d4faff" strokeWidth="1.3" />
    <path d="M5 35Q12 29 28 35T59 32A27 27 0 0 1 5 35Z" fill="#158dcd" />
    <path d="M6 40Q16 34 29 40T58 36A26.5 26.5 0 0 1 6 40Z" fill="#36c6dc" />
    <path d="M9 44Q20 39 31 44T55 44" stroke="#cbf8ff" strokeLinecap="round" strokeWidth="1.4" fill="none" />
    <g className="treasure-rim" fill="none" stroke="#e1ffff">
      <circle cx="32" cy="32" r="25.6" strokeDasharray="1.1 5.6" strokeWidth="2.6" />
      <path d="M32 9v4M9 32h4M32 51v4M51 32h4" strokeWidth="2" strokeLinecap="round" />
      <circle cx="20" cy="16" r="1.5" fill="#e1ffff" />
    </g>
    <g className="treasure-emblem">
      <g transform="rotate(36 32 32)">
        <path d="M32 10 39 32 32 54 25 32Z" fill="#f7ffff" stroke="#003d76" strokeLinejoin="round" strokeWidth="1.7" />
        <path d="M32 10 39 32H25Z" fill="#ff7853" />
        <path d="M32 10 39 32H32Z" fill="#ffb281" />
        <path d="M32 32H25L32 54Z" fill="#a0e2fd" />
      </g>
      <circle cx="32" cy="32" r="4" fill="#074785" stroke="white" strokeWidth="1.5" />
      <path d={sparkle} transform="translate(14 24) scale(.78)" fill="#fff" />
    </g>
  </>;
}

function InkPouch() {
  return <>
    <circle cx="32" cy="32" r="28" fill="#fff8e9" />
    <g className="treasure-rim" fill="#241e18">
      <path d="M52 10C43 2 25 1 14 11 1 21 1 42 15 53 23 61 35 63 46 57 61 50 62 32 58 22L57 25Q55 17 49 14C58 26 58 42 45 52Q30 62 16 49C3 37 10 15 25 10Q37 5 49 12L46 9Z" />
      <path d="M2 32Q4 6 30 2 6 9 2 32M22 60Q43 66 55 48 45 67 22 60M40 6Q56 12 60 28 58 12 40 6" />
      <circle cx="55.5" cy="10.5" r="1.7" /><circle cx="61" cy="16" r=".9" /><circle cx="9" cy="54" r="1.45" />
    </g>
    <g className="treasure-emblem">
      <path d="M26 24 21 16Q22 14 27 15 31 11 36 15Q40 13 43 16L38 24Z" fill="#b43621" />
      <path d="M25 16 30 22 27 16M35 22 38 16 36 16" fill="#752316" />
      <path d="M26 25Q32 27 38 25C41 29 49 34 48 42Q46 51 32 50 14 51 16 39 17 33 26 25Z" fill="#b13523" />
      <path d="M17 41Q18 45 23 46 42 49 45 35 54 51 32 50 18 51 17 41" fill="#8c271d" />
      <path d="M20 38Q22 32 26 30" fill="none" stroke="#ee8564" strokeWidth="2" strokeLinecap="round" />
      <path d={sparkle} transform="translate(32 37.5) scale(1.8)" fill="#fff1cb" />
      <path d="M25 23Q31 25 39 23 48 15 49 21 48 24 39 23Q48 25 49 31" fill="none" stroke="#493425" strokeWidth="2" strokeLinecap="round" />
      <circle cx="49" cy="32" r="2" fill="#b83c23" />
    </g>
  </>;
}

function BrickStack() {
  return <>
    <circle cx="32" cy="33" r="30" fill="#998e76" />
    <circle cx="32" cy="31" r="29.5" fill="#fffaf0" stroke="#d9cfbd" />
    <g className="treasure-rim">
      {Array.from({ length: 12 }, (_, i) => <g key={i} transform={`rotate(${i * 30} 32 32)`}>
        <circle cx="32" cy="8.5" r="2.6" fill="#cfc5ae" />
        <circle cx="32" cy="7" r="2.5" fill="#fffef8" stroke="#dfd6c5" strokeWidth=".7" />
      </g>)}
    </g>
    <g className="treasure-emblem" stroke="#2c2925" strokeWidth="1.7" strokeLinejoin="round">
      <path d="M15 26 32 17 49 26V39L32 49 15 39Z" fill="#ffd252" />
      <path d="M32 35 49 26V39L32 49Z" fill="#d79226" />
      <path d="M15 26 32 17 49 26 32 35Z" fill="#ffeb9d" />
      {[[32,20],[24,24],[40,24],[32,28]].map(([x,y]) =>
        <ellipse key={x + '-' + y} cx={x} cy={y} rx="3.5" ry="2.1" fill="#fff2b1" strokeWidth="1.3" />)}
    </g>
  </>;
}

function NeonBolt() {
  return <>
    <circle cx="32" cy="32" r="30" fill="#10112d" stroke="#235b7a" strokeWidth="2" />
    <g className="treasure-rim" fill="none" strokeLinecap="round">
      <circle cx="32" cy="32" r="27" stroke="#34f8ff" strokeWidth="2" strokeDasharray="38 12 7 28" />
      <circle cx="32" cy="32" r="27" stroke="#ff55b3" strokeWidth="2.4" strokeDasharray="17 68" strokeDashoffset="-61" />
      <circle cx="32" cy="32" r="23" stroke="#b59bff" strokeDasharray="1 11" />
    </g>
    <g className="treasure-emblem" strokeLinejoin="round">
      <path d="M38 15 18 35H30L25 51 46 28H34Z" fill="#ff469e" stroke="#ff469e" strokeWidth="3" />
      <path d="M38 13 17 32H29L24 49 45 26H33Z" fill="#41edff" stroke="#edffff" strokeWidth="1.7" />
    </g>
  </>;
}

function ClayStar() {
  return <>
    <circle cx="32" cy="33" r="29.7" fill="#ca9a60" />
    <circle cx="32" cy="31" r="29" fill="#fff5d8" stroke="#e7c48f" />
    <g className="treasure-rim" fill="none" strokeLinecap="round">
      <circle cx="32" cy="31" r="25" stroke="#e6c690" strokeWidth="3" />
      <path d="M8 26A24 24 0 0 1 35 7M45 11 48 13" stroke="white" strokeWidth="3.5" />
    </g>
    <g className="treasure-emblem">
      <path d="M26 19Q32 8 38 19L41 24 47 25Q58 28 48 38L45 41Q48 56 35 50L32 48Q15 57 19 41L14 34Q8 25 23 24Z" fill="#bb6932" />
      <path d="M26 17Q32 7 38 17L41 23Q59 24 47 36L44 39Q47 54 35 47L32 45Q16 54 20 39L15 33Q9 24 23 23Z" fill="#ffb762" />
      <path d="M26 24Q31 11 34 17M17 29 20 27" stroke="#fff0bb" strokeLinecap="round" strokeWidth="2.8" fill="none" />
      <path d="M26 31V33M38 31V33" stroke="#583727" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M30 36Q32 38 34 36" stroke="#7f411f" strokeWidth="1.7" fill="none" strokeLinecap="round" />
    </g>
  </>;
}

function PrismGem() {
  return <>
    <circle cx="32" cy="32" r="30" fill="#171831" stroke="#c2d6fc" strokeWidth="1.3" />
    <g className="treasure-rim">
      <circle cx="32" cy="32" r="26" fill="none" stroke="#aa89ed" strokeDasharray="32 4 1 4" />
      <path d={sparkle} fill="#fff7e5" transform="translate(12 17) scale(1.22)" />
      <path d={sparkle} fill="#befbff" transform="translate(50 49)" />
    </g>
    <g className="treasure-emblem">
      <path d="M19 20H45L52 30 32 50 12 30Z" fill="#aca2fa" />
      <path d="M19 20H45L40 30H24Z" fill="#fff1fb" />
      <path d="M12 30 19 20 24 30H40L45 20 52 30Z" fill="#85e3ff" />
      <path d="M12 30H24L32 50 40 30H52L32 50Z" fill="#6c5fbd" />
      <path d="M24 30H40L32 50Z" fill="#f2a5df" />
      <path d="M40 30 32 50V34L24 30Z" fill="#e8deff" />
      <path d="M19 20H45L52 30 32 50 12 30Z M12 30H52M19 20 24 30 32 20 40 30 45 20M24 30 32 50 40 30" stroke="white" fill="none" strokeLinejoin="round" />
    </g>
  </>;
}

function StudioAsterisk() {
  return <>
    <circle cx="32" cy="32" r="31" fill="#0032b8" />
    <g className="treasure-rim" fill="none">
      <circle cx="32" cy="32" r="28" stroke="#ff5900" strokeWidth="6" strokeDasharray="88 88" />
      <circle cx="32" cy="32" r="27" stroke="white" strokeWidth="2" strokeDasharray="1 4.3" />
    </g>
    <g className="treasure-emblem">
      <g transform="rotate(14 32 32)" strokeWidth="7">
        <path d="M32 12V52M12 32H52M18 18 46 46M18 46 46 18" stroke="#ff5e05" transform="translate(2 2)" />
        <path d="M32 12V52M12 32H52M18 18 46 46M18 46 46 18" stroke="#fffef2" />
      </g>
      <circle cx="32" cy="32" r="4" fill="#ff5e05" />
    </g>
  </>;
}

function SkyPlane() {
  return <>
    <circle cx="32" cy="32" r="30" fill="#6cbfee" stroke="#fff" strokeWidth="2" />
    <path d="M3 38Q6 33 10 35C12 26 27 28 25 40Q37 36 39 45Q50 37 57 46A29 29 0 0 1 3 38" fill="#d2f3ff" />
    <g className="treasure-rim">
      <circle cx="32" cy="32" r="27" stroke="#fff" strokeDasharray="3 5.5" fill="none" strokeWidth="1.4" />
      <circle cx="19" cy="16" r="5.5" fill="#ffda7c" stroke="#fff6d1" strokeWidth="1.6" />
    </g>
    <g className="treasure-emblem" stroke="#174872" strokeWidth="1.8" strokeLinejoin="round">
      <path d="M14 31 52 16 39 47 29 39 22 46 23 35Z" fill="#fff" />
      <path d="M22 46 23 35 52 16 28 38 29 39Z" fill="#588bc7" />
    </g>
  </>;
}

function HoloCube() {
  return <>
    <circle cx="32" cy="32" r="30" fill="#203549" stroke="#a3d5df" strokeWidth="1.5" />
    <g className="treasure-rim" stroke="#ffd9b7" fill="none">
      <circle cx="32" cy="32" r="26.5" strokeDasharray="25 17" strokeWidth="1.6" />
      <circle cx="32" cy="32" r="23" strokeDasharray="1 5" />
    </g>
    <g className="treasure-emblem" stroke="#ddffff" strokeWidth="1.6" strokeLinejoin="round">
      <path d="M32 12 49 22V42L32 52 15 42V22Z" fill="#5790b0" />
      <path d="M32 12 49 22 32 32 15 22Z" fill="#96e9e7" />
      <path d="M49 22V42L32 52V32Z" fill="#9a8ab4" />
      <path d="M32 12V32M15 42 32 32 49 42" fill="none" strokeDasharray="2 3" />
      <circle cx="32" cy="32" r="3" stroke="#ffe9c0" fill="#fff" />
    </g>
  </>;
}

function BambooSeal() {
  return <>
    <circle cx="32" cy="32" r="30" fill="#f6f3df" stroke="#a69d6c" strokeWidth="1.4" />
    <g className="treasure-rim">
      <circle cx="32" cy="32" r="27" stroke="#8eae8a" strokeWidth="2.5" strokeDasharray="98 8 60 4" fill="none" />
      <circle cx="32" cy="32" r="24" stroke="#dbbf78" strokeDasharray="60 22" fill="none" />
    </g>
    <g className="treasure-emblem">
      <path d="M14 49Q27 28 48 18M23 36 21 20M31 29Q41 28 51 35" stroke="#33573e" strokeWidth="1.8" fill="none" />
      <path d="M24 36Q25 20 16 17 15 30 24 36M31 29Q30 13 38 11 38 22 31 29M35 28Q44 34 42 48 32 39 35 28M27 33Q25 46 32 53 35 41 27 33" fill="#355b45" />
      <path d="M33 27Q45 19 51 14 40 12 33 27M37 29Q51 28 53 39Z" fill="#759671" />
      <rect x="13" y="37" width="8" height="10" rx="1.5" fill="#b44332" />
      <path d="M15 40H19M17 39V45M15 43H19" stroke="#faf1cd" strokeWidth="1.1" />
    </g>
  </>;
}

function Clockwork() {
  return <>
    <circle cx="32" cy="32" r="30" fill="#432817" stroke="#bc8b4e" strokeWidth="2" />
    <g className="treasure-rim" fill="none">
      <circle cx="32" cy="32" r="26.5" stroke="#f9d18e" strokeWidth="2" />
      <circle cx="32" cy="32" r="23.5" stroke="#bc8b4e" strokeWidth="2" strokeDasharray="1 3.1" />
    </g>
    <g className="treasure-emblem" fill="none">
      <circle cx="32" cy="32" r="18" stroke="#d7a25c" strokeWidth="6" strokeDasharray="5 4.42" />
      <circle cx="32" cy="32" r="14" stroke="#f0c174" strokeWidth="5" />
      <path d="M32 20V44M22 26 42 38M22 38 42 26" stroke="#cc9254" strokeWidth="3.5" />
      <circle cx="32" cy="32" r="6" fill="#fff4cc" stroke="#a25c21" strokeWidth="2" />
    </g>
  </>;
}

const emblems = {
  classic: ClassicDial, coast: TideCompass, ink: InkPouch,
  bricks: BrickStack, neon: NeonBolt, clay: ClayStar,
  prism: PrismGem, studio: StudioAsterisk, sky: SkyPlane,
  holo: HoloCube, jade: BambooSeal, brass: Clockwork,
};

const flecks = {
  bricks: 'M-3-3H3V3H-3Z',
  neon: 'M-1-6H1V6H-1Z',
  clay: 'M-3.5 0a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0Z',
  studio: 'M-4-3 4-3 0 5Z',
  sky: 'M-5 0 4-4 1 4Z',
  holo: 'M0-5 4 0 0 5-4 0Z',
  jade: 'M-2 6Q-5-3 4-6 4 1-2 6Z',
  brass: 'M-3-4H3V4H-3Z',
};

export default function HomeTreasure({ onClick, styleId }) {
  const Emblem = emblems[styleId] ?? ClassicDial;
  return (
    <button type="button" className="home-treasure" data-palette={styleId}
      aria-label="百宝囊，随机换个风格" onClick={onClick}>
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <Emblem />
        <g className="treasure-shuffle" stroke="currentColor" strokeWidth="3.6" fill="none"
          strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 23h3q5 0 8 5m6 8q3 5 8 5h3m-4-5 5 5-5 5M18 41h3c10 0 12-18 22-18h3m-4-5 5 5-5 5" />
        </g>
        <g transform="translate(32 32)" className="treasure-burst" fill="currentColor">
          {burst.map(([x,y], i) => <path key={x} d={flecks[styleId] ?? sparkle}
            style={{ '--x': x + 'px', '--y': y + 'px', '--delay': (i % 3) * 36 + 'ms' }} />)}
        </g>
      </svg>
      <span aria-hidden="true">随机换个风格</span>
    </button>
  );
}
