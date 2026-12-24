/* Shared screen parts for both calculators: menu, form, grid, results page and graph. Each has
   key(k) -> true when it used the key, html(), and focus() -> what is highlighted, which the trainer reads.  GDC.UI */
(function (root) {
  'use strict';
  var G = root.GDC, M = G.M, U = G.UI = {}, esc = G.esc;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  /* ---- menu: items [{label, sub:[...] or function, act}] ---- */
  U.Menu = function (dev, title, items) { this.dev = dev; this.title = title; this.items = items; this.i = 0; this.pop = true; };
  U.Menu.prototype = {
    type: 'menu', labels: function () { return this.items.map(function (x) { return x.label; }); }, focus: function () { return this.items[this.i].label; },
    key: function (k) {
      var n = this.items.length, d = this.dev;
      if (k === 'down') { this.i = (this.i + 1) % n; return true; } if (k === 'up') { this.i = (this.i + n - 1) % n; return true; }
      if (k === 'back') { d.pop(); return true; }
      var it = this.items[this.i];
      if (k === 'ok' || k === 'right' && it.sub) { d.picked = it.label; if (it.off) { d.note = it.off; return true; } if (it.sub) d.push(new U.Menu(d, it.label, typeof it.sub === 'function' ? it.sub() : it.sub)); else { d.popMenus(); it.act(); } return true; }
      return k === 'left' ? (this.sub ? (d.pop(), true) : true) : false;
    },
    html: function () { var s = this, a = clamp(this.i - 4, 0, Math.max(0, this.items.length - 8)); return '<div class="mn"><div class="mn-t">' + esc(this.title) + '</div>' + this.items.slice(a, a + 8).map(function (it, j) { return '<div class="mn-i' + (a + j === s.i ? ' on' : '') + '">' + it.label + (it.mark ? ' ✓' : '') + (it.sub ? '<span>▸</span>' : '') + '</div>'; }).join('') + (this.items.length > 8 ? '<div class="mn-m">' + (this.i + 1) + ' of ' + this.items.length + '</div>' : '') + '</div>'; }
  };
  /* ---- form: fields [{id, label, type:'num'|'expr'|'pick'|'go', val, opts, show(form)}] ---- */
  U.Form = function (dev, title, fields, o) { this.dev = dev; this.title = title; this.f = fields; this.i = 0; this.o = o || {}; this.pop = !!this.o.pop; this.ed = null; this.i = this.vis()[0] ? 0 : 0; };
  U.Form.prototype = {
    type: 'form', vis: function () { var s = this; return this.f.filter(function (x) { return !x.show || x.show(s); }); },
    get: function (id) { var x = this.f.filter(function (q) { return q.id === id; })[0]; return x && x.val; }, set: function (id, v) { this.f.forEach(function (q) { if (q.id === id) q.val = v; }); },
    labels: function () { return this.vis().map(function (x) { return x.label; }); }, cur: function () { var v = this.vis(); this.i = clamp(this.i, 0, v.length - 1); return v[this.i]; }, focus: function () { return this.cur().label; },
    commit: function () { if (!this.ed) return true; var x = this.cur(), d = this.dev; try { if (x.type === 'expr') { x.val = this.ed; } else { if (!this.ed.empty()) { var v = d.evalEd(this.ed); if (typeof v !== 'number') throw M.err('Needs a number'); x.val = v; } } } catch (e) { d.error(e); return false; } this.ed = null; if (x.on) x.on(this); return true; },
    move: function (n) { this.i = clamp(this.i + n, 0, this.vis().length - 1); },
    key: function (k) {
      var d = this.dev, x = this.cur(), s = this;
      if (this.o.solve && k === 'ok' && x.type === 'num') { if (this.commit()) this.o.solve(this, x); return true; }
      if (this.ed) { if (k === 'ok' || k === 'exe') { if (this.commit()) { if (this.o.okGo && !this.o.stay) this.o.go(this); else this.move(1); } return true; } if (k === 'down' || k === 'up') { if (this.ed.vert(k === 'down' ? 1 : -1)) return true; if (this.commit()) this.move(k === 'down' ? 1 : -1); return true; } if (k === 'back') { this.ed = null; return true; } if (k === 'next') { if (!this.commit()) return true; if (!this.o.tabMoves) return false; this.move(1); return true; } return d.type(this.ed, k); }
      if (k === 'down') { this.move(1); return true; } if (k === 'up') { this.move(-1); return true; }
      if (k === 'next' && this.o.tabMoves) { this.i = (this.i + 1) % this.vis().length; return true; }
      if (k === 'back' && this.pop) { d.pop(); return true; }
      if (k === 'ok' || k === 'exe' && x.type !== 'num') { if (x.type === 'go') { d.picked = x.label; this.o.go(this); return true; }
        if (x.type === 'pick') { var L = new U.Menu(d, x.label, x.opts.map(function (o) { return { label: o, mark: o === x.val, act: function () { x.val = o; if (x.on) x.on(s); s.move(1); } }; })); L.i = Math.max(0, x.opts.indexOf(x.val)); d.push(L); return true; }
        if (this.o.okGo) { this.o.go(this); return true; } if (x.type === 'expr' && x.val) { this.ed = new G.Edit(x.val); return true; } this.move(1); return true; }
      if (k === 'exe') { this.move(1); return true; }
      if ((x.type === 'num' || x.type === 'expr') && d.canType(k)) { this.ed = new G.Edit(); d.type(this.ed, k); return true; }
      if (x.type === 'num' && k === 'del') { x.val = undefined; return true; }
      return x.type === 'pick' && (k === 'left' || k === 'right');
    },
    html: function () { var s = this, v = this.vis(), n = this.pop ? 8 : 9, a = clamp(this.i - n + 2, 0, Math.max(0, v.length - n)), d = this.dev; return '<div class="fm' + (this.pop ? ' pop' : '') + '"><div class="fm-t">' + this.title + '</div>' + v.slice(a, a + n).map(function (x, j) { var on = a + j === s.i; return '<div class="fm-r' + (on ? ' on' : '') + (x.type === 'go' ? ' go' : '') + '"><span>' + x.label + '</span>' + (x.type === 'go' ? '' : '<b class="m">' + (on && s.ed ? s.ed.html(true) : x.type === 'expr' ? (x.val ? x.val.html() : '') : x.type === 'pick' ? esc(x.val) + ' <i class="ar">▾</i>' : x.val === undefined ? '' : M.fmt(x.val, d.sig)) + '</b>') + '</div>'; }).join('') + (v.length > n ? '<div class="mn-m">' + (this.i + 1) + ' of ' + v.length + '</div>' : '') + '</div>'; }
  };
  /* ---- grid: cols [{name, data:[]}], for lists, matrices and coefficients ---- */
  U.Grid = function (dev, o) { this.dev = dev; this.o = o; this.cols = o.cols; this.r = 0; this.k = 0; this.ed = null; };
  U.Grid.prototype = {
    type: 'grid', rows: function () { return this.o.rows || Math.min(999, Math.max.apply(null, this.cols.map(function (c) { return c.data.length; })) + 1); }, focus: function () { return this.r < 0 ? 'name' : this.cols[this.k].name + ' ' + (this.r + 1); },
    commit: function () { if (!this.ed) return true; if (this.r < 0 && this.o.naming) { var nm = this.ed.t.map(function (q) { return q.s || ''; }).join(''); if (!/^[a-z]\w+$/i.test(nm)) { this.dev.error(M.err('Use a name of two or more letters')); return false; } this.cols[this.k].name = nm; this.ed = null; if (this.o.save) this.o.save(); this.r = 0; return true; } try { var v = this.dev.evalEd(this.ed); if (this.r < 0) { if (!v || !v.list) throw M.err('Needs a list'); this.cols[this.k].data = v.list; if (this.o.save) this.o.save(); this.ed = null; return true; } if (typeof v !== 'number') throw M.err('Needs a number'); } catch (e) { this.dev.error(e); return false; } var c = this.cols[this.k].data; while (c.length < this.r) c.push(0); c[this.r] = v; this.ed = null; if (this.o.save) this.o.save(); return true; },
    step: function () { if (this.o.across) { if (this.k < this.cols.length - 1) this.k++; else if (this.r < this.rows() - 1) { this.k = 0; this.r++; } } else this.r = Math.min(this.r + 1, this.rows() - 1); },
    key: function (k) {
      var top = this.o.names ? -1 : 0;
      if (this.ed) { if (k === 'exe' || k === 'ok') { var was = this.r; if (this.commit()) { if (was >= 0) this.step(); } return true; } if (k === 'back') { this.ed = null; return true; } if (k === 'down' || k === 'up' || (k === 'left' || k === 'right') && !this.ed.t.some(function (q) { return q.open; }) && this.o.arrows) { if (!this.commit()) return true; } else if (k === 'next') { if (!this.commit()) return true; return false; } else return this.dev.type(this.ed, k); }
      if (k === 'down') { this.r = Math.min(this.r + 1, this.rows() - 1); return true; } if (k === 'up') { this.r = Math.max(top, this.r - 1); return true; }
      if (k === 'left') { this.k = Math.max(0, this.k - 1); return true; } if (k === 'right') { this.k = Math.min(this.cols.length - 1, this.k + 1); return true; }
      if (k === 'exe') { this.step(); return true; }
      if (this.o.ro) return false;
      if (k === 'del') { var c = this.cols[this.k].data; if (this.r < 0) this.cols[this.k].data = []; else if (this.o.rows) c[this.r] = 0; else c.splice(this.r, 1); if (this.o.save) this.o.save(); return true; }
      if (this.dev.canType(k)) { this.ed = new G.Edit(); this.dev.type(this.ed, k); return true; }
      return false;
    },
    html: function () { var s = this, d = this.dev, n = 7, a = clamp(this.r - n + 2, 0, Math.max(0, this.rows() - n)), w = this.o.width || 4, b = clamp(this.k - w + 1, 0, Math.max(0, this.cols.length - w)), cs = this.cols.slice(b, b + w), h = '<table class="gr"><tr><th></th>' + cs.map(function (c, j) { return '<th class="' + (s.r < 0 && b + j === s.k ? 'on' : '') + '">' + c.name + '</th>'; }).join('') + '</tr>'; for (var i = a; i < Math.min(a + n, this.rows()); i++) h += '<tr><th>' + (this.o.rowName ? this.o.rowName(i) : i + 1) + '</th>' + cs.map(function (c, j) { var on = i === s.r && b + j === s.k, v = c.data[i]; return '<td class="' + (on ? 'on' : '') + '">' + (on && s.ed ? s.ed.html(true) : v === undefined ? '' : typeof v === 'number' ? M.fmt(v, 6) : G.show(v, { sig: 6 })) + '</td>'; }).join('') + '</tr>'; var v = this.r >= 0 ? this.cols[this.k].data[this.r] : undefined; return (this.o.title ? '<div class="fm-t">' + this.o.title + '</div>' : '') + h + '</table><div class="gr-v">' + (this.r < 0 && this.ed ? this.ed.html(true) : v === undefined ? '&nbsp;' : typeof v === 'number' ? M.fmt(v, d.sig) : G.show(v, { sig: 8 })) + '</div>'; }
  };
  /* ---- results page: rows [[label, value, id]] ---- */
  U.Res = function (dev, title, rows, o) { this.dev = dev; this.title = title; this.rows = rows; this.i = 0; this.o = o || {}; };
  U.Res.prototype = {
    type: 'res', labels: function () { return this.rows.map(function (r) { return r[0]; }); }, focus: function () { return this.rows[this.i][0]; }, nums: function () { return [].concat.apply([], this.rows.map(function (r) { return typeof r[1] === 'string' ? [] : M.nums(r[1]); })); },
    commit: function () { if (!this.ed) return true; try { var v = this.dev.evalEd(this.ed); if (typeof v !== 'number') throw M.err('Needs a number'); this.o.edit(this.rows[this.i][2], v, this); this.ed = null; return true; } catch (e) { this.dev.error(e); return false; } },
    key: function (k) { var n = this.rows.length; if (this.ed) { if (k === 'exe' || k === 'ok') { this.commit(); return true; } if (k === 'back') { this.ed = null; return true; } return this.dev.type(this.ed, k); } if (k === 'down') { this.i = Math.min(n - 1, this.i + 1); return true; } if (k === 'up') { this.i = Math.max(0, this.i - 1); return true; } if (this.o.edit && this.rows[this.i][2] && this.dev.canType(k)) { this.ed = new G.Edit(); this.dev.type(this.ed, k); return true; } return false; },
    html: function () { var s = this, n = this.o.pic ? 4 : 9, a = clamp(this.i - n + 2, 0, Math.max(0, this.rows.length - n)); return (this.o.pic ? this.o.pic() : '') + '<div class="fm-t">' + this.title + '</div>' + this.rows.slice(a, a + n).map(function (r, j) { var on = a + j === s.i; return '<div class="fm-r' + (on ? ' on' : '') + '"><span>' + r[0] + '</span><b class="m">' + (on && s.ed ? s.ed.html(true) : typeof r[1] === 'string' ? r[1] : G.show(r[1], { sig: s.dev.sig })) + '</b></div>'; }).join('') + (this.rows.length > n ? '<div class="mn-m">' + (this.i + 1) + ' of ' + this.rows.length + '</div>' : ''); }
  };
  /* ---- graph: st = {win:[x0,x1,y0,y1], fs:[{name,f}], marks, shade, pts, field, paths} ---- */
  U.COL = ['#1F5FBF', '#C2410C', '#13806B', '#7A3E9D', '#8A6100'];
  function step(w) { var p = Math.pow(10, Math.floor(Math.log10(w / 5))), r = w / 5 / p; return (r < 1.5 ? 1 : r < 3.5 ? 2 : r < 7.5 ? 5 : 10) * p; }
  U.plot = function (st, W, H) {
    var w = st.win, X = function (x) { return (x - w[0]) / (w[1] - w[0]) * W; }, Y = function (y) { return H - (y - w[2]) / (w[3] - w[2]) * H; }, h = '', i, sx = step(w[1] - w[0]), sy = step(w[3] - w[2]), lab = function (v) { return M.fmt(+v.toPrecision(6), 5); };
    var ax = clamp(Y(0), 0, H), ay = clamp(X(0), 0, W);
    for (i = Math.ceil(w[0] / sx); i <= w[1] / sx; i++) { h += '<line class="g" x1="' + X(i * sx) + '" x2="' + X(i * sx) + '" y1="0" y2="' + H + '"/>'; if (i) h += '<text x="' + clamp(X(i * sx), 8, W - 10) + '" y="' + clamp(ax + 11, 11, H - 3) + '" text-anchor="middle">' + lab(i * sx) + '</text>'; }
    for (i = Math.ceil(w[2] / sy); i <= w[3] / sy; i++) { h += '<line class="g" y1="' + Y(i * sy) + '" y2="' + Y(i * sy) + '" x1="0" x2="' + W + '"/>'; if (i) h += '<text x="' + (ay > W - 40 ? ay - 4 : ay + 4) + '" text-anchor="' + (ay > W - 40 ? 'end' : 'start') + '" y="' + clamp(Y(i * sy) + 3, 9, H - 14) + '">' + lab(i * sy) + '</text>'; }
    h += '<line class="a" x1="0" x2="' + W + '" y1="' + ax + '" y2="' + ax + '"/><line class="a" y1="0" y2="' + H + '" x1="' + ay + '" x2="' + ay + '"/>';
    var path = function (f, a, b) { var d = '', up = true, n = 240, py; for (var j = 0; j <= n; j++) { var x = a + (b - a) * j / n, y = f(x); if (!isFinite(y)) { up = true; continue; } var q = clamp(Y(y), -3 * H, 4 * H); if (!up && Math.abs(q - py) > 2.5 * H) up = true; d += (up ? 'M' : 'L') + X(x).toFixed(1) + ' ' + q.toFixed(1); up = false; py = q; } return d; };
    if (st.shade) { var s = st.shade, a = clamp(s.a, w[0], w[1]), b = clamp(s.b, w[0], w[1]), d = 'M', d2 = '', n = 100; for (i = 0; i <= n; i++) { var x = a + (b - a) * i / n, g = s.g ? s.g(x) : 0, y = s.f(x); d += (i ? 'L' : '') + X(x).toFixed(1) + ' ' + clamp(Y(y), -H, 2 * H).toFixed(1); d2 = 'L' + X(x).toFixed(1) + ' ' + clamp(Y(g), -H, 2 * H).toFixed(1) + d2; } h += '<path class="sh" d="' + d + d2 + 'Z"/>'; }
    if (st.field) { var nx = 17, ny = 13; for (i = 0; i < nx; i++) for (var j = 0; j < ny; j++) { var fx = w[0] + (w[1] - w[0]) * (i + 0.5) / nx, fy = w[2] + (w[3] - w[2]) * (j + 0.5) / ny, v = st.field(fx, fy), dx = v[0] / (w[1] - w[0]) * W, dy = -v[1] / (w[3] - w[2]) * H, L = Math.hypot(dx, dy) || 1; if (!isFinite(L)) continue; dx *= 6 / L; dy *= 6 / L; h += '<line class="fd" x1="' + (X(fx) - dx).toFixed(1) + '" y1="' + (Y(fy) - dy).toFixed(1) + '" x2="' + (X(fx) + dx).toFixed(1) + '" y2="' + (Y(fy) + dy).toFixed(1) + '"/>'; } }
    (st.bars || []).forEach(function (b) { h += '<rect class="br' + (b.on ? ' on' : '') + '" x="' + X(b.x - 0.4) + '" width="' + Math.max(1, X(b.x + 0.4) - X(b.x - 0.4)) + '" y="' + Y(b.y) + '" height="' + (Y(0) - Y(b.y)) + '"/>'; });
    (st.fs || []).forEach(function (q, j) { h += '<path class="cv" stroke="' + (q.col || U.COL[j % 5]) + '" d="' + path(M.safe(q.f), q.a === undefined ? w[0] : q.a, q.b === undefined ? w[1] : q.b) + '"/>'; });
    (st.paths || []).forEach(function (p) { h += '<polyline class="cv" stroke="' + U.COL[1] + '" points="' + p.map(function (q) { return X(q[0]).toFixed(1) + ',' + clamp(Y(q[1]), -H, 2 * H).toFixed(1); }).join(' ') + '"/>'; });
    (st.pts || []).forEach(function (p) { h += '<circle class="pt" cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" r="3"/>'; });
    if (st.box) { var B = st.box, m = H / 2; h += '<g class="bx"><line x1="' + X(B.min) + '" x2="' + X(B.q1) + '" y1="' + m + '" y2="' + m + '"/><line x1="' + X(B.q3) + '" x2="' + X(B.max) + '" y1="' + m + '" y2="' + m + '"/><rect x="' + X(B.q1) + '" width="' + (X(B.q3) - X(B.q1)) + '" y="' + (m - 25) + '" height="50"/><line x1="' + X(B.med) + '" x2="' + X(B.med) + '" y1="' + (m - 25) + '" y2="' + (m + 25) + '"/></g>'; }
    (st.marks || []).forEach(function (p) { h += '<circle class="mk" cx="' + X(p.x) + '" cy="' + clamp(Y(p.y), 4, H - 4) + '" r="4.5"/>'; });
    return '<svg class="pl" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Graph from x = ' + M.fmt(w[0], 4) + ' to ' + M.fmt(w[1], 4) + '">' + h + '</svg>';
  };
  U.distPic = function (o) {   // small picture for a distribution result
    if (o.kind === 'Normal' || o.kind === 'Student-t') { var m = o.m || 0, s = o.s || 1, f = o.kind === 'Normal' ? function (x) { return M.D.normalPdf(x, m, s); } : function (x) { var v = o.df; return Math.exp(M.gammaln((v + 1) / 2) - M.gammaln(v / 2)) / Math.sqrt(v * Math.PI) * Math.pow(1 + x * x / v, -(v + 1) / 2); }; return U.plot({ win: [m - 4 * s, m + 4 * s, -0.08 * f(m), 1.1 * f(m)], fs: [{ f: f }], shade: { f: f, a: o.lo, b: o.hi } }, 300, 74); }
    if (o.kind === 'Binomial' || o.kind === 'Poisson') { var mu = o.kind === 'Binomial' ? o.n * o.p : o.l, sd = Math.sqrt(o.kind === 'Binomial' ? mu * (1 - o.p) : mu) || 1, a = Math.max(0, Math.floor(mu - 4 * sd)), b = Math.ceil(mu + 4 * sd), r = [], top = 0; if (o.kind === 'Binomial') b = Math.min(b, o.n); for (var x = a; x <= b; x++) { var y = o.kind === 'Binomial' ? M.D.binPdf(x, o.n, o.p) : M.D.poiPdf(x, o.l); top = Math.max(top, y); r.push({ x: x, y: y, on: x >= o.lo && x <= o.hi }); } return U.plot({ win: [a - 1, b + 1, -0.12 * top, 1.1 * top], bars: r }, 300, 74); }
    return '';
  };
})(typeof window !== 'undefined' ? window : globalThis);
