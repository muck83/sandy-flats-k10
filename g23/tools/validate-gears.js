/* Checks that G23Gear's chains fit together like real gears (node g23/tools/validate-gears.js).
   For random chains of 8 to 16 teeth at several widths, through a whole turn of the first gear:
     - neighbouring gears never overlap (no tooth inside another gear's tooth, rim or edge crossing);
     - they really mesh: a tooth of one reaches past the other's tip circle into a gap;
     - gears that are not neighbours never touch. */
global.window = {};
require('../gear.js');
var G = window.G23Gear, fails = 0, checks = 0, breaks = 0;
function poly(g, cx, cy, ang) {
  var pts = G._tooth(g).split(' ').map(function (s) { var a = s.split(',').map(Number); return a; }), out = [];
  for (var k = 0; k < g.n; k++) {
    var t = (ang + k * 360 / g.n) * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
    out.push(pts.map(function (p) { return [cx + p[0] * c - p[1] * s, cy + p[0] * s + p[1] * c]; }));
  }
  return out;
}
function inPoly(p, P) { var ins = false; for (var i = 0, j = P.length - 1; i < P.length; j = i++) { var a = P[i], b = P[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) ins = !ins; } return ins; }
function segX(a, b, c, d) { function o(p, q, r) { return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); } return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; }
function overlap(P, Q) {
  if (P.some(function (p) { return inPoly(p, Q); }) || Q.some(function (q) { return inPoly(q, P); })) return true;
  for (var i = 0; i < P.length; i++) for (var j = 0; j < Q.length; j++) if (segX(P[i], P[(i + 1) % P.length], Q[j], Q[(j + 1) % Q.length])) return true;
  return false;
}
var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
for (var run = 0; run < 40; run++) {
  var n = 2 + Math.floor(rnd() * 12), sizes = [], width = [360, 520, 800, 1100][run % 4];
  for (var i = 0; i < n; i++) sizes.push(8 + Math.floor(rnd() * 9));
  var pos = G.layout(sizes, width, 12), geo = sizes.map(function (s) { return G.geom(s, 12); });
  pos.forEach(function (p) { if (p.brk) breaks++; });
  pos.forEach(function (p, i) { if (p.x + geo[i].Ra > width + 1 || p.x - geo[i].Ra < -1) { fails++; console.log('outside width', run, i); } });
  for (var step = 0; step < 24; step++) {
    var a0 = step * 15 / sizes[0] * 8; // turn the first gear; the rest follow at N0/Ni, alternating direction
    var angs = pos.map(function (p, i) { return p.phase + (p.dir || 1) * a0 * sizes[0] / sizes[i]; });
    var tees = pos.map(function (p, i) { return poly(geo[i], p.x, p.y, angs[i]); });
    for (var i = 1; i < pos.length; i++) {
      if (pos[i].brk) { for (var j0 = 0; j0 < i; j0++) if (Math.hypot(pos[i].x - pos[j0].x, pos[i].y - pos[j0].y) < geo[i].Ra + geo[j0].Ra) { fails++; console.log('new row touches', run, i); } continue; }
      var A = tees[i - 1], B = tees[i], d = Math.hypot(pos[i].x - pos[i - 1].x, pos[i].y - pos[i - 1].y);
      checks++;
      if (Math.abs(d - (geo[i].R + geo[i - 1].R)) > 0.01) { fails++; console.log('centre distance', run, i, d); }
      var bad = false;
      A.forEach(function (P) { B.forEach(function (Q) { if (!bad && overlap(P, Q)) bad = true; }); });
      // a tooth tip must not hit the other gear's root circle
      A.forEach(function (P) { P.forEach(function (p) { if (Math.hypot(p[0] - pos[i].x, p[1] - pos[i].y) < geo[i].Rr - 1.5) bad = true; }); });
      B.forEach(function (P) { P.forEach(function (p) { if (Math.hypot(p[0] - pos[i - 1].x, p[1] - pos[i - 1].y) < geo[i - 1].Rr - 1.5) bad = true; }); });
      if (bad) { fails++; console.log('teeth collide', run, 'gears', i - 1, i, sizes[i - 1], sizes[i], 'step', step); }
      var deep = A.some(function (P) { return P.some(function (p) { return Math.hypot(p[0] - pos[i].x, p[1] - pos[i].y) < geo[i].Ra - 0.5 * geo[i].m; }); });
      if (!deep) { fails++; console.log('not meshed', run, i); }
    }
    for (var i = 0; i < pos.length; i++) for (var j = 0; j < i - 1; j++) {
      if (Math.hypot(pos[i].x - pos[j].x, pos[i].y - pos[j].y) < geo[i].Ra + geo[j].Ra) { fails++; console.log('non-neighbours touch', run, i, j); }
    }
  }
}
console.log(fails ? 'GEAR CHECK FAILED: ' + fails + ' problems' : 'GEAR CHECK OK: ' + checks + ' meshing pairs checked through a turn; no overlaps, all meshed, chains inside their width (' + breaks + ' new rows where a chain was boxed in)');
process.exit(fails ? 1 : 0);
