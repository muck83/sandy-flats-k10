/* Tests the level check's staircase, the area map and the skill codes: node g23/tools/validate-check.js */
const fs = require('fs'), path = require('path'); global.window = {}; const g = path.join(__dirname, '..');
['catalog.js', 'topics.js'].forEach((f) => eval(fs.readFileSync(path.join(g, f), 'utf8'))); eval(fs.readFileSync(path.join(g, 'check.js'), 'utf8')); global.localStorage = { getItem: () => null, setItem() {} }; eval(fs.readFileSync(path.join(g, 'store.js'), 'utf8'));
const C = window.G23Check, S = window.G23Store; let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const pool = C.pool(); C.DOMAINS.forEach((d) => { const gs = Object.keys(pool[d]).sort((a, b) => a - b); ok(gs.length >= 4, d + ' has too few grades'); gs.forEach((x) => ok(pool[d][x].length >= 3, d + ' Grade ' + x + ' has fewer than 3 skills'));
  // a student who can do everything up to grade T and nothing above ends at T, from any starting grade
  for (const start of [2, 5, 8, 10]) for (let T = -1; T < gs.length; T++) { const st = C.stair(gs, start); let n = 0; while (!st.done && n++ < 60) C.answer(st, st.at <= T); ok(st.done && st.level === T, d + ' start ' + start + ' true level ' + T + ' got ' + st.level); }
  for (let t = 0; t < 2000; t++) { const st = C.stair(gs, 2 + t % 9); let n = 0; while (!st.done && n++ < 80) C.answer(st, Math.random() < 0.6); ok(st.done, 'a random student never finishes'); } });
const codes = {}; window.G23_PRACTICE.forEach((p) => { const c = S.skillCode(p.id); ok(/^[A-Z]{3}\d{3}$/.test(c), 'code shape ' + c); ok(!codes[c], 'code ' + c + ' is shared by ' + codes[c] + ' and ' + p.id); codes[c] = p.id; ok(S.skillByCode(c.toLowerCase()).id === p.id, 'code lookup ' + c); });
console.log(bad ? 'CHECK CHECK FAILED: ' + bad : 'CHECK CHECK OK: staircases end at the true level, ' + Object.keys(codes).length + ' skill codes are unique'); process.exit(bad ? 1 : 0);
