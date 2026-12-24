/* Key Trainer maths core: numbers, complex numbers, matrices, lists, a small expression language, and the
   statistics, finance and equation solvers behind both calculators. No DOM, so node can test it. Exposes GDC.M */
(function (root) {
  'use strict';
  var G = root.GDC = root.GDC || {}, M = G.M = {};
  function err(m) { var e = new Error(m); e.calc = true; return e; }
  M.err = err;
  /* ---------- values: number | {re,im} | {mat:[[..]]} | {list:[..]} ---------- */
  function isN(a) { return typeof a === 'number'; }
  function isC(a) { return a && a.re !== undefined; }
  function C(re, im) { return Math.abs(im) < 1e-13 * Math.max(1, Math.abs(re)) ? re : { re: Math.abs(re) < 1e-13 * Math.abs(im) ? 0 : re, im: im }; }
  function re(a) { return isC(a) ? a.re : a; }
  function im(a) { return isC(a) ? a.im : 0; }
  function real(a) { if (!isN(a)) throw err(isC(a) ? 'Non-real result' : 'Needs a number'); return a; }
  M.C = C; M.re = re; M.im = im;
  function lift(f) {   // apply a two-number rule to lists and matrices element by element
    return function g(a, b) {
      if (a && a.list && b && b.list) { if (a.list.length !== b.list.length) throw err('Lists are different lengths'); return { list: a.list.map(function (v, i) { return g(v, b.list[i]); }) }; }
      if (a && a.list) return { list: a.list.map(function (v) { return g(v, b); }) };
      if (b && b.list) return { list: b.list.map(function (v) { return g(a, v); }) };
      return f(a, b);
    };
  }
  function same(a, b) { if (a.length !== b.length || a[0].length !== b[0].length) throw err('Matrix sizes do not match'); }
  var add = lift(function (a, b) {
    if (a.mat || b.mat) { if (!a.mat || !b.mat) throw err('Matrix sizes do not match'); same(a.mat, b.mat); return { mat: a.mat.map(function (r, i) { return r.map(function (v, j) { return add(v, b.mat[i][j]); }); }) }; }
    return isN(a) && isN(b) ? a + b : C(re(a) + re(b), im(a) + im(b));
  });
  var mul = lift(function (a, b) {
    if (a.mat && b.mat) {
      if (a.mat[0].length !== b.mat.length) throw err('Matrix sizes do not match');
      return { mat: a.mat.map(function (r) { return b.mat[0].map(function (_, j) { return r.reduce(function (s, v, k) { return add(s, mul(v, b.mat[k][j])); }, 0); }); }) };
    }
    if (a.mat) return { mat: a.mat.map(function (r) { return r.map(function (v) { return mul(v, b); }); }) };
    if (b.mat) return mul(b, a);
    return isN(a) && isN(b) ? a * b : C(re(a) * re(b) - im(a) * im(b), re(a) * im(b) + im(a) * re(b));
  });
  function neg(a) { return mul(-1, a); }
  function sub(a, b) { return add(a, neg(b)); }
  var div = lift(function (a, b) {
    if (b.mat) throw err('Use the inverse matrix, not division');
    if (a.mat) return mul(a, div(1, b));
    if (isN(a) && isN(b)) { if (b === 0) throw err('Divide by zero'); return a / b; }
    var d = re(b) * re(b) + im(b) * im(b); if (!d) throw err('Divide by zero');
    return C((re(a) * re(b) + im(a) * im(b)) / d, (im(a) * re(b) - re(a) * im(b)) / d);
  });
  function cexp(z) { var r = Math.exp(re(z)); return isN(z) ? r : C(r * Math.cos(z.im), r * Math.sin(z.im)); }
  function cln(z, env) { if (isN(z) && z > 0) return Math.log(z); var m = cabs(z); if (!m) throw err('Log of zero'); if (env && !env.cplx && isN(z)) throw err('Non-real result'); return C(Math.log(m), carg(z)); }
  function cabs(z) { return isN(z) ? Math.abs(z) : Math.hypot(z.re, z.im); }
  function carg(z) { return Math.atan2(im(z), re(z)); }
  M.cabs = cabs; M.carg = carg;
  var pow = function (a, b, env) {
    if (a.list || b.list) return lift(function (x, y) { return pow(x, y, env); })(a, b);
    if (a.mat) {
      if (!isN(b) || b !== Math.round(b)) throw err('Matrix powers must be whole numbers');
      if (b < 0) return pow({ mat: M.inv(a.mat) }, -b, env);
      var R = { mat: M.identity(a.mat.length) }, B = a, n = b;
      while (n) { if (n % 2) R = mul(R, B); B = mul(B, B); n = Math.floor(n / 2); }
      return R;
    }
    if (isN(a) && isN(b)) {
      if (a >= 0 || b === Math.round(b)) { if (a === 0 && b < 0) throw err('Divide by zero'); return Math.pow(a, b); }
      var q = 1 / b; if (Math.abs(q - Math.round(q)) < 1e-12 && Math.round(q) % 2) return -Math.pow(-a, b);
      if (!env || !env.cplx) throw err('Non-real result');
    }
    if (isN(b) && b === Math.round(b) && Math.abs(b) < 200) { var r = 1, k = Math.abs(b); while (k--) r = mul(r, a); return b < 0 ? div(1, r) : r; }
    if (cabs(a) === 0) return 0;
    return cexp(mul(b, C(Math.log(cabs(a)), carg(a))));
  };
  M.add = add; M.sub = sub; M.mul = mul; M.div = div; M.pow = pow;

  /* ---------- matrices ---------- */
  M.identity = function (n) { var r = []; for (var i = 0; i < n; i++) { r.push([]); for (var j = 0; j < n; j++) r[i].push(i === j ? 1 : 0); } return r; };
  M.rref = function (A) {
    var a = A.map(function (r) { return r.map(real); }), R = a.length, K = a[0].length, p = 0;
    for (var j = 0; j < K && p < R; j++) {
      var b = p; for (var i = p; i < R; i++) if (Math.abs(a[i][j]) > Math.abs(a[b][j])) b = i;
      if (Math.abs(a[b][j]) < 1e-11) { for (i = p; i < R; i++) a[i][j] = 0; continue; }
      var t = a[p]; a[p] = a[b]; a[b] = t;
      var d = a[p][j]; a[p] = a[p].map(function (v) { return v / d; });
      for (i = 0; i < R; i++) if (i !== p) { var f = a[i][j]; a[i] = a[i].map(function (v, k) { return v - f * a[p][k]; }); }
      p++;
    }
    return a.map(function (r) { return r.map(function (v) { return Math.abs(v) < 1e-12 ? 0 : v; }); });
  };
  M.det = function (A) {
    if (A.length !== A[0].length) throw err('Needs a square matrix');
    var a = A.map(function (r) { return r.slice(); }), n = a.length, d = 1;
    for (var j = 0; j < n; j++) {
      var b = j; for (var i = j; i < n; i++) if (cabs(a[i][j]) > cabs(a[b][j])) b = i;
      if (cabs(a[b][j]) < 1e-13) return 0;
      if (b !== j) { var t = a[j]; a[j] = a[b]; a[b] = t; d = neg(d); }
      d = mul(d, a[j][j]);
      for (i = j + 1; i < n; i++) { var f = div(a[i][j], a[j][j]); for (var k = j; k < n; k++) a[i][k] = sub(a[i][k], mul(f, a[j][k])); }
    }
    return isN(d) && Math.abs(d - Math.round(d)) < 1e-11 ? Math.round(d) : d;
  };
  M.inv = function (A) {
    var n = A.length; if (n !== A[0].length) throw err('Needs a square matrix');
    if (Math.abs(M.det(A)) < 1e-12) throw err('No inverse: determinant is 0');
    var I = M.identity(n); return M.rref(A.map(function (r, i) { return r.concat(I[i]); })).map(function (r) { return r.slice(n); });
  };
  M.polyRoots = function (c) {   // highest power first; Durand-Kerner, then tidy
    c = c.slice(); while (c.length && c[0] === 0) c.shift(); var n = c.length - 1; if (n < 1) throw err('Not a polynomial');
    var a = c.map(function (v) { return v / c[0]; });
    if (n === 1) return [-a[1]];
    if (n === 2) { var d = a[1] * a[1] - 4 * a[2]; if (d >= 0) { var s = Math.sqrt(d); return d === 0 ? [-a[1] / 2] : [(-a[1] + s) / 2, (-a[1] - s) / 2]; } var q = Math.sqrt(-d) / 2; return [{ re: -a[1] / 2, im: q }, { re: -a[1] / 2, im: -q }]; }
    var z = [], i, it, R = 1 + Math.max.apply(null, a.slice(1).map(Math.abs));
    for (i = 0; i < n; i++) z.push({ re: R * 0.7 * Math.cos(2 * Math.PI * i / n + 0.4), im: R * 0.7 * Math.sin(2 * Math.PI * i / n + 0.4) });
    for (it = 0; it < 500; it++) { var mx = 0; for (i = 0; i < n; i++) { var p = a.reduce(function (s, v) { return add(mul(s, z[i]), v); }, 0), w = 1; for (var j = 0; j < n; j++) if (j !== i) w = mul(w, sub(z[i], z[j])); if (cabs(w) < 1e-30) continue; var e = div(p, w); z[i] = sub(z[i], e); mx = Math.max(mx, cabs(e)); } if (mx < 1e-14) break; }
    z = z.map(function (v) { var x = re(v), y = im(v); if (Math.abs(y) < 1e-6 * Math.max(1, Math.abs(x))) { y = 0; for (var k = 0; k < 3; k++) { var f = 0, g = 0; a.forEach(function (q) { g = g * x + f; f = f * x + q; }); if (Math.abs(g) > 1e-9) x -= f / g; } } if (Math.abs(x - Math.round(x)) < 1e-9) x = Math.round(x); return y ? { re: x, im: y } : x; });
    z.sort(function (p, q) { return re(q) - re(p) || im(q) - im(p); });
    return z.filter(function (v, i) { return !i || cabs(sub(v, z[i - 1])) > 1e-6; });
  };
  M.eigVals = function (A) {
    var n = A.length, c = [1], B = M.identity(n), k;   // Faddeev-LeVerrier
    for (k = 1; k <= n; k++) { var AB = mul({ mat: A }, { mat: B }).mat, t = 0; for (var i = 0; i < n; i++) t += AB[i][i]; c.push(-t / k); B = AB.map(function (r, i) { return r.map(function (v, j) { return v + (i === j ? -t / k : 0); }); }); }
    return M.polyRoots(c);
  };
  M.eigVecs = function (A) {   // unit eigenvectors in columns
    var n = A.length, vs = M.eigVals(A).map(function (L) {
      if (!isN(L)) throw err('Complex eigenvectors are not shown here');
      var R = M.rref(A.map(function (r, i) { return r.map(function (v, j) { var x = v - (i === j ? L : 0); return Math.abs(x) < 1e-9 ? 0 : x; }); })), v = [], piv = {}, fr = -1, j;
      R.forEach(function (r) { for (j = 0; j < n; j++) if (Math.abs(r[j]) > 1e-7) { piv[j] = r; return; } });
      for (j = n - 1; j >= 0; j--) if (!piv[j]) { fr = j; break; }
      for (j = 0; j < n; j++) v.push(j === fr ? 1 : piv[j] ? -piv[j][fr] : 0);
      var m = Math.hypot.apply(null, v); return v.map(function (x) { return x / m; });
    });
    return M.identity(n).map(function (_, i) { return vs.map(function (v) { return v[i]; }); });
  };

  /* ---------- calculus and solving ---------- */
  M.deriv = function (f, x) { var h = 1e-3 * Math.max(1, Math.abs(x)), T = [], i, j; for (i = 0; i < 5; i++) { T.push([(f(x + h) - f(x - h)) / (2 * h)]); for (j = 1; j <= i; j++) T[i].push(T[i][j - 1] + (T[i][j - 1] - T[i - 1][j - 1]) / (Math.pow(4, j) - 1)); h /= 2; } var v = T[4][3]; return Math.abs(v - Math.round(v)) < 1e-9 ? Math.round(v) : v; };
  M.deriv2 = function (f, x) { var h = 1e-2 * Math.max(1, Math.abs(x)), T = [], i, j; for (i = 0; i < 4; i++) { T.push([(f(x + h) - 2 * f(x) + f(x - h)) / (h * h)]); for (j = 1; j <= i; j++) T[i].push(T[i][j - 1] + (T[i][j - 1] - T[i - 1][j - 1]) / (Math.pow(4, j) - 1)); h /= 2; } var v = T[3][3]; return Math.abs(v - Math.round(v)) < 1e-6 ? Math.round(v) : v; };
  var GX = [0.1488743389816312, 0.4333953941292472, 0.6794095682990244, 0.8650633666889845, 0.9739065285171717], GW = [0.2955242247147529, 0.2692667193099963, 0.2190863625159820, 0.1494513491505806, 0.0666713443086881];
  M.integ = function (f, a, b) {
    var g = function (a, b) { var m = (a + b) / 2, h = (b - a) / 2, s = 0; for (var i = 0; i < 5; i++) s += GW[i] * (f(m + h * GX[i]) + f(m - h * GX[i])); return s * h; };
    var rec = function (a, b, w, d) { var m = (a + b) / 2, l = g(a, m), r = g(m, b); return d <= 0 || Math.abs(l + r - w) < 1e-12 * Math.max(1, Math.abs(w)) ? l + r : rec(a, m, l, d - 1) + rec(m, b, r, d - 1); };
    var s = 0, n = 8; for (var i = 0; i < n; i++) { var p = a + (b - a) * i / n, q = a + (b - a) * (i + 1) / n; s += rec(p, q, g(p, q), 14); }
    if (!isFinite(s)) throw err('Cannot find this integral'); return Math.abs(s - Math.round(s)) < 1e-10 ? Math.round(s) : s;
  };
  function safe(f) { return function (x) { try { var v = f(x); return isN(v) ? v : NaN; } catch (e) { return NaN; } }; }
  M.safe = safe;
  M.bisect = function (f, a, b) { var fa = f(a), fb = f(b); if (fa === 0) return a; if (fb === 0) return b; for (var i = 0; i < 200; i++) { var m = (a + b) / 2, fm = f(m); if (fm === 0 || m === a || m === b) return m; if (fa < 0 !== fm < 0) { b = m; fb = fm; } else { a = m; fa = fm; } } return (a + b) / 2; };
  M.roots = function (f0, a, b, n) {   // all roots seen in [a, b], left to right
    var f = safe(f0), r = [], px = a, py = f(a), i; n = n || 600;
    var put = function (x) { x = tidy(x); if (Math.abs(f(x)) > 1e-5 * Math.max(1, Math.abs(f(x + (b - a) / n)))) return; if (!r.length || Math.abs(r[r.length - 1] - x) > (b - a) * 1e-6) r.push(x); };
    if (py === 0) put(a);
    var pp = NaN;
    for (i = 1; i <= n; i++) { var x = a + (b - a) * i / n, y = f(x); if (y === 0) put(x); else if (isFinite(y) && isFinite(py) && py !== 0 && (py < 0) !== (y < 0)) put(M.bisect(f, px, x)); else if (isFinite(pp) && Math.abs(py) < Math.abs(pp) && Math.abs(py) < Math.abs(y) && (py < 0) === (y < 0)) { var t = M.extreme(f, px - (b - a) / n, x, py > 0 ? 'min' : 'max'); if (Math.abs(t.y) < 1e-10) put(t.x); } pp = py; px = x; py = y; }
    return r;
  };
  function tidy(x) { var k = Math.round(x * 1e4) / 1e4; return Math.abs(x - k) < 1e-9 ? k : x; }
  M.tidy = tidy;
  M.extreme = function (f, a, b, kind) { var s = kind === 'max' ? -1 : 1, g = (Math.sqrt(5) - 1) / 2, c = b - g * (b - a), d = a + g * (b - a); for (var i = 0; i < 120; i++) { if (s * f(c) < s * f(d)) b = d; else a = c; c = b - g * (b - a); d = a + g * (b - a); } var x = (a + b) / 2, h = 1e-4 * Math.max(1, Math.abs(x)); /* polish on the slope */ var df = function (x) { return (f(x + h) - f(x - h)); }; if (df(x - 1e-3) * df(x + 1e-3) < 0) x = M.bisect(df, x - 1e-3, x + 1e-3); if (Math.abs(x - Math.round(x * 1e3) / 1e3) < 2e-8) x = Math.round(x * 1e3) / 1e3; return { x: x, y: tidy(f(x)) }; };
  M.extrema = function (f0, a, b, kind) { var f = safe(f0), out = [], n = 400, s = kind === 'max' ? 1 : -1, y = []; for (var i = 0; i <= n; i++) y.push(s * f(a + (b - a) * i / n)); for (i = 1; i < n; i++) if (y[i] >= y[i - 1] && y[i] > y[i + 1]) out.push(M.extreme(f, a + (b - a) * (i - 1) / n, a + (b - a) * (i + 1) / n, kind)); return out; };
  M.solve = function (f0, guess, lo, hi) {   // the root nearest the guess
    lo = lo === undefined ? -Infinity : lo; hi = hi === undefined ? Infinity : hi; guess = guess || 0;
    for (var w = 1; w <= 1e7; w *= 10) { var a = Math.max(lo, guess - w), b = Math.min(hi, guess + w), r = M.roots(f0, a, b, 800); if (r.length) return r.sort(function (p, q) { return Math.abs(p - guess) - Math.abs(q - guess); })[0]; if (a === lo && b === hi) break; }
    throw err('No solution found');
  };

  /* ---------- distributions ---------- */
  function gammaln(x) { var c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - gammaln(1 - x); if (x > 12) { var z = 1 / (x * x); return (x - 0.5) * Math.log(x) - x + 0.5 * Math.log(2 * Math.PI) + (1 / 12 - z * (1 / 360 - z * (1 / 1260 - z / 1680))) / x; } var s = 0; while (x <= 12) { s -= Math.log(x); x++; } return s + gammaln(x); }
  function gammaP(a, x) { if (x <= 0) return 0; if (x === Infinity) return 1; var i, s, t; if (x < a + 1) { s = t = 1 / a; for (i = 1; i < 5000; i++) { t *= x / (a + i); s += t; if (t < s * 1e-16) break; } return s * Math.exp(-x + a * Math.log(x) - gammaln(a)); } var b = x + 1 - a, c = 1e300, d = 1 / b, h = d; for (i = 1; i < 5000; i++) { var an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300; c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; var e = d * c; h *= e; if (Math.abs(e - 1) < 1e-16) break; } return 1 - Math.exp(-x + a * Math.log(x) - gammaln(a)) * h; }
  function betaI(x, a, b) { if (x <= 0) return 0; if (x >= 1) return 1; var bt = Math.exp(gammaln(a + b) - gammaln(a) - gammaln(b) + a * Math.log(x) + b * Math.log(1 - x)); var cf = function (x, a, b) { var c = 1, d = 1 - (a + b) * x / (a + 1), h, m; if (Math.abs(d) < 1e-300) d = 1e-300; d = 1 / d; h = d; for (m = 1; m < 3000; m++) { var aa = m * (b - m) * x / ((a + 2 * m - 1) * (a + 2 * m)); d = 1 + aa * d; c = 1 + aa / c; d = 1 / (d || 1e-300); h *= d * c; aa = -(a + m) * (a + b + m) * x / ((a + 2 * m) * (a + 2 * m + 1)); d = 1 + aa * d; c = 1 + aa / c; d = 1 / (d || 1e-300); var e = d * c; h *= e; if (Math.abs(e - 1) < 1e-16) break; } return h; }; return x < (a + 1) / (a + b + 2) ? bt * cf(x, a, b) / a : 1 - bt * cf(1 - x, b, a) / b; }
  function phi(z) { if (z === Infinity) return 1; if (z === -Infinity) return 0; var p = gammaP(0.5, z * z / 2) / 2; if (Math.abs(z) > 5) { var t = 1, s = 1, i; for (i = 1; i < 12; i++) { t *= -(2 * i - 1) / (z * z); s += t; } var q = Math.exp(-z * z / 2) / (Math.abs(z) * Math.sqrt(2 * Math.PI)) * s; return z > 0 ? 1 - q : q; } return z > 0 ? 0.5 + p : 0.5 - p; }
  function tcdf(t, v) { if (t === Infinity) return 1; if (t === -Infinity) return 0; var p = betaI(v / (v + t * t), v / 2, 0.5) / 2; return t > 0 ? 1 - p : p; }
  function inf(x) { return x >= 9e98 ? Infinity : x <= -9e98 ? -Infinity : x; }
  function invert(F, p, lo, hi) { return M.bisect(function (x) { return F(x) - p; }, lo, hi); }
  function chkP(p) { if (!(p >= 0 && p <= 1)) throw err('A probability must be from 0 to 1'); }
  var D = M.D = {
    normal: function (lo, hi, m, s) { if (!(s > 0)) throw err('σ must be more than 0'); var a = (inf(lo) - m) / s, b = (inf(hi) - m) / s; return a > 0 ? phi(-a) - phi(-b) : phi(b) - phi(a); },
    normalPdf: function (x, m, s) { return Math.exp(-Math.pow((x - m) / s, 2) / 2) / (s * Math.sqrt(2 * Math.PI)); },
    invNormal: function (p, m, s) { chkP(p); if (!(s > 0)) throw err('σ must be more than 0'); if (p === 0 || p === 1) throw err('Area must be between 0 and 1'); return m + s * invert(phi, p, -40, 40); },
    t: function (lo, hi, v) { return tcdf(inf(hi), v) - tcdf(inf(lo), v); }, invT: function (p, v) { chkP(p); return invert(function (x) { return tcdf(x, v); }, p, -1e4, 1e4); },
    chi: function (lo, hi, v) { return gammaP(v / 2, inf(hi) / 2) - gammaP(v / 2, Math.max(0, inf(lo)) / 2); }, invChi: function (p, v) { chkP(p); return invert(function (x) { return gammaP(v / 2, x / 2); }, p, 0, 1e4); },
    binPdf: function (x, n, p) { chkP(p); if (n < 0 || n !== Math.round(n)) throw err('n must be a whole number'); if (x < 0 || x > n || x !== Math.round(x)) return 0; if (p === 0 || p === 1) return x === n * p ? 1 : 0; return Math.exp(gammaln(n + 1) - gammaln(x + 1) - gammaln(n - x + 1) + x * Math.log(p) + (n - x) * Math.log(1 - p)); },
    binCdf: function (lo, hi, n, p) { var s = 0; for (var x = Math.max(0, Math.ceil(lo)); x <= Math.min(n, Math.floor(hi)); x++) s += D.binPdf(x, n, p); return Math.min(1, s); },
    poiPdf: function (x, l) { if (!(l > 0)) throw err('λ must be more than 0'); return x < 0 || x !== Math.round(x) ? 0 : Math.exp(x * Math.log(l) - l - gammaln(x + 1)); },
    poiCdf: function (lo, hi, l) { lo = Math.max(0, Math.ceil(lo)); if (inf(hi) === Infinity) return lo ? 1 - D.poiCdf(0, lo - 1, l) : 1; var s = 0; for (var x = lo; x <= Math.floor(hi); x++) s += D.poiPdf(x, l); return Math.min(1, s); },
    invBin: function (q, n, p) { chkP(q); var s = 0; for (var x = 0; x < n; x++) { s += D.binPdf(x, n, p); if (s >= q - 1e-13) return x; } return n; },
    invPoi: function (q, l) { chkP(q); var s = 0; for (var x = 0; x < 1e5; x++) { s += D.poiPdf(x, l); if (s >= q - 1e-13) return x; } return x; }
  };
  M.gammaln = gammaln;
  M.nPr = function (n, r) { var p = 1; for (var i = 0; i < r; i++) p *= n - i; return p; };
  M.nCr = function (n, r) { if (r < 0 || r > n) return 0; r = Math.min(r, n - r); var c = 1; for (var i = 1; i <= r; i++) c = c * (n - r + i) / i; return Math.round(c); };
  M.fact = function (n) { if (n < 0 || n !== Math.round(n)) throw err('Needs a whole number'); var p = 1; for (var i = 2; i <= n; i++) p *= i; return p; };

  /* ---------- statistics ---------- */
  M.oneVar = function (xs, fs) {
    if (!xs.length) throw err('The list is empty');
    fs = fs || xs.map(function () { return 1; }); if (fs.length !== xs.length) throw err('Lists are different lengths');
    var n = 0, sx = 0, sxx = 0, p = xs.map(function (x, i) { n += fs[i]; sx += x * fs[i]; sxx += x * x * fs[i]; return [x, fs[i]]; }).filter(function (a) { return a[1] > 0; }).sort(function (a, b) { return a[0] - b[0]; });
    if (!(n > 0)) throw err('The total frequency is 0');
    var m = sx / n, ss = 0; p.forEach(function (a) { ss += a[1] * (a[0] - m) * (a[0] - m); });
    var whole = p.every(function (a) { return a[1] === Math.round(a[1]); });
    var at = function (k) { var c = 0; for (var i = 0; i < p.length; i++) { c += p[i][1]; if (c > k + 1e-12) return p[i][0]; } return p[p.length - 1][0]; };
    var med = function (from, cnt) { return cnt % 2 ? at(from + (cnt - 1) / 2) : (at(from + cnt / 2 - 1) + at(from + cnt / 2)) / 2; }, h = Math.floor(n / 2);
    return { mean: m, sum: sx, sumsq: sxx, sigma: Math.sqrt(ss / n), s: whole && n > 1 ? Math.sqrt(ss / (n - 1)) : NaN, n: n, min: p[0][0], max: p[p.length - 1][0], med: whole ? med(0, n) : NaN, q1: whole && n > 1 ? med(0, h) : NaN, q3: whole && n > 1 ? med(n - h, h) : NaN };
  };
  function lsq(X, y) { var XT = X[0].map(function (_, j) { return X.map(function (r) { return r[j]; }); }), A = XT.map(function (r) { return XT.map(function (q) { return r.reduce(function (s, v, i) { return s + v * q[i]; }, 0); }); }), b = XT.map(function (r) { return r.reduce(function (s, v, i) { return s + v * y[i]; }, 0); }); return M.rref(A.map(function (r, i) { return r.concat(b[i]); })).map(function (r) { return r[r.length - 1]; }); }
  function sse(f, x, y) { return x.reduce(function (s, v, i) { return s + Math.pow(y[i] - f(v), 2); }, 0); }
  M.reg = function (kind, x, y) {
    if (x.length !== y.length) throw err('Lists are different lengths'); if (x.length < 2) throw err('Not enough data');
    var P = function (d) { return lsq(x.map(function (v) { var r = []; for (var k = d; k >= 0; k--) r.push(Math.pow(v, k)); return r; }), y); };
    var my = M.oneVar(y).mean, sst = y.reduce(function (s, v) { return s + (v - my) * (v - my); }, 0), out, f, c, r;
    var corr = function (u, v) { var a = M.oneVar(u), b = M.oneVar(v), s = 0; u.forEach(function (q, i) { s += (q - a.mean) * (v[i] - b.mean); }); return s / (u.length * a.sigma * b.sigma); };
    var ln = function (v) { return v.map(function (q) { if (!(q > 0)) throw err('This model needs positive values'); return Math.log(q); }); };
    if (kind === 'linear') { c = P(1); f = function (t) { return c[0] * t + c[1]; }; r = corr(x, y); out = { a: c[0], b: c[1], r: r, r2: r * r }; }
    else if (kind === 'quadratic' || kind === 'cubic') { c = P(kind === 'cubic' ? 3 : 2); f = function (t) { return c.reduce(function (s, v) { return s * t + v; }, 0); }; out = { a: c[0], b: c[1], c: c[2] }; if (kind === 'cubic') out.d = c[3]; out.r2 = 1 - sse(f, x, y) / sst; }
    else if (kind === 'exp') { var ly = ln(y), L = M.reg('linear', x, ly); out = { a: Math.exp(L.b), b: Math.exp(L.a), r: L.r, r2: L.r2 }; f = function (t) { return out.a * Math.pow(out.b, t); }; }
    else if (kind === 'power') { L = M.reg('linear', ln(x), ln(y)); out = { a: Math.exp(L.b), b: L.a, r: L.r, r2: L.r2 }; f = function (t) { return out.a * Math.pow(t, out.b); }; }
    else if (kind === 'log') { L = M.reg('linear', ln(x), y); out = { a: L.b, b: L.a, r: L.r, r2: L.r2 }; f = function (t) { return out.a + out.b * Math.log(t); }; }
    else if (kind === 'sin') {
      var span = Math.max.apply(null, x) - Math.min.apply(null, x), gap = span / (x.length - 1), fit = function (w) { var q = lsq(x.map(function (v) { return [Math.sin(w * v), Math.cos(w * v), 1]; }), y); return { q: q, e: sse(function (t) { return q[0] * Math.sin(w * t) + q[1] * Math.cos(w * t) + q[2]; }, x, y) }; };
      var bw = 0, be = Infinity, lo = Math.PI / span, hi = Math.PI / gap * 0.98, k, N = 600; for (k = 0; k <= N; k++) { var w = lo + (hi - lo) * k / N, e = fit(w).e; if (e < be - 1e-12) { be = e; bw = w; } }
      bw = M.extreme(function (w) { return fit(w).e; }, bw - (hi - lo) / N, bw + (hi - lo) / N, 'min').x; var q = fit(bw).q;
      out = { a: Math.hypot(q[0], q[1]), b: bw, c: Math.atan2(q[1], q[0]), d: q[2] }; f = function (t) { return out.a * Math.sin(out.b * t + out.c) + out.d; };
    } else if (kind === 'logistic') {
      var mx = Math.max.apply(null, y), g = function (L, b) { var s1 = 0; return null; }, best = null, cur, stp;
      var start = function (L) { var z = y.map(function (v) { return Math.log(L / v - 1); }), l = M.reg('linear', x, z); return [Math.exp(l.b), -l.a, L]; };
      best = start(mx * 1.05); var F = function (p) { return function (t) { return p[2] / (1 + p[0] * Math.exp(-p[1] * t)); }; }, lam = 1e-3; be = sse(F(best), x, y);
      for (k = 0; k < 400; k++) { var J = x.map(function (t) { var E = Math.exp(-best[1] * t), d = 1 + best[0] * E; return [-best[2] * E / d / d, best[2] * best[0] * t * E / d / d, 1 / d]; }), rs = y.map(function (v, i) { return v - F(best)(x[i]); }), A = [0, 1, 2].map(function (i) { return [0, 1, 2].map(function (j) { return J.reduce(function (s, r) { return s + r[i] * r[j]; }, 0) * (i === j ? 1 + lam : 1); }).concat(J.reduce(function (s, r, m) { return s + r[i] * rs[m]; }, 0)); }); stp = M.solveLin(A); cur = best.map(function (v, i) { return v + stp[i]; }); e = sse(F(cur), x, y); if (e < be) { var done = be - e < 1e-15 * be; best = cur; be = e; lam /= 10; if (done) break; } else { lam *= 10; if (lam > 1e12) break; } }
      out = { a: best[0], b: best[1], c: best[2] }; f = F(best);
    } else throw err('Unknown model');
    Object.defineProperty(out, 'f', { value: f }); return out;
  };
  M.solveLin = function (A) { var n = A.length; A = A.map(function (r) { return r.slice(); }); for (var j = 0; j < n; j++) { var b = j; for (var i = j; i < n; i++) if (Math.abs(A[i][j]) > Math.abs(A[b][j])) b = i; var t = A[j]; A[j] = A[b]; A[b] = t; for (i = 0; i < n; i++) if (i !== j) { var f = A[i][j] / A[j][j]; for (var k = j; k <= n; k++) A[i][k] -= f * A[j][k]; } } return A.map(function (r, i) { return r[n] / r[i]; }); };
  function tail(cdf, v, alt) { return alt === '<' ? cdf(v) : alt === '>' ? 1 - cdf(v) : 2 * Math.min(cdf(v), 1 - cdf(v)); }
  M.T = {   // tests; alt is '≠', '<' or '>'
    z1: function (o) { var z = (o.x - o.mu0) / (o.sigma / Math.sqrt(o.n)); return { z: z, p: tail(phi, z, o.alt) }; },
    t1: function (o) { var t = (o.x - o.mu0) / (o.s / Math.sqrt(o.n)), v = o.n - 1; return { t: t, p: tail(function (q) { return tcdf(q, v); }, t, o.alt), df: v }; },
    t2: function (o) { var a = o.s1 * o.s1 / o.n1, b = o.s2 * o.s2 / o.n2, v, se, sp; if (o.pooled) { v = o.n1 + o.n2 - 2; sp = Math.sqrt(((o.n1 - 1) * o.s1 * o.s1 + (o.n2 - 1) * o.s2 * o.s2) / v); se = sp * Math.sqrt(1 / o.n1 + 1 / o.n2); } else { v = (a + b) * (a + b) / (a * a / (o.n1 - 1) + b * b / (o.n2 - 1)); se = Math.sqrt(a + b); } var t = (o.x1 - o.x2) / se; return { t: t, p: tail(function (q) { return tcdf(q, v); }, t, o.alt), df: v }; },
    gof: function (O, E, df) { if (O.length !== E.length) throw err('Lists are different lengths'); var x = O.reduce(function (s, v, i) { return s + (v - E[i]) * (v - E[i]) / E[i]; }, 0); return { chi2: x, p: 1 - gammaP(df / 2, x / 2), df: df }; },
    chi2way: function (A) { var R = A.map(function (r) { return r.reduce(function (a, b) { return a + b; }, 0); }), K = A[0].map(function (_, j) { return A.reduce(function (s, r) { return s + r[j]; }, 0); }), N = R.reduce(function (a, b) { return a + b; }, 0), E = R.map(function (r) { return K.map(function (c) { return r * c / N; }); }), x = 0; A.forEach(function (r, i) { r.forEach(function (v, j) { x += (v - E[i][j]) * (v - E[i][j]) / E[i][j]; }); }); var df = (R.length - 1) * (K.length - 1); return { chi2: x, p: 1 - gammaP(df / 2, x / 2), df: df, E: E }; },
    lin: function (x, y, alt) { var L = M.reg('linear', x, y), n = x.length, t = L.r * Math.sqrt((n - 2) / (1 - L.r * L.r)); return { t: t, p: tail(function (q) { return tcdf(q, n - 2); }, t, alt), df: n - 2, a: L.b, b: L.a, r: L.r, r2: L.r2 }; },
    zInt: function (o) { var e = D.invNormal((1 + o.c) / 2, 0, 1) * o.sigma / Math.sqrt(o.n); return { lo: o.x - e, hi: o.x + e, me: e }; },
    tInt: function (o) { var e = D.invT((1 + o.c) / 2, o.n - 1) * o.s / Math.sqrt(o.n); return { lo: o.x - e, hi: o.x + e, me: e, df: o.n - 1 }; }
  };
  /* ---------- finance: PV, PMT and FV carry signs (money in +, money out −) ---------- */
  M.tvm = function (o, want) {
    var rate = function (I) { return I === 0 ? 0 : Math.pow(1 + I / 100 / o.CY, o.CY / o.PY) - 1; }, S = o.begin ? 1 : 0;
    var bal = function (n, i, pv, pmt) { if (i === 0) return pv + pmt * n; var q = Math.pow(1 + i, n); return pv * q + pmt * (1 + i * S) * (q - 1) / i; }, i = rate(o.I), q;
    if (want === 'FV') return -bal(o.N, i, o.PV, o.PMT);
    q = Math.pow(1 + i, o.N); var an = i === 0 ? o.N : (1 + i * S) * (q - 1) / i;
    if (want === 'PV') return -(o.FV + o.PMT * an) / q;
    if (want === 'PMT') return -(o.FV + o.PV * q) / an;
    if (want === 'N') { if (i === 0) return -(o.PV + o.FV) / o.PMT; var k = o.PMT * (1 + i * S) / i, a = (k - o.FV) / (k + o.PV); if (!(a > 0)) throw err('No solution: check the signs of PV, PMT and FV'); return Math.log(a) / Math.log(1 + i); }
    if (want === 'I') { var f = function (I) { return bal(o.N, rate(I), o.PV, o.PMT) + o.FV; }, r = M.roots(f, 1e-9, 100, 2000); if (!r.length) throw err('No solution: check the signs of PV, PMT and FV'); return r[0]; }
  };

  /* ---------- the expression language. Items come from the editor (edit.js): plain symbols and templates ----------
     item = {s:'7'} | {o:'frac', slots:[[items],..]}                                                                  */
  var FN = 'sin cos tan asin acos atan ln log exp sqrt abs arg conj real imag det trn ident ref rref eigVl eigVc norm dotP crossP nCr nPr mean sum stDevPop stDevSamp round int gcd lcm solveN nSolve polyRoots euler normCdf normPdf invNorm binomPdf binomCdf poissPdf poissCdf tCdf invt chi2Cdf invChi2 invBinom invPoiss zeros dim cumul'.split(' ');
  M.FN = FN;
  function lex(items, env) {
    var out = [], i = 0, num = '', m;
    var flush = function () { if (num) { if (!/^(\d+\.?\d*|\.\d+)$/.test(num)) throw err('Check the number ' + num); out.push({ n: +num }); num = ''; } };
    for (; i < items.length; i++) { var it = items[i], s = it.s; if (s !== undefined && /^[\d.]$/.test(s)) { num += s; continue; } flush();
      if (s !== undefined && env.words && /^[a-zA-Z_]$/.test(s)) { var w = s; while (i + 1 < items.length && items[i + 1].s && /^[a-zA-Z0-9_]$/.test(items[i + 1].s) && !items[i + 1].sym) w += items[++i].s; if (w === 'pi') out.push({ s: 'π' }); else if (FN.indexOf(w) >= 0 && items[i + 1] && items[i + 1].s === '(') { i++; out.push({ s: w + '(' }); } else { m = /^(.*?)(\d*)$/.exec(w); out.push({ s: w }); } continue; }
      out.push(it); }
    flush(); return out;
  }
  M.parse = function (items, env) {
    env = env || {}; var T = lex(items, env), p = 0;
    function pk(s) { return T[p] && T[p].s === s; }
    function eat(s) { if (pk(s)) { p++; return true; } return false; }
    function slot(a, name) { if (!a.length) throw err('Fill the empty box'); return M.parse(a, env); }
    function expr() { var a = cmp(); while (eat('→')) { var t = T[p++]; if (!t || !t.s) throw err('Store into a letter'); a = { k: 'sto', a: a, v: t.s }; } return a; }
    function cmp() { var a = sum(), o; while (T[p] && /^[=<>≤≥]$/.test(T[p].s)) { o = T[p++].s; a = { k: 'cmp', o: o, a: a, b: sum() }; } return a; }
    function sum() { var a = prod(); while (pk('+') || pk('-')) { var o = T[p++].s; a = { k: o, a: a, b: prod() }; } return a; }
    function prod() { var a = ang(); while (T[p]) { if (eat('*')) a = { k: '*', a: a, b: ang() }; else if (eat('/')) a = { k: '/', a: a, b: ang() }; else if (starts()) a = { k: '*', a: a, b: ang() }; else break; } return a; }
    function ang() { var a = un(); while (pk('∠') || pk('C') && T[p].op || pk('P') && T[p].op) { var o = T[p++].s; a = { k: o, a: a, b: un() }; } return a; }
    function starts() { var t = T[p]; return !(t.op || t.s !== undefined && /^([)\],}+\-*/=<>≤≥→:∠!]|⁻)$/.test(t.s) || t.o === 'pow'); }
    function un() { if (eat('⁻') || eat('-')) return { k: 'neg', a: un() }; if (eat('+')) return un(); return post(); }
    function post() { var a = atom(); while (T[p]) { if (T[p].o === 'pow') a = { k: '^', a: a, b: slot(T[p++].slots[0]) }; else if (pk('²')) { p++; a = { k: '^', a: a, b: { n: 2 } }; } else if (eat('!')) a = { k: '!', a: a }; else if (eat('⁻¹')) a = { k: '^', a: a, b: { n: -1 } }; else if (eat('▸polar')) a = { k: 'fmt', a: a, f: 'polar' }; else if (eat('▸rect')) a = { k: 'fmt', a: a, f: 'rect' }; else if (pk('[') && a.v && (env.words ? 1 : /^Mat/.test(a.v))) { p++; var ix = args(']'); a = { k: 'at', a: a, ix: ix }; } else break; } return a; }
    function args(end) { var r = []; if (eat(end)) return r; do { r.push(cmp()); } while (eat(',')); if (!eat(end) && T[p]) throw err('Check the brackets'); return r; }
    function atom() {
      var t = T[p++]; if (!t) throw err('Something is missing at the end');
      if (t.n !== undefined) { if (T[p] && T[p].s === 'E') { p++; var sg = eat('⁻') || eat('-') ? -1 : 1, e = T[p++]; if (!e || e.n === undefined) throw err('The power of ten is missing'); return { n: t.n * Math.pow(10, sg * e.n) }; } return { n: t.n }; }
      if (t.s === 'E') { p--; T.splice(p, 0, { n: 1 }); return atom(); }
      if (t.o) {
        var sl = t.slots, V = { vint: [3, 0, 1, 2], vder: [0, 1, 2], vsum: [0, 1, 2, 3] }[t.o];
        if (V) { var vb = sl[V[0]], nm = vb.map(function (q) { return q.s; }).join(''); if (!/^[A-Za-z]\w*$/.test(nm)) throw err('Put a letter in the variable box'); return { k: 'tpl', o: t.o.slice(1), s: V.slice(1).map(function (q) { return slot(sl[q]); }), dim: nm }; }
        return { k: 'tpl', o: t.o, s: sl.map(function (a) { return slot(a); }), dim: t.dim };
      }
      if (t.s === '(') { var a = cmp(); if (!eat(')') && T[p]) throw err('Check the brackets'); return a; }
      if (t.s === '{') return { k: 'list', a: args('}') };
      if (t.s === '[') { var rows = []; if (pk('[')) { while (eat('[')) { rows.push(args(']')); eat(','); } eat(']'); } else rows.push(args(']')); return { k: 'mat', r: rows }; }
      if (/\($/.test(t.s)) return { k: 'fn', f: t.s.slice(0, -1), a: args(')') };
      if (/^([+*/)\],}=<>≤≥→:∠!²]|⁻¹)$/.test(t.s)) throw err('Check what comes before ' + t.s);
      return { v: t.s, k: 'var', call: pk('(') && (/^(y\d|f\d)$/.test(t.s) || env.words && t.s === 'u') ? (p++, args(')')) : null };
    }
    if (!T.length) throw err('Nothing typed yet'); var r = expr(); if (p < T.length) throw err('Check the brackets'); return r;
  };
  function withVar(env, v, x) { var e = Object.create(env); e.vars = Object.create(env.vars); e.vars[v] = x; return e; }
  M.withVar = withVar;
  M.varsIn = function (n, out) { out = out || []; if (!n || typeof n !== 'object') return out; if (Array.isArray(n)) { n.forEach(function (q) { M.varsIn(q, out); }); return out; } if (n.k === 'var' && n.v !== 'π' && n.v !== 'e' && n.v !== 'i' && !n.call && out.indexOf(n.v) < 0) out.push(n.v); ['a', 'b', 's', 'r', 'call', 'ix'].forEach(function (q) { if (n[q] && typeof n[q] === 'object') M.varsIn(n[q], out); }); return out; };
  function ev(n, env) {
    if (n.n !== undefined) return n.n;
    var dg = env.deg ? Math.PI / 180 : 1, a, b, v, i;
    switch (n.k) {
      case '+': return add(ev(n.a, env), ev(n.b, env));
      case '-': return sub(ev(n.a, env), ev(n.b, env));
      case '*': return mul(ev(n.a, env), ev(n.b, env));
      case '/': return div(ev(n.a, env), ev(n.b, env));
      case '^': if (n.a.v === 'e' && !n.a.call) return ex(ev(n.b, env)); return pow(ev(n.a, env), ev(n.b, env), env);
      case 'neg': return neg(ev(n.a, env));
      case '!': return M.fact(real(ev(n.a, env)));
      case 'C': return M.nCr(real(ev(n.a, env)), real(ev(n.b, env)));
      case 'P': return M.nPr(real(ev(n.a, env)), real(ev(n.b, env)));
      case '∠': a = real(ev(n.a, env)); b = real(ev(n.b, env)) * dg; return C(a * Math.cos(b), a * Math.sin(b));
      case 'fmt': v = ev(n.a, env); env.fmt = n.f; return v;
      case 'sto': v = ev(n.a, env); if (!/^([A-Za-zθ]|Mat[A-F]|[A-Za-z]\w*)$/.test(n.v)) throw err('Store into a letter'); env.store(n.v, v); return v;
      case 'cmp': throw err('Equations go in a solver');
      case 'list': return { list: n.a.map(function (q) { return ev(q, env); }) };
      case 'mat': a = n.r.map(function (r) { return r.map(function (q) { return ev(q, env); }); }); a.forEach(function (r) { if (r.length !== a[0].length) throw err('Rows are different lengths'); }); return { mat: a };
      case 'at': v = ev(n.a, env); i = n.ix.map(function (q) { return real(ev(q, env)); }); a = v.mat ? (v.mat[i[0] - 1] || [])[i[1] - 1] : v.list && v.list[i[0] - 1]; if (a === undefined) throw err('No such position'); return a;
      case 'var':
        if (n.call) { var f = env.fun && env.fun(n.v); if (!f) throw err(n.v + ' is not defined'); return f(ev(n.call[0], env)); }
        if (n.v === 'π') return Math.PI; if (n.v === 'e') return Math.E; if (n.v === 'i') return { re: 0, im: 1 }; if (n.v === '∞') return Infinity;
        v = env.vars[n.v]; if (v === undefined) { if (env.words) throw err('“' + n.v + '” has no value yet'); if (/^(Mat|List)/.test(n.v)) throw err(n.v.replace(/([A-Z\d])$/, ' $1') + ' is empty'); return 0; } return v;
      case 'tpl': return tpl(n, env);
      case 'fn': return fn(n, env, dg);
    }
    throw err('Cannot work this out');
  }
  function ex(z) { if (z.list) return { list: z.list.map(ex) }; return cexp(z); }
  function fof(node, env, v) { return function (x) { return real(ev(node, withVar(env, v, x))); }; }
  function tpl(n, env) {
    var s = n.s;
    switch (n.o) {
      case 'frac': return div(ev(s[0], env), ev(s[1], env));
      case 'mixed': return add(ev(s[0], env), div(ev(s[1], env), ev(s[2], env)));
      case 'sqrt': return pow(ev(s[0], env), 0.5, env);
      case 'nroot': return pow(ev(s[1], env), div(1, ev(s[0], env)), env);
      case 'exp': return ex(ev(s[0], env));
      case 'tenpow': return pow(10, ev(s[0], env), env);
      case 'logb': return div(cln(ev(s[1], env), env), cln(ev(s[0], env), env));
      case 'abs': return fn({ f: 'abs', a: [s[0]] }, env, 1);
      case 'int': return M.integ(fof(s[2], env, n.dim || 'x'), real(ev(s[0], env)), real(ev(s[1], env)));
      case 'der': return M.deriv(fof(s[0], env, n.dim || 'x'), real(ev(s[1], env)));
      case 'der2': return M.deriv2(fof(s[0], env, n.dim || 'x'), real(ev(s[1], env)));
      case 'sum': var lo = real(ev(s[0], env)), hi = real(ev(s[1], env)), t = 0; if (hi - lo > 1e5) throw err('Too many terms'); for (var k = lo; k <= hi + 1e-9; k++) t = add(t, ev(s[2], withVar(env, n.dim || 'x', k))); return t;
      case 'mat': var r = n.dim[0], c = n.dim[1], m = []; for (var i = 0; i < r; i++) m.push(s.slice(i * c, i * c + c).map(function (q) { return ev(q, env); })); return { mat: m };
      case 'sys': return { list: s };
    }
    throw err('Cannot work this out');
  }
  function each(f) { return function g(v) { if (v && v.list) return { list: v.list.map(g) }; return f(v); }; }
  function flat(v) { if (v.list) return v.list; if (v.mat) return [].concat.apply([], v.mat); throw err('Needs a list or vector'); }
  function snap(v) { return Math.abs(v) < 1e-15 ? 0 : v; }
  function fn(n, env, dg) {
    var f = n.f, A = n.a, a;
    if (f === 'solveN' || f === 'zeros') { var ex1 = A[0], w = A[1] && A[1].v || M.varsIn(ex1).filter(function (v) { return env.words ? env.vars[v] === undefined : true; })[0] || 'x', g = eqf(ex1, env, w), lo = A[2] ? real(ev(A[2], env)) : -100, hi = A[3] ? real(ev(A[3], env)) : 100, r = M.roots(g, lo, hi, 8000); if (!r.length) throw err('No solution found from ' + lo + ' to ' + hi); return { list: r }; }
    if (f === 'nSolve') { if (!A[1]) throw err('Add a comma and the variable'); var vr = A[1].k === 'cmp' ? A[1].a.v : A[1].v, gs = A[1].k === 'cmp' ? real(ev(A[1].b, env)) : 0; if (!vr) throw err('Add the variable after the comma'); return M.solve(eqf(A[0], env, vr), gs, A[2] && real(ev(A[2], env)), A[3] && real(ev(A[3], env))); }
    if (f === 'euler') return euler(A, env);
    a = A.map(function (q) { return ev(q, env); });
    if (!a.length) throw err('Put a value in the brackets');
    var x = a[0], T = { sin: Math.sin, cos: Math.cos, tan: Math.tan }, I = { asin: Math.asin, acos: Math.acos, atan: Math.atan }, nn = function () { return a.map(real); };
    if (T[f]) return each(function (v) { if (!isN(v)) { var p = cexp(mul({ re: 0, im: 1 }, v)), q = div(1, p), s = div(sub(p, q), { re: 0, im: 2 }), c = div(add(p, q), 2); return f === 'sin' ? s : f === 'cos' ? c : div(s, c); } var u = v * dg, k = T[f](u); if (f === 'tan' && Math.abs(Math.cos(u)) < 1e-14) throw err('tan has no value here'); return Math.abs(k) < 1e-14 ? 0 : k; })(x);
    if (I[f]) return each(function (v) { v = I[f](real(v)); if (isNaN(v)) throw err('Outside −1 to 1'); return v / dg; })(x);
    switch (f) {
      case 'ln': return each(function (v) { return cln(v, env); })(x);
      case 'log': if (a.length > 1) return div(cln(a[0], env), cln(a[1], env)); return each(function (v) { return isN(v) && v > 0 ? Math.log10(v) : div(cln(v, env), Math.LN10); })(x);
      case 'exp': return ex(x); case 'sqrt': return pow(x, 0.5, env);
      case 'abs': if (x.mat) return Math.hypot.apply(null, flat(x)); return each(cabs)(x);
      case 'norm': return Math.hypot.apply(null, flat(x));
      case 'arg': return each(function (v) { return carg(v) / dg; })(x);
      case 'conj': return C(re(x), -im(x)); case 'real': return re(x); case 'imag': return im(x);
      case 'det': return M.det(x.mat || bad()); case 'trn': return { mat: (x.mat || bad())[0].map(function (_, j) { return x.mat.map(function (r) { return r[j]; }); }) };
      case 'ident': return { mat: M.identity(real(x)) }; case 'rref': case 'ref': return { mat: M.rref(x.mat || bad()) };
      case 'eigVl': return { list: M.eigVals(x.mat || bad()) }; case 'eigVc': return { mat: M.eigVecs(x.mat || bad()) };
      case 'dotP': var u = flat(x), v = flat(a[1]); if (u.length !== v.length) throw err('Vectors are different lengths'); return u.reduce(function (s, q, i) { return s + q * v[i]; }, 0);
      case 'crossP': u = flat(x).concat(0).slice(0, 3); v = flat(a[1]).concat(0).slice(0, 3); return { mat: [[u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]] };
      case 'nCr': return M.nCr(real(a[0]), real(a[1])); case 'nPr': return M.nPr(real(a[0]), real(a[1]));
      case 'mean': return M.oneVar(flat(x), a[1] && flat(a[1])).mean; case 'stDevPop': return M.oneVar(flat(x)).sigma; case 'stDevSamp': return M.oneVar(flat(x)).s;
      case 'sum': return flat(x).reduce(function (s, q) { return add(s, q); }, 0); case 'dim': return flat(x).length;
      case 'cumul': var c = 0; return { list: flat(x).map(function (q) { return c += q; }) };
      case 'round': return each(function (v) { var k = Math.pow(10, a[1] === undefined ? 0 : a[1]); return Math.round(v * k) / k; })(x); case 'int': return each(Math.floor)(x);
      case 'gcd': var p = Math.abs(a[0]), q = Math.abs(a[1]); while (q) { var t = p % q; p = q; q = t; } return p; case 'lcm': return Math.abs(a[0] * a[1]) / fn({ f: 'gcd', a: A }, env, dg);
      case 'polyRoots': return { list: M.polyRoots(flat(x)) };
      case 'normCdf': nn(); return D.normal(a[0], a[1], a[2] || 0, a[3] === undefined ? 1 : a[3]); case 'normPdf': return D.normalPdf(a[0], a[1] || 0, a[2] || 1); case 'invNorm': return D.invNormal(a[0], a[1] || 0, a[2] === undefined ? 1 : a[2]);
      case 'binomPdf': return D.binPdf(a[2], a[0], a[1]); case 'binomCdf': return D.binCdf(a[2], a[3], a[0], a[1]); case 'invBinom': return D.invBin(a[0], a[1], a[2]);
      case 'poissPdf': return D.poiPdf(a[1], a[0]); case 'poissCdf': return D.poiCdf(a[1], a[2], a[0]); case 'invPoiss': return D.invPoi(a[0], a[1]);
      case 'tCdf': return D.t(a[0], a[1], a[2]); case 'invt': return D.invT(a[0], a[1]); case 'chi2Cdf': return D.chi(a[0], a[1], a[2]); case 'invChi2': return D.invChi(a[0], a[1]);
    }
    throw err('Unknown function ' + f);
  }
  function bad() { throw err('Needs a matrix'); }
  function eqf(n, env, v) { return n.k === 'cmp' ? function (x) { var e = withVar(env, v, x); return real(ev(n.a, e)) - real(ev(n.b, e)); } : fof(n, env, v); }
  M.eqf = eqf;
  function euler(A, env) {   // euler(f, t, y, {t0, tmax}, y0, h), or lists of f, y and y0 for a system
    if (A.length < 6) throw err('euler needs 6 inputs'); var fs = A[0].k === 'list' ? A[0].a : A[0].k === 'tpl' && A[0].o === 'sys' ? A[0].s : [A[0]], t = A[1].v, ys = (A[2].k === 'list' ? A[2].a : [A[2]]).map(function (q) { return q.v; }), r = ev(A[3], env).list, y0 = ev(A[4], env), h = real(ev(A[5], env)); y0 = y0.list ? y0.list : [y0];
    if (!r || ys.length !== fs.length || y0.length !== fs.length) throw err('Check the lists in euler'); var n = Math.round((r[1] - r[0]) / h), rows = [[]].concat(ys.map(function () { return []; })), y = y0.slice(); if (!(n > 0 && n < 2000)) throw err('Check the step size');
    for (var k = 0; k <= n; k++) { var tt = tidy(r[0] + k * h); rows[0].push(tt); y.forEach(function (v, i) { rows[i + 1].push(v); }); var e = withVar(env, t, tt); ys.forEach(function (nme, i) { e.vars[nme] = y[i]; }); var d = fs.map(function (q) { return real(ev(q, e)); }); y = y.map(function (v, i) { return v + h * d[i]; }); }
    return { mat: rows };
  }
  M.ev = ev; M.isC = isC;

  /* ---------- showing numbers ---------- */
  M.fmt = function (v, sig, dec) {
    sig = sig || 10; if (v === Infinity) return '∞'; if (v === -Infinity) return '−∞'; if (v === undefined || isNaN(v)) return '—'; if (v === 0) return '0';
    var a = Math.abs(v), s; if (a >= Math.pow(10, sig) || a < (sig > 7 ? 1e-9 : 1e-4)) { s = v.toExponential(sig - 1).split('e'); return (s[0].indexOf('.') >= 0 ? s[0].replace(/\.?0+$/, '') : s[0]).replace('-', '−') + '×10^' + s[1].replace('+', '').replace('-', '−'); }
    s = v.toPrecision(sig); if (s.indexOf('e') >= 0) s = String(+s); if (s.indexOf('.') >= 0) s = s.replace(/\.?0+$/, ''); return s.replace('-', '−');
  };
  M.frac = function (v, max) { if (v === Math.round(v) || Math.abs(v) > 1e6) return null; for (var d = 2; d <= (max || 999); d++) { var n = Math.round(v * d); if (Math.abs(n / d - v) < 1e-13 * Math.max(1, Math.abs(v))) return [n, d]; } return null; };
  M.nums = function (v) { return isN(v) ? [v] : isC(v) ? [v.re, v.im] : v.list ? [].concat.apply([], v.list.map(M.nums)) : v.mat ? [].concat.apply([], v.mat.map(function (r) { return [].concat.apply([], r.map(M.nums)); })) : []; };
})(typeof window !== 'undefined' ? window : globalThis);
