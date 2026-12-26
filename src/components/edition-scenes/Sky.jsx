import React from 'react';
import CampusTower from '../CampusTower';

const ink = '#24466a', ocean = '#4d91cf', ice = '#c4edff', paper = '#fffdf1', sun = '#ffd46a', coral = '#fd805f';

function Palm({ x, y, size = 1 }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`}>
    <path d="M-1 0Q-19 30-13 89H-24Q-26 30-1-3Z" fill="#edb779" />
    <path d="M-13 24-6 27M-18 40-10 43M-20 58-13 61M-22 75-14 78" />
    <g className="es-sway">
      <path d="M0 0Q-27-22-45 9L-24 1-26 7ZM0 0Q-8-31-34-22L-22-15-25-11Z" fill="#68bd95" />
      <path d="M0 0Q20-36 42-9L24-8 27-3ZM0 0Q36-6 31 27L15 14 16 19ZM0 0Q-30 2-28 34L-14 18-13 24Z" fill="#339681" />
    </g>
    <circle cy="3" r="5" fill="#eb965a" />
  </g>;
}

function Plane() {
  return <g className="es-float">
    <path d="M-45-9 53-32-9 36-17 9Z" fill={paper} />
    <path d="M-17 9 53-32-8 17-9 36Z" fill="#72b5f2" />
    <path d="M-8 17 53-32 25 32Z" fill={ice} />
    <path d="M-34-6-21 2" stroke={coral} strokeWidth="4" />
  </g>;
}

function Relay() {
  return <>
    <g className="es-dash" strokeWidth="2.3" strokeDasharray="4 7">
      <path d="M19 133Q45 66 70 124T102 89Q107 40 171 46M103 101Q138 121 187 97M99 104Q100 166 175 150" />
    </g>
    {[[180,45,sun],[196,95,paper],[179,149,coral]].map(([x,y,color]) =>
      <g key={x} transform={`translate(${x} ${y}) rotate(-8)`}>
        <rect x="-19" y="-13" width="38" height="26" rx="3" fill={color} />
        <path d="M-18-11 0 2 18-11M-19 12-5-1M18 12 5-1" />
      </g>)}
    <g transform="translate(90 88) scale(1.2)"><Plane /></g>
    <path d="M31 84 50 80M22 94 40 90" stroke="white" strokeWidth="3" className="es-write" />
  </>;
}

function Diary() {
  return <>
    <g transform="rotate(-7 112 100)">
      <rect x="47" y="44" width="122" height="123" rx="8" fill={ocean} />
      <rect x="52" y="39" width="122" height="123" rx="7" fill={paper} />
      <path d="M52 66V47Q52 39 60 39H167Q174 39 174 47V66Z" fill={sun} />
      {[67,89,111,133,155].map(x => <rect key={x} x={x} y="31" width="5" height="18" rx="2.5" fill={paper} />)}
      <path d="M64 78H162V148H64ZM64 101H162M64 124H162M88 78V148M112 78V148M136 78V148" stroke="#77a2bb" strokeWidth="1.2" />
      <path d="M70 90H82M94 113H106M119 135H130" stroke={ocean} strokeWidth="8" />
      <circle cx="124" cy="89" r="8" stroke={coral} strokeWidth="3" className="es-pop" />
      <path d="M95 134 99 139 106 131" strokeWidth="3" />
    </g>
    <g className="es-sway">
      <path d="M133 149 176 55 189 61 146 154 132 166Z" fill={sun} />
      <path d="M176 55 183 41Q192 37 196 47L189 61Z" fill={coral} />
      <path d="M133 149 146 154 132 166ZM139 150 180 62" fill={paper} />
    </g>
  </>;
}

function SummerShop() {
  return <>
    <Palm x={185} y={70} size={.85} />
    <path d="M43 70H170V156H43Z" fill={sun} />
    <path d="M54 92H115V130H54ZM126 94H157V156H126Z" fill={ice} />
    <path d="M134 103H150V123H134ZM76 99 62 117M90 99 75 118M149 130V139" stroke={paper} strokeWidth="4" />
    <path d="M40 157H179V164H40Z" fill={paper} />
    <path d="M59 43H155L178 71H34Z" fill={paper} />
    {Array.from({length:6},(_,i) => <path key={i} fill={i%2 ? paper : coral}
      d={`M${59+16*i} 43h16L${58+24*i} 71v3a12 12 0 0 1-24 0v-3Z`} />)}
    <g className="es-float">
      <path d="M90 121H136L142 165H85Z" fill={coral} />
      <path d="M104 128V117A10 10 0 1 1 124 117V128" strokeWidth="3" />
      <path d="M106 144 114 151 127 137" stroke={paper} strokeWidth="4" />
    </g>
  </>;
}

function HeartLog() {
  return <>
    <path d="M64 118C13 118 24 184 82 157Q113 146 142 152" stroke={ink} strokeWidth="6" />
    <g transform="rotate(-6 112 103)">
      <rect x="53" y="42" width="121" height="118" rx="17" fill={ocean} />
      <rect x="58" y="38" width="121" height="116" rx="17" fill={paper} />
      <rect x="69" y="49" width="99" height="73" rx="11" fill={ice} />
      <text x="112" y="79" fill={ink} stroke="none" fontSize="18" fontWeight="700" textAnchor="middle">118/76</text>
      <path className="es-write" d="M78 102H94L103 87 111 114 121 92 128 102H157" stroke={coral} strokeWidth="3" />
      <circle cx="147" cy="137" r="9" fill={sun} />
      <path d="M78 137H95M102 137H114" strokeWidth="3" />
    </g>
    <g transform="translate(44 6) scale(.81)">
      <g className="es-pulse">
        <path d="M177 105C93 51 166 19 177 52 195 17 254 58 177 105Z" fill={coral} />
        <path d="M151 59Q152 50 161 50" stroke={paper} strokeWidth="4" />
      </g>
    </g>
  </>;
}

function BeachGym() {
  return <>
    <Palm x={62} y={67} />
    <path d="M21 161Q99 131 216 155L194 169H50Z" fill={sun} stroke="none" />
    <path d="M71 154H158L189 168H90Z" fill={coral} />
    <path d="M81 156 95 165M87 156 101 165" stroke={paper} />
    <path d="M168 152V98L174 88V78H190V88L196 98V152Z" fill={ice} />
    <path d="M168 110H196V133H168ZM173 77H191V86H173Z" fill={ocean} />
    <path d="M175 122H188" stroke={paper} strokeWidth="4" />
    <g transform="rotate(-17 111 99)">
      <g className="es-lift">
        <rect x="47" y="92" width="121" height="14" rx="4" fill={paper} />
        <path d="M95 96H118M95 102H118" strokeDasharray="1 4" />
        {[0,1].map(i => <g key={i} transform={i ? 'translate(216 0) scale(-1 1)' : undefined}>
          <rect x="54" y="78" width="15" height="42" rx="6" fill={ice} />
          <rect x="68" y="66" width="23" height="66" rx="8" fill={ocean} />
          <path d="M76 74V111" stroke={paper} strokeWidth="3" />
        </g>)}
      </g>
    </g>
  </>;
}

function Chart() {
  return <>
    <path d="M40 62 94 44 146 60 197 43 206 140 152 160 99 145 44 163Z" fill={paper} />
    <path d="M94 44 146 60 152 160 99 145Z" fill={ice} />
    <path d="M51 78 94 64 146 78 188 64M51 98 95 84 147 98 189 84M51 118 96 104 148 118 191 104M51 138 97 124 149 138 193 124" stroke={ocean} opacity=".5" strokeWidth="1" />
    <path className="es-write" d="M58 120Q87 60 108 94T143 100Q165 56 181 71" stroke={coral} strokeWidth="4" />
    {[[58,120],[108,94],[143,100],[181,71]].map(([x,y]) => <circle key={x} cx={x} cy={y} r="4.5" fill={sun} />)}
    <g className="es-float">
      <path fillRule="evenodd" d="M96 134 176 94 197 166ZM131 134 167 117 177 149Z" fill={sun} />
      <path d="M113 130 174 100" strokeDasharray="1 6" strokeWidth="4" />
    </g>
  </>;
}

function AirMail() {
  return <>
    <path d="M43 82 119 31 197 82V156H43Z" fill={ocean} />
    <g className="es-float">
      <path d="M67 43H175V141H67Z" fill={paper} />
      <text x="120" y="77" textAnchor="middle" fill={ink} fontFamily="serif" fontSize="24" fontWeight="700" stroke="none">文 → A</text>
      <path d="M81 88H159M81 95H137" stroke={ocean} className="es-write" />
    </g>
    <path d="M43 82 119 124 197 82V156H43Z" fill={ice} />
    <path d="M43 156 107 117Q120 110 134 117L197 156Z" fill={paper} />
    <path d="M51 151H189" stroke={coral} strokeDasharray="5 8" strokeWidth="4" />
    <g transform="translate(187 65) scale(.6)"><Plane /></g>
    <circle cx="120" cy="122" r="12" fill={coral} />
    <path d="M115 122 119 126 126 118" stroke={paper} strokeWidth="3" />
  </>;
}

function Campus() {
  return <>
    <path d="M36 94H199V153H36Z" fill={paper} />
    <path d="M33 88H202V97H33Z" fill={ocean} />
    <path d="M50 110H190M50 132H190" stroke={ocean} strokeDasharray="9 13" strokeWidth="11" />
    <path d="M68 154V66L103 38 138 66V154Z" fill={sun} />
    <path d="M62 68 103 34 144 68" strokeWidth="8" stroke={coral} />
    <path d="M89 154V119H117V154M30 154H209" fill={ocean} />
    <circle cx="103" cy="83" r="22" fill={paper} />
    <path d="M92 77 103 83 107 68" strokeWidth="3" />
    <path d="M103 66V100" stroke={coral} strokeDasharray="17 20" className="es-spin" />
    <g className="es-float">
      <path d="M171 133C164 117 141 96 141 79A30 30 0 0 1 201 79C201 98 181 115 171 133Z" fill={coral} />
      <circle cx="171" cy="79" r="21" fill={paper} />
      <path d="M159 79 168 87 183 70" stroke="#339681" strokeWidth="5" className="es-pop" />
    </g>
  </>;
}

function Academy() {
  return <>
    <g transform="translate(12 4) scale(.9)">
      <CampusTower ink={ink} wall={paper} shade={ice} blue={ocean} roof={coral} gold={sun} />
    </g>
    <g className="es-float"><g transform="translate(183 41) scale(.54)"><Plane /></g></g>
  </>;
}

const postcards = { api: Relay, timetable: Diary, 'voyraai-mall': SummerShop, health: HeartLog, opengym: BeachGym, huhst: Academy, mathmodel: Chart, editorial: AirMail, checkin: Campus };
const postmarks = {
  api: '200', timetable: 'MON', 'voyraai-mall': 'PAID', health: '♥ 72',
  opengym: '× 12', huhst: '8:20', mathmodel: 'f(x)', editorial: 'EN', checkin: 'GPS',
};

export default function Scene({ card, demo }) {
  const Postcard = postcards[card.id];
  return <svg className={demo ? 'ed-scene vc-scene' : 'ed-scene'} viewBox={demo ? '-40 0 320 200' : '0 0 240 200'}
    aria-hidden="true" stroke={ink} strokeWidth="2" fill="none" strokeLinejoin="round" strokeLinecap="round">
    <circle cx="165" cy="55" r="31" fill={sun} stroke="none" />
    <path d="M6 100Q7 81 28 80C23 65 46 51 60 67Q89 65 93 100ZM140 125Q135 109 158 104Q163 72 185 83C202 63 225 77 222 94Q236 94 238 125Z" fill="white" stroke="none" opacity=".86" />
    <path d="M8 134Q64 129 136 133T232 131L221 146Q191 145 152 149L169 155 54 154 17 150 56 145Z" fill={ice} stroke="none" />
    <path d="M25 139H72M169 140H222M139 148H184" stroke="white" />
    <path d="M32 46Q39 43 42 50 43 43 50 42M57 28Q62 26 65 31 68 25 72 26" className="es-sway" strokeWidth="1.5" />
    {demo && <>
      <Palm x={5} y={69} size={.94} />
      <path d="M-29 155Q-2 143 29 155M203 159Q231 149 274 159" fill={sun} stroke="none" />
      <path d="M212 115Q268 93 251 57T211 60Q200 74 236 74" strokeDasharray="2 5" className="es-dash" />
      <g transform="translate(246 68) scale(.62)"><Plane /></g>
      <g transform="translate(242 131) rotate(-10)">
        <g className="es-pop" stroke={ocean}>
          <circle r="20" fill={paper} /><circle r="16" strokeDasharray="1 3" />
          <text textAnchor="middle" y="4" fontSize="11" fontWeight="800" stroke="none" fill={ink}>{postmarks[card.id]}</text>
        </g>
      </g>
    </>}
    {Postcard && <Postcard />}
  </svg>;
}
