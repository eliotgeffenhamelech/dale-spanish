import assert from 'assert'; import { settle, streakOf, buy, canRepair, blocked, shopItem, SHOP } from '../js/shop.js';
let now = 1000; const key = o => 'd' + (now + o), mk = (on, x = {}) => ({ days: Object.fromEntries(on.map(d => ['d' + d, { xp: 20 }])), pts: 500, shields: 0, boost: 0, own: {}, wear: {}, skin: '', broke: null, ...x });
let S = mk([997, 998, 999]); assert.equal(settle(S, key), 0); assert.equal(streakOf(S.days, key), 3);               // רצף רגיל
S = mk([996, 997, 998], { shields: 2 }); assert.equal(settle(S, key), 1); assert.equal(S.shields, 1); assert.equal(streakOf(S.days, key), 3); assert.equal(settle(S, key), 0); assert.equal(S.shields, 1); // יום אחד, פעם אחת
S = mk([995, 996, 997], { shields: 2 }); assert.equal(settle(S, key), 2); assert.equal(streakOf(S.days, key), 3);    // יומיים
S = mk([994, 995, 996], { shields: 2 }); assert.equal(settle(S, key), 0); assert.equal(S.shields, 2); assert.equal(streakOf(S.days, key), 0); // מעט מדי מגנים: לא מתבזבזים
assert(buy(S, 'shield', key)); assert.equal(settle(S, key), 0); assert.equal(S.shields, 3);                          // מגן שנקנה אחרי לא פועל לאחור
assert.equal(blocked(S, shopItem.shield, key), 'יש לך את המקסימום'); assert(!buy(S, 'shield', key));
S.days.d1000 = { xp: 5 }; settle(S, key); assert.equal(streakOf(S.days, key), 1); assert.equal(canRepair(S, key), 3);
assert(buy(S, 'repair', key)); assert.equal(streakOf(S.days, key), 4); assert.equal(S.pts, 500 - 60 - 120); assert(!buy(S, 'repair', key));
S = mk([996, 997, 998]); settle(S, key); now = 1001; settle(S, key); assert.equal(canRepair(S, key), 3); assert(buy(S, 'repair', key)); assert.equal(streakOf(S.days, key), 3); now = 1000; // פספסו עוד יום לפני התיקון
S = mk([900, 901, 902]); settle(S, key); assert.equal(canRepair(S, key), 0);                                          // רצף ישן מאוד
S = mk([996, 997]); settle(S, key); now = 1004; assert.equal(canRepair(S, key), 0); now = 1000;                       // מאוחר מדי לתיקון
S = mk([]); assert.equal(settle(S, key), 0); assert.equal(S.broke, null);                                             // משתמש חדש
S = mk([999], { pts: 59 }); assert(!buy(S, 'shield', key)); assert.equal(S.pts, 59);
S = mk([999], { pts: 5000 }); for (const it of SHOP.filter(i => i.kind !== 'use')) { assert(buy(S, it.id, key)); assert(!buy(S, it.id, key)); } assert.equal(S.wear.head, 'crown'); assert.equal(S.skin, 'noche');
assert(!buy(S, 'constructor', key)); console.log('shop ok');
