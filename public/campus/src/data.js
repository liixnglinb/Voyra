// Hand-traced in image pixels; building heights and facades are estimates.
import { placeInformation, researchDate } from './campus-info.js';
import { tracePlan } from './plan-data.js';
export const categories={study:{name:'教学科研',color:'#9caed7',short:'教'},public:{name:'公共空间',color:'#bdafd0',short:'公'},living:{name:'宿舍生活',color:'#a8be8c',short:'宿'},sport:{name:'运动场馆',color:'#d7b576',short:'体'}};
export const toWorld=([x,y])=>[(x-960)*.2,(y-633)*.2];
export const toPixel=([x,z])=>[x/.2+960,z/.2+633];
const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
const entries=[];
function add(id,name,cat,poly,height=12,extra={}){entries.push({id,name,category:cat,footprint:poly.map(toWorld),height,description:'位置和轮廓参照你提供的平面图人工描摹。高度、屋顶及立面为估算，尚未实测。',...extra});}
function block(id,name,cat,x,y,w,h,height=12,extra={}){add(id,name,cat,rect(x,y,w,h),height,extra);}
add('library','图书馆','public',[[1050,657],[1273,657],[1273,726],[1230,726],[1215,700],[1155,700],[1138,732],[1050,732]],20,{landmark:true,style:'library',description:'图示校园中轴北侧，南邻海园广场。依据原图轮廓重建；高度与建筑立面为估算。'});
add('zhiyuan','致远楼','study',[[1304,777],[1340,777],[1355,791],[1355,836],[1370,836],[1370,965],[1326,965],[1326,951],[1304,951]],17,{landmark:true});
add('boda','博达楼','study',[[310,470],[363,451],[365,469],[389,469],[389,438],[432,424],[432,466],[453,465],[453,439],[480,429],[482,407],[517,397],[517,490],[451,493],[435,480],[405,480],[405,500],[354,500],[354,514],[311,514]],15,{landmark:true});
add('chunhe','淳和楼','study',[[755,659],[937,659],[937,739],[841,739],[841,712],[797,712],[797,731],[755,731]],13);
add('yanggen','养根楼','study',[[974,658],[1005,658],[1005,715],[1030,715],[1003,739],[974,739]],14);
add('yifu','逸夫楼','public',[[303,649],[373,649],[373,704],[400,704],[400,655],[450,655],[469,688],[509,688],[509,719],[303,719]],13,{landmark:true});
add('gaoyun','高韵楼','study',[[1547,956],[1602,956],[1602,978],[1644,978],[1644,1023],[1574,1023],[1574,1008],[1547,1008]],13);
add('jiangcheng','匠成楼','study',[[821,895],[878,895],[878,976],[850,976],[850,962],[821,962]],13);
add('east-teaching','东侧教学区','study',[[1516,798],[1544,793],[1565,854],[1584,850],[1596,888],[1571,895],[1553,851],[1536,856]],11);
const blocks=[
 ['baiquan','百全楼','study',952,752,78,108,15,'tile'],['boxin','播馨楼','study',950,872,80,123,17,'tile'],['mingde','明德楼','study',950,1000,80,114,15,'tile'],
 ['xueer','学而楼','study',1384,890,32,85,14],['ganshu','甘澍楼','study',1383,764,32,78,14],['ruogu','若谷楼','study',1450,764,32,179,14],['yaoyun','雅韵楼','study',1450,1094,31,85,13],['biwu','碧梧楼','study',1381,1182,106,23,10],['chengde','成德楼','study',1272,1112,34,73,13],['shangxian','尚贤楼','public',1030,1184,119,23,9],['rende','仁德楼','study',1019,1115,30,66,12],['chuangke','创客广场','public',765,899,36,68,9],
 ['gym','体育馆','sport',653,300,128,87,12,'gym'],['sports-center','体育教学综合楼','sport',681,402,245,37,11],['shuyi','树艺楼','study',1094,387,34,78,13],['duowen','多闻楼','study',1097,468,33,61,13],['tongde','同德楼','study',1097,536,33,64,13],['zhiben','知本楼','study',1166,386,34,72,12],['qiangyi','强毅楼','study',1167,466,34,67,12],['tongxin','同心楼','study',1167,541,34,61,12],
 ['council-residence','市教委宿舍楼','living',968,474,28,122,11],['dorm-11','学生宿舍11（待核）','living',1211,381,34,65,14],['dorm-12','学生宿舍12','living',1212,454,33,76,14],['dorm-13','学生宿舍13','living',1280,378,33,77,14],['market','超市与服务点','living',1217,539,96,60,5],
 ['training-1','北侧实训楼（待核）','study',1343,387,48,51,12],['training-2','实验楼（待核）','study',1340,453,57,65,13],['training-3','南侧实训楼（待核）','study',1340,538,40,58,12],['engineering','工程教学楼（待核）','study',1409,458,54,51,12],['workshop','数控车间','study',1498,487,38,110,7],['workshop-west','工训车间（待核）','study',1405,551,70,39,7],
 ['yangguang-1','阳光公寓1','living',1598,379,36,104,16],['yangguang-3','阳光公寓3','living',1652,382,36,101,16],['yangguang-2','阳光公寓2','living',1708,382,36,101,16],['yangguang-5','阳光公寓5（待核）','living',1543,488,34,111,16],['yangguang-4','阳光公寓4','living',1651,492,36,108,16],['yangguang-6','阳光公寓6','living',1708,492,36,108,16],
 ['dorm-17','学生宿舍17','living',1285,663,34,72,15],['dorm-6','学生宿舍6','living',1338,663,32,72,15],['dorm-8','学生宿舍8','living',1391,660,33,76,15],['dorm-10','学生宿舍10','living',674,667,32,68,15],['dorm-5','学生宿舍5（待核）','living',721,667,29,68,15],
 ['dorm-nw-6','西北学生宿舍6','living',340,303,32,80,13],['dorm-nw-7','西北学生宿舍7','living',384,303,30,74,13],['guopei','国培楼','study',419,302,28,76,12],['laiguang-1','来光苑1栋','living',454,301,34,78,13],['laiguang-2','来光苑2栋','living',532,295,23,67,13],['laiguang-3','来光苑3栋','living',506,196,21,79,13],
 ['teacher-a2','教工宿舍A2','living',1477,126,27,77,11],['teacher-a3','教工宿舍A3','living',1317,78,24,69,11],['teacher-a5','教工宿舍A5','living',1260,76,24,61,11],['north-lab','北侧实验室','study',1458,55,29,60,8],['longke','隆科楼','study',1413,86,35,61,11],['sun-training','阳光驾校训练基地','public',1161,24,75,58,5],['gate','校门','public',1162,1187,69,16,4,'gate']
];
blocks.forEach(([id,name,cat,x,y,w,h,height,style])=>block(id,name,cat,x,y,w,h,height,{roof:style==='tile'?'tile':'slate',style:style||'academic',landmark:['gym','baiquan','boxin','gate'].includes(id)}));
for(const [i,x]of [605,654,707,766,819].entries())block('west-dorm-'+i,'西侧学生宿舍 '+(i+1),'living',x,765,32,92,14,{description:'位置参照原图。该组楼号较模糊，以组内顺序临时标记，需校方核对。'});
for(const [i,x]of [593,646,699].entries())block('sancai-'+(i+1),'三才苑'+(i+1)+'栋','living',x,895,33,96,14);
for(const [i,x]of [728,773,816,861,906].entries())block('wuyi-'+(i+1),'五义苑'+(i+1)+'栋','living',x,1026,28,87,15);
for(const [i,x]of [1272,1322,1372,1451].entries())block('sike-'+(i+1),'四科苑'+(i+1)+'栋','living',x,1010,29,86,15);
block('yangguang-east','阳光公寓东区（待核）','living',1771,383,24,217,14,{parts:[rect(1771,383,24,107),rect(1771,499,24,101),rect(1814,382,24,109),rect(1814,500,24,100),rect(1856,382,23,217)].map(p=>p.map(toWorld))});
add('nanfeng','南风苑住宅小区','living',rect(20,418,242,302),9,{landmark:true,parts:[rect(144,426,40,32),rect(210,398,36,29),rect(155,487,35,31),rect(216,460,35,32),rect(58,509,35,29),rect(211,535,37,31),rect(76,582,34,28),rect(157,575,33,29),rect(219,587,32,28),rect(8,642,32,60),rect(70,646,31,61),rect(130,646,31,61),rect(201,644,31,63),rect(302,532,39,66),rect(350,531,37,64)].map(p=>p.map(toWorld))});
block('haiyuan','海园广场','public',1041,756,237,230,.4,{kind:'plaza',landmark:true,description:'根据平面图重建的校园中心广场，西侧为百全楼与播馨楼，东侧为致远楼。'});
block('track-main','田径场','sport',658,471,277,118,.5,{kind:'track',landmark:true});
block('track-north','北侧田径场','sport',883,210,238,79,.5,{kind:'track'});
block('track-east','东北运动场','sport',1254,267,253,110,.5,{kind:'track',angle:.12});
block('basketball-west','西侧篮球场','sport',549,402,79,211,.3,{kind:'courts'});
block('basketball-south','篮球场','sport',897,896,41,75,.3,{kind:'courts'});
block('court-west','球场','sport',871,758,64,95,.3,{kind:'courts'});
block('huifeng','惠丰球场','sport',415,523,110,101,.3,{kind:'courts'});
export const campusBoundary=[[0,508],[190,370],[415,242],[540,183],[775,153],[880,175],[1178,190],[1238,207],[1210,235],[1450,261],[1590,280],[1869,299],[1906,367],[1904,644],[1587,651],[1493,752],[1551,783],[1617,819],[1671,947],[1658,1040],[1530,1045],[1550,1209],[1008,1210],[958,1121],[720,1121],[720,1016],[550,1016],[580,748],[0,738]];
export const northBoundary=[[780,23],[1595,12],[1558,227],[1506,213],[1237,177],[906,102],[822,60]];
export const roads=[
 {width:28,points:[[0,637],[300,637],[660,638],[1023,633],[1513,626],[1888,631],[1901,608],[1900,374]]},
 {width:20,points:[[0,735],[580,741],[1036,748],[1464,748],[1468,1157],[1491,1200]]},
 {width:19,points:[[579,294],[567,389],[540,413],[533,635],[537,716],[589,742],[585,1010],[948,1006],[1038,1005],[1249,1004],[1467,998]]},
 {width:16,points:[[1118,384],[961,384],[961,630]]},{width:16,points:[[1234,370],[1321,383],[1324,616]]},{width:14,points:[[1149,380],[1147,610]]},{width:16,points:[[1135,610],[1539,612]]},{width:17,points:[[1540,374],[1540,611]]},{width:15,points:[[1638,373],[1638,612]]},{width:14,points:[[1755,373],[1755,611]]},{width:14,points:[[1538,480],[1886,480]]},
 {width:17,points:[[744,747],[745,999],[745,1118]]},{width:14,points:[[592,875],[938,875]]},{width:16,points:[[936,748],[939,1115]]},{width:16,points:[[1036,747],[1036,1183],[1160,1183]]},{width:17,points:[[1286,747],[1284,997],[1256,1012],[1256,1183]]},{width:16,points:[[1429,749],[1430,998],[1430,1182]]},{width:18,points:[[1160,1004],[1161,1214]]},
 {width:14,points:[[8,620],[270,620],[272,453],[533,389]]},{width:14,points:[[155,411],[126,616],[125,731]]}
];
export const exteriorRoads=[{width:48,points:[[-60,400],[180,332],[407,207],[632,126],[790,118],[990,143],[1200,194],[1440,238],[1710,254],[1970,246]]},{width:48,points:[[-60,1240],[1970,1240]]}];
export const defaultProject=()=>tracePlan({version:1,school:'湖南人文科技学院',demo:false,traced:true,flat:true,informationDate:researchDate,referenceImage:'./campus-plan.jpg',mapImage:null,width:384,depth:253.4,buildings:structuredClone(entries).map(b=>placeInformation[b.id]?{...b,description:placeInformation[b.id].summary,category:b.id==='chunhe'?'living':b.id==='mingde'?'public':b.category}:b)});
export const demoProject=defaultProject;
export const featureIds=['library','zhiyuan','haiyuan','baiquan','gym','track-main','gate'];
export function validateProject(p){
 if(!p||p.version!==1||typeof p.school!=='string'||p.school.length>100||!Array.isArray(p.buildings)||p.buildings.length>500)throw new Error('不是有效的校园项目文件。');
 for(const k of ['width','depth'])if(!Number.isFinite(p[k])||p[k]<5||p[k]>1000)throw new Error('地图尺寸无效。');
 if(p.mapImage!==null&&(typeof p.mapImage!=='string'||!/^data:image\/(png|jpeg|webp);base64,/.test(p.mapImage)||p.mapImage.length>24000000))throw new Error('底图无效。');
 const ids=new Set();
 for(const b of p.buildings){
  if(!b||typeof b.id!=='string'||ids.has(b.id)||typeof b.name!=='string'||b.name.length>80||!Object.hasOwn(categories,b.category)||!Number.isFinite(b.height)||b.height<.1||b.height>150)throw new Error('建筑信息无效。');
  if(b.parts&&(!Array.isArray(b.parts)||b.parts.length>30))throw new Error('建筑分组无效。');
  for(const poly of [b.footprint,...(b.parts||[])])if(!Array.isArray(poly)||poly.length<3||poly.length>100||poly.some(pt=>!Array.isArray(pt)||pt.length!==2||pt.some(v=>!Number.isFinite(v)||Math.abs(v)>1000)))throw new Error('建筑轮廓无效。');
  b.description=typeof b.description==='string'?b.description.slice(0,500):'';ids.add(b.id);
  if(b.plan!==undefined){
   if(!b.plan||typeof b.plan!=='object'||Array.isArray(b.plan))throw new Error('建筑文字设置无效。');
   for(const k of ['x','y','size'])if(b.plan[k]!==undefined&&(!Number.isFinite(b.plan[k])||Math.abs(b.plan[k])>30000||(k==='size'&&(b.plan[k]<6||b.plan[k]>80))))throw new Error('建筑文字位置或字号无效。');
   for(const k of ['vertical','hide','uncertain'])if(b.plan[k]!==undefined&&typeof b.plan[k]!=='boolean')throw new Error('建筑文字方向无效。');
   if(b.plan.text!==undefined&&(typeof b.plan.text!=='string'||b.plan.text.length>100))throw new Error('建筑文字内容无效。');
   if(b.plan.lines!==undefined&&(!Array.isArray(b.plan.lines)||b.plan.lines.length>4||b.plan.lines.some(v=>typeof v!=='string'||v.length>40)))throw new Error('建筑多列文字无效。');
  }
  if(b.angle!==undefined&&!Number.isFinite(b.angle))throw new Error('场地旋转角度无效。');
 }
 p.traced=p.traced===true;
 return p;
}
