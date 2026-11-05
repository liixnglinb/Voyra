import {toPixel,toWorld} from './data.js';
import {groundArt,fieldArt,labelArt,extent,path,svgStyles,modernStyles,campusColors,escapeXML} from './flat-art.js';
import {mapCategory,clusters,filters,coreIds} from './map-categories.js';

const NS='http://www.w3.org/2000/svg';
export class CampusMap2D{
 constructor(host,{onSelect,onDraw,onError}){
  this.host=host;this.onSelect=onSelect;this.onDraw=onDraw;this.onError=onError;this.drawing=false;this.labels=true;this.pointers=new Map();this.activeFilter='all';this.route=[];
  this.svg=document.createElementNS(NS,'svg');this.svg.classList.add('flat-map');this.svg.setAttribute('role','group');this.svg.setAttribute('aria-label','二维校园地图，可拖动平移、滚轮或双指缩放，点击建筑查看资料');this.svg.setAttribute('tabindex','0');this.svg.setAttribute('preserveAspectRatio','none');host.prepend(this.svg);host.dataset.engine='svg2d';
  this.svg.addEventListener('wheel',e=>{e.preventDefault();this.zoom(Math.exp(-Math.max(-120,Math.min(120,e.deltaY))*.002),[e.clientX,e.clientY]);},{passive:false});
  this.svg.addEventListener('pointerdown',e=>{if(e.button!==0)return;cancelAnimationFrame(this.animation);this.svg.setPointerCapture(e.pointerId);this.pointers.set(e.pointerId,[e.clientX,e.clientY]);this.down={x:e.clientX,y:e.clientY,view:{...this.view},id:e.target.closest('[data-place]')?.dataset.place,group:e.target.closest('[data-group]')?.dataset.group,moved:false};if(this.pointers.size===2){const p=[...this.pointers.values()],mid=[(p[0][0]+p[1][0])/2,(p[0][1]+p[1][1])/2];this.pinch={distance:Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]),anchor:this.mapPoint(...mid),view:{...this.view}};this.down.moved=true;}});
  this.svg.addEventListener('pointermove',e=>{
   if(!this.pointers.has(e.pointerId))return;this.pointers.set(e.pointerId,[e.clientX,e.clientY]);
   if(this.pointers.size===2&&this.pinch){const p=[...this.pointers.values()],r=this.svg.getBoundingClientRect(),mid=[(p[0][0]+p[1][0])/2,(p[0][1]+p[1][1])/2],distance=Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]),w=this.clampWidth(this.pinch.view.w*this.pinch.distance/Math.max(1,distance)),h=w*r.height/r.width;this.view={x:this.pinch.anchor[0]-(mid[0]-r.left)/r.width*w,y:this.pinch.anchor[1]-(mid[1]-r.top)/r.height*h,w,h};this.update();return;}
   if(!this.down)return;const dx=e.clientX-this.down.x,dy=e.clientY-this.down.y;if(Math.hypot(dx,dy)>4)this.down.moved=true;
   if(!this.drawing){const r=this.svg.getBoundingClientRect();this.view={...this.down.view,x:this.down.view.x-dx*this.down.view.w/r.width,y:this.down.view.y-dy*this.down.view.h/r.height};this.update();}
  });
  const finish=e=>{const wasPinching=!!this.pinch;this.pointers.delete(e.pointerId);if(this.pointers.size<2)this.pinch=null;if(!this.down)return;if(e.type==='pointerup'&&!this.down.moved&&!wasPinching){if(this.drawing){const p=this.mapPoint(e.clientX,e.clientY),w=toWorld(p);if(Math.abs(w[0])<=this.project.width/2&&Math.abs(w[1])<=this.project.depth/2)this.onDraw(w);}else if(this.down.group)this.focusGroup(this.down.group);else this.onSelect(this.down.id||null);}if(this.pointers.size===1){const p=[...this.pointers.values()][0];this.down={x:p[0],y:p[1],view:{...this.view},moved:true};}else this.down=null;};
  this.svg.addEventListener('pointerup',finish);this.svg.addEventListener('pointercancel',finish);
  this.svg.addEventListener('pointerover',e=>{const el=e.target.closest('[data-place]'),groupEl=e.target.closest('[data-group]');const id=el?.dataset.place,group=groupEl?.dataset.group||clusters.find(g=>id?.startsWith(g.prefix)&&!g.exclude?.includes(id))?.id;if((id&&this.hovered!==id)||(group&&this.hoverGroup!==group)){this.hovered=id||null;this.hoverGroup=group||null;this.renderLabels();}});
  this.svg.addEventListener('pointerout',e=>{if(!e.relatedTarget?.closest?.('[data-place]')&&this.hovered){this.hovered=null;this.hoverGroup=null;this.renderLabels();}});
  this.svg.addEventListener('pointerleave',()=>{this.hovered=null;this.hoverGroup=null;this.renderLabels();});
  this.svg.addEventListener('keydown',e=>{const place=e.target.closest('[data-place]');if(place&&(e.key==='Enter'||e.key===' ')){e.preventDefault();this.onSelect(place.dataset.place);return;}if(e.target!==this.svg)return;const keys={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};if(keys[e.key]){e.preventDefault();this.view.x+=keys[e.key][0]*this.view.w*.06;this.view.y+=keys[e.key][1]*this.view.h*.06;this.update();}if(e.key==='+'||e.key==='='){e.preventDefault();this.zoom(1.2);}if(e.key==='-'){e.preventDefault();this.zoom(1/1.2);}if(e.key==='Home'){e.preventDefault();this.home();}});
  this.observer=new ResizeObserver(()=>{if(this.project)this.home();});this.observer.observe(this.svg);
 }
 async load(project){
  this.project=project;const p=project;
  this.bounds=p.traced?{x:-35,y:-24,w:1990,h:1332}:{x:960-p.width/.4,y:633-p.depth/.4,w:p.width/.2,h:p.depth/.2};
  const art=p.traced?groundArt(p.buildings):p.mapImage?`<image x="${this.bounds.x}" y="${this.bounds.y}" width="${this.bounds.w}" height="${this.bounds.h}" href="${escapeXML(p.mapImage)}"/>`:'';
  this.svg.innerHTML=`<style>${svgStyles}${modernStyles}${campusColors}</style><rect x="${this.bounds.x-10000}" y="${this.bounds.y-10000}" width="24000" height="24000" fill="#ECE8DF"/><g class="plan-ground">${art}</g><g class="plan-places">${p.buildings.map(b=>{const cls=['map-place',...(coreIds.has(b.id)?['core']:[])].join(' '),poly=(b.parts||[b.footprint]).map(q=>`<path class="map-shadow" d="${path(q.map(toPixel))}" transform="translate(0 2)"/><path class="map-footprint" d="${path(q.map(toPixel))}"/>`).join('');return `<g class="${cls}" data-place="${escapeXML(b.id)}" data-category="${escapeXML(b.category)}" data-kind="${mapCategory(b)}" role="button" tabindex="0" aria-label="${escapeXML(b.name)}"><title>${escapeXML(b.name)}</title>${b.kind?fieldArt(b):poly}${labelArt(b)}</g>`;}).join('')}</g><g class="route-layer" pointer-events="none"></g><g class="draw-points" pointer-events="none"></g><g class="screen-labels"></g>`;
  this.select(null);this.showLabels=this.labels;if(!this.view)this.home();else this.update();
 }
 home(){
  cancelAnimationFrame(this.animation);if(!this.bounds)return;const r=this.svg.getBoundingClientRect();if(!r.width||!r.height)return;const aspect=r.width/r.height,reserved=r.width>900?352:0,available=r.width-reserved,w=Math.max(this.bounds.w*r.width/available,this.bounds.h*aspect)*1.045,h=w/aspect;this.fitView={x:this.bounds.x+this.bounds.w/2-w*(reserved+r.width)/(2*r.width),y:this.bounds.y+(this.bounds.h-h)/2,w,h};this.view={...this.fitView};this.update();
 }
 mapPoint(x,y){const r=this.svg.getBoundingClientRect();return [this.view.x+(x-r.left)/r.width*this.view.w,this.view.y+(y-r.top)/r.height*this.view.h];}
 clampWidth(w){return Math.max(this.fitView.w/14,Math.min(this.fitView.w*2.5,w));}
 update(){if(!this.view)return;this.svg.setAttribute('viewBox',`${this.view.x} ${this.view.y} ${this.view.w} ${this.view.h}`);const label=document.getElementById('zoom-level');if(label&&this.fitView)label.textContent=`${Math.round(this.fitView.w/this.view.w*100)}%`;this.renderLabels();}
 zoom(f,anchor){cancelAnimationFrame(this.animation);if(!this.view)return;const r=this.svg.getBoundingClientRect(),a=anchor||[r.left+r.width/2,r.top+r.height/2],p=this.mapPoint(...a),w=this.clampWidth(this.view.w/f),h=w*r.height/r.width;this.view={x:p[0]-(a[0]-r.left)/r.width*w,y:p[1]-(a[1]-r.top)/r.height*h,w,h};this.update();}
 focus(id){
  const b=this.project.buildings.find(b=>b.id===id);if(!b)return;
  const e=extent(b),r=this.svg.getBoundingClientRect(),mobile=matchMedia('(max-width:700px)').matches,reserved=r.width>900?352:0;
  const w=this.clampWidth(Math.max(e.w*(mobile?1.8:2.9),e.h*(mobile?1.4:2.9)*r.width/r.height,320)),h=w*r.height/r.width;
  this.animateTo({x:e.x+e.w/2-w*(reserved+r.width)/(2*r.width),y:e.y+e.h/2-h/2,w,h});
 }
 animateTo(target){cancelAnimationFrame(this.animation);if(matchMedia('(prefers-reduced-motion: reduce)').matches){this.view=target;this.update();return;}const start={...this.view},time=performance.now();const tick=now=>{const t=Math.min(1,(now-time)/550),v=1-(1-t)**3;this.view=Object.fromEntries(Object.keys(target).map(k=>[k,start[k]+(target[k]-start[k])*v]));this.update();if(t<1)this.animation=requestAnimationFrame(tick);};this.animation=requestAnimationFrame(tick);}
 focusGroup(id){const group=clusters.find(g=>g.id===id);if(!group)return;const items=this.project.buildings.filter(b=>b.id.startsWith(group.prefix)&&!group.exclude?.includes(b.id));if(!items.length)return;const boxes=items.map(extent),x=Math.min(...boxes.map(b=>b.x)),y=Math.min(...boxes.map(b=>b.y)),right=Math.max(...boxes.map(b=>b.x+b.w)),bottom=Math.max(...boxes.map(b=>b.y+b.h)),r=this.svg.getBoundingClientRect(),w=this.clampWidth(Math.max((right-x)*2,(bottom-y)*2*r.width/r.height,450)),h=w*r.height/r.width;this.animateTo({x:(x+right-w)/2,y:(y+bottom-h)/2,w,h});}
 setFilter(filter){this.activeFilter=filter;this.svg.querySelectorAll('.plan-places .map-place').forEach(el=>el.classList.toggle('dimmed',filter!=='all'&&el.dataset.kind!==filter));this.renderLabels();}
 setRoute(start,end){this.route=[start,end];const layer=this.svg.querySelector('.route-layer');if(!layer)return;const places=this.route.map(id=>this.project.buildings.find(b=>b.id===id));if(places.some(b=>!b)){layer.innerHTML='';return;}const centers=places.map(b=>{const e=extent(b);return [e.x+e.w/2,e.y+e.h/2];});layer.innerHTML=`<path class="route-line" d="M${centers[0].join(' ')} L${centers[1].join(' ')}"/><circle class="route-point start" cx="${centers[0][0]}" cy="${centers[0][1]}" r="8"/><circle class="route-point end" cx="${centers[1][0]}" cy="${centers[1][1]}" r="8"/>`;}
 renderLabels(){
  const layer=this.svg.querySelector('.screen-labels');if(!layer||!this.view||!this.fitView){if(layer)layer.innerHTML='';return;}
  const r=this.svg.getBoundingClientRect();if(!r.width)return;const unit=this.view.w/r.width,scale=this.fitView.w/this.view.w;
  const priority=['library','haiyuan','gate','track-main','gym','boda','zhiyuan','baiquan','boxin','mingde','yifu','chunhe','yanggen'];const candidates=[];
  for(const building of this.project.buildings){
   const active=building.id===this.selected||building.id===this.hovered;
   if(!this.labels&&!active)continue;
   if(building.plan?.hide&&!active)continue;
   if(this.activeFilter!=='all'&&mapCategory(building)!==this.activeFilter&&!active)continue;
   if(scale<=1.5&&!priority.includes(building.id)&&!active)continue;
   const box=extent(building),bw=box.w/unit,bh=box.h/unit,name=building.name.replace(/（.*?）/g,''),narrow=bh>bw*1.22;
   let lines=[name];
   if(narrow){const split=name.match(/^(.*?)([0-9]+栋?)$/);lines=split?[split[1],split[2]]:Array.from(name);}
   const width=Math.max(...lines.map(line=>Array.from(line).length*10.5)),height=lines.length*11;
   if(width+2>bw||height+2>bh)continue;
   const x=box.x+box.w/2,y=box.y+box.h/2,screenX=(x-this.view.x)/unit,screenY=(y-this.view.y)/unit;
   const rect={l:screenX-width/2,r:screenX+width/2,t:screenY-height/2,b:screenY+height/2};
   if(rect.r<0||rect.l>r.width||rect.b<0||rect.t>r.height)continue;
   candidates.push({x,y,lines,rect,priority:active?100:priority.includes(building.id)?80:10});
  }
  candidates.sort((a,b)=>b.priority-a.priority);const used=[];let out='';
  for(const item of candidates){if(used.some(box=>item.rect.l<box.r+3&&item.rect.r>box.l-3&&item.rect.t<box.b+3&&item.rect.b>box.t-3))continue;used.push(item.rect);const first=-(item.lines.length-1)*11/2+3.6;out+=`<text class="halo-label" aria-hidden="true" transform="translate(${item.x} ${item.y}) scale(${unit})">${item.lines.map((line,i)=>`<tspan x="0" y="${first+i*11}">${escapeXML(line)}</tspan>`).join('')}</text>`;}
  layer.innerHTML=out;
 }
 select(id){this.selected=id;this.svg.querySelectorAll('.plan-places [data-place]').forEach(el=>{const yes=el.dataset.place===id;el.classList.toggle('selected',yes);el.setAttribute('aria-pressed',String(yes));});this.renderLabels();}
 set showLabels(on){this.labels=!!on;this.svg.classList.toggle('map-labels-off',!on);this.renderLabels();}get showLabels(){return this.labels;}
 setDrawing(on){this.drawing=on;this.svg.classList.toggle('drawing',on);if(!on)this.drawPoints([]);}
 drawPoints(p){const layer=this.svg.querySelector('.draw-points');if(!layer)return;const px=p.map(toPixel);layer.innerHTML=(px.length>1?`<polyline points="${px.map(p=>p.join(',')).join(' ')}" fill="${px.length>2?'#edce732f':'none'}" stroke="#b58c2e" stroke-width="3"/>`:'')+px.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="#fff1bb" stroke="#987323" stroke-width="2"/>`).join('');}
 exportSVG(){
  const svg=this.svg.cloneNode(true),b=this.bounds;
  svg.setAttribute('xmlns',NS);svg.setAttribute('viewBox',`${b.x} ${b.y} ${b.w} ${b.h}`);svg.setAttribute('width',String(b.w));svg.setAttribute('height',String(b.h));svg.setAttribute('role','img');svg.setAttribute('aria-label',`${this.project.school}校园平面图，依据所提供原图重绘`);svg.removeAttribute('class');svg.removeAttribute('tabindex');
  svg.querySelectorAll('.selected').forEach(e=>e.classList.remove('selected'));
  svg.querySelectorAll('[data-place]').forEach(e=>{e.removeAttribute('role');e.removeAttribute('tabindex');e.removeAttribute('aria-pressed');});
  svg.querySelector('.draw-points')?.remove();
  const note=document.createElementNS(NS,'text');note.setAttribute('x',String(b.x+15));note.setAttribute('y',String(b.y+b.h-12));note.setAttribute('font-size','12');note.setAttribute('fill','#72816b');note.setAttribute('font-family','Microsoft YaHei, sans-serif');note.textContent='依据所提供平面图描摹；形状与比例为图上相对值，图纸日期与校园现状待核。';svg.append(note);
  return '<?xml version="1.0" encoding="UTF-8"?>\n'+new XMLSerializer().serializeToString(svg);
 }
 dispose(){this.observer.disconnect();this.svg.remove();}
}
