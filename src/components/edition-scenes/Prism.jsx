import React, { useId } from 'react';
import CampusTower from '../CampusTower';

// Long silver reflections, refracted edges, dark mirror facets.
const palettes = {
  silver: ['#86ddea', '#f8fbff', '#8687b2', '#31396d', '#aaace6', '#fff4e0', '#9edaed', '#533d83'],
  opal: ['#fff0ce', '#e495f5', '#9b90ff', '#6581dc', '#86f9fe', '#ffedff'],
  deep: ['#7a60bd', '#202a65', '#343d80', '#a758ab'],
  warm: ['#ffebd3', '#ffb5cb', '#b977dd', '#764fd4', '#68d4f4'],
};

function Glint({ x, y, size = 1 }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`} stroke="none">
    <path d="M-10 0Q0-1 0-15Q1-1 10 0Q1 1 0 15Q-1 1-10 0" fill="#fffafa" />
  </g>;
}

function Cut({ x, y, scale = 1, opal, deep, silver }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} strokeWidth=".6">
    <path d="M0-30 20-6 0 30-20-6Z" fill={deep} />
    <path d="M0-30 7-4 0 30-20-6Z" fill={opal} />
    <path d="M0-30 20-6 7-4ZM-20-6 0-30-6-5Z" fill={silver} />
    <path d="M-6-5 0 30 7-4-20-6" fill="#eef6ff" fillOpacity=".4" />
  </g>;
}

function Relay({ demo, ...paint }) {
  const rays = ['#ff9cc6', '#ffdb8f', '#abffda', '#87dcff', '#b19aff'];
  return <>
    <path d="M12 111 123 91" stroke="#8cffff" strokeWidth="8" opacity=".26" />
    <path d="M12 111 123 91" stroke="white" strokeWidth="2.8" className="es-write" />
    <path d="M55 143 111 38 176 146 119 170Z" fill={paint.deep} />
    <path d="M55 143 111 38 123 103 119 170Z" fill={paint.opal} />
    <path d="M111 38 143 60 190 131 176 146 123 103Z" fill={paint.silver} />
    <path d="M55 143 123 103 85 126Z M123 103 111 38 99 108Z" fill={paint.silver} />
    <path d="M55 143 176 146 123 103 119 170" fill="#7bd6ff" fillOpacity=".22" />
    <path d="M12 111 81 99 123 103" stroke="#efffff" strokeWidth="2" />
    <g className="es-pulse">
      {rays.map((color, i) => <path key={color} d={`M123 103 226 ${35 + i * 19} 222 ${44 + i * 19}Z`} fill={color} stroke={color} />)}
    </g>
    <Glint x={123} y={103} size={1.5} /><Glint x={111} y={38} size={.75} />
    {demo && <g className="es-pop">{rays.map((color, i) =>
      <circle key={color} cx="248" cy={25 + i * 23} r="5" fill={color} />)}</g>}
  </>;
}

function Calendar({ demo, silver, opal, deep }) {
  return <>
    <g transform="rotate(-10 112 100)">
      <circle cx="110" cy="99" r="67" fill={silver} />
      <circle cx="110" cy="99" r="60" fill={deep} />
      <circle cx="110" cy="99" r="54" fill="none" strokeDasharray="1.4 5.67" strokeWidth="5" />
      <g className="es-spin">
        <path d="M110 49 116 101 110 149 104 101Z" fill={opal} />
        <path d="M110 49 110 100 104 101Z" fill="#fff" />
      </g>
      <path d="M110 104 78 75 114 96Z" fill={silver} />
      <circle cx="110" cy="99" r="6" fill="white" />
      <path d="M42 99 55 95 55 103ZM106 44 114 44 110 32Z" fill="#fff6e8" />
    </g>
    <g className="es-float">
      <path d="M131 111 195 96 207 152 145 170Z" fill={silver} />
      <path d="M134 115 193 101 201 147 146 162Z" fill={deep} />
      <path d="M132 115 193 100 195 113 136 127Z" fill={opal} />
      <path d="M146 104 148 114M176 96 178 106" stroke={silver} strokeWidth="6" />
      <path d="M151 133 158 126 164 151 M170 125 185 121 179 146" stroke="#fff" strokeWidth="4" />
    </g>
    <Glint x={58} y={56} />
    {demo && <path d="M216 133 229 145 257 109" stroke={opal} strokeWidth="5" className="es-write" />}
  </>;
}

function Gift({ demo, ...paint }) {
  return <>
    <path d="M47 97 115 77 192 95 122 119Z" fill={paint.deep} />
    <path d="M47 97 122 119 192 95 187 147 121 174 54 148Z" fill={paint.opal} />
    <path d="M54 148 122 119 121 174 187 147 192 95 122 119Z" fill={paint.deep} />
    <path d="M73 105 93 111 96 164 78 157ZM146 111 164 105 161 157 144 164Z" fill={paint.silver} />
    <g className="es-lift">
      <path d="M52 91 32 48 93 28 112 72Z" fill={paint.silver} />
      <path d="M57 85 42 53 88 36 103 69Z" fill={paint.deep} />
      <Cut x={135} y={68} scale={1.38} {...paint} />
      <Glint x={145} y={63} />
    </g>
    <Glint x={122} y={119} size={.8} />
    {demo && <g className="es-float">
      <Cut x={225} y={76} scale={.45} {...paint} /><Cut x={250} y={56} scale={.7} {...paint} />
    </g>}
  </>;
}

function Heart({ demo, warm, deep, opal }) {
  return <>
    <g className="es-pulse">
      <path d="M120 172 49 101 44 69 69 40 98 41 120 60 144 40 176 42 197 72 189 104Z" fill={warm} />
      <path d="M44 69 81 66 69 40 98 41 81 66 120 60 103 110 49 101 81 66 120 172 103 110 161 69 189 104 120 172 144 40 161 69 197 72 176 42 161 69 120 60" fill={deep} fillOpacity=".55" />
      <path d="M49 101 103 110 120 172ZM161 69 189 104 197 72Z" fill={opal} />
      <path d="M44 69 69 40 81 66Z M144 40 161 69 176 42Z" fill="#fff" opacity=".65" />
      <Glint x={81} y={66} /><Glint x={189} y={104} size={.7} />
    </g>
    <path d="M17 110H76L91 95 106 123 125 75 139 110H222" stroke="#fff" strokeWidth="3" className="es-write" />
    {demo && <path d="M222 110H233L240 93 250 119 258 110H273" stroke="#ffb4ed" strokeWidth="3" className="es-pulse" />}
  </>;
}

function Weights({ demo, silver, deep, opal }) {
  return <g transform="rotate(-26 120 100)">
    <g className="es-lift">
      <rect x="24" y="90" width="192" height="22" fill={silver} rx="6" />
      <path d="M91 94H149M91 99H149" strokeDasharray="2 3" strokeWidth="3" stroke="#222551" />
      {[0, 1].map(side => <g key={side} transform={side ? 'translate(240 0) scale(-1 1)' : undefined}>
        <path d="M47 48H72L84 62V138L72 151H47L37 133V67Z" fill={deep} />
        <path d="M47 48 57 67V132L47 151H72L84 138V62L72 48Z" fill={opal} />
        <path d="M47 48 72 48 84 62 57 67ZM47 151 72 151 84 138 57 132Z" fill={silver} />
        <path d="M26 69H43L50 79V123L43 132H26L19 120V80Z" fill={silver} />
        <path d="M26 69 34 83V118L26 132 19 120V80Z" fill={deep} />
        <Glint x={57} y={67} />
      </g>)}
    </g>
    {demo && <path d="M86 161H154" stroke={opal} strokeDasharray="16 7" strokeWidth="8" className="es-write" />}
  </g>;
}

function Model({ demo, deep, opal, silver }) {
  return <>
    <path d="M24 127 106 162 216 118M106 162V31M24 127 140 80 216 118M146 146 66 110M184 131 107 94" stroke="#bcb9ff" opacity=".7" />
    <g className="es-sway">
      <path d="M51 112 100 42 166 60 193 114 119 149Z" fill={deep} />
      <path d="M51 112 100 42 117 91 166 60 193 114 117 91 119 149Z" fill={opal} />
      <path d="M100 42 166 60 51 112 193 114 100 42 119 149 166 60" fill="none" stroke="#fff" />
      {[[51,112], [100,42], [117,91], [166,60], [193,114], [119,149]].map(([x,y]) =>
        <circle key={x} cx={x} cy={y} r="7" fill={silver} />)}
      <Glint x={117} y={91} />
    </g>
    {demo && <path d="M-31 106Q14 30 62 122T157 89T269 112" className="es-dash" strokeDasharray="5 4" strokeWidth="2" />}
  </>;
}

function Quill({ demo, silver, opal, deep }) {
  return <>
    <path d="M39 65 123 72 180 151 92 166Z" fill={deep} />
    <path d="M39 59 125 65 174 144 91 158Z" fill={silver} />
    <path d="M60 73 114 77M69 87 110 88M80 101 108 101" stroke="#262258" strokeWidth="4" />
    <path d="M95 134Q117 110 109 130T130 129" stroke="#382860" strokeWidth="3" className="es-write" />
    <g className="es-sway">
      <path d="M111 126 120 74 145 44 180 33 208 36 191 75 169 91 154 89 159 96 134 106Z" fill={opal} />
      <path d="M111 126 130 83 145 44 147 76 180 33 165 62 208 36 135 100Z" fill={silver} />
      <path d="M111 126 165 62 191 75 147 86 159 96 134 106Z" fill={deep} />
      <Glint x={165} y={62} />
    </g>
    {demo && <path d="M212 139 231 92 249 139M220 123H242" className="es-pop" stroke={opal} strokeWidth="5" />}
  </>;
}

function Butterfly({ demo, deep, opal, warm, silver }) {
  return <>
    <path d="M120 92Q118 59 96 55M120 92Q122 59 144 55" stroke={silver} strokeWidth="2" />
    <g className="es-float">
      {[0, 1].map(side => <g key={side} transform={side ? 'translate(240 0) scale(-1 1)' : undefined}>
        <path d="M121 102 83 52 28 32 43 85 67 108 42 133 62 162 98 145Z" fill={opal} />
        <path d="M121 102 83 52 67 108 28 32 98 145 67 108 62 162Z" fill={deep} />
        <path d="M28 32 83 52 67 108ZM67 108 98 145 62 162Z" fill={warm} />
        <path d="M28 32 121 102 67 108 42 133 98 145" />
        <Glint x={83} y={52} size={.8} />
      </g>)}
    </g>
    <path d="M120 78 143 87 142 121 120 137 98 121 97 87Z" fill={deep} stroke={silver} strokeWidth="3" />
    <path d="M107 105 116 114 134 95" stroke="#d7fffc" strokeWidth="5" className="es-pop" />
    {demo && <path d="M-27 145Q20 131 42 162T120 170Q206 193 262 85" strokeDasharray="6 5" className="es-dash" />}
  </>;
}

function Academy({ demo, ...paint }) {
  return <>
    <g transform="translate(5 2) scale(.96)">
      <CampusTower ink="#262959" line={1.5} wall={paint.silver} paper="#fff7fa"
        shade={paint.deep} roof={paint.warm} blue={paint.opal} gold={paint.opal} />
    </g>
    <g className="es-float">
      <Cut x={52} y={55} scale={.51} {...paint} /><Cut x={194} y={48} scale={.36} {...paint} />
    </g>
  </>;
}

const motifs = { api: Relay, timetable: Calendar, 'voyraai-mall': Gift, health: Heart, opengym: Weights, huhst: Academy,
  mathmodel: Model, editorial: Quill, checkin: Butterfly };

export default function Scene({ card, demo }) {
  const id = useId();
  const Motif = motifs[card.id];
  const paints = Object.fromEntries(Object.keys(palettes).map(k => [k, 'url(#' + id + k + ')']));
  return <svg className={demo ? 'ed-scene vc-scene' : 'ed-scene'} viewBox={demo ? '-40 0 320 200' : '0 0 240 200'}
    aria-hidden="true" fill="none" stroke="#e0f7ff" strokeLinejoin="round" strokeLinecap="round">
    <defs>{Object.entries(palettes).map(([name, colors]) =>
      <linearGradient key={name} id={id + name} x2={name === 'silver' ? '.44' : '.87'} y2="1">
        {colors.map((color, i) => <stop key={color} offset={i / (colors.length - 1)} stopColor={color} />)}
      </linearGradient>)}</defs>
    {demo && <g opacity=".8">
      <path d="M-24 110Q15 128 40 103M185 153Q236 186 261 109" strokeDasharray="2 5" className="es-dash" />
      <Cut x={-16} y={105} scale={.64} {...paints} /><Cut x={253} y={142} scale={.44} {...paints} />
    </g>}
    <Motif demo={demo} {...paints} />
    <g className="es-blink"><Glint x={30} y={66} size={.62} /><Glint x={186} y={171} size={.6} /><Glint x={204} y={38} /></g>
  </svg>;
}
