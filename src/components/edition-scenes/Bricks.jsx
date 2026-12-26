import React, { useId } from 'react';
import { Dial } from '../CampusTower';

// All dimensions share a 15 px stud pitch. The local child plane always
// follows the front face, so sockets, windows and type sit flush on the build.
const ABS = {
  milk: ['#fffffb','#f4f0e6','#b8b3a6'],
  coal: ['#555a60','#282b31','#17181b'],
  blue: ['#639dff','#2765dc','#164199'],
  pool: ['#99f1eb','#55cabe','#21847e'],
  yolk: ['#ffec98','#ffca3a','#de8a14'],
  red: ['#ff8a7a','#e9463a','#991d20'],
  leaf: ['#b5e478','#74bd52','#377c32'],
};

function Brick({ x, y, n = 2, rows = 2, h = 16, color = 'milk', studs = false, children }) {
  const [top, front, end] = ABS[color];
  const w = 15 * n, d = rows * 12, a = w * .3, b = rows * 8;
  return <g transform={`translate(${x} ${y})`} stroke="#21180625" strokeWidth=".85" strokeLinejoin="round">
    <path fill={end} d={`M${w} ${a}l${d} ${-b}v${h}l${-d} ${b}Z`} />
    <path fill={top} d={`M0 0l${d} ${-b} ${w} ${a} ${-d} ${b}Z`} />
    {studs && Array.from({ length: n * rows }, (_, i) => {
      const c = i % n + .5, r = Math.floor(i / n) + .5;
      return <path key={i} d="M-5.6 0a5.6 3 0 1 0 11.2 0v-3.3a5.6 3 0 1 0-11.2 0ZM-5.6-3.3a5.6 3 0 0 0 11.2 0"
        transform={`translate(${c * 15 + r * 12} ${c * 4.5 - r * 8})`} fill={top} stroke="#2f230b3a" />;
    })}
    <g transform="matrix(1 .3 0 1 0 0)">
      <rect width={w} height={h} fill={front} rx="1.3" />
      <path d={`M1 ${h - 1}V1H${w - 1}`} stroke="#ffffff70" fill="none" />
      <g stroke="none">{children}</g>
    </g>
  </g>;
}

function Rack() {
  return <>
    <path d="M9 94h22v17l76 23 80-38 36 11" stroke="#528fb4" strokeWidth="4" strokeLinejoin="round" fill="none"/>
    {[2, 1, 0].map(i => <g key={i} className={i === 0 ? 'es-lift' : ''}>
      <Brick x="46" y={56 + 32*i} n={7} rows={3} h={25} color={i === 1 ? 'blue' : 'milk'} studs={i === 0}>
        <rect x="7" y="5" width="91" height="15" rx="4" fill="#252933"/>
        <path d="M14 8l5 4-5 4m8 0h10" fill="none" stroke="#fff" strokeWidth="1.8"/>
        <g className="es-blink" fill={i === 1 ? '#ffd342' : '#67f8cf'}>
          <circle cx="85" cy="12.5" r="3.8"/><circle cx="74" cy="12.5" r="3.8"/>
        </g>
      </Brick>
    </g>)}
    <Brick x="10" y="111" color="yolk" n={1} rows={1} studs />
    <Brick x="200" y="86" color="pool" n={1} rows={1} studs />
  </>;
}

function Calendar() {
  return <>
    <Brick x="48" y="63" n={8} rows={2} h={75}>
      {Array.from({length:15},(_,i)=><rect key={i} x={8+i%5*21.5} y={10+Math.floor(i/5)*20}
        width="17" height="15" rx="2.8" fill={i === 7 ? '#1a69d1' : i%5 === 4 ? '#ffd17a' : '#d0cfcc'}/>)}
      <path className="es-pop" d="M55 37l3 3 6-7" strokeWidth="2.6" stroke="white" fill="none"/>
    </Brick>
    <Brick x="48" y="36" n={8} rows={2} color="red" h={27} studs />
    {[68,142].map(x=><Brick key={x} x={x} y={x*.3+3} n={1} rows={1} h={26} color="coal"/>)}
    <g transform="translate(179 140)">
      <circle r="30" fill="#c18611"/><circle cy="-4" r="30" fill="#ffcf41"/>
      <circle cy="-4" r="22" fill="#fffef8" stroke="#f7a533" strokeWidth="3"/>
      <g transform="translate(0 -4)"><g className="es-spin">
        <path d="M0-17V0L11 5" stroke="#282c36" fill="none" strokeWidth="4" strokeLinecap="round"/>
        <circle r="17" fill="none"/>
      </g></g>
    </g>
  </>;
}

function Shop() {
  return <>
    <Brick x="46" y="68" n={8} rows={3} h={71} color="yolk">
      <rect x="8" y="6" width="64" height="53" fill="#155c83"/>
      <rect x="12" y="10" width="56" height="45" fill="#9ae1ff"/>
      <path d="M16 44l26-28M29 44l26-28" stroke="white" strokeWidth="5" opacity=".62"/>
      <rect x="79" y="6" width="33" height="65" fill="#282c36"/>
      <rect x="83" y="10" width="25" height="38" fill="#a3e9ff"/>
      <circle cx="87" cy="53" r="3.5" fill="#ffd64a"/>
    </Brick>
    <Brick x="46" y="44" n={8} rows={3} h={24} color="blue" studs />
    <g className="es-sway">
      {[0,1,2,3,4,5].map(i=><Brick key={i} x={26+i*20} y={61+i*6} n={4/3} rows={2}
        h={19} color={i%2?'milk':'red'}/>)}
    </g>
    <g className="es-lift">
      <Brick x="26" y="121" color="pool" n={3} rows={2} h={26} studs/>
      <Brick x="26" y="121" color="yolk" n={1} rows={2} h={26} />
    </g>
  </>;
}

function Heart() {
  return <g className="es-pulse">
    {[[3,2],[2,4],[1,6],[0,8],[0,8],[0,3],[5,3]].map(([start,n],i)=>
      <Brick key={i} x={50+start*15} y={133-Math.min(i,5)*19+start*4.5}
        n={n} rows={2} h={19} studs={i>=4} color="red"/>)}
    <path d="M21 89h59l11-18 16 53 15-32 10 12h80" fill="none" stroke="#87361a4a" strokeWidth="10" strokeLinejoin="round" />
    <path className="es-dash" d="M21 87h59l11-18 16 53 15-32 10 12h80" fill="none" stroke="white" strokeWidth="6" strokeLinejoin="round" strokeDasharray="182 11"/>
  </g>;
}

function Weights() {
  return <>
    <Brick x="67" y="149" n={5} rows={2} h={12} color="milk" studs />
    <g className="es-lift">
      <Brick x="21" y="72" n={12} rows={2} h={22} color="yolk" />
      {[0,1].map(i=><g key={i} transform={`translate(${i*124} ${i*37})`}>
        <Brick x="30" y="47" n={3} rows={3} h={76} color="coal" studs>
          <rect x="7" y="22" width="31" height="31" rx="5" fill="#454d54" stroke="#828998"/>
          <text x="23" y="43" fontSize="16" fontWeight="900" textAnchor="middle" fill="#fff4c1">12</text>
        </Brick>
        <Brick x="7" y="65" n={1} rows={1} h={34} color="blue" studs />
      </g>)}
    </g>
  </>;
}

function Graph() {
  return <>
    <Brick x="27" y="123" n={10} rows={4} h={11} />
    {['pool','blue','yolk','red'].map((color,i)=><g key={color} className="es-pop" style={{animationDelay: i*.16+'s'}}>
      <Brick x={41+i*36} y={100-i*18} n={2} rows={2} h={20+i*28.8} color={color} studs/>
    </g>)}
    <path d="M28 80l51-38 30 6 48-29m-23-4 25 3-4 23" fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" stroke="#2b3036"/>
  </>;
}

function Translate() {
  return <>
    <Brick x="93" y="35" n={7} rows={2} h={66} color="blue" studs>
      <text x="71" y="48" fontSize="45" fill="white" fontWeight="bold" textAnchor="middle">A</text>
    </Brick>
    <Brick x="26" y="73" n={7} rows={2} h={65} color="yolk" studs>
      <text x="52" y="49" fontSize="44" fill="#332821" fontWeight="bold" textAnchor="middle">文</text>
    </Brick>
    <g className="es-write"><path d="M160 147h47l-12-12m12 12-12 12" stroke="#303942" strokeWidth="6" fill="none" strokeLinejoin="round"/></g>
  </>;
}

function Checkin() {
  return <>
    <Brick x="56" y="37" n={7} rows={2} h={121} color="coal" studs>
      <rect x="8" y="10" width="89" height="98" rx="5" fill="#fffdf7"/>
      <path d="M20 22h45M20 90h63" stroke="#b7c5cb" strokeWidth="6" strokeLinecap="round"/>
      <g className="es-pop"><path d="M25 56l16 15 32-34" stroke="#4daa44" strokeWidth="13" strokeLinejoin="round" fill="none"/></g>
    </Brick>
    <g className="es-float">
      <Brick x="137" y="49" n={3} rows={2} h={39} color="leaf" studs>
        <circle cx="22" cy="19" r="10" fill="#fffceb"/><circle cx="22" cy="19" r="5" fill="#399539"/>
      </Brick>
      <Brick x="152" y="92.5" n={1} rows={2} h={14} color="leaf"/>
    </g>
  </>;
}

function Academy() {
  return <>
    <Brick x="24" y="114" n={10} rows={3} h={16} color="leaf" studs />
    {[36,126].map(x => <g key={x}>
      <Brick x={x} y={72 + .3*(x-36)} n={3} rows={2} h={38}>
        <path d="M6 8h13v22H6zm20 0h13v22H26z" fill={ABS.blue[1]} />
      </Brick>
      <Brick x={x} y={58 + .3*(x-36)} n={3} rows={2} h={14} color="red" studs />
    </g>)}
    <Brick x="76" y="50" n={3} rows={3} h={80}>
      <g transform="translate(22.5 24) scale(.94)"><Dial face="#fff" ink={ABS.coal[1]} accent={ABS.red[1]} /></g>
      <rect x="12" y="51" width="21" height="29" rx="3" fill={ABS.blue[1]} />
    </Brick>
    <Brick x="76" y="36" n={3} rows={3} h={14} color="red" studs />
    <g className="es-pop">
      <Brick x="158" y="126" n={2} rows={1} h={26} color="yolk" studs>
        <path d="m7 13 6 5 10-11" stroke={ABS.coal[1]} strokeWidth="3.5" className="huhst-check" pathLength="1" fill="none" />
      </Brick>
    </g>
  </>;
}

const builds = { api:Rack, timetable:Calendar, 'voyraai-mall':Shop, health:Heart,
  opengym:Weights, huhst:Academy, mathmodel:Graph, editorial:Translate, checkin:Checkin };

export default function Scene({card,demo}) {
  const Build = builds[card.id];
  const shadow = useId();
  const [input,output] = ({api:['IN','AI'],timetable:['09','10'], 'voyraai-mall':['+1','OK'],
    health:['SYS','DIA'],opengym:['01','02'],huhst:['课','✓'],mathmodel:['X','Y'],editorial:['中','EN'],checkin:['GPS','OK']})[card.id];
  return <svg className={demo?'ed-scene vc-scene':'ed-scene'} viewBox={demo?'-40 0 320 200':'0 0 240 200'}
    fill="none" aria-hidden="true" focusable="false">
    <defs><radialGradient id={shadow}><stop stopColor="#5e4827" stopOpacity=".28"/><stop offset="1" stopColor="#5e4827" stopOpacity="0"/></radialGradient></defs>
    <ellipse cx="124" cy="170" rx="112" ry="19" fill={`url(#${shadow})`}/>
    {demo && <>
      <path className="es-dash" d="M-12 92h275" stroke="#796d5f" strokeWidth="3" strokeDasharray="6 8"/>
      {[input,output].map((word,i)=><g key={word} className={i?'es-pop':'es-float'}>
        <Brick x={i?226:-34} y="77" n={2} rows={1} h={27} studs color={i?'pool':'yolk'}>
          <text x="15" y="18" textAnchor="middle" fontSize="12" fontWeight="900" fill="#26292e">{word}</text>
        </Brick>
      </g>)}
    </>}
    {demo ? <g transform="translate(16 14) scale(.86)"><Build /></g> : <Build />}
  </svg>;
}
