/* The typing line, with textbook boxes (fractions, powers, integrals, matrices). The expression is one flat array:
   plain symbols {s}, and a template as {open:kind, dim} box1 {sep} box2 ... {close}. The cursor is an index.  GDC.Edit */
(function (root) {
  'use strict';
  var G = root.GDC, M = G.M;
  var SLOTS = { frac: ['top', 'bottom'], mixed: ['whole', 'top', 'bottom'], pow: ['power'], sqrt: ['inside'], nroot: ['root', 'inside'], exp: ['power'], tenpow: ['power'], logb: ['base', 'inside'], abs: ['inside'], int: ['lower', 'upper', 'function'], der: ['function', 'x-value'], der2: ['function', 'x-value'], sum: ['start', 'end', 'term'], sys: ['equation 1', 'equation 2'], vint: ['lower', 'upper', 'function', 'variable'], vder: ['variable', 'function', 'x-value'], vsum: ['variable', 'start', 'end', 'term'] };
  Edit.SLOTS = SLOTS;
  function names(o, dim) { if (o === 'mat') { var r = []; for (var i = 0; i < dim[0]; i++) for (var j = 0; j < dim[1]; j++) r.push('row ' + (i + 1) + ', column ' + (j + 1)); return r; } return SLOTS[o]; }
  function Edit(src) { this.t = src ? src.t.slice() : []; this.c = this.t.length; }
  var P = Edit.prototype;
  P.empty = function () { return !this.t.length; };
  P.clear = function () { this.t = []; this.c = 0; };
  P.put = function (s, o) { var k = { s: s }; if (o) for (var q in o) k[q] = o[q]; this.t.splice(this.c++, 0, k); };
  P.tpl = function (kind, dim) { var n = names(kind, dim).length, a = [{ open: kind, dim: dim }]; for (var i = 1; i < n; i++) a.push({ sep: i }); a.push({ close: kind }); Array.prototype.splice.apply(this.t, [this.c, 0].concat(a)); this.c++; };
  P.place = function () {   // which box is the cursor in: {kind, i, name, start, dim}, or null
    var d = 0, i, n = 0; for (i = this.c - 1; i >= 0; i--) { var k = this.t[i]; if (k.close) d++; else if (k.open) { if (!d) return { kind: k.open, i: n, name: names(k.open, k.dim)[n], names: names(k.open, k.dim), at: i, dim: k.dim }; d--; } else if (k.sep && !d) n++; } return null;
  };
  P.box = function (at, n) { var d = 0, k = 0, i; if (n === 0) return at + 1; for (i = at + 1; i < this.t.length; i++) { var q = this.t[i]; if (q.open) d++; else if (q.close) { if (!d) return i; d--; } else if (q.sep && !d && ++k === n) return i + 1; } return this.t.length; };
  P.boxEnd = function (at, n) { return this.box(at, n + 1) - (n + 1 >= names(this.t[at].open, this.t[at].dim).length ? 0 : 1); };
  P.left = function () { if (this.c > 0) { this.c--; return true; } return false; };
  P.right = function () { if (this.c < this.t.length) { this.c++; return true; } return false; };
  P.vert = function (dir) { var p = this.place(); if (!p) return false; var st = p.kind === 'mat' ? p.dim[1] : 1, n = p.i + dir * st; if (n < 0 || n >= p.names.length) return false; this.c = this.boxEnd(p.at, n); return true; };
  P.next = function () { var p = this.place(); if (!p) return false; this.c = p.i + 1 < p.names.length ? this.boxEnd(p.at, p.i + 1) : this.box(p.at, p.names.length) + 1; return true; };
  P.del = function () {
    if (!this.c) return false; var k = this.t[this.c - 1];
    if (k.close || k.sep) { this.c--; return true; }
    if (k.open) { var at = this.c - 1, d = 0, i, rm = [at]; for (i = at + 1; i < this.t.length; i++) { var q = this.t[i]; if (q.open) d++; else if (q.close) { if (!d) { rm.push(i); break; } d--; } else if (q.sep && !d) rm.push(i); } var self = this; rm.reverse().forEach(function (j) { self.t.splice(j, 1); }); this.c = at; return true; }
    this.t.splice(--this.c, 1); return true;
  };
  P.items = function () { var i = 0, t = this.t; function run() { var out = []; while (i < t.length && !t[i].sep && !t[i].close) { if (t[i].open) { var o = { o: t[i].open, dim: t[i].dim, slots: [] }; do { i++; o.slots.push(run()); } while (t[i] && t[i].sep); i++; out.push(o); } else out.push(t[i++]); } return out; } return run(); };
  var SHOW = { '*': '×', '/': '÷', '-': '−', '⁻': '<sup class="k-n">−</sup>', ',': ',<i class="sp"></i>', 'E': '<small>×10^</small>', asin: 'sin⁻¹', acos: 'cos⁻¹', atan: 'tan⁻¹' };
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  G.esc = esc;
  P.html = function (cur) {
    var t = this.t, i = 0, c = cur ? this.c : -1, CUR = '<b class="caret"></b>';
    function sym(k) { if (k.show) return esc(k.show); if (SHOW[k.s]) return SHOW[k.s]; if (/^Mat.$/.test(k.s)) return 'Mat ' + k.s[3]; var f = /^(asin|acos|atan)\($/.exec(k.s); if (f) return SHOW[f[1]] + '('; return esc(k.s); }
    function run() { var h = '', any = false; for (;;) { if (i === c) h += CUR; if (i >= t.length || t[i].sep || t[i].close) return h && (any || h !== CUR) ? h : '<span class="hole">' + h + '</span>'; any = true; if (t[i].open) h += box(); else h += sym(t[i++]); } }
    function box() { var o = t[i], s = []; do { i++; s.push(run()); } while (t[i] && t[i].sep); i++; var v = esc(o.dim || 'x');
      if (o.open === 'vint') { v = s[3]; o = { open: 'int' }; } else if (o.open === 'vder') { v = s[0]; s = s.slice(1); o = { open: 'der' }; } else if (o.open === 'vsum') { v = s[0]; s = s.slice(1); o = { open: 'sum' }; }
      switch (o.open) {
        case 'frac': return '<span class="fr"><span>' + s[0] + '</span><span>' + s[1] + '</span></span>';
        case 'mixed': return s[0] + '<span class="fr"><span>' + s[1] + '</span><span>' + s[2] + '</span></span>';
        case 'pow': return '<sup>' + s[0] + '</sup>'; case 'exp': return 'e<sup>' + s[0] + '</sup>'; case 'tenpow': return '×10<sup>' + s[0] + '</sup>';
        case 'sqrt': return '<span class="rt">√<span>' + s[0] + '</span></span>'; case 'nroot': return '<sup class="ix">' + s[0] + '</sup><span class="rt">√<span>' + s[1] + '</span></span>';
        case 'logb': return 'log<sub>' + s[0] + '</sub>(' + s[1] + ')'; case 'abs': return '<span class="ab">' + s[0] + '</span>';
        case 'int': return '<span class="big"><span>' + s[1] + '</span><i>∫</i><span>' + s[0] + '</span></span>' + s[2] + ' d' + v; case 'sum': return '<span class="big"><span>' + s[1] + '</span><i>Σ</i><span>' + v + '=' + s[0] + '</span></span>(' + s[2] + ')';
        case 'der': return '<span class="fr"><span>d</span><span>d' + v + '</span></span>(' + s[0] + ')<sub>|' + v + '=' + s[1] + '</sub>'; case 'der2': return '<span class="fr"><span>d²</span><span>d' + v + '²</span></span>(' + s[0] + ')<sub>|' + v + '=' + s[1] + '</sub>';
        case 'sys': return '<span class="sy"><span>' + s[0] + '</span><span>' + s[1] + '</span></span>';
        case 'mat': return '<span class="mx" style="grid-template-columns:repeat(' + o.dim[1] + ',auto)">' + s.map(function (q) { return '<span>' + q + '</span>'; }).join('') + '</span>';
      } }
    var out = ''; if (!t.length) return cur ? CUR : ''; while (i <= t.length) { if (i === c) out += CUR; if (i === t.length) break; if (t[i].open) out += box(); else out += sym(t[i++]); } return out;
  };
  G.Edit = Edit;
  /* what the calculator prints for an answer */
  G.show = function (v, o) {
    o = o || {}; var sig = o.sig || 10, n = function (x) { var f = o.frac && M.frac(x, 200); if (f) return '<span class="fr"><span>' + M.fmt(f[0]) + '</span><span>' + f[1] + '</span></span>'; return M.fmt(Math.abs(x) < 1e-12 ? 0 : x, sig).replace(/\^(−?\d+)/, '<sup>$1</sup>'); };
    if (typeof v === 'number') return n(v);
    if (v.re !== undefined) { if (o.fmt === 'polar') { var r = M.cabs(v), a = M.carg(v) / (o.deg ? Math.PI / 180 : 1); return o.eform ? 'e<sup>' + n(a) + 'i</sup>·' + n(r) : n(r) + '∠' + n(a); } var im = v.im, s = Math.abs(im) === 1 ? '' : n(Math.abs(im)); return (v.re ? n(v.re) + (im < 0 ? ' − ' : ' + ') : im < 0 ? '−' : '') + s + '<i>i</i>'; }
    if (v.list) return '{' + v.list.slice(0, 12).map(function (q) { return G.show(q, { sig: Math.min(sig, 6) }); }).join(', ') + (v.list.length > 12 ? ', …' : '') + '}';
    if (v.mat) { var w = v.mat[0].length, big = w > 7, cols = big ? v.mat.map(function (r) { return r.slice(0, 3).concat('…', r.slice(-3)); }) : v.mat; return '<span class="mx" style="grid-template-columns:repeat(' + cols[0].length + ',auto)">' + [].concat.apply([], cols).map(function (q) { return '<span>' + (q === '…' ? q : G.show(q, { sig: 6 })) + '</span>'; }).join('') + '</span>'; }
    return String(v);
  };
})(typeof window !== 'undefined' ? window : globalThis);
