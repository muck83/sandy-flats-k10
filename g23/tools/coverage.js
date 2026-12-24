/* Which standards have Practice to 100: node g23/tools/coverage.js [--list]
   Compares every content standard code for Grades 2-8, and the high-school codes this platform places in Grades 9-10, with the
   standards of the lesson modules (catalog.js, and the Grade 2-3 curriculum map) and the practice topics (topics.js). Fails if one has no practice. */
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '../..'); global.window = {};
eval(fs.readFileSync(path.join(root, 'g23/catalog.js'), 'utf8')); eval(fs.readFileSync(path.join(root, 'g23/topics.js'), 'utf8'));
const W = global.window, rng = (p, n) => Array.from({ length: n }, (_, i) => p + '.' + (i + 1));
const want = [].concat(rng('2.OA', 4), rng('2.NBT', 9), rng('2.MD', 10), rng('2.G', 3), rng('3.OA', 9), rng('3.NBT', 3), rng('3.NF', 3), rng('3.MD', 8), rng('3.G', 2),
  rng('4.OA', 5), rng('4.NBT', 6), rng('4.NF', 7), rng('4.MD', 7), rng('4.G', 3), rng('5.OA', 3), rng('5.NBT', 7), rng('5.NF', 7), rng('5.MD', 5), rng('5.G', 4),
  rng('6.RP', 3), rng('6.NS', 8), rng('6.EE', 9), rng('6.G', 4), rng('6.SP', 5), rng('7.RP', 3), rng('7.NS', 3), rng('7.EE', 4), rng('7.G', 6), rng('7.SP', 8), rng('8.NS', 2), rng('8.EE', 8), rng('8.F', 5), rng('8.G', 9), rng('8.SP', 4),
  rng('N-RN', 3), rng('N-Q', 3), ['N-CN.1', 'N-CN.2', 'N-CN.7'], rng('A-SSE', 3), ['A-APR.1', 'A-APR.2', 'A-APR.3', 'A-APR.7'], rng('A-CED', 4), ['A-REI.2', 'A-REI.3', 'A-REI.4', 'A-REI.5', 'A-REI.6', 'A-REI.7', 'A-REI.10', 'A-REI.11', 'A-REI.12'],
  ['F-IF.1', 'F-IF.2', 'F-IF.3', 'F-IF.4', 'F-IF.5', 'F-IF.6', 'F-IF.7', 'F-IF.8'], rng('F-BF', 4), rng('F-LE', 5), ['F-TF.1', 'F-TF.2', 'F-TF.8'], ['G-CO.1', 'G-CO.2', 'G-CO.3', 'G-CO.4', 'G-CO.5', 'G-CO.6', 'G-CO.7', 'G-CO.8', 'G-CO.9', 'G-CO.10', 'G-CO.11', 'G-CO.12'],
  ['G-SRT.1', 'G-SRT.2', 'G-SRT.3', 'G-SRT.4', 'G-SRT.5', 'G-SRT.6', 'G-SRT.7', 'G-SRT.8', 'G-SRT.11'], ['G-C.2', 'G-C.3', 'G-C.5'], ['G-GPE.1', 'G-GPE.2', 'G-GPE.4', 'G-GPE.5', 'G-GPE.6', 'G-GPE.7'], ['G-GMD.1', 'G-GMD.3', 'G-GMD.4', 'G-MG.1', 'G-MG.2'],
  rng('S-ID', 9), ['S-IC.1', 'S-IC.3'], rng('S-CP', 9));
const by = {}, norm = (s) => s.replace(/^([A-Z])\./, '$1-').replace(/(\.\d+)[a-e]$/, '$1');
const add = (std, id) => (String(std).match(/[2-8]\.(?:OA|NBT|NF|MD|G|RP|NS|EE|SP|F)\.\d+[a-e]?|[A-Z][-.][A-Z]{1,3}\.\d+[a-e]?/g) || []).forEach((c) => { c = norm(c); (by[c] = by[c] || []).push(id); });
W.G23_BUILT.forEach((b) => { if (W.G23_PRACTICE.some((p) => p.module === b.id)) add(b.standard, b.id); });
W.G23_TOPICS.forEach((t) => [t.standard].concat(t.also).forEach((s) => add(s, t.id)));
// lessons that practise more standards than the one they are filed under (checked against their skill lists)
const MORE = { 'g4-place-value': '4.NBT.1 4.NBT.3 4.NBT.4', 'g4-frac-equiv': '4.NF.2', 'g5-decimals': '5.NBT.1 5.NBT.4', 'g5-volume': '5.MD.3 5.MD.4', 'g5-coord': '5.G.2', 'g8-slope': '8.EE.5' };
Object.keys(MORE).forEach((m) => add(MORE[m], m));
const map = JSON.parse(fs.readFileSync(path.join(root, 'curriculum/grade2-3/curriculum-map.json'), 'utf8')), COVERS = { 'as-within100': ['add-2d', 'sub-2d'], 'me-mass-volume': ['mass-volume'], 'as-within1000': ['sub-1000'] };
map.modules.forEach((m) => { const ids = COVERS[m.id] || [m.id]; if (ids.some((id) => W.G23_PRACTICE.some((p) => p.module === id))) m.standards.forEach((s) => add(s, ids[0])); });
const miss = want.filter((c) => !by[c]);
if (process.argv.includes('--list')) want.forEach((c) => console.log(c.padEnd(9), (by[c] || ['NONE']).join(', ')));
const per = {}; W.G23_PRACTICE.forEach((p) => { per[p.grade] = (per[p.grade] || 0) + 1; });
console.log('practice skills by grade: ' + Object.keys(per).map((g) => 'G' + g + ' ' + per[g]).join(', ') + ' · total ' + W.G23_PRACTICE.length);
console.log(miss.length ? 'COVERAGE: ' + miss.length + ' of ' + want.length + ' standards have no practice: ' + miss.join(', ') : 'COVERAGE OK: all ' + want.length + ' standards have practice');
process.exit(miss.length ? 1 : 0);
