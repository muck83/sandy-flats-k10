/* What both calculators share: the popup stack, memory, evaluating a line, and the hint logic the trainer uses.  GDC.Device */
(function (root) {
  'use strict';
  var G = root.GDC, M = G.M, U = G.UI;
  function Device() {}
  var P = Device.prototype;
  P.reset = function () {
    this.stack = []; this.main = null; this.app = 'home'; this.tab = 0; this.note = ''; this.picked = null; this.mod = ''; this.ans = 0; this.has = false; this.vars = Object.create(null); this.fs = {}; this.deg = this.startDeg; this.cplx = 'Real'; this.win = [-10, 10, -10, 10]; this.dom = [1, 5, 1]; this.hist = []; this.init(); this.goHome(); return this;
  };
  P.push = function (s) { this.stack.push(s); }; P.pop = function () { return this.stack.pop(); };
  P.popMenus = function () { while (this.stack.length && this.top().type === 'menu') this.stack.pop(); };
  P.top = function () { return this.stack.length ? this.stack[this.stack.length - 1] : this.main; };
  P.error = function (e) { this.note = e.calc ? e.message : 'Check what you typed'; if (!e.calc && G.debug) throw e; };
  P.env = function () { var d = this; return { vars: d.vars, deg: d.deg, words: d.words, cplx: d.cplx !== 'Real', store: function (n, v) { if (n === 'x' && typeof v !== 'number') throw M.err('Pick another letter'); d.vars[n] = v; }, fun: function (n) { return d.fs[n] ? d.fnOf(d.fs[n]) : null; } }; };
  P.evalEd = function (ed, env) { env = env || this.env(); this.vars.Ans = this.ans; var v = M.ev(M.parse(ed.items(), env), env); this.fmtNext = env.fmt; return v; };
  P.fnOf = function (ed, v) { var env = this.env(), n = M.parse(ed.items(), env), e = M.withVar(env, v || 'x', 0); return function (x) { e.vars[v || 'x'] = x; var y = M.ev(n, e); if (typeof y !== 'number') throw M.err('Not a real value'); return y; }; };
  P.graphs = function () { var d = this; return Object.keys(this.fs).sort().map(function (k) { return { name: k, f: M.safe(d.fnOf(d.fs[k])), col: U.COL[(+k.slice(1) - 1) % 5] }; }); };
  P.curEd = function () { var t = this.top(); return t.ed || null; };
  P.shown = function () { var t = this.top(), out = []; if (t.nums) out = t.nums(); if (t.type === 'grid') t.cols.forEach(function (c) { c.data.forEach(function (v) { out = out.concat(M.nums(v)); }); }); if (t.type === 'form') t.f.forEach(function (x) { if (typeof x.val === 'number') out.push(x.val); }); return out; };
  /* steps: {k:'key',id} | {k:'sel',label} | {k:'to',label} | {k:'box',name} | {k:'out'}.
     want(step) says which key to press next, or null when the step needs nothing more */
  P.want = function (st, mem) {
    var t = this.top(), ed = this.curEd(), p, i, j;
    if (st.k === 'key') return st.id;
    if (st.k === 'sel') { if (!t.labels) return '?'; i = t.labels().indexOf(st.label); if (i < 0) return '?'; j = t.labels().indexOf(t.focus()); if (i === j) return this.OK; if (t.wide) return i > j ? (i - j >= t.wide ? 'down' : 'right') : (j - i >= t.wide ? 'up' : 'left'); return this.near(t, i, j); }
    if (st.k === 'to') { if (ed && t.type !== 'form') return '?'; i = t.labels ? t.labels().indexOf(st.label) : -1; if (i < 0) return '?'; j = t.labels().indexOf(t.focus()); return i === j ? null : i > j ? this.NEXT(t) : 'up'; }
    if (!ed) return '?'; p = ed.place();
    if (st.k === 'box') { if (!p) return 'right'; if (p.name === st.name) return null; i = p.names.indexOf(st.name); if (i < 0) return 'right'; return i > p.i ? (p.kind === 'frac' ? 'down' : 'right') : 'left'; }
    if (st.k === 'out') { if (mem.at === undefined) mem.at = p ? p.at : -1; return p && p.at === mem.at ? 'right' : null; }
  };
  P.near = function (t, i, j) { var n = t.labels().length; return t.type === 'menu' ? ((i - j + n) % n <= n / 2 ? 'down' : 'up') : i > j ? 'down' : 'up'; };
  P.NEXT = function () { return 'down'; };
  /* a safe press for guided work: may this key be used while doing this step? */
  P.roams = function (st, id) { return st.k === 'sel' || st.k === 'to' || st.k === 'box' || st.k === 'out' ? /^(up|down|left|right)$/.test(id) || id === 'tab' && this.words : false; };

  /* ---- shorthand for typing an expression, e.g.  "frac{1|2}+int{0|3|x²}"  ->  steps on this calculator ---- */
  P.write = function (src, inner) {
    var d = this, i = 0, out = [];
    var KN = ['frac', 'mixed', 'sqrt', 'nroot', 'exp', 'logb', 'abs', 'int', 'der2', 'der', 'sum', 'tenpow'];
    function add(a) { out = out.concat(a.map(function (q) { return typeof q === 'string' ? { k: 'key', id: q } : q; })); }
    function bodies() { var r = [], d0 = 0, s = ''; for (i++; i < src.length; i++) { var c = src[i]; if (c === '{') d0++; if (c === '}') { if (!d0) break; d0--; } if (c === '|' && !d0) { r.push(s); s = ''; } else s += c; } i++; r.push(s); return r; }
    function box(kind, slots, vals) { slots.forEach(function (n, k) { add([{ k: 'box', name: n }]); add(d.write(vals[k], true)); }); if (i < src.length || inner) add([{ k: 'out' }]); }
    while (i < src.length) {
      var rest = src.slice(i), m;
      if (src[i] === ' ') { i++; continue; }
      if (src[i] === '^' && src[i + 1] === '{') { i++; add(d.SYM.pow); box('pow', ['power'], bodies()); continue; }
      if ((m = /^mat\[(\d),(\d)\]\{/.exec(rest))) { i += m[0].length - 1; var v = bodies(), R = +m[1], K = +m[2], ns = []; add(d.matTpl(R, K)); for (var a = 0; a < R * K; a++) ns.push('row ' + (Math.floor(a / K) + 1) + ', column ' + (a % K + 1)); box('mat', ns, v); continue; }
      m = null; for (var q = 0; q < KN.length; q++) if (rest.indexOf(KN[q] + '{') === 0) { m = KN[q]; break; }
      if (m) { i += m.length; var b = bodies(), kind = d.TPL[m] || m, sl = G.Edit.SLOTS[kind]; add(d.SYM[m]); var plain = G.Edit.SLOTS[m]; box(kind, sl, sl.map(function (n) { return n === 'variable' ? 'x' : b[plain.indexOf(n)]; })); continue; }
      var hit = null; for (var w in d.SYM) if (rest.indexOf(w) === 0 && (!hit || w.length > hit.length)) hit = w;
      if (!hit) throw new Error(d.id + ' cannot type: ' + rest); add(d.SYM[hit]); i += hit.length;
    }
    return out;
  };
  G.Device = Device;
})(typeof window !== 'undefined' ? window : globalThis);
