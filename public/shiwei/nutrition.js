export const MEALS = [
  { id: 'breakfast', name: '早餐', en: 'BREAKFAST', icon: 'sunrise', share: .25, time: '美好一天，从早餐开始' },
  { id: 'lunch', name: '午餐', en: 'LUNCH', icon: 'sun', share: .35, time: '为午后积蓄一点能量' },
  { id: 'dinner', name: '晚餐', en: 'DINNER', icon: 'moon', share: .3, time: '认真吃饭，好好收尾' },
  { id: 'snack', name: '加餐', en: 'SNACK', icon: 'apple', share: .1, time: '给生活加一点小满足' },
];
export function dateKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
}
export function shiftDate(key, days) { const d = new Date(key + 'T12:00:00'); d.setDate(d.getDate() + days); return dateKey(d); }
export function nutrients(food, grams) { const n = Number(grams) / 100; return { kcal: food.kcal * n, p: food.p * n, c: food.c * n, f: food.f * n }; }
export function sumEntries(entries = []) { return entries.reduce((sum, e) => { const n = nutrients(e.food, e.grams); for (const key of Object.keys(sum)) sum[key] += n[key]; return sum; }, { kcal: 0, p: 0, c: 0, f: 0 }); }
export function calculatePlan(profile) {
  const { height, weight, age, sex, activity, goal } = profile;
  if (![height,weight,age,activity].every(Number.isFinite) || height < 120 || height > 230 || weight < 30 || weight > 300 || age < 18 || age > 100 || ![1.2,1.375,1.55,1.725].includes(activity) || !['male','female'].includes(sex) || !['lose','gain','maintain'].includes(goal)) throw new Error('请填写有效的成人身体信息');
  if (profile.special) throw new Error('孕期、哺乳期或需特殊饮食的人群，请由专业人员制定计划；仍可使用食物记录。');
  const bmi = weight / ((height / 100) ** 2);
  if (goal === 'lose' && bmi < 18.5) throw new Error('当前体重偏低，暂不生成减脂计划。请选择维持或咨询专业人员。');
  const bmr = 10 * weight + 6.25 * height - 5 * age + (sex === 'male' ? 5 : -161);
  const tdee = bmr * activity;
  const kcal = Math.max(Math.ceil(bmr / 10) * 10, Math.round(tdee * (goal === 'lose' ? .85 : goal === 'gain' ? 1.1 : 1) / 10) * 10);
  const p = Math.round(Math.min(weight * (goal === 'gain' ? 1.6 : goal === 'lose' ? 1.4 : 1.2), kcal * .3 / 4));
  const f = Math.round(kcal * .28 / 9);
  const c = Math.round((kcal - p * 4 - f * 9) / 4);
  return { kcal, p, c, f, bmr: Math.round(bmr), tdee: Math.round(tdee), bmi: +bmi.toFixed(1) };
}
export const DEFAULT_PLAN = { kcal: 2000, p: 100, c: 265, f: 60 };
