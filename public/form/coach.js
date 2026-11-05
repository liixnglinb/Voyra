// FORM illustrated coach: connected, tapered anatomy and fixed-length two-bone chains.
const PI=Math.PI,rad=a=>a*PI/180;
const pt=(x,y)=>({x,y}),add=(a,b)=>pt(a.x+b.x,a.y+b.y),sub=(a,b)=>pt(a.x-b.x,a.y-b.y),mul=(a,t)=>pt(a.x*t,a.y*t),len=a=>Math.hypot(a.x,a.y),unit=a=>mul(a,1/(len(a)||1)),perp=a=>pt(-a.y,a.x),lerp=(a,b,t)=>a+(b-a)*t;
const polar=(length,angle)=>pt(Math.cos(rad(angle))*length,Math.sin(rad(angle))*length);
const str=p=>`${p.x.toFixed(2)},${p.y.toFixed(2)}`;
export function solveChain(root,target,a,b,bend=1){const delta=sub(target,root),d=Math.max(.01,Math.min(len(delta),a+b-.001)),u=unit(delta),end=add(root,mul(u,d)),along=(a*a-b*b+d*d)/(2*d),height=Math.sqrt(Math.max(0,a*a-along*along)),joint=add(add(root,mul(u,along)),mul(perp(u),height*bend));return [root,joint,end];}
const fk=(origin,angle,flex,a=33,b=30)=>{const elbow=add(origin,polar(a,angle));return [origin,elbow,add(elbow,polar(b,angle+flex))];};
export function coachPose(type='squat',p=0){const variant=type;if(type==='goblet')type='squat';if(type==='hammercurl')type='curl';if(type==='singlecalf')type='calf';
 p=Math.max(0,Math.min(1,p));let hip=pt(160,146),shoulder=pt(160,84),front=true,face=1,legs=null,arms=null,headAngle=0,seated=false,feet=[pt(138,244),pt(182,244)],shoulderWidth=23,hipWidth=12;
 if(['bench','row','pushup','plank','hinge','squat','lunge','bridge','birddog','deadbug','sideplank','legcurl','wrist','seatedrow','seatedcalf','ankle','facepull'].includes(type))front=false;
 if(type==='bench'){hip=pt(130,166);shoulder=pt(194,166);headAngle=90;feet=[pt(103,244),pt(130,244)];seated=true;}
 if(type==='row'||type==='rearfly'){hip=pt(124,151);shoulder=pt(177,118);feet=[pt(112,244),pt(163,244)];front=type==='rearfly';}
 if(type==='hinge'){hip=pt(157-19*p,146+9*p);shoulder=add(hip,polar(62,lerp(-90,-30,p)));feet=[pt(150,244),pt(180,244)];}
 if(type==='squat'){hip=pt(154-26*p,146+48*p);shoulder=add(hip,polar(62,lerp(-90,-68,p)));feet=[pt(158,244),pt(181,244)];}
 if(type==='lunge'){hip=pt(160,155+35*p);shoulder=add(hip,pt(0,-62));feet=[pt(105,244),pt(222,240)];}
 if(type==='pushup'){const angle=lerp(-20,-8,p),anchor=pt(50,244),n=perp(unit(polar(1,angle)));hip=add(anchor,polar(97.9,angle));shoulder=add(hip,polar(64,angle));headAngle=angle+90;feet=[add(anchor,mul(n,-5)),add(anchor,mul(n,5))];}
 if(type==='plank'){const anchor=pt(50,244),n=perp(unit(polar(1,-14)));hip=add(anchor,polar(97.9,-14));shoulder=add(hip,polar(64,-14));feet=[add(anchor,mul(n,-5)),add(anchor,mul(n,5))];}
 if(type==='birddog'){hip=pt(126,196);shoulder=pt(188,196);headAngle=80;feet=[pt(82,242),pt(lerp(94,30,p),lerp(242,196,p))];}
 if(type==='deadbug'){hip=pt(171,219);shoulder=pt(109,219);headAngle=-90;feet=[pt(212,154),pt(lerp(224,255,p),lerp(169,215,p))];}
 if(type==='bridge'){shoulder=pt(103,223);hip=add(shoulder,polar(64,lerp(-3,-38,p)));headAngle=-90;feet=[pt(228,244),pt(246,244)];}
 if(type==='sideplank'){hip=pt(144,218);shoulder=pt(202,199);headAngle=60;feet=[pt(92,244),pt(111,244)];}
 if(['wrist','legcurl','seatedcalf','seatedrow','press','pulldown'].includes(type)){hip=pt(140,155);shoulder=pt(140,93);seated=true;feet=[pt(187,244),pt(207,244)];}
 if(type==='legcurl')feet=[pt(lerp(218,127,p),lerp(218,242,p)),pt(lerp(234,145,p),lerp(223,244,p))];
 if(type==='seatedcalf'){hip=pt(140,163);shoulder=pt(175,115);}if(type==='seatedcalf')feet=[pt(187,244-12*p),pt(207,244-12*p)];
 if(type==='ankle'){hip=pt(109,167);shoulder=pt(95,107);feet=[pt(215,217),pt(242,226-9*p)];seated=true;}
 if(variant==='singlecalf')feet[1]=pt(185,205);if(type==='calf'){hip.y-=12*p;shoulder.y-=12*p;feet=feet.map(f=>pt(f.x,f.y-12*p));}
 if(type==='march'){hip.y-=2*Math.sin(p*PI);shoulder.y-=2*Math.sin(p*PI);feet=[pt(138,244),pt(182+12*p,244-47*p)];}
 if(type==='bandwalk'){hip.y+=6;shoulder.y+=6;feet=[pt(131,244),pt(191+26*p,244)];}
 const axis=unit(sub(shoulder,hip)),side=perp(axis);if(!front){shoulderWidth=5;hipWidth=5;}
 const S=[add(shoulder,mul(side,-shoulderWidth)),add(shoulder,mul(side,shoulderWidth))],H=[add(hip,mul(side,-hipWidth)),add(hip,mul(side,hipWidth))];
 if(!legs){if(type==='deadbug')legs=[solveChain(H[0],feet[0],49,49,-1),solveChain(H[1],feet[1],49,49,-1)];else if(type==='bridge')legs=[solveChain(H[0],feet[0],49,49,-1),solveChain(H[1],feet[1],49,49,-1)];else if(type==='birddog')legs=[solveChain(H[0],feet[0],49,49,-1),solveChain(H[1],feet[1],49,49,-1)];else if(type==='lunge')legs=[solveChain(H[0],feet[0],49,49,1),solveChain(H[1],feet[1],49,49,1)];else if(type==='squat'||type==='hinge')legs=[solveChain(H[0],feet[0],49,49,-1),solveChain(H[1],feet[1],49,49,-1)];else if(type==='bench')legs=[solveChain(H[0],feet[0],49,49,1),solveChain(H[1],feet[1],49,49,1)];else if(seated)legs=[solveChain(H[0],feet[0],49,49,-1),solveChain(H[1],feet[1],49,49,-1)];else legs=[solveChain(H[0],feet[0],49,49,front?1:-1),solveChain(H[1],feet[1],49,49,-1)];}
 const normal=()=>[fk(S[0],104,-6),fk(S[1],76,6)];arms=normal();
 if(type==='curl'){arms=[fk(S[0],98,lerp(-5,-138,p)),fk(S[1],82,lerp(5,138,p))];}
 if(type==='raise'){arms=[fk(S[0],lerp(104,180,p),-8),fk(S[1],lerp(76,0,p),8)];}
 if(type==='roll'){arms=[fk(add(S[0],pt(-2*p,-4*p)),105,-6),fk(add(S[1],pt(2*p,-4*p)),75,6)];}
 if(type==='press'){arms=[fk(S[0],lerp(165,258,p),lerp(105,12,p)),fk(S[1],lerp(15,-78,p),lerp(-105,-12,p))];}
 if(type==='bench'){arms=S.map((s,i)=>solveChain(s,pt(s.x-4,lerp(159,106,p)),33,30,1));}
 if(type==='pushup'){arms=S.map((s,i)=>solveChain(s,pt(213+i*10,244),33,30,1));}
 if(type==='plank'){arms=S.map((s,i)=>[s,add(s,polar(33,95)),add(add(s,polar(33,95)),polar(30,25))]);}
 if(type==='row'){arms=S.map(s=>solveChain(s,pt(lerp(s.x+6,s.x-22,p),lerp(s.y+61,s.y+23,p)),33,30,1));}
 if(type==='seatedrow'){arms=S.map(s=>solveChain(s,pt(lerp(s.x+60,s.x+10,p),s.y+29),33,30,-1));}
 if(type==='fly'){arms=[solveChain(S[0],pt(lerp(77,153,p),lerp(113,125,p)),33,30,1),solveChain(S[1],pt(lerp(243,167,p),lerp(113,125,p)),33,30,-1)];}
 if(type==='rearfly'){arms=[solveChain(S[0],pt(lerp(S[0].x,S[0].x-58,p),lerp(S[0].y+61,S[0].y-1,p)),33,30,1),solveChain(S[1],pt(lerp(S[1].x,S[1].x+58,p),lerp(S[1].y+61,S[1].y-1,p)),33,30,-1)];}
 if(type==='pulldown'){arms=[fk(S[0],lerp(245,145,p),lerp(10,125,p)),fk(S[1],lerp(295,35,p),lerp(-10,-125,p))];}
 if(type==='pullup'){const lift=32*p;hip=add(hip,pt(0,-lift));shoulder=add(shoulder,pt(0,-lift));for(let i=0;i<2;i++){S[i]=add(S[i],pt(0,-lift));H[i]=add(H[i],pt(0,-lift));legs[i]=legs[i].map(v=>add(v,pt(0,-lift)));}arms=[solveChain(S[0],pt(122,25),33,30,1),solveChain(S[1],pt(198,25),33,30,-1)];}
 if(type==='facepull'){arms=[solveChain(S[0],pt(lerp(217,174,p),lerp(89,70,p)),33,30,1),solveChain(S[1],pt(lerp(225,184,p),lerp(91,72,p)),33,30,-1)];}
 if(type==='pushdown'){arms=[fk(S[0],82,lerp(-92,4,p)),fk(S[1],82,lerp(-92,4,p))];}
 if(type==='wrist'){arms=S.map((s,i)=>solveChain(s,pt(186+i*9,150),33,30,-1));}
 if(type==='hinge'){arms=S.map(s=>fk(s,92,-3));}
 if(type==='squat'){arms=S.map(s=>solveChain(s,pt(s.x+53,s.y+9),33,30,1));}
 if(type==='deadbug'){arms=[solveChain(S[0],pt(lerp(109,49,p),lerp(150,206,p)),33,30,1),solveChain(S[1],pt(117,154),33,30,-1)];}
 if(type==='birddog'){arms=[solveChain(S[0],pt(195,243),33,30,-1),solveChain(S[1],pt(lerp(205,246,p),lerp(241,157,p)),33,30,-1)];}
 if(type==='bridge'){arms=S.map((s,i)=>solveChain(s,pt(161+i*8,238),33,30,1));}
 if(type==='sideplank'){const a=S[0],e=add(a,polar(33,95));arms=[[a,e,add(e,polar(30,25))],fk(S[1],-80,-8)];}
 if(type==='scap'){arms=S.map(s=>solveChain(s,pt(s.x+lerp(59,51,p),s.y+15),33,30,-1));}
 if(type==='march'){arms=[fk(S[0],104,-80*p),fk(S[1],76,80*p)];}
 if(variant==='goblet')arms=S.map(s=>solveChain(s,add(shoulder,pt(25,18)),33,30,1));if(type==='seatedcalf')arms=S.map((s,i)=>solveChain(s,pt(195+i*8,175),33,30,1));const headDirection=front?pt(0,-1):unit(sub(shoulder,hip));let neck=add(shoulder,mul(headDirection,11)),head=add(neck,mul(headDirection,19));if(type==='bridge'){neck=pt(88,220);head=pt(71,217);}if(type==='deadbug'){neck=pt(94,217);head=pt(77,214);}
 return {variant,type,p,hip,shoulder,S,H,legs,arms,neck,head,headAngle,front,face,seated};
}
const q=(p)=>`${p.x.toFixed(2)} ${p.y.toFixed(2)}`;
function tapered(a,b,r1,r2){const d=sub(b,a),u=unit(d),n=perp(u),a1=add(a,mul(n,r1)),a2=add(a,mul(n,-r1)),b1=add(b,mul(n,r2)),b2=add(b,mul(n,-r2)),c1=add(add(a,mul(d,.45)),mul(n,r1*1.18)),c2=add(add(a,mul(d,.45)),mul(n,-r1*1.18));return `M${q(a1)} Q${q(c1)} ${q(b1)} Q${q(add(b,mul(u,r2*.5)))} ${q(b2)} Q${q(c2)} ${q(a2)} Q${q(add(a,mul(u,-r1*.6)))} ${q(a1)}Z`;}
function torso(s){const d=sub(s.hip,s.shoulder),u=unit(d),n=perp(u),sw=s.front?24:16,hw=s.front?15:13;const a=add(s.shoulder,mul(n,sw)),b=add(s.hip,mul(n,hw)),c=add(s.hip,mul(n,-hw)),e=add(s.shoulder,mul(n,-sw));return `M${q(a)} C${q(add(a,mul(d,.22)))} ${q(add(b,mul(d,-.3)))} ${q(b)} Q${q(add(s.hip,mul(u,8)))} ${q(c)} C${q(add(c,mul(d,-.3)))} ${q(add(e,mul(d,.2)))} ${q(e)} Q${q(add(s.shoulder,mul(u,-9)))} ${q(a)}Z`;}
let sequence=0;
function scene(s,gear,uid){const nodes=[];const path=(d,fill,extra={})=>nodes.push({tag:'path',attrs:{d,fill,...extra}}),circle=(p,r,fill,extra={})=>nodes.push({tag:'circle',attrs:{cx:p.x,cy:p.y,r,fill,...extra}}),line=(a,b,color,width=2)=>path(`M${q(a)}L${q(b)}`,'none',{stroke:color,'stroke-width':width,'stroke-linecap':'round'});const skin=`url(#${uid}-skin)`,shirt=`url(#${uid}-shirt)`,shorts=`url(#${uid}-shorts)`;
 const dark='#28463f',sole='#e7e6da';
 // Equipment is drawn behind the athlete. Both anchor points stay attached to the hands.
 if(s.seated||s.type==='bench'){const y=s.type==='bench'?184:173,x=s.type==='bench'?99:113,w=s.type==='bench'?155:84;path(`M${x} ${y}h${w}v9H${x}Z`,'#556e60');path(`M${x+10} ${y+9}v49h5v-49M${x+w-15} ${y+9}v49h5v-49`,'#90a08e');if(s.type!=='bench'&&s.type!=='seatedrow')path(`M${x-4} ${y-77}h7v77h-7Z`,'#81967e');}
 if(['pulldown','pullup'].includes(s.type)){path('M82 245V25h158v220h-7V32H89v213Z','#a0ad99');line(pt(109,25),pt(211,25),'#344d40',6);}
 if(['facepull','pushdown','seatedrow'].includes(s.type)){path('M268 28h9v218h-9Z','#9baa92');line(s.arms[1][2],pt(270,s.type==='seatedrow'?121:35),'#849778',1.3);}
 // Far side is slightly darker, creating depth without doubling the whole body.
 function leg(chain,index){const [h,k,a]=chain;path(tapered(h,k,s.front?13:12,9),index?'#bc8d6c':skin);path(tapered(k,a,8,4.5),index?'#bd916f':skin);path(tapered(h,add(h,mul(sub(k,h),.48)),s.front?14:14,11),shorts);line(add(h,pt(0,3)),add(add(h,mul(sub(k,h),.48)),pt(0,-2)),'#f1b28b',1);const toeY=['calf','seatedcalf'].includes(s.type)?249:a.y+6,tx=a.x+(s.front?(index?13:-13):17);path(`M${a.x-7} ${a.y-4}Q${a.x} ${a.y-6} ${a.x+6} ${a.y-2}L${tx} ${toeY-4}Q${tx+4} ${toeY} ${tx} ${toeY+2}H${a.x-7}Z`,dark);line(pt(Math.min(a.x-6,tx),toeY+2),pt(Math.max(a.x+5,tx),toeY+2),sole,2);}
 function arm(chain,index){const [a,e,h]=chain;path(tapered(a,e,8,6.2),index?'#bd8c69':skin);path(tapered(e,h,6.3,3.8),index?'#c39776':skin);circle(e,5.5,index?'#c79a77':'#d5a782');let d=unit(sub(h,e));if(s.type==='wrist'){const angle=-s.p*.7;d=pt(d.x*Math.cos(angle)-d.y*Math.sin(angle),d.x*Math.sin(angle)+d.y*Math.cos(angle));}const n=perp(d),end=add(h,mul(d,8));path(`M${q(add(h,mul(n,4)))}Q${q(add(end,mul(n,4)))} ${q(add(end,mul(d,3)))}Q${q(add(end,mul(n,-4)))} ${q(add(h,mul(n,-4)))}L${q(add(h,mul(d,-2)))}Z`,index?'#c79772':skin);line(add(h,mul(d,3)),add(end,mul(d,1)),'#aa7858',.65);line(add(a,pt(-1,-2)),add(e,pt(-1,-2)),index?'#d6ad87':'#f1c8a5',1.1);}
 leg(s.legs[1],1);arm(s.arms[1],1);leg(s.legs[0],0);
 path(tapered(s.shoulder,s.neck,8,6),skin);path(torso(s),shirt);
 const chest=add(s.shoulder,mul(sub(s.hip,s.shoulder),.28)),waist=add(s.shoulder,mul(sub(s.hip,s.shoulder),.85));line(add(chest,pt(s.front?-11:-6,0)),add(waist,pt(s.front?-7:-4,0)),'#59756b',1.2);
 path(tapered(s.hip,add(s.hip,mul(unit(sub(s.hip,s.shoulder)),9)),s.front?17:15,s.front?16:15),shorts);
 const head=s.head,rot=s.front?0:['bridge','deadbug'].includes(s.type)?-90:(Math.atan2(s.shoulder.y-s.hip.y,s.shoulder.x-s.hip.x)*180/PI+90),headTransform=`translate(${head.x} ${head.y}) rotate(${rot})${s.type==='bench'?' scale(-1 1)':''}`;
 const facePath='M-10-12Q-11-20 0-21Q12-20 12-9L16-3Q17 0 12 1L11 9Q8 16 0 15L-8 10Q-12 2-10-12Z';
 path(facePath,skin,{transform:headTransform});
 path('M-10-8Q-16-18-7-23Q1-28 10-21L12-13Q4-16-2-11L-5-3-9-3Z','#283d35',{transform:headTransform});
 if(s.front){path('M-5-4h2m7 0h2M0-2l-1 5h3M-3 8q3 2 6 0','none',{stroke:'#916d53','stroke-width':.8,transform:`translate(${head.x} ${head.y})`});}
 else{path('M7-5h2M5 8h5','none',{stroke:'#946e53','stroke-width':.8,transform:headTransform});circle(add(head,pt(-7,0)),2.7,'#c19270');}
 arm(s.arms[0],0);
 if(gear==='band'&&s.type==='bandwalk')path(`M${q(s.legs[0][1])}L${q(s.legs[1][1])}`,'none',{stroke:'#df6948','stroke-width':5});
 if(gear==='band'&&s.type==='ankle')for(const chain of s.arms)line(chain[2],s.legs[1][2],'#c87952',2);
 if(gear==='dumbbell'){(s.variant==='goblet'?[s.arms[0]]:s.arms).forEach((a,i)=>{const hand=a[2],angle=s.variant==='hammercurl'||s.variant==='goblet'?90:s.type==='wrist'?-35*s.p:s.type==='curl'?0:20;path('M-13-2h26v4h-26ZM-15-10h6v20h-6ZM9-10h6v20H9Z',i?'#526359':'#334c40',{transform:`translate(${hand.x} ${hand.y}) rotate(${angle})`});line(pt(hand.x-9,hand.y-7),pt(hand.x-9,hand.y+7),'#8fa18c',.8);});}
 if(gear==='barbell'&&s.type==='bench'){const h=s.arms[0][2];path(`M${h.x-40} ${h.y-1}h80v3h-80ZM${h.x-35} ${h.y-13}h7v27h-7ZM${h.x+28} ${h.y-13}h7v27h-7Z`,'#3c5247');}
 if(gear==='barbell'&&s.type==='bridge'){const h=s.hip;path(`M${h.x-29} ${h.y}h58m-24-13v26m-11-26v26`,'none',{stroke:'#4c6250','stroke-width':5});}
 if(['pulldown','pullup'].includes(s.type)){line(s.arms[0][2],s.arms[1][2],'#354e41',4);if(s.type==='pulldown')line(add(s.arms[0][2],mul(sub(s.arms[1][2],s.arms[0][2]),.5)),pt(161,25),'#899c7b',1);}
 return nodes;
}
function serializeNode(n,i){return `<${n.tag} data-coach-node="${i}" ${Object.entries(n.attrs).map(([k,v])=>`${k}="${v}"`).join(' ')}/>`;}
function definitions(uid){return `<defs><linearGradient id="${uid}-skin" x1="0" y1="0" x2="1" y2=".3"><stop stop-color="#edc4a0"/><stop offset=".55" stop-color="#d8aa82"/><stop offset="1" stop-color="#b98765"/></linearGradient><linearGradient id="${uid}-shirt" x1="0" x2="1"><stop stop-color="#213c35"/><stop offset=".45" stop-color="#406459"/><stop offset="1" stop-color="#1d3c33"/></linearGradient><linearGradient id="${uid}-shorts" x1="0" x2="1"><stop stop-color="#d77d53"/><stop offset=".6" stop-color="#ed9c70"/><stop offset="1" stop-color="#b45d3f"/></linearGradient></defs>`;}
export function movement(type='squat',gear='body',progress=.6,{labels=false}={}){const uid='coach-'+(++sequence),s=coachPose(type,progress),nodes=scene(s,gear,uid);return `<svg class="movement-svg coach-svg" data-coach-id="${uid}" viewBox="${['bench'].includes(type)?'58 72 235 205':['deadbug','pushup','plank','birddog'].includes(type)?'12 116 288 160':type==='bridge'?'29 96 253 180':'51 0 226 280'}" role="img" aria-label="人体动作演示插画">${definitions(uid)}<ellipse cx="161" cy="254" rx="91" ry="7" fill="#5f7456" opacity=".1"/><path d="M31 253h258" stroke="#a9b69d" stroke-width=".7"/>${nodes.map(serializeNode).join('')}${labels?'<text x="25" y="275" class="svg-caption">人体比例插画 · 关节路径示意</text>':''}</svg>`;}
export function updateMovement(root,type,gear,progress){const svg=root?.querySelector('svg[data-coach-id]');if(!svg)return;const nodes=scene(coachPose(type,progress),gear,svg.dataset.coachId),drawn=svg.querySelectorAll('[data-coach-node]');for(let i=0;i<nodes.length;i++){const el=drawn[i];if(!el)continue;for(const [key,value] of Object.entries(nodes[i].attrs)){const text=String(value);if(el.getAttribute(key)!==text)el.setAttribute(key,text);}}svg.dataset.phase=String(progress.toFixed(3));}
export function cycleAt(elapsed,speed=1){const time=(elapsed*speed)%5400;const ease=t=>t*t*(3-2*t);if(time<350)return {phase:0,label:'准备',progress:time/5400};if(time<1950)return {phase:ease((time-350)/1600),label:'发力',progress:time/5400};if(time<2450)return {phase:1,label:'顶端停顿',progress:time/5400};if(time<4950)return {phase:1-ease((time-2450)/2500),label:'控制还原',progress:time/5400};return {phase:0,label:'调整呼吸',progress:time/5400};}
