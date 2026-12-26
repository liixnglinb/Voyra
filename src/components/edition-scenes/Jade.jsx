import React, { useId } from 'react';
import CampusTower from '../CampusTower';

const ink = '#213b33', pine = '#457664', paper = '#fffae9', cinnabar = '#b44935', gold = '#bc8f45';

function Bamboo({ x, y, size = 1 }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`} fill={ink}>
    <path d="M-2 50 0 10-1 4 2-28 3 8 2 12 3 50ZM-3 9Q0 5 6 9L0 10Z" />
    <g className="es-sway">
      <path d="M0 11Q17-21 36-19 19-16 0 11M2 10Q-14 1-34 5-14-1 2 10M12-6Q12-24 21-31 21-16 12-6M16-7Q27-7 34 14 20 5 16-7M26-15Q42-13 48-3 31-7 26-15M-10 4Q-19-13-34-12-24 0-10 4M-19 3Q-29 6-36 25-20 15-19 3" />
      <path d="M-8 3Q-20 11-14 33-6 20-8 3M30-15Q44-25 55-21 43-14 30-15M8 2Q6 16 15 22 18 13 8 2" fill={pine} />
    </g>
  </g>;
}

function Pavilion({ x, y, scale = 1 }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M-26 0H26V29H-26Z" fill={paper} />
    <path d="M-26 0V29M-14 0V29M14 0V29M26 0V29M-32 29H32M-16 7H16M-31 1H31" fill="none" stroke={ink} strokeWidth="3" />
    <path d="M-42-9Q-22-4 0-24 22-4 42-9L31 0Q0-4-31 0ZM-3-21 0-31 3-21Z" fill={ink} />
    <path d="M-25-6Q0-10 0-20 0-10 25-6" fill="none" stroke={gold} />
    <g className="es-sway" fill={cinnabar}>
      <ellipse cx="-32" cy="9" rx="4" ry="6" /><path d="M-32 2V-1M-32 13V18" stroke={cinnabar} />
    </g>
  </g>;
}

function Ferry() {
  return <g className="es-float">
    <path d="M-18-3Q0 1 18-3L12 2H-13Z" fill={ink} />
    <path d="M-9-2 0-17V-2ZM2-14 10-2H2Z" fill={cinnabar} />
  </g>;
}

function Gateway() {
  return <>
    <path d="M56 138Q98 115 119 86Q146 103 181 106M119 86 160 50M119 86Q132 120 160 149" stroke={gold} strokeWidth="2.4" strokeDasharray="2 6" className="es-dash" />
    <Pavilion x={162} y={48} scale={.43} /><Pavilion x={190} y={94} scale={.47} /><Pavilion x={175} y={136} scale={.4} />
    <path d="M30 126Q83 157 128 112" stroke={pine} strokeWidth="1.2" />
    <Pavilion x={87} y={97} scale={1.13} />
    <path d="M70 129Q86 119 105 130L113 133H61Z" fill={ink} />
    <g transform="translate(74 151)"><Ferry /></g>
  </>;
}

function Calendar() {
  return <g transform="rotate(-4 122 103)">
    <path d="M52 55 73 43H176L193 55" stroke={gold} strokeWidth="1.5" />
    <path d="M60 54H187V153H60Z" fill={paper} stroke={pine} />
    <path d="M51 49H196V58H51ZM51 149H196V158H51Z" fill={ink} />
    <path d="M57 50V57M57 150V157M190 50V57M190 150V157" stroke={gold} strokeWidth="4" />
    <text x="122" y="78" textAnchor="middle" fill={ink} fontSize="13" letterSpacing="3">十月</text>
    <path d="M73 87H175M73 105H175M73 123H175M73 140H175M73 87V140M93 87V140M113 87V140M133 87V140M153 87V140M175 87V140" stroke={pine} opacity=".55" />
    <path d="M79 96H87M99 96H107M139 114H147M159 132H167" stroke={ink} strokeWidth="3.5" />
    <path className="es-pop" d="M130 110Q123 100 115 112C109 124 136 128 131 111" stroke={cinnabar} strokeWidth="2.3" />
    <Bamboo x={61} y={118} size={.88} />
  </g>;
}

function Market() {
  return <>
    <Pavilion x={119} y={81} scale={1.75} />
    <path d="M82 103H155V135H82Z" fill={pine} />
    <path d="M77 103H160V108H77ZM73 135H164V142H73Z" fill={ink} />
    <path d="M94 80H145V93H94Z" fill={cinnabar} />
    <path d="M100 86H113M125 86H138M119 83V90" stroke={paper} strokeWidth="2" />
    {[94,118,142].map((x,i) => <g transform={`translate(${x} 114)`} key={x}>
      <g className="es-float" style={{ animationDelay: -i * .4 + 's' }}>
        <rect width="15" height="18" x="-7" fill={i === 1 ? gold : paper} />
        <path d="M-6 5H6M0 1V16" stroke={cinnabar} strokeWidth="1.8" />
      </g>
    </g>)}
    <path d="M20 143Q121 137 215 145L174 146 74 144Z" fill={ink} />
    <Bamboo x={177} y={113} size={.81} />
  </>;
}

function Lotus() {
  return <>
    <path d="M35 144Q56 119 104 130L81 146 116 133C130 161 27 158 35 144M129 148Q160 129 197 142L166 147 194 151Q146 158 129 148" fill={pine} />
    <path d="M109 144Q108 114 118 98M157 143Q159 107 180 79" stroke={ink} strokeWidth="2" />
    <g className="es-pulse" stroke={cinnabar} strokeWidth="1.5" fill="#f2ba9e">
      <path d="M119 110Q87 86 123 43Q151 83 119 110M116 111Q76 101 73 59Q111 65 116 111M120 112Q132 70 165 58Q160 104 120 112" />
      <path d="M120 112Q94 90 110 58Q142 86 120 112M121 112Q119 81 145 67Q150 100 121 112" fill="#ffe1cd" />
      <path d="M118 114Q78 117 60 87Q100 84 118 114M123 114Q141 84 175 87Q161 114 123 114" fill={paper} />
    </g>
    <path d="M180 80Q173 66 188 58Q192 75 180 80" fill={cinnabar} />
    <path d="M44 121H80L91 111 97 127 107 97 115 129 124 121H196" stroke={cinnabar} strokeWidth="2.6" className="es-write" />
  </>;
}

function StoneWeights() {
  return <>
    <Bamboo x={68} y={97} size={1.1} />
    <path d="M50 148Q91 139 194 153L155 156 161 159H80Z" fill={ink} opacity=".28" />
    <g className="es-lift">
      <path d="M33 100Q134 95 205 99" stroke={ink} strokeWidth="8" />
      <path d="M67 98H172" stroke={gold} strokeWidth="2" />
      {[0,1].map(side => <g key={side} transform={side ? 'translate(240 0) scale(-1 1)' : undefined}>
        <path d="M51 68 79 65 87 79 86 123 80 137 53 134 43 115 43 84Z" fill={ink} />
        <path d="M54 72 76 69 65 81 61 117 69 134 53 130 48 90Z" fill={pine} />
        <path d="M51 92 55 76 73 70 60 80Z" fill={paper} opacity=".64" />
        <path d="M89 89V112M95 88V112M101 88V110" stroke={cinnabar} strokeWidth="3" />
      </g>)}
    </g>
    <path d="M107 153H111M120 153H124M133 153H137" stroke={cinnabar} strokeWidth="4" className="es-blink" />
  </>;
}

function Survey() {
  return <>
    <path d="M37 134 93 54 144 103 169 65 206 135Z" fill={pine} opacity=".7" />
    <path d="M43 126 94 54 80 112 104 84 143 103 168 67 160 99 198 127 169 122 112 135Z" fill={ink} opacity=".62" />
    <path d="M43 138 93 54 139 111 170 66 207 135 43 138 170 66M93 54 207 135M93 54V137M170 66V137" stroke={paper} strokeWidth="1.2" />
    <path d="M29 134C52 119 73 46 91 57S143 134 165 75Q180 51 212 123" className="es-write" stroke={cinnabar} strokeWidth="2.4" />
    {[[93,54],[139,111],[170,66],[43,138],[207,135]].map(([x,y]) => <circle key={x} cx={x} cy={y} r="4" fill={cinnabar} stroke={paper} />)}
    <path d="M30 144H212M58 150H163" stroke={gold} />
    <g transform="translate(134 159)"><Ferry /></g>
  </>;
}

function Manuscript() {
  return <>
    <path d="M37 62Q79 50 119 73 160 48 201 62L207 148Q152 137 119 158 88 139 31 148Z" fill={pine} stroke={ink} />
    <path d="M41 52Q81 44 119 66 159 46 197 52L201 140Q160 132 119 151 72 133 37 140Z" stroke={ink} fill={paper} />
    <path d="M119 66V151M51 122 92 126M136 125 187 120" opacity=".45" stroke={ink} />
    <g fontSize="34" fill={ink} textAnchor="middle"><text x="80" y="104">文</text><text x="156" y="104" className="es-pop">A</text></g>
    <path d="M54 113Q76 111 97 117M137 114 171 111" stroke={cinnabar} strokeWidth="2" className="es-write" />
    <g className="es-sway">
      <path d="M167 119 204 42" stroke={ink} strokeWidth="6" /><path d="M166 120 171 108" stroke={gold} strokeWidth="6" />
      <path d="M164 117Q152 121 154 136Q170 129 169 119Z" fill={ink} />
    </g>
  </>;
}

function Waypoint() {
  return <>
    <path d="M48 134Q96 140 117 125T162 81" stroke={cinnabar} strokeWidth="2.2" strokeDasharray="3 6" className="es-dash" />
    <Pavilion x={71} y={111} scale={.79} />
    <Pavilion x={185} y={100} scale={.45} />
    <path d="M32 145Q87 121 119 153L106 151 116 158 63 152Z" fill={ink} />
    <g className="es-float">
      <path d="M145 121C130 96 99 74 119 48 139 23 183 38 180 66Q179 84 145 121Z" fill={cinnabar} />
      <circle cx="146" cy="65" r="23" fill={paper} />
      <path className="es-pop" d="M129 66 142 77 163 52 141 70Z" fill={pine} />
    </g>
    <g transform="translate(154 154)"><Ferry /></g>
  </>;
}

function Academy() {
  return <>
    <g transform="translate(33 16) scale(.72)">
      <CampusTower ink={ink} line={1.6} wall={paper} paper={paper} shade="#a4c3af"
        blue={pine} gold={gold} roof={cinnabar} />
    </g>
    <path d="M55 42q7 0 10 6 3-7 10-8m84 17q6-1 9 4 2-6 8-8" stroke={ink} strokeWidth="2.1" className="es-sway" />
  </>;
}

const paintings = { api: Gateway, timetable: Calendar, 'voyraai-mall': Market, health: Lotus, opengym: StoneWeights, huhst: Academy, mathmodel: Survey, editorial: Manuscript, checkin: Waypoint };
const inscriptions = {
  api: '一钥通达', timetable: '朝夕有序', 'voyraai-mall': '开市迎客', health: '朝暮观脉',
  opengym: '举石练力', huhst: '人文日课', mathmodel: '量山测水', editorial: '执笔传意', checkin: '到此一签',
};

export default function Scene({ card, demo }) {
  const id = useId();
  const Painting = paintings[card.id];
  return <svg className={demo ? 'ed-scene vc-scene' : 'ed-scene'} viewBox={demo ? '-40 0 320 200' : '0 0 240 200'}
    fill="none" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round" fontFamily="KaiTi, STKaiti, serif">
    <defs>
      <linearGradient x1=".5" x2=".5" y1="0" y2="1" id={id}>
        <stop stopColor={pine} stopOpacity=".48" /><stop offset="1" stopColor={pine} stopOpacity="0" />
      </linearGradient>
    </defs>
    <circle cx="120" cy="99" r="78" stroke={gold} opacity=".54" strokeDasharray="218 17 21 27" />
    <circle cx="79" cy="57" r="16" fill="#e5a26e" opacity=".74" />
    <path d="M2 128Q22 114 44 79L49 80 63 61Q71 72 75 79L82 77 98 104 127 87 134 92 173 53 180 58 187 54 217 106 238 113V159H2Z" fill={`url(#${id})`} />
    <path d="M5 143 41 107 53 110 65 96 95 136 165 126 194 91 198 97 201 89 215 106 239 139Z" fill={`url(#${id})`} opacity=".7" />
    <path d="M28 153H75M93 160H191M151 167H209M42 163H91M71 171H145" stroke={pine} opacity=".42" />
    {demo && <>
      <Bamboo x={-1} y={90} size={1.12} />
      <path d="M222 39H253M222 119H253" stroke={gold} />
      <text x="237" y="57" textAnchor="middle" fontFamily="KaiTi,STKaiti,serif" fill={ink} fontSize="15">
        {Array.from(inscriptions[card.id] || '').map((word,i) => <tspan key={i} x="237" dy={i ? 18 : 0}>{word}</tspan>)}
      </text>
      <path d="M-26 143Q-9 121 40 144M194 149Q225 123 270 142Z" fill={pine} opacity=".48" />
      <g transform="translate(244 156)"><Ferry /></g>
    </>}
    {Painting && <Painting />}
    <g transform="translate(206 134)" fill={cinnabar}>
      <rect width="13" height="19" rx="2" /><path d="M3 4H10M6 2V8M3 6H10M3 12H10M3 10V16H10V10" stroke={paper} fill="none" />
    </g>
  </svg>;
}
