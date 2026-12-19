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

const emblems = { classic: ClassicDial, coast: TideCompass, ink: InkPouch };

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
          {burst.map(([x,y], i) => <path key={x} d={sparkle}
            style={{ '--x': x + 'px', '--y': y + 'px', '--delay': (i % 3) * 36 + 'ms' }} />)}
        </g>
      </svg>
      <span aria-hidden="true">随机换个风格</span>
    </button>
  );
}
