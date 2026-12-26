import React from 'react';
import '../styles/card-scenes.css';
import CampusTower from './CampusTower';

/* Only one home view is mounted at a time. Prefix its SVG paint servers by scene so
   switching panels never resolves a gradient from a different illustration. */
function Tint({ id, stops, x1 = 0, x2 = 0, y2 = 1, ...props }) {
  return (
    <linearGradient id={id} x1={x1} x2={x2} y2={y2} {...props}>
      {stops.split(' ').map((color, i, all) => (
        <stop key={i} offset={i / (all.length - 1)} stopColor={color} />
      ))}
    </linearGradient>
  );
}

function Shadow({ x = 180, y = 205, width = 110 }) {
  return <ellipse cx={x} cy={y} rx={width} ry="15" fill="var(--vc-shadow)" />;
}

function Glint({ x, y, r = 10, color = 'white', delay = 0 }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + r / 10 + ')'}>
      <path className="vc-glint" style={{ animationDelay: delay + 's' }} fill={color}
        d="M0 -12Q1 -1 10 0Q1 1 0 12Q-1 1 -10 0Q-1 -1 0 -12" />
    </g>
  );
}

const wires = [
  'M-6 160 61 124Q68 120 76 124L180 175 284 124Q292 120 299 124L366 160',
  'M-8 119 55 85Q62 81 69 85L180 144 290 85Q297 81 304 85L370 119',
  'M14 239 100 195Q106 192 106 185V176Q106 170 112 167L180 132 249 168Q255 171 255 178V185Q255 192 262 195L346 239',
];

function Gateway() {
  return (
    <>
      <defs>
        <Tint id="vc-blue-edge" x2="1" y2="0" stops="#144adb #74b3ff #3a6ef4 #112fac #4761fa #191aa4 #517aff" />
        <Tint id="vc-blue-top" x2=".65" stops="#d6fcff #79bbff #4c81ff #394ef0 #6351ff" />
        <Tint id="vc-blue-inset" x2=".5" stops="#4ba6ff #366bfa #4335ef" />
        <Tint id="vc-blue-light" x2="1" y2="0" stops="#33cdff #efffff #43e8ff #fff" />
        <g id="vc-server">
          <path fill="url(#vc-blue-edge)" d="M-89 0V14Q-89 20 -81 24L-12 58Q0 64 12 58L81 24Q89 20 89 14V0Z" />
          <path fill="url(#vc-blue-top)" stroke="#c4eeff" strokeWidth="1.15"
            d="M-81 -9 -12 -43Q0 -49 12 -43L81 -9Q97 0 81 9L12 43Q0 49 -12 43L-81 9Q-97 0 -81 -9Z" />
          <path d="M-74 19  -31 40" stroke="url(#vc-blue-light)" strokeWidth="3.4" strokeLinecap="round" />
          {[30, 39, 48].map((x) => <ellipse key={x} fill="#aaffff" cx={x} cy={55 - x / 2} rx="1.8" ry="2.5" />)}
          <path d="M13 43 81 9" stroke="white" opacity=".56" strokeLinecap="round" />
        </g>
        <g id="vc-satellite">
          <path d="M-14 -7 0 -14 14 -7 14 7 0 14 -14 7Z" fill="#496af8" />
          <path d="M0 0 14 -7V7L0 14Z" fill="#263dbe" />
          <path d="M-14 -7 0 -14 14 -7 0 0Z" fill="#a4d7ff" stroke="white" strokeLinejoin="round" />
          <path d="M-7 -7 0 -10.5 7 -7 0 -3.5Z" fill="#f6ffff" />
        </g>
      </defs>
      <g fill="none" strokeLinecap="round">
        {wires.map((d, i) => (
          <g key={d}>
            <path d={d} stroke="#749af6" strokeWidth="1.5" opacity=".55" />
            <path d={d} stroke="white" strokeWidth="1.5" transform="translate(0 -1.6)" />
            <path className="vc-signal" style={{ animationDelay: -i * 1.07 + 's' }} d={d}
              stroke="#3058ff" pathLength="100" strokeDasharray="5 45" strokeWidth="3.2" />
          </g>
        ))}
      </g>
      <Shadow width={120} y={193} />
      {[[62, 80], [297, 80], [68, 118], [292, 118], [66, 205], [297, 206]].map(([x, y], i) => (
        <g key={i} transform={'translate(' + x + ' ' + y + ') scale(' + (i < 2 ? .98 : .68) + ')'}>
          <use href="#vc-satellite" className="vc-node" style={{ animationDelay: -i * .55 + 's' }} />
        </g>
      ))}
      <g transform="translate(180 131)">
        <use href="#vc-server" />
        <g className="vc-server-mid"><use href="#vc-server" y="-27" /></g>
        <g className="vc-server-lid">
          <g transform="translate(0 -54)">
            <use href="#vc-server" />
            <path d="M-69 -6 -10 -35Q0 -40 10 -35L69 -6Q81 0 69 6L10 35Q0 40 -10 35L-69 6Q-81 0 -69 -6Z"
              fill="url(#vc-blue-inset)" stroke="#a8dfff" strokeWidth="1.25" />
            <path d="M-20 -12 -42 0 -20 12M20 -12 42 0 20 12M10 -19 -10 19"
              stroke="#fff" strokeLinecap="round" strokeLinejoin="round" strokeWidth="7.2" fill="none" />
          </g>
        </g>
      </g>
      <Glint x={92} y={42} r={8} /><Glint x={263} y={59} r={12} delay={-1.5} />
    </>
  );
}

function Calendar() {
  return (
    <>
      <defs>
        <Tint id="vc-orange" x2=".2" stops="#ffbe51 #ff8938 #ff612c" />
        <Tint id="vc-peach" x2="1" y2="0" stops="#de7445 #fff0b8 #ffd68f #de6b32" />
        <Tint id="vc-paper" x2=".2" stops="#fff5e6 #fff #fffefd #fff5de" />
        <Tint id="vc-ring" x2="1" y2="0" stops="#864224 #ffce70 #fff7cf #ed9939 #ad4f21" />
        <Tint id="vc-clock" x2=".55" stops="#6ce8fa #21becf #009cae #12768b" />
      </defs>
      <Shadow y={204} />
      <g transform="rotate(-9 165 127)">
        <rect x="88" y="49" width="165" height="146" rx="20" fill="#d85121" />
        <rect x="83" y="46" width="165" height="146" rx="19" fill="url(#vc-peach)" />
        {[5, 2, 0].map(y => (
          <rect key={y} x="81" y={42 + y} width="164" height="144" rx="18" fill="url(#vc-paper)" stroke="#f9c893" />
        ))}
        <text x="163" y="165" fill="#522d25" textAnchor="middle" fontSize="84" fontWeight="800" letterSpacing="-5">14</text>
        <g className="vc-flip-day">
          <path d="M81 82H245V167Q245 186 226 186H100Q81 186 81 167Z" fill="url(#vc-paper)" stroke="#ffd09a" />
          <text x="163" y="165" fill="#522d25" textAnchor="middle" fontSize="84" fontWeight="800" letterSpacing="-5">13</text>
        </g>
        <path d="M81 84V60Q81 41 101 41H226Q245 41 245 60V84Z" fill="url(#vc-orange)" stroke="#ff9955" />
        <path d="M83 60Q83 43 101 43H226Q239 43 242 54" fill="none" stroke="#ffdc92" strokeWidth="2" />
        {[112, 163, 214].map(x => (
          <g key={x}>
            <circle cx={x} cy="61" r="8.4" fill="#b3491d" stroke="#ffc779" strokeWidth="2" />
            <rect x={x - 5.4} y="26" width="10.8" height="39" rx="5.4" fill="url(#vc-ring)" />
          </g>
        ))}
      </g>
      <g transform="translate(247 159) rotate(10)">
        <circle r="47" cx="3" cy="4" fill="#0e7786" />
        <circle r="47" fill="url(#vc-clock)" stroke="#aafffd" />
        <circle r="39" fill="#147585" />
        <circle r="37.5" cy="1.8" fill="#f3ffff" />
        {[0, 90, 180, 270].map(angle => (
          <path key={angle} transform={'rotate(' + angle + ')'} d="M0 -30v4" stroke="#32aebb" strokeWidth="3.5" strokeLinecap="round" />
        ))}
        <g strokeLinecap="round" stroke="#184158" strokeWidth="4.6">
          <path className="vc-hour" d="M0 0 -13 -9" />
          <path className="vc-minute" d="M0 0V-21" />
        </g>
        <circle r="4.2" fill="#ff8b2e" />
      </g>
      <Glint x={57} y={83} r={11} /><Glint x={281} y={60} r={12} color="#ffad31" delay={-1.2} />
    </>
  );
}

function Shop() {
  return (
    <>
      <defs>
        <Tint id="vc-violet" x2=".8" stops="#cdabff #aa82ff #8050ef #6533dd" />
        <Tint id="vc-violet-fold" x2="1" y2="0" stops="#633ad8 #7943ea #3c1aba" />
        <Tint id="vc-mint" x2=".35" stops="#caffff #65f6d6 #20bda6" />
        <Tint id="vc-gold" x2=".5" stops="#fff4b1 #ffd85c #ff902d" />
        <Tint id="vc-cord" x2="1" y2="0" stops="#4c1bae #dbc3ff #b07aff #5124c2" />
        <Tint id="vc-tag" x2=".5" stops="#ffffff #eee5ff" />
      </defs>
      <Shadow y={207} />
      <g transform="rotate(-6 180 120)">
        <path d="M112 77 134 63H255L243 92Z" fill="#5020b0" />
        <path d="M162 79V58C162 17 224 17 224 58V79" stroke="#8852ec" fill="none" strokeWidth="9" />
        <g className="vc-membership">
          <g transform="rotate(-18 156 84)">
            <rect x="105" y="35" width="109" height="72" rx="11" fill="#0f9497" />
            <rect x="105" y="32" width="109" height="72" rx="11" fill="url(#vc-mint)" stroke="#e0fffa" strokeWidth="1.5" />
            <rect x="118" y="46" width="19" height="15" rx="4" fill="url(#vc-gold)" stroke="#fffbca" />
            <path stroke="#128f8b" strokeWidth="4" strokeLinecap="round" d="M121 77h26M121 86h48" />
          </g>
        </g>
        <g className="vc-gift">
          <g transform="rotate(19 211 86)">
            <rect x="160" y="32" width="100" height="69" rx="11" fill="#eb762d" />
            <rect x="160" y="29" width="100" height="69" rx="11" fill="url(#vc-gold)" stroke="#fff5bf" strokeWidth="1.5" />
            <path d="M173 45h31M173 53h18" stroke="#e69427" strokeWidth="4" strokeLinecap="round" />
            <Glint x={235} y={50} r={13} />
          </g>
        </g>
        <path d="M229 80 255 63 271 179Q273 185 265 188L240 200Z" fill="url(#vc-violet-fold)" />
        <path d="M255 63 251 166 269 185Z" fill="#9861ff" />
        <path d="M99 83Q100 77 107 77H230Q236 77 237 84L246 189Q247 201 235 201H98Q86 201 87 189Z"
          fill="url(#vc-violet)" stroke="#ccafff" strokeWidth="1.5" />
        <path d="M90 187 101 86Q102 79 109 79H227" stroke="white" opacity=".52" fill="none" strokeWidth="2" />
        {[135, 200].map(x => <circle key={x} cx={x} cy="99" r="7.5" fill="#4518aa" stroke="#e6ccff" strokeWidth="2" />)}
        <path d="M135 99C135 151 200 151 200 99" fill="none" stroke="#5421bc" strokeWidth="9" strokeLinecap="round" />
        <path d="M135 98C135 145 200 145 200 98" fill="none" stroke="url(#vc-cord)" strokeWidth="8" strokeLinecap="round" />
        <path d="M143 146H155L168 171 181 146H193L174 182H162Z" fill="#fff" />
        <g className="vc-hangtag">
          <path d="M200 99Q217 62 236 109" stroke="#f7c470" strokeWidth="2.5" fill="none" />
          <g transform="rotate(-24 238 110)">
            <path d="M222 118 236 104Q238 102 240 104L254 118V149Q254 153 250 153H226Q222 153 222 149Z" fill="url(#vc-tag)" stroke="#e5cdff" />
            <circle cx="238" cy="113" r="3" fill="#6d36d7" />
            <Glint x={238} y={135} color="#8657ef" />
          </g>
        </g>
      </g>
      <Glint x={72} y={90} r={12} /><Glint x={294} y={102} r={8} color="#9267f6" delay={-1.6} />
    </>
  );
}

function Health({ stage }) {
  const trace = 'M84 132H107L115 124 123 132H134L141 143 151 100 162 157 170 132H184L194 119 205 132H220';
  return (
    <>
      <defs>
        <Tint id="vc-blush" x2=".65" stops="#fff #fffdfd #ffedf0" />
        <Tint id="vc-rose-edge" x2="1" y2="0" stops="#fa889d #ffc4c6 #f598a5 #f47191" />
        <radialGradient id="vc-heart" cx=".38" cy=".15" r=".85">
          <stop stopColor="#ffabb4" /><stop offset=".36" stopColor="#ff506c" />
          <stop offset=".78" stopColor="#ef1649" /><stop offset="1" stopColor="#bd0944" />
        </radialGradient>
      </defs>
      <Shadow y={200} />
      <g transform="rotate(-8 150 122)">
        <rect x="66" y="53" width="202" height="135" rx="24" fill="url(#vc-rose-edge)" />
        <rect x="65" y="45" width="202" height="136" rx="23" fill="url(#vc-blush)" stroke="white" strokeWidth="2.5" />
        <g stroke="#ec98a8" opacity=".24" strokeWidth=".8">
          {Array.from({ length: 10 }, (_, i) => <path key={i} d={'M' + (88 + i * 17) + ' 95v66'} />)}
          {[102, 119, 136, 153].map(y => <path key={y} d={'M82 ' + y + 'h165'} />)}
        </g>
        <text x="82" y="87" fill="#511b37" fontSize="34" fontWeight="800" letterSpacing="-1.6">{stage.focus}</text>
        <text x="201" y="83" fontSize="12" fill="#99506a" fontWeight="600">{stage.unit}</text>
        <g fill="none" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round">
          <path d={trace} stroke="#ffcbd6" />
          <path className="vc-pulse" d={trace} stroke="#fc345e" pathLength="100" strokeDasharray="100" />
        </g>
      </g>
      <g transform="translate(245 153) rotate(11)">
        <g className="vc-heart">
          <path d="M0 51C-5 51 -61 15 -61 -18C-61 -51 -21 -65 0 -36C21 -65 61 -51 61 -18C61 15 5 51 0 51Z"
            fill="url(#vc-heart)" stroke="#ff6e85" strokeWidth="1" />
          <path d="M-49 -22Q-45 -39 -27 -39" stroke="white" opacity=".67" strokeWidth="5.5" fill="none" strokeLinecap="round" />
          <path d="M8 38Q42 14 51 -10" fill="none" stroke="#ff9aa9" strokeLinecap="round" strokeWidth="3" opacity=".54" />
          <path d="M-26 -1H-8V-19H8V-1H26V14H8V32H-8V14H-26Z" fill="white" transform="translate(0 -8) scale(.82)" />
        </g>
      </g>
      <Glint x={286} y={57} r={12} /><Glint x={47} y={148} r={8} color="#ff7192" delay={-1.5} />
    </>
  );
}


/* Orthographic projection of a sampled surface. Draw back to front so the
   foreground wave hides the grid behind it. Reuse the ridge as the probe path. */
const steps = Array.from({ length: 19 }, (_, i) => i / 18);
function project(u, v) {
  const peak = Math.exp(-((u - .64) ** 2 + (v - .36) ** 2) * 10);
  const z = 37 + 70 * peak + 24 * Math.cos(5 * u + 5 * v + .8);
  return [180 + (u - v) * 124, 101 + (u + v) * 56 - z].map(n => +n.toFixed(1));
}
const surface = steps.map(v => steps.map(u => project(u, v)));
const ridge = 'M' + surface[7].join('L');

function Model() {
  return (
    <>
      <defs>
        <Tint id="vc-wave" gradientUnits="userSpaceOnUse" x2="0" y1="25" y2="185" stops="#a3ffe1 #41e5c0 #10beac #059693 #006289" />
        <Tint id="vc-graph" x2="1" stops="#85e1d0 #ffffff" />
        <radialGradient id="vc-probe" cx=".33" cy=".25" r=".75">
          <stop stopColor="#fff7b7" /><stop offset=".52" stopColor="#ffb22b" /><stop offset="1" stopColor="#ff6a09" />
        </radialGradient>
      </defs>
      <Shadow y={201} />
      <path d="M56 101 180 45 304 101 304 162 180 218 56 162Z" fill="white" opacity="var(--graph-opacity, .27)" />
      <path d="M56 157 180 101 304 157 180 213Z" fill="url(#vc-graph)" stroke="#61c2bc" />
      <g stroke="#16958d" strokeWidth="1" fill="none" strokeLinejoin="round">
        {steps.filter((_, i) => i % 2 === 0).map(t => (
          <path key={t} opacity=".38" d={'M' + (56 + 124 * t) + ' ' + (157 - 56 * t) + 'l124 56M' + (304 - 124 * t) + ' ' + (157 - 56 * t) + 'l-124 56'} />
        ))}
        <path strokeDasharray="3 4" d="M56 56V157M304 56V157M180 213V149M180 101V18" />
        <path d="M56 157 180 213 304 157" strokeWidth="1.6" />
      </g>
      <g className="vc-surface">
        {surface.slice(1).map((row, i) => (
          <g key={i}>
            <path d={'M' + surface[i].join('L') + 'L' + [...row].reverse().join('L') + 'Z'}
              fill="url(#vc-wave)" stroke="#009c93" strokeWidth=".65" />
            <path d={'M' + surface[i].join('L') + 'M' + row.join('L') + row.map((point, j) => 'M' + point + 'L' + surface[i][j]).join('')}
              fill="none" stroke="white" strokeWidth=".95" strokeLinejoin="round" opacity=".76" />
          </g>
        ))}
        <path d={ridge} stroke="#fffab6" fill="none" strokeWidth="2.4" />
        <circle className="vc-probe" r="8.8" fill="url(#vc-probe)" stroke="#fff9d5" strokeWidth="1.3"
          style={{ offsetPath: 'path("' + ridge + '")' }} />
      </g>
      <g transform="translate(42 35) rotate(-7)">
        <rect x="-5" y="-14" width="91" height="35" rx="11" fill="#43aea5" opacity=".35" />
        <rect x="-5" y="-17" width="91" height="35" rx="11" fill="#fcfffc" />
        <text x="40" y="6" textAnchor="middle" fontFamily="Georgia,serif" fontSize="18" fontStyle="italic" fill="#066758">z = f(x,y)</text>
      </g>
      <Glint x={280} y={46} r={10} />
    </>
  );
}

function Translation() {
  return (
    <>
      <defs>
        <Tint id="vc-ink" x2=".65" stops="#5881ff #3b55cf #282f8e" />
        <Tint id="vc-ivory" x2=".35" stops="#fff8e0 #fff #fffef7" />
        <Tint id="vc-pencil" x2="1" y2="0" stops="#cc3e12 #ff7030 #ffbd58 #ff7d23 #fb4b12" />
        <Tint id="vc-ferrule" x2="1" y2="0" stops="#996532 #fffceb #f5d277 #a26327" />
      </defs>
      <Shadow y={207} />
      <g className="vc-source">
        <g transform="rotate(-13 124 115)">
          <rect x="66" y="42" width="125" height="141" rx="16" fill="#192e80" />
          <rect x="66" y="36" width="125" height="141" rx="16" fill="url(#vc-ink)" stroke="#8daaff" strokeWidth="2" />
          <text x="117" y="117" textAnchor="middle" fontFamily="STSong,SimSun,serif" fontWeight="700" fontSize="60" fill="white">文</text>
          <path d="M88 149H142" fill="none" stroke="#a7bbff" strokeWidth="5" strokeLinecap="round" />
          <path className="vc-highlight" d="M88 149H142" fill="none" pathLength="100" strokeDasharray="100" stroke="#ffe366" strokeWidth="5" strokeLinecap="round" />
        </g>
      </g>
      <g transform="rotate(8 212 125)">
        <rect x="154" y="61" width="123" height="139" rx="16" fill="#dea03e" />
        <rect x="154" y="58" width="123" height="139" rx="16" fill="#f7d57b" />
        <rect x="154" y="55" width="123" height="138" rx="16" fill="url(#vc-ivory)" stroke="white" strokeWidth="2" />
        <text className="vc-translation" x="214" y="138" textAnchor="middle" fontSize="67" letterSpacing="-4" fontFamily="Georgia,serif" fontWeight="700" fill="#242968">Aa</text>
        <path className="vc-underline" d="M176 159Q212 151 254 159" fill="none" strokeLinecap="round" stroke="#ff8736" strokeWidth="5" pathLength="100" strokeDasharray="100" />
        <g className="vc-writing">
          <g transform="translate(254 159) rotate(27) scale(.93)">
            <path d="M0 0 -10 -28H10Z" fill="#ffca8a" />
            <path d="M0 0 -3.5 -10H3.5Z" fill="#272755" />
            <rect x="-10" y="-142" width="20" height="115" fill="url(#vc-pencil)" />
            <rect x="-10" y="-155" width="20" height="20" rx="7" fill="#fa6574" />
            <rect x="-10" y="-140" width="20" height="13" fill="url(#vc-ferrule)" />
          </g>
        </g>
      </g>
      <Glint x={56} y={49} r={9} /><Glint x={232} y={33} r={10} color="#f6a91c" delay={-1.4} />
    </>
  );
}

function Attendance() {
  return (
    <>
      <defs>
        <Tint id="vc-screen" x2=".5" stops="#fff #e6faff #d6f2ff" />
        <Tint id="vc-case" x2="1" y2="0" stops="#05669d #58d6fc #068bce #1659ae" />
        <Tint id="vc-done" x2=".45" stops="#63fac9 #0ad5a2 #00ad86" />
        <Tint id="vc-pin" x2=".6" stops="#78deff #278fff #2460e5" />
        <Tint id="vc-scan" stops="#04e9be00 #00efc5a0" />
        <g id="vc-corner">
          <path d="M0 13V6Q0 0 6 0H13" fill="none" stroke="#148cfc" strokeWidth="4" strokeLinecap="round" />
          <rect x="9" y="9" width="19" height="19" rx="3" fill="none" stroke="#1f4977" strokeWidth="5" />
          <rect x="15" y="15" width="7" height="7" fill="#1f4977" />
        </g>
      </defs>
      <Shadow y={207} />
      <g transform="rotate(10 184 118)">
        <rect x="131" y="20" width="118" height="192" rx="25" fill="url(#vc-case)" />
        <rect x="125" y="19" width="118" height="191" rx="25" fill="#154879" stroke="#3da5e0" strokeWidth="2" />
        <rect x="131" y="25" width="106" height="179" rx="19" fill="url(#vc-screen)" />
        <rect x="164" y="31" width="40" height="9" rx="5" fill="#143155" />
        <rect x="163" y="194" width="42" height="4" rx="2" fill="#548bab" />
        <g transform="translate(144 67)">
          <use href="#vc-corner" />
          <use href="#vc-corner" transform="translate(80) rotate(90)" />
          <use href="#vc-corner" transform="translate(0 80) rotate(-90)" />
          <path d="M40 7v12m0 8v9H27M7 40H20M34 44h12v13m-6 7V74M51 39h11v9h11M55 56v9h11v8M70 38h3"
            stroke="#1f4977" fill="none" strokeWidth="6" />
          <path d="M80 67v7q0 6 -6 6h-7" fill="none" stroke="#148cfc" strokeWidth="4" strokeLinecap="round" />
          <g className="vc-scan">
            <rect x="-5" y="0" width="90" height="32" fill="url(#vc-scan)" />
            <path d="M-5 32H85" stroke="#00d6a5" strokeWidth="4" strokeLinecap="round" />
          </g>
        </g>
        <rect x="155" y="166" width="58" height="8" rx="4" fill="#85d6ef" />
      </g>
      <g className="vc-pin">
        <g transform="translate(100 83) rotate(-17)">
          <path fill="url(#vc-pin)" stroke="#a8ecff" strokeWidth="1.5" fillRule="evenodd"
            d="M0 38C-1 38 -29 11 -29 -5A29 29 0 0 1 29 -5C29 11 1 38 0 38M-11 -5A11 11 0 1 0 11 -5A11 11 0 1 0 -11 -5" />
          <circle cy="-5" r="12" fill="none" stroke="#baf1ff" strokeWidth="3" />
        </g>
      </g>
      <g transform="translate(244 159)">
        <g className="vc-confirm">
          <circle r="41" cx="2" cy="4" fill="#028c80" />
          <circle r="41" fill="url(#vc-done)" stroke="#b7ffdd" strokeWidth="2" />
          <g className="vc-waiting" fill="#fff">
            {[-16, 0, 16].map(x => <circle key={x} cx={x} r="5" />)}
          </g>
          <path className="vc-check" d="M-19 0 -6 13 20 -14" stroke="white" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" fill="none" pathLength="100" strokeDasharray="100" />
        </g>
      </g>
      <Glint x={77} y={160} r={10} /><Glint x={284} y={71} r={11} color="#36bdd4" delay={-1.6} />
    </>
  );
}

function Gym({ cover }) {
  return (
    <>
      <Shadow y={199} width={119} />
      <circle cx="180" cy="111" r="77" stroke="white" strokeWidth="7" opacity=".58" />
      <circle className="vc-gym-ring" cx="180" cy="111" r="77" pathLength="100"
        transform="rotate(-90 180 111)" stroke="#73b118" strokeWidth="7"
        strokeLinecap="round" strokeDasharray="100" />
      <g className="vc-gym-lift">
        <image href={cover} x="60" y="-5" width="240" height="240" />
      </g>
      <g transform="translate(132 192)">
        <rect width="96" height="30" rx="15" fill="#172a30" stroke="#caff6c" strokeWidth="1.4" />
        {[0, 1, 2].map(i => (
          <g key={i} transform={'translate(' + (22 + i * 26) + ' 15)'}>
            <circle r="9" fill="#42515b" />
            <g className={'vc-gym-set vc-gym-set-' + i}>
              <circle r="9" fill="#bbf755" />
              <path d="M-4 0 -1 3 4-3" stroke="#1c3421" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
        ))}
      </g>
      <Glint x={73} y={73} r={12} color="#84bd25" delay={-.8} />
      <Glint x={286} y={161} r={12} /><Glint x={96} y={44} r={6} />
    </>
  );
}

function Campus() {
  return <>
    <defs>
      <Tint id="vc-campus-sun" stops="#ffe994 #ffbf5d" />
      <Tint id="vc-campus-roof" stops="#ffa36d #ff694b" />
      <Tint id="vc-campus-glass" stops="#c7f6ff #7199f4" />
      <Tint id="vc-campus-paper" stops="#fff #e3ecff" />
    </defs>
    <Shadow width={142} y={212} />
    <circle cx="128" cy="90" r="58" fill="url(#vc-campus-sun)" />
    <path d="M36 92q3-11 18-10c4-22 31-22 38 1q13-2 17 9ZM240 72q5-14 22-11c7-17 31-20 38 4q18-4 22 7Z" fill="#fff" />
    <path d="M24 173q6-28 27-21q7-34 39-9h181q21-45 41-2q18 1 22 32Z" fill="#47b9a9" />
    <g transform="translate(43 4) scale(1.14)">
      <CampusTower line={1.45} blue="#355eee" ink="#274898" wall="url(#vc-campus-paper)"
        shade="url(#vc-campus-glass)" roof="url(#vc-campus-roof)" gold="url(#vc-campus-sun)" />
    </g>
    <Glint x={58} y={118} r={9} /><Glint x={280} y={98} r={12} delay={-1} />
    <Glint x={241} y={43} color="#6084f2" r={6} />
  </>;
}

const scenes = {
  api: Gateway,
  timetable: Calendar,
  'voyraai-mall': Shop,
  health: Health,
  opengym: Gym,
  huhst: Campus,
  mathmodel: Model,
  editorial: Translation,
  checkin: Attendance,
};

export default function ClassicScene({ card }) {
  const Scene = scenes[card.id];
  return (
    <svg className="vc-scene" viewBox="0 0 360 236" fill="none" focusable="false" style={{ '--vc-shadow': 'url(#vc-shadow-' + card.id + ')' }}>
      <defs>
        <radialGradient id={'vc-shadow-' + card.id}>
          <stop stopColor="currentColor" stopOpacity=".35" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
      </defs>
      {Scene ? <Scene stage={card.stage} cover={card.cover} /> : (
        card.cover ? <image href={card.cover} width="360" height="236" /> : <Glint x={180} y={118} r={50} />
      )}
    </svg>
  );
}
