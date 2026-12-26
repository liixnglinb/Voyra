import React, { useId } from 'react';
import CampusTower from '../CampusTower';

// Off-centre radial highlights simulate rolled, hand-pressed clay without
// running a blur or lighting filter on every frame.
const colors = {
  cream: ['#fffef7','#ffefcb','#dfad78'],
  milk: ['#ffffff','#fffaf4','#e1cbb5'],
  lemon: ['#fff3a3','#ffca50','#d77e26'],
  coral: ['#ffb697','#ff7963','#cd4044'],
  blue: ['#a6dcff','#659cfb','#345bc8'],
  mint: ['#c5f8ce','#63d7bb','#298c82'],
  grape: ['#e4d2ff','#ab93f2','#7559be'],
  coal: ['#57545c','#37333a','#181820'],
};
function Dot({ x,y,r,paint }) {
  return <>
    <circle cx={x} cy={y} r={r} fill={paint} />
    <ellipse cx={x-r*.32} cy={y-r*.44} rx={r*.26} ry={r*.15} fill="#fff9" />
  </>;
}

function Heart({paint}) {
  return <>
    <path d="M0 49C-10 49-66 9-66-28C-66-63-23-78 0-49C24-77 66-64 66-27C66 7 14 49 0 49Z" fill={paint} />
    <path d="M-52-26Q-49-46-33-48" stroke="white" strokeOpacity=".63" strokeWidth="8" fill="none"/>
  </>;
}

function Bot({p}) {
  return <>
    <path d="M32 98H10M208 98h21" stroke={p.lemon} strokeWidth="11"/>
    <g className="es-float">
      <path d="M120 64V38" stroke="#645052" strokeWidth="9"/>
      <g className="es-pulse"><Dot x={120} y={29} r={15} paint={p.lemon}/></g>
      <rect x="24" y="74" width="192" height="55" rx="25" fill={p.mint}/>
      <rect x="39" y="49" width="162" height="112" rx="48" fill={p.milk} />
      <rect x="53" y="66" width="134" height="77" rx="34" fill={p.blue}/>
      <rect x="57" y="67" width="126" height="70" rx="30" fill={p.coal}/>
      <g className="es-blink" stroke="#9bffe5" strokeWidth="8" fill="none">
        <path d="M95 89L78 102l17 13M145 89l17 13-17 13" />
        <path d="M124 89l-9 26" stroke="#ffe378"/>
      </g>
      <path d="M65 65q9-7 22-7" stroke="white" strokeWidth="6" />
    </g>
  </>;
}

function Planner({p}) {
  return <>
    <g transform="rotate(-9 112 97)">
      <rect x="32" y="37" width="144" height="125" rx="26" fill={p.coral}/>
      <rect x="39" y="62" width="130" height="90" rx="18" fill={p.cream}/>
      <rect x="39" y="58" width="130" height="88" rx="18" fill={p.milk}/>
      {[58,94,130].map(x=><rect key={x} x={x} y="24" width="16" height="46" rx="8" fill={p.lemon}/>)}
      {[0,1,2,3,4,5].map(i=><rect key={i} x={54 + i%3*34} y={79+Math.floor(i/3)*29}
        width="24" height="21" rx="7" fill={i===1?p.coral:p.cream}/>)}
    </g>
    <g transform="translate(166 124)">
      <circle r="47" cy="4" fill="#8c5e4740"/>
      <circle r="47" fill={p.blue}/>
      <circle r="35" cy="-2" fill={p.milk}/>
      <path d="M0-3v-22" stroke="#3e3c56" strokeWidth="7"/>
      <g className="es-spin"><circle r="26" fill="none"/><path d="M0 0l21 8" stroke="#ef6853" strokeWidth="7"/></g>
      <Dot x={0} y={0} r={6} paint={p.lemon}/>
    </g>
  </>;
}

function Bag({p}) {
  return <>
    <path d="M88 81V56C88 4 153 4 153 56V81" stroke={p.grape} strokeWidth="17" fill="none"/>
    <path d="M45 83Q47 60 76 60H166Q193 60 195 83L204 138Q208 171 173 171H65Q32 171 36 138Z" fill={p.grape}/>
    <path d="M56 99l2-13q2-11 15-11" stroke="#fff8" strokeWidth="8" fill="none"/>
    <path d="M88 83v15c0 50 64 50 64 0V83" stroke={p.milk} strokeWidth="13" fill="none"/>
    <Dot x={88} y={84} r={8} paint={p.lemon}/><Dot x={152} y={84} r={8} paint={p.lemon}/>
    <g className="es-sway">
      <path d="M162 41l26 44" stroke="#b78152" strokeWidth="5" />
      <g transform="translate(190 103) rotate(13) scale(.39)"><Heart paint={p.coral}/></g>
    </g>
  </>;
}

function Pulse({p}) {
  return <>
    <g transform="translate(113 108) rotate(-8) scale(1.24)">
      <g className="es-pulse"><Heart paint={p.coral}/></g>
    </g>
    <path d="M40 107h35l14-20 16 39 20-53 13 34h33" stroke="#b14a464d" strokeWidth="12" fill="none"/>
    <path className="es-dash" d="M40 104h35l14-20 16 39 20-53 13 34h33" stroke="#fffce7" strokeWidth="9" strokeDasharray="203 12" fill="none"/>
    <g className="es-float">
      <Dot x={176} y={142} r={28} paint={p.mint}/>
      <path d="M163 142h26M176 129v26" stroke="#fff" strokeWidth="8"/>
    </g>
  </>;
}

function Kettle({p}) {
  return <>
    <g className="es-lift">
      <path d="M87 90C31-1 201-1 149 90" stroke={p.coal} strokeWidth="22" fill="none"/>
      <rect x="48" y="67" width="144" height="109" rx="50" fill={p.mint}/>
      <path d="M64 109q4-20 23-25" stroke="#fff9" strokeWidth="9" fill="none"/>
      <path d="M98 103v31m42-31v31m-53-23v15m64-15v15m-53-7h42" stroke="#277664" strokeWidth="10"/>
      <path d="M98 106v31m42-31v31m-53-23v15m64-15v15m-53-7h42" stroke="#fffae4" strokeWidth="9"/>
    </g>
    <g transform="translate(187 51) rotate(12)">
      <path className="es-pop" d="M-8-20L-23 5Q-25 11-16 11H-5L-10 29Q-10 36-4 30L23-2Q27-9 17-9H6L14-21Q16-26 11-26H0Q-6-26-8-20Z" fill={p.lemon}/>
    </g>
  </>;
}

function Solids({p}) {
  return <>
    <ellipse cx="121" cy="154" rx="91" ry="25" fill={p.cream}/>
    <g className="es-float"><Dot x={154} y={79} r={51} paint={p.grape}/></g>
    <path d="M33 133L80 37Q89 16 99 38L136 132Q140 156 81 156Q28 156 33 133Z" fill={p.lemon}/>
    <path d="M58 111l23-52" stroke="#fff7" strokeWidth="7"/>
    <g transform="rotate(12 145 130)">
      <rect x="108" y="93" width="75" height="72" rx="18" fill={p.blue}/>
      <text x="144" y="144" fontFamily="Georgia,serif" fontWeight="700" fontSize="46" textAnchor="middle" fill="#fff9ed">π</text>
    </g>
    <g className="es-pop"><Dot x={68} y={148} r={26} paint={p.coral}/></g>
  </>;
}

function Notebook({p}) {
  return <>
    <g transform="rotate(-7 112 103)">
      <rect x="43" y="27" width="129" height="145" rx="20" fill={p.blue}/>
      <rect x="56" y="27" width="111" height="135" rx="16" fill={p.cream}/>
      <rect x="51" y="24" width="115" height="131" rx="16" fill={p.milk}/>
      <text x="75" y="88" fontWeight="800" fontSize="41" fill="#745ec4">文</text>
      <text x="118" y="88" fontSize="35" fontWeight="800" fill="#ef7758">A</text>
      <path d="M74 106h58M74 124h28" stroke="#d6c7bb" strokeWidth="8"/>
      <path d="M106 124h26" className="es-write" stroke="#6552a8" strokeWidth="8"/>
    </g>
    <g transform="rotate(31 166 94)"><g className="es-sway">
      <rect x="150" y="23" width="32" height="106" rx="15" fill={p.lemon} />
      <rect x="150" y="14" width="32" height="24" rx="11" fill={p.coral}/>
      <path d="M150 118h32l-12 28q-4 6-8 0Z" fill={p.cream}/>
      <path d="M160 139h12l-3 8q-3 4-6 0Z" fill="#32313b"/>
    </g></g>
  </>;
}

function Location({p}) {
  return <>
    <path d="M51 108l45 7 42-13 49 7q9 1 13 14l13 32q4 9-9 14l-46-7-52 12-70-6q-12-3-6-16Z" fill={p.mint}/>
    <path d="M48 137l50 5 42-11 53 2M72 116l-7 41m99-47 8 47" stroke="#fff4cc" strokeWidth="9" fill="none"/>
    <ellipse cx="116" cy="143" rx="30" ry="9" fill="#28786961"/>
    <g className="es-lift">
      <path d="M116 143C107 143 63 93 63 70C63 2 170 1 170 70C170 94 127 143 116 143" fill={p.blue}/>
      <circle cx="116" cy="68" r="32" fill={p.milk}/>
      <path className="es-pop" d="M99 69l11 11 21-25" fill="none" stroke="#2da47b" strokeWidth="9"/>
    </g>
  </>;
}

function Academy({p}) {
  return <>
    <g className="es-float"><Dot x={69} y={60} r={26} paint={p.lemon}/></g>
    <CampusTower ink="#65444d" line={1.35} round={10} wall={p.milk} paper={p.cream}
      shade={p.blue} blue={p.grape} roof={p.coral} gold={p.mint} />
    <Dot x={31} y={121} r={15} paint={p.mint} />
    <Dot x={208} y={113} r={11} paint={p.grape} />
  </>;
}

const toys = {api:Bot,timetable:Planner,'voyraai-mall':Bag,health:Pulse,opengym:Kettle,huhst:Academy,mathmodel:Solids,editorial:Notebook,checkin:Location};
export default function Scene({card,demo}) {
  const base = useId();
  const p = Object.fromEntries(Object.keys(colors).map(k=>[k,`url(#${base}-${k})`]));
  const Toy = toys[card.id];
  const [input,output] = ({api:['{ }','AI'],timetable:['9h','✓'],'voyraai-mall':['1','+'],health:['♥','✓'],
    opengym:['1','3'],huhst:['课','✓'],mathmodel:['α','β'],editorial:['文','A'],checkin:['?','✓']})[card.id];
  return <svg className={demo?'ed-scene vc-scene':'ed-scene'} viewBox={demo?'-40 0 320 200':'0 0 240 200'}
    fill="none" aria-hidden="true" focusable="false" strokeLinecap="round" strokeLinejoin="round">
    <defs>
      {Object.entries(colors).map(([key,[light,mid,dark]])=><radialGradient key={key} id={base+'-'+key} cx=".34" cy=".21" r=".84">
        <stop stopColor={light}/><stop offset=".76" stopColor={mid}/><stop offset="1" stopColor={dark}/>
      </radialGradient>)}
      <radialGradient id={base+'-shade'}><stop stopColor="#85511d" stopOpacity=".28"/><stop offset="1" stopColor="#85511d" stopOpacity="0"/></radialGradient>
    </defs>
    <ellipse cx="121" cy="169" rx="107" ry="18" fill={`url(#${base}-shade)`}/>
    {demo && <>
      <path d="M-8 81Q108 181 246 94" stroke="#d49941" strokeDasharray="2 11" strokeWidth="6" className="es-dash"/>
      {[input,output].map((label,i)=><g key={label} transform={i?'translate(250 96)':'translate(-9 80)'}>
        <g className={i?'es-pop':'es-float'}>
          <Dot x={0} y={0} r={22} paint={i?p.mint:p.lemon}/>
          <text y="7" fill="#43363a" textAnchor="middle" fontSize="19" fontWeight="850">{label}</text>
        </g>
      </g>)}
    </>}
    <Toy p={p}/>
  </svg>;
}
