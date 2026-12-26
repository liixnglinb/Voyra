import React from 'react';
import '../styles/campus-tower.css';

// The open book is also a tiny course planner. Each edition supplies its own paints.
export function Dial({ face, ink, accent }) {
  return <g stroke={ink} strokeWidth="2.2" strokeLinecap="round">
    <circle r="19" fill={face} />
    <path d="M0-15v2M15 0h-2M0 15v-2M-15 0h2" strokeWidth="1.6" />
    <path d="M0 0l-8-5" strokeWidth="3" />
    <g className="huhst-minute"><path d="M0 0v-12" strokeWidth="2.6" /></g>
    <circle r="2.8" fill={accent} stroke="none" />
  </g>;
}

export default function CampusTower({
  ink = '#234693', wall = '#fffdf1', roof = '#ff8259', shade = '#97bdfe',
  blue = '#426df0', gold = '#ffcf5d', paper = '#fff', line = 2, round = 3,
}) {
  return <g stroke={ink} strokeWidth={line} strokeLinecap="round" strokeLinejoin="round" fill="none">
    <path d="M120 50V16" strokeWidth="3" />
    <path className="huhst-flag" d="M120 17c12-8 21 7 35-1v18c-14 8-24-7-35 1Z" fill={roof} strokeWidth="1.2" />
    <rect x="40" y="96" width="160" height="54" rx={round} fill={wall} />
    <path d="M30 99l15-20h150l15 20Z" fill={roof} />
    <path d="M41 102h158" strokeWidth="5" opacity=".22" />
    {[49, 68, 159, 178].map(x => <g key={x} transform={'translate(' + x + ' 108)'}>
      <rect width="13" height="29" rx={round / 2} fill={shade} strokeWidth="1.4" />
      <path d="M1 11h11" strokeWidth="2" />
    </g>)}
    <path d="M89 145V65l31-23 31 23v80" fill={wall} />
    <path d="M151 69v75h-9V67l-22-22Z" fill={shade} stroke="none" opacity=".54" />
    <path d="M81 68l39-32 39 32h-12l-27-21-27 21Z" fill={roof} />
    <g transform="translate(120 82)"><Dial face={paper} ink={ink} accent={roof} /></g>
    <rect x="84" y="104" width="72" height="7" rx="2" fill={gold} />
    <path d="M108 151v-21a12 12 0 0 1 24 0v21Z" fill={blue} />
    <path d="M97 114v27M143 114v27" strokeWidth="4" stroke={shade} />
    <path d="M19 143Q67 127 120 150Q173 127 221 143l-5 30q-48-10-96 11-48-21-96-11Z" fill={blue} />
    <path d="M26 134Q76 121 120 148Q164 121 214 134l-6 31q-43-9-88 12-45-21-88-12Z" fill={paper} />
    <path d="M120 149v27" />
    <g transform="translate(44 140) skewY(6)" stroke="none">
      {[0,1,2].map(i => <rect key={i} x={i * 20} width="15" height="16" rx="3"
        className="huhst-slot" style={{ animationDelay: i * .48 + 's' }} fill={[shade, roof, blue][i]} />)}
    </g>
    <path d="M138 151q12-5 23-6m-23 13q9-4 17-5" stroke={blue} strokeWidth="3" />
    <g transform="translate(188 146)">
      <circle r="19" fill={gold} />
      <path className="huhst-check" d="m-9 0 6 6L9-7" strokeWidth="4.4" pathLength="1" />
    </g>
  </g>;
}
