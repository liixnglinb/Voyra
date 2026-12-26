import React, { useId } from 'react';
import CampusTower from '../CampusTower';

// Two spot inks, an occasional misregistered outline and exposed printer's
// marks. Each poster is drawn in the same coordinate system as its mini demo.
const blue = '#0039ad', orange = '#ff590b', ink = '#121319', paper = '#fffefa';

function Burst({ x, y, size = 1 }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`}>
    <path className="es-spin" d="M-20 0H20M0-20V20M-14-14L14 14M-14 14L14-14" stroke={orange} strokeWidth="8"/>
  </g>;
}

function Relay() {
  const path = 'M14 61H127V32L190 78L127 124V95H14Z';
  return <>
    <path d={path} fill="none" stroke={blue} strokeWidth="2" transform="translate(5 -6)"/>
    <path d={path} fill={blue}/>
    <g transform="rotate(180 119 102)">
      <path d={path} fill="none" stroke={orange} strokeWidth="2" transform="translate(-5 -6)"/>
      <path d={path} fill={orange}/>
    </g>
    <text x="27" y="88" fontWeight="950" fontSize="29" fill={paper}>API</text>
    <path d="M163 115l-12 11 12 11m27-22 12 11-12 11m-9-22-10 22" stroke={paper} strokeWidth="4.5"/>
    <path className="es-dash" d="M18 41h95M219 161h-94" stroke={ink} strokeWidth="5" strokeDasharray="13 7"/>
    <g className="es-blink"><circle cx="209" cy="78" r="10" fill={ink}/><circle cx="28" cy="127" r="10" fill={ink}/></g>
  </>;
}

function Calendar() {
  return <>
    <path d="M50 49H190V175H50Z" fill={blue}/>
    <path d="M40 38H180V164H40Z" fill={paper} stroke={ink} strokeWidth="3"/>
    <path d="M40 38H180V70H40Z" fill={orange} stroke={ink} strokeWidth="3"/>
    <path d="M64 25V54M94 25V54M124 25V54M154 25V54" stroke={ink} strokeWidth="10" />
    <text x="46" y="148" fontSize="88" fontWeight="1000" letterSpacing="-7" fill={blue}>27</text>
    <g transform="translate(175 129)">
      <circle r="38" fill={orange} stroke={ink} strokeWidth="3"/>
      <circle r="32" stroke={paper} strokeWidth="4" strokeDasharray="2.75 14"/>
      <path d="M0 0L-14-8" stroke={ink} strokeWidth="6"/>
      <g className="es-spin"><circle r="24"/><path d="M0 0V-24" stroke={ink} strokeWidth="5"/></g>
      <circle r="4" fill={paper}/>
    </g>
  </>;
}

function Cart({lines}) {
  return <>
    <g transform="rotate(-10 119 79)">
      <g className="es-lift">
        <path d="M83 43h87v56H83Z" fill={orange} stroke={ink} strokeWidth="3"/>
        <path d="M105 43V26h43V43" stroke={ink} strokeWidth="6"/>
        <path d="M89 48h77v46H89Z" fill={lines}/>
      </g>
    </g>
    <path d="M17 54H43L69 139H188" stroke={ink} strokeWidth="9"/>
    <path d="M42 77H207L183 126H59Z" stroke={blue} strokeWidth="2.5"/>
    <path d="M49 72H214L190 121H66Z" fill={blue}/>
    <path d="M98 86h57m-29-11v24" stroke={paper} strokeWidth="6" transform="translate(0 10)"/>
    {[85,171].map(x=><g key={x}>
      <circle cx={x} cy="159" r="16" fill={ink}/><circle cx={x} cy="159" r="7" fill={orange}/>
    </g>)}
    <Burst x={204} y={38} size={.76}/>
  </>;
}

function Heartbeat({lines}) {
  const heart='M119 174L48 102Q22 74 39 47Q74 3 119 49Q165 3 201 47Q221 76 193 102Z';
  return <>
    <path d={heart} stroke={orange} strokeWidth="2" transform="translate(5 -7)"/>
    <path d={heart} fill={lines}/>
    <path className="es-pulse" d={heart} fill={orange}/>
    <path d="M8 104h65l17-22 22 55 19-80 17 47h80" stroke={paper} strokeWidth="16" />
    <path d="M8 104h65l17-22 22 55 19-80 17 47h80" stroke={blue} strokeWidth="9" />
    <path className="es-dash" d="M8 104h65l17-22 22 55 19-80 17 47h80" stroke={ink} strokeWidth="4" strokeDasharray="14 106"/>
    <path d="M191 136v32m-16-16h32" stroke={ink} strokeWidth="9"/>
  </>;
}

function Training({lines}) {
  return <>
    <circle cx="116" cy="98" r="75" fill={orange}/>
    <circle cx="121" cy="95" r="80" stroke={orange} strokeWidth="2"/>
    <path d="M9 137h48M21 153h63M170 38h45M188 53h40" stroke={ink} strokeWidth="4"/>
    <g transform="rotate(-27 120 105)">
      <g className="es-lift">
        <path d="M16 107H224" stroke={ink} strokeWidth="20"/>
        <rect x="94" y="97" width="52" height="20" fill={lines}/>
        {[0,1].map(i=><g key={i} transform={`translate(${i?240:0} 0) scale(${i?-1:1} 1)`}>
          <rect x="29" y="74" width="16" height="66" fill={ink}/>
          <rect x="50" y="57" width="39" height="100" fill={blue} stroke={paper} strokeWidth="3" />
          <path d="M58 73H81M58 141H81" stroke={paper} strokeWidth="3"/>
        </g>)}
      </g>
    </g>
  </>;
}

function Model({lines}) {
  return <>
    <path d="M41 165H217M41 165V32" stroke={ink} strokeWidth="3"/>
    <path d="M31 45l10-14 10 14M203 156l14 9-14 9" stroke={ink} strokeWidth="3"/>
    <path d="M60 147V103H91V147ZM151 147V50H182V147Z" fill={blue}/>
    <path d="M105 147V80H136V147Z" fill={lines}/>
    <path d="M58 132Q147 147 185 31" stroke={paper} strokeWidth="12"/>
    <path d="M58 132Q147 147 185 31" stroke={orange} strokeWidth="7"/>
    <g className="es-pop"><circle cx="185" cy="31" r="11" fill={orange} stroke={ink} strokeWidth="3"/></g>
    <text x="62" y="72" fontWeight="1000" fontSize="48" letterSpacing="-4" fill={ink}>ƒx</text>
  </>;
}

function Editorial({lines}) {
  return <>
    <path d="M34 27H147V131H34Z" fill={lines} stroke={ink} strokeWidth="2"/>
    <path d="M39 20H152V124H39Z" fill={blue}/>
    <text x="53" y="104" fontSize="83" fontWeight="950" fill={paper}>文</text>
    <path d="M114 78H210V173H114Z" stroke={orange} strokeWidth="2.5"/>
    <path d="M108 72H204V167H108Z" fill={orange}/>
    <text x="124" y="149" fontSize="88" fontWeight="1000" fill={paper}>A</text>
    <g className="es-write"><path d="M35 151h54M71 135l18 16-18 16" stroke={ink} strokeWidth="8"/></g>
    <Burst x={187} y={41} size={.9}/>
  </>;
}

function Locator({lines}) {
  return <>
    <path d="M40 74V31H80M160 31H200V74M40 126V169H80M160 169H200V126" stroke={ink} strokeWidth="8"/>
    <path d="M116 168C106 157 60 108 60 79A56 56 0 1 1 172 79C172 108 126 157 116 168Z" fill={lines} transform="translate(9 6)"/>
    <path d="M116 168C106 157 60 108 60 79A56 56 0 1 1 172 79C172 108 126 157 116 168Z" fill={blue}/>
    <circle cx="116" cy="77" r="35" fill={paper}/>
    <path className="es-pop" d="M96 77l14 14 31-35" stroke={orange} strokeWidth="12"/>
    <path className="es-scan" d="M19 111H221" stroke={orange} strokeWidth="4" />
  </>;
}

function Academy({lines}) {
  return <>
    <g className="es-sway"><Burst x={62} y={62} size={.83} /></g>
    <g transform="translate(18 4) skewX(-6) scale(.96)">
      <CampusTower ink={ink} line={3} round={0} wall={paper} paper={paper} roof={orange}
        shade={lines} gold={orange} blue={blue} />
    </g>
    <path d="M174 42l18-14m-9 26 24-5m-20 17 13 3" stroke={blue} strokeWidth="5" className="es-pop" />
  </>;
}

const posters = {
  api:[Relay,'REQ','RES'], timetable:[Calendar,'DAY','HR'], 'voyraai-mall':[Cart,'ADD','PAY'],
  health:[Heartbeat,'SYS','DIA'], opengym:[Training,'SET','REP'], huhst:[Academy,'AM','PM'], mathmodel:[Model,'X','Y'],
  editorial:[Editorial,'CN','EN'], checkin:[Locator,'GPS','OK'],
};

export default function Scene({card,demo}) {
  const [Poster,left,right] = posters[card.id];
  const lines = useId();
  return <svg className={demo?'ed-scene vc-scene':'ed-scene'} viewBox={demo?'-40 0 320 200':'0 0 240 200'}
    fill="none" aria-hidden="true" focusable="false" strokeLinejoin="round">
    <defs><pattern id={lines} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
      <rect width="7" height="7" fill={paper}/><rect width="3" height="7" fill={ink}/>
    </pattern></defs>
    {demo && <>
      <path d="M-28 19H268M-28 181H268" stroke={ink} strokeWidth="1" opacity=".3"/>
      <path className="es-dash" d="M-16 40V159M255 159V40" stroke={orange} strokeWidth="3" strokeDasharray="8 7"/>
      {[left,right].map((word,i)=><g key={word} transform={i?'translate(255 100)':'translate(-16 100)'}>
        <rect x="-21" y="-14" width="42" height="28" fill={i?blue:ink}/>
        <text y="5" textAnchor="middle" fontSize="15" fontWeight="900" fill={paper}>{word}</text>
        <path d={i?'M-7-51L0-60L7-51':'M-7 51L0 60L7 51'} stroke={ink} strokeWidth="4"/>
      </g>)}
    </>}
    <Poster lines={`url(#${lines})`}/>
  </svg>;
}
