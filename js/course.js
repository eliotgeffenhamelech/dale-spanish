// קורא את קובצי התוכן והופך אותם ליחידות, שיעורים ופריטים.
import a11 from '../data/a1-1.js';
import a12 from '../data/a1-2.js';
import a2 from '../data/a2.js';
import b1 from '../data/b1.js';
import b2 from '../data/b2.js';

export const LEVELS = [
  { id: 'A1', name: 'מתחיל', sub: 'שיחה ראשונה' },
  { id: 'A2', name: 'מסתדר בחיי היום-יום', sub: 'לספר ולתכנן' },
  { id: 'B1', name: 'מסתדר ברוב המצבים', sub: 'לדבר על הכול' },
  { id: 'B2', name: 'שיחה חופשית', sub: 'לדון, לשכנע ולהישמע טבעי' },
];
const PARTS = [['A1', 1, a11], ['A1', 2, a12], ['A2', 1, a2], ['B1', 1, b1], ['B2', 1, b2]];

const pair = s => { const [es, he] = s.split(' = '); if (!he) throw Error('חסר " = " בשורה: ' + s); return { es: es.trim(), he: he.trim() }; };

function parse(src, level, part) {
  const units = []; let u, l;
  for (const raw of src.split('\n')) {
    const s = raw.trim(); if (!s) continue;
    if (s.startsWith('## ')) {
      l = { id: `${u.id}.${u.lessons.length + 1}`, unit: u, title: s.slice(3), words: [], sents: [], tips: [], gaps: [], dlgs: [], kind: 'lesson' };
      u.lessons.push(l);
    } else if (s.startsWith('# ')) {
      const [id, title, hero, goal, can] = s.slice(2).split('|');
      u = { id, level, part, title, hero, goal, can: can.split(';'), lessons: [] }; units.push(u);
    } else if (s.startsWith('! ')) { const [title, ...ps] = s.slice(2).split(' :: '); l.tips.push({ title, ps }); }
    else if (s.startsWith('- ')) l.sents.push({ ...pair(s.slice(2)), kind: 's', lesson: l });
    else if (s.startsWith('_ ')) {
      const m = s.slice(2).split(/ \| /), p = pair(m[0]), g = p.es.match(/^(.*)\[(.+?)\](.*)$/);
      l.gaps.push({ pre: g[1], ans: g[2], post: g[3], he: p.he, wrong: m.slice(1).map(x => x.trim()) });
    } else if (s.startsWith('@ ')) {
      const [sit, a, b, ...wrong] = s.slice(2).split(' :: ');
      l.dlgs.push({ sit, line: pair(a), right: pair(b), wrong });
    } else l.words.push({ ...pair(s), kind: 'w', lesson: l });
  }
  return units;
}

export const UNITS = PARTS.flatMap(([lv, p, src]) => parse(src, lv, p));
UNITS.forEach((u, i) => {
  u.n = i + 1;
  u.lessons.push({ id: u.id + '.cp', unit: u, title: 'נקודת ביקורת', kind: 'checkpoint' });
  const nx = UNITS[i + 1];
  if (!nx || nx.level !== u.level || nx.part !== u.part)
    u.lessons.push({ id: u.id + '.rf', unit: u, title: 'רענון סוף החלק', kind: 'refresh' });
});
export const LESSONS = UNITS.flatMap(u => u.lessons);
export const byId = Object.fromEntries(LESSONS.map(l => [l.id, l]));
export const ITEMS = LESSONS.flatMap(l => [...(l.words || []), ...(l.sents || [])]);
export const itemByKey = {};
for (const it of ITEMS) { it.key = it.es; itemByKey[it.key] ??= it; }
export const real = u => u.lessons.filter(l => l.kind === 'lesson');
export const unitItems = (u, k) => real(u).flatMap(l => k === 'w' ? l.words : k === 's' ? l.sents : [...l.words, ...l.sents]);
