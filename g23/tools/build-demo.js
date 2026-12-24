/* Writes g23/seed-desk.js: simulated practice for the Grade 8 demo class, so the Practice Desk has something to show.
   Seven invented students answer real questions from the topics through the real scoring, each with a strength and a habit of
   slips. Times are stored as minutes ago. node g23/tools/build-demo.js (run after changing Grade 7-8 topics). */
const fs = require('fs'), vm = require('vm'), path = require('path'), g = path.join(__dirname, '..');
const ctx = { console, Math, URLSearchParams }; ctx.window = ctx; vm.createContext(ctx); const run = (f) => vm.runInContext(fs.readFileSync(path.join(g, f), 'utf8'), ctx);
ctx.G23Store = {}; ctx.G23Practice = {}; ['catalog.js', 'topics.js', 'practice.js', 'pkfig.js', 'pk.js'].forEach(run);
const P = ctx.G23Practice, has = (m) => fs.existsSync(path.join(g, 'practice/topics', m + '.js')); let seed = 20261224; const R = function () { seed = (seed + 0x6D2B79F5) | 0; var t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const T = ['g7-two-step', 'g7-percent', 'g8-exponents', 'g8-roots', 'g8-equations', 'g8-functions', 'g8-pythagoras', 'g8-transform', 'g8-linear-models'].filter(has); T.forEach((t) => run('practice/topics/' + t + '.js'));
const list = (m) => ctx.G23_PRACTICE.filter((p) => p.module === m && p.id !== m).slice(0, 5).map((p) => p.id);
// [sid, topics with chance of a right answer, how many skills each, days since the last session, sessions]
const K = { g804: [['g8-pythagoras', .93], ['g8-exponents', .9], ['g8-equations', .92], ['g8-functions', .88]], g805: [['g8-pythagoras', .5], ['g8-roots', .72], ['g7-two-step', .8], ['g8-exponents', .55]], g806: [['g8-pythagoras', .52], ['g8-exponents', .82], ['g8-transform', .7]], g807: [['g7-percent', .78], ['g8-equations', .5], ['g8-pythagoras', .86]], g808: [['g8-exponents', .5], ['g8-roots', .85], ['g8-linear-models', .75]], g809: [['g8-equations', .54], ['g8-functions', .8], ['g8-pythagoras', .55]], g810: [['g7-two-step', .9]] };
const out = { pr: {}, days: {}, live: {} };
Object.keys(K).forEach((sid, si) => {
  let when = 60 * 24 * 12 - si * 37; const recs = out.pr[sid] = {}, days = out.days[sid] = [];
  K[sid].filter((x) => has(x[0])).forEach(([m, p], mi) => list(m).slice(0, 4 - (si + mi) % 2).forEach((id, k) => {
    const r = recs[id] = { score: 0, best: 0, answered: 0, right: 0, ms: 0, tags: {}, recent: [], boards: 0, wrongRun: 0, runHigh: 0, flat: 0 }, n = 11 + Math.floor(R() * 14), keys = [], pk = Math.min(.97, p + (k === 0 ? .06 : 0));
    when = Math.max(si === 6 ? 60 * 24 * 6 : 40, when - 60 * (10 + Math.floor(R() * 22)));
    for (let i = 0; i < n && r.score < 100; i++) {
      const q = P.skills[id].make(r.score, R, keys.slice(0, 12)); keys.unshift(q.key); let ok = R() < pk, v = q.ans;
      if (!ok) { if (q.input === 'choice') { const o = q.choices.map((c, j) => j).filter((j) => j !== q.ans); v = o[Math.floor(R() * o.length)]; } else if (q.input === 'type') { const w = q.wrongs || []; if (w.length && R() < .85) v = [].concat(w[Math.floor(R() * R() * w.length)][0]).map((x) => String(+(+x).toFixed(3)).replace('-', '−')); else v = [].concat(q.ans).map((x, j) => (j ? x : String(+(ctx.G23PK.parse(x).v + 2).toFixed(3)).replace('-', '−'))); if (!q.multi) v = v[0]; } else v = q.ans + 1; if (q.check(v)) { ok = true; v = q.ans; } }
      const from = r.score, ms = 14000 + Math.floor(R() * 42000), tag = ok ? null : q.detect(v); r.score = P.score(r.score, ok); r.best = Math.max(r.best, r.score); r.answered++; if (ok) { r.right++; r.wrongRun = 0; } else { r.wrongRun++; r.tags[tag] = (r.tags[tag] || 0) + 1; if (r.wrongRun === 2) r.boards++; } r.ms += ms; when -= ms / 6e4 + .1;
      if (r.score > r.runHigh) { r.runHigh = r.score; r.flat = 0; } else r.flat++;
      const e = { ok, tag, ago: +Math.max(1, when).toFixed(1), from, to: r.score, sv: P.shown(q, v), sa: P.shown(q, q.ans), t: P.qtext(q) }; if (q.fig) e.pic = 1; r.recent.unshift(e);
    }
    r.recent = r.recent.slice(0, 14); r.recent.forEach((e, i) => { if (e.ok && i > 3) { delete e.t; delete e.sv; delete e.sa; } }); if (r.flat >= 8 && r.score < 70) r.stuck = 1; days.push([id, r.recent[0].ago, r.answered, r.right, r.ms]);
  }));
});
['g805', 'g806', 'g808', 'g804'].forEach((sid, i) => { const ids = Object.keys(out.pr[sid]), id = ids[Math.min(i, ids.length - 1)], r = out.pr[sid][id]; if (!r) return; out.live[sid] = { skill: id, score: r.score, q: (r.recent.find((e) => e.t) || {}).t || '', last: r.recent.slice(0, 5).map((e) => (e.ok ? 1 : 0)), ago: [0.3, 0.8, 4, 1][i] }; });
const G = (n, right, first, top) => ({ grade: n, first, top: !!top, n: 7, right });
out.levels = { g804: [G(9, 6, 2), G(7, 6, 3, 1), G(9, 5, 2), G(8, 5, 2), G(8, 5, 2)], g805: [G(7, 4, 2), G(5, 4, 3), G(6, 4, 2), G(6, 4, 2), G(7, 4, 2)], g806: [G(8, 5, 2), G(7, 5, 3, 1), G(6, 4, 2), G(5, 4, 2), G(6, 4, 2)], g807: [G(7, 4, 2), G(6, 4, 3), G(7, 4, 2), G(8, 5, 2), G(7, 4, 2)], g808: [G(6, 4, 2), G(5, 4, 3), G(7, 4, 2), G(7, 4, 2), G(8, 5, 2)] };
out.levelNext = ['g8-pythagoras.hyp', 'g8-exponents.' + (list('g8-exponents')[0] || '').split('.')[1]].filter((x) => ctx.G23_PRACTICE.some((p) => p.id === x));
// one finished quiz: real questions, real wrong answers
const qs = [...list('g8-pythagoras').slice(0, 3), ...list('g8-equations').slice(0, 3), ...list('g8-exponents').slice(0, 2)].map((skill, i) => ({ skill, level: 2, seed: 7000 + i * 13 }));
vm.runInContext(fs.readFileSync(path.join(g, 'check.js'), 'utf8'), ctx); const C = ctx.G23Check; const good = { g804: .95, g805: .55, g806: .65, g807: .75, g808: .5, g809: .6 };
out.quiz = { title: 'Unit check: triangles, equations, powers', items: qs, res: {} };
Object.keys(good).forEach((sid) => { out.quiz.res[sid] = qs.map((it) => { const q = P.skills[it.skill].make(C.SCORE[2], C.rand(it.seed), []); let ok = R() < good[sid], v = q.ans; if (!ok) { if (q.input === 'choice') v = (q.ans + 1) % q.choices.length; else if (q.input === 'type') { const w = (q.wrongs || [])[0]; v = w ? [].concat(w[0]).map((x) => String(+(+x).toFixed(3)).replace('-', '−')) : [].concat(q.ans).map(() => '1'); if (!q.multi) v = v[0]; } else v = q.ans + 1; ok = !!q.check(v); } return { ok, tag: ok ? null : q.detect(v), t: P.qtext(q), sv: P.shown(q, v), sa: P.shown(q, q.ans) }; }); });
fs.writeFileSync(path.join(g, 'seed-desk.js'), `/* GENERATED by g23/tools/build-demo.js: simulated practice for the Grade 8 demo class (invented students). Do not edit. */
window.G23SeedDesk = function (S) {
  var D = window.G23_DESK_DEMO; if (!D || S.pref('desk.seed') === D.v) return; var now = Date.now(), M = 6e4;
  Object.keys(D.pr).forEach(function (sid) { Object.keys(D.pr[sid]).forEach(function (id) { var r = JSON.parse(JSON.stringify(D.pr[sid][id])); r.recent.forEach(function (e) { e.at = now - e.ago * M; delete e.ago; }); r.last = r.recent[0].at; r.started = r.last - r.ms; if (r.stuck) r.stuckAt = r.last; r.sim = true; S.savePractice(sid, id, r); });
    var d = {}; D.days[sid].forEach(function (x) { var k = S.dayKey(now - x[1] * M); (d[k] = d[k] || {})[x[0]] = [x[2], x[3], x[4]]; }); try { localStorage.setItem('g23.pd.' + sid, JSON.stringify(d)); } catch (e) { } });
  Object.keys(D.live).forEach(function (sid) { var l = JSON.parse(JSON.stringify(D.live[sid])); S.setLive(sid, l); l.at = now - l.ago * M; try { localStorage.setItem('g23.plive.' + sid, JSON.stringify(l)); } catch (e) { } });
  var DM = window.G23Check ? G23Check.DOMAINS : []; Object.keys(D.levels).forEach(function (sid) { if (S.levels(sid).length) return; var o = {}; DM.forEach(function (d, i) { o[d] = D.levels[sid][i]; }); S.saveLevel(sid, { at: now - 9 * 864e5, domains: o, next: D.levelNext, sim: true }); });
  if (!S.quiz('demo-quiz')) { S.addQuiz({ id: 'demo-quiz', cls: 'DEMO8', sids: null, title: D.quiz.title, items: D.quiz.items, due: null, at: now - 2 * 864e5, sim: 1 }); Object.keys(D.quiz.res).forEach(function (sid) { S.saveQuizResult('demo-quiz', sid, { at: now - 2 * 864e5, done: now - 2 * 864e5 + 14 * M, ans: D.quiz.res[sid] }); }); }
  if (!S.practiceAssignments('DEMO8').length) S.assignPractice({ cls: 'DEMO8', sids: null, module: 'g8-pythagoras', skills: D.goal, target: 80, due: S.dayKey(now + 4 * 864e5), title: 'The Pythagorean theorem' });
  S.pref('desk.seed', D.v);
};
window.G23_DESK_DEMO = ` + JSON.stringify(Object.assign({ v: 'd1', goal: list('g8-pythagoras').slice(0, 4) }, out)) + ';\n');
console.log('demo: ' + Object.keys(out.pr).map((s) => s + ' ' + Object.keys(out.pr[s]).length).join(', ') + '; ' + Math.round(fs.statSync(path.join(g, 'seed-desk.js')).size / 1024) + ' KB');
