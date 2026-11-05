import { calculatePlan, shiftDate } from './nutrition.js';

const MEAL_IDS = new Set(['breakfast','lunch','dinner','snack']);
const validId = value => typeof value === 'string' && value.length > 0 && value.length <= 200;
const number = (value, min, max) => typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
const validDate = value => {
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
 const date=new Date(`${value}T00:00:00Z`);
 return !Number.isNaN(date.getTime())&&date.toISOString().slice(0,10)===value;
};
const fail = message => {throw new Error(`备份格式有误：${message}`);};

export function mealForTime(date = new Date()) {
 const minutes=date.getHours()*60+date.getMinutes();
 if(minutes>=300&&minutes<630)return 'breakfast';
 if(minutes>=630&&minutes<870)return 'lunch';
 if(minutes>=870&&minutes<1020)return 'snack';
 if(minutes>=1020&&minutes<1260)return 'dinner';
 return 'snack';
}

function validateFood(food, categories) {
 if(!food||typeof food!=='object'||!validId(food.id)||typeof food.name!=='string'||!food.name.trim()||food.name.length>200||!categories.has(food.category))fail('食物资料不完整');
 if(!number(food.kcal,0,1000)||!['p','c','f'].every(k=>number(food[k],0,100))||food.p+food.c+food.f>100.5)fail(`食物“${food.name}”的营养数值不正确`);
 if(!number(food.portion,1,3000)||typeof food.unit!=='string'||food.unit.length>200||typeof food.en!=='string'||food.en.length>300)fail(`食物“${food.name}”的份量不正确`);
 if(typeof food.img!=='string'||food.img.length>1500000||!(/^(assets\/foods\/[A-Za-z0-9_.-]+\.(jpg|png|webp))$/i.test(food.img)||/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(food.img)))fail(`食物“${food.name}”的图片格式不支持`);
}
function validateEntry(entry, categories) {
 if(!entry||typeof entry!=='object'||!validId(entry.id)||!MEAL_IDS.has(entry.meal)||!number(entry.grams,1,3000))fail('餐次或食物份量不正确');
 if(entry.copiedFrom!==undefined&&(typeof entry.copiedFrom!=='string'||!entry.copiedFrom.length||entry.copiedFrom.length>240))fail('复制记录标识不正确');
 validateFood(entry.food,categories);
}
function validateBackup(raw, categories) {
 if(!raw||typeof raw!=='object'||raw.app!=='shiwei'||raw.version!==1||!raw.days||typeof raw.days!=='object'||Array.isArray(raw.days)||!Array.isArray(raw.favorites)||!Array.isArray(raw.customFoods)||!Array.isArray(raw.weights))fail('请选择拾味导出的 JSON 备份');
 if(raw.profile!==null&&raw.profile!==undefined){try{calculatePlan(raw.profile);}catch{fail('个人计划不正确');}}
 for(const [date,day] of Object.entries(raw.days)){
  if(!validDate(date)||!day||typeof day!=='object'||!Array.isArray(day.entries)||!number(day.water,0,10000))fail('日期或饮水记录不正确');
  const ids=new Set();for(const entry of day.entries){validateEntry(entry,categories);if(ids.has(entry.id))fail('同一天存在重复记录');ids.add(entry.id);}
 }
 if(!raw.favorites.every(validId))fail('收藏列表不正确');
 const ids=new Set();for(const food of raw.customFoods){validateFood(food,categories);if(ids.has(food.id))fail('自定义食物存在重复标识');ids.add(food.id);}
 for(const weight of raw.weights)if(!weight||!validId(weight.id)||!validDate(weight.date)||!number(weight.value,30,300))fail('体重记录不正确');
}

/** Validate first, then build a complete merge without mutating either input. */
export function mergeBackup(current, raw, categories) {
 validateBackup(raw,new Set(categories));
 const next=structuredClone(current),summary={entries:0,foods:0,weights:0,favorites:0,conflicts:0,profile:false};
 for(const [date,incoming] of Object.entries(raw.days)){
  if(!Object.hasOwn(next.days,date)){next.days[date]=structuredClone(incoming);summary.entries+=incoming.entries.length;continue;}
  const existing=next.days[date],byId=new Map(existing.entries.map(e=>[e.id,e]));
  for(const entry of incoming.entries){const prior=byId.get(entry.id);if(!prior){const copy=structuredClone(entry);existing.entries.push(copy);byId.set(copy.id,copy);summary.entries++;}else if(JSON.stringify(prior)!==JSON.stringify(entry))summary.conflicts++;}
  if(existing.water!==incoming.water)summary.conflicts++;
 }
 const favoriteSet=new Set(next.favorites);
 for(const id of raw.favorites)if(!favoriteSet.has(id)){favoriteSet.add(id);next.favorites.push(id);summary.favorites++;}
 const foods=new Map(next.customFoods.map(f=>[f.id,f]));
 for(const food of raw.customFoods){const prior=foods.get(food.id);if(!prior){const copy=structuredClone(food);next.customFoods.push(copy);foods.set(copy.id,copy);summary.foods++;}else if(JSON.stringify(prior)!==JSON.stringify(food))summary.conflicts++;}
 const weights=new Map(next.weights.map(w=>[w.date,w]));
 for(const weight of raw.weights){const prior=weights.get(weight.date);if(!prior){const copy=structuredClone(weight);next.weights.push(copy);weights.set(copy.date,copy);summary.weights++;}else if(prior.value!==weight.value)summary.conflicts++;}
 next.weights.sort((a,b)=>a.date.localeCompare(b.date));
 if(!next.profile&&raw.profile){next.profile=structuredClone(raw.profile);summary.profile=true;}
 else if(next.profile&&raw.profile&&JSON.stringify(next.profile)!==JSON.stringify(raw.profile))summary.conflicts++;
 return {state:next,summary};
}

export function copyYesterdayMeal(days, date, meal, newId) {
 if(!validDate(date)||!MEAL_IDS.has(meal))throw new Error('日期或餐次不正确');
 const previous=shiftDate(date,-1),source=(days[previous]?.entries||[]).filter(e=>e.meal===meal);
 const existing=new Set((days[date]?.entries||[]).map(e=>e.copiedFrom).filter(Boolean));
 return source.filter(e=>!existing.has(`${previous}:${meal}:${e.id}`)).map(e=>({...structuredClone(e),id:newId(),copiedFrom:`${previous}:${meal}:${e.id}`}));
}
