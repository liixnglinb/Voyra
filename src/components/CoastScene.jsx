import React from 'react';
import CampusTower from './CampusTower';

const salt = '#fffdf3';
const coral = '#ff684e';
const gold = '#ffc44c';
const deep = '#143866';
const blue = '#187dde';
const aqua = '#20bdb6';

function Beacon() {
  return <>
    <g className="sea-beam" fill="var(--beam)">
      <path d="M162 56 38 80 32 37ZM162 56 271 23 285 79Z" />
    </g>
    <path d="M82 157 116 132 141 135 188 123 226 144 245 157" fill={deep} />
    <path d="M131 147 144 68H178L191 147Z" fill={salt} stroke={deep} strokeWidth="2" />
    <path d="M138 105 142 84 181 84 185 105ZM132 141 135 121 187 121 190 141Z" fill={coral} />
    <path d="M172 68 176 147H191L178 68Z" fill={deep} opacity=".18" />
    <path d="M146 67V44H176V67Z" fill={gold} stroke={deep} strokeWidth="3" />
    <path d="M137 44 161 29 185 44ZM134 65H188V72H134ZM153 146V127Q161 119 169 127V146Z" fill={deep} />
    <circle cx="161" cy="56" r="8" fill={salt} className="sea-beat" />
    <path d="M144 83 65 132M176 83 254 129" stroke={deep} strokeWidth="2" strokeDasharray="3 6" />
    {[60,256].map(x => <g key={x} transform={`translate(${x} 134)`}>
      <g className="sea-bob"><path d="M-13 13H13L5-1H-5Z" fill={coral} />
        <path d="M0 0V-13" stroke={deep} strokeWidth="3" /><circle cy="-14" r="5" fill={gold} />
      </g>
    </g>)}
  </>;
}

function Sail() {
  return <g className="sea-bob">
    <path d="M159 33V142" stroke={deep} strokeWidth="4" />
    <path d="M161 31 201 38 161 47Z" fill={coral} />
    <path d="M150 44Q113 64 83 122H150Z" fill={blue} />
    <path d="M150 61Q121 80 106 105L150 88Z" fill="#73e9f5" />
    <path d="M167 51Q215 80 235 123H167Z" fill={salt} />
    <path d="M178 82H195M178 96H207M178 110H220" stroke={aqua} strokeWidth="5" strokeDasharray="6 4" />
    <path d="M78 133H250L224 158H102Z" fill={deep} />
    <path d="M78 133H250L241 141H86Z" fill={coral} />
    <g className="sea-badge"><circle cx="99" cy="87" r="22" fill={gold} stroke={salt} strokeWidth="3" />
      <path d="M89 86 97 94 110 80" stroke={deep} strokeWidth="4" /></g>
  </g>;
}

function Cargo() {
  return <>
    <path d="M185 121V40L212 121M145 43H224M153 39 185 26 211 40" stroke={deep} strokeWidth="5" />
    <path d="M144 43V74" stroke={deep} strokeWidth="2" />
    <g className="sea-lift"><path d="M144 59V80L124 90H164L144 80" stroke={deep} strokeWidth="2" />
      <rect x="121" y="90" width="46" height="29" rx="3" fill={coral} />
      <path d="M144 90V119M121 102H166" stroke={salt} strokeWidth="6" /></g>
    <g className="sea-bob">
      <path d="M82 125V78H123V125M93 78V66H105V78Z" fill={salt} />
      <path d="M80 78H127M89 90H118" stroke={deep} strokeWidth="6" strokeDasharray="12 4" />
      <path d="M122 125V119H169V125H172V95H219V125Z" fill={gold} />
      <path d="M181 102H212" stroke="#dc772b" strokeWidth="16" strokeDasharray="3 6" />
      <path d="M62 122H222L234 111H271L241 157H79Z" fill={deep} />
      <path d="M71 140H251L242 155H79Z" fill={coral} />
      <path d="M98 132H152" stroke={salt} strokeWidth="5" strokeDasharray="1 12" />
    </g>
  </>;
}

function Lifebuoy() {
  return <g className="sea-bob">
    <circle cx="160" cy="99" r="74" stroke={salt} strokeWidth="3" />
    <circle cx="160" cy="99" r="58" stroke={coral} strokeWidth="25" />
    <circle cx="160" cy="99" r="58" stroke={salt} strokeDasharray="32 59.1" strokeDashoffset="16" strokeLinecap="butt" strokeWidth="25" />
    <path d="M160 128C148 117 118 94 135 80Q147 70 160 84Q174 70 186 80C202 96 176 116 160 128Z" fill={coral} className="sea-beat" />
    <path d="M54 100H124L134 88 149 110 161 84 174 100H266" stroke={deep} strokeWidth="7" />
    <path d="M54 100H124L134 88 149 110 161 84 174 100H266" stroke={salt} strokeWidth="3" className="sea-trace" />
  </g>;
}

function Rowing() {
  return <>
    <g className="sea-bob">
      <path d="M41 120Q137 143 283 114L255 140Q188 164 80 150Z" fill={coral} />
      <path d="M54 130Q166 149 270 123" stroke={salt} strokeWidth="5" />
      <path d="M110 130Q132 116 169 119L191 96 212 128" stroke={deep} strokeWidth="15" />
      <path d="M118 119 136 79 152 86 149 125Z" fill={blue} stroke={deep} strokeWidth="2" />
      <path d="M142 91 161 105 185 88" stroke="#f5bc8d" strokeWidth="10" />
      <circle cx="150" cy="65" r="16" fill="#f5bc8d" />
      <path d="M135 73C119 58 143 31 161 54L178 57 153 64 142 64 141 74Z" fill={deep} />
      <path d="M121 92 134 79 148 87 138 112 115 106Z" fill={gold} />
      <g className="sea-oar"><path d="M219 50 118 158" stroke={deep} strokeWidth="5" />
        <path d="M148 129 141 143 115 171 99 157 128 132Z" fill={gold} stroke={deep} strokeWidth="2" /></g>
    </g>
    <path d="M53 88H98M71 103H101" stroke={salt} strokeWidth="4" className="sea-trace" />
  </>;
}

function Chart() {
  return <>
    <path d="M72 132 80 48 134 32 177 52 231 42 243 139 191 150 140 130 88 151Z" fill="#ffe3ab" stroke={deep} strokeWidth="2" />
    <path d="M134 32 140 130 191 150 177 52Z" fill="#f1c486" />
    <path d="M83 58Q131 65 134 95T183 128L192 145 141 126 93 143Z" fill={aqua} />
    <path d="M96 116 137 66 178 108 211 69 96 116" stroke={deep} strokeWidth="2" strokeDasharray="4 4" />
    {[[96,116],[137,66],[178,108],[211,69]].map(([x,y]) => <circle key={x} cx={x} cy={y} r="6" fill={coral} stroke={salt} strokeWidth="2" />)}
    <circle cx="235" cy="108" r="33" stroke={gold} strokeWidth="6" fill={deep} />
    <circle cx="235" cy="108" r="25" stroke={salt} strokeDasharray="1 8.82" strokeWidth="3" />
    <g className="sea-dial">
      <path d="M235 84 243 108H227Z" fill={coral} />
      <path d="M227 108H243L235 132Z" fill={salt} />
    </g>
  </>;
}

function Letter() {
  return <g className="sea-bob">
    <g transform="rotate(-17 166 98)">
      <path d="M74 68H188Q206 68 212 91H239V118H212Q205 141 188 141H74Q56 105 74 68Z" fill="#75dce7" fillOpacity=".9" stroke={deep} strokeWidth="2" />
      <rect x="83" y="79" width="109" height="52" rx="9" fill={salt} />
      <path d="M97 95H124M110 88V94M102 99Q106 111 123 119M117 96Q114 111 98 119M154 120 166 92 178 120M158 112H174" stroke={deep} strokeWidth="3" />
      <path d="M130 105H148L141 98M148 105 141 112" stroke={coral} strokeWidth="3" className="sea-trace" />
      <path d="M233 95H254V115H233Z" fill="#ad6d46" stroke={deep} strokeWidth="2" />
      <rect x="224" y="85" width="14" height="40" rx="4" fill={aqua} stroke={deep} strokeWidth="2" />
      <path d="M81 73H168M85 136H123" stroke={salt} strokeWidth="3" />
    </g>
  </g>;
}

function Radar() {
  return <>
    <circle cx="159" cy="99" r="74" fill={deep} stroke={salt} strokeWidth="6" />
    {[19,39,59].map(r => <circle key={r} cx="159" cy="99" r={r} stroke={aqua} />)}
    <path d="M159 31V165M90 99H227" stroke={aqua} />
    <g className="sea-radar">
      <path d="M159 99 160 33A66 66 0 0 1 224 87Z" fill="#75f9cd" fillOpacity=".44" />
      <path d="M159 99 224 87" stroke="#a5ffcd" strokeWidth="3" />
    </g>
    <path d="M102 130Q125 84 159 99T197 73" stroke={salt} strokeWidth="2" strokeDasharray="3 6" />
    <g className="sea-bob">
      <path d="M197 89C186 76 168 55 183 42A21 21 0 0 1 211 42C225 56 211 74 197 89Z" fill={coral} />
      <path d="M187 56 194 63 206 50" stroke={salt} strokeWidth="4" />
    </g>
  </>;
}

function Academy() {
  return <g transform="translate(54 5) scale(.88)">
    <CampusTower ink={deep} roof={coral} blue={blue} wall={salt} shade={aqua} gold={gold} />
  </g>;
}

const scenes = { api: Beacon, timetable: Sail, 'voyraai-mall': Cargo, health: Lifebuoy,
  opengym: Rowing, huhst: Academy, mathmodel: Chart, editorial: Letter, checkin: Radar };

export default function CoastScene({ card }) {
  const Motif = scenes[card.id];
  return <svg className="vc-scene coast-vignette" viewBox="0 0 320 200" aria-hidden="true"
    fill="none" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
    <circle cx="160" cy="99" r="92" fill="var(--sky)" />
    <circle cx="90" cy="55" r="22" fill="var(--sun)" />
    <path d="M117 75H37Q35 63 49 64C53 44 73 44 81 60Q91 54 97 66Q112 63 117 75ZM275 87H222Q228 79 235 79C237 65 257 65 259 77Q272 75 275 87Z" fill="var(--cloud)" />
    <path d="M54 156Q91 121 152 136T268 148Q176 181 54 156" fill="var(--sea)" />
    <Motif />
    <g className="sea-surf">
      <path d="M31 153Q68 141 102 150T177 151T248 147L294 152Q231 172 154 174T31 153Z" fill="var(--surf)" />
      <path d="M44 153Q79 144 108 153T163 154M205 151Q226 144 249 150M125 165H155M181 161H203" stroke={salt} strokeWidth="3" />
    </g>
    <path d="M72 170H92M162 179H208M215 172H232" stroke="var(--sea)" strokeWidth="4" />
  </svg>;
}
