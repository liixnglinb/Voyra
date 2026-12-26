import React, { useId } from 'react';
import CampusTower from '../CampusTower';

const cyan = '#92f7ff';
const gold = '#ffdcaf';
const white = '#f5fcff';

function Cube({ x, y, scale, glass }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M0-43 41-22V23L0 45-41 23V-22Z" fill={glass} strokeWidth="2" />
    <path d="M-41-22 0 0 41-22 0-43Z" fill="#b5ffff" fillOpacity=".3" />
    <path d="M0 0V45L41 23V-22Z" fill="#4056b1" fillOpacity=".35" />
    <path d="M-41 23 0 0V-43M0 0 41 23" strokeDasharray="2 5" />
  </g>;
}

function Router({ glass }) {
  return <>
    <path d="M36 112 120 64 195 109M49 49 116 105 191 49" stroke={gold} strokeDasharray="6 5" className="es-dash" />
    <g className="es-float">
      <Cube x={120} y={78} scale={1.18} glass={glass} />
      <Cube x={120} y={78} scale={.52} glass={gold} />
    </g>
    {[[36,112],[49,49],[195,109],[191,49]].map(([x,y]) =>
      <Cube key={x} x={x} y={y} scale={.32} glass={glass} />)}
  </>;
}

function Week({ glass }) {
  return <g transform="matrix(1 -.15 0 1 0 21)">
    <rect x="40" y="34" width="140" height="97" rx="9" fill={glass} />
    <path d="M55 49H79M84 49H113M55 59H167M82 63V118M110 63V118M138 63V118" />
    <path d="M56 76H73M90 103H104M118 89H132M147 74H161" stroke={gold} strokeWidth="12" />
    <g className="es-float">
      <rect x="59" y="85" width="66" height="27" rx="5" fill="#21567b" />
      <path d="M69 95H110M69 102H92" strokeWidth="3" />
      <circle cx="175" cy="115" r="27" fill="#172f4f" stroke={white} strokeWidth="2" />
      <circle cx="175" cy="115" r="21" stroke={gold} strokeDasharray="2 9" strokeWidth="4" />
      <path d="M175 100V115L188 121" stroke={white} strokeWidth="3" className="es-sway" />
    </g>
  </g>;
}

function Pass({ glass }) {
  return <>
    <g transform="rotate(11 120 80)">
      <rect x="58" y="29" width="132" height="79" rx="11" fill={glass} />
      <path d="M59 48H189" strokeWidth="10" opacity=".5" />
    </g>
    <g transform="rotate(-11 120 93)">
      <g className="es-float">
        <rect x="46" y="50" width="143" height="86" rx="12" fill="#192d4a" />
        <rect x="46" y="50" width="143" height="86" rx="12" fill={glass} />
        <rect x="60" y="68" width="26" height="18" rx="4" fill={gold} />
        <path d="M67 68V86M79 68V86M60 77H86" stroke="#927553" />
        <path d="M60 103H134M60 117H108" strokeWidth="4" stroke={white} strokeDasharray="9 3" />
        <path d="M139 70 150 62H167L177 70 158 94ZM139 70H177M150 62 158 94 167 62" stroke={gold} strokeWidth="2" className="es-pulse" />
      </g>
    </g>
  </>;
}

function Gauge({ glass }) {
  return <>
    <circle cx="113" cy="84" r="57" fill={glass} />
    <circle cx="113" cy="84" r="50" strokeDasharray="1 5.3" strokeWidth="6" />
    <path d="M76 109A44 44 0 1 1 150 109" stroke={white} strokeWidth="3" />
    <path d="M113 40A44 44 0 0 1 157 84" stroke={gold} strokeWidth="6" />
    <g className="es-sway"><path d="M104 89 140 54 118 94Z" fill={gold} stroke={white} /></g>
    <circle cx="113" cy="84" r="7" fill={white} />
    <g className="es-float">
      <rect x="114" y="98" width="94" height="35" rx="8" fill="#233751" />
      <path d="M123 116H140L146 107 153 127 161 104 169 116H199" stroke={gold} strokeWidth="3" className="es-write" />
    </g>
  </>;
}

function Athlete({ glass }) {
  return <>
    <circle cx="120" cy="83" r="68" strokeDasharray="2 7" />
    <path d="M97 151 107 113 104 92 101 71H139L136 92 133 113 143 151M111 151 120 122 129 151" stroke={cyan} strokeWidth="6" opacity=".65" />
    <path d="M111 112 120 123 129 112 137 69 120 64 103 69Z" fill={glass} />
    <path d="M103 72 78 74V50M137 72 162 74V50" stroke={white} strokeWidth="6" />
    <circle cx="120" cy="50" r="11" fill={glass} stroke={white} strokeWidth="2" />
    <g className="es-lift">
      <path d="M43 34H197" stroke={gold} strokeWidth="5" />
      <path d="M58 22V46M70 16V52M170 16V52M182 22V46" stroke={gold} strokeWidth="8" />
      <path d="M78 66V34M162 66V34" stroke={white} strokeWidth="5" />
    </g>
    <path d="M81 80 94 68 120 99 146 68 159 80M95 110H145" strokeDasharray="3 4" className="es-pulse" />
  </>;
}

function Plot({ glass }) {
  return <>
    <path d="M44 122 124 149 202 107 122 83ZM44 122V39L122 13 202 36V107M122 13V83" strokeDasharray="3 5" />
    {[40,63,44,86].map((h,i) => <g key={i} transform={`translate(${64 + i * 35} ${120 + (i % 2) * 9})`}>
      <path d={`M-13 0V-${h}L0 -${h + 6} 13 -${h}V0L0 6Z`} fill={glass} />
      <path d={`M-13 -${h}L0 -${h - 6} 13 -${h} 0 -${h + 6}Z`} fill={cyan} />
      <path d={`M0 6V-${h - 6}`} />
    </g>)}
    <path d="M48 89 64 74 99 60 134 70 169 37 192 26" stroke={gold} strokeWidth="3" className="es-write" />
    <circle cx="192" cy="26" r="5" fill={gold} className="es-pop" />
  </>;
}

function Pages({ glass }) {
  return <>
    <g transform="rotate(-8 90 84)">
      <rect x="44" y="28" width="86" height="110" rx="8" fill={glass} />
      <path d="M58 90H103M58 101H92M58 112H109" strokeWidth="3" />
      <path d="M67 53H99M83 45V52M74 59Q82 73 96 77M90 53Q85 68 68 77" strokeWidth="3" stroke={white} />
    </g>
    <g transform="rotate(9 155 87)">
      <g className="es-float">
        <rect x="111" y="37" width="82" height="107" rx="8" fill="#223a55" />
        <rect x="111" y="37" width="82" height="107" rx="8" fill={glass} />
        <path d="M135 89 150 52 165 89M141 77H160" stroke={gold} strokeWidth="4" />
        <path d="M125 104H179M125 115H160M125 126H171" strokeWidth="3" className="es-write" />
      </g>
    </g>
    <path d="M87 88H130L121 79M130 88 121 97" stroke={gold} strokeWidth="3" />
  </>;
}

function Scanner({ glass }) {
  return <>
    <path d="M68 57V35H91M149 35H172V57M68 107V130H91M149 130H172V107" stroke={white} strokeWidth="3" />
    <circle cx="120" cy="68" r="21" fill={glass} strokeWidth="2" />
    <path d="M80 122Q87 87 120 92Q153 87 160 122Z" fill={glass} strokeWidth="2" />
    <path d="M52 82H188" stroke={cyan} strokeWidth="3" className="es-scan" />
    <g className="es-pop">
      <circle cx="169" cy="114" r="22" stroke={gold} fill="#1b3c54" strokeWidth="2" />
      <path d="M157 114 166 123 181 105" strokeWidth="4" stroke={gold} />
    </g>
  </>;
}

function Academy({ glass }) {
  return <g transform="translate(28 4) scale(.77)">
    <g className="es-float">
      <CampusTower ink={cyan} wall={glass} paper="#142e50" blue="#3556a4"
        shade={glass} roof={gold} gold="#4160a9" />
      <path d="M11 106h218" stroke={white} strokeWidth="2" className="es-scan" />
    </g>
  </g>;
}

const motifs = { api: Router, timetable: Week, 'voyraai-mall': Pass, health: Gauge,
  opengym: Athlete, huhst: Academy, mathmodel: Plot, editorial: Pages, checkin: Scanner };

export default function Scene({ card, demo }) {
  const id = useId();
  const Motif = motifs[card.id];
  const glass = 'url(#' + id + ')';
  return <svg className={demo ? 'ed-scene vc-scene' : 'ed-scene'} viewBox={demo ? '-40 0 320 200' : '0 0 240 200'}
    aria-hidden="true" stroke={cyan} strokeLinecap="round" strokeLinejoin="round" fill="none">
    <defs>
      <linearGradient id={id} x2=".93" y2=".73">
        <stop stopColor="#82feff" stopOpacity=".7" /><stop offset=".42" stopColor="#83b1e2" stopOpacity=".23" />
        <stop offset=".56" stopColor="#d9edff" stopOpacity=".38" /><stop offset="1" stopColor="#ffc7c6" stopOpacity=".49" />
      </linearGradient>
      <linearGradient id={id + 'light'} x2="0" y2="1">
        <stop stopColor={cyan} stopOpacity="0" /><stop offset="1" stopColor={cyan} stopOpacity=".26" />
      </linearGradient>
    </defs>
    <path d="M20 36 77 163H163L220 36Z" fill={'url(#' + id + 'light)'} stroke="none" />
    <ellipse cx="120" cy="162" rx="90" ry="20" opacity=".48" />
    <path d="M58 151H182L198 167V174H42V167Z" fill={glass} />
    <path d="M42 167H198M68 163H172" stroke={white} strokeWidth="1.5" />
    <ellipse cx="120" cy="156" rx="48" ry="5" strokeWidth="3" className="es-pulse" />
    {demo && <g>
      <path d="M43 64H20L-5 40H-29M181 97H214L244 68H269" stroke={gold} />
      <path d="M-28 49H1M-28 58H-7M238 85H268M253 94H268" strokeWidth="3" className="es-write" />
      <path d="M-14 73V136M255 109V141" strokeWidth="9" strokeLinecap="butt" strokeDasharray="2 6" className="es-dash" />
    </g>}
    <Motif glass={glass} />
  </svg>;
}
