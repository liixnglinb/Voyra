export const filters={all:{name:'全部',color:'#64748b'},study:{name:'教学科研',color:'#60a5fa'},public:{name:'公共空间',color:'#a78bfa'},living:{name:'宿舍生活',color:'#34d399'},sport:{name:'运动场馆',color:'#fbbf24'}};
export function mapCategory(b){
 if(b.category==='sport')return 'sport';
 if(['library','haiyuan','yushi','chuangke','gate'].includes(b.id))return 'public';
 if(/^(teacher-|nanfeng|sancai-|wuyi-|sike-|dorm-|west-dorm-|yangguang-|laiguang-|council-residence)/.test(b.id)||b.category==='living')return 'living';
 return 'study';
}
export const clusters=[
 {id:'sancai',name:'三才苑（1–3栋）',prefix:'sancai-'},
 {id:'wuyi',name:'五义苑（1–5栋）',prefix:'wuyi-'},
 {id:'sike',name:'四科苑（1–4栋）',prefix:'sike-'},
 {id:'yangguang',name:'阳光公寓（1–6栋）',prefix:'yangguang-',exclude:['yangguang-east']},
];
export const coreIds=new Set(['mingde','boxin','baiquan','library','zhiyuan','yanggen','gym']);
