// מריצים בקונסול ב-localhost: עובר על כל השיעורים ועונה נכון (או שגוי בהסתברות wrong)
window.autoplay = async (ids, wrong = 0) => {
  const D = window.__dale, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], log = [], kinds = {};
  speechSynthesis.speak = () => {};
  const nap = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
  const clean = x => x.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}'"׳״]+$/gu, '').toLowerCase();
  const btn = () => $('#les .foot .btn');
  for (const id of ids) {
    try {
      D.drop(); D.startLesson(id); let n = 0;
      while (!D.run().over && n++ < 90) {
        const s = D.run().s, bad = Math.random() < wrong; kinds[s.k] = (kinds[s.k] || 0) + 1;
        if ($('#les .body').scrollWidth > innerWidth) log.push([id, s.k, 'גלישה לרוחב', s.it?.es]);
        if (s.k === 'intro' || s.k === 'tip') { btn().click(); continue; }
        if (['choice', 'gap', 'dlg'].includes(s.k)) {
          const ri = s.k === 'choice' ? s.ops.findIndex(o => o.key === s.it.key) : s.ops.indexOf(s.k === 'gap' ? s.g.ans : s.d.right.es);
          if (s.ops.length < 3) log.push([id, s.k, 'מעט אפשרויות']);
          const t = $$('#les .ops .op').map(o => o.textContent); if (new Set(t).size < t.length) log.push([id, s.k, 'כפולים', t.join('|')]);
          $$('#les .ops .op')[bad ? (ri + 1) % s.ops.length : ri].click(); btn().click();
        } else if (s.k === 'match') {
          if (s.its.length < 3) log.push([id, 'match', s.its.length]);
          for (let i = 0; i < s.its.length; i++) for (const b of $$('[data-he]').filter(x => !x.disabled)) {
            const a = $(`[data-es="${i}"]`); if (a.disabled) break; if (!a.classList.contains('sel')) a.click(); b.click();
          }
        } else if (s.k === 'tiles') {
          if (bad) $('#les .bank .tl').click();
          else { const src = D.res(s.rev ? s.it.he : s.it.es); for (const w of src.split(/\s+/).map(clean).filter(Boolean)) { const b = $$('#les .bank .tl:not(.used)').find(x => x.textContent.toLowerCase() === w); if (!b) { log.push([id, 'אריח חסר', w, src]); break; } b.click(); } }
          btn().click();
        } else if (s.k === 'type') { const I = $('#ti'); I.value = bad ? 'zzz' : D.res(s.it.es); I.oninput(); btn().click(); }
        else if (s.k === 'speak') btn().click();
        else if (s.k === 'recall') { btn().click(); $(bad ? '[data-do=rno]' : '[data-do=ryes]').click(); }
        if (!D.run().locked) { log.push([id, s.k, 'לא ננעל', s.it?.es]); break; }
        if (!bad && s.k !== 'match' && $('#les .foot').classList.contains('no')) log.push([id, s.k, 'נפסל בטעות', s.it?.es]);
        btn().click(); if (n % 12 === 0) await nap();
      }
      if (!D.run().over) log.push([id, 'לא נגמר', n]); else if (!wrong && !D.S().done[id]) log.push([id, 'לא סומן']);
    } catch (e) { log.push([id, String(e), (e.stack || '').split('\n')[1]]); }
    await nap();
  }
  D.drop();
  return { log: log.slice(0, 40), n: log.length, kinds };
};
