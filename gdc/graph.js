/* The live graph screen, used by both calculators: pick a curve, step through points, or type bounds.  GDC.Graph */
(function (root) {
  'use strict';
  var G = root.GDC, M = G.M, U = G.UI;
  function Graph(dev, fs) { this.dev = dev; this.fs = fs; this.mode = null; this.ed = null; this.marks = []; this.shade = null; this.msg = ''; this.val = []; this.extra = []; }
  var ASK = { int: ['Lower limit?', 'Upper limit?'], ycal: ['x = ?'], xcal: ['y = ?'], tan: ['x = ?'], dydx: ['x = ?'] };
  Graph.prototype = {
    type: 'graph', nums: function () { return this.val; },
    start: function (kind) { this.kind = kind; this.marks = []; this.shade = null; this.val = []; this.vals = []; this.sel = 0; this.extra = []; this.ed = null; this.pair = kind === 'isect'; if (this.fs.length > (this.pair ? 2 : 1)) { this.mode = 'pick'; this.first = null; this.ask(); } else { this.first = 0; this.second = 1; if (this.pair && this.fs.length < 2) { this.mode = null; this.dev.note = 'Needs two graphs'; return; } this.go(); } },
    ask: function () { this.msg = 'Which graph? ' + this.fs[this.sel].name + '  (▲▼, then ' + (this.dev.id === 'falcon' ? 'OK' : 'enter') + ')'; },
    f: function () { return this.fs[this.first].f; },
    go: function () {
      var w = this.dev.win, k = this.kind, f = this.f(), g = this.pair && this.fs[this.second].f, bounds = this.dev.id === 'oryx' && /^(root|max|min|isect)$/.test(k);
      if (bounds && this.vals.length < 2) { this.mode = 'type'; this.msg = this.vals.length ? 'Upper bound?' : 'Lower bound?'; return; }
      var a = bounds ? Math.min(this.vals[0], this.vals[1]) : w[0], b = bounds ? Math.max(this.vals[0], this.vals[1]) : w[1];
      if (k === 'root' || k === 'isect') this.list = M.roots(k === 'root' ? f : function (x) { return f(x) - g(x); }, a, b).map(function (x) { return { x: x, y: k === 'root' ? 0 : M.tidy(f(x)) }; });
      else if (k === 'max' || k === 'min') this.list = M.extrema(f, a, b, k);
      else if (k === 'yint') { var y = f(0); this.list = isFinite(y) ? [{ x: 0, y: M.tidy(y) }] : []; }
      else if (k === 'trace') { this.mode = 'trace'; this.at((w[0] + w[1]) / 2); return; }
      else { this.mode = 'type'; this.msg = ASK[k][this.vals.length]; return; }
      if (!this.list.length) { this.mode = null; this.msg = ''; this.dev.note = 'Not found here. Change the ' + (bounds ? 'bounds' : 'View Window'); return; }
      this.mode = 'walk'; this.j = 0; this.showPt();
    },
    showPt: function () { var p = this.list[this.j]; this.marks = [p]; this.val = [p.x, p.y]; this.msg = { root: 'Root', max: 'Maximum', min: 'Minimum', isect: 'Intersection', yint: 'y-Intercept', xcal: 'x-Cal' }[this.kind] + ': x = ' + M.fmt(p.x, this.dev.sig) + ',  y = ' + M.fmt(p.y, this.dev.sig) + (this.list.length > 1 ? '  (' + (this.j + 1) + '/' + this.list.length + ')' : ''); },
    at: function (x) { this.tx = x; var y = this.f()(x); this.marks = [{ x: x, y: y }]; this.val = [x, y]; this.msg = this.fs[this.first].name + ':  x = ' + M.fmt(x, 6) + ',  y = ' + M.fmt(y, 6); },
    give: function (v) {
      var k = this.kind, f = this.f(), s = this.dev.sig; this.vals.push(v); this.ed = null;
      if (/^(root|max|min|isect)$/.test(k)) { this.go(); return; }
      if (ASK[k][this.vals.length]) { this.msg = ASK[k][this.vals.length]; this.marks = [{ x: v, y: f(v) }]; return; }
      this.mode = null; this.marks = [];
      if (k === 'int') { var a = this.vals[0], r = M.integ(f, a, v); this.shade = { f: f, a: Math.min(a, v), b: Math.max(a, v) }; this.val = [r]; this.msg = '∫dx = ' + M.fmt(r, s); }
      else if (k === 'ycal') { var y = f(v); if (!isFinite(y)) { this.dev.note = 'No value there'; return; } this.marks = [{ x: v, y: y }]; this.val = [v, y]; this.msg = 'x = ' + M.fmt(v, s) + ',  y = ' + M.fmt(y, s); }
      else if (k === 'xcal') { this.list = M.roots(function (x) { return f(x) - v; }, this.dev.win[0], this.dev.win[1]).map(function (x) { return { x: x, y: v }; }); if (!this.list.length) { this.dev.note = 'Not found in this window'; return; } this.mode = 'walk'; this.j = 0; this.showPt(); }
      else { var m = M.deriv(f, v), y0 = f(v), c = M.tidy(y0 - m * v); this.marks = [{ x: v, y: y0 }]; this.val = [m]; this.msg = 'dy/dx = ' + M.fmt(m, s); if (k === 'tan') { this.val = [m, c]; this.msg = 'y = ' + M.fmt(m, 6) + 'x ' + (c < 0 ? '− ' : '+ ') + M.fmt(Math.abs(c), 6); this.extra = [{ name: 'tangent', f: function (x) { return m * x + c; }, col: '#C2410C' }]; } }
    },
    key: function (k) {
      if (this.mode === 'type') { if (this.ed) { if (k === 'ok' || k === 'exe') { try { var v = this.dev.evalEd(this.ed); if (typeof v !== 'number') throw M.err('Needs a number'); this.give(v); } catch (e) { this.dev.error(e); } return true; } if (k === 'back') { this.ed = null; return true; } if (k !== 'tools' && this.dev.type(this.ed, k)) return true; return false; } if (this.dev.canType(k)) { this.ed = new G.Edit(); this.dev.type(this.ed, k); return true; } }
      if (this.mode === 'pick') { if (k === 'down' || k === 'up') { this.sel = (this.sel + (k === 'down' ? 1 : this.fs.length - 1)) % this.fs.length; this.ask(); return true; } if (k === 'ok' || k === 'exe') { if (this.first === null) { this.first = this.sel; if (this.pair) { this.sel = (this.sel + 1) % this.fs.length; this.ask(); return true; } } else this.second = this.sel; this.go(); return true; } }
      if (this.mode === 'walk' && (k === 'left' || k === 'right')) { var n = this.list.length; this.j = (this.j + (k === 'right' ? 1 : n - 1)) % n; this.showPt(); return true; }
      if (this.mode === 'trace') { var w = this.dev.win; if (k === 'left' || k === 'right') { this.at(M.tidy(this.tx + (k === 'right' ? 1 : -1) * (w[1] - w[0]) / 100)); return true; } if (k === 'up' || k === 'down') { this.first = (this.first + 1) % this.fs.length; this.at(this.tx); return true; } }
      if (k === 'back' && (this.mode || this.msg)) { this.mode = null; this.msg = ''; this.marks = []; this.shade = null; this.extra = []; this.val = []; return true; }
      if (!this.mode && /^(up|down|left|right)$/.test(k)) { var q = this.dev.win, dx = (q[1] - q[0]) / 10, dy = (q[3] - q[2]) / 10, sx = k === 'left' ? -dx : k === 'right' ? dx : 0, sy = k === 'down' ? -dy : k === 'up' ? dy : 0; this.dev.win = [q[0] + sx, q[1] + sx, q[2] + sy, q[3] + sy]; return true; }
      return false;
    },
    zoom: function (r) { var w = this.dev.win, cx = (w[0] + w[1]) / 2, cy = (w[2] + w[3]) / 2; this.dev.win = [cx - (cx - w[0]) * r, cx + (w[1] - cx) * r, cy - (cy - w[2]) * r, cy + (w[3] - cy) * r]; },
    autoY: function () { var w = this.dev.win, lo = Infinity, hi = -Infinity; this.fs.forEach(function (q) { for (var i = 0; i <= 200; i++) { var y = q.f(w[0] + (w[1] - w[0]) * i / 200); if (isFinite(y)) { lo = Math.min(lo, y); hi = Math.max(hi, y); } } }); if (lo < Infinity) { var p = (hi - lo || 2) * 0.08; this.dev.win = [w[0], w[1], lo - p, hi + p]; } },
    html: function () { return U.plot({ win: this.dev.win, fs: this.fs.concat(this.extra), marks: this.marks, shade: this.shade, field: this.field, paths: this.paths }, 300, 190) + '<div class="gm">' + (this.msg ? G.esc(this.msg) + (this.ed ? ' ' + this.ed.html(true) : this.mode === 'type' ? ' <b class="caret"></b>' : '') : this.entry ? '' : this.fs.map(function (q) { return '<i style="color:' + q.col + '">' + q.name + '</i>'; }).join(' ')) + '</div>'; }
  };
  G.Graph = Graph;
})(typeof window !== 'undefined' ? window : globalThis);
