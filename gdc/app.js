/* The trainer page: course list, the four stages of a skill, free calculator, mixed review and printable cards. */
(function () {
  'use strict';
  var G = window.GDC, M = G.M, esc = G.esc, app = document.getElementById('app');
  var STAGES = ['Watch', 'Guided', 'On your own', 'Exam question'], KEY = 'keytrainer.v1', DAY = 864e5, GAP = [1, 3, 7, 14, 30];
  var S = { dev: '', done: {}, rev: {}, hl: true };
  try { var old = JSON.parse(localStorage.getItem(KEY)); if (old && old.done) S = old; } catch (e) { }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  var DEV = { falcon: { name: 'Falcon', like: 'Casio fx-CG100 method', C: G.Falcon }, oryx: { name: 'Oryx', like: 'TI-Nspire CX II method', C: G.Oryx } };
  var d = null, L = null, stage = 0, view = '', p = null, seed = 0, groups = [], steps = [], pos = 0, mem = {}, timer = null, playing = false, misses = 0, names = true, asked = null, tries = 0, helped = false, solved = false, presses = 0, review = false;
  function done(id) { var k = S.dev + ':' + id; return S.done[k] || (S.done[k] = [0, 0, 0, 0]); }
  function mark(i) { done(L.id)[i] = 1; if (i >= 2) { var k = S.dev + ':' + L.id, r = S.rev[k] || { n: 0 }; if (!r.due || r.due <= Date.now()) S.rev[k] = { n: Math.min(r.n + 1, 5), due: Date.now() + GAP[Math.min(r.n, 4)] * DAY }; } save(); }
  function stop() { playing = false; clearTimeout(timer); }
  function $(s) { return app.querySelector(s); }
  function go(h) { if (location.hash === '#' + h) route(); else location.hash = h; }

  /* ---------- frame ---------- */
  function frame(cls, html) {
    stop(); document.body.className = 'v-' + cls + ' d-' + S.dev;
    app.innerHTML = '<a class="skip" href="#main">Skip to content</a><header class="top"><a class="brand" href="#home"><b>Key</b> Trainer<span>IB Maths AI HL</span></a><nav>' + [['home', 'Skills'], ['free', 'Calculator'], ['review', 'Mixed review'], ['cards', 'Key cards']].map(function (q) { return '<a href="#' + q[0] + '"' + (cls === q[0] ? ' aria-current="page"' : '') + '>' + q[1] + '</a>'; }).join('') + '</nav><div class="swap" role="group" aria-label="Your calculator">' + Object.keys(DEV).map(function (k) { return '<button data-dev="' + k + '" aria-pressed="' + (S.dev === k) + '">' + DEV[k].name + '</button>'; }).join('') + '</div></header><main id="main" tabindex="-1">' + html + '</main>';
  }
  var FOOT = '<footer><p>Falcon and Oryx are original calculators made for this trainer. They follow the steps of the Casio fx-CG100 and the TI-Nspire CX II, with their own look and key arrangement. They are not made or approved by Casio, Texas Instruments or the IB, whose names belong to them.</p><p>Menus can move when a handheld is updated, so always choose by name. Your progress stays in this browser.</p></footer>';

  /* ---------- choose a calculator ---------- */
  function chooser() {
    frame('choose', '<section class="hero"><h1>Learn your calculator by pressing the keys</h1><p>Every calculator skill in Applications and Interpretation HL. Watch it, do it with help, do it alone, then use it in an exam-style question.</p><h2>Which calculator do you have?</h2><div class="pick">' + Object.keys(DEV).map(function (k) { return '<button class="pk pk-' + k + '" data-dev="' + k + '"><i class="mini"><i></i></i><b>' + (k === 'falcon' ? 'Casio fx-CG100' : 'TI-Nspire CX II') + '</b><span>Train on ' + DEV[k].name + '</span></button>'; }).join('') + '</div></section>' + FOOT);
  }
  /* ---------- skills ---------- */
  function home() {
    var all = G.COURSE.filter(function (q) { return S.hl || !q.hl; }), full = all.filter(function (q) { return done(q.id)[3]; }).length, nxt = all.filter(function (q) { return !done(q.id)[3]; })[0];
    frame('home', '<section class="intro"><div><h1>Skills</h1><p>' + full + ' of ' + all.length + ' skills finished on ' + DEV[S.dev].name + ' (' + DEV[S.dev].like + ').</p><div class="bar" role="img" aria-label="' + full + ' of ' + all.length + ' finished"><i style="width:' + 100 * full / all.length + '%"></i></div></div><div class="acts">' + (nxt ? '<a class="btn" href="#' + nxt.id + '-' + nextStage(nxt.id) + '">' + (full ? 'Continue' : 'Start') + ': ' + esc(nxt.title) + '</a>' : '') + '<label class="ck"><input type="checkbox" id="hl"' + (S.hl ? ' checked' : '') + '> Show HL-only skills</label></div></section>' +
      [1, 2, 3, 4, 5].map(function (t) { var a = all.filter(function (q) { return q.topic === t; }); return '<section class="topic t' + t + '"><h2><i>' + t + '</i>' + G.TOPICS[t] + '</h2><ul>' + a.map(function (q) { var f = done(q.id); return '<li><a href="#' + q.id + '-' + nextStage(q.id) + '"><span class="ttl">' + esc(q.title) + '</span><span class="meta">' + q.code + (q.hl ? ' <em>HL</em>' : '') + '</span><span class="dots" role="img" aria-label="' + f.filter(Boolean).length + ' of 4 stages done">' + f.map(function (v) { return '<i class="' + (v ? 'on' : '') + '"></i>'; }).join('') + '</span></a></li>'; }).join('') + '</ul></section>'; }).join('') + FOOT);
    $('#hl').onchange = function () { S.hl = this.checked; save(); home(); };
  }
  function nextStage(id) { var i = done(id).indexOf(0); return i < 0 ? 3 : i; }

  /* ---------- the calculator on the page ---------- */
  function keypad() {
    return '<div class="calc c-' + d.id + '"><div class="lcd-w"><div class="lcd" id="lcd" aria-label="Calculator screen" role="region"></div></div><div class="nm">' + d.name + '</div><div class="keys">' + d.rows.map(function (r, i) { return '<div class="kr' + (r[0][5] === 'let' ? ' lets' : '') + '" style="--n:' + r.length + '">' + r.map(function (k) { return '<button class="k ' + (k[5] || (/^[\d.]$/.test(k[0]) ? 'num' : 'fn')) + '" data-k="' + esc(k[0]) + '" aria-label="' + esc(say(k)) + '"><small aria-hidden="true">' + (k[2] || '&nbsp;') + (k[4] ? '<u>' + k[4] + '</u>' : '') + '</small><span aria-hidden="true">' + k[1] + '</span></button>'; }).join('') + '</div>'; }).join('') + '</div></div>';
  }
  var SAY = { up: 'up arrow', down: 'down arrow', left: 'left arrow', right: 'right arrow', frac: 'fraction', sqrt: 'square root', pow: 'power', sq: 'squared', epow: 'e to the power', neg: 'negative', tabl: 'previous tab', tabr: 'next tab', click: 'select', '*': 'times', '/': 'divide', '-': 'minus', '+': 'plus', '.': 'decimal point', '(': 'open bracket', ')': 'close bracket', ',': 'comma', x: 'x', ten: 'ten to the power', ee: 'times ten to the power', sym: 'symbols: pi, i, infinity', tmpl: 'templates' };
  function say(k) { return (SAY[k[0]] || k[1].toLowerCase()) + (k[2] ? ', second: ' + k[2] : ''); }
  function paint() { var l = $('#lcd'); if (l) l.innerHTML = d.screen(); [].forEach.call(app.querySelectorAll('.k.lit'), function (b) { b.classList.remove('lit'); }); [].forEach.call(app.querySelectorAll('.k.hold'), function (b) { b.classList.toggle('hold', false); }); if (d.mod) light(d.mod, 'hold'); }
  function btn(id) { return [].filter.call(app.querySelectorAll('.k'), function (b) { return b.dataset.k === id; })[0]; }
  function light(id, c) { var b = btn(id); if (b) b.classList.add(c || 'lit'); }
  function flash(id, c) { var b = btn(id); if (!b) return; b.classList.remove(c); void b.offsetWidth; b.classList.add(c); setTimeout(function () { b.classList.remove(c); }, 260); }
  function kname(id, sh) { var k = d.keys[id]; return sh ? k[2] : k[1]; }

  /* ---------- a skill ---------- */
  function part() { return stage === 3 ? L.exam : L.main; }
  function fresh(newNumbers) {
    if (newNumbers || !p) seed = Math.floor(Math.random() * 1e9); p = part().g(G.rng(seed)); d = new DEV[S.dev].C(); groups = part().ops(G.ops(d), p); steps = G.flat(groups); pos = 0; mem = {}; misses = 0; tries = 0; helped = false; solved = false; presses = 0; asked = null; stop();
  }
  function lesson() {
    var f = done(L.id), i = G.COURSE.indexOf(L);
    frame('lesson', '<div class="ls"><section class="side"><div class="lh"><a class="bk" href="#' + (review ? 'home' : 'home') + '">← Skills</a><h1>' + esc(L.title) + '</h1><p class="meta">Topic ' + L.topic + ' · ' + L.code + (L.hl ? ' <em>HL</em>' : '') + '</p></div>' + (review ? '<p class="rv">Mixed review: choose the right tool yourself.</p>' : '<div class="tabs" role="tablist">' + STAGES.map(function (s, k) { return '<button role="tab" aria-selected="' + (k === stage) + '" data-stage="' + k + '"><i>' + (f[k] ? '✓' : k + 1) + '</i>' + s + '</button>'; }).join('') + '</div>') + (stage === 0 ? '<p class="why">' + L.why + '</p>' : '') + '<div class="q">' + part().q(p) + '</div><div id="work"></div></section><section class="dev" aria-label="Calculator">' + '<div class="ctl" id="ctl"></div><div class="now" id="now" aria-live="polite"></div>' + keypad() + '</section></div>');
    paint(); work(); if (window.innerWidth <= 900 && stage < 2 && !review) { var a = $('#ctl').getBoundingClientRect().top + window.scrollY - 4; setTimeout(function () { window.scrollTo(0, a); }, 0); }
  }
  function gs(t) { if (S.dev === 'oryx') t = t.replace(/EXE/g, 'enter'); return t.replace(/\. (EXE|enter)\.$/, '. Press $1.'); }
  function chip(g, from) {   // the presses of one group as key caps
    var out = [], i = 0, n = from;
    while (i < g.steps.length) { var s = g.steps[i], c = n < pos ? ' ok' : n === pos ? ' cur' : ''; if (s.k === 'key') { var k = d.keys[s.id], num = ''; if (/^[\d.]$/.test(s.id)) { var a = n, b = i; while (b < g.steps.length && g.steps[b].k === 'key' && /^[\d.]$/.test(g.steps[b].id)) { num += g.steps[b].id; b++; n++; } out.push('<kbd class="num' + (n <= pos ? ' ok' : a <= pos ? ' cur' : '') + '">' + num + '</kbd>'); i = b; continue; } var prev = g.steps[i - 1], sh = prev && prev.k === 'key' && (prev.id === 'shift' || prev.id === 'ctrl' || prev.id === 'alpha'); var rep = 1; if (/^(up|down|left|right)$/.test(s.id)) { while (g.steps[i + rep] && g.steps[i + rep].k === 'key' && g.steps[i + rep].id === s.id) rep++; } var last = n + rep - 1; c = last < pos ? ' ok' : n <= pos ? ' cur' : ''; out.push('<kbd class="' + (k[5] || 'fn') + c + '">' + (sh ? (prev.id === 'alpha' ? k[4] : k[2] || k[1]) : k[1]) + (rep > 1 ? ' × ' + rep : '') + '</kbd>'); i += rep; n += rep; continue; } else if (s.k === 'sel') out.push('<span class="opt' + c + '">' + esc(s.label) + '</span>'); else if (s.k === 'to') out.push('<span class="mv' + c + '">go to ' + esc(s.label) + '</span>'); else if (s.k === 'box') out.push('<span class="mv' + c + '">' + esc(s.name) + ' box</span>'); else out.push('<span class="mv' + c + '">▶ out</span>'); i++; n++; }
    return '<span class="chips">' + out.join('') + '</span>';
  }
  function list(show) { var n = 0; return '<ol class="steps">' + groups.map(function (g) { var a = n, b = n + g.steps.length; n = b; var st = pos >= b ? 'ok' : pos >= a ? 'cur' : ''; return '<li class="' + st + '"><span>' + gs(g.say) + '</span>' + (show ? chip(g, a) : '') + '</li>'; }).join('') + '</ol>'; }
  function start() { var n = 0; for (var i = 0; i < groups.length; i++) { if (pos < n + groups[i].steps.length) return n; n += groups[i].steps.length; } return n; }
  function cur() { var n = 0; for (var i = 0; i < groups.length; i++) { n += groups[i].steps.length; if (pos < n) return groups[i]; } return null; }
  function now(t, c) { var e = $('#now'); if (e) { e.className = 'now ' + (c || ''); e.innerHTML = t; } }
  function target() { var s = steps[pos]; return !s ? '' : s.k === 'sel' ? 'Choose “' + esc(s.label) + '”.' : s.k === 'to' ? 'Go to “' + esc(s.label) + '”.' : s.k === 'box' ? 'Move to the “' + s.name + '” box.' : s.k === 'out' ? 'Move out of the box with ▶.' : ''; }
  function work() {
    var w = $('#work'), fin = pos >= steps.length, h = '', ctl = ''; if (!w) return;
    if (stage === 0 && !review) ctl = '<button class="btn" id="play">' + (playing ? 'Pause' : fin ? 'Watch again' : pos ? 'Carry on' : 'Play') + '</button><button class="b2" id="one"' + (fin ? ' disabled' : '') + '>One press</button>', h = '<p class="tip"><b>Tip:</b> ' + L.tip + '</p>' + list(true) + (fin ? '<div class="good"><b>That is the whole method.</b> ' + answers() + '<button class="btn" data-stage="1">Now you press</button></div>' : '');
    else if (stage === 1 && !review) ctl = '<button class="b2" id="hint"' + (fin ? ' disabled' : '') + '>Show the key</button><label class="ck"><input type="checkbox" id="nm"' + (names ? ' checked' : '') + '> Key names</label><button class="b2" id="re">Restart</button>', h = (fin ? '<div class="good"><b>' + (misses ? 'Done. ' + misses + ' key' + (misses > 1 ? 's' : '') + ' went astray.' : 'Every key right first time.') + '</b> ' + answers() + '<div class="ctl">' + (names || misses > 2 ? '<button class="btn" id="more">Again, new numbers' + (names ? ', no key names' : '') + '</button><button class="b2" data-stage="2">On your own</button>' : '<button class="btn" data-stage="2">On your own</button><button class="b2" id="more">Again, new numbers</button>') + '</div></div>' : '') + list(names);
    else {
      var A = part().ans(p); h = '<form id="ans" class="ans" autocomplete="off">' + A.map(function (a, i) { var o = a[2] || {}; return '<label><span>' + a[0] + '</span>' + (o.choice ? '<select name="a' + i + '"><option value="">Choose…</option>' + o.choice.map(function (c) { return '<option>' + c + '</option>'; }).join('') + '</select>' : '<input name="a' + i + '" inputmode="decimal" placeholder="' + (o.exact ? 'exact' : o.money ? '2 d.p.' : '3 s.f.') + '">') + '<i class="mk"></i></label>'; }).join('') + '<div class="ctl"><button class="btn">Check</button><button type="button" class="b2" id="steps">Remind me of the steps</button><button type="button" class="b2" id="show">Show me</button></div></form><div id="fb" aria-live="polite"></div><div id="help"></div>';
    }
    w.innerHTML = h; $('#ctl').innerHTML = ctl; bind(); if (stage === 0 && !review || stage === 1 && !review) { var g = cur(); now(fin ? 'Finished. The answer is on the screen.' : '<b>' + gs(g.say) + '</b> ' + target() + (stage === 0 || names ? chip(g, start()) : '<div class="nq">' + part().q(p) + '</div>')); var ch = $('#now .chips'), cc = ch && ch.querySelector('.cur'); if (cc) ch.scrollLeft = cc.offsetLeft - ch.offsetLeft - 60; var c = w.querySelector('li.cur'); if (c && w.scrollHeight > w.clientHeight + 4) { var r = c.offsetTop - w.offsetTop - 40; if (Math.abs(w.scrollTop - r) > 60) w.scrollTop = r; } } else now(solved ? '' : 'Use the calculator, then type your answer' + (part().ans(p).length > 1 ? 's' : '') + '.');
  }
  function show(a) { var o = a[2] || {}; return typeof a[1] === 'string' ? a[1] : o.exact ? M.fmt(a[1], 10) : o.money ? a[1].toFixed(2) : sf(a[1]); }
  function sf(v) { if (Math.abs(v - Math.round(v)) < 1e-9 && Math.abs(v) < 1e6) return M.fmt(Math.round(v), 10); var s = v === 0 ? '0' : Math.abs(v) >= 100 ? String(Math.round(+v.toPrecision(3))) : v.toPrecision(3); if (/e/.test(s)) s = String(+s); if (/e/.test(s)) return s.replace(/e([-+]\d+)/, function (m, k) { return ' × 10<sup>' + (+k) + '</sup>'; }).replace(/-/g, '−'); return s.replace('-', '−'); }
  function answers() { return part().ans(p).map(function (a) { return a[0] + ' = <b>' + show(a) + '</b>'; }).join(',  ') + '.'; }
  /* ---------- pressing ---------- */
  function land(w) { var s = steps[pos]; return s.k === 'key' || s.k === 'sel' && d.picked === s.label; }
  function settle() { while (pos < steps.length && d.want(steps[pos], mem) === null) { pos++; mem = {}; } }
  function advance(w) { if (land(w)) { pos++; mem = {}; } settle(); }
  function auto() {   // the trainer presses the next key itself
    settle(); if (pos >= steps.length) { ended(); return; } var w = d.want(steps[pos], mem); if (!w || w === '?') { stop(); return; }
    flash(w, 'hit'); d.press(w); advance(w); paint(); work(); flash(w, 'hit'); if (pos >= steps.length) { ended(); return; }
    if (playing) timer = setTimeout(auto, /^[\d.]$/.test(w) ? 330 : /^(up|down|left|right)$/.test(w) ? 260 : w === 'shift' || w === 'ctrl' ? 380 : 750);
  }
  function ended() { stop(); if (review || stage > 1) { helpList(); return; } mark(stage); work(); var t = app.querySelectorAll('.tabs i')[stage]; if (t) t.textContent = '✓'; }
  function press(id) {
    if (view === 'lesson' && stage === 0 && !review) { if (!playing && pos < steps.length && d.want(steps[pos], mem) === id) auto(); else if (!playing) now('Press Play to watch, or go to Guided to press the keys yourself.'); return; }
    if (view === 'lesson' && stage === 1 && !review) {
      settle(); if (pos >= steps.length) { d.press(id); paint(); return; } var s = steps[pos], w = d.want(s, mem);
      if (id === w || d.roams(s, id) && !(s.k === 'out' && id === 'left')) { d.press(id); advance(id); asked = null; paint(); if (pos >= steps.length) ended(); else work(); return; }
      misses++; flash(id, 'no'); light(w); var k = d.keys[id], sh = steps[pos - 1] && /^(shift|ctrl|alpha)$/.test(steps[pos - 1].id || ''); now('Not ' + (k[1] || id) + ' yet. ' + (s.k === 'key' ? 'Press <b>' + (sh ? (d.keys[w][2] || d.keys[w][4] || d.keys[w][1]) + '</b>, on the ' + d.keys[w][1] + ' key' : d.keys[w][1] + '</b>') + (s.id === 'shift' && d.id === 'falcon' && steps[pos + 1].id === '-' ? '. A negative number starts with (−), not the subtract key' : '') + '.' : target() + ' Press <b>' + d.keys[w][1] + '</b>.'), 'warn'); return;
    }
    presses++; flash(id, 'hit'); d.press(id); paint();
  }
  function helpList() { var e = $('#help'); if (e) e.innerHTML = '<h3>The steps</h3>' + list(true); }
  function parse(t) { t = t.replace(/[−–]/g, '-').replace(/[\s,°%]/g, ''); var m = /^(-?[\d.]+)\/([\d.]+)$/.exec(t); if (m) return m[1] / m[2]; m = /^(-?[\d.]+)[x×*]10\^?\(?(-?\d+)\)?$/i.exec(t); if (m) return m[1] * Math.pow(10, +m[2]); return t === '' || isNaN(+t) ? NaN : +t; }
  function right(v, a) { var t = a[1], o = a[2] || {}; if (o.exact) return Math.abs(v - t) < 1e-6; if (t === 0) return Math.abs(v) < 5e-4; return Math.abs(v - t) <= 0.505 * Math.pow(10, Math.floor(Math.log10(Math.abs(t)) + 1e-12) - 2); }
  function check(ev) {
    ev.preventDefault(); if (solved) return; var f = $('#ans'), A = part().ans(p), n = 0, note = ''; tries++;
    A.forEach(function (a, i) { var q = f.elements['a' + i], m = q.parentNode.querySelector('.mk'), ok = false; if (typeof a[1] === 'string') ok = q.value === a[1]; else { var v = parse(q.value); ok = !isNaN(v) && right(v, a); if (!ok && !note) { var r = a[1] ? v / a[1] : 0; note = isNaN(v) ? 'Type a number for ' + a[0] + '.' : right(-v, a) ? 'Check the sign of ' + a[0] + '.' : Math.abs(r - 1) < 0.03 ? a[0] + ' is close. Did you round too early? Give ' + ((a[2] || {}).exact ? 'the exact value' : '3 significant figures') + '.' : /°|ngle/.test(a[0] + part().q(p)) && L.topic === 3 ? 'Check the angle unit (degrees or radians) for ' + a[0] + '.' : 'Look again at ' + a[0] + '.'; } } m.textContent = ok ? '✓' : '✗'; m.className = 'mk ' + (ok ? 'y' : 'n'); if (ok) n++; else if (!note) note = 'Look again at ' + a[0] + '.'; });
    var fb = $('#fb');
    if (n === A.length) { solved = true; if (!helped && !presses) note = 'Correct, but the calculator was not used. Try it with the keys as well.'; if (!helped) mark(review ? 3 : stage); fb.innerHTML = '<div class="good"><b>Correct.</b> ' + (note || '') + (helped ? ' You saw the steps, so try one more with new numbers.' : '') + paper() + next() + '</div>'; [].forEach.call(f.querySelectorAll('input,select,.btn'), function (q) { q.disabled = true; }); now(''); var t = app.querySelectorAll('.tabs i')[stage]; if (t && !helped) t.textContent = '✓'; }
    else { fb.innerHTML = '<div class="bad"><b>' + (n ? n + ' of ' + A.length + ' correct.' : 'Not yet.') + '</b> ' + note + (tries >= 3 ? ' <button type="button" class="b2" id="give">Show the answer</button>' : '') + '</div>'; if (tries >= 3) $('#give').onclick = function () { helped = true; solved = true; fb.innerHTML = '<div class="bad">' + answers() + paper() + next() + '</div>'; helpList(); bind(); }; }
    bind();
  }
  function paper() { return '<h3>What to write on paper</h3><ul class="pap">' + part().write(p).map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>'; }
  function next() { var i = G.COURSE.indexOf(L), n = G.COURSE.slice(i + 1).filter(function (q) { return S.hl || !q.hl; })[0]; return '<div class="ctl">' + (review ? '<button type="button" class="btn" id="rnext">Next review question</button>' : helped ? '<button type="button" class="btn" id="more">New numbers</button>' : (stage === 2 ? '<button type="button" class="btn" data-stage="3">Exam question</button>' : n ? '<a class="btn" href="#' + n.id + '-' + nextStage(n.id) + '">Next: ' + esc(n.title) + '</a>' : '<a class="btn" href="#home">All skills</a>') + '<button type="button" class="b2" id="more">Another, new numbers</button>') + '</div>'; }
  function bind() {
    var on = function (s, f) { var e = $(s); if (e) e.onclick = f; };
    on('#play', function () { if (playing) { stop(); work(); return; } if (pos >= steps.length) { fresh(false); paint(); } playing = true; work(); auto(); }); on('#one', function () { stop(); auto(); });
    on('#hint', function () { settle(); var w = d.want(steps[pos], mem); if (w && w !== '?') { misses++; light(w); now('<b>' + (target() || 'Next key') + '</b> Press ' + kname(w) + '.', 'warn'); } }); on('#re', function () { fresh(false); lesson(); });
    var nm = $('#nm'); if (nm) nm.onchange = function () { names = this.checked; work(); };
    on('#more', function () { if (stage === 1 && !review) names = false; fresh(true); lesson(); }); on('#steps', function () { helped = true; $('#help').innerHTML = '<h3>The steps</h3>' + list(false); });
    on('#show', function () { helped = true; var t = tries; fresh(false); tries = t; helped = true; paint(); playing = true; $('#help').innerHTML = '<h3>The steps</h3>' + list(true); showRun(); }); on('#rnext', reviewGo);
    var f = $('#ans'); if (f) f.onsubmit = check;
  }
  function showRun() { settle(); if (!playing || pos >= steps.length) { stop(); helpList(); return; } var w = d.want(steps[pos], mem); if (!w || w === '?') { stop(); return; } d.press(w); advance(w); paint(); flash(w, 'hit'); helpList(); timer = setTimeout(showRun, /^(up|down|left|right|[\d.])$/.test(w) ? 260 : 650); }

  /* ---------- free calculator, review, cards ---------- */
  function free() { d = new DEV[S.dev].C(); frame('free', '<div class="ls"><section class="side"><h1>Free calculator</h1><p>' + d.name + ' works like a real calculator. Try anything. You can also use your keyboard: numbers, + − * /, arrows, Enter, Backspace and Esc.</p><h2>Where things are</h2><ul class="where">' + (S.dev === 'falcon' ? ['<b>HOME</b> opens the list of apps.', '<b>TAB ⇥</b> moves to the next tab, and usually works out the answer.', '<b>TOOLS</b> shows what you can do on this screen.', '<b>CATALOG</b> holds every function: d/dx, ∫, Σ, matrices, complex numbers.', '<b>VARIABLE</b> inserts a stored matrix, list or function.', '<b>SHIFT −</b> is the negative sign. <b>SHIFT EXE</b> gives a decimal.', '<b>SETTINGS</b> changes degrees and radians.'] : ['<b>home</b> opens the list of apps.', '<b>menu</b> shows everything you can do in this app.', '<b>tab</b> moves between boxes in a dialog.', '<b>templates</b> holds fractions, integrals, matrices and more.', '<b>ctrl var</b> stores a value under a name.', '<b>(−)</b> is the negative sign. <b>ctrl enter</b> gives a decimal.', '<b>ctrl home</b> changes degrees and radians.']).map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul><p class="lim">What it leaves out: spreadsheets with cell formulas, geometry, 3D graphs and Python. ' + (S.dev === 'falcon' ? 'There is no eigenvalue command here: use the characteristic equation.' : 'There is no symbolic algebra, as on the non-CAS handheld.') + '</p></section><section class="dev">' + keypad() + '</section></div>'); paint(); }
  function reviewGo() {
    var n = Date.now(), ok = G.COURSE.filter(function (q) { return done(q.id)[2] || done(q.id)[3]; }), due = ok.filter(function (q) { var r = S.rev[S.dev + ':' + q.id]; return !r || r.due <= n; }), a = (due.length ? due : ok).filter(function (q) { return q !== L || ok.length < 2; });
    if (!ok.length) { frame('review', '<section class="intro"><div><h1>Mixed review</h1><p>Review mixes questions from skills you have already done alone, so you must choose the tool yourself. Finish “On your own” for at least one skill first.</p></div><div class="acts"><a class="btn" href="#home">Go to skills</a></div></section>' + FOOT); return; }
    L = a[Math.floor(Math.random() * a.length)]; review = true; stage = 3; view = 'lesson'; fresh(true); lesson(); document.body.classList.add('v-review');
  }
  function cards(id) {
    var on = +id || 1, one = G.COURSE.filter(function (q) { return q.id === id; }), a = one.length ? one : G.COURSE.filter(function (q) { return q.topic === on; });
    frame('cards', '<section class="intro noprint"><div><h1>Key cards</h1><p>One worked key sequence for each skill on ' + d2() + '. Print them for revision.</p><p class="tp">' + [1, 2, 3, 4, 5].map(function (t) { return '<a href="#cards-' + t + '"' + (t === on && !one.length ? ' aria-current="true"' : '') + '>' + t + ' ' + G.TOPICS[t] + '</a>'; }).join('') + '</p></div><div class="acts">' + (window.self === window.top ? '<button class="btn" id="print">Print these cards</button>' : '') + '</div></section><div class="cards">' + a.map(function (q) { d = new DEV[S.dev].C(); var P = q.main.g(G.rng(42)); groups = q.main.ops(G.ops(d), P); pos = -1; var n = 0; return '<article><h2>' + esc(q.title) + '<small>' + q.code + '</small></h2><p class="q">' + q.main.q(P) + '</p><ol>' + groups.map(function (g) { var h = '<li>' + gs(g.say) + chip(g, 0) + '</li>'; n += g.steps.length; return h; }).join('') + '</ol><p><b>Answer:</b> ' + q.main.ans(P).map(function (x) { return x[0] + ' = ' + show(x); }).join(', ') + '</p><p><b>Tip:</b> ' + q.tip + '</p></article>'; }).join('') + '</div>');
    var pb = $('#print'); if (pb) pb.onclick = function () { window.print(); };
  }
  function d2() { return DEV[S.dev].name + ' (' + DEV[S.dev].like + ')'; }

  /* ---------- wiring ---------- */
  function route() {
    var h = location.hash.slice(1).split('-'), c = /[?&]c=(falcon|oryx)/.exec(location.search); if (!S.dev && c) { S.dev = c[1]; save(); }
    stop(); if (h[0] === 'main') return; if (!S.dev) { view = 'choose'; chooser(); return; } review = false; window.scrollTo(0, 0);
    var q = G.COURSE.filter(function (x) { return x.id === h[0]; })[0];
    if (q) { if (L !== q || view !== 'lesson') names = true; L = q; view = 'lesson'; var s = Math.max(0, Math.min(3, +h[1] || 0)); if (stage !== s) names = true; stage = s; fresh(true); lesson(); }
    else if (h[0] === 'free') { view = 'free'; free(); } else if (h[0] === 'review') { view = 'review'; reviewGo(); } else if (h[0] === 'cards') { view = 'cards'; cards(h[1]); } else { view = 'home'; home(); }
  }
  app.addEventListener('click', function (e) {
    var t = e.target.closest('[data-k]'); if (t && !t.closest('kbd')) { press(t.dataset.k); return; }
    t = e.target.closest('[data-stage]'); if (t) { go(L.id + '-' + t.dataset.stage); return; }
    t = e.target.closest('[data-dev]'); if (t && (S.dev !== t.dataset.dev || view === 'choose')) { S.dev = t.dataset.dev; save(); if (view === 'choose') { location.hash = location.hash || 'home'; } route(); }
  });
  document.addEventListener('keydown', function (e) {
    if (!d || (view !== 'free' && view !== 'lesson') || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return; var onKey = e.target.closest && e.target.closest('button,a'); if (onKey && (e.key === 'Enter' || e.key === ' ')) return; if (e.key === 'Tab') return;
    var F = S.dev === 'falcon', m = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', Enter: F ? 'exe' : 'enter', Backspace: 'del', Escape: F ? 'back' : 'esc', '^': 'pow' }[e.key] || e.key; if (d.keys[m]) { e.preventDefault(); press(m); }
  });
  window.addEventListener('hashchange', route);
  window.KeyTrainer = { state: function () { return { view: view, stage: stage, pos: pos, n: steps.length, skill: L && L.id, solved: solved }; }, want: function () { settle(); return pos < steps.length ? d.want(steps[pos], mem) : null; }, ans: function () { return part().ans(p).map(function (a) { return typeof a[1] === 'string' ? a[1] : (a[2] || {}).exact ? String(a[1]) : String(+a[1].toPrecision(3)); }); } };
  route();
})();
