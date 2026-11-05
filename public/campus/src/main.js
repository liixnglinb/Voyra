import { CampusMap2D } from './map-2d.js';
import { categories, demoProject, validateProject } from './data.js';
import { shell, icon, categoryIcon, footprintPreview } from './ui.js';
import { infoFor, searchPlace } from './campus-info.js';
import { buildingResearch } from './information-ui.js';
import {mapCategory,filters} from './map-categories.js';

const esc = value => String(value).replace(/[&<>"']/g, ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
let project=demoProject(), selected=null, filter='all', query='', scene, points=[], dirty=false, busy=false;
const $ = id => document.getElementById(id);
$('app').innerHTML = shell(categories);
document.querySelector('.brand').insertAdjacentHTML('afterbegin',`<span class="brand-emblem" aria-hidden="true">${icon('campus')}</span>`);
const sidebar=$('sidebar'),stage=$('stage');
sidebar.prepend(document.querySelector('.app-header'));
stage.append($('nav-tools'));
$('nav-tools').classList.add('advanced-gear');$('nav-tools').setAttribute('aria-label','高级工具');$('nav-tools').title='高级工具';
const fold=document.createElement('button');fold.id='collapse-sidebar';fold.className='panel-fold';fold.setAttribute('aria-label','收起导览面板');fold.innerHTML=icon('close');document.querySelector('.header-right').append(fold);
const quick=$('quick-places');quick.insertAdjacentHTML('beforeend','<button data-place="mingde"><span class="quick-symbol orange">'+icon('campus')+'</span>明德楼</button>');
const quickDetails=document.createElement('details');quickDetails.className='quick-section';quickDetails.open=true;quick.parentNode.insertBefore(quickDetails,quick);quickDetails.innerHTML='<summary>精选地标</summary>';quickDetails.append(quick);document.querySelector('.quick-heading').remove();
const listView=document.createElement('div');listView.className='sidebar-list-view';
for(const child of [...sidebar.children])if(!child.classList.contains('app-header'))listView.append(child);
sidebar.append(listView,$('detail'));
stage.insertAdjacentHTML('beforeend','<div id="route-panel" class="route-panel" hidden><div><strong>两点直线示意</strong><button id="clear-route" aria-label="清除路线">×</button></div><p id="route-text"></p><small>非实际步行路线，暂无可用比例尺计算时间。</small></div>');
let routeStart=null,routeEnd=null;

let toastTimer;
function toast(message) { clearTimeout(toastTimer);const host=document.querySelector('dialog[open]')||$('app');host.append($('toast'));$('toast').textContent=message;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,5500); }
function errorMessage(e){ return e instanceof Error ? e.message : '操作失败，请重试。'; }
function renderList() {
  const list=project.buildings.filter(b=>(filter==='all'||mapCategory(b)===filter)&&searchPlace(project,b,query));
  $('count').textContent=`${list.length} 处`;
  $('count').setAttribute('aria-label',`${list.length} 个结果，共 ${project.buildings.length} 个地点`);
  $('building-list').innerHTML=list.length ? list.map(b=>`<button class="building-row ${selected===b.id?'active':''}" data-id="${esc(b.id)}" aria-pressed="${selected===b.id}" style="--building-color:${categories[b.category].color}"><span class="building-icon">${icon(categoryIcon[b.category])}</span><span class="building-name"><strong>${esc(b.name)}</strong><small>${esc(infoFor(project,b)?.use||categories[b.category].name)}</small></span><span class="row-locate">${icon('arrow')}</span></button>`).join('') : `<div class="empty">${icon('search')}<strong>${project.buildings.length?'暂时没有找到':'底图已准备好'}</strong><span>${project.buildings.length?'试试其他名称或切换类别':'从项目工具开始标绘建筑'}</span></div>`;
}
function selectBuilding(id, focus=false) {
  selected=id;
  const b=project.buildings.find(b=>b.id===id);
  scene?.select(id);
  renderList();
  $('detail').hidden=!b;
  listView.hidden=!!b;
  sidebar.classList.toggle('showing-detail',!!b);
  if(b)setMobile(true);
  syncPanels();
  if(!b)return;
  const c=categories[b.category];
  $('detail').style.setProperty('--place-color',c.color);
  $('detail').innerHTML=`<div class="detail-navigation"><button id="back-detail" class="back-button">${icon('back')}地点列表</button><button class="icon-button" id="close-detail" aria-label="关闭建筑详情">${icon('close')}</button></div><div class="detail-scroll"><div class="place-category">${icon(categoryIcon[b.category])}${c.name}</div><h2>${esc(b.name)}</h2><div class="place-outline">${footprintPreview(b)}<span>原图描摹 · 建筑轮廓</span></div><div class="place-facts"><div><span>地点类别</span><strong>${c.name}</strong></div><div><span>位置依据</span><strong>${project.traced?'校园平面图':'当前项目'}</strong></div></div><h3 class="place-about">认识这里</h3><p class="place-description">${esc(b.description||'尚未填写建筑介绍，可以补充已知的用途与位置资料。')}</p>${buildingResearch(project,b)}</div><div class="detail-actions"><button class="primary" id="focus-building">${icon('focus')}聚焦建筑</button><button class="secondary" id="reference-detail">${icon('flat')}原图对照</button><div class="route-actions"><button id="route-start">设为起点</button><button id="route-end">设为终点</button></div><button class="edit-link" id="edit-building">${icon('edit')}编辑建筑资料</button></div>`;
  $('route-start').onclick=()=>{routeStart=b.id;updateRoute();};
  $('route-end').onclick=()=>{routeEnd=b.id;updateRoute();};
  $('close-detail').onclick=()=>selectBuilding(null);
  $('back-detail').onclick=()=>{selectBuilding(null);if(mobileMedia.matches)setMobile(true);};
  $('focus-building').onclick=()=>scene?.focus(b.id);
  $('edit-building').onclick=()=>editBuilding(b.id);
  $('reference-detail').onclick=()=>$('reference-dialog').showModal();
  if(focus)scene?.focus(id);
}
async function renderProject(home=false) {
  $('loading').hidden=false;
  try {
    if(scene) await scene.load(project);
    if(home)scene?.home();
    $('demo-badge').textContent=project.traced?'按平面图重建':'自定义项目';
    $('map-subtitle').textContent=project.traced?'依据原图重绘 · 建筑形状、比例与文字':'自定义二维底图 · 可标绘完善';
    $('scene-caption').textContent=project.traced?'建筑位置与相对比例按图描摹；原图年代与实况待核':'自定义二维地图 · 比例尚未校准';
    $('map-state').hidden=project.traced||!scene;
    renderList();selectBuilding(selected);scene?.setFilter(filter);updateRoute();
  } finally { $('loading').hidden=true; }
}
const mobileMedia=matchMedia('(max-width: 700px)');
function updateRoute(){
 const start=project.buildings.find(b=>b.id===routeStart),end=project.buildings.find(b=>b.id===routeEnd);
 $('route-panel').hidden=!start&&!end;$('route-text').textContent=(start?.name||'选择起点')+' → '+(end?.name||'选择终点');scene?.setRoute(routeStart,routeEnd);
}
$('clear-route').onclick=()=>{routeStart=null;routeEnd=null;updateRoute();};
function syncPanels(){const open=sidebar.classList.contains('open');sidebar.inert=!open;sidebar.setAttribute('aria-hidden',String(!open));$('sidebar-backdrop').hidden=true;}
function setMobile(open){sidebar.classList.toggle('open',open);sidebar.classList.toggle('closed',!open);$('mobile-toggle').setAttribute('aria-expanded',open);syncPanels();}
mobileMedia.addEventListener('change',()=>setMobile(!mobileMedia.matches));
setMobile(!mobileMedia.matches);
$('collapse-sidebar').onclick=()=>setMobile(false);
$('search').oninput=e=>{query=e.target.value;renderList();};
$('quick-places').onclick=e=>{const place=e.target.closest('[data-place]');if(!place)return;resetFilters();selectBuilding(place.dataset.place,true);};
$('filters').onclick=e=>{
  const b=e.target.closest('[data-filter]');if(!b)return;
  filter=b.dataset.filter;scene?.setFilter(filter);
  $('filters').querySelectorAll('button').forEach(el=>{el.classList.toggle('active',el===b);el.setAttribute('aria-pressed',el===b);});renderList();
};
$('building-list').onclick=e=>{const b=e.target.closest('[data-id]');if(b)selectBuilding(b.dataset.id,true);};
$('help').onclick=()=>$('help-dialog').showModal();
$('school-info').onclick=()=>$('school-dialog').showModal();
$('school-dialog').addEventListener('click',e=>{
 const button=e.target.closest('[data-info-place]');if(!button)return;
 if(!project.buildings.some(b=>b.id===button.dataset.infoPlace)){toast('当前项目没有这个地点，请恢复学校布局后查看。');return;}
 $('school-dialog').close();resetFilters();renderList();selectBuilding(button.dataset.infoPlace,true);
});
$('reference-header').onclick=$('reference-sidebar').onclick=()=>$('reference-dialog').showModal();
$('nav-reference').onclick=()=>$('reference-dialog').showModal();
$('nav-tools').onclick=$('tools-shortcut').onclick=()=>$('tools-dialog').showModal();
$('nav-map').onclick=()=>{cancelDraw();resetFilters();selectBuilding(null);scene?.home();setMobile(false);};
$('nav-search').onclick=()=>{selectBuilding(null);setMobile(true);$('search').focus();};
$('sidebar-backdrop').onclick=()=>setMobile(false);
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>$(b.dataset.close).close());
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}}));
$('mobile-toggle').onclick=()=>setMobile(!$('sidebar').classList.contains('open'));
$('mobile-close').onclick=()=>setMobile(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape')setMobile(false);});


$('zoom-in').onclick=()=>scene?.zoom(1.2);$('zoom-out').onclick=()=>scene?.zoom(1/1.2);
$('reset-view').onclick=()=>{cancelDraw();scene?.home();};
$('toggle-labels').onclick=()=>{if(!scene)return;scene.showLabels=!scene.showLabels;$('toggle-labels').classList.toggle('active',scene.showLabels);$('toggle-labels').setAttribute('aria-pressed',scene.showLabels);$('toggle-labels').setAttribute('aria-label',scene.showLabels?'切换为悬停显示名称':'显示常驻建筑名称');$('toggle-labels').title=scene.showLabels?'切换为悬停显示名称':'显示常驻建筑名称';};

function resetFilters(){query='';filter='all';$('search').value='';scene?.setFilter('all');$('filters').querySelectorAll('button').forEach(b=>{const on=b.dataset.filter==='all';b.classList.toggle('active',on);b.setAttribute('aria-pressed',on);});}
async function replaceProject(next, altered=true) {
  const previous=project;
  cancelDraw();selected=null;routeStart=null;routeEnd=null;resetFilters();project=next;updateRoute();
  try {await renderProject(true);dirty=altered;$('tools-dialog').close();}
  catch(e){project=previous;await renderProject(true);throw e;}
}
$('import-map').onclick=()=>$('map-file').click();
$('map-file').onchange=async e=>{
  const file=e.target.files?.[0];e.target.value='';if(!file||busy)return;
  if(!['image/png','image/jpeg','image/webp'].includes(file.type)){toast('请选择 JPG、PNG 或 WebP 图片。');return;}
  if(file.size>15*1024*1024){toast('图片请控制在 15 MB 以内。');return;}
  busy=true;
  try {
    const image=await createImageBitmap(file);
    if(image.width<50||image.height<50){image.close();throw new Error('图片尺寸太小，请提供清晰的校园平面图。');}
    const ratio=Math.min(1,3072/Math.max(image.width,image.height));
    const canvas=document.createElement('canvas');canvas.width=Math.round(image.width*ratio);canvas.height=Math.round(image.height*ratio);
    const ctx=canvas.getContext('2d');ctx.fillStyle='#f8f6ef';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);image.close();
    const scale=240/Math.max(canvas.width,canvas.height);
    await replaceProject({version:1,school:project.school,demo:false,mapImage:canvas.toDataURL('image/webp',0.94),width:Math.max(5,canvas.width*scale),depth:Math.max(5,canvas.height*scale),buildings:[]});
    setMobile(false);toast('平面图已导入。点击“标绘建筑”，沿楼栋轮廓逐点点击。');
  }catch(e){toast(errorMessage(e));}finally{busy=false;}
};
$('export-svg').onclick=()=>{
 if(!scene)return;const blob=new Blob([scene.exportSVG()],{type:'image/svg+xml;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='湖南人文科技学院-二维校园地图.svg';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);toast('二维地图已导出为 SVG，可直接用于网页展示。');
};
$('export-project').onclick=()=>{
  if(busy){toast('请等待底图处理完成后再导出。');return;}
  const blob=new Blob([JSON.stringify(project,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='校园地图项目.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);dirty=false;toast('项目数据已导出，可通过“打开项目”恢复。');
};
$('import-project').onclick=()=>$('project-file').click();
$('project-file').onchange=async e=>{
  const file=e.target.files?.[0];e.target.value='';if(!file||busy)return;
  if(file.size>30*1024*1024){toast('项目文件超过 30 MB，无法打开。');return;}
  busy=true;try{await replaceProject(validateProject(JSON.parse(await file.text())),false);toast('校园项目已打开。');}catch(e){toast(errorMessage(e));}finally{busy=false;}
};
$('demo-reset').onclick=async()=>{if(busy)return;if(dirty){toast('请先导出当前修改，再恢复学校布局。');return;}try{await replaceProject(demoProject(),false);}catch(e){toast(errorMessage(e));}};

function updateDraw(){scene?.drawPoints(points);$('draw-count').textContent=`已标记 ${points.length} 个点`;$('finish-draw').disabled=points.length<3;$('undo-point').disabled=!points.length;}
function cancelDraw(){points=[];scene?.setDrawing(false);$('draw-toolbar').hidden=true;}
$('draw-building').onclick=()=>{if(!scene||busy)return;selected=null;selectBuilding(null);points=[];scene.setDrawing(true);updateDraw();$('draw-toolbar').hidden=false;};
$('enable-edit').onclick=()=>{$('tools-dialog').close();setMobile(false);$('draw-building').click();};
$('cancel-draw').onclick=cancelDraw;
$('undo-point').onclick=()=>{points.pop();updateDraw();};

function polygonError(p) {
  const area=Math.abs(p.reduce((sum,a,i)=>{const b=p[(i+1)%p.length];return sum+a[0]*b[1]-b[0]*a[1];},0))/2;
  if(area<4)return '轮廓太小，请放大底图后重新标绘。';
  const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++) {
    if(j===i+1||(i===0&&j===p.length-1))continue;
    const a=p[i],b=p[(i+1)%p.length],c=p[j],d=p[(j+1)%p.length];
    if(cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0)return '轮廓边缘发生交叉，请撤销并重新标绘。';
  }
  return null;
}
let editingId=null,newFootprint=null;
function editBuilding(id,footprint=null) {
  editingId=id;newFootprint=footprint;
  const b=project.buildings.find(b=>b.id===id);
  $('edit-title').textContent=b?'编辑建筑':'添加校园建筑';
  $('building-name').value=b?.name||'';$('building-category').value=b?.category||'study';$('building-description').value=b?.description||'';$('delete-building').hidden=!b;
  $('edit-dialog').showModal();
}
$('finish-draw').onclick=()=>{
  if(points.length<3)return;
  const error=polygonError(points);if(error){toast(error);return;}
  const footprint=points.map(p=>p.map(v=>Math.round(v*100)/100));cancelDraw();editBuilding(null,footprint);
};
$('edit-form').onsubmit=async e=>{
  e.preventDefault();if(busy)return;
  const name=$('building-name').value.trim();if(!name){$('building-name').focus();return;}
  const b={...project.buildings.find(b=>b.id===editingId),id:editingId||crypto.randomUUID(),name,category:$('building-category').value,height:project.buildings.find(b=>b.id===editingId)?.height||1,description:$('building-description').value.trim(),plan:{...project.buildings.find(b=>b.id===editingId)?.plan,text:name,hide:false,...(project.buildings.find(b=>b.id===editingId)?.name!==name?{lines:undefined}:{})},footprint:newFootprint||project.buildings.find(b=>b.id===editingId)?.footprint};
  if(!b.footprint)return;
  const next=structuredClone(project),index=next.buildings.findIndex(item=>item.id===b.id);
  if(index<0)next.buildings.push(b);else next.buildings[index]=b;
  try {
    validateProject(next);project=next;dirty=true;$('edit-dialog').close();await renderProject();selectBuilding(b.id);scene?.focus(b.id);toast('建筑已保存到当前页面。离开前请导出项目。');
  }catch(e){toast(errorMessage(e));}
};
$('delete-building').onclick=async()=>{
  project.buildings=project.buildings.filter(b=>b.id!==editingId);selected=null;dirty=true;$('edit-dialog').close();await renderProject();toast('建筑已从当前项目移除。');
};
document.addEventListener('keydown',e=>{if(!scene?.drawing||e.target.matches('input,textarea,select'))return;if(e.key==='Escape'){cancelDraw();e.preventDefault();}if(e.key==='Enter'){e.preventDefault();$('finish-draw').click();}});
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});

try {
  scene=new CampusMap2D($('stage'),{onSelect:id=>selectBuilding(id,!!id&&mobileMedia.matches),onDraw:p=>{if(points.length>=100){toast('一个轮廓最多 100 个点。');return;}if(points.length && Math.hypot(p[0]-points.at(-1)[0],p[1]-points.at(-1)[1])<0.4)return;points.push(p);updateDraw();},onError:message=>toast(message)});
  await renderProject(true);
} catch(e) {
  $('loading').hidden=true;
  const error=document.createElement('div');error.className='map-error';
  error.innerHTML='<div><h2>地图暂时未能载入</h2><p>请刷新页面重试。你仍可在地点列表中查询建筑资料。</p></div>';
  $('stage').append(error);renderList();console.error(e);
}
