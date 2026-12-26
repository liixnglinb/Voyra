import React, { useId } from 'react';
import CampusTower from '../CampusTower';

const aqua = '#4af7ff';
const pink = '#ff58b8';
const paper = '#e7fdff';
const black = '#080f27';

// Three strokes give the tubes a solid white core without a per-frame blur.
function Tube({ d, color = aqua, size = 3, motion }) {
  return <g className={motion} stroke={color}>
    <path d={d} strokeWidth={size * 3.1} opacity=".14" />
    <path d={d} strokeWidth={size * 1.45} />
    <path d={d} strokeWidth={size * .5} stroke={paper} />
  </g>;
}

function Port({ x, y, active }) {
  return <g transform={`translate(${x} ${y})`}>
    <rect x="-5" y="-5" width="10" height="10" fill={black} stroke={active ? pink : aqua} strokeWidth="2" />
    <path d="M-2-2H2V2H-2Z" fill={paper} className={active ? 'es-blink' : undefined} />
  </g>;
}

function Chip({ demo, screen }) {
  return <>
    {[false,true].map(right => <g key={String(right)} transform={right ? 'translate(240 0) scale(-1 1)' : undefined}>
      <path d="M70 72H52L29 49H16M70 91H40L26 77M70 110H37L17 130M70 129H59L38 150H17" stroke={aqua} strokeWidth="2" />
      <path d="M17 130 37 110H70M16 49H29L52 72H70" className="es-dash" strokeDasharray="5 14" stroke={paper} strokeWidth="3" />
      <Port x={16} y={49} active={right} /><Port x={26} y={77} /><Port x={17} y={130} active={!right} /><Port x={17} y={150} />
    </g>)}
    <path d="M81 39H159M81 161H159" stroke={pink} strokeWidth="16" strokeDasharray="6 8" />
    <path d="M67 62 80 49H158L173 64V138L160 151H79L67 139Z" fill={screen} stroke={aqua} strokeWidth="3" />
    <path d="M80 72 90 62H160V129L150 138H80Z" fill={black} stroke="#678afe" />
    <Tube d="M104 85 88 100 104 115M136 85 152 100 136 115" />
    <Tube d="M127 77 113 123" color={pink} motion="es-pulse" />
    {demo && <Tube d="M-32 49H8M181 111H203L221 129H270M252 116 267 129 252 143" size={2} motion="es-write" />}
  </>;
}

function Planner({ demo, screen }) {
  return <>
    <path d="M38 41H202V150L190 162H38Z" fill={screen} />
    <Tube d="M38 41H202V150L190 162H38ZM38 69H202" />
    <path d="M55 79H186V148H55ZM87 79V148M120 79V148M153 79V148M55 102H186M55 125H186" stroke="#40799e" />
    <Tube d="M63 30V52M177 30V52M88 53H149" color={pink} size={4} />
    <path d="M60 85H81V98H60ZM125 107H147V120H125ZM158 86H180V98H158Z" fill={aqua} />
    <path d="M92 85H114V120H92ZM60 130H115V143H60Z" fill={pink} />
    <path d="M55 111H187" stroke={paper} strokeWidth="2" className="es-scan" />
    <g className="es-pop">
      <path d="M140 121H188V164H176L161 177V164H140Z" fill={black} stroke={pink} strokeWidth="2.5" />
      <Tube d="M151 140 161 150 178 132" size={2.6} />
    </g>
    {demo && <Tube d="M-22 82H16M-22 98H4M215 121H252M215 140H265" motion="es-write" size={2.4} />}
  </>;
}

function Arcade({ demo, screen }) {
  return <>
    <path d="M55 28H173L190 44V171H51V40ZM65 62V122H138V62Z" fillRule="evenodd" fill={screen} stroke={aqua} strokeWidth="3" />
    <path d="M62 35H163L174 48H62Z" fill={pink} />
    <path d="M66 63H138V119H66Z" fill={black} stroke="#ac8bff" />
    <g className="es-float">
      <path d="M82 82H90V75H114V82H122V90H130V99H122V106H114V99H90V106H82V99H74V90H82Z" fill={aqua} />
      <path d="M86 86H94V94H86ZM110 86H118V94H110Z" fill={black} />
    </g>
    <path d="M149 61H177V82H149ZM65 136H138V159H65Z" fill={black} stroke="#7e90eb" />
    <Tube d="M156 70H170M154 95H159M167 95H172M154 105H159M167 105H172" color={pink} size={2.3} />
    <path d="M73 140H129V156H73Z" fill={pink} className="es-pop" />
    <path d="M80 144H122" stroke={paper} strokeWidth="4" strokeDasharray="2 3" />
    <g className="es-pulse"><circle cx="166" cy="141" r="13" fill={black} stroke={aqua} strokeWidth="3" />
      <path d="M159 139 165 145 173 136" stroke={paper} strokeWidth="2" /></g>
    {demo && <g className="es-lift"><circle cx="220" cy="71" r="20" stroke="#ffcc64" strokeWidth="4" />
      <path d="M220 60V82" stroke="#ffcc64" strokeWidth="5" /></g>}
  </>;
}

function Monitor({ demo, screen }) {
  return <>
    <path d="M28 47H188L211 69V144L198 157H42L28 143Z" fill={screen} stroke={aqua} strokeWidth="2" />
    <path d="M39 61H197V133H39Z" fill={black} stroke="#476da9" />
    <path d="M44 96H195M44 77H195M44 115H195M74 63V130M107 63V130M140 63V130M173 63V130" stroke="#204674" />
    <Tube d="M38 102H66L76 88 86 113 100 69 115 125 128 94 134 102H173L182 83 191 102H202" color={pink} motion="es-write" />
    <path d="M51 145H115" stroke={aqua} strokeDasharray="5 4" strokeWidth="6" />
    <g className="es-pulse">
      <path d="M148 37H163V44H170V37H185V44H193V58H185V66H178V73H171V80H163V73H156V66H148V58H141V44H148Z" fill={pink} stroke={paper} strokeWidth="2" />
      <path d="M150 46H157V52H150Z" fill="white" />
    </g>
    {demo && <Tube d="M-33 102H-22L-15 84-4 114 3 102H28M212 102H235L242 91 247 102H271" size={2} motion="es-pulse" />}
  </>;
}

function Training({ demo, screen }) {
  return <>
    <path d="M44 171H196M68 154H173" stroke={pink} strokeWidth="3" />
    <g className="es-lift">
      <path d="M75 90 81 59 99 40H141L159 59 165 90H147L140 65 132 58H108L100 65 93 90Z" fill={screen} stroke={aqua} strokeWidth="4" />
      <path d="M82 78H158L180 100V134L164 151H76L60 134V100Z" fill={black} stroke={aqua} strokeWidth="4" />
      <path d="M70 104 88 87H101L82 109V134L70 129Z" fill="#176fa0" />
      <Tube d="M129 86 104 116H121L111 141 139 106H121Z" color={pink} size={3.4} />
    </g>
    <path d="M31 139V102L20 115M31 102 42 115M209 139V102L198 115M209 102 220 115" className="es-blink" stroke={aqua} strokeWidth="3" />
    {demo && <path d="M0 152V45M240 152V45" strokeWidth="12" stroke={pink} strokeDasharray="7 6" className="es-dash" />}
  </>;
}

function Surface({ demo }) {
  const curves = Array.from({ length: 7 }, (_, i) => i);
  return <>
    <path d="M32 130 113 171 206 116M113 171V29" stroke={paper} strokeWidth="1.5" />
    <g className="es-float">
      {curves.map(i => <path key={i} d={`M${32 + i * 13} ${84 + i * 9}q42 -85 75 -17t45 -24`}
        fill="#133261" stroke={i < 4 ? aqua : pink} strokeWidth="2" />)}
      <path d="M32 84 110 138M56 52 134 106M84 41 162 95M107 67 185 121M136 76 214 130M152 43 230 97" stroke={aqua} />
    </g>
    <Tube d="M35 147 85 109 108 120 169 61 200 51" size={2.4} motion="es-write" color={pink} />
    <Port x={85} y={109} /><Port x={169} y={61} active /><Port x={200} y={51} />
    {demo && <Tube d="M-17 77H17L-8 101 17 125H-17M234 114 257 91 234 68" motion="es-pop" size={2} />}
  </>;
}

function Translate({ demo, screen }) {
  return <>
    <g className="es-float">
      <path d="M29 44H128V120H66L42 141V120H29Z" fill={screen} stroke={aqua} strokeWidth="3" />
      <Tube d="M52 65H104M75 54 80 64M62 73Q73 94 99 106M92 66Q87 91 56 107" />
    </g>
    <path d="M112 80H210V149H192V167L169 149H112Z" fill={black} stroke={pink} strokeWidth="3" />
    <Tube d="M140 136 157 94H161L178 136M147 121H171" color={pink} size={4} />
    <Tube d="M148 50H191M179 38 191 50 179 62" motion="es-write" size={2.6} />
    {demo && <path d="M-29 80H16M224 113H266" stroke={paper} strokeDasharray="8 6" strokeWidth="4" className="es-dash" />}
  </>;
}

function Locate({ demo, screen }) {
  return <>
    <path d="M22 155 70 100H172L217 155 163 170 100 154 54 168Z" fill={screen} stroke={aqua} strokeWidth="2" />
    <path d="M54 168 91 101M163 170 148 100M36 139 79 146 119 128 193 141" stroke="#8576ff" strokeWidth="2" />
    <ellipse className="es-pulse" cx="120" cy="143" rx="38" ry="12" stroke={pink} strokeWidth="3" />
    <g className="es-float">
      <path d="M91 32H148V40H158V52H167V91H158V101H149V110H139V119H129V130H111V119H101V110H91V101H81V91H72V52H81V40H91Z" fill={black} stroke={pink} strokeWidth="4" />
      <Tube d="M96 73 111 88 144 56" size={5} />
    </g>
    {demo && <path d="M-27 120H10L38 145H82M158 145H200L228 115H265" strokeDasharray="9 8" strokeWidth="3" stroke={aqua} className="es-dash" />}
  </>;
}

function Academy({ demo, screen }) {
  return <>
    {demo && <>
      <Tube d="M-22 64H14L44 95M196 115H239L260 94" size={2} motion="es-blink" />
      <Port x={-22} y={64}/><Port x={260} y={94} active />
    </>}
    <g transform="translate(12 10) scale(.9)">
      <CampusTower ink={aqua} line={2.2} wall={screen} paper={black} roof={pink}
        shade={pink} gold="#612363" blue="#588dff" />
      <Tube d="M81 68 120 36 159 68M30 99H84M156 99H210" color={pink} size={3} />
    </g>
  </>;
}

const motifs = { api: Chip, timetable: Planner, 'voyraai-mall': Arcade, health: Monitor,
  opengym: Training, huhst: Academy, mathmodel: Surface, editorial: Translate, checkin: Locate };

export default function Scene({ card, demo }) {
  const id = useId();
  const Motif = motifs[card.id];
  return <svg className={demo ? 'ed-scene vc-scene' : 'ed-scene'} viewBox={demo ? '-40 0 320 200' : '0 0 240 200'}
    aria-hidden="true" fill="none" strokeLinejoin="round">
    <defs>
      <linearGradient id={id} x2=".42" y2="1">
        <stop stopColor="#162740" /><stop offset=".5" stopColor="#0a2047" />
        <stop offset="1" stopColor="#41174a" />
      </linearGradient>
    </defs>
    <path d="M13 38V18H42M198 18H227V38M13 162V182H42M198 182H227V162" stroke={aqua} opacity=".55" strokeWidth="1.6" />
    <path d="M20 26H39M201 174H220" stroke={pink} strokeWidth="4" strokeDasharray="4 3" />
    <Motif demo={demo} screen={'url(#' + id + ')'} />
  </svg>;
}
