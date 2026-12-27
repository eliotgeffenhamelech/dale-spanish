import { LEVELS, UNITS, LESSONS, byId, itemByKey, real, unitItems } from './course.js';
import { LETTERS, READING, SOUNDS } from './extras.js';
import { translit } from './translit.js';
import { torito, tiles, ic } from './art.js';
import { SHOP, shopItem, MAX_SHIELDS, settle, streakOf, buy, blocked } from './shop.js';

/* ---------- מצב שמור ---------- */
const KEY = 'dale.v1';
const DEF = { set: { g: 'm', v: 'es', tr: 'stage', goal: 20, ch: 'norm', fs: 1, theme: 'auto', rate: 1, mic: true, auto: false }, done: {}, srs: {}, days: {}, xtra: {}, cursor: 0, name: '', friends: [], welcomed: false, pts: 0, shields: 0, boost: 0, own: {}, wear: {}, skin: '', broke: null };
let S = load();
function load() {
  try { const d = JSON.parse(localStorage.getItem(KEY)) || {}; const s = { ...structuredClone(DEF), ...d, set: { ...DEF.set, ...d.set } }; if (d.pts == null) s.pts = Object.values(s.days).reduce((a, x) => a + (x.xp || 0), 0); /* מי שלמד לפני החנות מקבל את מה שצבר */ for (const k of ['pts', 'shields', 'boost']) s[k] = Math.max(0, Math.floor(+s[k]) || 0); return s; }
  catch { return structuredClone(DEF); }
}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { toast('אין מקום לשמור את ההתקדמות בדפדפן הזה'); } };

/* ---------- עזרים ---------- */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rnd = a => a[Math.random() * a.length | 0];
const pad = n => String(n).padStart(2, '0');
const dkey = (off = 0) => { const d = new Date(); d.setDate(d.getDate() + off); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const spain = () => S.set.v === 'es';
// {זכר|נקבה} ו-<ספרד~אמריקה>
const pickV = s => { const i = spain() ? 0 : 1; s = s.replace(/<([^<>~]*)~([^<>]*)>/g, (_, a, b) => i ? b : a); return s.includes('~') ? s.split('~')[i] : s; };
const res = s => pickV(s).replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, m, f) => S.set.g === 'f' ? f : m);
const short = he => { const t = he.replace(/\s*\([^)]*\)/g, '').trim(); return t || he; };
const es = t => `<bdi lang="es" dir="ltr">${esc(t)}</bdi>`;
const tr = t => `<span class="tr">${translit(t, spain())}</span>`;
const norm = s => s.toLowerCase().replace(/ñ/g, '\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0001/g, 'ñ').replace(/[^a-zñ0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const showTr = lv => S.set.tr === 'on' || (S.set.tr === 'stage' && lv === 'A1' && S.set.ch !== 'hard');

/* ---------- קול ---------- */
let voices = [], warned = false;
const synth = window.speechSynthesis;
const loadV = () => { voices = synth ? synth.getVoices().filter(v => /^es/i.test(v.lang)) : []; };
if (synth) { loadV(); synth.addEventListener?.('voiceschanged', loadV); }
// רשימה ריקה = הדפדפן לא מגלה, אז מניחים שיש קול
const canHear = () => { if (!synth) return false; loadV(); return voices.length > 0 || synth.getVoices().length === 0; };
function voice(alt) {
  const want = spain() ? [/^es[-_]ES/i] : [/^es[-_](MX|US|419|CO|AR|CL)/i];
  const good = voices.filter(v => want.some(r => r.test(v.lang))), pool = good.length ? good : voices;
  return pool[alt && pool.length > 1 ? 1 : 0];
}
function say(text, rate = 1, alt = false, el) {
  if (!synth) return noVoice();
  if (!voices.length) loadV();
  if (!canHear()) return noVoice();
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/\.\.\./g, ' ').replace(/\s*\/\s*/g, ', '));
  u.lang = spain() ? 'es-ES' : 'es-MX'; const v = voice(alt); if (v) u.voice = v;
  u.rate = S.set.rate * rate;
  if (el) { el.classList.add('on'); const off = () => el.classList.remove('on'); u.onend = off; u.onerror = off; setTimeout(off, 6000); }
  synth.speak(u);
  if (!voices.length) setTimeout(() => { loadV(); if (!voices.length) noVoice(); }, 1500);
}
function noVoice() { if (warned) return; warned = true; toast('אין בדפדפן הזה קול ספרדי, ולכן אין שמע. בדפדפנים Chrome ו-Edge יש קול כזה.'); }
let ac;
function blip(ok) {
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)(); const t = ac.currentTime;
    (ok ? [660, 880] : [240, 190]).forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = ok ? 'sine' : 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t + i * .09); g.gain.exponentialRampToValueAtTime(.12, t + i * .09 + .02); g.gain.exponentialRampToValueAtTime(.0001, t + i * .09 + .2); o.connect(g).connect(ac.destination); o.start(t + i * .09); o.stop(t + i * .09 + .22); });
  } catch { /* בלי צליל */ }
}
const playBtn = (t, cls = '', alt = 0, rate = 1) => `<button class="play ${cls}" data-say="${esc(t)}" data-alt="${alt}" data-rate="${rate}" aria-label="השמעה">${ic.play}</button>`;

/* ---------- התקדמות ---------- */
const day = k => S.days[k] || { xp: 0, sec: 0, n: 0, ok: 0, bad: 0 };
const today = () => (S.days[dkey()] ||= { xp: 0, sec: 0, n: 0, ok: 0, bad: 0 });
const streak = () => streakOf(S.days, dkey);
const bull = m => torito(m, S.wear);
// בודק אם עבר יום בלי תרגול ואם מגן מכסה אותו
function sweep() { const n = settle(S, dkey); save(); if (n) toast(n === 1 ? 'מגן אחד נוצל והרצף שלך נשמר' : `${n} מגנים נוצלו והרצף שלך נשמר`); }
const nextLesson = () => LESSONS.slice(S.cursor).find(l => !S.done[l.id]) || LESSONS.find(l => !S.done[l.id]);
const GAP = [0, 1, 3, 7, 16, 35];
function learn(key, ok, review) {
  const it = itemByKey[key]; if (!it) return;
  const r = S.srs[key], d = dkey();
  if (!r) S.srs[key] = { b: ok ? 1 : 0, due: dkey(ok ? 1 : 0), at: d, w: ok ? 0 : 1 };
  else if (!ok) { r.b = Math.max(0, Math.min(r.b - 1, 2)); r.w++; r.due = d; r.last = d; }
  else if (review && r.last !== d) { r.b = Math.min(5, r.b + 1); r.due = dkey(GAP[r.b]); r.last = d; }
  else if (r.b === 0) { r.b = 1; r.due = dkey(1); }
}
const due = () => Object.keys(S.srs).filter(k => itemByKey[k] && S.srs[k].due <= dkey()).sort((a, b) => S.srs[a].b - S.srs[b].b);
const wordsKnown = () => Object.keys(S.srs).filter(k => itemByKey[k]?.kind === 'w').length;
const COL = ['#1f45c4', '#b8325f', '#187a4c', '#b1500c', '#6740bd', '#0a6b80'];
const ucol = u => COL[(u.n - 1) % COL.length];

/* ---------- בניית תרגילים ---------- */
const he = it => res(it.he), sp = it => res(it.es);
const heS = it => short(he(it));
const clash = (a, b) => { const p = x => heS(x).split(/\s*\/\s*/); const B = p(b); return a.key === b.key || p(a).some(x => B.includes(x)); };
function others(it, n, pool) {
  const u = it.lesson.unit, near = shuf([...unitItems(u, it.kind)]).sort((a, b) => (b.lesson === it.lesson) - (a.lesson === it.lesson)), prev = UNITS[u.n - 2], far = prev ? shuf(unitItems(prev, it.kind)) : [];
  const nxt = UNITS[u.n]; const out = [];
  for (const x of [...(pool || []), ...near, ...far, ...(nxt ? shuf(unitItems(nxt, it.kind)) : [])]) if (!clash(x, it) && !out.some(o => clash(o, x))) { out.push(x); if (out.length === n) break; }
  return out;
}
const mk = {
  intro: it => ({ k: 'intro', it }),
  listen: it => !canHear() ? mk.read(it) : ({ k: 'choice', mode: 'listen', it, ops: shuf([it, ...others(it, 3)]) }),
  read: it => ({ k: 'choice', mode: 'read', it, ops: shuf([it, ...others(it, 3)]) }),
  trans: it => ({ k: 'choice', mode: 'trans', it, ops: shuf([it, ...others(it, 3)]) }),
  match: its => ({ k: 'match', its }),
  tiles: it => ({ k: 'tiles', it }), tilesHe: it => ({ k: 'tiles', it, rev: true }), dict: it => canHear() ? ({ k: 'tiles', it, ear: true }) : mk.tiles(it),
  type: it => S.set.ch === 'easy' ? mk.trans(it) : ({ k: 'type', it }),
  ltype: it => S.set.ch === 'easy' ? mk.listen(it) : !canHear() ? mk.type(it) : ({ k: 'type', it, ear: true }),
  speak: it => S.set.mic ? ({ k: 'speak', it }) : mk.tilesHe(it),
  recall: it => ({ k: 'recall', it }),
  gap: (g, lv) => ({ k: 'gap', g, lv, ops: shuf([g.ans, ...g.wrong]) }),
  dlg: (d, lv) => ({ k: 'dlg', d, lv, ops: shuf([d.right.es, ...d.wrong]) }),
  tip: t => ({ k: 'tip', t }),
};
function matchSet(its) { const o = []; for (const x of its) if (!o.some(y => clash(x, y)) && heS(x).length < 34) o.push(x); return o.slice(0, 5); }
const typable = its => [...its].filter(w => !/\.\.\.|\/|\(/.test(w.es)).sort((a, b) => a.es.length - b.es.length);
function buildLesson(l) {
  const w = l.words, s = l.sents, lv = l.unit.level, q = [], tips = [...l.tips], G = [...l.gaps], D = [...l.dlgs], ty = shuf(typable(w).slice(0, 4));
  q.push(mk.intro(w[0]), mk.intro(w[1])); if (tips[0]) q.push(mk.tip(tips[0]));
  q.push(mk.listen(w[0]), mk.intro(w[2]), mk.intro(w[3]), mk.read(w[1]));
  w.slice(4).forEach(x => q.push(mk.intro(x)));
  q.push(mk.match(shuf(matchSet(shuf(w)))), mk.trans(w[2]), mk.listen(w[w.length - 1]));
  if (tips[1]) q.push(mk.tip(tips[1]));
  q.push(mk.tiles(s[0])); if (G[0]) q.push(mk.gap(G[0], lv));
  if (ty[0]) q.push(mk.type(ty[0]));
  q.push(mk.speak(s[0])); if (s[1]) q.push(mk.tilesHe(s[1]));
  if (D[0]) q.push(mk.dlg(D[0], lv));
  q.push(mk.read(w[3])); if (s[1]) q.push(mk.dict(s[1])); if (G[1]) q.push(mk.gap(G[1], lv));
  if (s[2]) q.push(mk.tiles(s[2]));
  if (S.set.ch === 'hard' && ty[1]) q.push(mk.ltype(ty[1]), mk.type(ty[2] || ty[0]));
  q.push(mk.recall(s[s.length - 1]));
  return q;
}
function buildExam(us, n) {
  const w = shuf(us.flatMap(u => unitItems(u, 'w'))), s = shuf(us.flatMap(u => unitItems(u, 's'))), L = us.flatMap(real), lv = us[0].level;
  const ty = typable(shuf(w).slice(0, 14));
  const a = [mk.listen(w[0]), mk.read(w[1]), mk.trans(w[2]), mk.match(matchSet(w.slice(3, 11))), mk.tiles(s[0]), mk.dict(s[1]), mk.tilesHe(s[2]), mk.type(ty[1] || ty[0])];
  shuf(L.flatMap(l => l.gaps)).slice(0, n > 12 ? 4 : 2).forEach(g => a.push(mk.gap(g, lv)));
  shuf(L.flatMap(l => l.dlgs)).slice(0, n > 12 ? 3 : 2).forEach(d => a.push(mk.dlg(d, lv)));
  while (a.length < n) a.push(rnd([mk.listen, mk.trans, mk.read])(w[a.length + 3]));
  return a;
}
function buildReview(keys) {
  const its = keys.slice(0, 14).map(k => itemByKey[k]);
  const q = its.map(it => { const b = S.srs[it.key].b; if (it.kind === 's') return rnd([mk.tiles, mk.dict, mk.tilesHe, mk.recall])(it); return b < 2 ? rnd([mk.listen, mk.read, mk.trans])(it) : rnd([mk.trans, typable([it]).length ? mk.type : mk.trans, mk.listen, mk.recall])(it); });
  const m = matchSet(its.filter(i => i.kind === 'w')); if (m.length >= 4) q.splice(2, 0, mk.match(m));
  return q;
}

/* ---------- מסכים ---------- */
const TABS = [['learn', 'היום', 'sun'], ['path', 'מסלול', 'path'], ['words', 'מילים', 'book'], ['friends', 'חברים', 'users'], ['me', 'אני', 'user']];
let seg = 'w', find = '', lvl = null;
const nav = cur => `<nav class="nav" aria-label="ניווט">${TABS.map(([id, t, i]) => `<button data-go="${id}" ${cur === id ? 'aria-current="page"' : ''} aria-label="${t}">${ic[i]}<span>${t}</span></button>`).join('')}</nav>`;

const greet = () => { const h = new Date().getHours(); return h < 5 ? 'לילה טוב' : h < 12 ? 'בוקר טוב' : h < 17 ? 'צהריים טובים' : h < 21 ? 'ערב טוב' : 'לילה טוב'; };
function goalInfo() {
  const l = nextLesson(); if (!l) return null; const u = l.unit;
  const left = u.lessons.filter(x => !S.done[x.id]).length; return { u, left, pc: 100 * (1 - left / u.lessons.length) };
}
const V = {
  learn() {
    const l = nextLesson(), st = streak(), wd = new Date().getDay(), D = due(), g = goalInfo();
    const week = 'אבגדהוש'.split('').map((c, i) => { const p = Math.min(100, 100 * day(dkey(i - wd)).xp / S.set.goal); if (i < wd && !p && day(dkey(i - wd)).sh) return `<div>${c}<span class="ring sh">${ic.shield}</span></div>`; return `<div class="${i === wd ? 'now' : ''}">${c}<span class="ring ${p >= 100 && i <= wd ? 'full' : ''}" style="--p:${i <= wd ? p : 0}"></span></div>`; }).join('');
    const show = l && (l.kind === 'lesson' ? l.sents[0] || l.words[0] : real(l.unit)[0].sents[0]);
    return `<div class="row sp"><h1 style="font-size:31px">${greet()}${S.name ? ', ' + esc(S.name) : ''}</h1><span class="row" style="gap:6px;flex:none"><span class="chip" role="img" aria-label="רצף: ${st} ימים"><span style="color:#d9700c;display:flex">${ic.fire}</span>${st}</span><button class="chip" data-go="shop" aria-label="החנות. יש לך ${S.pts} נקודות">${ic.coin}${S.pts}</button></span></div>
    <div class="week" role="img" aria-label="היעד היומי: ${day(dkey()).xp} מתוך ${S.set.goal} נקודות">${week}</div>
    ${l ? `<section class="hero">${tiles}<div class="sm">${S.done[LESSONS[0].id] ? 'השיעור הבא' : 'השיעור הראשון'} · יחידה ${l.unit.n} · ${l.kind === 'lesson' ? '6 דק׳' : '4 דק׳'}</div><h2>${esc(l.title)}</h2>
      <div class="sm">${l.kind === 'lesson' ? 'אחרי השיעור תדע להגיד'.replace('תדע', S.set.g === 'f' ? 'תדעי' : 'תדע') : 'זוכרים איך אומרים?'}</div>
      <div class="row" style="margin:4px 0"><span class="es">${es(sp(show))}</span>${playBtn(sp(show))}</div><div class="sm">${tr(sp(show))} · ${esc(he(show))}</div>
      <div style="height:34px"></div><button class="btn w" data-start="${l.id}">יאללה, מתחילים</button><span class="bull">${bull()}</span></section>` : `<section class="hero">${tiles}<h2>סיימת את כל המסלול!</h2><p>נשאר רק להמשיך לחזור ולדבר.</p><span class="bull">${bull('joy')}</span></section>`}
    ${g ? `<button class="goal" data-unit="${g.u.id}"><span class="row sp sm b"><span>היעד הבא בדיבור · ${g.u.level}</span><span>${g.left === 1 ? 'עוד שיעור אחד' : `עוד ${g.left} שיעורים`}</span></span><span class="fr" style="font-size:21px;display:block;margin-top:4px">${esc(g.u.goal)}</span><span class="bar" style="display:block"><i style="width:${g.pc}%"></i></span></button>` : ''}
    <section class="sec"><h3>חזרה</h3>${D.length ? `<div class="box row sp"><div><div class="b">${D.length === 1 ? 'מילה אחת מחכה' : D.length + ' פריטים מחכים'} לחזרה</div><div class="mut sm">חזרה קצרה בדיוק לפני ששוכחים</div></div><button class="btn auto" data-do="review">לחזרה</button></div>` : Object.keys(S.srs).length ? `<div class="box row sp"><div class="mut">הכול טרי להיום. אפשר גם לתרגל סתם ככה.</div><button class="pill" style="background:var(--card)" data-do="practice">תרגול</button></div>` : `<div class="box mut">עוד אין מה לתרגל. אחרי השיעור הראשון נתחיל לחזור על מה שלמדת.</div>`}</section>
    <section class="sec"><h3>להישמע ספרדי</h3><div class="list"><button data-go="reading"><span class="b">קריאה</span><span class="mut">${READING.filter(r => S.xtra[r.id]).length} מתוך ${READING.length} ‹</span></button><button data-go="sounds"><span class="b">צלילים</span><span class="mut">${SOUNDS.filter(r => S.xtra[r.id]).length} מתוך ${SOUNDS.length} ‹</span></button></div></section>`;
  },
  path() {
    const nx = nextLesson(); lvl ||= nx?.unit.level || 'A1';
    const us = UNITS.filter(u => u.level === lvl), L = LEVELS.find(x => x.id === lvl), left = us.flatMap(u => u.lessons).filter(l => !S.done[l.id]).length;
    return `<h1>המסלול</h1><div class="lvtabs">${LEVELS.map(x => `<button data-lvl="${x.id}" aria-pressed="${x.id === lvl}">${x.id}</button>`).join('')}</div>
    <h2 style="font-size:22px"><bdi>${L.id}</bdi> · ${L.name}</h2><p class="mut">${L.sub} · ${left ? `עוד ${left} שיעורים עד סוף הרמה` : 'הרמה הושלמה!'}</p>
    ${us.map(u => { const dn = u.lessons.filter(l => S.done[l.id]).length; return `<section class="unit" id="u-${u.id}" style="--c:${ucol(u)}"><div class="uh"><div><div class="sm b">יחידה ${u.n} · ${dn}/${u.lessons.length}</div><h3>${esc(u.title)}</h3><div class="bar"><i style="width:${100 * dn / u.lessons.length}%"></i></div></div>${es(u.hero)}</div><div style="margin-top:8px">
      ${u.lessons.map(l => { const d = S.done[l.id], n = l === nx; return `<button class="ls ${d ? 'done' : ''} ${n ? 'next' : ''}" data-open="${l.id}"><span class="dot">${d ? ic.check : n ? ic.play : l.kind === 'lesson' ? '' : ic.flag}</span><span class="t">${esc(l.title)}${n && l.words ? `<small>${es(l.words.slice(0, 3).map(sp).join(' · '))}</small>` : ''}</span>${n ? '<span class="tag">הבא</span>' : ''}</button>`; }).join('')}
      </div><details class="can"><summary>מה תדעו בסוף היחידה</summary><ul>${u.can.map(c => `<li>${esc(c)}</li>`).join('')}</ul></details></section>`; }).join('')}`;
  },
  words() {
    return `<h1>מילים</h1><div class="seg"><button data-seg="w" aria-pressed="${seg === 'w'}">מילים</button><button data-seg="l" aria-pressed="${seg === 'l'}">אותיות</button></div>${seg === 'l' ? `<p class="mut" style="margin-bottom:14px">27 אותיות ושלושה צירופים. לוחצים כדי לשמוע.</p><div class="abc ltr">${LETTERS.map((l, i) => `<button data-letter="${i}"><bdi lang="es">${l[0]}</bdi></button>`).join('')}</div>` : wordsList()}`;
  },
  friends() {
    const mine = { n: S.name || 'אני', s: streak(), w: wordsKnown(), l: Object.keys(S.done).length, me: 1 }, all = [mine, ...S.friends].sort((a, b) => b.w - a.w);
    return `<h1>חברים</h1><p class="mut" style="margin:6px 0 16px">שולחים קישור עם ההתקדמות שלך. חבר שפותח אותו רואה אותך ברשימה שלו, ושולח לך בחזרה.</p>
    <div class="box col"><label class="b" for="nm">השם שיופיע אצל חברים</label><input class="inp" id="nm" maxlength="20" value="${esc(S.name)}" placeholder="כינוי או שם פרטי" autocomplete="off"><button class="btn" data-do="share">${ic.share} שליחת קישור לחבר</button></div>
    <section class="sec"><h3>מי יודע הכי הרבה מילים?</h3><div class="list">${all.map((f, i) => `<div><span class="row"><b class="fr" style="width:22px;font-size:20px">${i + 1}</b><span><span class="b">${esc(f.n)}${f.me ? ' (זה המכשיר הזה)' : ''}</span><br><span class="mut sm">רצף ${f.s} · ${f.l} שיעורים${f.t ? ' · נכון ל-' + esc(f.t) : ''}</span></span></span><span class="row"><b>${f.w} מילים</b>${f.me ? '' : `<button class="x" data-unfriend="${esc(f.n)}" aria-label="הסרת ${esc(f.n)}">${ic.x}</button>`}</span></div>`).join('')}</div></section>
    <p class="mut sm" style="margin-top:16px">אין כאן חשבון ואין שרת. הקישור מכיל רק את השם, הרצף, המילים והשיעורים.</p>`;
  },
  me() {
    const dn = Object.keys(S.done).length, wk = wordsKnown(), nx = nextLesson(), lv = nx?.unit.level || 'B2', LL = LESSONS.filter(l => l.unit.level === lv), pc = Math.round(100 * LL.filter(l => S.done[l.id]).length / LL.length);
    const wd = new Date().getDay(), start = -(14 * 7 + wd), heat = Array.from({ length: 105 }, (_, i) => { const o = start + i; if (o > 0) return '<i class="z"></i>'; const x = day(dkey(o)).xp; return `<i class="${x >= S.set.goal ? 'f' : x ? 'a' : ''}"></i>`; }).join(''), act = Object.values(S.days).filter(d => d.xp).length;
    return `<div class="row" style="justify-content:flex-end;margin-bottom:-44px"><button class="x" data-go="settings" aria-label="הגדרות">${ic.gear}</button></div><div class="arch">${bull()}</div><h1 style="text-align:center">${esc(S.name || (S.set.g === 'f' ? 'לומדת' : 'לומד'))}</h1>
    <div class="row sp sm b" style="margin-top:20px"><span><bdi>${lv}</bdi> · ${LEVELS.find(x => x.id === lv).name}</span><span>${pc}%</span></div><div class="bar" style="color:var(--brand);margin:6px 0 16px"><i style="width:${pc}%"></i></div>
    <div class="stats"><div><b>${wk}</b><span class="mut sm">מילים</span></div><div><b>${dn}</b><span class="mut sm">שיעורים</span></div><div><b>${streak()}</b><span class="mut sm">ימים ברצף</span></div></div>
    <section class="sec"><div class="row sp"><h3 style="font-size:19px">15 השבועות האחרונים</h3><span class="mut sm">${act} ימי תרגול</span></div><div class="heat" role="img" aria-label="${act} ימי תרגול">${heat}</div></section>
    <div class="list sec"><button data-go="shop"><span><span class="b">החנות</span><br><span class="mut sm">מגני רצף, תלבושות וצבעים</span></span><span class="row b" style="gap:6px"><span class="coin">${ic.coin}</span>${S.pts} ‹</span></button><button data-go="report"><span><span class="b">השבוע שלי</span><br><span class="mut sm">זמן, דיוק והמילים הקשות</span></span>‹</button><button data-go="voice"><span><span class="b">הקול שלי</span><br><span class="mut sm">ההקלטות שלך מהשיעורים</span></span>‹</button><button data-go="settings"><span class="b">הגדרות</span>‹</button></div>`;
  },
  shop() {
    const why = it => blocked(S, it, dkey), price = it => `<span class="price">${ic.coin}${it.cost}</span>`;
    const btn = it => { const w = why(it), on = it.kind === 'skin' ? S.skin === it.id : S.wear[it.slot] === it.id; return w === 'own' ? `<button class="buy ${on ? 'on' : ''}" data-wear="${it.id}" aria-label="${on ? 'להסיר' : 'להשתמש'}: ${it.t}">${on ? 'להסיר' : it.kind === 'skin' ? 'להשתמש' : 'להלביש'}</button>` : `<button class="buy" data-buy="${it.id}" aria-label="לקנות: ${it.t}, ${it.cost} נקודות" ${w ? 'disabled' : ''}>${w || 'לקנות'}</button>`; };
    const has = { shield: S.shields ? `יש לך ${S.shields} מתוך ${MAX_SHIELDS}` : '', boost: S.boost ? S.boost === 1 ? 'נשאר שיעור אחד' : `נשארו ${S.boost} שיעורים` : '', repair: '' };
    const card = it => `<div class="it"><div class="pic" ${it.c ? `style="background:${it.c}"` : ''}>${torito('hi', it.kind === 'wear' ? { [it.slot]: it.id } : {})}</div><div class="b">${it.t}</div>${S.own[it.id] ? '<span class="mut sm">שלך</span>' : price(it)}${btn(it)}</div>`;
    return back('החנות', 'learn') + `<section class="purse">${tiles}<div><div class="sm">הנקודות שלך</div><b class="fr">${S.pts}</b><div class="sm">כל שיעור נותן בערך 20 נקודות</div></div>${bull('joy')}</section>
    <section class="sec"><h3>עזרה לרצף ולנקודות</h3><div class="list">${SHOP.filter(i => i.kind === 'use').map(it => `<div class="pw"><span class="pi">${ic[it.id === 'repair' ? 'fire' : it.id]}</span><span class="g"><span class="b">${it.t}</span><br><span class="mut sm">${it.d}</span>${has[it.id] ? `<br><span class="sm b" style="color:var(--good)">${has[it.id]}</span>` : ''}</span><span class="pb">${price(it)}${btn(it)}</span></div>`).join('')}</div></section>
    <section class="sec"><h3>תלבושות לטוריטו</h3><div class="shop">${SHOP.filter(i => i.kind === 'wear').map(card).join('')}</div></section>
    <section class="sec"><h3>צבעים לאתר</h3><div class="shop">${SHOP.filter(i => i.kind === 'skin').map(card).join('')}</div></section>
    <p class="mut sm" style="margin-top:16px">קונים רק עם נקודות מהלימוד. אין כאן כסף אמיתי.</p>`;
  },
  report() {
    const wd = new Date().getDay(), ds = Array.from({ length: 7 }, (_, i) => i > wd ? day('') : day(dkey(i - wd))), mx = Math.max(S.set.goal, ...ds.map(d => d.xp)), sum = k => ds.reduce((a, d) => a + (d[k] || 0), 0), ok = sum('ok'), al = ok + sum('bad');
    const nw = Object.entries(S.srs).filter(([k, r]) => itemByKey[k]?.kind === 'w' && r.at >= dkey(-wd)).length, hard = Object.keys(S.srs).filter(k => S.srs[k].w > 0 && itemByKey[k]).sort((a, b) => S.srs[b].w - S.srs[a].w).slice(0, 6);
    return back('השבוע שלי', 'me') + `<div class="stats"><div><b>${Math.round(sum('sec') / 60)}</b><span class="mut sm">דקות</span></div><div><b>${nw}</b><span class="mut sm">מילים חדשות</span></div><div><b>${al ? Math.round(100 * ok / al) + '%' : '–'}</b><span class="mut sm">דיוק</span></div></div>
    <section class="sec box"><h3>נקודות בכל יום</h3><div class="days">${ds.map((d, i) => `<div>${d.xp || ''}<i style="height:${Math.round(78 * d.xp / mx)}%"></i><span class="mut">${'אבגדהוש'[i]}</span></div>`).join('')}</div></section>
    <section class="sec"><h3>המילים שהכי מתעקשות</h3>${hard.length ? `<div class="list">${hard.map(k => wrow(itemByKey[k])).join('')}</div><button class="btn" style="margin-top:14px" data-do="hard">לתרגל אותן עכשיו</button>` : '<div class="box mut">עוד לא טעית באף מילה. נדבר אחרי השיעור הבא.</div>'}</section>`;
  },
  voice() { setTimeout(drawVoice); return back('הקול שלי', 'me') + '<p class="mut" style="margin-bottom:14px">ההקלטות נשמרות רק במכשיר הזה.</p><div id="recs"></div>'; },
  settings() {
    const s = S.set, opt = (k, arr) => `<span class="opt">${arr.map(([v, t]) => `<button data-set="${k}" data-v="${v}" aria-pressed="${String(s[k]) === String(v)}">${t}</button>`).join('')}</span>`, sw = (k, t) => `<button class="sw" role="switch" aria-checked="${!!s[k]}" aria-label="${t}" data-sw="${k}"></button>`, line = (t, d, c) => `<div style="flex-wrap:wrap"><span style="flex:1;min-width:150px"><span class="b">${t}</span>${d ? `<br><span class="mut sm">${d}</span>` : ''}</span>${c}</div>`;
    return back('הגדרות', 'me') + `<div class="box"><div class="mut sm">ככה זה ייראה בשיעור</div><div class="row sp"><div><div style="font-size:calc(26px*var(--fs))">${es(res('¿Quieres un <zumo~jugo>, {amigo|amiga}?'))}</div>${s.tr !== 'off' ? tr(res('¿Quieres un <zumo~jugo>, {amigo|amiga}?')) : ''}</div>${playBtn(res('¿Quieres un <zumo~jugo>, {amigo|amiga}?'))}</div></div>
    <section class="sec"><h3>לימוד</h3><div class="list">${line('איזו ספרדית?', 'משנה מילים, הגייה וקול', opt('v', [['es', 'ספרד'], ['la', 'אמריקה']]))}${line('פנייה אליי', '', opt('g', [['m', 'זכר'], ['f', 'נקבה']]))}${line('הגייה באותיות עבריות', 'לפי השלב: ברמה A1 מוצגת, ואחר כך מסתתרת', opt('tr', [['on', 'תמיד'], ['stage', 'לפי השלב'], ['off', 'בלי']]))}${line('יעד יומי', 'בנקודות. שיעור שווה בערך 20', opt('goal', [[10, '10'], [20, '20'], [40, '40'], [60, '60']]))}${line('רמת אתגר', '', opt('ch', [['easy', 'קלה'], ['norm', 'רגילה'], ['hard', 'קשה']]))}</div></section>
    <section class="sec"><h3>תצוגה</h3><div class="list">${line('גודל הספרדית', '', opt('fs', [[1, 'רגיל'], [1.2, 'גדול'], [1.4, 'ענק']]))}${line('מצב תצוגה', '', opt('theme', [['light', 'בהיר'], ['dark', 'כהה'], ['auto', 'אוטומטי']]))}</div></section>
    <section class="sec"><h3>שמע ודיבור</h3><div class="list">${line('מהירות השמע', '', opt('rate', [[.75, 'איטי'], [1, 'רגיל'], [1.15, 'מהיר']]))}${line('תרגילי דיבור', '', sw('mic', 'תרגילי דיבור'))}${line('בדיקת דיבור אוטומטית', 'משתמשת בזיהוי הדיבור של הדפדפן, ולכן ההקלטה עשויה להישלח לחברה שמפעילה אותו. כבוי: מקליטים ומשווים לבד, והכול נשאר במכשיר.', sw('auto', 'בדיקת דיבור אוטומטית'))}</div></section>
    <section class="sec"><h3>הנתונים שלי</h3><div class="list"><button data-do="export"><span class="b">שמירת גיבוי לקובץ</span>‹</button><button data-do="import"><span class="b">טעינת גיבוי</span>‹</button><button data-do="reset"><span class="b" style="color:var(--bad)">איפוס ההתקדמות</span>‹</button></div><p class="mut sm" style="margin:12px 4px">ההתקדמות נשמרת רק בדפדפן הזה. אין חשבון, אין פרסומות ואין איסוף נתונים.</p></section>`;
  },
  reading() { return back('קריאה', 'learn') + `<p class="mut" style="margin-bottom:14px">שמונה כללים קצרים, ואפשר לקרוא כל מילה בספרדית.</p><div class="list">${READING.map((r, i) => `<button data-read="${i}"><span class="b">${i + 1}. ${r.t}</span>${S.xtra[r.id] ? '<span style="color:var(--good)">✓</span>' : '‹'}</button>`).join('')}</div>`; },
  sounds() { return back('צלילים', 'learn') + `<p class="mut" style="margin-bottom:14px">מילים שנשמעות כמעט אותו דבר. מקשיבים ובוחרים מה נאמר.</p><div class="list">${SOUNDS.map((r, i) => `<button data-sound="${i}"><span class="b">${r.t}</span>${S.xtra[r.id] ? '<span style="color:var(--good)">✓</span>' : '‹'}</button>`).join('')}</div>`; },
};
const back = (t, to) => `<div class="row" style="margin-bottom:18px"><button class="x" data-go="${to}" aria-label="חזרה">${ic.back}</button><h1 style="font-size:26px">${t}</h1></div>`;
const bars = b => `<span class="str" role="img" aria-label="חוזק ${b} מתוך 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= b ? 'f' : ''}"></i>`).join('')}</span>`;
const wrow = it => `<button class="wd" data-word="${esc(it.key)}"><span class="g">${es(sp(it))}<br><span class="mut sm">${esc(he(it))}</span></span>${bars(S.srs[it.key]?.b || 0)}</button>`;
function wordsList() {
  const ks = Object.keys(S.srs).map(k => itemByKey[k]).filter(i => i?.kind === 'w');
  if (!ks.length) return `<div class="box col"><p>המילים שלמדת יופיעו כאן אחרי השיעור הראשון.</p><button class="btn auto" style="align-self:flex-start" data-go="learn">למסך היום</button></div>`;
  return `<input class="inp" id="find" type="search" placeholder="חיפוש בעברית או בספרדית" aria-label="חיפוש מילה" value="${esc(find)}"><div id="wl">${wl(ks)}</div>`;
}
function wl(ks = Object.keys(S.srs).map(k => itemByKey[k]).filter(i => i?.kind === 'w')) {
  const f = find.trim(), hit = f ? ks.filter(i => he(i).includes(f) || (norm(f) && norm(sp(i)).includes(norm(f)))) : ks;
  if (!hit.length) return `<p class="mut" style="margin-top:18px">לא נמצאה מילה כזאת בין המילים שלמדת.</p>`;
  return UNITS.map(u => { const x = hit.filter(i => i.lesson.unit === u); return x.length ? `<section class="sec"><h3>${esc(u.title)} <span class="mut sm">${x.length}</span></h3><div class="list">${x.map(wrow).join('')}</div></section>` : ''; }).join('');
}

/* ---------- ניתוב ---------- */
let route = '';
function go(r) { if (location.hash === '#/' + r) render(); else location.hash = '#/' + r; }
function render() {
  const h = location.hash.slice(2) || 'learn';
  if (h.startsWith('friend/')) { addFriend(h.slice(7)); history.replaceState(null, '', '#/friends'); return render(); }
  const r = V[h] ? h : 'learn', same = r === route; route = r;
  const tab = { report: 'me', voice: 'me', settings: 'me', shop: 'learn', reading: 'learn', sounds: 'learn' }[r] || r;
  $('#app').innerHTML = V[r]() + nav(tab);
  document.title = (TABS.find(t => t[0] === tab)?.[1] || '') + ' · דאלה';
  if (!same) { scrollTo(0, 0); if (r === 'path') { const n = $('.ls.next'); n && n.scrollIntoView({ block: 'center' }); } }
}
const redraw = () => { const y = scrollY; render(); scrollTo(0, y); };
function theme() { const t = S.set.theme; document.documentElement.dataset.theme = t === 'auto' ? (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light') : t; document.documentElement.style.setProperty('--fs', S.set.fs); document.documentElement.dataset.skin = S.own[S.skin] ? S.skin : ''; }
matchMedia('(prefers-color-scheme:dark)').addEventListener?.('change', theme);

let tT; function toast(t) { $('.toast')?.remove(); const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t; document.body.append(d); clearTimeout(tT); tT = setTimeout(() => d.remove(), 4200); }
let sheetPrev;
function sheet(html) { closeSheet(); sheetPrev = document.activeElement; const d = document.createElement('div'); d.className = 'shade'; d.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`; d.addEventListener('click', e => { if (e.target === d) closeSheet(); }); document.body.append(d); $('.btn,button', d)?.focus({ preventScroll: true }); }
function closeSheet() { const s = $('.shade'); if (s) { s.remove(); sheetPrev?.isConnected && sheetPrev.focus({ preventScroll: true }); } }
const ask = (h, p, yes, fn) => { sheet(`<h2>${h}</h2><p class="mut" style="margin:8px 0 18px">${p}</p><div class="col"><button class="btn" id="yes">${yes}</button><button class="btn sec" data-do="close">ביטול</button></div>`); $('#yes').onclick = () => { closeSheet(); fn(); }; };

/* ---------- חברים וגיבוי ---------- */
const b64 = { en: o => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''), de: s => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))) };
function addFriend(code) {
  try {
    const f = b64.de(code), num = x => Math.max(0, Math.min(99999, parseInt(x) || 0)), n = String(f.n || '').trim().slice(0, 20); if (!n) throw 0;
    if (n === S.name) return toast('זה הקישור שלך. צריך לשלוח אותו לחבר.');
    S.friends = [...S.friends.filter(x => x.n !== n), { n, s: num(f.s), w: num(f.w), l: num(f.l), t: String(f.t || '').slice(0, 10) }].slice(-50); save(); toast(`${n} ברשימת החברים שלך`);
  } catch { toast('הקישור הזה לא שלם. כדאי לבקש אותו שוב.'); }
}
async function share() {
  if (!S.name.trim()) { toast('קודם כותבים שם'); return $('#nm').focus(); }
  const d = new Date(), url = `${location.origin}${location.pathname}#/friend/${b64.en({ n: S.name.trim(), s: streak(), w: wordsKnown(), l: Object.keys(S.done).length, t: `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear() % 100}` })}`;
  try { if (navigator.share) return await navigator.share({ title: 'דאלה', text: `${S.name} כבר ${S.set.g === 'f' ? 'יודעת' : 'יודע'} ${wordsKnown()} מילים בספרדית. בואו ללמוד יחד:`, url }); await navigator.clipboard.writeText(url); toast('הקישור הועתק. אפשר להדביק אותו בהודעה.'); }
  catch (e) { if (e.name !== 'AbortError') sheet(`<h2>הקישור שלך</h2><p class="mut">מעתיקים ושולחים לחבר:</p><input class="inp ltr" readonly value="${esc(url)}" onfocus="this.select()">`); }
}
function exportData() { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })); a.download = `dale-${dkey()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
function importData() {
  const i = document.createElement('input'); i.type = 'file'; i.accept = '.json'; i.onchange = async () => {
    try { const d = JSON.parse(await i.files[0].text()); if (typeof d !== 'object' || !d.set || !d.srs || !d.done || !d.days) throw 0; ask('לטעון את הגיבוי?', 'ההתקדמות שיש עכשיו בדפדפן הזה תוחלף במה שבקובץ.', 'לטעון', () => { localStorage.setItem(KEY, JSON.stringify(d)); S = load(); theme(); sweep(); render(); toast('הגיבוי נטען'); }); }
    catch { toast('זה לא קובץ גיבוי של דאלה'); }
  }; i.click();
}

/* ---------- הקלטות (IndexedDB) ---------- */
const db = () => new Promise((ok, no) => { const r = indexedDB.open('dale-voice', 1); r.onupgradeneeded = () => r.result.createObjectStore('r', { keyPath: 'k' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const dbDo = async (mode, fn) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction('r', mode), q = fn(t.objectStore('r')); t.oncomplete = () => { ok(q.result); d.close(); }; t.onerror = () => no(t.error); }); };
async function drawVoice() {
  let r = []; try { r = await dbDo('readonly', s => s.getAll()); } catch { /* אין אחסון */ } const el = $('#recs'); if (!el) return;
  r.sort((a, b) => b.t - a.t);
  el.innerHTML = r.length ? `<div class="list">${r.map(x => `<div><span class="g">${es(x.k)}<br><span class="mut sm">${new Date(x.t).toLocaleDateString('he-IL')}</span></span><span class="row">${playBtn(x.k)}<button class="pill" data-rec="${esc(x.k)}" style="background:var(--card)">אני</button><button class="x" data-delrec="${esc(x.k)}" aria-label="מחיקה">${ic.x}</button></span></div>`).join('')}</div>` : '<div class="box mut">עוד אין הקלטות. הן נשמרות מתרגילי הדיבור שבשיעורים.</div>';
}
async function playRec(k) { const r = await dbDo('readonly', s => s.get(k)); if (r) { synth?.cancel(); new Audio(URL.createObjectURL(r.b)).play(); } }

/* ---------- נגן השיעור ---------- */
let P = null;
function startRun(o) {
  P = { ...o, i: 0, ok: 0, bad: 0, total: o.q.length, t: Date.now(), touched: new Set(), retry: 0 };
  const d = document.createElement('div'); d.className = 'les'; d.id = 'les'; d.innerHTML = `<div class="top"><button class="x" data-do="quit" aria-label="יציאה מהשיעור">${ic.x}</button><div class="prog" role="progressbar" aria-label="התקדמות בשיעור"><i></i></div><button class="x" data-do="lasttip" aria-label="ההסבר האחרון" hidden style="background:var(--soft);color:var(--brand)">${ic.bulb}</button></div><main class="body"></main><div class="foot"><div></div></div>`;
  document.body.append(d); document.body.style.overflow = 'hidden'; history.pushState({ les: 1 }, ''); step();
}
function endRun(pop) { stopMic(); synth?.cancel(); $('#les')?.remove(); document.body.style.overflow = ''; P = null; closeSheet(); if (!pop && history.state?.les) history.back(); render(); }
addEventListener('popstate', () => { if (P) endRun(true); });
const foot = (html, cls = '') => { const f = $('#les .foot'); f.className = 'foot ' + cls; f.firstElementChild.innerHTML = html; };
const body = html => { const b = $('#les .body'); b.innerHTML = html; b.scrollTop = 0; };
const lvOf = x => x.it?.lesson.unit.level || x.lv || 'A1';
const maybeTr = (t, lv) => showTr(lv) ? `<div>${tr(t)}</div>` : '';

function step() {
  stopMic(); const s = P.q[P.i]; P.s = s; P.locked = false; P.sel = null;
  $('#les .prog i').style.width = `${100 * P.i / P.q.length}%`; $('#les .prog').setAttribute('aria-valuenow', Math.round(100 * P.i / P.q.length));
  if (!s) return finish();
  foot(''); R[s.k](s);
}
const next = () => { P.i++; step(); };
function result(ok, { right = '', heb = '', keys = [], note = '', quiet } = {}) {
  if (P.locked) return; P.locked = true; const s = P.s; stopMic();
  keys.forEach(k => { P.touched.add(k); learn(k, ok, P.mode === 'review'); });
  const d = today(); if (ok) { P.ok++; d.ok++; } else { P.bad++; d.bad++; if (P.mode !== 'exam' && (s.re || 0) < 2) P.q.push({ ...s, re: (s.re || 0) + 1, ops: s.ops && shuf(s.ops) }); }
  save(); if (!quiet) blip(ok); if (navigator.vibrate && !ok) navigator.vibrate(60);
  const g = S.set.g === 'f';
  foot(`<div class="fb"><div style="flex:1"><h3>${ok ? rnd(['מעולה!', 'בדיוק!', es('¡Muy bien!'), es('¡Eso es!'), g ? 'את על זה!' : 'אתה על זה!']) : s.re ? 'עוד קצת וזה שם' : 'כמעט. ככה זה:'}</h3>${note ? `<div>${note}</div>` : ''}${right ? `<div style="font-size:20px;margin-top:2px">${es(right)}</div>` : ''}${heb ? `<div class="sm">${esc(heb)}</div>` : ''}</div>${right ? playBtn(right) : ''}</div><button class="btn" data-do="next">המשך</button>`, ok ? 'ok' : 'no');
  $('#les .foot .btn').focus({ preventScroll: true });
}
const checkBtn = dis => foot(`<button class="btn" data-do="check" ${dis ? 'disabled' : ''}>בדיקה</button>`);
const contBtn = t => { foot(`<button class="btn" data-do="next">${t}</button>`); $('#les .foot .btn').focus({ preventScroll: true }); };

const R = {
  intro(s) {
    const t = sp(s.it), d = s.it;
    P.touched.add(d.key); if (!S.srs[d.key]) { S.srs[d.key] = { b: 0, due: dkey(1), at: dkey(), w: 0 }; save(); }
    body(`<div class="new">${s.it.kind === 'w' ? 'מילה חדשה' : 'משפט חדש'}</div><div class="mid"><div class="bigw ${t.length > 12 ? 'long' : ''}">${es(t)}</div>${S.set.tr === 'off' ? '' : tr(t)}<div class="he">${esc(he(d))}</div><div class="ctl"><button class="pill" data-say="${esc(t)}" data-rate=".6" aria-label="השמעה איטית">לאט</button>${playBtn(t, 'big')}<button class="pill" data-say="${esc(t)}" data-alt="1">שוב</button></div>${d.es.includes('~') ? `<div class="note sm">${spain() ? 'באמריקה הלטינית' : 'בספרד'} אומרים ${es(otherV(d.es))}</div>` : ''}</div>`);
    contBtn('הבנתי'); say(t);
  },
  tip(s) {
    P.tip = s.t; $('#les [data-do=lasttip]').hidden = false;
    body(`<div class="tipc"><div class="new">כדאי לדעת</div><h2>${esc(s.t.title)}</h2>${tipHtml(s.t)}</div>`); contBtn('המשך');
  },
  choice(s) {
    const t = sp(s.it), lv = lvOf(s), ear = s.mode === 'listen';
    const head = ear ? `<h2 class="q">מה שמעת?</h2><div class="ctl" style="margin:10px 0"><button class="pill" data-say="${esc(t)}" data-rate=".6">לאט</button>${playBtn(t, 'big')}<button class="pill" data-do="peek">רמז</button></div><div id="peek" style="text-align:center;min-height:34px"></div>`
      : s.mode === 'read' ? `<h2 class="q">מה זה אומר?</h2><div class="row"><div class="esq">${es(t)}</div>${playBtn(t)}</div>${maybeTr(t, lv)}` : `<h2 class="q">איך אומרים בספרדית?</h2><div class="esq fr">${esc(he(s.it))}</div>`;
    body(head + `<div class="ops">${s.ops.map((o, i) => `<button class="op" data-op="${i}">${s.mode === 'trans' ? es(sp(o)) + (showTr(lv) ? `<small>${tr(sp(o))}</small>` : '') : esc(heS(o))}</button>`).join('')}</div>`);
    checkBtn(true); if (s.mode !== 'trans') say(t);
    s.judge = i => { const ok = s.ops[i].key === s.it.key; mark(i, s.ops.findIndex(o => o.key === s.it.key)); result(ok, { right: t, heb: he(s.it), keys: [s.it.key] }); };
  },
  gap(s) {
    const g = s.g, fx = x => res(x), full = fx(g.pre + g.ans + g.post);
    body(`<h2 class="q">מה חסר במשפט?</h2><div class="esq"><bdi lang="es" dir="ltr">${esc(fx(g.pre))}<span class="blank">&nbsp;</span>${esc(fx(g.post))}</bdi></div><p class="mut" style="margin-top:8px">${esc(fx(g.he))}</p><div class="ops">${s.ops.map((o, i) => `<button class="op" data-op="${i}">${es(fx(o))}</button>`).join('')}</div>`);
    checkBtn(true); s.judge = i => { const ok = s.ops[i] === g.ans; mark(i, s.ops.indexOf(g.ans)); $('.blank').textContent = fx(g.ans); result(ok, { right: full, heb: fx(g.he) }); if (ok) say(full); };
  },
  dlg(s) {
    const d = s.d, a = res(d.line.es), r = res(d.right.es);
    body(`<h2 class="q">מה עונים?</h2><p class="mut">${esc(res(d.sit))}</p><div class="bub">${playBtn(a, '', 1)}<div><div style="font-size:20px">${es(a)}</div>${maybeTr(a, s.lv)}<div class="sm mut" id="dh" hidden>${esc(res(d.line.he))}</div></div></div><div class="ops">${s.ops.map((o, i) => `<button class="op" data-op="${i}">${es(res(o))}</button>`).join('')}</div>`);
    checkBtn(true); say(a, 1, true); s.judge = i => { const ok = s.ops[i] === d.right.es; $('#dh').hidden = false; mark(i, s.ops.indexOf(d.right.es)); result(ok, { right: r, heb: res(d.right.he) }); if (ok) say(r); };
  },
  match(s) {
    const L = s.its, H = shuf(L), lv = L[0].lesson.unit.level; let a = null, b = null, left = L.length, miss = new Set();
    body(`<h2 class="q">התאימו כל מילה לפירוש שלה</h2><div class="mt">${L.map((it, i) => `<button class="op" data-es="${i}">${es(sp(it))}${showTr(lv) ? `<small>${tr(sp(it))}</small>` : ''}</button><button class="op" data-he="${i}">${esc(heS(H[i]))}</button>`).join('')}</div>`);
    $('#les .mt').onclick = e => {
      const x = e.target.closest('.op'); if (!x || x.disabled || P.locked) return; const E = 'es' in x.dataset;
      if (E) { say(sp(L[x.dataset.es])); a?.classList.remove('sel'); a = x; } else { b?.classList.remove('sel'); b = x; } x.classList.add('sel');
      if (!a || !b) return; const i1 = L[a.dataset.es], i2 = H[b.dataset.he], A = a, B = b; a = b = null; A.classList.remove('sel'); B.classList.remove('sel');
      if (i1 === i2) { [A, B].forEach(z => { z.classList.add('ok', 'gone'); z.disabled = true; }); learn(i1.key, !miss.has(i1.key), P.mode === 'review'); P.touched.add(i1.key); if (!--left) result(miss.size < 3, { note: miss.size ? 'יש מילים שעוד נחזור אליהן' : '' }); }
      else { miss.add(i1.key); [A, B].forEach(z => { z.classList.add('no'); setTimeout(() => z.classList.remove('no'), 500); }); blip(false); }
    };
  },
  tiles(s) {
    const t = sp(s.it), h = he(s.it), tgt = s.rev ? h : t, lv = lvOf(s), toks = tgt.split(/\s+/).filter(x => /[\p{L}\p{N}]/u.test(x)), strip = x => x.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}'"׳״]+$/gu, '');
    const have = new Set(toks.map(x => strip(x).toLowerCase())), ex = shuf(others(s.it, 5).flatMap(o => (s.rev ? he(o) : sp(o)).split(/\s+/)).map(strip).filter(x => x && !have.has(x.toLowerCase()))).filter((x, i, A) => A.findIndex(y => y.toLowerCase() === x.toLowerCase()) === i).slice(0, S.set.ch === 'easy' ? 1 : 3);
    const low = x => s.rev ? x : x.toLowerCase(), bank = shuf([...toks.map(strip), ...ex].map(low)), pick = [];
    const wrap = x => s.rev ? esc(x) : es(x);
    body((s.ear ? `<h2 class="q">בנו את המשפט ששמעתם</h2><div class="ctl" style="margin:4px 0"><button class="pill" data-say="${esc(t)}" data-rate=".6">לאט</button>${playBtn(t, 'big')}</div>` : s.rev ? `<h2 class="q">איך זה בעברית?</h2><div class="row"><div class="esq">${es(t)}</div>${playBtn(t)}</div>${maybeTr(t, lv)}` : `<h2 class="q">בנו את המשפט בספרדית</h2><div class="esq fr">${esc(h)}</div>`) + `<div class="ans ${s.rev ? '' : 'ltr'}" aria-label="המשפט שלך"></div><div class="bank ${s.rev ? '' : 'ltr'}">${bank.map((x, i) => `<button class="tl" data-t="${i}">${wrap(x)}</button>`).join('')}</div>`);
    const A = $('#les .ans'), B = $('#les .bank'), draw = () => { A.innerHTML = pick.map((i, n) => `<button class="tl" data-p="${n}">${wrap(bank[i])}</button>`).join(''); $$('.tl', B).forEach((x, i) => x.classList.toggle('used', pick.includes(i))); checkBtn(!pick.length); };
    B.onclick = e => { const x = e.target.closest('[data-t]'); if (!x || P.locked) return; pick.push(+x.dataset.t); if (!s.rev && !s.ear) say(bank[+x.dataset.t]); draw(); };
    A.onclick = e => { const x = e.target.closest('[data-p]'); if (!x || P.locked) return; pick.splice(+x.dataset.p, 1); draw(); };
    checkBtn(true); if (s.ear || s.rev) say(t);
    s.check = () => { const ok = pick.map(i => bank[i]).join(' ') === toks.map(strip).map(low).join(' '); result(ok, { right: t, heb: h, keys: [s.it.key] }); if (ok && !s.ear) say(t); };
  },
  type(s) {
    const t = sp(s.it), all = variants(s.it.es);
    body(`<h2 class="q">${s.ear ? 'כתבו מה ששמעתם' : 'כתבו בספרדית'}</h2>${s.ear ? `<div class="ctl"><button class="pill" data-say="${esc(t)}" data-rate=".6">לאט</button>${playBtn(t, 'big')}</div>` : `<div class="esq fr">${esc(he(s.it))}</div>`}<input class="inp ltr" id="ti" style="margin-top:20px;font-size:21px" lang="es" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" aria-label="התשובה בספרדית"><div class="acc ltr">${'áéíóúñ¿¡'.split('').map(c => `<button data-ins="${c}">${c}</button>`).join('')}</div>`);
    const I = $('#ti'); I.oninput = () => checkBtn(!I.value.trim()); checkBtn(true); if (s.ear) say(t); I.focus({ preventScroll: true });
    s.check = () => { const v = norm(I.value), hit = all.some(x => norm(x) === v), near = !hit && all.some(x => x.length > 4 && lev(norm(x), v) === 1), acc = hit && !all.some(x => x.toLowerCase().replace(/[¿?¡!.,]/g, '').trim() === I.value.toLowerCase().replace(/[¿?¡!.,]/g, '').trim()); I.blur(); I.disabled = true; result(hit || near, { right: t, heb: he(s.it), keys: [s.it.key], note: near ? 'כמעט מושלם, שימו לב לאות אחת:' : acc ? 'נכון! רק שימו לב לסימנים:' : '' }); };
  },
  speak(s) {
    const t = sp(s.it), SR = window.SpeechRecognition || window.webkitSpeechRecognition, auto = S.set.auto && SR, rec = !auto && navigator.mediaDevices?.getUserMedia && window.MediaRecorder;
    body(`<h2 class="q">אמרו בקול</h2><div class="row"><div class="esq">${es(t)}</div>${playBtn(t)}</div>${maybeTr(t, 'A1')}<p class="mut">${esc(he(s.it))}</p>${auto || rec ? `<button class="mic" aria-label="${auto ? 'דיבור' : 'הקלטה'}">${ic.mic}</button><p class="mut" id="ms" style="text-align:center" role="status">לוחצים ומדברים</p><div class="ctl" id="cmp" hidden><button class="pill" data-say="${esc(t)}">המקור</button><button class="pill" id="mine">אני</button></div>` : '<p class="mut" style="margin-top:20px">אי אפשר להקליט בדפדפן הזה. אומרים בקול וממשיכים.</p>'}`);
    const self = () => foot(`<div class="col"><button class="btn" data-do="said">אמרתי את זה טוב</button><button class="btn sec" data-do="skip">${'לא עכשיו'}</button></div>`);
    self(); say(t); s.said = () => result(true, { keys: [s.it.key] });
    const M = $('#les .mic'); if (!M) return;
    M.onclick = () => auto ? listen(SR, t, s, M) : record(t, M);
  },
  recall(s) {
    const t = sp(s.it);
    body(`<h2 class="q">איך תגידו את זה?</h2><div class="esq fr">${esc(he(s.it))}</div><p class="mut" style="margin-top:12px">אומרים בקול, ורק אז בודקים.</p><div id="rv" class="mid"></div>`);
    foot('<button class="btn" data-do="reveal">לגלות את התשובה</button>');
    s.reveal = () => { $('#rv').innerHTML = `<div class="bigw long">${es(t)}</div>${tr(t)}<div class="ctl">${playBtn(t, 'big')}</div>`; say(t); foot('<div class="row"><button class="btn sec" data-do="rno">עוד לא</button><button class="btn" data-do="ryes">ידעתי</button></div>'); };
    s.rate = ok => result(ok, { right: ok ? '' : t, keys: [s.it.key], note: ok ? '' : 'לא נורא, זה יחזור בעוד רגע' });
  },
  rule(s) { body(`<div class="tipc"><div class="new">כלל קריאה</div><h2>${s.r.t}</h2>${s.r.p.map(p => `<p>${mixed(p)}</p>`).join('')}<div class="list">${s.ws.map(w => `<div><span>${es(w[0])} · ${tr(w[0])}<br><span class="mut sm">${w[1]}</span></span>${playBtn(w[0])}</div>`).join('')}</div></div>`); contBtn('לתרגול'); },
  rquiz(s) {
    const [w, h] = s.w; body(`<h2 class="q">${s.ear ? 'איזו מילה שמעתם?' : 'איך קוראים את זה?'}</h2>${s.ear ? `<div class="ctl">${playBtn(w, 'big')}</div>` : `<div class="esq" style="text-align:center;font-size:44px">${es(w)}</div>`}<div class="ops">${s.ops.map((o, i) => `<button class="op" data-op="${i}">${s.ear ? es(o[0]) : tr(o[0])}</button>`).join('')}</div>`);
    checkBtn(true); if (s.ear) say(w); s.judge = i => { mark(i, s.ops.indexOf(s.w)); result(s.ops[i] === s.w, { right: w, heb: h }); if (!s.ear) say(w); };
  },
  pair(s) {
    const w = s.p[s.a]; body(`<h2 class="q">מה שמעתם?</h2><div class="ctl"><button class="pill" data-say="${esc(w[0])}" data-rate=".6">לאט</button>${playBtn(w[0], 'big')}</div><div class="ops">${s.p.map((o, i) => `<button class="op" data-op="${i}">${es(o[0])}<small class="mut">${o[1]}</small></button>`).join('')}</div>`);
    checkBtn(true); say(w[0]); s.judge = i => { mark(i, s.a); result(i === s.a, { right: w[0], heb: w[1] }); };
  },
};
const mark = (i, r) => $$('#les .ops .op').forEach((o, n) => { o.disabled = true; o.classList.remove('sel'); if (n === r) o.classList.add('ok'); else if (n === i) o.classList.add('no'); });
const otherV = s => { const v = S.set.v; S.set.v = v === 'es' ? 'la' : 'es'; const r = res(s); S.set.v = v; return r; };
const variants = s => { const g = S.set.g, v = S.set.v, o = new Set(); for (const a of ['m', 'f']) for (const b of ['es', 'la']) { S.set.g = a; S.set.v = b; o.add(res(s)); } S.set.g = g; S.set.v = v; return [...o]; };
const lev = (a, b) => { const d = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] !== b[j - 1])); p = t; } } return d[b.length]; };
const mixed = p => esc(p).replace(/[a-záéíóúñA-ZÑ¿¡][a-záéíóúñA-Z?!, ]*[a-záéíóúñA-Z?!]|[a-zñ]/g, m => `<bdi lang="es" dir="ltr">${m}</bdi>`);
const tipHtml = t => t.ps.map(p => `<p>${res(p).split(/(\[\[.+?\]\])/).map(x => x.startsWith('[[') ? `<button class="say" data-say="${esc(x.slice(2, -2))}">${es(x.slice(2, -2))}</button>` : mixed(x)).join('')}</p>`).join('');

/* מיקרופון */
let mic = null;
function stopMic() { if (!mic) return; const m = mic; mic = null; try { m.stop(); } catch { /* כבר נעצר */ } }
async function record(t, M) {
  if (mic) return stopMic(); const st = $('#ms');
  let str; try { str = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { st.textContent = 'אין גישה למיקרופון. אפשר לומר בקול ולהמשיך.'; return; }
  if (!M.isConnected) return str.getTracks().forEach(x => x.stop());
  synth?.cancel(); const r = new MediaRecorder(str), ch = []; mic = r; M.classList.add('on'); st.textContent = 'מקליט. לחיצה נוספת עוצרת';
  r.ondataavailable = e => ch.push(e.data); const to = setTimeout(() => mic === r && stopMic(), 8000);
  r.onstop = async () => { clearTimeout(to); str.getTracks().forEach(x => x.stop()); M.classList.remove('on'); if (!M.isConnected) return; const b = new Blob(ch, { type: r.mimeType }); try { await dbDo('readwrite', s => s.put({ k: t, b, t: Date.now() })); } catch { /* בלי שמירה */ } st.textContent = 'השוו בין המקור לבינכם'; $('#cmp').hidden = false; const u = URL.createObjectURL(b); $('#mine').onclick = () => { synth?.cancel(); new Audio(u).play(); }; new Audio(u).play().catch(() => {}); };
  r.start();
}
function listen(SR, t, s, M) {
  if (mic) return stopMic(); const st = $('#ms'), r = new SR(); synth?.cancel(); r.lang = spain() ? 'es-ES' : 'es-MX'; r.maxAlternatives = 4; mic = r; M.classList.add('on'); st.textContent = 'מקשיב...';
  r.onresult = e => { const alts = [...e.results[0]].map(a => a.transcript), T = norm(t), best = Math.max(...alts.map(a => 1 - lev(norm(a), T) / Math.max(T.length, norm(a).length, 1))); if (P?.s !== s || P.locked) return; if (best > .72) result(true, { keys: [s.it.key], note: `שמעתי: ${es(alts[0])}` }); else st.innerHTML = `שמעתי ${es(alts[0])}. ננסה שוב?`; };
  r.onerror = e => { if (st.isConnected) st.textContent = e.error === 'no-speech' ? 'לא שמעתי כלום. ננסה שוב?' : 'הזיהוי לא זמין כרגע. אפשר לומר בקול ולהמשיך.'; };
  r.onend = () => { M.classList.remove('on'); if (mic === r) mic = null; }; r.start();
}

/* סיום */
function finish() {
  sweep();
  const p = P, tot = p.ok + p.bad, acc = tot ? Math.round(100 * p.ok / tot) : 100, l = p.lesson, sec = Math.min(1800, Math.round((Date.now() - p.t) / 1000)), first = l && !S.done[l.id];
  const pass = p.mode !== 'exam' || acc >= 70, xp = pass ? Math.round((l ? 15 : 8) + p.ok / 3) : 5, d = today(), was = d.xp >= S.set.goal;
  const x2 = pass && l && S.boost > 0, got = x2 ? xp * 2 : xp; S.pts += got; if (x2) S.boost--;
  d.xp += xp; d.sec += sec; d.n++; if (pass && l) { S.done[l.id] = { t: dkey(), a: acc }; if (first) S.cursor = Math.max(S.cursor, LESSONS.indexOf(l)); } if (pass && p.xid) S.xtra[p.xid] = 1; save();
  const nx = nextLesson(), st = streak(), uDone = l && pass && first && l.unit.lessons.every(x => S.done[x.id]);
  body(`<div class="end">${bull(pass ? 'joy' : 'hm')}<h2>${pass ? uDone ? 'יחידה שלמה הושלמה!' : p.title || 'השיעור הושלם!' : 'עוד סיבוב אחד'}</h2><p class="mut">${pass ? uDone ? 'עכשיו אפשר: ' + esc(l.unit.goal) : was || d.xp < S.set.goal ? 'צעד קטן, ספרדית גדולה.' : 'היעד היומי הושג!' : `צריך 70% כדי לעבור, והיו ${acc}%. שווה לחזור על היחידה ולנסות שוב.`}</p>
    <div class="stats" style="margin-top:24px"><div><b>+${got}</b><span class="mut sm">${x2 ? 'נקודות, כפול 2' : 'נקודות'}</span></div><div><b>${acc}%</b><span class="mut sm">דיוק</span></div><div><b>${st}</b><span class="mut sm">ימים ברצף</span></div></div>
    ${l?.words && pass ? `<div class="list" style="margin-top:18px;text-align:right">${l.sents.slice(0, 2).map(x => `<div><span>${es(sp(x))}<br><span class="mut sm">${esc(he(x))}</span></span>${playBtn(sp(x))}</div>`).join('')}</div>` : ''}</div>`);
  foot(`<div class="col">${!pass ? `<button class="btn" data-again="${l.id}">לנסות שוב</button>` : l && nx ? `<button class="btn" data-again="${nx.id}">לשיעור הבא: ${esc(nx.title)}</button>` : ''}<button class="btn sec" data-do="endrun">סיימתי להיום</button></div>`);
  P.over = true; if (pass) { blip(true); for (let i = 0; i < 46; i++) { const c = document.createElement('i'); c.className = 'conf'; c.style.cssText = `left:${Math.random() * 100}vw;background:${rnd([...COL, '#ffb547'])};animation-delay:${Math.random() * .7}s`; document.body.append(c); setTimeout(() => c.remove(), 3300); } }
}

/* ---------- התחלות ---------- */
function startLesson(id) {
  const l = byId[id]; if (!l) return;
  if (l.kind === 'lesson') startRun({ q: buildLesson(l), lesson: l });
  else if (l.kind === 'checkpoint') startRun({ q: buildExam([l.unit], 12), lesson: l, mode: 'exam', title: 'עברת את נקודת הביקורת!' });
  else startRun({ q: buildExam(UNITS.filter(u => u.level === l.unit.level && u.part === l.unit.part), 18), lesson: l, mode: 'exam', title: 'החלק הושלם!' });
}
const startReview = ks => ks.length ? startRun({ q: buildReview(ks), mode: 'review', title: 'החזרה הושלמה!' }) : toast('אין כרגע על מה לחזור');
const split = s => s.split('|').map(x => x.split('='));
function startReading(i) { const r = READING[i], ws = split(r.w), pool = READING.flatMap(x => split(x.w)), q = [{ k: 'rule', r, ws }]; shuf(ws).forEach((w, n) => q.push({ k: 'rquiz', w, ear: n % 2 && canHear(), ops: shuf([w, ...shuf([...ws, ...shuf(pool).slice(0, 4)].filter(x => x[0] !== w[0])).slice(0, 3)]) })); startRun({ q, xid: r.id, title: 'עוד כלל בכיס!' }); }
function startSounds(i) { if (!canHear()) { warned = false; return noVoice(); } const r = SOUNDS[i], ps = r.x.split('|').map(x => x.split('/').map(y => y.split('='))); const q = [{ k: 'tip', t: { title: r.t, ps: [r.p, `למשל: [[${ps[0][0][0]}]] מול [[${ps[0][1][0]}]].`] } }]; shuf([...ps, ...ps.slice(0, 4)]).forEach(p => q.push({ k: 'pair', p, a: Math.random() < .5 ? 0 : 1 })); startRun({ q, xid: r.id, title: 'האוזן מתחדדת!' }); }
function openLesson(id) {
  const l = byId[id], i = LESSONS.indexOf(l), nx = nextLesson();
  if (S.done[id] || l === nx) return startLesson(id);
  if (i > LESSONS.indexOf(nx)) return ask('לקפוץ לכאן?', `יש לפני "${esc(l.title)}" שיעורים שעוד לא עשית. אפשר להתחיל מכאן, ותמיד אפשר לחזור אליהם.`, 'להתחיל מכאן', () => { S.cursor = i; save(); startLesson(id); });
  startLesson(id);
}

/* ---------- אירועים ---------- */
const ACT = {
  next: () => P && (P.locked || /intro|tip|rule/.test(P.s?.k)) && next(), quit: () => P.over || P.i === 0 ? endRun() : ask('לצאת מהשיעור?', 'המילים שכבר תרגלת נשמרו. השיעור עצמו יתחיל מההתחלה.', 'לצאת', () => endRun()), endrun: () => endRun(),
  check: () => { if (P.locked) return; const s = P.s; if (s.judge) { if (P.sel != null) s.judge(P.sel); } else s.check?.(); },
  peek: () => { const t = sp(P.s.it); $('#peek').innerHTML = `${es(t)} · ${tr(t)}`; }, said: () => P.s.said(), skip: () => next(), reveal: () => P.s.reveal(), ryes: () => P.s.rate(true), rno: () => P.s.rate(false),
  lasttip: () => sheet(`<div class="tipc"><h2>${esc(P.tip.title)}</h2>${tipHtml(P.tip)}</div><button class="btn" data-do="close">חזרה לתרגיל</button>`), close: closeSheet,
  review: () => startReview(due()), practice: () => startReview(shuf(Object.keys(S.srs).filter(k => itemByKey[k])).sort((a, b) => S.srs[a].b - S.srs[b].b)), hard: () => startReview(Object.keys(S.srs).filter(k => S.srs[k].w > 0 && itemByKey[k]).sort((a, b) => S.srs[b].w - S.srs[a].w)),
  share, export: exportData, import: importData, reset: () => ask('למחוק את כל ההתקדמות?', 'השיעורים, המילים, הרצף, הנקודות, מה שקנית וההקלטות יימחקו מהדפדפן הזה. אי אפשר לבטל. כדאי לשמור גיבוי קודם.', 'למחוק הכול', () => { localStorage.removeItem(KEY); indexedDB.deleteDatabase('dale-voice'); S = load(); S.welcomed = true; save(); theme(); go('learn'); }),
};
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
  if (d.say) return say(d.say, +d.rate || 1, d.alt === '1', b.classList.contains('play') ? b : null);
  if (d.do) return ACT[d.do]?.();
  if (d.go) return go(d.go);
  if (d.start) return startLesson(d.start);
  if (d.again) { const id = d.again; $('#les').remove(); P = null; document.body.style.overflow = ''; history.replaceState(null, ''); return startLesson(id); }
  if (d.open) return openLesson(d.open);
  if (d.unit) { lvl = UNITS.find(u => u.id === d.unit).level; return go('path'); }
  if (d.lvl) { lvl = d.lvl; render(); return scrollTo(0, 0); }
  if (d.seg) { seg = d.seg; return render(); }
  if (d.op != null && P && !P.locked) { P.sel = +d.op; $$('#les .ops .op').forEach((o, i) => o.classList.toggle('sel', i === P.sel)); return checkBtn(false); }
  if (d.ins) { const I = $('#ti'); if (I.disabled) return; const p = I.selectionStart ?? I.value.length; I.setRangeText(d.ins, p, I.selectionEnd ?? p, 'end'); I.focus(); return I.oninput(); }
  if (d.set) { S.set[d.set] = isNaN(d.v) ? d.v : +d.v; save(); theme(); return redraw(); }
  if (d.sw) { S.set[d.sw] = !S.set[d.sw]; save(); return b.setAttribute('aria-checked', S.set[d.sw]); }
  if (d.read) return startReading(+d.read); if (d.sound) return startSounds(+d.sound);
  if (d.rec) return playRec(d.rec); if (d.delrec) return dbDo('readwrite', s => s.delete(d.delrec)).then(drawVoice);
  if (d.buy) { const it = shopItem[d.buy]; return ask(`לקנות ${it.t}?`, `המחיר ${it.cost} נקודות. יישארו לך ${S.pts - it.cost}.`, 'לקנות', () => { if (!buy(S, it.id, dkey)) return; save(); theme(); redraw(); blip(true); toast({ shield: 'המגן מוכן. הוא יפעל לבד אם תפספס יום.'.replace('תפספס', S.set.g === 'f' ? 'תפספסי' : 'תפספס'), boost: 'שלושת השיעורים הבאים שווים כפול', repair: `הרצף חזר: ${streak()} ימים` }[it.id] || `${it.t}: שלך!`); }); }
  if (d.wear) { const it = shopItem[d.wear]; if (!S.own[it.id]) return; if (it.kind === 'skin') S.skin = S.skin === it.id ? '' : it.id; else if (S.wear[it.slot] === it.id) delete S.wear[it.slot]; else S.wear[it.slot] = it.id; save(); theme(); return redraw(); }
  if (d.unfriend) { S.friends = S.friends.filter(f => f.n !== d.unfriend); save(); return render(); }
  if (d.letter) { const L = LETTERS[d.letter], ex = split(L[3]); say(L[1]); return sheet(`<div class="mid"><div class="bigw">${es(L[0].toUpperCase() + ' ' + L[0])}</div><div class="he">שם האות: ${es(L[1])}</div><p class="b">${L[2]}</p></div><div class="list" style="margin:18px 0">${ex.map(x => `<div><span>${es(x[0])} · ${tr(x[0])}<br><span class="mut sm">${x[1]}</span></span>${playBtn(x[0])}</div>`).join('')}</div><button class="btn" data-do="close">סגירה</button>`); }
  if (d.word) { const it = itemByKey[d.word], t = sp(it), sn = it.lesson.sents.filter(x => norm(sp(x)).split(' ').some(z => z === norm(t).split(' ').pop())).slice(0, 2), r = S.srs[it.key]; say(t); return sheet(`<div class="mid"><div class="bigw ${t.length > 12 ? 'long' : ''}">${es(t)}</div>${tr(t)}<div class="he">${esc(he(it))}</div><div class="ctl"><button class="pill" data-say="${esc(t)}" data-rate=".6">לאט</button>${playBtn(t, 'big')}</div></div>${sn.length ? `<div class="list" style="margin-top:20px">${sn.map(x => `<div><span>${es(sp(x))}<br><span class="mut sm">${esc(he(x))}</span></span>${playBtn(sp(x))}</div>`).join('')}</div>` : ''}<p class="mut sm" style="margin:16px 0">${it.lesson.unit.title} · ${r ? `חזרה הבאה: ${r.due <= dkey() ? 'היום' : r.due.split('-').reverse().slice(0, 2).join('/')}` : ''}</p><button class="btn" data-do="close">סגירה</button>`); }
});
document.addEventListener('input', e => { if (e.target.id === 'find') { find = e.target.value; $('#wl').innerHTML = wl(); } if (e.target.id === 'nm') { S.name = e.target.value.slice(0, 20); save(); } });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if ($('.shade')) return closeSheet(); if (P) return ACT.quit(); }
  if (!P || $('.shade')) return;
  if (e.key === 'Enter' && (e.target.id === 'ti' || !e.target.closest?.('button'))) { const b = $('#les .foot .btn:not([disabled])'); if (b) { e.preventDefault(); b.click(); } }
  else if (/^[1-4]$/.test(e.key) && e.target.id !== 'ti') $$('#les .ops .op')[e.key - 1]?.click();
});
addEventListener('hashchange', () => { if (!P) render(); });

/* פתיחה */
function welcome() {
  sheet(`<div class="end"><div style="width:150px;margin:auto">${bull('joy')}</div><h2>${es('¡Hola!')} ברוכים הבאים לדאלה</h2><p class="mut">ספרדית מדוברת, שיעור של כמה דקות ביום. שתי שאלות ומתחילים.</p></div><div class="list" style="margin:18px 0"><div style="flex-wrap:wrap"><span class="b">איך לפנות אליך?</span><span class="opt" id="wg"><button data-w="g:m" aria-pressed="true">זכר</button><button data-w="g:f" aria-pressed="false">נקבה</button></span></div><div style="flex-wrap:wrap"><span class="b">איזו ספרדית?</span><span class="opt"><button data-w="v:es" aria-pressed="true">ספרד</button><button data-w="v:la" aria-pressed="false">אמריקה הלטינית</button></span></div></div><button class="btn" id="wgo">${es('¡Vamos!')}</button>`);
  $$('[data-w]').forEach(b => b.onclick = () => { const [k, v] = b.dataset.w.split(':'); S.set[k] = v; $$('[data-w]', b.parentNode).forEach(x => x.setAttribute('aria-pressed', x === b)); });
  $('#wgo').onclick = () => { S.welcomed = true; save(); closeSheet(); render(); };
}
theme(); sweep(); render(); if (!S.welcomed) welcome();
document.addEventListener('visibilitychange', () => { if (!document.hidden && !P && !$('.shade')) { sweep(); redraw(); } });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
if (location.hostname === 'localhost') window.__dale = { res, drop: () => { $('#les')?.replaceWith(); $$('.conf').forEach(c => c.replaceWith()); P = null; document.body.style.overflow = ''; }, run: () => P, S: () => S, startLesson, LESSONS, startReading, startSounds };
