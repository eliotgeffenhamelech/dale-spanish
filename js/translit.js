// ספרדית -> תעתיק עברי מנוקד. ההברה המוטעמת מסומנת ב-<b>.
const V = 'aeiouáéíóúü', ACC = 'áéíóú', PLAIN = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u', ü: 'u' };
const FINAL = { נ: 'ן', מ: 'ם', צ: 'ץ', פ: 'ף' };
const LET = { b: 'בּ', v: 'בּ', d: 'ד', f: 'פ', g: 'ג', j: 'ח', k: 'ק', l: 'ל', m: 'מ', n: 'נ', p: 'פּ', r: 'ר', R: 'רר', s: 'ס', t: 'ט', w: 'ו', y: 'י', C: 'צ׳', Z: 'ת׳' };

function phonemes(w, spain) {
  const out = [], n = w.length, soft = c => c && 'eiéí'.includes(c);
  const jx = /^(méxico|mexic)/.test(w);
  for (let i = 0; i < n; i++) {
    const c = w[i], d = w[i + 1];
    if (V.includes(c)) { out.push({ v: PLAIN[c] || c, acc: ACC.includes(c) }); continue; }
    if (c === 'c' && d === 'h') { out.push({ c: 'C' }); i++; }
    else if (c === 'l' && d === 'l') { out.push({ c: 'y' }); i++; }
    else if (c === 'r' && d === 'r') { out.push({ c: 'R' }); i++; }
    else if (c === 'q') { out.push({ c: 'k' }); if (d === 'u') i++; }
    else if (c === 'g' && d === 'u' && soft(w[i + 2])) { out.push({ c: 'g' }); i++; }
    else if (c === 'g') out.push({ c: soft(d) ? 'j' : 'g' });
    else if (c === 'c') out.push({ c: soft(d) ? (spain ? 'Z' : 's') : 'k' });
    else if (c === 'z') out.push({ c: spain ? 'Z' : 's' });
    else if (c === 'h') continue;
    else if (c === 'x') { if (jx) out.push({ c: 'j' }); else out.push({ c: 'k' }, { c: 's' }); }
    else if (c === 'ñ') out.push({ c: 'n' }, { c: 'y' });
    else if (c === 'y') out.push(d && V.includes(d) ? { c: 'y' } : { v: 'i', y: true });
    else if (LET[c]) out.push({ c });
  }
  return out;
}

function word(w, spain) {
  const ph = phonemes(w, spain), strong = p => p && p.v && ('aeo'.includes(p.v) || p.acc);
  // i/u לא מוטעמות ליד תנועה אחרת הופכות לחצי תנועה
  ph.forEach((p, i) => {
    if (!p.v || p.acc || !'iu'.includes(p.v) || p.glide) return;
    const nx = ph[i + 1], pv = ph[i - 1];
    if (nx && nx.v && !p.y && !nx.y) p.glide = 'pre';
    else if (pv && pv.v && !pv.glide) p.glide = 'post';
  });
  const nuc = ph.filter(p => p.v && !p.glide);
  let st = nuc.find(p => p.acc);
  if (!st && nuc.length > 1) st = /[aeiouns]$/.test(w) ? nuc[nuc.length - 2] : nuc[nuc.length - 1];
  if (nuc.length < 2) st = null;
  let out = '', syl = '', stressed = false;
  const flush = () => { out += stressed ? `<b>${syl}</b>` : syl; syl = ''; stressed = false; };
  for (let i = 0; i < ph.length; i++) {
    const p = ph[i], nx = ph[i + 1], last = i === ph.length - 1;
    if (p.c) {
      let L = LET[p.c], ger = '';
      if (L.endsWith('׳')) { L = L[0]; ger = '׳'; }
      if (last) { syl += (FINAL[L] && p.c !== 'p' ? FINAL[L] : L) + ger; flush(); continue; }
      if (nx.c || (nx.glide === 'pre' && nx.v === 'i')) { syl += L + 'ְ' + ger; if (nx.c) flush(); continue; }
      p.L = L; p.ger = ger; syl += L; // הניקוד יתווסף עם התנועה
      if (nx.glide === 'pre') syl += ger;
      continue;
    }
    const pv = ph[i - 1], bare = !pv || pv.v;
    if (p.glide === 'pre') { syl += p.v === 'i' ? (bare ? 'י' : 'י') : (bare ? 'ו' : 'וּא'); p.did = true; continue; }
    if (p.glide === 'post') { syl += p.v === 'i' ? 'י' + (last ? 'י' : 'ְ') : 'אוּ'; flush(); continue; }
    if (bare && !(pv && pv.glide === 'pre')) syl += 'א';
    const ger = pv && pv.c ? pv.ger || '' : '';
    const end = last || false;
    syl += { a: 'ַ' + ger + (end ? 'ה' : ''), e: 'ֶ' + ger + (end ? 'ה' : ''), i: 'ִ' + ger + 'י', o: ger + 'וֹ', u: ger + 'וּ' }[p.v];
    if (p === st) stressed = true;
    if (!(nx && nx.glide === 'post')) flush();
  }
  if (syl) flush();
  return out;
}

export function translit(text, spain) {
  return text.toLowerCase().replace(/[a-záéíóúüñ]+/g, w => word(w, spain)).replace(/[¿¡]/g, '');
}
