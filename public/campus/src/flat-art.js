import {campusBoundary,northBoundary,roads,exteriorRoads,toPixel} from './data.js';
import {displayBoundary} from './outline.js';
export const escapeXML=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const points=p=>p.map(a=>a.map(n=>Number(n.toFixed(2))).join(',')).join(' ');
export const path=p=>'M'+p.map(a=>a.join(',')).join('L')+'Z';
export function extent(b){const p=(b.parts||[b.footprint]).flat().map(toPixel),xs=p.map(p=>p[0]),ys=p.map(p=>p[1]);return {x:Math.min(...xs),y:Math.min(...ys),w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)};}
function inside(p,poly){let yes=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])yes=!yes;}return yes;}
const line=(p,w,color,extra='')=>`<polyline points="${points(p)}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
export const svgStyles=`
 .map-place{cursor:pointer;outline:none}.map-footprint{fill:#f4f5ee;stroke:#62767b;stroke-width:1.8;stroke-linejoin:round}.map-place[data-category="living"] .map-footprint{fill:#eef3e9}.map-place.core .map-footprint{fill:#df805d;stroke:#b4654b}.map-place:hover .map-footprint,.map-place:focus-visible .map-footprint{fill:#fff0bb;stroke:#aa822b;stroke-width:3}.map-place.selected .map-footprint{fill:#ffe4a0;stroke:#b58724;stroke-width:4}.map-place.selected .site-field{stroke:#bc8e28;stroke-width:4}.map-place.selected .map-building-label{fill:#7b5712;stroke:#fff7dd;stroke-width:4}.map-building-label{font-family:'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif;font-weight:600;fill:#243747;stroke:#fafcf5;stroke-width:3;paint-order:stroke;text-anchor:middle;stroke-linejoin:round;pointer-events:visiblePainted}.map-building-label.uncertain{fill:#8b7760;font-weight:400;stroke:#f8f7ee;stroke-width:2}.map-labels-off .map-building-label{display:none}.map-route-label{font:17px 'Microsoft YaHei',sans-serif;fill:#647c86;letter-spacing:10px;text-anchor:middle;stroke:#eff5ed;stroke-width:4;paint-order:stroke;pointer-events:none}.drawing .map-place{cursor:crosshair}.map-place .map-focus-ring{fill:none;stroke:transparent;stroke-width:8}.map-place:focus-visible .map-focus-ring{stroke:#b58724}.map-zone-label{font:14px 'Microsoft YaHei',sans-serif;fill:#879781;letter-spacing:2px;text-anchor:middle}
`;
export const modernStyles=`
.map-place{transition:opacity .2s}.map-place.dimmed{opacity:.35}.plan-places .map-building-label{display:none}.map-shadow{fill:#756d62;opacity:.12;pointer-events:none}.map-footprint{stroke-width:1.5;stroke-linejoin:round;filter:drop-shadow(0px 2px 2px rgba(45,40,35,.12))}.map-place[data-kind="study"] .map-footprint{fill:#d8e2eb;stroke:#9fb3c8}.map-place[data-kind="living"] .map-footprint{fill:#efe6d5;stroke:#c8b89e}.map-place[data-kind="public"] .map-footprint{fill:#eae4dc;stroke:#d5ccc0}.map-place[data-kind="sport"] .map-footprint{fill:#dedbd0;stroke:#c0b5a5}.map-place.core .map-footprint{fill:#e07a5f;stroke:#c45b3e}.map-place:hover .map-footprint,.map-place:focus-visible .map-footprint,.map-place.selected .map-footprint{fill:#f6bd60;stroke:#d98a2b;stroke-width:2.5;filter:drop-shadow(0px 2px 3px rgba(85,62,36,.22))}.map-place:hover .site-field,.map-place.selected .site-field{stroke:#d98a2b;stroke-width:3}.halo-label{font:600 10.5px 'Microsoft YaHei','PingFang SC',sans-serif;fill:#2c302e;paint-order:stroke fill;stroke:rgba(255,255,255,.95);stroke-width:3.5px;stroke-linejoin:round;text-anchor:middle;pointer-events:none}.route-line{fill:none;stroke:#af765c;stroke-width:6;stroke-dasharray:15 10;stroke-linecap:round;animation:route-flow 1s linear infinite}.route-point{stroke:#fff;stroke-width:3;fill:#819b79}.route-point.end{fill:#ca806b}@keyframes route-flow{to{stroke-dashoffset:-25}}@media(prefers-reduced-motion:reduce){.route-line{animation:none}.map-place{transition:none}}
`;
export const campusColors=``;
export function groundArt(buildings){
 const defs=`<defs><pattern id="grass-dots" width="23" height="23" patternUnits="userSpaceOnUse"><circle cx="5" cy="7" r=".8" fill="#9ebf8e" opacity=".45"/><circle cx="16" cy="18" r=".6" fill="#9ebf8e" opacity=".35"/></pattern><clipPath id="plan-envelope"><path d="${path(displayBoundary)}"/></clipPath></defs>`;
 let out=defs+`<g clip-path="url(#plan-envelope)"><path d="${path(displayBoundary)}" fill="#f5f2eb"/><path d="${path(campusBoundary)}" fill="#dcead6"/><path d="${path(northBoundary)}" fill="#dcead6"/>`;
 // The white compound is marked separately on the supplied drawing.
 out+=`<path d="M795 179L1178 202L1217 237L1200 384L1076 464L794 461Z" fill="#f1f1e7" stroke="#b7c6af" stroke-width="2"/>`;
 for(const r of [...exteriorRoads,...roads])out+=line(r.points,r.width+8,'#ded8ce')+line(r.points,r.width,'#ffffff');
 for(const r of exteriorRoads)out+=line(r.points,1,'#e6eee6','stroke-dasharray="14 13"');
 // Source-plan promenades, residential lanes and north-west courts.
 for(const x of [52,112,177,245])out+=line([[x,623],[x,720]],9,'#a4b3b5');
 out+=line([[95,428],[179,408],[260,424],[260,617]],10,'#a4b3b5');
 out+=`<circle cx="177" cy="499" r="22" fill="#a1b99b" stroke="#ecf1df" stroke-width="6"/><circle cx="177" cy="499" r="11" fill="#dcead6"/>`;
 for(let x=580;x<770;x+=42)for(let y=220;y<284;y+=31)out+=`<rect x="${x}" y="${y}" width="35" height="25" rx="1" fill="#e8cfa6" stroke="#f2f1df" stroke-width="1.2"/><path d="M${x+17.5} ${y}v25M${x} ${y+12.5}h35" stroke="#f0efdd" stroke-width=".8"/>`;
 out+=`<path d="M1135 756h49v235h-49z" fill="#eae4dc"/><ellipse cx="1165" cy="871" rx="104" ry="96" fill="#eae4dc"/><path d="M1041 846h237v45h-237z" fill="#eae4dc"/><circle cx="1185" cy="867" r="17" fill="#cbdcc4" stroke="#9aad87" stroke-width="3"/><circle cx="1185" cy="867" r="10" fill="#afc8a5"/>`;
 for(const [x,y,w,h] of [[1051,771,66,62],[1199,771,65,62],[1051,910,66,64],[1201,912,63,62]])out+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#dcead6" stroke="#b2c79c" stroke-width="1.2"/>`;
 out+=`<path d="M1057 1026Q1100 1010 1145 1035Q1161 1081 1139 1122Q1101 1162 1071 1124Q1058 1095 1072 1071Z" fill="#b8dce8" stroke="#9ac5d4" stroke-width="2"/><path d="M1404 1080C1445 1077 1434 1119 1412 1143S1435 1178 1408 1182C1379 1180 1373 1152 1386 1129S1380 1093 1404 1080Z" fill="#b8dce8" stroke="#9ac5d4" stroke-width="2"/>`;
 out+=`<path d="M1058 1034Q1159 1012 1140 1163L1060 1165" fill="none" stroke="#e8e7d2" stroke-width="7"/><path d="M1373 1090Q1428 1070 1429 1126T1390 1178" fill="none" stroke="#e8e7d2" stroke-width="6"/>`;
 out+=`</g><path d="${path(displayBoundary)}" fill="none" stroke="#e2ded4" stroke-width="2"/><text class="map-route-label" x="1255" y="1244">氐星路</text>`;
 return out;
}

export function fieldArt(b){
 const {x,y,w,h}=extent(b);let out='';
 if(b.kind==='track'){
  const rot=(b.angle||0)*180/Math.PI;out+=`<g transform="rotate(${rot} ${x+w/2} ${y+h/2})"><rect class="site-field" x="${x}" y="${y}" width="${w}" height="${h}" rx="${h/2}" fill="#d98270" stroke="#c87563" stroke-width="1.4"/>`;
  for(let i=1;i<=5;i++)out+=`<rect x="${x+i*2.6}" y="${y+i*2.6}" width="${w-i*5.2}" height="${h-i*5.2}" rx="${Math.max(2,h/2-i*2.6)}" fill="none" stroke="#f7e8d2" stroke-width=".85"/>`;
  out+=`<rect x="${x+17}" y="${y+17}" width="${w-34}" height="${h-34}" rx="${Math.max(2,h/2-17)}" fill="#99c28d"/>`;
  if(b.id!=='track-north'){const fw=w-h+28,fh=h-42,cx=x+w/2,cy=y+h/2;out+=`<rect x="${cx-fw/2}" y="${cy-fh/2}" width="${fw}" height="${fh}" fill="#99c28d" stroke="#edf5df" stroke-width="1.3"/><path d="M${cx} ${cy-fh/2}v${fh}" stroke="#edf5df" stroke-width="1.2"/><circle cx="${cx}" cy="${cy}" r="${fh*.18}" fill="none" stroke="#edf5df" stroke-width="1.2"/>`;for(const sign of [-1,1])out+=`<rect x="${sign<0?cx-fw/2:cx+fw/2-fw*.16}" y="${cy-fh*.28}" width="${fw*.16}" height="${fh*.56}" fill="none" stroke="#edf5df" stroke-width="1.1"/>`;}
  out+='</g>';
 }else if(b.kind==='courts'){
  if(b.id==='huifeng')return `<rect class="site-field" x="${x}" y="${y}" width="${w}" height="${h}" fill="#d7e8c7" stroke="#a7bd96" stroke-width="1.5"/><ellipse cx="${x+w/2}" cy="${y+h/2}" rx="${w*.41}" ry="${h*.39}" fill="#c2dce0" stroke="#91b5b8" stroke-width="1.5"/>`;
  const cols=b.id==='basketball-west'?2:w>100?2:1,rows=b.id==='basketball-west'?6:h>130?4:h>80?2:1;
  out+=`<rect class="site-field" x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#dce3c7" stroke="#abb99c" stroke-width="1.3"/>`;
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const a=x+i*w/cols+3,c=y+j*h/rows+3,cw=w/cols-6,ch=h/rows-6;out+=`<rect x="${a}" y="${c}" width="${cw}" height="${ch}" fill="#e8cfa6" stroke="#f6e5cd" stroke-width="1"/><path d="M${a} ${c+ch/2}h${cw}" stroke="#f9ead7" stroke-width="1"/><circle cx="${a+cw/2}" cy="${c+ch/2}" r="${Math.min(cw,ch)*.17}" fill="none" stroke="#f9ead7" stroke-width="1"/>`;}
 }else if(b.kind==='plaza'||b.kind==='garden'){
  out+=`<path class="site-field" d="${path(b.footprint.map(toPixel))}" fill="transparent" stroke="transparent" stroke-width="2"/>`;
  if(b.id==='chuangke')out+=`<path d="${path(b.footprint.map(toPixel))}" fill="#eae4dc" stroke="#d5ccc0" stroke-width="1.3"/>`;
  if(b.id==='farm')out+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#e1ead0" stroke="#91ac8c" stroke-width="2"/><path d="M${x+8} ${y+4}v${h-8}M${x+w-8} ${y+4}v${h-8}" stroke="#89a585" stroke-width="3"/>`;
 }
 return out;
}

export function labelArt(b){
 if(b.plan?.hide)return '';
 const box=extent(b),x=b.plan?.x??box.x+box.w/2,y=b.plan?.y??box.y+box.h/2,text=b.plan?.text??b.name.replace(/（.*?）/g,'');
 const vertical=b.plan?.vertical??(box.h>box.w*1.15&&text.length>2),size=b.plan?.size||18,cls='map-building-label'+(b.plan?.uncertain?' uncertain':'');
 const tokens=text.match(/[A-Za-z0-9]+|./gu)||[];
 if(b.plan?.lines)return `<text class="${cls}" font-size="${size}" aria-hidden="true">${b.plan.lines.flatMap((line,j)=>Array.from(line).map((c,i)=>`<tspan x="${x+(b.plan.lines.length-1-j*2)*size*.57}" y="${y+(i-(line.length-1)/2)*size+size*.34}">${escapeXML(c)}</tspan>`)).join('')}</text>`;
 if(vertical)return `<text class="${cls}" font-size="${size}" aria-hidden="true">${tokens.map((t,i)=>`<tspan x="${x}" y="${y+(i-(tokens.length-1)/2)*size*1.02+size*.34}" ${/^[\w]+$/.test(t)?`font-size="${size*.8}"`:''}>${escapeXML(t)}</tspan>`).join('')}</text>`;
 const fit=Math.min(size,Math.max(13,box.w/Math.max(text.length,1)*.92));
 return `<text class="${cls}" x="${x}" y="${y+fit*.35}" font-size="${fit}" aria-hidden="true">${escapeXML(text)}</text>`;
}
