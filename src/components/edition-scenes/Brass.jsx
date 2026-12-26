import React, { useId } from 'react';
import CampusTower from '../CampusTower';

const ink = '#492917', copper = '#aa5c30', dark = '#493022', ivory = '#fff1c8', gold = '#f7bb67';

function Cog({ x, y, r, reverse }) {
  return <g transform={`translate(${x} ${y}) scale(${r / 25})`}>
    <g className={reverse ? 'es-reverse' : 'es-spin'}>
      <circle r="21" fill="none" stroke={ink} strokeWidth="8" strokeDasharray="6 5" />
      <circle r="20.5" fill="none" stroke={gold} strokeWidth="6" strokeDasharray="4.8 5.93" />
      <circle r="19" fill={copper} /><circle r="14" fill={dark} stroke={gold} />
      <path d="M0-14V14M-12-7 12 7M-12 7 12-7" stroke={gold} strokeWidth="3" />
      <circle r="5" fill={gold} /><circle r="2" fill={ink} stroke="none" />
    </g>
  </g>;
}

function Gauge({ x, y, r, clock }) {
  return <g transform={`translate(${x} ${y}) scale(${r / 30})`}>
    <circle cy="2" r="30" fill={dark} />
    <circle r="30" /><circle r="26" fill={ivory} />
    <circle r="22" strokeDasharray="1 2.84" strokeWidth="2.5" fill="none" />
    {clock ? <>
      <path d="M0-21V-18M21 0H18M0 21V18M-21 0H-18M-11-8 0 0 8-13" strokeWidth="2.4" fill="none" />
      <path className="es-spin" d="M0-19V19" stroke="#b23f22" strokeDasharray="23 20" />
    </> : <>
      <path d="M-17 9A19 19 0 0 1 9-17" fill="none" stroke="#568275" strokeWidth="3.8" />
      <path d="M13-14Q22-6 18 6" stroke="#cb5533" strokeWidth="3.8" fill="none" />
      <path className="es-sway" d="M-2-1 14-13 2 1-4 5Z" fill="#b23f22" stroke="none" />
      <path d="M-5 12H5M-3 15H3" strokeWidth=".9" />
    </>}
    <circle r="3" fill={copper} />
  </g>;
}

function Pipe({ d }) {
  return <g fill="none">
    <path d={d} strokeWidth="9" />
    <path d={d} strokeWidth="6" stroke={copper} />
    <path className="es-dash" d={d} strokeWidth="2" stroke={ivory} strokeDasharray="4 13" />
  </g>;
}

function Relay() {
  return <>
    <Pipe d="M34 101H139Q154 101 154 86V59Q154 48 165 48H201M143 101H201M142 101Q154 101 154 115V143Q154 154 165 154H201" />
    {[48,101,154].map(y => <g key={y} transform={`translate(201 ${y})`}>
      <rect x="-17" y="-9" width="7" height="18" rx="2" />
      <circle r="13" /><circle r="9" fill="#884520" />
      <circle className="es-pulse" r="7" fill="#ffd350" stroke="none" />
      <path d="M-4 0 0-4 4 0 0 4Z" fill="#ffffce" stroke="none" />
    </g>)}
    <path d="M86 61H109V133H86ZM64 135H123V149H64Z" />
    <Gauge x={97} y={50} r={22} />
    <Cog x={97} y={101} r={36} /><Cog x={137} y={129} r={18} reverse />
    <g className="es-float">
      <path d="M40 96H76V109H69V104H63V111H54V104H40A15 15 0 1 1 40 96Z" />
      <circle cx="28" cy="100" r="7" fill={dark} />
    </g>
  </>;
}

function Planner() {
  return <>
    <rect x="31" y="44" width="138" height="118" rx="9" fill={dark} />
    <rect x="37" y="38" width="132" height="118" rx="6" />
    <rect x="44" y="46" width="118" height="104" rx="3" fill={ivory} />
    <path d="M44 72H162M44 98H162M44 123H162M68 72V150M92 72V150M116 72V150M140 72V150" fill="none" strokeWidth=".65" opacity=".55" />
    {[57,81,105,129,153].map(x => <rect key={x} x={x-4} y="30" width="8" height="23" rx="4" />)}
    <path d="M55 62H84M92 62H129" stroke={copper} strokeWidth="4" />
    <path d="M52 81H61M52 90H57M76 106H86M76 114H81M100 83H110M100 91H105" stroke="#568275" strokeWidth="4" />
    <path className="es-pop" d="M98 134 103 139 113 129" stroke="#bf4d24" strokeWidth="4" fill="none" />
    <Cog x={179} y={137} r={30} reverse />
    <Gauge x={168} y={91} r={40} clock />
  </>;
}

function Dispenser() {
  return <>
    <path d="M43 65Q43 26 87 26H148Q192 26 192 65V163H43Z" fill={copper} />
    <path d="M51 60Q53 35 86 35H148Q178 35 184 60Z" />
    <path d="M88 49H148M31 163H205V173H31Z" />
    <rect x="52" y="69" width="88" height="85" rx="4" fill={dark} />
    <rect x="148" y="69" width="35" height="85" rx="4" />
    <Cog x={79} y={95} r={21} /><Cog x={115} y={95} r={19} reverse />
    <path d="M60 121H132V134H60Z" fill={ink} stroke={gold} />
    <g className="es-float">
      <path d="M68 127H124V159L119 155 113 159 107 155 101 159 95 155 89 159 83 155 77 159 68 155Z" fill={ivory} />
      <path d="M78 136H114M78 141H102M78 147H108" />
    </g>
    <rect x="155" y="79" width="21" height="8" rx="3" fill={ink} />
    <circle className="es-blink" cx="165" cy="110" r="9" fill="#4a9683" />
    <path d="M157 130H174M157 136H174M157 142H174M192 118H207V87" fill="none" strokeWidth="5" />
    <circle cx="207" cy="84" r="9" fill="#bc4c2d" />
    <path d="M83 39 89 49 95 39M141 39 147 49 153 39" fill="none" />
  </>;
}

function Pulse() {
  return <>
    <Pipe d="M90 137V151Q90 170 116 170H162Q185 170 185 147V117" />
    <path d="M79 129H101V149H79ZM172 111H198V124H172Z" />
    <Gauge x={90} y={86} r={56} />
    <path className="es-pulse" d="M90 117C60 103 83 91 90 103 98 91 119 103 90 117Z" fill="#bc4927" stroke="none" />
    <path d="M175 113C166 97 150 86 164 65 178 44 204 55 209 74Q215 90 195 113Z" fill={dark} />
    <path d="M169 88Q163 64 185 63M179 55V46H191V55M175 46H195" fill="none" stroke={gold} strokeWidth="3" />
    <path d="M174 107H197V116H174Z" />
    <path d="M33 89H54L59 79 66 93 71 86H95L104 81 111 90 117 85H142" fill="none" stroke="#b33f2e" strokeWidth="2.4" className="es-write" />
  </>;
}

function Gym() {
  return <>
    <path d="M37 155V80H54V155M186 155V80H203V155" />
    <path d="M26 151H214V165H26Z" />
    <path d="M80 142H160V171H80Z" fill={dark} />
    {[99,120,141].map((x,i) => <circle key={x} cx={x} cy="156" r="6" className="es-blink" style={{ animationDelay: i * .5 + 's' }} fill="#ffcf53" stroke={copper} />)}
    <g className="es-lift">
      <rect x="20" y="85" width="200" height="14" rx="3" />
      <path d="M93 92H147" strokeWidth="7" stroke={dark} strokeDasharray="1 3" />
      {[0,1].map(i => <g key={i} transform={i ? 'translate(240 0) scale(-1 1)' : undefined}>
        <rect x="31" y="61" width="16" height="62" rx="5" fill={copper} />
        <rect x="47" y="47" width="25" height="90" rx="6" />
        <rect x="72" y="61" width="11" height="62" rx="4" fill={dark} />
        <path d="M54 54V128M39 69V115" stroke={ivory} strokeWidth="2.5" />
      </g>)}
    </g>
    <Cog x={46} y={146} r={20} /><Cog x={194} y={146} r={20} reverse />
  </>;
}

function Plotter() {
  return <>
    <g transform="rotate(-6 106 105)">
      <rect x="32" y="49" width="145" height="109" rx="2" fill={ivory} />
      <path d="M52 62V142H163M52 120H164M52 98H164M52 76H164M74 66V142M96 66V142M118 66V142M140 66V142" strokeWidth=".75" stroke={copper} fill="none" opacity=".55" />
      <path d="M54 127C87 127 77 71 108 92S135 115 160 73" stroke="#27685f" strokeWidth="2.7" fill="none" className="es-write" />
      <path d="M32 150H182V160H32ZM32 45H182V55H32Z" />
    </g>
    <Cog x={170} y={124} r={38} />
    <g className="es-sway">
      <path d="M151 47 115 153 126 141 156 70 198 145 209 153 162 47Z" />
      <path d="M124 98 192 98M155 25V40" strokeWidth="4" />
      <circle cx="156" cy="48" r="13" /><circle cx="156" cy="48" r="6" fill={dark} />
    </g>
  </>;
}

function Press() {
  return <>
    <path d="M37 76H202L213 149 205 163H36L27 149Z" fill={dark} />
    <rect x="22" y="70" width="196" height="17" rx="6" />
    <g className="es-float">
      <path d="M58 90V26H182V90Z" fill={ivory} />
      <text x="120" y="54" textAnchor="middle" fontSize="21" fontWeight="700" fontFamily="serif" stroke="none" fill={ink}>文 → A</text>
      <path d="M73 64H166M73 72H137" className="es-write" />
    </g>
    <rect x="41" y="83" width="157" height="14" rx="4" />
    <path d="M33 148 48 103H192L207 148Z" fill={copper} />
    {[113,126,139].map((y,i) => <path key={y} d={`M${53+i*7} ${y}h${142-i*14}`} stroke={ivory} strokeWidth="8" strokeDasharray="1 13" />)}
    <path d="M88 152H151" stroke={gold} strokeWidth="6" />
    <Cog x={40} y={85} r={17} /><Cog x={199} y={85} r={17} reverse />
  </>;
}

function PunchClock() {
  return <>
    <path d="M59 165V85A61 61 0 1 1 181 85V165Z" fill={copper} />
    <path d="M51 157H190V171H51ZM68 113H172V151H68Z" />
    <Gauge x={120} y={77} r={44} clock />
    <rect x="76" y="127" width="88" height="13" rx="4" fill={ink} />
    <g className="es-scan">
      <path d="M89 133H151V175H89Z" fill={ivory} />
      <path d="M99 141H140M99 150H118M99 156H116M99 162H108" />
      <path d="M124 156 131 162 144 147" stroke="#246857" strokeWidth="4" fill="none" className="es-pop" />
    </g>
    <Cog x={58} y={121} r={18} /><Cog x={181} y={121} r={18} reverse />
    <path d="M196 121H207V87" strokeWidth="5" fill="none" /><circle cx="207" cy="83" r="8" fill="#ab3927" />
  </>;
}

function Academy() {
  return <>
    <Cog x={68} y={74} r={23} reverse /><Cog x={175} y={76} r={19} />
    <g transform="translate(7 0) scale(.94)">
      <CampusTower ink={ink} wall={ivory} shade={copper} gold={gold} blue={dark}
        paper={ivory} roof={copper} />
    </g>
    <Gauge x={120} y={77} r={20} clock />
  </>;
}

const devices = { api: Relay, timetable: Planner, 'voyraai-mall': Dispenser, health: Pulse, opengym: Gym, huhst: Academy, mathmodel: Plotter, editorial: Press, checkin: PunchClock };
const readings = {
  api: ['POST', '200'], timetable: ['08:20', '10:00'], 'voyraai-mall': ['PAY', 'ISSUE'],
  health: ['118', '76'], opengym: ['SET 1', 'SET 2'], huhst: ['08:20', '14:30'], mathmodel: ['DATA', 'FIT'],
  editorial: ['ZH', 'EN'], checkin: ['GPS', 'OK'],
};

export default function Scene({ card, demo }) {
  const id = useId();
  const Device = devices[card.id];
  return <svg className={demo ? 'ed-scene vc-scene' : 'ed-scene'} viewBox={demo ? '-40 0 320 200' : '0 0 240 200'}
    aria-hidden="true" fill={`url(#${id})`} stroke={ink} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2=".23" y2="1">
        <stop stopColor="#a45423" /><stop offset=".25" stopColor="#ffdf8b" /><stop offset=".52" stopColor="#d58e46" />
        <stop offset=".75" stopColor="#f7bd6a" /><stop offset="1" stopColor="#9b5424" />
      </linearGradient>
    </defs>
    <ellipse cx="120" cy="174" rx="86" ry="5" stroke="none" fill="#6e361b" opacity=".13" />
    {demo && <>
      <Pipe d="M44 133H-6V82M196 133H246V82" />
      <Gauge x={-6} y={64} r={22} /><Gauge x={246} y={64} r={22} clock />
      <Cog x={-6} y={135} r={17} reverse /><Cog x={246} y={135} r={17} />
      {readings[card.id]?.map((value,i) => <g key={value} transform={`translate(${i ? 246 : -6} 102)`}>
        <rect x="-22" y="-9" width="44" height="18" rx="3" fill={dark} />
        <text y="4" textAnchor="middle" stroke="none" fontFamily="monospace" fontWeight="bold" fontSize="11" fill={ivory} className={i ? 'es-blink' : undefined}>{value}</text>
      </g>)}
    </>}
    {Device && <Device />}
  </svg>;
}
