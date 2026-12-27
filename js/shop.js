// קטלוג החנות וכללי הרצף. בלי גישה למסך, כדי שאפשר יהיה לבדוק ב-node.
export const MAX_SHIELDS = 3, REPAIR_DAYS = 3, BOOST_LESSONS = 3;
export const SHOP = [
  { id: 'shield', kind: 'use', cost: 60, t: 'מגן רצף', d: 'פספסת יום? המגן נכנס לפעולה לבד והרצף נשמר. מגן אחד לכל יום.' },
  { id: 'boost', kind: 'use', cost: 50, t: 'נקודות כפולות', d: 'שלושת השיעורים הבאים נותנים פי 2 נקודות לחנות.' },
  { id: 'repair', kind: 'use', cost: 120, t: 'תיקון רצף', d: 'מחזיר רצף שנשבר בשלושת הימים האחרונים.' },
  { id: 'glasses', kind: 'wear', slot: 'face', cost: 60, t: 'משקפי שמש' },
  { id: 'bow', kind: 'wear', slot: 'neck', cost: 60, t: 'עניבת פרפר' },
  { id: 'bigote', kind: 'wear', slot: 'face', cost: 80, t: 'שפם' },
  { id: 'party', kind: 'wear', slot: 'head', cost: 80, t: 'כובע מסיבה' },
  { id: 'sombrero', kind: 'wear', slot: 'head', cost: 120, t: 'סומבררו' },
  { id: 'phones', kind: 'wear', slot: 'head', cost: 150, t: 'אוזניות' },
  { id: 'cape', kind: 'wear', slot: 'neck', cost: 200, t: 'גלימת גיבור' },
  { id: 'crown', kind: 'wear', slot: 'head', cost: 400, t: 'כתר זהב' },
  { id: 'rojo', kind: 'skin', cost: 100, t: 'אדום', c: '#a92238' },
  { id: 'verde', kind: 'skin', cost: 100, t: 'ירוק', c: '#146b45' },
  { id: 'morado', kind: 'skin', cost: 100, t: 'סגול', c: '#5a34b0' },
  { id: 'noche', kind: 'skin', cost: 180, t: 'לילה', c: '#2b3350' },
];
export const shopItem = Object.fromEntries(SHOP.map(x => [x.id, x]));

const empty = () => ({ xp: 0, sec: 0, n: 0, ok: 0, bad: 0 });
// יום עם מגן מחבר את הרצף אבל לא מוסיף לו
export function streakAt(days, key, from) {
  let n = 0;
  for (let o = from; ; o--) { const d = days[key(o)]; if (d?.xp) n++; else if (!d?.sh) return n; }
}
export const streakOf = (days, key) => streakAt(days, key, days[key(0)]?.xp ? 0 : -1);

// סוגר ימים שפוספסו מאז התרגול האחרון. מחזיר כמה מגנים נוצלו.
export function settle(S, key) {
  let gap = 0; while (gap < 400 && !S.days[key(-1 - gap)]?.xp && !S.days[key(-1 - gap)]?.sh) gap++;
  if (!gap || gap >= 400) return 0;
  const last = key(-1 - gap); if (S.broke?.last === last) { S.broke.gap = gap; return 0; } // כבר נשבר: מגן לא פועל לאחור
  if (S.shields >= gap) { fill(S, key, -1 - gap, gap); S.shields -= gap; return gap; }
  S.broke = { last, gap, n: streakAt(S.days, key, -1 - gap) };
  return 0;
}
function fill(S, key, last, gap) { for (let i = 1; i <= gap; i++) S.days[key(last + i)] = { ...empty(), ...S.days[key(last + i)], sh: 1 }; }

// אפשר לתקן רצף של יומיים ומעלה, אם היום הראשון שפוספס היה בשלושת הימים האחרונים
export function canRepair(S, key) {
  const b = S.broke; if (!b || b.n < 2) return 0;
  return lastOf(b, key) ? b.n : 0;
}
const lastOf = (b, key) => { for (let o = -2; o >= -1 - REPAIR_DAYS; o--) if (key(o) === b.last) return o; return 0; };
function repair(S, key) { fill(S, key, lastOf(S.broke, key), S.broke.gap); S.broke = null; }
// למה אי אפשר לקנות עכשיו ('' = אפשר)
export function blocked(S, it, key) {
  if (it.kind !== 'use' && S.own[it.id]) return 'own';
  if (it.id === 'shield' && S.shields >= MAX_SHIELDS) return 'יש לך את המקסימום';
  if (it.id === 'boost' && S.boost > 0) return 'כבר פעיל';
  if (it.id === 'repair' && !canRepair(S, key)) return 'אין רצף לתקן';
  return S.pts < it.cost ? it.cost - S.pts === 1 ? 'חסרה עוד נקודה' : `חסרות עוד ${it.cost - S.pts}` : '';
}
export function buy(S, id, key) {
  const it = Object.hasOwn(shopItem, id) && shopItem[id]; if (!it || blocked(S, it, key)) return false;
  S.pts -= it.cost;
  if (id === 'shield') S.shields++; else if (id === 'boost') S.boost = BOOST_LESSONS; else if (id === 'repair') repair(S, key);
  else { S.own[id] = 1; if (it.kind === 'wear') S.wear[it.slot] = id; else S.skin = id; }
  return true;
}
