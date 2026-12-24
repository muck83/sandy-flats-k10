/* Grade 9 topic: graphing linear inequalities and systems of them (A-REI.12, A-CED.3). Written to curriculum/k10/TOPIC-BRIEF.md. */
(function () {
  function ch(right, wrongs, n) { var seen = {}, out = [right]; seen[right] = 1; wrongs.forEach(function (w) { if (out.length <= (n || 3) && !seen[w[0]]) { seen[w[0]] = 1; out.push(w); } }); return out; }
  function pt(k, x, y) { return '(' + k.n(x) + ', ' + k.n(y) + ')'; }
  var OP = ['<', '>', '≤', '≥'];
  function holds(op, l, r) { return op === '<' ? l < r : op === '>' ? l > r : op === '≤' ? l <= r : l >= r; }
  function flipOp(op) { return { '<': '>', '>': '<', '≤': '≥', '≥': '≤' }[op]; }
  function up(op) { return op === '>' || op === '≥'; }
  function solid(op) { return op === '≤' || op === '≥'; }
  function swapEq(op) { return { '<': '≤', '>': '≥', '≤': '<', '≥': '>' }[op]; }
  function r2(k, m, b) { return Math.abs(m) === 0.5 ? (m < 0 ? '−' : '') + k.f(1, 2) + 'x' + (b ? ' ' + k.pm(b) : '') : m ? k.poly([m, b]) : k.n(b); }
  function ineq(k, op, m, b) { return 'y ' + op + ' ' + r2(k, m, b); }
  // graph of inequalities [{ op, m, b }] with shading; pts: extra points
  function G(k, l, label, pts, w) {
    return k.fig.graph({ x: [-6, 6], y: [-6, 6], w: w, lines: l.map(function (q, i) { return { m: q.m, b: q.b, dash: !solid(q.op), c: k.fig.PAL[i] }; }), shade: l.map(function (q) { return { f: function (x) { return q.m * x + q.b; }, above: up(q.op) }; }), points: pts || [], label: label });
  }
  function amt(g, c) { return g.w === 'SAR' ? 'SAR ' + c : c + ' ' + g.w; }
  function per(g, c) { return /^SAR/.test(g.each) ? 'SAR ' + c + g.each.slice(3) : c + ' ' + g.each; }
  function std(k, a, b) { return k.poly([[a, 'x'], [b, 'y']]); }
  var LIM = [
    { a: 'large boxes', b: 'small boxes', v: 'A van carries at most', w: 'kg', pa: [8, 20], pb: [2, 7], each: 'kg each' },
    { a: 'sandwiches', b: 'juices', v: 'A class can spend at most', w: 'SAR', pa: [9, 18], pb: [3, 8], each: 'SAR each' },
    { a: 'long songs', b: 'short songs', v: 'A radio show lasts at most', w: 'minutes', pa: [6, 10], pb: [2, 5], each: 'minutes each' },
    { a: 'tables', b: 'chairs', v: 'A workshop has at most', w: 'hours of work', pa: [5, 9], pb: [2, 4], each: 'hours each' },
    { a: 'palm trees', b: 'shrubs', v: 'A garden can use at most', w: 'litres of water', pa: [20, 40], pb: [3, 9], each: 'litres each' },
    { a: 'mugs', b: 'bowls', v: 'A kiln load holds at most', w: 'kg of clay', pa: [2, 3], pb: [4, 6], each: 'kg each' }
  ];
  var MIN = [
    { a: 'hours of tutoring', b: 'hours of shop work', v: 'needs to earn at least', w: 'SAR', pa: [40, 70], pb: [20, 35], each: 'SAR an hour' },
    { a: 'large candles', b: 'small candles', v: 'wants to take in at least', w: 'SAR', pa: [25, 45], pb: [8, 18], each: 'SAR each' },
    { a: 'long chapters', b: 'short chapters', v: 'wants to read at least', w: 'pages', pa: [25, 40], pb: [8, 15], each: 'pages each' },
    { a: 'hard levels', b: 'easy levels', v: 'needs at least', w: 'points', pa: [30, 60], pb: [10, 25], each: 'points each' }
  ];

  G23Topic({
    id: 'g9-system-ineq', grade: '9', strand: 'Algebra', standard: 'A-REI.12', also: ['A-CED.3'], title: 'Graphing linear inequalities', icon: '🌗', after: ['g9-systems', 'g9-inequalities'],
    skills: [
      { id: 'test', title: 'Test a point', blurb: 'Does it make the inequality true?', make: function (k, L) {
        var op = k.pick(OP), x = L < 2 ? k.int(0, 5) : k.nz(-6, 6), y = L < 2 ? k.int(0, 9) : k.nz(-8, 8), m, b, a, c, l, r, math;
        if (L < 3) { m = L < 2 ? k.int(1, 3) : k.nz(-4, 4); b = L < 2 ? k.int(0, 5) : k.nz(-6, 6); if (k.flip(0.4)) y = m * x + b; if (L === 2 && Math.abs(y - m * x - b) > 5) y = m * x + b + k.nz(-3, 3); l = y; r = m * x + b; math = ineq(k, op, m, b); }
        else { a = k.nz(-5, 5); c = k.nz(-5, 5); l = a * x + c * y; r = l + (k.flip(0.35) ? 0 : k.nz(-5, 5)); math = std(k, a, c) + ' ' + op + ' ' + k.n(r); if (L === 4) { math = k.poly([[c, 'y']]) + ' ' + op + ' ' + k.n(r) + ' ' + (a > 0 ? '− ' : '+ ') + k.poly([[Math.abs(a), 'x']]); r = r - a * x; l = c * y; } }
        var yes = holds(op, l, r), eq = l === r, diff = l - r;
        return { text: 'Is ' + pt(k, x, y) + ' a solution of this inequality?', math: math, keep: true, ans: yes ? 0 : 1, chk: (up(op) ? diff > 0 : diff < 0) || (diff === 0 && solid(op)) ? 'Yes' : 'No',
          choices: [['Yes', eq ? 'treats a strict sign as including equal' : 'slip when testing a point', eq ? 'The two sides are equal. The sign ' + op + ' does not include equal.' : 'Work out both sides, then read the sign again.'], ['No', eq ? 'misses that equal is allowed' : 'slip when testing a point', eq ? 'The two sides are equal. The sign ' + op + ' includes equal.' : 'Work out both sides, then read the sign again.']],
          steps: ['Put x = ' + k.n(x) + ' and y = ' + k.n(y) + ' into the inequality.', 'Left side: ' + k.n(l) + '. Right side: ' + k.n(r) + '.', k.n(l) + ' ' + op + ' ' + k.n(r) + ' is ' + (yes ? 'true' : 'false') + ', so the point is ' + (yes ? '' : 'not ') + 'a solution.'] };
      } },
      { id: 'boundary', title: 'Solid or dashed? Above or below?', blurb: 'Two choices make the graph', make: function (k, L) {
        var op = k.pick(OP), m = L < 2 ? k.int(1, 4) : k.nz(-5, 5), b = k.nz(-7, 7), O = ['Solid line, shade above', 'Solid line, shade below', 'Dashed line, shade above', 'Dashed line, shade below'], math = ineq(k, op, m, b), eff = op, st = [], q;
        if (L === 2) { math = r2(k, m, b) + ' ' + op + ' y'; eff = flipOp(op); st = ['Read it from y: ' + ineq(k, eff, m, b) + '.']; }
        if (L === 3) { math = k.poly([[-m, 'x'], [1, 'y']]) + ' ' + op + ' ' + k.n(b); st = ['Get y on its own: ' + ineq(k, op, m, b) + '.']; }
        if (L === 4) { q = -k.int(2, 5); if (k.flip(0.25)) q = -q; math = std(k, -m * q, q) + ' ' + op + ' ' + k.n(b * q); eff = q < 0 ? flipOp(op) : op; st = ['Move the x term: ' + k.poly([[q, 'y']]) + ' ' + op + ' ' + k.poly([m * q, b * q]) + '.', 'Divide by ' + k.n(q) + (q < 0 ? '. Dividing by a negative number turns the sign round: ' : ': ') + ineq(k, eff, m, b) + '.']; }
        var i = (solid(eff) ? 0 : 2) + (up(eff) ? 0 : 1), y0 = m + b, T = function (dy) { var x = 1, y = y0 + dy, l, r; if (L < 2 || L === 3) return holds(op, y, m * x + b); if (L === 2) return holds(op, m * x + b, y); return holds(op, -m * q * x + q * y, b * q); };
        return { text: 'How do you draw the graph of this inequality?', math: math, keep: true, ans: i, chk: O[(T(0) ? 0 : 2) + (T(1) ? 0 : 1)],
          choices: O.map(function (o, j) { return [o, (j >> 1) !== (i >> 1) ? 'solid or dashed the wrong way' : 'shades the wrong side', (j >> 1) !== (i >> 1) ? 'Use a solid line when equal is allowed (≤ or ≥) and a dashed line when it is not (< or >).' : L === 4 && q < 0 ? 'Get y on its own. Dividing by a negative number turns the sign round.' : 'With y on its own, greater means above the line and less means below.']; }),
          steps: st.concat([solid(eff) ? 'The sign includes equal, so points on the line count: use a solid line.' : 'The sign does not include equal, so points on the line do not count: use a dashed line.', up(eff) ? 'y is greater than the line, so shade above.' : 'y is less than the line, so shade below.']) };
      } },
      { id: 'match', title: 'Inequality from a graph', blurb: 'Read the line, its style and its side', make: function (k, L) {
        var op = k.pick(OP), m = L < 2 ? k.pick([1, 2]) : L === 2 ? k.pick([-2, -1, 0, 1, 2]) : k.pick([-3, -2, -1, -0.5, 0.5, 1, 2, 3]), b = k.nz(-4, 4), vert = L === 3 && k.flip(0.3), R, W, fig, st;
        if (vert) { var gt = up(op); fig = vline(k, b, op); R = 'x ' + op + ' ' + k.n(b); W = [['x ' + flipOp(op) + ' ' + k.n(b), 'shades the wrong side', 'Test a point in the shaded part, such as one with x = ' + k.n(gt ? b + 1 : b - 1) + '.'], ['x ' + swapEq(op) + ' ' + k.n(b), 'solid or dashed the wrong way', 'A solid line means equal is allowed. A dashed line means it is not.'], ['y ' + op + ' ' + k.n(b), 'mixes up vertical and horizontal', 'On a vertical line, x stays the same.']]; st = ['The line is vertical, so its equation is x = ' + k.n(b) + '.', 'The shading is to the ' + (gt ? 'right, where x is greater.' : 'left, where x is less.')]; }
        else if (L < 4) { fig = G(k, [{ op: op, m: m, b: b }], 'A ' + (solid(op) ? 'solid' : 'dashed') + ' line with one side shaded'); R = ineq(k, op, m, b); W = [[ineq(k, flipOp(op), m, b), 'shades the wrong side', 'Test a point in the shaded part, such as one straight above or below the line.'], [ineq(k, swapEq(op), m, b), 'solid or dashed the wrong way', 'A solid line means equal is allowed. A dashed line means it is not.'], m ? [ineq(k, op, -m, b), 'wrong sign for the slope', 'Read the line from left to right. Does it go up or down?'] : ['x ' + op + ' ' + k.n(b), 'mixes up vertical and horizontal', 'On a horizontal line, y stays the same.']]; st = ['The line crosses the y-axis at ' + k.n(b) + (m ? ' and has slope ' + (Math.abs(m) === 0.5 ? (m < 0 ? '−' : '') + k.f(1, 2) : k.n(m)) : ' and is flat') + '.', 'The part ' + (up(op) ? 'above' : 'below') + ' the line is shaded, so y is ' + (up(op) ? 'greater' : 'less') + '.']; }
        else { m = k.pick([-3, -2, -1, 1, 2, 3]); var f = function (o, a, c) { return k.poly([[-a, 'x'], [1, 'y']]) + ' ' + o + ' ' + k.n(c); }; fig = G(k, [{ op: op, m: m, b: b }], 'A ' + (solid(op) ? 'solid' : 'dashed') + ' line with one side shaded'); R = f(op, m, b); W = [[f(flipOp(op), m, b), 'shades the wrong side', 'Test a point in the shaded part.'], [f(op, -m, b), 'wrong sign for the slope', 'Get y on its own to see the slope.'], [f(swapEq(op), m, b), 'solid or dashed the wrong way', 'A solid line means equal is allowed. A dashed line means it is not.']]; st = ['The line crosses the y-axis at ' + k.n(b) + ' and has slope ' + k.n(m) + ': ' + ineq(k, op, m, b) + '.', 'Move the x term to the left: ' + R + '.']; }
        var t = up(op) ? 1 : -1, ok = vert ? holds(op, b + t, b) : holds(op, m + b + t, m + b);
        return { text: 'Which inequality does this graph show?', fig: fig, choices: ch(R, W), chk: ok, steps: st.concat(['The line is ' + (solid(op) ? 'solid, so equal is allowed.' : 'dashed, so equal is not allowed.'), R]) };
      } },
      { id: 'which-graph', title: 'Which graph is it?', blurb: 'From the inequality to the picture', make: function (k, L) {
        var op = k.pick(OP), m = L < 2 ? k.pick([1, 2]) : k.pick([-2, -1, 1, 2]), b = k.nz(-3, 3), i = k.int(0, 3), math = ineq(k, op, m, b), eff = op;
        if (L === 3) math = k.poly([[-m, 'x'], [1, 'y']]) + ' ' + op + ' ' + k.n(b); if (L === 4) { math = k.poly([[m, 'x'], [-1, 'y']]) + ' ' + op + ' ' + k.n(-b); eff = flipOp(op); }
        var pic = function (o, a, c, n) { return G(k, [{ op: o, m: a, b: c }], n, [], 230); };
        var nm = ['Graph with a ' + (solid(eff) ? 'solid' : 'dashed') + ' line shaded ' + (up(eff) ? 'above' : 'below'), 'Graph with a ' + (solid(eff) ? 'solid' : 'dashed') + ' line shaded ' + (up(eff) ? 'below' : 'above'), 'Graph with a ' + (solid(eff) ? 'dashed' : 'solid') + ' line shaded ' + (up(eff) ? 'above' : 'below'), 'Graph with a different slope, ' + (solid(eff) ? 'solid' : 'dashed') + ' line shaded ' + (up(eff) ? 'above' : 'below')];
        var R = pic(eff, m, b, nm[0]), test = holds(op, L === 4 ? m - (m + b + 1) : L === 3 ? -m + (m + b + 1) : m + b + 1, L === 4 ? -b : L === 3 ? b : m + b) === up(eff);
        return { text: 'Which graph shows this inequality?', math: math, choices: [R, [pic(flipOp(eff), m, b, nm[1]), 'shades the wrong side', 'Test a point such as (0, 0). Should it be shaded?'], L < 3 || i > 1 ? [pic(swapEq(eff), m, b, nm[2]), 'solid or dashed the wrong way', 'A solid line means equal is allowed.'] : [pic(eff, -m, b, nm[3]), 'wrong sign for the slope', 'Check whether the line should go up or down.']], chk: test, key: math,
          steps: (L < 3 ? [] : ['Get y on its own: ' + ineq(k, eff, m, b) + (L === 4 ? '. Multiplying by −1 turns the sign round.' : '.')]).concat(['Draw y = ' + k.poly([m, b]) + ' as a ' + (solid(eff) ? 'solid' : 'dashed') + ' line.', 'Shade ' + (up(eff) ? 'above' : 'below') + ' the line, where y is ' + (up(eff) ? 'greater' : 'less') + '.']) };
      } },
      { id: 'overlap', title: 'Points in the overlap', blurb: 'A solution must satisfy both', make: function (k, L) {
        var A, B, g = 0, inn; do {
          A = { op: k.pick(OP), m: k.pick(L < 2 ? [1, -1, 0] : [1, -1, 2, -2]), b: k.int(-3, 3) }; B = { op: k.pick(OP), m: k.pick(L < 2 ? [1, -1, 0] : [1, -1, 2, -2, 0]), b: k.int(-3, 3) };
          var t = function (q, p) { return holds(q.op, p[1], q.m * p[0] + q.b); }, both = [], one = [], none = [], edge = []; for (var x = -5; x <= 5; x++) for (var y = -5; y <= 5; y++) { var p = [x, y], u = t(A, p), v = t(B, p), on = y === A.m * x + A.b || y === B.m * x + B.b; if (u && v) (on && L > 2 ? both.unshift(p) : both.push(p)); else if (on && (u || v)) edge.push(p); else if (u || v) one.push(p); else none.push(p); }
        } while ((A.m === B.m || both.length < 4 || one.length < 6 || none.length < 2 || edge.length < 1) && g++ < 300);
        inn = k.pick(both); var w1 = k.pick(one), w2 = k.pick(none), w3 = L > 2 ? k.pick(edge) : k.pick(one.filter(function (q) { return q !== w1; }));
        var P = function (q) { return pt(k, q[0], q[1]); }, W = [[P(w1), 'works in only one', 'Test the point in both inequalities. It must make both true.'], [P(w2), 'works in neither', 'Test the point in both inequalities.'], [P(w3), L > 2 ? 'counts a point on a dashed line' : 'works in only one', L > 2 ? 'This point is on a line where equal is not allowed, or fails the other inequality.' : 'Test the point in both inequalities. It must make both true.']];
        var sy = ineq(k, A.op, A.m, A.b) + '<br>' + ineq(k, B.op, B.m, B.b), f = function (q) { return k.n(inn[1]) + ' ' + q.op + ' ' + k.n(q.m * inn[0] + q.b); };
        return { text: 'Which point is a solution of this system?', math: sy, fig: L < 3 ? G(k, [A, B], 'Two shaded regions that overlap', [], 270) : null, choices: ch(P(inn), W), chk: t(A, inn) && t(B, inn) && !(t(A, w1) && t(B, w1)) && !(t(A, w2) && t(B, w2)) && !(t(A, w3) && t(B, w3)), steps: ['A solution must make both inequalities true.', 'Test ' + P(inn) + ' in the first: ' + f(A) + ' is true.', 'In the second: ' + f(B) + ' is true.', 'So ' + P(inn) + ' is in the overlap.'] };
      } },
      { id: 'system-graph', title: 'System from a graph', blurb: 'One inequality for each line', make: function (k, L) {
        var A, B, g = 0; do { A = { op: k.pick(OP), m: k.pick(L < 2 ? [1, 2] : [1, -1, 2, -2]), b: k.int(-3, 3) }; B = { op: k.pick(OP), m: k.pick(L < 2 ? [0, -1] : L < 3 ? [0, 1, -1] : [1, -1, 0, 3, -3, 0.5, -0.5]), b: k.int(-3, 3) }; } while ((A.m === B.m || (B.m === 0 && B.b === 0)) && g++ < 100);
        if (L === 4) { B.m = A.m; do { B.b = k.int(-4, 4); } while (Math.abs(B.b - A.b) < 3); var hi = A.b > B.b ? A : B, lo = A.b > B.b ? B : A, kind = k.int(0, 2), OPT = ['The strip between the lines', 'Everything above the top line', 'Everything below the bottom line', 'No points at all'], idx; hi.op = k.pick(kind === 0 || kind === 2 ? ['<', '≤'] : ['>', '≥']); lo.op = k.pick(kind === 0 || kind === 1 ? ['>', '≥'] : ['<', '≤']); if (k.flip(0.25)) { hi.op = k.pick(['>', '≥']); lo.op = k.pick(['<', '≤']); kind = 3; } idx = kind;
          var tst = function (y) { return holds(hi.op, y, hi.b) && holds(lo.op, y, lo.b); }, v = tst((hi.b + lo.b) / 2) ? 0 : tst(hi.b + 5) ? 1 : tst(lo.b - 5) ? 2 : 3;
          return { text: 'These two lines are parallel. Where are the solutions of the system?', math: ineq(k, A.op, A.m, A.b) + '<br>' + ineq(k, B.op, B.m, B.b), keep: true, ans: idx, chk: OPT[v], choices: OPT.map(function (o, i) { return [o, i === 3 ? 'misses the overlap' : 'picks the wrong region', i === 3 ? 'Sketch both lines and shade each side. The two shaded parts do meet.' : 'Sketch both lines and shade the side for each inequality. Which part is shaded twice?']; }), figAfter: G(k, [A, B], 'The two parallel lines with their shading'), steps: ['The top line is y = ' + r2(k, hi.m, hi.b) + '. The solutions of its inequality are ' + (up(hi.op) ? 'above' : 'below') + ' it.', 'The bottom line is y = ' + r2(k, lo.m, lo.b) + '. The solutions of its inequality are ' + (up(lo.op) ? 'above' : 'below') + ' it.', 'What is shared: ' + OPT[idx].charAt(0).toLowerCase() + OPT[idx].slice(1) + '.'] };
        }
        var S = function (o1, o2) { return ineq(k, o1, A.m, A.b) + ' and ' + ineq(k, o2, B.m, B.b); }, R = S(A.op, B.op), W = [[S(flipOp(A.op), B.op), 'shades the wrong side', 'Look at the darkest part. Is it above or below each line?'], [S(A.op, flipOp(B.op)), 'shades the wrong side', 'Look at the darkest part. Is it above or below each line?'], [L < 3 ? S(flipOp(A.op), flipOp(B.op)) : S(swapEq(A.op), swapEq(B.op)), L < 3 ? 'shades both wrong sides' : 'solid or dashed the wrong way', L < 3 ? 'The overlap is where both shadings meet.' : 'A solid line means equal is allowed. A dashed line means it is not.']];
        var side = function (q) { return (up(q.op) ? 'above' : 'below'); };
        return { text: 'Which system does this graph show? The solutions are in the overlap.', fig: G(k, [A, B], 'Two lines, one blue and one orange, with overlapping shading', [], 280), choices: ch(R, W), chk: R === S(A.op, B.op) && holds(A.op, up(A.op) ? 9 : -9, A.b) && holds(B.op, up(B.op) ? 9 : -9, B.b), steps: ['Blue line: y = ' + r2(k, A.m, A.b) + ', ' + (solid(A.op) ? 'solid' : 'dashed') + ', shaded ' + side(A) + '. So ' + ineq(k, A.op, A.m, A.b) + '.', 'Orange line: y = ' + r2(k, B.m, B.b) + ', ' + (solid(B.op) ? 'solid' : 'dashed') + ', shaded ' + side(B) + '. So ' + ineq(k, B.op, B.m, B.b) + '.', 'The solutions are where both are true.'] };
      } },
      { id: 'constraint', title: 'Write a constraint', blurb: 'At most, at least, no more than', make: function (k, L) {
        var mn = L > 1 && k.flip(), g = k.pick(mn ? MIN : LIM), a = k.int(g.pa[0], g.pa[1]), b = k.int(g.pb[0], g.pb[1]), g0 = 0; while (a === b && g0++ < 9) a++; var c = Math.ceil((a * k.int(4, 9) + b * k.int(4, 9)) / 10) * 10, op = mn ? '≥' : '≤', who = k.name();
        var T = (mn ? who + ' ' + g.v + ' ' + amt(g, c) : g.v + ' ' + amt(g, c)) + '. There are x ' + g.a + ' (' + per(g, a) + ') and y ' + g.b + ' (' + per(g, b) + ').', f = function (p, q, o, r) { return k.poly([[p, 'x'], [q, 'y']]) + ' ' + o + ' ' + r; };
        if (L < 3) { var R = f(a, b, op, c); return { text: T + ' Which inequality fits?', choices: ch(R, [[f(a, b, flipOp(op), c), 'turns the sign round', mn ? 'At least means that much or more.' : 'At most means that much or less.'], [f(b, a, op, c), 'swaps the two rates', 'x counts the ' + g.a + ', so x goes with ' + a + '.'], ['x + y ' + op + ' ' + c, 'counts the items only', 'Multiply each number of items by its own amount.']]), chk: f(a, b, mn ? '≥' : '≤', c), steps: ['The ' + g.a + ' give ' + a + 'x and the ' + g.b + ' give ' + b + 'y.', (mn ? 'At least' : 'At most') + ' ' + c + ' means ' + op + ' ' + c + '.', R] }; }
        // the most (or fewest) y for a given x
        var x = k.int(2, 5), left = c - a * x, h = 0; while (left < b * 2 && h++ < 60) { c += 10; left = c - a * x; }
        T = (mn ? who + ' ' + g.v + ' ' + amt(g, c) : g.v + ' ' + amt(g, c)) + '. There are x ' + g.a + ' (' + per(g, a) + ') and y ' + g.b + ' (' + per(g, b) + ').';
        var v = mn ? Math.ceil(left / b) : Math.floor(left / b), chk = 0; if (mn) while (a * x + b * chk < c) chk++; else while (a * x + b * (chk + 1) <= c) chk++;
        return { text: T + ' If x = ' + x + ', what is the ' + (mn ? 'smallest' : 'largest') + ' whole number y can be?', math: L === 3 ? f(a, b, op, c) : undefined, pre: 'y =', ans: v, chk: chk, wrong: [[mn ? v - 1 : v + 1, 'rounds the wrong way', mn ? 'Rounding down would not reach ' + c + '.' : 'Rounding up would go over ' + c + '.'], [mn ? Math.ceil(c / b) : Math.floor(c / b), 'ignores the first item', 'Take away what the ' + g.a + ' use first.'], [left, 'forgets to divide', 'That is what is left. Divide by ' + b + '.']], steps: [a + ' × ' + x + ' + ' + b + 'y ' + op + ' ' + c, b + 'y ' + op + ' ' + left, 'y ' + op + ' ' + (Number.isInteger(left / b) ? left / b : k.f(left, b) + ', which is about ' + k.round(left / b, 1)), 'The ' + (mn ? 'smallest' : 'largest') + ' whole number is ' + v + '.'] };
      } },
      { id: 'limits', title: 'Two limits at once', blurb: 'Which plans are possible?', make: function (k, L) {
        var g = k.pick(LIM), a = k.int(g.pa[0], g.pa[1]), b = k.int(g.pb[0], g.pb[1]); if (Math.abs(a - b) < 3) { if (a > b) a = b + 3; else b = a + 3; } var big = Math.max(a, b), sm = Math.min(a, b), n = k.int(8, 16), u = k.int(2, n - 3), c, ok = function (x, y) { return x + y <= n && a * x + b * y <= c; };
        if (big === b) u = n - u; c = Math.max(Math.ceil((a * u + b * (n - u)) / 5) * 5, big * 5); var T = g.v + ' ' + amt(g, c) + ' and ' + n + ' items in all. There are x ' + g.a + ' (' + per(g, a) + ') and y ' + g.b + ' (' + per(g, b) + ').', P = function (p) { return p[0] + ' ' + g.a + ', ' + p[1] + ' ' + g.b; };
        if (L < 3) { var good = [], one = [], two = [], bad = []; for (var x = 2; x <= n + 3; x++) for (var y = 2; y <= n + 3; y++) { var i1 = x + y <= n, i2 = a * x + b * y <= c; if (i1 && i2) { if (L === 1 || x + y >= n - 2) good.push([x, y]); } else if (i1) one.push([x, y]); else if (i2) two.push([x, y]); else if (x + y < n + 5) bad.push([x, y]); }
          if (!good.length) good.push([2, 2]); var G0 = k.pick(good), W = []; if (one.length) W.push([P(k.pick(one)), 'checks only the number of items', 'Work out the total for the second limit as well.']); if (two.length) W.push([P(k.pick(two)), 'checks only the total', 'Count the items as well: at most ' + n + '.']); W.push([P(k.pick(bad)), 'breaks both limits', 'Check both limits.']);
          return { text: T + ' Which plan is possible?', choices: ch(P(G0), W), chk: ok(G0[0], G0[1]) && W.length > 1 && !ok(+W[0][0].split(' ')[0], +W[0][0].match(/, (\d+)/)[1]), steps: ['The two limits are x + y ≤ ' + n + ' and ' + k.poly([[a, 'x'], [b, 'y']]) + ' ≤ ' + c + '.', 'Items: ' + G0[0] + ' + ' + G0[1] + ' = ' + (G0[0] + G0[1]) + ', which is at most ' + n + '.', 'Total: ' + a + ' × ' + G0[0] + ' + ' + b + ' × ' + G0[1] + ' = ' + (a * G0[0] + b * G0[1]) + ', which is at most ' + c + '.', 'Both limits hold.'] }; }
        // L3: smaller helper y given; L4: largest number of the bigger item when all n items are used
        if (L === 3) { var x3 = k.int(2, Math.max(2, Math.min(n - 2, Math.floor((c - b) / a)))), m1 = n - x3, m2 = Math.floor((c - a * x3) / b), v = Math.min(m1, m2), cnt = 0; while (ok(x3, cnt + 1)) cnt++;
          return { text: T + ' If there are ' + x3 + ' ' + g.a + ', what is the largest number of ' + g.b + '?', ans: v, chk: cnt, wrong: [[Math.max(m1, m2), 'uses only one limit', 'Find the most for each limit, then take the smaller one.'], [v + 1, 'rounds up past the limit', 'One more would break a limit.']], steps: ['Items: ' + x3 + ' + y ≤ ' + n + ', so y ≤ ' + m1 + '.', 'Total: ' + a * x3 + ' + ' + b + 'y ≤ ' + c + ', so y is at most ' + m2 + '.', 'Both must hold, so the largest y is ' + v + '.'] }; }
        var bn = big === a ? g.a : g.b, sn = big === a ? g.b : g.a, mx = Math.min(n, Math.floor((c - sm * n) / (big - sm))), z = 0; while (z < n && big * (z + 1) + sm * (n - z - 1) <= c) z++;
        return { text: T + ' If exactly ' + n + ' items are used, what is the largest possible number of ' + bn + '?', ans: mx, chk: z, wrong: [[Math.floor(c / big), 'forgets the other items', 'The rest of the ' + n + ' items count towards the total too.'], [mx + 1, 'rounds up past the limit', 'One more would go over ' + c + '.'], [n - mx, 'gives the other item', 'That is the number of ' + sn + '.']], steps: ['Let there be p ' + bn + '. Then there are ' + n + ' − p ' + sn + '.', big + 'p + ' + sm + '(' + n + ' − p) ≤ ' + c, big - sm + 'p ≤ ' + (c - sm * n), 'The largest whole number is p = ' + mx + '.'] };
      } }
    ]
  });
  // a vertical boundary: shading drawn as a band to one side
  function vline(k, a, op) {
    var g = up(op) ? [[a, -6], [6, -6], [6, 6], [a, 6]] : [[-6, -6], [a, -6], [a, 6], [-6, 6]], C = k.fig.C;
    return k.fig.graph({ x: [-6, 6], y: [-6, 6], polys: [{ pts: g, c: '#BFD2F7' }], lines: [{ x: a, dash: !solid(op), c: C.blue }], label: 'A ' + (solid(op) ? 'solid' : 'dashed') + ' vertical line with one side shaded' });
  }
})();
