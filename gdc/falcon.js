/* "Falcon": an original calculator that follows the fx-CG100 way of working (HOME, tabs, TOOLS, CATALOG, VARIABLE). It has
   its own name, look and key arrangement; the functions, the order of steps and the command names are the ones the handheld uses,
   taken from Casio's published software guide. Not made by, or connected with, Casio.  GDC.Falcon */
(function (root) {
  'use strict';
  var G = root.GDC, M = G.M, U = G.UI, D = M.D;
  function Falcon() { this.reset(); }
  var P = Falcon.prototype = Object.create(G.Device.prototype);
  P.id = 'falcon'; P.name = 'Falcon'; P.OK = 'ok'; P.sig = 10; P.words = false; P.startDeg = false;
  P.init = function () { this.lists = {}; this.job = null; this.lcols = null; this.rt = null; this.sv = null; this.tv = null; this.line = null; };
  /* keys: [id, label, SHIFT label, SHIFT action, ALPHA letter, style] */
  P.rows = [
    [['home', 'HOME', '', '', '', 'nav'], ['settings', 'SETTINGS', '', '', '', 'nav'], ['back', 'BACK', '', '', '', 'nav'], ['up', '▲', '', '', '', 'arr'], ['tabl', '⇤ TAB', '', '', '', 'nav'], ['tabr', 'TAB ⇥', '', '', '', 'nav']],
    [['shift', 'SHIFT', '', '', '', 'sh'], ['vars', 'VARIABLE', '', '', '', 'nav'], ['left', '◀', '', '', '', 'arr'], ['ok', 'OK', '', '', '', 'ok'], ['right', '▶', '', '', '', 'arr'], ['tools', 'TOOLS', '', '', '', 'nav']],
    [['alpha', 'ALPHA', '', '', '', 'al'], ['catalog', 'CATALOG', '', '', '', 'nav'], ['x', 'x', '→', 'sto', 'A'], ['down', '▼', '', '', '', 'arr'], ['format', 'FORMAT', '', '', '', 'nav'], ['ac', 'AC', '', '', '', 'del']],
    [['frac', '▭⁄▭', 'mixed', 'mixed', 'B'], ['sqrt', '√', 'ⁿ√', 'nroot', 'C'], ['pow', 'xⁿ', 'log▫', 'logb', 'D'], ['sq', 'x²', 'log', 'log(', 'E'], ['epow', 'eˣ', 'ln', 'ln(', 'F'], ['del', 'DEL', '', '', '', 'del']],
    [['sin', 'sin', 'sin⁻¹', 'asin(', 'G'], ['cos', 'cos', 'cos⁻¹', 'acos(', 'H'], ['tan', 'tan', 'tan⁻¹', 'atan(', 'I'], ['(', '(', '=', '=', 'J'], [')', ')', '', '', 'K'], [',', ',', ':', '', 'L']],
    [['7', '7', 'π', 'π', 'M'], ['8', '8', '∠', '∠', 'N'], ['9', '9', 'i', 'i', 'O'], ['*', '×', '{', '{', 'S'], ['/', '÷', '}', '}', 'T']],
    [['4', '4', '[', '[', 'P'], ['5', '5', ']', ']', 'Q'], ['6', '6', '', '', 'R'], ['+', '+', '', '', 'X'], ['-', '−', '(−)', 'neg', 'Y']],
    [['1', '1', '', '', 'U'], ['2', '2', '', '', 'V'], ['3', '3', '', '', 'W'], ['ee', '×10ˣ', '', '', 'Z'], ['ans', 'Ans', '', '', '']],
    [['0', '0', '', '', ''], ['.', '.', '', '', ''], ['exe', 'EXE', '≈', 'dexe', '', 'exe']]
  ];
  var KEY = {}; P.rows.forEach(function (r) { r.forEach(function (k) { KEY[k[0]] = k; }); }); P.keys = KEY;
  var SYMK = { '*': '*', '/': '/', '+': '+', '-': '-', neg: '⁻', '(': '(', ')': ')', ',': ',', sq: '²', x: 'x', sin: 'sin(', cos: 'cos(', tan: 'tan(', ans: 'Ans', sto: '→' };
  var TPLK = { frac: 'frac', mixed: 'mixed', sqrt: 'sqrt', nroot: 'nroot', pow: 'pow', logb: 'logb', epow: 'exp', ee: 'tenpow' };
  P.canType = function (k) { return /^[\d.]$/.test(k) || SYMK[k] !== undefined || TPLK[k] !== undefined || /^(asin|acos|atan|ln|log)\($|^[=π∠i\[\]{}A-Z]$/.test(k) || k === 'catalog' || k === 'vars'; };
  P.type = function (ed, k) {
    if (TPLK[k]) { ed.tpl(TPLK[k]); return true; }
    if (SYMK[k] !== undefined) { ed.put(SYMK[k]); return true; }
    switch (k) { case 'left': return ed.left() || true; case 'right': return ed.right() || true; case 'up': return ed.vert(-1); case 'down': return ed.vert(1); case 'del': ed.del(); return true; case 'ac': ed.clear(); return true; case 'catalog': this.catalog(ed); return true; case 'vars': this.varMenu(ed); return true; }
    if (this.canType(k)) { ed.put(k); return true; } return false;
  };
  P.catalog = function (ed) {
    var d = this, s = function (label, sym, o) { return { label: label, act: function () { ed.put(sym, o); } }; }, t = function (label, k) { return { label: label, act: function () { ed.tpl(k); } }; };
    this.push(new U.Menu(this, 'Catalog', [
      { label: 'Function Analysis', sub: [t('1st Derivative (d/dx)', 'der'), t('2nd Derivative (d²/dx²)', 'der2'), t('Integration (∫)', 'int'), t('Summation (Σ)', 'vsum'), s('Solve Equation (SolveN)', 'solveN(', { show: 'SolveN(' })] },
      { label: 'Probability', sub: [s('Factorial (x!)', '!'), s('Permutation (P)', 'P', { op: 1, show: ' P ' }), s('Combination (C)', 'C', { op: 1, show: ' C ' })] },
      { label: 'Numeric', sub: [t('Absolute Value', 'abs'), s('Integer Part', 'int(', { show: 'Int(' }), s('GCD', 'gcd(', { show: 'GCD(' }), s('LCM', 'lcm(', { show: 'LCM(' })] },
      { label: 'Vector', sub: [s('Dot Product', 'dotP(', { show: 'DotP(' }), s('Cross Product', 'crossP(', { show: 'CrossP(' }), s('Vector Norm', 'norm(', { show: 'Norm(' })] },
      { label: 'Matrix', sub: [s('Determinant', 'det(', { show: 'Det(' }), s('Matrix Transpose', 'trn(', { show: 'Trn(' }), s('Matrix Identity', 'ident(', { show: 'Identity(' }), s('Reduced Row Echelon Form', 'rref(', { show: 'Rref(' })] },
      { label: 'Complex Number', sub: [t('Absolute value', 'abs'), s('Argument', 'arg(', { show: 'Arg(' }), s('Complex Conjugate', 'conj(', { show: 'Conjg(' }), s('Real Part', 'real(', { show: 'ReP(' }), s('Imaginary Part', 'imag(', { show: 'ImP(' }), s('▸r∠θ', '▸polar', { show: '▸r∠θ' }), s('▸a+bi', '▸rect', { show: '▸a+bi' })] },
      { label: 'Statistics', sub: [s('Mean', 'mean(', { show: 'Mean(' }), s('Sum', 'sum(', { show: 'Sum(' }), s('Cumulative', 'cumul(', { show: 'Cuml(' })] },
      { label: 'Recursion', sub: [s('n', 'n'), s('uₙ', 'u', { show: 'uₙ' }), s('vₙ', 'v', { show: 'vₙ' })] }
    ]));
  };
  P.varMenu = function (ed) {
    var s = function (label, sym, o) { return { label: label, act: function () { ed.put(sym, o); } }; };
    this.push(new U.Menu(this, 'Variable', [
      { label: 'Function', sub: [1, 2, 3, 4, 5].map(function (i) { return s('y' + i, 'y' + i); }) },
      { label: 'Matrix', sub: 'ABCDEF'.split('').map(function (c) { return s('Mat ' + c, 'Mat' + c); }) },
      { label: 'List', sub: [1, 2, 3, 4, 5, 6].map(function (i) { return s('List ' + i, 'List' + i, { show: 'List ' + i }); }) }
    ]));
  };
  /* ---------- pressing ---------- */
  P.press = function (id) {
    this.note = ''; this.picked = null; var k = id, K = KEY[id];
    if (id === 'shift' || id === 'alpha') { this.mod = this.mod === id ? '' : id; return; }
    if (this.mod === 'shift') { this.mod = ''; if (!K || !K[3]) { this.note = 'Nothing is on SHIFT for that key'; return; } k = K[3]; } else if (this.mod === 'alpha') { this.mod = ''; if (!K || !K[4]) { this.note = 'No letter on that key'; return; } k = K[4]; }
    if (k === 'home') { this.stack = []; this.goHome(); return; }
    if (k === 'settings') { this.settings(); return; }
    if (k === 'tabr') k = 'next'; if (k === 'tabl') k = 'prev';
    var t = this.top();
    try { if (t.key(k)) return; if (this.stack.length) { if (k === 'next' || k === 'back') { this.pop(); if (k === 'back') return; } else return; } this.appKey(k); } catch (e) { this.error(e); }
  };
  P.settings = function () {
    var d = this; if (this.app === 'home') { this.note = 'Open an app first'; return; }
    this.push(new U.Menu(this, 'Settings', [
      { label: 'Angle', sub: function () { return ['Radian', 'Degree'].map(function (a) { return { label: a, mark: d.deg === (a === 'Degree'), act: function () { d.deg = a === 'Degree'; d.redraw(); } }; }); } },
      { label: 'Complex Mode', sub: function () { return ['Real', 'a+bi', 'r∠θ'].map(function (a) { return { label: a, mark: d.cplx === a, act: function () { d.cplx = a; } }; }); } }
    ]));
  };
  P.redraw = function () { if (this.app === 'graph' && this.tab === 1) this.drawGraph(); };
  /* ---------- HOME ---------- */
  var APPS = [['Calculate', 'calc', '±'], ['Statistics', 'stat', '▥'], ['Distribution', 'dist', '∩'], ['Graph&Table', 'graph', '⌇'], ['Recursion', 'rec', 'uₙ'], ['Equation', 'eqn', 'x='], ['Financial', 'fin', '%']];
  P.goHome = function () {
    var d = this; this.app = 'home'; this.tabs = []; this.tab = 0;
    this.main = { type: 'home', wide: 4, i: 0, labels: function () { return APPS.map(function (a) { return a[0]; }); }, focus: function () { return APPS[this.i][0]; },
      key: function (k) { var n = APPS.length, v = { left: -1, right: 1, up: -4, down: 4 }[k]; if (v) { var j = this.i + v; this.i = j < 0 ? (v === -1 ? n - 1 : this.i) : j >= n ? (v === 4 && this.i < 4 ? n - 1 : v === 1 ? 0 : this.i) : j; return true; } if (k === 'ok' || k === 'exe') { d.picked = this.focus(); d.open(APPS[this.i][1]); return true; } return true; },
      html: function () { var s = this; return '<div class="hm">' + APPS.map(function (a, i) { return '<div class="' + (i === s.i ? 'on' : '') + '"><i>' + a[2] + '</i>' + a[0].replace('&', '&amp;') + '</div>'; }).join('') + '</div>'; } };
  };
  P.open = function (a) { this.app = a; this.stack = []; this.tab = 0; this['open_' + a](); };
  P.appKey = function (k) { var f = this['key_' + this.app]; if (f) f.call(this, k); };
  /* ---------- Calculate ---------- */
  P.calcMain = function () {
    var d = this;
    return { type: 'calc', ed: d.line = d.line && d.app === 'calc' && d.keep ? d.line : new G.Edit(), nums: function () { var h = d.hist[d.hist.length - 1]; return h ? M.nums(h.v) : []; },
      key: function (k) {
        var ed = this.ed;
        if (k === 'exe' || k === 'dexe') { if (ed.empty()) return true; var v; try { v = d.evalEd(ed); } catch (e) { d.error(e); return true; }
          var pf = d.fmtNext || (d.cplx === 'r∠θ' ? 'polar' : ''), plain = k === 'exe' && typeof v === 'number' && !ed.t.some(function (q) { return q.s === '.' || q.s === 'π' || q.s === 'Ans' || /\($/.test(q.s || '') || /int|der|sum|exp|logb/.test(q.open || ''); });
          d.hist.push({ h: ed.html(), o: G.show(v, { sig: d.sig, frac: plain, fmt: pf, deg: d.deg }), v: pf === 'polar' && M.isC(v) ? { list: [M.cabs(v), M.carg(v) / (d.deg ? Math.PI / 180 : 1)] } : v }); d.ans = v; d.has = true; this.ed = new G.Edit(); return true; }
        if (k === 'tools') { d.push(new U.Menu(d, 'Tools', [{ label: 'm×n', act: function () { d.push(new U.Form(d, 'Matrix size', [{ id: 'r', label: 'Rows', type: 'num', val: 2 }, { id: 'c', label: 'Columns', type: 'num', val: 2 }, { label: 'Confirm', type: 'go' }], { pop: 1, go: function (f) { d.pop(); ed.tpl('mat', [f.get('r'), f.get('c')]); } })); } }, { label: 'Clear history', act: function () { d.hist = []; } }])); return true; }
        if (k === 'format') { var h = d.hist[d.hist.length - 1]; if (h) { h.dec = !h.dec; h.o = G.show(h.v, { sig: d.sig, frac: !h.dec && typeof h.v === 'number' }); } return true; }
        if (ed.empty() && d.has && /^[-+*/]$/.test(k)) ed.put('Ans');
        return d.type(ed, k) || k === 'up' || k === 'down';
      },
      html: function () { return '<div class="cl">' + d.hist.slice(-4).map(function (h) { return '<div class="ci">' + h.h + '</div><div class="co">' + h.o + '</div>'; }).join('') + '<div class="ci now">' + this.ed.html(true) + '</div></div>'; } };
  };
  P.open_calc = function () { this.tabs = ['Matrix', 'Calculation']; this.tab = 1; this.main = this.calcMain(); };
  P.key_calc = function (k) {
    var d = this;
    if (this.tab === 1 && k === 'prev') { this.tab = 0; this.matList(); }
    else if (this.tab === 0 && (k === 'next' || k === 'back')) { this.tab = 1; this.main = this.calcMain(); }
    else if (this.tab === 0 && k === 'tools') { var c = 'ABCDEF'[this.main.i]; this.push(new U.Menu(this, 'Tools', [{ label: 'Dimension', act: function () { d.push(new U.Form(d, 'Size of Mat ' + c, [{ id: 'r', label: 'Rows', type: 'num', val: 2 }, { id: 'c', label: 'Columns', type: 'num', val: 2 }, { label: 'Confirm', type: 'go' }], { pop: 1, go: function (f) { d.pop(); var R = f.get('r'), K = f.get('c'), m = []; if (!(R >= 1 && K >= 1 && R <= 20 && K <= 20)) { d.note = 'Use sizes from 1 to 20'; return; } while (m.length < R) m.push(new Array(K + 1).join('0').split('').map(Number)); d.vars['Mat' + c] = { mat: m }; d.push(d.matGrid(c)); } })); } }, { label: 'Delete', act: function () { delete d.vars['Mat' + c]; d.matList(); } }])); }
  };
  P.matGrid = function (c) { var d = this, m = d.vars['Mat' + c].mat, cols = m[0].map(function (_, j) { return { name: String(j + 1), data: m.map(function (r) { return r[j]; }) }; }), g = new U.Grid(d, { cols: cols, rows: m.length, across: true, width: 5, title: 'Mat ' + c, save: function () { m.forEach(function (r, i) { cols.forEach(function (q, j) { r[j] = q.data[i]; }); }); } }), key = g.key; g.key = function (k) { if ((k === 'back' || k === 'ok') && !g.ed) { d.pop(); d.matList(); return true; } return key.call(g, k); }; return g; };
  P.matList = function () { var d = this, it = 'ABCDEF'.split('').map(function (c) { var v = d.vars['Mat' + c]; return { label: 'Mat ' + c, act: function () { if (v) d.push(d.matGrid(c)); else d.note = 'Set its size first: TOOLS, then Dimension'; } }; }), i = this.main && this.main.type === 'menu' ? this.main.i : 0; this.main = new U.Menu(this, 'Matrix list', it); this.main.i = i; };
  /* ---------- Statistics ---------- */
  var MODELS = [['Linear Regression (ax+b)', 'linear'], ['Quadratic Regression', 'quadratic'], ['Cubic Regression', 'cubic'], ['Logarithm Regression', 'log'], ['Exp Regression (a·bˣ)', 'exp'], ['Power Regression', 'power'], ['Sinusoidal Regression', 'sin'], ['Logistic Regression', 'logistic']];
  P.MODELS = MODELS;
  P.open_stat = function () { this.tabs = ['List Editor', 'Setup', 'Results']; this.job = null; this.listEd(); };
  P.listEd = function () { var d = this; this.tab = 0; if (!this.lcols) this.lcols = [1, 2, 3, 4, 5, 6].map(function (i) { return { name: 'List ' + i, data: [] }; }); this.main = new U.Grid(this, { cols: this.lcols, names: true, save: function () { d.lcols.forEach(function (c, i) { if (c.data.length) d.vars['List' + (i + 1)] = { list: c.data }; else delete d.vars['List' + (i + 1)]; }); } }); };
  P.list = function (n) { var c = this.lcols && this.lcols[n - 1]; if (!c || !c.data.length) throw M.err('List ' + n + ' is empty'); return c.data; };
  var JOBS = ['Calculate Summary Statistics', 'Draw Statistics Graph', 'Hypothesis Test', 'Confidence Interval'];
  P.statType = function () { var d = this; this.push(new U.Menu(this, 'Select Type', JOBS.map(function (j) { return { label: j, act: function () { d.job = j; d.statForm(); } }; }))); };
  function num(id, label, val, show) { return { id: id, label: label, type: 'num', val: val, show: show }; }
  function pick(id, label, opts, show) { return { id: id, label: label, type: 'pick', opts: opts, val: opts[0], show: show }; }
  var TESTS = { 'Z Test': ['1-Sample Z Test'], 't Test': ['1-Sample t Test', '2-Sample t Test', 'Linear Regression t Test'], 'χ² Test': ['χ² Goodness-of-Fit Test', 'χ² Two-Way Test'] };
  P.statForm = function () {
    var d = this, j = this.job, f = [{ label: j, type: 'go', id: 'job' }], is = function (id) { var a = [].slice.call(arguments, 1); return function (F) { return a.indexOf(F.get(id)) >= 0; }; }, two = function () { var a = arguments; return function (F) { return [].every.call(a, function (q) { return q(F); }); }; };
    this.tab = 1;
    if (j === JOBS[0]) { var types = ['1-Variable', '2-Variable'].concat(MODELS.map(function (m) { return m[0]; })), one = is('type', '1-Variable'), nt = function (F) { return !one(F); }; f.push(pick('type', 'Calculate', types), num('x1', '1Var XList', 1, one), num('fq', '1Var Freq (0 = none)', 0, one), num('x', '2Var XList', 1, nt), num('y', '2Var YList', 2, nt)); }
    else if (j === JOBS[1]) { f.push(pick('type', 'Graph Type', ['Scatter Plot', 'Box & Whisker', 'Histogram']), num('x', 'XList', 1), num('y', 'YList', 2, is('type', 'Scatter Plot')), num('w', 'Bar width', 1, is('type', 'Histogram'))); }
    else {
      var T = j === JOBS[2], all = T ? [].concat(TESTS['Z Test'], TESTS['t Test'], TESTS['χ² Test']) : ['1-Sample Z Interval', '1-Sample t Interval'], alt = ['≠ μ0', '< μ0', '> μ0'], Z = is('type', all[0]), t1 = is('type', all[1]), S1 = is('type', all[0], all[1]), t2 = is('type', '2-Sample t Test'), V = is('data', 'Variable'), L = is('data', 'List');
      f.push({ id: 'type', label: T ? 'Test Type' : 'Interval Type', type: 'pick', opts: all, val: all[1], group: T });
      f.push(pick('data', 'Data', ['Variable', 'List'], is('type', all[0], all[1], '2-Sample t Test')));
      if (T) f.push(pick('alt', 'μ', alt, S1), num('mu0', 'μ0', 0, S1), pick('alt2', 'μ1', ['≠ μ2', '< μ2', '> μ2'], t2), pick('alt3', 'β & ρ', ['≠ 0', '< 0', '> 0'], is('type', 'Linear Regression t Test'))); else f.push(num('c', 'C-Level', 0.95));
      f.push(num('sigma', 'σ', 1, Z), num('l', 'List', 1, two(S1, L)), num('mean', 'x̄', 0, two(S1, V)), num('s', 'sx', 1, two(t1, V)), num('n', 'n', 1, two(S1, V)));
      if (T) f.push(num('l1', 'List(1)', 1, two(t2, L)), num('l2', 'List(2)', 2, two(t2, L)), num('m1', 'x̄1', 0, two(t2, V)), num('s1', 'sx1', 1, two(t2, V)), num('n1', 'n1', 1, two(t2, V)), num('m2', 'x̄2', 0, two(t2, V)), num('s2', 'sx2', 1, two(t2, V)), num('n2', 'n2', 1, two(t2, V)), pick('pool', 'Pooled', ['Off', 'On'], t2),
        num('lx', 'XList', 1, is('type', 'Linear Regression t Test')), num('ly', 'YList', 2, is('type', 'Linear Regression t Test')), num('ob', 'Observed', 1, is('type', 'χ² Goodness-of-Fit Test')), num('ex', 'Expected', 2, is('type', 'χ² Goodness-of-Fit Test')), num('df', 'df', 1, is('type', 'χ² Goodness-of-Fit Test')), pick('mo', 'Observed', ['Mat A', 'Mat B', 'Mat C'], is('type', 'χ² Two-Way Test')));
    }
    this.main = new U.Form(this, 'Setup', f, { go: function () { d.statType(); } });
    var fm = this.main, key = fm.key;
    fm.key = function (k) { var x = fm.cur(); if (k === 'ok' && x.group && !fm.ed) { d.push(new U.Menu(d, 'Test Type', Object.keys(TESTS).map(function (g) { return { label: g, sub: TESTS[g].map(function (t) { return { label: t, act: function () { x.val = t; fm.move(1); } }; }) }; }))); return true; } return key.call(fm, k); };
  };
  var ONE = function (o) { return [['x̄  mean', o.mean], ['Σx', o.sum], ['Σx²', o.sumsq], ['σx  population sd', o.sigma], ['sx  sample sd', o.s], ['n', o.n], ['minX', o.min], ['Q1', o.q1], ['Med', o.med], ['Q3', o.q3], ['maxX', o.max]].filter(function (r) { return !isNaN(r[1]); }); };
  P.regRows = function (kind, r) { var eq = { linear: 'y = ax + b', quadratic: 'y = ax² + bx + c', cubic: 'y = ax³ + bx² + cx + d', log: 'y = a + b·ln x', exp: 'y = a·bˣ', power: 'y = a·xᵇ', sin: 'y = a·sin(bx + c) + d', logistic: 'y = c / (1 + a·e⁻ᵇˣ)' }[kind]; return { title: eq, rows: ['a', 'b', 'c', 'd', 'r', 'r2'].filter(function (q) { return r[q] !== undefined; }).map(function (q) { return [q === 'r2' ? 'r²' : q, r[q]]; }) }; };
  P.statRun = function () {
    var d = this, F = this.main, g = function (q) { return F.get(q); }, rows, title, o = null, ty = g('type'), L = function (q) { return d.list(g(q)); }, ch = function (s) { return s && s[0]; };
    if (this.job === JOBS[0]) {
      if (ty === '1-Variable') { rows = ONE(M.oneVar(L('x1'), g('fq') ? L('fq') : null)); title = '1-Variable'; }
      else if (ty === '2-Variable') { var X = M.oneVar(L('x')), Y = M.oneVar(L('y')); title = ty; rows = [['x̄', X.mean], ['Σx', X.sum], ['Σx²', X.sumsq], ['σx', X.sigma], ['sx', X.s], ['n', X.n], ['ȳ', Y.mean], ['Σy', Y.sum], ['Σy²', Y.sumsq], ['σy', Y.sigma], ['sy', Y.s], ['Σxy', L('x').reduce(function (s, v, i) { return s + v * L('y')[i]; }, 0)]]; }
      else { var kd = MODELS.filter(function (m) { return m[0] === ty; })[0][1], r = M.reg(kd, L('x'), L('y')), q = d.regRows(kd, r); rows = q.rows; title = q.title; var xs = L('x'), ys = L('y'); o = { pic: function () { return d.scatter(xs, ys, r.f); } }; }
    } else if (this.job === JOBS[1]) { this.tab = 2; var x = L('x'); if (ty === 'Scatter Plot') { var y = L('y'); if (x.length !== y.length) throw M.err('Lists are different lengths'); this.main = this.still(function () { return d.scatter(x, y, null, 210); }); } else if (ty === 'Histogram') { var w = g('w'), lo = Math.floor(Math.min.apply(null, x) / w) * w, n = {}, tp = 0; x.forEach(function (v) { var b = Math.floor((v - lo) / w); n[b] = (n[b] || 0) + 1; tp = Math.max(tp, n[b]); }); var ks = Object.keys(n).map(Number), mx = Math.max.apply(null, ks); this.main = this.still(function () { return U.plot({ win: [lo - w, lo + (mx + 2) * w, -0.12 * tp, tp * 1.1], paths: ks.map(function (b) { var a = lo + b * w; return [[a, 0], [a, n[b]], [a + w, n[b]], [a + w, 0]]; }) }, 300, 210); }); } else { var s = M.oneVar(x); var pad = (s.max - s.min || 1) * 0.1; this.main = this.still(function () { return U.plot({ win: [s.min - pad, s.max + pad, -1, 1], box: s }, 300, 150) + '<div class="gr-v">min ' + M.fmt(s.min, 5) + ' · Q1 ' + M.fmt(s.q1, 5) + ' · Med ' + M.fmt(s.med, 5) + ' · Q3 ' + M.fmt(s.q3, 5) + ' · max ' + M.fmt(s.max, 5) + '</div>'; }); } return; }
    else {
      var li = g('data') === 'List', one = li && ty !== '2-Sample t Test' && /1-Sample/.test(ty) ? M.oneVar(L('l')) : null, p = { mu0: g('mu0'), alt: ch(g('alt')), sigma: g('sigma'), x: one ? one.mean : g('mean'), s: one ? one.s : g('s'), n: one ? one.n : g('n'), c: g('c') }, R;
      title = ty; var smp = [['x̄', p.x]].concat(/ t /.test(ty) ? [['sx', p.s]] : []).concat([['n', p.n]]);
      if (ty === '1-Sample Z Test') { R = M.T.z1(p); rows = [['z', R.z], ['p', R.p]].concat(smp); } else if (ty === '1-Sample t Test') { R = M.T.t1(p); rows = [['t', R.t], ['p', R.p]].concat(smp); }
      else if (/Interval/.test(ty)) { if (!(p.c > 0 && p.c < 1)) throw M.err('C-Level must be between 0 and 1'); R = / Z /.test(ty) ? M.T.zInt(p) : M.T.tInt(p); rows = [['Lower', R.lo], ['Upper', R.hi]].concat(smp); }
      else if (ty === '2-Sample t Test') { var A = li ? M.oneVar(L('l1')) : { mean: g('m1'), s: g('s1'), n: g('n1') }, B = li ? M.oneVar(L('l2')) : { mean: g('m2'), s: g('s2'), n: g('n2') }; R = M.T.t2({ x1: A.mean, s1: A.s, n1: A.n, x2: B.mean, s2: B.s, n2: B.n, alt: ch(g('alt2')), pooled: g('pool') === 'On' }); rows = [['t', R.t], ['p', R.p], ['df', R.df], ['x̄1', A.mean], ['x̄2', B.mean], ['sx1', A.s], ['sx2', B.s]]; }
      else if (ty === 'Linear Regression t Test') { R = M.T.lin(L('lx'), L('ly'), ch(g('alt3'))); rows = [['t', R.t], ['p', R.p], ['df', R.df], ['a', R.a], ['b', R.b], ['r', R.r], ['r²', R.r2]]; }
      else if (/Goodness/.test(ty)) { R = M.T.gof(L('ob'), L('ex'), g('df')); rows = [['χ²', R.chi2], ['p', R.p], ['df', R.df]]; }
      else { var m = d.vars[g('mo').replace(' ', '')]; if (!m) throw M.err(g('mo') + ' is empty'); R = M.T.chi2way(m.mat); d.vars.MatB = { mat: R.E }; rows = [['χ²', R.chi2], ['p', R.p], ['df', R.df]].concat([].concat.apply([], R.E.map(function (r, i) { return r.map(function (v, j) { return ['Expected ' + (i + 1) + ',' + (j + 1), v]; }); }))); }
    }
    this.tab = 2; this.main = new U.Res(this, title, rows, o || {});
  };
  P.still = function (h) { return { type: 'pic', key: function () { return false; }, html: h }; };
  P.scatter = function (x, y, f, H) { var a = Math.min.apply(null, x), b = Math.max.apply(null, x), c = Math.min.apply(null, y), e = Math.max.apply(null, y), p = (b - a || 1) * 0.12, q = (e - c || 1) * 0.15; return U.plot({ win: [a - p, b + p, c - q, e + q], pts: x.map(function (v, i) { return [v, y[i]]; }), fs: f ? [{ f: f }] : [] }, 300, H || 90); };
  P.key_stat = function (k) { if (this.tab === 0 && k === 'next') { this.tab = 1; if (!this.job) { this.main = this.still(function () { return ''; }); this.statType(); } else this.statForm(); } else if (this.tab === 1) { if (k === 'next') { if (this.main.type === 'form') this.statRun(); } else if (k === 'prev' || k === 'back') { this.job = null; this.listEd(); } } else if (this.tab === 2 && (k === 'prev' || k === 'back')) this.statForm(); };
  /* ---------- Distribution ---------- */
  var TAILS = ['P(X ≤ x)', 'P(Lower ≤ X ≤ Upper)', 'P(X ≥ x)', 'P(X = x)']; P.TAILS = TAILS;
  P.open_dist = function () { var d = this; this.tabs = ['Select', 'Setup', 'Results']; this.tab = 0; this.main = new U.Menu(this, 'Distribution', ['Binomial', 'Poisson', 'Normal', 'Student-t', 'χ²'].map(function (q) { return { label: q, act: function () { d.dk = q; d.distForm(); } }; })); };
  P.distForm = function () {
    var q = this.dk, disc = /Bin|Poi/.test(q), tl = disc ? TAILS : TAILS.slice(0, 3), mid = function (F) { return F.get('tail') === TAILS[1]; }, no = function (F) { return !mid(F); }, f = [pick('tail', 'Tail', tl), num('x', 'x', 0, no), num('lo', 'Lower', 0, mid), num('hi', 'Upper', 0, mid)]; this.tab = 1;
    f = f.concat(q === 'Binomial' ? [num('n', 'Numtrial', 1), num('p', 'p', 0.5)] : q === 'Poisson' ? [num('l', 'λ', 1)] : q === 'Normal' ? [num('m', 'μ', 0), num('s', 'σ', 1)] : [num('df', 'df', 1)]); this.main = new U.Form(this, q, f);
  };
  P.distRun = function () {
    var d = this, F = this.main, q = this.dk, disc = /Bin|Poi/.test(q), tl = F.get('tail'), g = {}; ['x', 'lo', 'hi', 'n', 'p', 'l', 'm', 's', 'df'].forEach(function (k) { g[k] = F.get(k); });
    var P1 = function (a, b) { return q === 'Binomial' ? D.binCdf(a, b, g.n, g.p) : q === 'Poisson' ? D.poiCdf(a, b, g.l) : q === 'Normal' ? D.normal(a, b, g.m, g.s) : q === 'χ²' ? D.chi(a, b, g.df) : D.t(a, b, g.df); };
    var iv = function (p) { return q === 'Binomial' ? D.invBin(p, g.n, g.p) : q === 'Poisson' ? D.invPoi(p, g.l) : q === 'Normal' ? D.invNormal(p, g.m, g.s) : q === 'χ²' ? D.invChi(p, g.df) : D.invT(p, g.df); };
    var range = function () { return tl === TAILS[0] ? [-Infinity, g.x] : tl === TAILS[1] ? [g.lo, g.hi] : tl === TAILS[2] ? [g.x, Infinity] : [g.x, g.x]; };
    var rows = function () { var r = range(), p = P1(r[0], r[1]); return tl === TAILS[1] ? [['Lower', g.lo, 'lo'], ['Upper', g.hi, 'hi'], ['p', p, 'p']] : [['x', g.x, 'x'], ['p', p, 'p']]; }, R0 = rows();
    this.tab = 2; this.main = new U.Res(this, q + '  ' + tl, R0, {
      pic: function () { var r = range(); return U.distPic({ kind: q, m: g.m, s: g.s, n: g.n, p: g.p, l: g.l, df: g.df, lo: r[0], hi: r[1] }); },
      edit: function (id, v, res) { if (id === 'p') { if (!(v > 0 && v < 1)) throw M.err('p must be between 0 and 1'); if (tl === TAILS[3]) throw M.err('Inverse needs a cumulative tail'); if (tl === TAILS[1]) { if (q !== 'Normal') throw M.err('Inverse needs a one-sided tail'); g.lo = iv((1 - v) / 2); g.hi = iv((1 + v) / 2); } else if (tl === TAILS[0]) g.x = iv(v); else if (disc) { g.x = iv(1 - v) + 1; } else g.x = iv(1 - v); } else g[id] = v; res.rows = rows(); if (id === 'p' && !disc) res.rows[res.rows.length - 1][1] = v; ['x', 'lo', 'hi'].forEach(function (k) { F.set(k, g[k]); }); } });
    this.back = F;
  };
  P.key_dist = function (k) { if (this.tab === 0) { if (k === 'next') this.main.key('ok'); } else if (this.tab === 1) { if (k === 'next') this.distRun(); else if (k === 'prev' || k === 'back') this.open_dist(); } else if (k === 'prev' || k === 'back') { this.tab = 1; this.main = this.back; } };
  /* ---------- Graph&Table ---------- */
  P.winForm = function (o) { var d = this, w = this.win, F = new U.Form(this, 'View Window', [num('a', 'xMin', w[0]), num('b', 'xMax', w[1]), num('c', 'yMin', w[2]), num('e', 'yMax', w[3]), { label: 'Confirm', type: 'go' }], { pop: 1, go: function (F) { var v = ['a', 'b', 'c', 'e'].map(function (q) { return F.get(q); }); if (!(v[0] < v[1] && v[2] < v[3])) { d.note = 'Max must be more than min'; return; } d.win = v; d.pop(); d.redraw(); } }); this.push(F); };
  P.domForm = function (end) { var d = this, F = new U.Form(this, 'Table Domain', [num('a', 'Start', this.dom[0]), num('b', 'End', this.dom[1])].concat(end ? [] : [num('s', 'Step', this.dom[2])]).concat([{ label: 'Confirm', type: 'go' }]), { pop: 1, go: function (F) { d.dom = [F.get('a'), F.get('b'), end ? 1 : F.get('s')]; if (!(d.dom[1] >= d.dom[0] && d.dom[2] > 0 && (d.dom[1] - d.dom[0]) / d.dom[2] < 999)) { d.note = 'Check Start, End and Step'; d.dom = [1, 5, 1]; return; } d.pop(); } }); this.push(F); };
  P.open_graph = function () { this.tabs = ['Function', 'Graph', 'Table']; this.fnForm(); };
  P.fnForm = function () { var d = this; this.tab = 0; var f = [{ label: 'Setup', type: 'go' }].concat([1, 2, 3, 4, 5].map(function (i) { return { id: 'y' + i, label: 'y' + i, type: 'expr', val: d.fs['y' + i], on: function (F) { var v = F.get('y' + i); if (v && !v.empty()) d.fs['y' + i] = v; else delete d.fs['y' + i]; } }; })); this.main = new U.Form(this, 'y =', f, { go: function () { d.push(new U.Menu(d, 'Setup', [{ label: 'View Window', act: function () { d.winForm(); } }, { label: 'Set Table Domain', act: function () { d.domForm(); } }])); } }); this.main.i = 1; var F = this.main, key = F.key; F.key = function (k) { if ((k === 'del' || k === 'ac') && !F.ed && F.cur().type === 'expr') { F.cur().val = null; delete d.fs[F.cur().id]; return true; } return key.call(F, k); }; };
  P.drawGraph = function () { var g = this.graphs(); if (!g.length) throw M.err('Type a function first'); this.tab = 1; this.main = new G.Graph(this, g); };
  P.graphTools = function () {
    var d = this, g = this.main, a = function (label, kind) { return { label: label, act: function () { g.start(kind); } }; };
    this.push(new U.Menu(this, 'Tools', [{ label: 'Trace', act: function () { g.start('trace'); } }, { label: 'View Window', act: function () { d.winForm(); } }, { label: 'Zoom', sub: [{ label: 'Zoom Auto', act: function () { g.autoY(); } }, { label: 'Zoom In', act: function () { g.zoom(0.5); } }, { label: 'Zoom Out', act: function () { g.zoom(2); } }] }, { label: 'Graph Solve', sub: [a('Root', 'root'), a('Maximum Value', 'max'), a('Minimum Value', 'min'), a('Intersection', 'isect'), { label: '∫dx', sub: [a('∫dx value', 'int')] }, a('y-Intercept', 'yint'), a('x-Cal', 'xcal'), a('y-Cal', 'ycal')] }, { label: 'Sketch', sub: [a('Tangent Line', 'tan')] }]));
  };
  P.table = function () { var d = this, g = this.graphs(), x = []; if (!g.length) throw M.err('Type a function first'); for (var v = this.dom[0], i = 0; v <= this.dom[1] + 1e-9; v = this.dom[0] + ++i * this.dom[2]) x.push(M.tidy(v)); this.tab = 2; this.main = new U.Grid(this, { ro: true, rows: x.length, rowName: function () { return ''; }, cols: [{ name: 'x', data: x }].concat(g.map(function (q) { return { name: q.name, data: x.map(q.f) }; })) }); };
  P.key_graph = function (k) { if (this.tab === 1 && k === 'tools') { this.graphTools(); return; } if (k === 'next') { if (this.tab === 0) this.drawGraph(); else if (this.tab === 1) this.table(); else this.fnForm(); } else if (k === 'prev' || k === 'back') { if (this.tab === 0) { if (k === 'prev') this.table(); } else if (this.tab === 1) this.fnForm(); else if (k === 'prev') this.drawGraph(); else this.fnForm(); } };
  /* ---------- Recursion ---------- */
  P.open_rec = function () { this.tabs = ['Sequence', 'Table']; this.rt = this.rt || { type: 'uₙ₊₁', first: 'u₀' }; this.recForm(); };
  P.recForm = function () {
    var d = this, R = this.rt, st = function (id) { return function (F) { R[id] = F.get(id); }; }, ex = function (id, l) { return { id: id, label: l, type: 'expr', val: R[id], on: st(id) }; }, nm = function (id, l) { return { id: id, label: l, type: 'num', val: R[id], on: st(id) }; }, z = R.first === 'u₁' ? '₁' : '₀', f = [{ label: 'Setup', type: 'go' }]; this.tab = 0;
    f = f.concat(R.type === 'uₙ' ? [ex('gu', 'uₙ')] : R.type === 'uₙ₊₁' ? [ex('fu', 'uₙ₊₁'), nm('u0', 'u' + z)] : [ex('fu', 'uₙ₊₁'), ex('fv', 'vₙ₊₁'), nm('u0', 'u' + z), nm('v0', 'v' + z)]);
    this.main = new U.Form(this, 'Sequence', f, { go: function () { d.push(new U.Menu(d, 'Setup', [{ label: 'Type', sub: ['uₙ', 'uₙ₊₁', 'uₙ₊₁, vₙ₊₁'].map(function (t) { return { label: t, act: function () { R.type = t; d.recForm(); } }; }) }, { label: 'First Term', sub: ['u₀', 'u₁'].map(function (t) { return { label: t, act: function () { R.first = t; d.recForm(); } }; }) }, { label: 'Set Table Domain', act: function () { d.domForm(true); } }])); } }); this.main.i = 1;
  };
  P.recTable = function () {
    var d = this, R = this.rt, a = this.dom[0], b = this.dom[1], n0 = R.first === 'u₁' ? 1 : 0, two = R.type.length > 5, N = [], u = [], v = [], ev = function (ed, n, x, y) { if (!ed) throw M.err('Type the formula first'); var e = d.env(); e = M.withVar(e, 'n', n); e.vars.u = x; e.vars.v = y; var r = M.ev(M.parse(ed.items(), e), e); if (typeof r !== 'number') throw M.err('Needs a number'); return r; };
    if (R.type === 'uₙ') for (var i = a; i <= b; i++) { N.push(i); u.push(ev(R.gu, i, 0, 0)); }
    else { if (a < n0) a = n0; var x = R.u0, y = R.v0 || 0; if (x === undefined) throw M.err('Type the first term'); for (i = n0; i <= b; i++) { if (i >= a) { N.push(i); u.push(x); v.push(y); } var nx = ev(R.fu, i, x, y); if (two) y = ev(R.fv, i, x, y); x = nx; } }
    this.tab = 1; this.data = [N, u, v]; this.main = new U.Grid(this, { ro: true, rows: N.length, rowName: function () { return ''; }, cols: [{ name: 'n', data: N }, { name: 'uₙ', data: u }].concat(two ? [{ name: 'vₙ', data: v }] : []) });
  };
  P.key_rec = function (k) {
    var d = this; if (this.tab === 0) { if (k === 'next') this.recTable(); return; }
    if (k === 'tools') { var q = this.data, two = this.rt.type.length > 5, mk = function (x, y) { return function () { d.main = d.still(function () { return d.scatter(x, y, null, 210); }); }; }; this.push(new U.Menu(this, 'Tools', [{ label: 'Graph Points', act: mk(q[0], q[1]) }].concat(two ? [{ label: 'Phase Graph', act: mk(q[1], q[2]) }] : []))); }
    else if (k === 'back' && this.main.type === 'pic') this.recTable(); else if (k === 'prev' || k === 'back') this.recForm();
  };
  /* ---------- Equation ---------- */
  P.open_eqn = function () { var d = this; this.tabs = ['Type', 'Editor', 'Result']; this.tab = 0; this.main = new U.Menu(this, 'Equation type', [{ label: 'Simultaneous', act: function () { d.main = new U.Menu(d, 'Unknowns', [2, 3, 4, 5, 6].map(function (n) { return { label: n + ' Unknowns', act: function () { d.eqGrid('sim', n); } }; })); } }, { label: 'Polynomial', act: function () { d.main = new U.Menu(d, 'Degree', [2, 3, 4, 5, 6].map(function (n) { return { label: 'Degree ' + n, act: function () { d.eqGrid('poly', n); } }; })); } }, { label: 'Solver', act: function () { d.solver(); } }]); };
  P.eqGrid = function (kind, n) { var z = [], i, cols = []; this.tab = 1; this.eq = { kind: kind, n: n }; for (i = 0; i <= n; i++) cols.push({ name: kind === 'sim' ? (i === n ? '=' : 'xyzuvw'[i]) : i === n ? 'const' : 'x' + (n - i > 1 ? '⁰¹²³⁴⁵⁶'[n - i] : ''), data: kind === 'sim' ? new Array(n + 1).join('0').split('').map(Number) : [0] }); this.main = new U.Grid(this, { cols: cols, rows: kind === 'sim' ? n : 1, across: true, width: 4, title: kind === 'sim' ? 'Coefficients' : 'Coefficients, highest power first' }); };
  P.eqRun = function () {
    var g = this.main, q = this.eq, c = g.cols.map(function (x) { return x.data; }), rows; this.eqBack = g;
    if (q.kind === 'sim') { var A = []; for (var i = 0; i < q.n; i++) A.push(c.map(function (x) { return x[i]; })); var sq = A.map(function (r) { return r.slice(0, q.n); }); if (Math.abs(M.det(sq)) < 1e-12) { var R = M.rref(A); throw M.err(R.some(function (r) { return r.slice(0, q.n).every(function (v) { return Math.abs(v) < 1e-9; }) && Math.abs(r[q.n]) > 1e-9; }) ? 'No Solution' : 'Infinitely Many Solutions'); } rows = M.rref(A).map(function (r, i) { return ['xyzuvw'[i], r[q.n]]; }); }
    else { var cplx = this.cplx !== 'Real', rt = M.polyRoots(c.map(function (x) { return x[0]; })).filter(function (v) { return cplx || typeof v === 'number'; }); if (!rt.length) throw M.err('No real roots. Set Complex Mode to a+bi'); rows = rt.map(function (v, i) { return ['x' + '₁₂₃₄₅₆'[i], v]; }); }
    this.tab = 2; this.main = new U.Res(this, 'Solution', rows);
  };
  P.solver = function () {
    var d = this, S = this.sv = this.sv || {}; this.tab = 1;
    var F = this.main = new U.Form(this, 'Solver', [{ id: 'eq', label: 'Eq', type: 'expr', val: S.eq, on: function (f) { S.eq = f.get('eq'); build(); } }], { go: function () { } });
    function build() { if (!S.eq || S.eq.empty()) return; var vs; try { vs = M.varsIn(M.parse(S.eq.items(), d.env())); } catch (e) { d.error(e); return; } if (!vs.length) { d.note = 'The equation needs a letter'; return; } F.f = [F.f[0], { id: 'for', label: 'Solve for', type: 'pick', opts: vs, val: vs[0] }].concat(vs.map(function (v) { return { id: 'v' + v, label: v, type: 'num', val: typeof d.vars[v] === 'number' ? d.vars[v] : 0, on: function (f) { d.vars[v] = f.get('v' + v); } }; })).concat([num('lo', 'Lower', -9e99), num('hi', 'Upper', 9e99)]); }
    if (S.eq) build(); this.eq = { kind: 'solver' };
  };
  P.solverRun = function () { var F = this.main, d = this, v = F.get('for'), ed = F.get('eq'); if (!v) throw M.err('Type the equation first'); F.f.forEach(function (x) { if (/^v/.test(x.id)) d.vars[x.id.slice(1)] = x.val; }); var env = this.env(), n = M.parse(ed.items(), env), lo = F.get('lo'), hi = F.get('hi'), x = M.solve(M.eqf(n, env, v), F.get('v' + v), lo < -1e90 ? undefined : lo, hi > 1e90 ? undefined : hi), e = M.withVar(env, v, x); this.vars[v] = x; this.tab = 2; this.main = new U.Res(this, 'Solution', [[v, x], ['Lft', n.k === 'cmp' ? M.ev(n.a, e) : M.ev(n, e)], ['Rgt', n.k === 'cmp' ? M.ev(n.b, e) : 0]]); };
  P.key_eqn = function (k) { if (this.tab === 0) { if (k === 'next') this.main.key('ok'); else if (k === 'back' || k === 'prev') this.open_eqn(); } else if (this.tab === 1) { if (k === 'next' || k === 'ok') { if (this.main.type === 'grid') this.eqRun(); else if (k === 'next') this.solverRun(); } else if (k === 'prev' || k === 'back') this.open_eqn(); } else if (k === 'prev' || k === 'back') { if (this.eq.kind === 'solver') this.solver(); else { this.tab = 1; this.main = this.eqBack; } } };
  /* ---------- Financial ---------- */
  var FT = [['Number of Payments (n)', 'N', 'n'], ['Interest Rate (I%)', 'I', 'I%'], ['Present Value (PV)', 'PV', 'PV'], ['Payment (PMT)', 'PMT', 'PMT'], ['Future Value (FV)', 'FV', 'FV']]; P.FT = FT;
  P.open_fin = function () { var d = this; this.tabs = ['Financial', 'Setup', 'Result']; this.tab = 0; this.main = new U.Menu(this, 'Financial', [{ label: 'Compound Interest', act: function () { d.finForm(); } }]); };
  P.finForm = function () { this.tab = 1; var tv = this.tv = this.tv || { N: 0, I: 0, PV: 0, PMT: 0, FV: 0, PY: 12, CY: 12, type: FT[4][0] }, st = function (id) { return function (F) { tv[id] = F.get(id); }; }, f = [{ id: 'type', label: 'Type', type: 'pick', opts: FT.map(function (q) { return q[0]; }), val: tv.type, on: st('type') }].concat(FT.map(function (q) { return { id: q[1], label: q[2], type: 'num', val: tv[q[1]], on: st(q[1]), show: function (F) { return F.get('type') !== q[0]; } }; })).concat([{ id: 'PY', label: 'P/Y', type: 'num', val: tv.PY, on: st('PY') }, { id: 'CY', label: 'C/Y', type: 'num', val: tv.CY, on: st('CY') }]); this.main = new U.Form(this, 'Compound Interest', f); };
  P.finRun = function () { var tv = this.tv, q = FT.filter(function (a) { return a[0] === tv.type; })[0], v = M.tvm(tv, q[1]); if (!isFinite(v)) throw M.err('Check the values'); tv[q[1]] = v; this.tab = 2; this.main = new U.Res(this, 'Compound Interest', [[q[2], v]]); };
  P.key_fin = function (k) { if (this.tab === 0) { if (k === 'next') this.main.key('ok'); } else if (this.tab === 1) { if (k === 'next') this.finRun(); else if (k === 'prev' || k === 'back') this.open_fin(); } else if (k === 'prev' || k === 'back') this.finForm(); };
  /* ---------- the screen ---------- */
  P.screen = function () { var d = this, bar = '<div class="sb"><span>' + (this.app === 'home' ? 'HOME' : APPS.filter(function (a) { return a[1] === d.app; })[0][0].replace('&', '&amp;')) + '</span><span>' + (this.mod ? '<b class="md ' + this.mod + '">' + this.mod.toUpperCase() + '</b> ' : '') + (this.deg ? 'Deg' : 'Rad') + (this.cplx !== 'Real' ? ' ' + this.cplx : '') + '</span></div>'; return bar + '<div class="wn">' + this.main.html() + this.stack.map(function (s) { return '<div class="pp">' + s.html() + '</div>'; }).join('') + '</div>' + (this.note ? '<div class="nt">' + G.esc(this.note) + '</div>' : '') + (this.tabs.length ? '<div class="tb">' + this.tabs.map(function (t, i) { return '<span class="' + (i === d.tab ? 'on' : '') + '">' + t + '</span>'; }).join('') + '</div>' : ''); };
  /* ---------- how to type each thing ---------- */
  function sel() { return [].map.call(arguments, function (l) { return { k: 'sel', label: l }; }); }
  function cat() { return ['catalog'].concat(sel.apply(null, arguments)); }
  P.TPL = { sum: 'vsum' };
  P.SYM = { x: ['x'], '²': ['sq'], pow: ['pow'], '~': ['shift', '-'], pi: ['shift', '7'], i: ['shift', '9'], 'cis': ['shift', '8'], '=': ['shift', '('], '->': ['shift', 'x'], 'sin(': ['sin'], 'cos(': ['cos'], 'tan(': ['tan'], 'asin(': ['shift', 'sin'], 'acos(': ['shift', 'cos'], 'atan(': ['shift', 'tan'], 'ln(': ['shift', 'epow'], 'log(': ['shift', 'sq'], frac: ['frac'], mixed: ['shift', 'frac'], sqrt: ['sqrt'], nroot: ['shift', 'sqrt'], exp: ['epow'], logb: ['shift', 'pow'], tenpow: ['ee'], Ans: ['ans'],
    der: cat('Function Analysis', '1st Derivative (d/dx)'), der2: cat('Function Analysis', '2nd Derivative (d²/dx²)'), int: cat('Function Analysis', 'Integration (∫)'), sum: cat('Function Analysis', 'Summation (Σ)'), 'solveN(': cat('Function Analysis', 'Solve Equation (SolveN)'), abs: cat('Numeric', 'Absolute Value'), '!': cat('Probability', 'Factorial (x!)'), nCr: cat('Probability', 'Combination (C)'), nPr: cat('Probability', 'Permutation (P)'),
    'det(': cat('Matrix', 'Determinant'), 'arg(': cat('Complex Number', 'Argument'), '>polar': cat('Complex Number', '▸r∠θ'), '>rect': cat('Complex Number', '▸a+bi'), 'dotP(': cat('Vector', 'Dot Product'), 'crossP(': cat('Vector', 'Cross Product'), 'norm(': cat('Vector', 'Vector Norm'), 'usub': cat('Recursion', 'uₙ'), 'vsub': cat('Recursion', 'vₙ'), 'nsub': cat('Recursion', 'n'), 'sumL(': cat('Statistics', 'Sum') };
  '0123456789.+-*/(),'.split('').forEach(function (c) { P.SYM[c] = [c]; });
  Object.keys(KEY).forEach(function (k) { if (KEY[k][4]) P.SYM[KEY[k][4]] = ['alpha', k]; });
  'ABCDEF'.split('').forEach(function (c) { P.SYM['Mat' + c] = ['vars'].concat(sel('Matrix', 'Mat ' + c)); }); [1, 2, 3, 4, 5, 6].forEach(function (i) { P.SYM['List' + i] = ['vars'].concat(sel('List', 'List ' + i)); if (i < 6) P.SYM['y' + i] = ['vars'].concat(sel('Function', 'y' + i)); });
  P.matTpl = function (r, c) { return ['tools'].concat(sel('m×n'), [{ k: 'to', label: 'Rows' }, String(r), 'exe', String(c), 'exe'], sel('Confirm')); };
  G.Falcon = Falcon;
})(typeof window !== 'undefined' ? window : globalThis);
