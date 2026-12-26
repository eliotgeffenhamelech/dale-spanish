import { UNITS, LESSONS, ITEMS, real } from '../js/course.js';
let bad = 0; const err = (...a) => { bad++; console.log('✗', ...a); };
for (const u of UNITS) for (const l of real(u)) {
  if (l.words.length < 4) err(l.id, 'מעט מילים'); if (l.sents.length < 2) err(l.id, 'מעט משפטים');
  if (!l.gaps.length && !l.dlgs.length) err(l.id, 'אין השלמה או שיחה');
  for (const g of l.gaps) { if (g.wrong.length !== 2) err(l.id, 'מסיחים', g.ans); if (g.wrong.includes(g.ans)) err(l.id, 'מסיח נכון', g.ans); }
  for (const d of l.dlgs) if (d.wrong.length !== 2) err(l.id, 'שיחה', d.sit);
  const all = JSON.stringify([l.words, l.sents, l.gaps, l.dlgs, l.tips].map(x => x.map(({ lesson, ...r }) => r)));
  for (const [o, c] of ['{}', '<>', '[]']) { const t = all.replace(/^\[|\]$/g, ''); if (o !== '[' && o !== '{' && t.split(o).length !== t.split(c).length) err(l.id, 'סוגריים', o); }
  for (const it of [...l.words, ...l.sents]) { if (/[א-ת]/.test(it.es)) err(l.id, 'עברית בספרדית', it.es); if (/\{[^|}]*\}/.test(it.es + it.he)) err(l.id, 'צורה', it.es); }
}
console.log({ units: UNITS.length, lessons: LESSONS.length, real: UNITS.reduce((a, u) => a + real(u).length, 0), words: ITEMS.filter(i => i.kind === 'w').length, sents: ITEMS.filter(i => i.kind === 's').length, perLevel: Object.groupBy ? Object.fromEntries(Object.entries(Object.groupBy(UNITS, u => u.level)).map(([k, v]) => [k, v.length])) : '' });
// שורות שיחה שעדיין בזכר בלבד
for (const l of LESSONS) for (const d of l.dlgs || []) for (const h of [d.line.he, d.right.he]) if (/(^|\s|,)ו?(אתה|מצטער|אני (?!אוהב)[^{ ]+[^תי{]$|הולך|גר|לומד|מבין|יכול|מדבר)(\s|\?|,|$)/.test(h) && !h.includes('{')) console.log('זכר:', l.id, h);
process.exit(bad ? 1 : 0);
