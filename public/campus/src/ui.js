import { schoolDialog } from './information-ui.js';
import { filters } from './map-categories.js';

const paths={
 campus:'M3 21V10l6-3v14M9 21V3l7 4v14M16 21V11l5 3v7M6 12v2m0 3v1m6-11v2m0 3v2m0 3v1m7-2v2M2 21h20',
 search:'m21 21-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
 arrow:'m9 6 6 6-6 6',back:'m15 6-6 6 6 6',close:'m6 6 12 12M6 18 18 6',plus:'M12 5v14M5 12h14',minus:'M5 12h14',
 home:'m3 10 9-7 9 7M5 9v12h14V9M9 21v-7h6v7',
 layers:'m12 3 10 5-10 5L2 8l10-5M2 12l10 5 10-5M2 16l10 5 10-5',
 flat:'m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2V5m6-2v16m6-14v16',
 cube:'m12 3 9 5v9l-9 5-9-5V8l9-5m0 10v9M3 8l9 5 9-5M7 5l10 6',
 help:'M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2-3 4m.1 3h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
 upload:'M12 16V3m-5 5 5-5 5 5M4 15v5a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-5',
 download:'M12 3v13m-5-5 5 5 5-5M4 16v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4',
 focus:'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 edit:'m16 3 5 5-12 12-6 1 1-6L16 3m-2 2 5 5',label:'M3 5h12l7 7-7 7H3V5m4 7h.01',
 mouse:'M12 3v7m-7 0a7 7 0 0 1 14 0v4a7 7 0 0 1-14 0v-4',list:'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
 sport:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20m-9 6 18 8M3 16 21 8M8 3q8 9 0 18m8-18q-8 9 0 18',
 grid:'M3 3h7v7H3V3m11 0h7v7h-7V3M3 14h7v7H3v-7m11 0h7v7h-7v-7',
 pin:'M12 22s8-8 8-13a8 8 0 1 0-16 0c0 5 8 13 8 13m3-13a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 tools:'M14 6a5 5 0 0 0-6 6l-6 6a2.8 2.8 0 0 0 4 4l6-6a5 5 0 0 0 6-6l-4 3-3-3 3-4',
 folder:'M3 7h7l2 2h9v11H3V7m0 0V4h7l2 3',
};
export const icon=name=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]||paths.campus}"/></svg>`;
export const categoryIcon={study:'campus',public:'layers',living:'home',sport:'sport'};

export function shell(categories){return `
 <nav class="app-rail" aria-label="主要功能">
  <div class="rail-brand" title="人文校园">${icon('campus')}</div>
  <div class="rail-main">
   <button class="rail-button active" id="nav-map" aria-label="校园全景" aria-current="page" title="校园全景"><small>01</small>${icon('flat')}<span>地图</span></button>
   <button class="rail-button" id="nav-search" aria-label="地点查询" title="地点查询"><small>02</small>${icon('search')}<span>地点</span></button>
   <button class="rail-button" id="nav-reference" aria-label="查看校园原图" title="查看校园原图"><small>03</small>${icon('flat')}<span>原图</span></button>
   <button class="rail-button" id="nav-tools" aria-label="项目工具" title="项目工具"><small>04</small>${icon('tools')}<span>工具</span></button>
  </div>
  <div class="rail-foot"><span class="edition-pill">2026 EDITION</span><span class="rail-mark">A LITTLE CLOSER TO CAMPUS</span></div>
 </nav>
 <header class="app-header">
  <div class="brand"><span class="brand-kicker"><i></i>HUHST<sup>®</sup></span><div class="brand-name">湖南人文科技学院<span>二维校园导览</span></div></div>
  <div class="header-right"><span class="location-tag">${icon('pin')}湖南 · 娄底</span><span class="header-divider"></span><button class="header-action school-info-button" id="school-info" aria-label="学校资料" title="学校资料">${icon('campus')}<span>学校资料</span></button><button class="header-action" id="reference-header" aria-label="原图对照">${icon('flat')}<span>原图对照</span></button><button class="help-button" id="help" aria-label="使用说明" title="使用说明">${icon('help')}</button></div>
 </header>
 <main class="workspace">
  <div class="sidebar-backdrop" id="sidebar-backdrop" hidden></div>
  <aside class="sidebar" id="sidebar" aria-label="校园建筑查询">
   <div class="explorer-heading"><div><div class="eyebrow">湖南人文科技学院</div><h1>校园地图<span class="title-dot">.</span></h1></div><button id="mobile-close" class="icon-button mobile-close" aria-label="关闭地点列表">${icon('close')}</button></div>
   <p class="sidebar-intro">查找地点，点击建筑查看资料。</p>
   <label class="search">${icon('search')}<input id="search" type="search" placeholder="搜索名称、用途或别名" aria-label="搜索校园建筑" autocomplete="off"/><kbd>⌕</kbd></label>
   <div class="filter-row" id="filters" aria-label="建筑类别">${Object.entries(filters).map(([k,c])=>`<button class="filter ${k==='all'?'active':''}" data-filter="${k}" aria-pressed="${k==='all'}" style="--category-color:${c.color}"><span>${c.name}</span></button>`).join('')}</div>
   <div class="quick-heading"><span>从这里出发</span><span>START HERE</span></div>
   <div class="quick-places" id="quick-places"><button data-place="library"><span class="quick-symbol blue">${icon('layers')}</span>图书馆</button><button data-place="haiyuan"><span class="quick-symbol green">${icon('pin')}</span>海园广场</button><button data-place="track-main"><span class="quick-symbol orange">${icon('sport')}</span>田径场</button></div>
   <div class="list-heading"><span>校园地点</span><strong id="count" aria-live="polite"></strong></div>
   <div id="building-list" class="building-list"></div>
   <div class="sidebar-bottom"><button id="reference-sidebar" class="reference-button"><span class="reference-thumb"></span><span><strong>校园平面图</strong><small>对照原图，认识校园</small></span>${icon('arrow')}</button><div class="source-line"><span id="demo-badge">按平面图重建</span><button id="tools-shortcut">项目工具 ${icon('arrow')}</button></div></div>
  </aside>
  <article class="detail-pane" id="detail" hidden aria-label="建筑详情"></article>
  <section id="stage" class="stage" aria-label="校园地图">
   <button id="mobile-toggle" class="mobile-toggle" aria-label="校园地点" aria-controls="sidebar" aria-expanded="false">${icon('search')}<span>搜索校园地点</span></button>
   <div class="scene-title"><span class="scene-tag">按校园平面图重绘<span class="touch-hint"> · 双指放大看楼名</span></span><h2>校园平面导览</h2><p id="map-subtitle">建筑形状、相对大小与文字依照原图</p><div id="map-state" class="map-state" hidden><button id="draw-building">${icon('plus')}标绘建筑</button></div></div>
   <div class="view-switch map-status"><span>2D 平面地图</span><strong id="zoom-level">100%</strong></div>
   <div class="map-controls" aria-label="地图视角控制"><div class="zoom-group"><button id="zoom-in" title="放大" aria-label="放大">${icon('plus')}</button><button id="zoom-out" title="缩小" aria-label="缩小">${icon('minus')}</button></div><button id="reset-view" title="回到全景" aria-label="回到全景">${icon('home')}</button><button id="toggle-labels" class="active" title="显示或隐藏建筑名称" aria-label="显示建筑名称" aria-pressed="true">${icon('label')}</button></div>
   <div class="draw-toolbar" id="draw-toolbar" hidden><div class="draw-title">${icon('edit')}标绘建筑轮廓</div><p>沿建筑边缘逐点点击，至少 3 个点。<br><span id="draw-count">已标记 0 个点</span></p><div><button id="finish-draw" class="primary" disabled>完成轮廓 ↵</button><button id="undo-point" class="secondary" disabled>撤销一点</button><button id="cancel-draw" class="text-action">取消</button></div></div>
   <div class="compass" aria-hidden="true"><span class="plan-orientation">上方与原图一致</span></div>
   <div class="map-footer"><div><div class="legend">${Object.values(categories).map(c=>`<span class="legend-item"><i style="background:${c.color}"></i>${c.name}</span>`).join('')}</div><div class="scene-caption" id="scene-caption">基于所提供平面图描摹 · 非测绘模型</div></div><div class="gesture">${icon('mouse')}<span>拖动平移 <b>·</b> 滚轮或双指缩放</span></div></div>
   <div class="loading" id="loading"><div><div class="loader"></div><strong>正在展开校园</strong><span>下一处风景，即将抵达</span></div></div>
  </section>
 </main>
 <dialog id="reference-dialog" class="wide-dialog"><div class="modal-header"><div><div class="eyebrow">SOURCE DRAWING</div><h2>校园平面图</h2><p>对照原图，核对建筑与道路的位置。</p></div><button class="icon-button" data-close="reference-dialog" aria-label="关闭原图">${icon('close')}</button></div><div class="reference-image"><img src="./campus-plan.jpg" alt="用户提供的湖南人文科技学院校园平面图，作为建筑位置与轮廓的描摹依据"/></div><p class="reference-note">原图由你提供，图纸年代与校园现状仍需核对。二维地图按图描摹建筑形状和相对大小；未标名或模糊文字保留待核。</p></dialog>
 <dialog id="tools-dialog"><div class="modal-content"><div class="modal-header"><div><div class="eyebrow">YOUR CAMPUS WORKSPACE</div><h2>项目工具</h2></div><button class="icon-button" data-close="tools-dialog" aria-label="关闭项目工具">${icon('close')}</button></div><p class="modal-intro">完善校园资料，保存你的地图成果。</p><div class="tool-grid"><button id="export-svg">${icon('download')}<strong>导出二维地图</strong><span>可用于网页的清晰 SVG</span></button><button id="export-project">${icon('download')}<strong>导出项目</strong><span>保存建筑与地图资料</span></button><button id="import-project">${icon('folder')}<strong>打开项目</strong><span>继续上次的地图成果</span></button><button id="enable-edit">${icon('edit')}<strong>标绘建筑</strong><span>沿底图补充新的建筑</span></button><button id="import-map">${icon('upload')}<strong>导入其他底图</strong><span>用 JPG、PNG 或 WebP 开始</span></button></div><div class="tools-foot"><button id="demo-reset" class="text-action">恢复学校布局</button><span>更改仅在当前页面保留，离开前请导出。</span></div></div></dialog>
 <dialog id="help-dialog"><div class="modal-content"><div class="modal-header"><div><div class="eyebrow">A LITTLE HELP</div><h2>开始探索校园</h2></div><button class="icon-button" data-close="help-dialog" aria-label="关闭使用说明">${icon('close')}</button></div><div class="help-step"><span>01</span><div><h3>拖动与缩放，阅读地图</h3><p>鼠标拖动平移、滚轮缩放；手机单指拖动、双指缩放。“回到全景”恢复整张平面图。</p></div></div><div class="help-step"><span>02</span><div><h3>找到你想去的地方</h3><p>搜索名称或按类别筛选，点击列表或二维建筑轮廓查看资料。快捷入口可直接聚焦图书馆、海园广场和田径场。</p></div></div><div class="help-step"><span>03</span><div><h3>对照原图，完善资料</h3><p>打开“原图”核对布局。“工具”中可标绘、导出和打开项目；建筑详情中可编辑资料。</p></div></div><div class="help-footer">图形与文字依据用户提供的平面图描摹；原图未注明实际比例尺及日期，不能据图推定实际尺寸或现状。模糊名称标为待核；修改后请导出项目保存。</div></div></dialog>
 <dialog id="edit-dialog"><form id="edit-form" class="modal-content"><div class="modal-header"><div><div class="eyebrow">PLACE INFORMATION</div><h2 id="edit-title">建筑信息</h2></div><button type="button" class="icon-button" data-close="edit-dialog" aria-label="关闭建筑编辑">${icon('close')}</button></div><div class="form-row"><label for="building-name">建筑名称</label><input id="building-name" required maxlength="80" autocomplete="off"/></div><div class="form-columns"><div class="form-row"><label for="building-category">建筑类别</label><select id="building-category">${Object.entries(categories).map(([k,c])=>`<option value="${k}">${c.name}</option>`).join('')}</select></div></div><p class="field-note">建筑大小使用图上比例，不填写未经测量的实际尺寸。</p><div class="form-row"><label for="building-description">建筑介绍</label><textarea id="building-description" rows="3" maxlength="500" placeholder="填写已知的建筑用途和介绍"></textarea></div><div class="form-actions"><button type="button" id="delete-building" class="danger">删除建筑</button><button type="submit" class="primary">保存建筑</button></div></form></dialog>
 ${schoolDialog(icon)}
 <input id="map-file" type="file" accept="image/png,image/jpeg,image/webp" hidden/><input id="project-file" type="file" accept="application/json,.json" hidden/><div id="toast" class="toast" role="status" hidden></div>
`;}

export function footprintPreview(b){
 const polygons=b.parts||[b.footprint],all=polygons.flat();
 const xs=all.map(p=>p[0]),zs=all.map(p=>p[1]),minX=Math.min(...xs),minZ=Math.min(...zs),w=Math.max(...xs)-minX,d=Math.max(...zs)-minZ,scale=Math.min(160/(w||1),90/(d||1));
 const paths=polygons.map(p=>p.map(([x,z])=>`${((x-minX)*scale+(200-w*scale)/2).toFixed(2)},${((z-minZ)*scale+(132-d*scale)/2-4).toFixed(2)}`).join(' '));
 return `<svg class="footprint-svg" viewBox="0 0 200 132" role="img" aria-label="按原图描摹的建筑轮廓"><defs><pattern id="plan-grid" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M12 0H0v12" fill="none" stroke="currentColor" opacity=".11" stroke-width=".6"/></pattern></defs><rect width="200" height="132" fill="url(#plan-grid)"/>${paths.map(p=>`<polygon points="${p}" class="plan-shadow" transform="translate(0,6)"/><polygon points="${p}" class="plan-surface"/>`).join('')}</svg>`;
}
