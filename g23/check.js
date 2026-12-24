/* G23Check: quizzes and the level check, on the same question generators as Practice to 100 (g23-practice.html?quiz=<id> or ?level=1).
   Neither changes a practice score. A quiz gives everyone the same questions (each item has a skill, a level and a seed), one try
   each, and shows the results at the end. The level check asks short sets in five areas, moving up a grade after two right in a
   set and down after two wrong, until it finds the highest grade passed. It is a planning estimate, not a standardised test.
   The pure parts (domains, stairs) also run in Node: g23/tools/validate-check.js. */
(function (root) {
  'use strict';
  var C = root.G23Check = {};
  C.DOMAINS = ['Number and operations', 'Fractions, ratios and percents', 'Algebra and functions', 'Geometry and measurement', 'Data and probability'];
  var ALG = ['as-equal', 'md-patterns', 'md-twostep', 'g4-patterns', 'g4-multistep', 'g4-compare-times', 'g5-expressions', 'g5-patterns'];
  C.domain = function (info) {
    var s = info.strand || ''; if (ALG.indexOf(info.id) >= 0 || /Expressions|Algebra$|Functions/.test(s)) return C.DOMAINS[2];
    if (/Fractions|Ratios/.test(s)) return C.DOMAINS[1]; if (/Data|Statistic/.test(s) && !/Measurement and data/.test(s)) return C.DOMAINS[4]; if (/Geometry|Measurement/.test(s)) return /lineplot/.test(info.id) ? C.DOMAINS[4] : C.DOMAINS[3];
    return C.DOMAINS[0];
  };
  // { domain: { grade: [skill entries] } }, without the mixed reviews
  C.pool = function () { var by = {}, inf = {}; (root.G23_BUILT || []).concat(root.G23_TOPICS || []).forEach(function (b) { inf[b.id] = b; }); C.DOMAINS.forEach(function (d) { by[d] = {}; }); (root.G23_PRACTICE || []).forEach(function (p) { if (p.id === p.module || !inf[p.module]) return; var d = by[C.domain(inf[p.module])], g = String(p.grade); (d[g] = d[g] || []).push(p); }); return by; };
  /* one area's staircase: { grades, at (index), set: [1, 0], pass: {i}, fail: {i}, n, right, done, level: index of the highest grade passed, or -1 } */
  C.stair = function (grades, start) { var at = 0; grades.forEach(function (g, i) { if (+g <= +start) at = i; }); return { grades: grades, at: at, set: [], pass: {}, fail: {}, n: 0, right: 0, done: !grades.length, level: null }; };
  C.answer = function (st, ok) {
    st.n++; if (ok) st.right++; st.set.push(ok ? 1 : 0); var r = st.set.filter(Boolean).length, w = st.set.length - r;
    if (r >= 2) { st.pass[st.at] = 1; st.set = []; if (st.at === st.grades.length - 1 || st.fail[st.at + 1]) { st.done = true; st.level = st.at; } else st.at++; }
    else if (w >= 2) { st.fail[st.at] = 1; st.set = []; if (st.at === 0 || st.pass[st.at - 1]) { st.done = true; st.level = st.at - 1; } else st.at--; }
    return st;
  };
  // words for a result: grade passed, or below the first grade there is
  C.levelText = function (r) { return r.grade == null ? 'Below Grade ' + r.first : 'Grade ' + r.grade + (r.top ? ' or above' : ''); };
  C.rand = function (seed) { seed = seed | 0; return function () { seed = (seed + 0x6D2B79F5) | 0; var t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  C.SCORE = { 1: 15, 2: 55, 3: 78, 4: 94 };

  /* ---------- browser ---------- */
  var S = root.G23Store, P, FR, el;
  function meta(id) { return (root.G23_PRACTICE || []).filter(function (p) { return p.id === id; })[0]; }
  var loaded = {};
  function withSkill(id, cb) { var m = meta(id); if (!m) return cb(null); var need = P.srcs(m).filter(function (f) { return !loaded[f]; }); need.forEach(function (f) { loaded[f] = 1; }); P.load(need, function () { cb(P.skills[id]); }); }
  C.make = function (K, level, seed) { var q = K.make(C.SCORE[level] || 55, C.rand(seed), []); P.modFrac(q, K); return q; };
  // one question on a card, no feedback: done(v, ok, tag)
  function ask(card, q, K, btn, done) {
    var auto = function (s) { return P.autoFrac(q, s); }; card.innerHTML = ''; card.classList.remove('has-fig', 'no-left');
    card.appendChild(el('div', { 'class': 'g23-sayrow' }, [el('p', { 'class': 'g23-say', text: auto(q.text) })]));
    var left = el('div', { 'class': 'pr-left' }), right = el('div', { 'class': 'pr-right' }), d, picked = null; card.appendChild(el('div', { 'class': 'pr-body' }, [left, right]));
    if (q.eq && !/story|compare/.test(q.kind || '') && q.showEq !== false) right.appendChild(el('div', { 'class': 'g23-eq', html: q.eq.map(function (x) { return auto(String(x)); }).join(' ') }));
    var fg = q.fig ? (q.fig.line ? P.figLine(q.fig.line, K) : q.fig.node()) : null; if (fg) { left.appendChild(fg); card.classList.add('has-fig'); } else card.classList.add('no-left');
    var go = el('button', { type: 'button', 'class': 'g23-check', text: btn }), msg = el('div', { 'class': 'g23-fb', role: 'status' });
    if (q.input === 'choice') {
      var long = !q.pics && q.choices.some(function (c) { return String(FR.plain(c)).length > 14; }), box = el('div', { 'class': 'g23-choices pr-choices' + (long ? ' long' : '') + (q.pics ? ' pics' : ''), role: 'group', 'aria-label': 'Choices' });
      var bs = q.choices.map(function (c, i) { var b = el('button', { type: 'button', 'class': 'g23-choice', 'aria-pressed': 'false', text: q.choicesHtml ? null : auto(String(c)), html: q.choicesHtml ? auto(q.choicesHtml[i]) : null, 'aria-label': q.choicesHtml ? String(c) : null, onclick: function () { picked = i; bs.forEach(function (x, j) { x.setAttribute('aria-pressed', j === i ? 'true' : 'false'); x.classList.toggle('picked', j === i); }); go.disabled = false; } }); box.appendChild(b); return b; });
      d = { node: box, get: function () { return picked; } }; go.disabled = true;
    } else if (q.input === 'type') d = root.G23PK.field(q, el, function () { go.click(); }); else d = root.G23Dial({ places: q.places || ['t', 'o'], signed: !!q.signed, labels: q.dialLabels });
    right.appendChild(d.node); right.appendChild(el('div', { 'class': 'g23-checkrow' }, [go])); right.appendChild(msg);
    go.onclick = function () { var v = d.get(); if (v === null) return; if (q.input === 'type') { var h = q.hold(v); if (h) { msg.textContent = h; return; } } go.disabled = true; var ok = !!q.check(v); done(v, ok, ok ? null : q.detect(v)); };
  }
  function head(app, me, title, sub, bar) { document.title = title; app.appendChild(el('header', { 'class': 'pr-head' }, [el('div', { 'class': 'pr-title' }, [el('a', { href: 'g23.html', 'class': 'g23-link', text: '← My work' }), el('h1', { text: title }), el('span', { 'class': 'pr-kicker', text: me.pic + ' ' + me.name + ' · ' + sub })])])); var fill = el('i', { 'class': 'pr-fill' }), t = el('small', { 'class': 'pr-stats' }); app.appendChild(el('section', { 'class': 'pr-meter qz-meter' }, [el('div', { 'class': 'pr-barwrap' }, [el('div', { 'class': 'pr-bar' }, [fill]), t])])); return function (p, s) { fill.style.width = Math.round(100 * p) + '%'; t.textContent = s; }; }
  C.run = function (app, me, q0, elx) {
    el = elx; P = root.G23Practice; FR = root.G23Frac; document.body.classList.add('pk', 'qz'); var g = +(S.cls(me.cls) || {}).grade; if (g >= 6) document.body.classList.add('g23-older');
    return q0.get('quiz') ? quiz(app, me, S.quiz(q0.get('quiz'))) : level(app, me, g || 2);
  };
  function quiz(app, me, Q) {
    if (!Q) { app.appendChild(el('p', { text: 'This quiz is not here any more. Ask your teacher.' })); return; }
    var bar = head(app, me, Q.title, 'Quiz'), card = el('section', { 'class': 'g23-card pr-card' }), R = S.quizResult(Q.id, me.sid) || { at: Date.now(), ans: [], done: 0 }; app.appendChild(card); P.fit(card);
    function next() {
      var i = R.ans.length; bar(i / Q.items.length, i < Q.items.length ? 'Question ' + (i + 1) + ' of ' + Q.items.length : 'Finished');
      if (i >= Q.items.length) { if (!R.done) { R.done = Date.now(); if (me.sid !== 'preview') S.saveQuizResult(Q.id, me.sid, R); } return results(); }
      var it = Q.items[i]; withSkill(it.skill, function (K) { if (!K) { R.ans.push({ ok: false, skip: 1 }); return next(); } var q = C.make(K, it.level, it.seed); ask(card, q, K, i === Q.items.length - 1 ? 'Finish' : 'Next ➜', function (v, ok, tag) { R.ans.push({ ok: ok, tag: tag, t: P.qtext(q), sv: P.shown(q, v), sa: P.shown(q, q.ans) }); if (me.sid !== 'preview') S.saveQuizResult(Q.id, me.sid, R); next(); }); });
    }
    function results() {
      var n = R.ans.filter(function (a) { return a.ok; }).length, miss = {}; R.ans.forEach(function (a, i) { if (!a.ok) miss[Q.items[i].skill] = 1; });
      card.innerHTML = ''; card.className = 'g23-card'; card.appendChild(el('h2', { 'class': 'qz-h', text: n + ' of ' + Q.items.length + ' right' }));
      card.appendChild(el('ol', { 'class': 'qz-list' }, R.ans.map(function (a) { return el('li', { 'class': a.ok ? 'ok' : 'no' }, [el('span', { text: a.t || 'Not available' }), el('b', { text: a.ok ? '✓ ' + a.sv : '✗ ' + (a.sv || '') + (a.sa ? '  (answer: ' + a.sa + ')' : '') })]); })));
      var ids = Object.keys(miss); if (ids.length) { card.appendChild(el('h3', { 'class': 'qz-h', text: 'Practise these next' })); card.appendChild(el('ul', { 'class': 'qz-next' }, ids.map(function (id) { var m = meta(id) || { title: id }; return el('li', {}, [el('a', { href: 'g23-practice.html?s=' + id, text: m.title + ' ➜' })]); }))); }
      card.appendChild(el('a', { 'class': 'g23-go', href: 'g23.html', text: 'Back to my work' }));
    }
    next();
  }
  function level(app, me, grade) {
    var pool = C.pool(), bar = head(app, me, 'Level check', 'finds where to start'), card = el('section', { 'class': 'g23-card pr-card' }); app.appendChild(card); P.fit(card);
    var L = S.levelNow(me.sid); if (!L) { L = { at: Date.now(), seen: {}, missed: [], d: {} }; C.DOMAINS.forEach(function (n) { L.d[n] = C.stair(Object.keys(pool[n]).sort(function (a, b) { return a - b; }), grade); }); }
    function begin() {
      card.appendChild(el('div', { 'class': 'pr-done' }, [el('h2', { text: 'Find your starting point' }), el('p', { text: 'You will get questions from five areas of maths. Some will feel easy and some will be new to you. That is how it works, so just try your best.' }), el('p', { text: 'It takes about 20 to 30 minutes. You can stop and come back later. Your practice scores do not change.' }), el('div', { 'class': 'g23-nextrow' }, [el('button', { type: 'button', 'class': 'g23-go', text: 'Start ➜', onclick: next })])]));
    }
    function next() {
      var open = C.DOMAINS.filter(function (n) { return !L.d[n].done; }), done = 5 - open.length, n = C.DOMAINS.reduce(function (a, x) { return a + L.d[x].n; }, 0);
      bar((done + (open.length ? Math.min(0.9, L.d[open[0]].n / 9) : 0)) / 5, open.length ? 'Area ' + (done + 1) + ' of 5: ' + open[0] + ' · question ' + (n + 1) : 'Finished');
      if (!open.length) return finish();
      var st = L.d[open[0]], g = st.grades[st.at], list = pool[open[0]][g], mods = {}; list.forEach(function (p) { mods[p.module] = 1; });
      var fresh = list.filter(function (p) { return !L.seen[p.id] && !L.seen['m:' + p.module]; }), any = list.filter(function (p) { return !L.seen[p.id]; }), use = fresh.length ? fresh : any.length ? any : list, p = use[Math.floor(Math.random() * use.length)];
      withSkill(p.id, function (K) { if (!K) { L.seen[p.id] = 1; return next(); } var q = C.make(K, 2, 1 + Math.floor(Math.random() * 1e9)); ask(card, q, K, 'Next ➜', function (v, ok) { L.seen[p.id] = 1; L.seen['m:' + p.module] = 1; if (!ok) L.missed.push(p.id); C.answer(st, ok); if (me.sid !== 'preview') S.levelNow(me.sid, L); next(); }); });
    }
    function finish() {
      var out = { at: Date.now(), domains: {}, next: [] };
      C.DOMAINS.forEach(function (n) { var st = L.d[n], i = st.level, up = st.grades[Math.min(st.grades.length - 1, i + 1)]; out.domains[n] = { grade: i < 0 ? null : +st.grades[i], first: +st.grades[0], top: i === st.grades.length - 1, n: st.n, right: st.right }; var miss = L.missed.filter(function (id) { var m = meta(id); return m && String(m.grade) === up && pool[n][up].indexOf(m) >= 0; }), rest = pool[n][up].filter(function (p) { return miss.indexOf(p.id) < 0; }); if (!out.domains[n].top) miss.concat(rest.map(function (p) { return p.id; })).slice(0, 3).forEach(function (id) { out.next.push(id); }); });
      if (me.sid !== 'preview') { S.saveLevel(me.sid, out); S.levelNow(me.sid, null); }
      card.innerHTML = ''; card.className = 'g23-card'; card.appendChild(el('h2', { 'class': 'qz-h', text: 'Your starting points' })); card.appendChild(el('p', { text: 'These skills are a good place to grow next. Your teacher can see them too.' }));
      card.appendChild(el('ul', { 'class': 'qz-next' }, out.next.map(function (id) { var m = meta(id); return el('li', {}, [el('a', { href: 'g23-practice.html?s=' + id, text: m.title + ' ➜' })]); })));
      card.appendChild(el('a', { 'class': 'g23-go', href: 'g23.html', text: 'Back to my work' }));
    }
    if (Object.keys(L.seen).length) next(); else begin();
  }
})(typeof window !== 'undefined' ? window : globalThis);
