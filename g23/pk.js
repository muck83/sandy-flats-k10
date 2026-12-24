/* G23PK: the toolkit for Practice to 100 topics (g23/practice/topics/<id>.js, one file per topic, written to
   curriculum/k10/TOPIC-BRIEF.md). A topic registers with G23Topic({ id, grade, strand, standard, title, icon, after, slips,
   skills: [{ id, title, blurb, make(k, L) }] }). This file turns each make() result into the question contract of
   g23/practice.js, draws a worked example on another question of the same skill for the whiteboard, and adds a mixed review.
   Pure logic apart from field() and board(), so the validator runs it in Node. Figures are in g23/pkfig.js (k.fig). */
(function (root) {
  'use strict';
  var FR = function () { return root.G23Frac; };
  var PK = root.G23PK = { topics: {} };

  /* ---------- numbers ---------- */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  function lcm(a, b) { return Math.abs(a * b) / gcd(a, b); }
  function round(x, d) { var p = Math.pow(10, d || 0); return Math.round(x * p + (x < 0 ? -1 : 1) * 1e-7) / p; }
  // a number for display: true minus, commas from 10,000, at most 10 decimals
  function num(x, dp) {
    if (typeof x !== 'number') return String(x);
    var s = dp != null ? Math.abs(x).toFixed(dp) : Math.abs(x).toFixed(Math.abs(x) >= 1e-6 || !x ? 10 : 14).replace(/\.?0+$/, ''), p = s.split('.');
    if (p[0].length > 4) p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    s = p.join('.'); return (x < 0 && /[1-9]/.test(s) ? '−' : '') + s;
  }
  PK.gcd = gcd; PK.lcm = lcm; PK.round = round; PK.num = num;

  /* ---------- reading a typed answer: 12, −3, 0.45, 3/4, 2 1/3, 1,250, 5π, 3√2, √7/2, 45% ---------- */
  PK.parse = function (raw) {
    var s = String(raw == null ? '' : raw).trim().replace(/[−–]/g, '-').replace(/pi/gi, 'π').replace(/sqrt/gi, '√').replace(/[×*]/g, '·').replace(/^\+/, '');
    s = s.replace(/^[\$£€]/, '').replace(/[%°]$/, '').trim(); if (!s) return null;
    if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
    var m = /^(-?)\s*(\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(s);
    if (m) return +m[4] ? { v: (m[1] ? -1 : 1) * (+m[2] + m[3] / m[4]), kind: 'mixed', n: +m[3], d: +m[4], w: +m[2] } : null;
    m = /^(-?\d+)\s*\/\s*(-?\d+)$/.exec(s); if (m) return +m[2] ? { v: m[1] / m[2], kind: 'frac', n: +m[1], d: +m[2] } : null;
    m = /^-?(\d+\.?\d*|\.\d+)$/.exec(s); if (m) return { v: parseFloat(s), kind: 'num', dp: (s.split('.')[1] || '').length };
    // products and quotients of numbers, roots and π
    var side = s.replace(/\s+/g, '').split('/'); if (side.length > 2) return null;
    function prod(t) {
      var neg = 1, v = 1, any = false, r; t = t.replace(/^\((.*)\)$/, '$1'); if (t[0] === '-') { neg = -1; t = t.slice(1); }
      while (t) {
        if ((r = /^·/.exec(t))) { t = t.slice(1); continue; }
        if ((r = /^(\d+\.?\d*|\.\d+)/.exec(t))) v *= +r[1]; else if ((r = /^π/.exec(t))) v *= Math.PI; else if ((r = /^√\(?(\d+\.?\d*)\)?/.exec(t))) v *= Math.sqrt(+r[1]); else return null;
        any = true; t = t.slice(r[0].length);
      }
      return any ? neg * v : null;
    }
    var a = prod(side[0]), b = side.length > 1 ? prod(side[1]) : 1;
    return a == null || !b ? null : { v: a / b, kind: 'exact' };
  };
  function near(a, b, tol) { return Math.abs(a - b) <= (tol || 1e-9 * Math.max(1, Math.abs(b))); }

  /* ---------- the author's helper object ---------- */
  PK.kit = function (R) {
    var k = {
      R: R, gcd: gcd, lcm: lcm, round: round, num: num, fig: root.G23PKFig || {},
      int: function (a, b) { return a + Math.floor(R() * (b - a + 1)); },
      // a whole number from a to b that is not 0 (nor any other value listed)
      nz: function (a, b) { var no = [0].concat([].slice.call(arguments, 2)), v, g = 0; do { v = k.int(a, b); } while (no.indexOf(v) >= 0 && g++ < 200); return v; },
      not: function (a, b) { var no = [].slice.call(arguments, 2), v, g = 0; do { v = k.int(a, b); } while (no.indexOf(v) >= 0 && g++ < 200); return v; },
      pick: function (l) { return l[Math.floor(R() * l.length)]; },
      flip: function (p) { return R() < (p == null ? 0.5 : p); },
      shuffle: function (l) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; },
      some: function (l, n) { return k.shuffle(l).slice(0, n); },
      // display: k.n(-1234.5) '−1,234.5'; k.f(3, 4) a stacked 3/4 (as given); k.fr(6, 8) in lowest terms (whole numbers stay whole); k.mix(11, 4) 2 3/4
      n: function (x, dp) { return num(x, arguments.length === 2 ? dp : undefined); }, f: function (n, d, w) { return '{{frac:' + (w != null ? num(w) + '|' : '') + (typeof n === 'number' ? num(n) : n) + '|' + (typeof d === 'number' ? num(d) : d) + '}}'; },
      fr: function (n, d) { if (d < 0) { n = -n; d = -d; } var g = gcd(n, d) || 1; n /= g; d /= g; return d === 1 ? num(n) : (n < 0 ? '−' : '') + k.f(Math.abs(n), d); },
      mix: function (n, d) { var s = n < 0 !== d < 0 ? '−' : ''; n = Math.abs(n); d = Math.abs(d); var g = gcd(n, d); n /= g; d /= g; var w = Math.floor(n / d), r = n % d; return d === 1 ? s + num(n) : s + (w ? k.f(r, d, w) : k.f(r, d)); },
      sup: function (b, e) { return b + '^{' + (typeof e === 'number' ? num(e) : e) + '}'; }, root: function (x, ix) { return '√' + (ix ? '[' + ix + ']' : '') + '{' + (typeof x === 'number' ? num(x) : x) + '}'; },
      money: function (x, u) { return (u || 'SAR') + ' ' + (Number.isInteger(+x.toFixed(4)) ? num(x) : num(x, 2)); },
      // a signed term to follow another: k.pm(-3) '− 3', k.pm(4) '+ 4'
      pm: function (x) { return (x < 0 ? '− ' : '+ ') + num(Math.abs(x)); },
      br: function (x) { return x < 0 ? '(' + num(x) + ')' : num(x); },
      // a polynomial from [coefficient, letters] pairs or, for one letter, coefficients highest power first: k.poly([1, -5, 6]) 'x² − 5x + 6'
      poly: function (cs, x) {
        x = x || 'x'; var deg = cs.length - 1, out = '';
        cs.forEach(function (c, i) {
          var t; if (Array.isArray(c)) { t = c[1] || ''; c = c[0]; } else { var e = deg - i; t = e === 0 ? '' : e === 1 ? x : x + '^{' + e + '}'; }
          if (!c) return; var a = Math.abs(c), s = (a === 1 && t ? '' : num(a)) + t; out += out ? (c < 0 ? ' − ' : ' + ') + s : (c < 0 ? '−' : '') + s;
        });
        return out || '0';
      },
      name: function () { return k.pick(NAMES); }, names: function (n) { return k.some(NAMES, n); }
    };
    return k;
  };
  var NAMES = PK.NAMES = ['Noura', 'Yousef', 'Layla', 'Omar', 'Hana', 'Tariq', 'Aisha', 'Mei', 'Kenji', 'Sofia', 'Diego', 'Amara', 'Kofi', 'Priya', 'Arjun', 'Ingrid', 'Lucas', 'Fatima', 'Sami', 'Zara', 'Mateo', 'Chloe', 'Idris', 'Rania', 'Aiko', 'Elena', 'Dana', 'Khalid', 'Nia', 'Tomas'];

  /* ---------- from an author's question to the runner's contract ---------- */
  function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function words(s) { return String(FR().say(String(s == null ? '' : s).replace(/<br\s*\/?>/g, '. ').replace(/<\/?[a-z][^>]*>/gi, ' '))).replace(/_{2,}/g, ' blank ').replace(/≤/g, ' is at most ').replace(/≥/g, ' is at least ').replace(/≠/g, ' is not equal to ').replace(/ {2,}/g, ' ').trim(); }
  function figOf(f) { return f == null ? null : { html: typeof f === 'function' ? f() : f }; }
  function node(html) { return { html: html, node: function () { var d = document.createElement('div'); d.className = 'pk-fig'; d.innerHTML = FR().html(html); return d; } }; }
  PK.build = function (raw, sk, L, R) {
    if (raw.steps) raw.steps = raw.steps.map(function (x) { return String(x).replace(/(SAR [\d,]+\.\d)(?![\d.])/g, '$10'); });
    var q = { level: L, kind: sk.id, raw: raw, text: raw.text, say: raw.say || (words(raw.text) + (raw.math && raw.sayMath !== false ? ' ' + words(raw.math) : '')), autoFrac: false, slipOf: {} };
    if (raw.math != null) { q.eq = [String(raw.math)]; q.showEq = true; }
    var fg = figOf(raw.fig), fa = figOf(raw.figAfter); if (fg) q.fig = node(fg.html); if (fa) q.fig2 = fa.html;
    var tips = {}, general = raw.tip || 'Compare your working with the steps, one line at a time.';
    q.tip = function (t) { return tips[t] || general; };
    if (raw.choices) {
      q.input = 'choice';
      // choices: [right, [wrong, slip, tip], ...]; the first is right. keep: true leaves them in the written order (ans: index)
      var list = raw.choices.map(function (c, i) { return Array.isArray(c) ? { h: String(c[0]), slip: c[1], tip: c[2], ok: false } : { h: String(c), ok: raw.keep ? i === raw.ans : i === 0 }; });
      if (raw.keep) list.forEach(function (c, i) { c.ok = i === raw.ans; });
      else { var ks = PK.kit(R); list = ks.shuffle(list); }
      q.choicesHtml = list.map(function (c) { return /<(svg|table|div|span)/.test(c.h) ? c.h : FR().text(c.h); });
      q.choices = list.map(function (c, i) { return /<(svg|table)/.test(c.h) ? ((/aria-label="([^"]*)"/.exec(c.h) || [])[1] || 'Picture ' + 'ABCDEF'[i]) : FR().plain(c.h); });
      q.pics = list.some(function (c) { return /<svg|<table/.test(c.h); });
      q.ans = list.map(function (c) { return !!c.ok; }).indexOf(true);
      list.forEach(function (c, i) { if (!c.ok) { var t = slug(c.slip || 'other-choice'); q.slipOf[i] = t; if (c.tip) tips[t + '#' + i] = c.tip; } });
      q.check = function (v) { return v === q.ans; };
      q.detect = function (v) { lastV = v; return v === q.ans ? null : q.slipOf[v] || 'other-choice'; };
      var lastV = null; q.tip = function (t) { return tips[t + '#' + lastV] || general; };
      if (q.pics) q.show = function (v) { return q.choices[v]; };
    } else {
      // typed: ans is a number, or a list of numbers for a template with several blanks (tpl '(_, _)'; anyOrder: true)
      q.input = 'type'; q.tpl = raw.tpl || '_'; q.want = [].concat(raw.ans); q.form = raw.form || ''; q.multi = Array.isArray(raw.ans);
      var tol = raw.tol || 0, W = (raw.wrong || []).filter(function (w) { return !same([].concat(w[0])); });
      function vals(v) { var l = [].concat(v).map(function (x) { return typeof x === 'number' ? { v: x, kind: 'num' } : PK.parse(x); }); return l.length === q.want.length && l.every(Boolean) ? l : null; }
      function eq1(a, b) { return a.length === b.length && a.every(function (x, i) { return near(x, b[i], tol); }); }
      function same(l, w) { w = w || q.want; if (eq1(l, w)) return true; if (!raw.anyOrder) return false; var rest = w.slice(); return l.every(function (x) { var j = -1; rest.some(function (y, i) { if (near(x, y, tol)) { j = i; return true; } }); if (j < 0) return false; rest.splice(j, 1); return true; }); }
      q.ans = q.multi ? raw.ans.map(typed) : typed(raw.ans);
      function typed(x) { return q.form === 'frac' || q.form === 'simplest' || q.form === 'mixed' ? fracText(x, q.form !== 'mixed' && /_ ?[a-z]/.test(q.tpl)) : num(x).replace(/,/g, ''); }
      q.check = function (v) { var l = vals(v); return !!l && same(l.map(function (x) { return x.v; })) && !notForm(l); };
      function notForm(l) {
        if (q.form === 'simplest') return l.some(function (x) { return (x.kind === 'frac' && (gcd(x.n, x.d) !== 1 || Math.abs(x.d) === 1)) || (x.kind === 'mixed' && (gcd(x.n, x.d) !== 1 || x.n >= x.d)); });
        if (q.form === 'mixed') return l.some(function (x) { return (x.kind === 'frac' && Math.abs(x.n) >= Math.abs(x.d)) || (x.kind === 'mixed' && (gcd(x.n, x.d) !== 1 || x.n >= x.d)); });
        return false;
      }
      // a message instead of a score: something unreadable, or the right value in the wrong form
      q.hold = function (v) {
        var l = vals(v); if (!l) return q.want.length > 1 ? 'Fill in every box with a number.' : 'Type a number, such as ' + (q.form ? '3/4.' : '12 or −3.');
        if (same(l.map(function (x) { return x.v; })) && notForm(l)) return q.form === 'mixed' ? 'Right value! Now write it as a mixed number in lowest terms, such as 2 1/3.' : 'Right value! Now write it in lowest terms.';
        return null;
      };
      W.forEach(function (w) { var t = slug(w[1]); if (!tips[t]) tips[t] = w[2]; });
      q.detect = function (v) { var l = vals(v); if (l && same(l.map(function (x) { return x.v; })) && !notForm(l)) return null; if (l) { l = l.map(function (x) { return x.v; }); for (var i = 0; i < W.length; i++) if (same(l, [].concat(W[i][0]))) return slug(W[i][1]); } return 'slip'; };
      q.show = function (v) { var l = [].concat(v), i = 0, sar = /SAR|riyal/i.test((raw.pre || '') + (raw.unit || '')); return tidy((raw.pre ? raw.pre + ' ' : '') + q.tpl.replace(/\^ ?_(?!\{)/g, '^{\u0003}').replace(/[_\u0003](?!\{)/g, function () { var x = l[i++]; return pretty(sar && /^[−-]?\d+\.\d$/.test(String(x)) ? x + '0' : x); })) + (raw.unit ? (/^[%°]/.test(raw.unit) ? '' : ' ') + raw.unit : ''); };
      q.unit = raw.unit || ''; q.pre = raw.pre || '';
      if (raw.ansText) { var sh = q.show; q.show = function (v) { return v === q.ans ? raw.ansText : sh(v); }; }
      q.wrongs = W;
    }
    q.answerText = q.input === 'choice' ? (q.pics ? q.choices[q.ans] : (list.filter(function (c) { return c.ok; })[0] || {}).h) : q.show(q.ans);
    q.explain = { steps: raw.steps || [] }; if (q.fig2) q.explain.fig = node(q.fig2);
    q.key = sk.id + '|' + (raw.key || words(raw.text) + '|' + (raw.math || '') + '|' + (q.fig ? hash(q.fig.html) : '') + (raw.choices ? '|' + raw.choices.map(function (c) { return hash(String(c)); }).sort().join() : ''));
    return q;
  };
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h.toString(36); }
  function fracText(x, top) { // a decimal value as the simplest n/d text
    for (var d = 1; d <= 5000; d++) { var n = Math.round(x * d); if (Math.abs(n / d - x) < 1e-9) return d === 1 ? num(n).replace(/,/g, '') : (n < 0 ? '−' : '') + (Math.abs(n) > d && !top ? Math.floor(Math.abs(n) / d) + ' ' + (Math.abs(n) % d) + '/' + d : Math.abs(n) + '/' + d); }
    return num(x);
  }
  // a typed string for display: 2 1/3 and 5/8 stacked, long numbers with commas
  function tidy(t) { return t.replace(/\+ −/g, '− ').replace(/− −/g, '+ ').replace(/(^|[=(+−] ?|− )1(?=[a-z](?![a-z]))/g, '$1'); }
  function pretty(x) {
    var s = String(x).trim().replace(/-/g, '−'), m = /^(−?)(\d+) (\d+)\/(\d+)$/.exec(s); if (m) return m[1] + '{{frac:' + m[2] + '|' + m[3] + '|' + m[4] + '}}';
    m = /^(−?)(\d+)\/(\d+)$/.exec(s); if (m) return m[1] + '{{frac:' + m[2] + '|' + m[3] + '}}';
    m = /^(−?)(\d{5,})(\.\d+)?$/.exec(s); return m ? m[1] + m[2].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (m[3] || '') : s;
  }

  /* ---------- registering a topic ---------- */
  function level(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  PK.level = level;
  function fresh(sk, L, R, recent) { var q, g = 0; do { q = PK.build(sk.make(PK.kit(R), L), sk, L, R); } while (g++ < 400 && (recent || []).indexOf(q.key) >= 0); return q; }
  function example(sk, q, R) {
    var e = fresh(sk, q.level, R, [q.key]), lines = [{ say: e.text, h: e.text, m: e.eq ? e.eq[0] : null, first: true }];
    e.explain.steps.forEach(function (s) { lines.push({ say: s, h: s }); });
    lines.push({ say: 'So the answer is ' + e.answerText + '.', h: e.answerText, ans: true });
    return { title: sk.title, lines: lines, steps: lines.map(function (l) { return { say: words(l.say), ink: [{ t: 'text', txt: l.h }] }; }), fig: e.fig ? e.fig.html : null, fig2: e.fig2 || null, key: e.key };
  }
  root.G23Topic = function (T) {
    PK.topics[T.id] = T; var P = root.G23Practice;
    function audit(q) { return PK.audit(q); }
    T.skills.forEach(function (sk) {
      P.register({ id: T.id + '.' + sk.id, topic: true, make: function (score, R, recent) { return fresh(sk, level(score), R, recent); }, board: function (q, R) { return example(sk, q, R); }, audit: audit });
    });
    P.register({ id: T.id, topic: true, make: function (score, R, recent) {
      // skills in turn: never the same one as the last two questions
      var L = level(score), last = (recent || []).slice(0, Math.min(2, T.skills.length - 1)).map(function (x) { return String(x).split('|')[0]; }), pool = T.skills.filter(function (s) { return last.indexOf(s.id) < 0; }), sk = pool[Math.floor(R() * pool.length)], q = fresh(sk, L, R, recent); q.sk = sk; return q;
    }, board: function (q, R) { return example(q.sk, q, R); }, audit: audit });
  };
  // the checks every question must pass (used by the validators); null when it is fine
  PK.audit = function (q) {
    var raw = q.raw, bad = /undefined|NaN|Infinity|\[object/, all = [raw.text, raw.math, q.fig && q.fig.html, q.fig2, q.answerText].concat(raw.steps || [], q.choices || [], (raw.wrong || []).map(function (w) { return w[2]; })).join(' ');
    if (bad.test(all.replace(/\b(is|are|slope) undefined\b/g, ''))) return 'undefined or NaN in the question';
    if (/(^|[^\w])[1-9]?-\d/.test(FR().plain(String(raw.text + ' ' + (raw.math || '') + ' ' + (raw.steps || []).join(' '))).replace(/<[^>]*>/g, ''))) return 'a hyphen used as a minus sign (use −, or k.n)';
    if (/—/.test(all)) return 'an em dash';
    if (/\+ −|− −|(^|[^\d.])1[a-z](?![a-z])/.test(String(raw.math || ''))) return 'untidy algebra: ' + raw.math;
    if (!raw.steps || raw.steps.length < 2) return 'fewer than 2 steps';
    if (raw.chk === undefined) return 'no chk (an answer worked out a second way)';
    if (typeof raw.chk === 'boolean') { if (!raw.chk) return 'chk failed'; }
    else if (raw.choices) { var right = raw.keep ? raw.choices[raw.ans] : raw.choices[0]; if (Array.isArray(right)) right = right[0]; if (String(raw.chk) !== String(right)) return 'chk ' + raw.chk + ' is not the right choice ' + right; }
    else { var c = [].concat(raw.chk), a = [].concat(raw.ans); if (c.length !== a.length || (raw.anyOrder ? (c = c.slice().sort(cmp), a = a.slice().sort(cmp), false) : false)) return 'chk has another length'; if (c.some(function (x, i) { return !near(x, a[i], Math.max(raw.tol || 0, 1e-7 * Math.max(1, Math.abs(a[i])))); })) return 'chk ' + c + ' is not the answer ' + a; }
    if (!raw.choices) {
      if ([].concat(raw.ans).some(function (x) { return typeof x !== 'number' || !isFinite(x); })) return 'answer is not a number';
      if ((q.tpl.match(/_(?!\{)/g) || []).length !== q.want.length) return 'the template has a different number of blanks';
      if ([].concat(raw.ans).some(function (x) { return !q.form && !raw.tol && !raw.ansText && Math.abs(x * 1e6 - Math.round(x * 1e6)) > 1e-3; })) return 'the answer ' + raw.ans + ' cannot be typed exactly: round it and say so, use form: "frac", or give tol and ansText';
    }
    return null;
  };
  function cmp(a, b) { return a - b; }

  /* ---------- in the browser: the typed field and the step board ---------- */
  PK.field = function (q, el, enter) {
    var boxes = [], done = false, cur = 0, wrap = el('div', { 'class': 'pk-type' }), line = el('div', { 'class': 'pk-line' + (q.want.length > 1 ? ' many' : '') });
    if (q.pre) line.appendChild(el('span', { 'class': 'pk-pre', text: q.pre }));
    var parts = q.tpl.split(/_(?!\{)/);
    parts.forEach(function (p, i) {
      var up = /\^ ?$/.test(p); if (up) p = p.replace(/\^ ?$/, '');
      if (p) line.appendChild(el('span', { text: p }));
      if (i < parts.length - 1) {
        var b = el('input', { type: 'text', 'class': 'pk-in' + (up ? ' up' : ''), inputmode: 'none', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': q.want.length > 1 ? 'Answer, box ' + (i + 1) + ' of ' + q.want.length : 'Your answer', maxlength: 14 });
        b.onfocus = function () { cur = i; }; b.oninput = function () { var at = b.selectionStart; b.value = b.value.replace(/-/g, '−'); try { b.setSelectionRange(at, at); } catch (e) { } };
        b.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); if (i < boxes.length - 1 && !boxes[i + 1].value) boxes[i + 1].focus(); else enter(); } };
        boxes.push(b); line.appendChild(b);
      }
    });
    if (q.unit) line.appendChild(el('span', { 'class': 'pk-unit', text: q.unit }));
    wrap.appendChild(line);
    var keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '.', '−', '/', '⌫'].concat(q.form === 'mixed' || q.form === 'simplest' || q.form === 'frac' ? ['space'] : [], q.raw.keys || []);
    var pad = el('div', { 'class': 'pk-pad', role: 'group', 'aria-label': 'Number keys' }, keys.map(function (c) {
      return el('button', { type: 'button', 'class': 'pk-key' + (c === 'space' ? ' wide' : ''), text: c === 'space' ? 'gap' : c, tabindex: '-1', 'aria-label': c === '⌫' ? 'Delete' : c === '−' ? 'Minus' : c === '/' ? 'Fraction bar' : c === 'space' ? 'Gap between the whole number and the fraction' : c === '.' ? 'Decimal point' : c,
        onclick: function () { if (done) return; var b = boxes[cur], s = b.selectionStart == null ? b.value.length : b.selectionStart, e = b.selectionEnd == null ? s : b.selectionEnd; if (c === '⌫') { if (s === e && s > 0) s--; b.value = b.value.slice(0, s) + b.value.slice(e); } else { var t = c === 'space' ? ' ' : c; if (b.value.length < 14) { b.value = b.value.slice(0, s) + t + b.value.slice(e); s += t.length; } } b.focus({ preventScroll: true }); try { b.setSelectionRange(s, s); } catch (er) { } } });
    }));
    wrap.appendChild(pad);
    setTimeout(function () { if (!done && boxes[0].isConnected) boxes[0].focus({ preventScroll: true }); }, 30);
    return { node: wrap, get: function () { return boxes.length === 1 && !q.multi ? boxes[0].value : boxes.map(function (b) { return b.value; }); }, lock: function () { done = true; boxes.forEach(function (b) { b.disabled = true; }); } };
  };
  // the whiteboard for topics: the example's question and figure stay up while the steps are written one at a time
  PK.board = function (o) {
    var el = o.el, i = -1, at = 0, H = FR();
    var list = el('div', { 'class': 'pkb-steps', 'aria-live': 'polite' }), figs = el('div', { 'class': 'pkb-fig' }), dots = el('span', { 'class': 'wb-progress' });
    var nextB = el('button', { type: 'button', 'class': 'g23-next wb-next', text: 'Next step ➜' }), replay = el('button', { type: 'button', 'class': 'g23-link wb-replay', text: '▶ Watch again' });
    var hear = el('button', { type: 'button', 'class': 'g23-replay', 'aria-label': 'Hear this step again', text: '🔊' });
    var n = el('div', { 'class': 'wb pkb' }, [el('div', { 'class': 'wb-top' }, [el('span', { 'class': 'wb-badge', text: '📋 Watch me' }), el('b', { 'class': 'wb-title', text: o.title || '' }), dots]),
      el('div', { 'class': 'wb-board pkb-board' + (o.fig || o.lines.some(function (l) { return l.fig; }) ? ' with' : '') }, [figs, list]), el('div', { 'class': 'wb-foot pkb-foot' }, [hear, el('div', { 'class': 'wb-btns' }, [replay, nextB])])]);
    function step() {
      i++; var l = o.lines[i]; [].forEach.call(list.children, function (c) { c.classList.remove('now'); });
      var d = el('div', { 'class': 'pkb-l now' + (l.first ? ' q' : l.ans ? ' ans' : '') }); d.innerHTML = (l.first || l.ans ? '' : '<i>' + i + '</i>') + '<span>' + (l.ans ? '✓ ' : '') + H.text(l.h) + (l.m ? '<b class="pkb-m">' + H.html(l.m) + '</b>' : '') + '</span>';
      list.appendChild(d); if (l.ans && o.fig2) figs.innerHTML = H.html(o.fig2);
      dots.textContent = 'Step ' + (i + 1) + ' of ' + o.lines.length; if (o.speak) o.speak(o.steps[i].say);
      list.scrollTop = list.scrollHeight; nextB.textContent = i === o.lines.length - 1 ? 'My turn ➜' : 'Next step ➜'; nextB.focus({ preventScroll: true });
    }
    function start() { list.innerHTML = ''; figs.innerHTML = o.fig ? H.html(o.fig) : ''; i = -1; step(); }
    nextB.addEventListener('click', function (e) { if (Date.now() - at < 700 && e.detail > 1) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
    nextB.onclick = function () { if (i >= o.lines.length - 1) { if (o.onDone) o.onDone(); return; } step(); at = Date.now(); };
    hear.onclick = function () { if (o.speak && i >= 0) o.speak(o.steps[i].say); }; replay.onclick = start;
    return { node: n, start: start };
  };
})(typeof window !== 'undefined' ? window : globalThis);
