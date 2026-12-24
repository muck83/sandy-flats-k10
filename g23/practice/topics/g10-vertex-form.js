/* Grade 10 topic: vertex form and completing the square (F-IF.8a, A-SSE.3b). Written to curriculum/k10/TOPIC-BRIEF.md. */
(function () {
  function ch(right, wrongs, n) { var seen = {}, out = [right]; seen[right] = 1; wrongs.forEach(function (w) { if (out.length <= (n || 3) && !seen[w[0]]) { seen[w[0]] = 1; out.push(w); } }); return out; }
  // a as a multiplier: '', '−', '3', '−2'
  function co(k, a) { return a === 1 ? '' : a === -1 ? '−' : k.n(a); }
  function sq(k, h) { return h ? '(x ' + k.pm(-h) + ')²' : 'x²'; }
  function vf(k, a, h, v) { return co(k, a) + sq(k, h) + (v ? ' ' + k.pm(v) : ''); }
  function pt(k, x, y) { return '(' + k.n(x) + ', ' + k.n(y) + ')'; }
  function plot(k, a, h, v, o) { o = o || {}; return k.fig.graph({ x: [-6, 6], y: [-6, 6], w: o.w || 300, size: o.w ? 11 : 13, fns: [{ f: function (x) { return a * (x - h) * (x - h) + v; } }], points: o.points || [], label: o.label || 'A parabola on a grid' }); }

  var MAX = [
    { t: function (e) { return 'A ball is thrown up. Its height in metres after t seconds is given below.'; }, f: 'h', x: 't', hi: 'greatest height', when: 'time when it is highest', yu: 'm', xu: 's', a: -5, h: [1, 4], v: [22, 90] },
    { t: function () { return 'A fountain jet lands in a pool. Its height in metres, x metres from the nozzle, is given below.'; }, f: 'h', x: 'x', hi: 'greatest height', when: 'distance from the nozzle to the highest point', yu: 'm', xu: 'm', a: -0.5, h: [2, 5], v: [1, 1], z: true },
    { t: function () { return 'A café sells mugs for x riyals each. Its weekly profit in SAR is given below.'; }, f: 'P', x: 'x', hi: 'greatest profit', when: 'price that gives the greatest profit', yu: 'SAR', xu: 'SAR', a: -2, h: [12, 25], v: [150, 400] },
    { t: function () { return 'A footbridge arch is x metres from the left bank. Its height in metres is given below.'; }, f: 'h', x: 'x', hi: 'greatest height', when: 'distance from the left bank to the top of the arch', yu: 'm', xu: 'm', a: -0.25, h: [4, 9], v: [1, 1], z: true },
    { t: function () { return 'A greenhouse is warmed for x hours. The number of seedlings that sprout is given below.'; }, f: 'N', x: 'x', hi: 'greatest number of seedlings', when: 'number of hours that gives the most seedlings', yu: 'seedlings', xu: 'hours', a: -3, h: [5, 9], v: [120, 300] }
  ], MIN = [
    { t: function () { return 'A workshop makes x lamps a day. The cost of each lamp in SAR is given below.'; }, f: 'C', x: 'x', hi: 'lowest cost of a lamp', when: 'number of lamps that gives the lowest cost', yu: 'SAR', xu: 'lamps', a: 1, h: [8, 20], v: [30, 80] },
    { t: function () { return 'A desert station records the temperature in °C, x hours after midnight. It follows the rule below until noon.'; }, f: 'T', x: 'x', hi: 'lowest temperature', when: 'number of hours after midnight when it is coldest', yu: '°C', xu: 'hours', a: 1, h: [3, 6], v: [2, 12] },
    { t: function () { return 'A cable hangs between two poles. Its height in metres, x metres from the first pole, is given below.'; }, f: 'h', x: 'x', hi: 'lowest height of the cable', when: 'distance from the first pole to the lowest point', yu: 'm', xu: 'm', a: 2, h: [2, 5], v: [4, 9] }
  ];

  G23Topic({
    id: 'g10-vertex-form', grade: '10', strand: 'Functions', standard: 'F-IF.8a', also: ['A-SSE.3b'], title: 'Vertex form and completing the square', icon: '⛰️', after: ['g10-parabolas', 'g10-factoring'],
    skills: [
      { id: 'read', title: 'Read the vertex', blurb: 'y = a(x − h)² + k turns at (h, k)', make: function (k, L) {
        var a = L < 2 ? 1 : k.nz(-4, 4), h = L < 2 ? k.int(1, 9) : k.nz(-9, 9), v = k.nz(-9, 9, h, -h), m, st;
        if (L < 3) m = 'y = ' + vf(k, a, h, v);
        else if (L === 3) m = 'y = ' + k.n(v) + (a < 0 ? ' − ' : ' + ') + (Math.abs(a) === 1 ? '' : Math.abs(a)) + sq(k, h);
        else { var c = k.int(2, 4); h = k.nz(-5, 5); v = k.nz(-9, 9, h, -h); m = 'y = (' + c + 'x ' + k.pm(-c * h) + ')² ' + k.pm(v); st = c + 'x ' + k.pm(-c * h) + ' = 0 when x = ' + k.n(h); }
        return { text: 'Write the coordinates of the vertex of this parabola.', math: m, ans: [h, v], tpl: '(_, _)', chk: [L === 4 ? (c * h) / c : -(-h), v + 0 * a],
          wrong: [[[-h, v], 'wrong sign for h', 'Ask which x makes the bracket equal to 0. That is the x-coordinate.'], [[v, h], 'swaps h and k', 'The number in the bracket gives x. The number outside gives y.'], [[h, -v], 'wrong sign for k', 'The number added outside the bracket is the y-coordinate, with its own sign.']].concat(L === 4 ? [[[c * h, v], 'does not divide by the coefficient of x', 'Solve ' + c + 'x ' + k.pm(-c * h) + ' = 0. You still need to divide by ' + c + '.']] : []),
          steps: ['A square is never negative, so the turn happens where the bracket is 0.', st || (h > 0 ? 'x ' : 'x ') + k.pm(-h) + ' = 0 when x = ' + k.n(h), 'There the squared part is 0, so y = ' + k.n(v), 'Vertex: ' + pt(k, h, v)] };
      } },
      { id: 'range', title: 'Highest or lowest value', blurb: 'The sign of a decides', make: function (k, L) {
        var a = L < 2 ? k.pick([-1, 1]) : k.nz(-5, 5), h = k.nz(-8, 8), v = k.nz(-9, 9, h, -h), up = a > 0, T1 = 'Check the sign of a. Positive opens up and has a lowest point. Negative opens down and has a highest point.', T2 = 'The y-coordinate of the vertex is the highest or lowest value. The x-coordinate only says where.';
        var steps = ['The vertex is ' + pt(k, h, v) + '.', 'a = ' + k.n(a) + ' is ' + (up ? 'positive, so the parabola opens up' : 'negative, so the parabola opens down') + ' and the vertex is the ' + (up ? 'lowest' : 'highest') + ' point.'];
        if (L < 3) return { text: 'Which statement is true for this function?', math: 'f(x) = ' + vf(k, a, h, v), choices: ch((up ? 'Minimum ' : 'Maximum ') + k.n(v) + ', at x = ' + k.n(h), [[(up ? 'Maximum ' : 'Minimum ') + k.n(v) + ', at x = ' + k.n(h), 'mixes up maximum and minimum', T1], [(up ? 'Minimum ' : 'Maximum ') + k.n(h) + ', at x = ' + k.n(v), 'swaps h and k', T2], [(up ? 'Minimum ' : 'Maximum ') + k.n(v) + ', at x = ' + k.n(-h), 'wrong sign for h', 'Ask which x makes the bracket equal to 0.']]),
          chk: (up ? 'Minimum ' : 'Maximum ') + k.n(v) + ', at x = ' + k.n(h), steps: steps.concat('The ' + (up ? 'minimum' : 'maximum') + ' value is ' + k.n(v) + ', when x = ' + k.n(h) + '.') };
        var s = up ? '≥' : '≤', o = up ? '≤' : '≥', std = L === 4 && Math.abs(a) < 4, b = -2 * a * h, c = a * h * h + v, right = 'y ' + s + ' ' + k.n(v);
        return { text: 'What is the range of this function?', math: 'f(x) = ' + (std ? k.poly([a, b, c]) : k.n(v) + (a < 0 ? ' − ' : ' + ') + (Math.abs(a) === 1 ? '' : Math.abs(a)) + sq(k, h)), chk: 'y ' + s + ' ' + k.n(std ? c - b * b / (4 * a) : v),
          choices: ch(right, [['y ' + o + ' ' + k.n(v), 'mixes up maximum and minimum', T1], ['y ' + s + ' ' + k.n(h), 'uses h for the range', T2], ['x ' + s + ' ' + k.n(h), 'gives x values for the range', 'The range is about y values. x can be any number here.'], ['y ' + s + ' ' + k.n(-v), 'wrong sign for k', 'Use the number outside the bracket with its own sign.']].concat(std ? [['y ' + s + ' ' + k.n(c), 'uses the y-intercept', 'The constant is where the graph crosses the y-axis. Complete the square to find the turn.']] : []).slice(std ? 1 : 0)),
          steps: (std ? ['Complete the square: f(x) = ' + vf(k, a, h, v)] : []).concat(steps, 'So the range is ' + right + '.') };
      } },
      { id: 'square', title: 'Make a perfect square', blurb: 'Halve b, then square it', make: function (k, L) {
        var n = 2 * k.int(1, L < 2 ? 15 : 20), d = 1; if (L === 2 && k.flip(0.7)) n = -n; if (L === 3) n = k.pick([-1, 1]) * (2 * k.int(0, 9) + 1); if (L === 4) { d = k.pick([3, 5, 7]); do { n = k.nz(-9, 9); } while (n % d === 0); }
        var bn = n, bd = d, half = bn / (2 * bd), B = d === 1 ? k.poly([1, n, 0]) : 'x² ' + (n < 0 ? '−' : '+') + ' ' + k.f(Math.abs(n), d) + 'x', ab = Math.abs(n) / 2;
        // the other way round: the square is given and the x-term is missing
        if (k.flip(0.4)) { var r = Math.abs(bn) / (2 * bd), R1 = k.fr(Math.abs(bn), 2 * bd), minus = n < 0; return { text: 'Which positive number goes in the box to make a perfect square?' + (L > 3 ? ' Give a fraction in lowest terms.' : ''), math: 'x² ' + (minus ? '−' : '+') + ' □x + ' + k.fr(bn * bn, 4 * bd * bd), ans: 2 * r, form: L > 3 ? 'simplest' : undefined, chk: 2 * Math.sqrt((bn * bn) / (4 * bd * bd)),
          fig: L < 2 ? k.fig.area({ cols: ['x', '?'], rows: ['x', '?'], cells: [['x²', ''], ['', k.n(half * half)]], cw: [3, 2], label: 'A square split into x squared, two blank strips and a corner of area ' + half * half }) : null,
          wrong: [[r, 'forgets to double the root', 'There are two equal strips, so double the square root.'], [r * r / 2, 'halves instead of taking the root', 'Take the square root of the constant, then double it.'], [2 * r * r, 'doubles without taking the root', 'Take the square root of the constant first.']],
          steps: ['The constant is a square: ' + (d === 1 && n % 2 === 0 ? R1 + '²' : '(' + R1 + ')²') + ' = ' + k.fr(bn * bn, 4 * bd * bd), 'The x-term is two equal strips: 2 × ' + R1 + ' = ' + k.fr(Math.abs(bn), bd), 'Check: (x ' + (minus ? '−' : '+') + ' ' + R1 + ')² gives the same first and last terms.'] }; }
        return { text: 'Which number goes in the box to make a perfect square?' + (L > 2 ? ' Give a fraction in lowest terms.' : ''), math: B + ' + □', ans: half * half, form: L > 2 ? 'simplest' : undefined, chk: (bn * bn) / (4 * bd * bd),
          fig: L < 2 ? k.fig.area({ cols: ['x', k.n(ab)], rows: ['x', k.n(ab)], cells: [['x²', k.n(ab) + 'x'], [k.n(ab) + 'x', '?']], cw: [3, 2], label: 'A square split into x squared, two strips of ' + ab + 'x and a missing corner' }) : null,
          wrong: [[half, 'halves but does not square', 'Halving is the first step. Now square that number.'], [(bn * bn) / (bd * bd), 'squares without halving', 'The x-term is shared between two strips, so halve it before you square.'], [-half * half, 'keeps the minus sign', 'A square is never negative.'], [n / d * 2, 'doubles b', 'Halve the number in front of x, then square it.']],
          steps: ['Halve the number in front of x: ' + k.fr(bn, 2 * bd), 'Square it: ' + k.fr(bn * bn, 4 * bd * bd), 'Check: (x ' + (n < 0 ? '−' : '+') + ' ' + k.fr(Math.abs(bn), 2 * bd) + ')² has the x-term ' + (n < 0 ? '−' : '') + (d === 1 ? (Math.abs(n) === 1 ? '' : Math.abs(n)) : k.f(Math.abs(n), d)) + 'x.'] };
      } },
      { id: 'complete', title: 'Complete the square', blurb: 'x² + bx + c in vertex form', make: function (k, L) {
        var h = k.nz(L < 2 ? -5 : -9, L < 2 ? -1 : 9), v = L < 2 ? k.int(1, 9) : k.nz(-12, 12), odd = L > 2 && (L === 3 ? k.flip(0.4) : true), p = -h;
        if (odd) { p = k.pick([-1, 1]) * (2 * k.int(0, L === 3 ? 2 : 4) + 1) / 2; var c0 = k.int(-6, 9); v = c0 - p * p; }
        var c = p * p + v, b = 2 * p, sg = p < 0 ? '−' : '+', ap = Math.abs(p), H = function (x) { return odd ? k.fr(Math.round(4 * x), 4) : k.n(x); };
        return { text: 'Write the function in vertex form.' + (odd ? ' Use fractions or decimals.' : ' The last box can be negative.'), math: 'y = ' + k.poly([1, b, c]), tpl: 'y = (x ' + sg + ' _)² + _', ans: [ap, v], chk: [Math.abs(b) / 2, c - b * b / 4],
          wrong: [[[Math.abs(b), c], 'copies b and c', 'Halve the number in front of x to fill the bracket.'], [[ap, c], 'does not take the square away', 'The bracket already makes ' + H(p * p) + '. Take it away again to keep the function the same.'], [[ap, c + p * p], 'adds the square instead of subtracting', 'You added ' + H(p * p) + ' inside the bracket, so subtract it outside.'], [[ap, c - ap], 'subtracts the half, not its square', 'Subtract the square of the number in the bracket.']],
          steps: ['Half of ' + k.n(b) + ' is ' + H(p) + ', so start with (x ' + sg + ' ' + H(ap) + ')².', 'That expands to ' + (odd ? 'x² ' + sg + ' ' + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'x + ' + H(p * p) : k.poly([1, b, p * p])) + ', so subtract ' + H(p * p) + '.', 'Constant: ' + (c ? k.n(c) : '0') + ' − ' + H(p * p) + ' = ' + H(v), 'y = (x ' + sg + ' ' + H(ap) + ')² ' + (v < 0 ? '−' : '+') + ' ' + H(Math.abs(v))] };
      } },
      { id: 'complete-a', title: 'Complete the square with a ≠ 1', blurb: 'Take a out of the x-terms first', make: function (k, L) {
        var a = L < 2 ? k.int(2, 3) : L < 3 ? k.pick([2, 3, 4, 5]) : k.pick([-1, -2, -3, -4]), p = L < 2 ? k.int(1, 4) : k.nz(-6, 6), v = L < 2 ? k.int(1, 9) : k.nz(-15, 15);
        if (L === 4) { a = k.pick([2, -2, 4, -4]); p = k.pick([-1, 1]) * (2 * k.int(0, 3) + 1) / 2; v = k.int(-9, 9) - a * p * p; }
        var b = 2 * a * p, c = a * p * p + v, sg = p < 0 ? '−' : '+', ap = Math.abs(p), q = a * p * p;
        return { text: 'Write the function in vertex form.' + (L === 4 ? ' Use fractions or decimals.' : ' The last box can be negative.'), math: 'y = ' + k.poly([a, b, c]), tpl: 'y = ' + co(k, a) + '(x ' + sg + ' _)² + _', ans: [ap, v], chk: [Math.abs(b / (2 * a)), c - b * b / (4 * a)],
          wrong: [[[ap, c - p * p], 'forgets to multiply by a', 'The square is inside a bracket multiplied by ' + k.n(a) + ', so the amount to remove is ' + k.n(a) + ' times as big.'], [[Math.abs(b) / 2, v], 'does not take out a first', 'Take out ' + k.n(a) + ' from the x-terms before you halve.'], [[ap, c], 'does not take the square away', 'The bracket adds an extra amount. Take it away again.'], [[ap, c + q], 'wrong sign when balancing', 'The bracket has added ' + k.n(q) + '. To balance, do the opposite.']],
          steps: ['Take out ' + k.n(a) + ' from the first two terms: ' + k.n(a) + '(x² ' + sg + ' ' + (2 * ap === 1 ? '' : 2 * ap) + 'x)' + (c ? ' ' + k.pm(c) : ''), 'Half of ' + k.n(2 * p) + ' is ' + k.n(p) + ', and its square is ' + k.n(p * p) + '.', 'The bracket adds ' + k.n(a) + ' × ' + k.n(p * p) + ' = ' + k.n(q) + ', so the constant is ' + k.n(c) + ' − ' + k.br(q) + ' = ' + k.n(v), 'y = ' + vf(k, a, -p, v)] };
      } },
      { id: 'expand', title: 'Vertex form to standard form', blurb: 'Square the bracket first', make: function (k, L) {
        var a = L < 2 ? 1 : L < 3 ? k.pick([2, 3, -1]) : k.nz(-5, 5, 1), h = L < 2 ? -k.int(1, 6) : k.nz(-7, 7), v = k.nz(-9, 9); if (L === 4) { h = k.pick([-1, 1]) * (k.int(0, 4) + 0.5); a = k.pick([2, -2, 4, -4]); }
        var b = -2 * a * h, c = a * h * h + v, e = k.poly([1, -2 * h, h * h]);
        return { text: 'Write the function in the form y = ax² + bx + c.', math: 'y = ' + (L === 4 ? co(k, a) + '(x ' + (h < 0 ? '+ ' : '− ') + k.f(2 * Math.abs(h), 2) + ')² ' + k.pm(v) : vf(k, a, h, v)), tpl: 'y = _x² + _x + _', ans: [a, b, c], chk: [a, (a * (1 - h) * (1 - h) - a * (1 + h) * (1 + h)) / 2, a * (0 - h) * (0 - h) + v],
          wrong: [[[a, 0, c], 'squares each part only', '(x + n)² means (x + n)(x + n). There is a middle term 2nx.'], [[a, b / 2, c], 'forgets to double the middle term', 'The middle term appears twice: n × x and x × n.'], [[a, -b, c], 'wrong sign on the middle term', 'The middle term has the same sign as the number in the bracket, times a.']].concat(a === 1 ? [] : [[[a, -2 * h, h * h + v], 'multiplies only the first term by a', 'Multiply every term of the squared bracket by a.']]),
          steps: ['Square the bracket: ' + e].concat(a === 1 ? [] : ['Multiply every term by ' + k.n(a) + ': ' + k.poly([a, b, a * h * h])], 'Add the constant: ' + k.n(a * h * h) + ' ' + k.pm(v) + ' = ' + k.n(c), 'y = ' + k.poly([a, b, c])) };
      } },
      { id: 'match', title: 'Equation from a graph', blurb: 'Vertex first, then the direction', make: function (k, L) {
        var a = L < 2 ? 1 : k.pick([-1, 1]), h, v; if (L > 2) a = k.pick([2, -2, 0.5, -0.5]); do { h = k.nz(-3, 3); v = k.nz(-4, 4); } while (Math.abs(h) === Math.abs(v) || a * v > 3);
        var eq = function (a, h, v) { return 'y = ' + (Math.abs(a) === 0.5 ? (a < 0 ? '−' : '') + k.f(1, 2) + sq(k, h) + (v ? ' ' + k.pm(v) : '') : vf(k, a, h, v)); }, a2 = Math.abs(a) === 2 ? a / 4 : a * 4, right = L === 4 ? 'y = ' + (Math.abs(a) === 0.5 ? null : k.poly([a, -2 * a * h, a * h * h + v])) : eq(a, h, v);
        if (L === 4) { a = a < 0 ? -2 : 2; if (k.flip()) a /= 2; right = 'y = ' + k.poly([a, -2 * a * h, a * h * h + v]); }
        var W = L === 4 ? [['y = ' + k.poly([a, 2 * a * h, a * h * h + v]), 'wrong sign for h', 'Put x = ' + k.n(h) + ' into your equation. Does it give y = ' + k.n(v) + '?'], ['y = ' + k.poly([-a, 2 * a * h, -a * h * h + v]), 'wrong direction', 'Check whether the parabola opens up or down.'], ['y = ' + k.poly([a, -2 * a * h, v]), 'uses k as the constant', 'The constant is where the graph crosses the y-axis, not the height of the vertex.']]
          : [[eq(a, -h, v), 'wrong sign for h', 'Put x = ' + k.n(h) + ' into your equation. The bracket should be 0 at the vertex.'], L < 3 ? [eq(-a, h, v), 'wrong direction', 'Check whether the parabola opens up or down.'] : [eq(a2, h, v), 'wrong width', 'Go 2 across from the vertex. The graph moves 4a up or down.'], [eq(a, v, h), 'swaps h and k', 'The x-coordinate of the vertex goes in the bracket.']];
        return { text: 'Which equation matches the graph?', fig: plot(k, a, h, v, { points: [{ x: h, y: v, c: k.fig.C.blue }], label: 'A parabola that opens ' + (a > 0 ? 'up' : 'down') + ' with its turning point marked at ' + pt(k, h, v) }), choices: ch(right, W), chk: L === 4 ? 'y = ' + k.poly([a, -2 * h * a, v + h * h * a]) : eq(a, h, v),
          steps: ['The vertex is ' + pt(k, h, v) + ', so the bracket is ' + sq(k, h) + ' and the constant outside is ' + k.n(v) + '.', 'From the vertex, 2 across takes the graph ' + k.n(Math.abs(4 * a)) + (a > 0 ? ' up' : ' down') + ', so 4a = ' + k.n(4 * a) + ' and a = ' + k.n(a) + '.'].concat(L === 4 ? ['In vertex form: y = ' + vf(k, a, h, v), 'Expanded: ' + right] : [right]) };
      } },
      { id: 'write', title: 'From a vertex and a point', blurb: 'Put the point in to find a', make: function (k, L) {
        var h, v, a, d, x, y, n = 1, D = 1, g = 0;
        do { h = k.nz(-5, 5); v = k.nz(-5, 5); a = L < 2 ? k.int(1, 4) : k.nz(-5, 5); d = L < 2 ? 1 : k.pick([-3, -2, -1, 1, 2, 3]); if (L > 2) { D = k.pick(L === 3 ? [2] : [3, 4]); d = L === 3 ? 2 * k.pick([-1, 1]) : D === 3 ? k.pick([-3, 3]) : k.pick([-2, 2]); do { n = k.nz(-5, 5); } while (n % D === 0); a = n / D; } x = h + d; y = a * d * d + v; } while (y !== Math.round(y) || (L === 1 && y > 6) || y === v || g++ > 400);
        var tplH = '(x ' + k.pm(-h) + ')² ' + k.pm(v), frac = L > 2;
        return { text: 'A parabola has its vertex at ' + pt(k, h, v) + ' and passes through ' + pt(k, x, y) + '. Find a.' + (frac ? ' Give a fraction in lowest terms.' : ''), fig: L < 2 ? plot(k, a, h, v, { points: [{ x: h, y: v, c: k.fig.C.blue }, { x: x, y: y }], label: 'A parabola with its vertex and one other point marked' }) : null, math: 'y = a' + tplH, ans: a, form: frac ? 'simplest' : undefined, pre: 'a =', chk: (y - v) / ((x - h) * (x - h)),
          wrong: [[(y - v) / d, 'forgets to square the bracket', 'Square the bracket before you divide.'], [(y + v) / (d * d), 'wrong sign when moving k', 'Undo the constant: take ' + k.n(v) + ' away from y.'], [y - v, 'does not divide by the square', 'That is a × ' + d * d + '. Divide to find a.'], [d * d / (y - v), 'divides the wrong way round', 'Divide the change in y by the square.']],
          steps: ['Put x = ' + k.n(x) + ' and y = ' + k.n(y) + ' into the equation: ' + k.n(y) + ' = a(' + k.n(d) + ')² ' + k.pm(v), k.n(y) + ' ' + k.pm(-v) + ' = ' + (d * d === 1 ? '' : d * d) + 'a, so ' + (d * d === 1 ? '' : d * d) + 'a = ' + k.n(y - v), 'a = ' + k.fr(y - v, d * d)] };
      } },
      { id: 'story', title: 'Greatest and least in stories', blurb: 'What the vertex means in real life', make: function (k, L) {
        var S = k.pick(L < 3 ? MAX : MAX.concat(MIN)), a = S.a, h = k.int(S.h[0], S.h[1]), v = k.int(S.v[0], S.v[1]); if (S.z) v = -a * h * h; if (S.a === -5) v = 5 * h * h + k.int(1, 9); var ask = L === 2 ? 'v' : L === 1 ? k.pick(['v', 'h']) : k.pick(['v', 'h', 'v']); if (L === 4) { h += 0.5; v = S.z ? -a * h * h : S.a === -5 ? 5 * h * h + k.int(1, 9) : v + Math.abs(a) * 0.25; }
        var b = -2 * a * h, c = k.round(a * h * h + v, 4), std = k.poly([a, b, c], S.x), ver = co(k, a) + '(' + S.x + ' ' + k.pm(-h) + ')² ' + k.pm(v), ans = ask === 'v' ? v : h, un = ask === 'v' ? S.yu : S.xu;
        return { text: S.t() + ' Find the ' + (ask === 'v' ? S.hi : S.when) + '.', math: S.f + '(' + S.x + ') = ' + (L < 2 ? ver : std), ans: ans, unit: un, chk: ask === 'v' ? c - b * b / (4 * a) : -b / (2 * a),
          wrong: [[ask === 'v' ? h : v, 'gives the other coordinate', 'The vertex has two parts. Check which one the question asks for.']].concat(L < 2 ? [[-ans, 'wrong sign', 'Ask what makes the bracket equal to 0.']] : [[c, 'uses the constant', 'The constant is the value at ' + S.x + ' = 0. You need the turning point.'], [Math.abs(b), 'uses the coefficient of ' + S.x, 'Complete the square, or use ' + S.x + ' = −b ÷ (2a), to reach the vertex.']]),
          steps: (L < 2 ? [] : ['Complete the square: ' + S.f + '(' + S.x + ') = ' + ver]).concat('The vertex is ' + pt(k, h, v) + ', and the graph opens ' + (a < 0 ? 'down, so this is the highest point.' : 'up, so this is the lowest point.'), 'The ' + S.when + ' is ' + k.n(h) + ' ' + S.xu + '.', 'The ' + S.hi + ' is ' + k.n(v) + ' ' + S.yu + '.') };
      } },
      { id: 'mistake', title: 'Find the mistake', blurb: 'Check each line of the working', make: function (k, L) {
        var a = L < 3 ? 1 : k.pick([2, 3, 4, -2, -3]), p = L < 2 ? k.int(2, 7) : k.nz(-7, 7, 1, -1), c = k.nz(-9, 15), b = 2 * a * p, kind = k.pick(L < 3 ? [2, 3, 4] : [1, 2, 3, 4]), nm = k.name(), X = 'x² ' + k.pm(2 * p) + 'x', O = a === 1 ? '' : k.n(a), P = p * p, sg = k.pm(p), fin;
        // lines: 1 take out a (or group), 2 add and subtract the square, 3 factor and multiply out, 4 tidy the constant
        var bad = 0, l1 = O + '(' + X + ') ' + k.pm(c), l2, l3, l4, q = P, amt = a * P, out;
        if (kind === 1) { bad = 1; l1 = O + '(x² ' + k.pm(b) + 'x) ' + k.pm(c); q = (b / 2) * (b / 2); l2 = O + '(x² ' + k.pm(b) + 'x + ' + q + ' − ' + q + ') ' + k.pm(c); amt = a * q; l3 = O + '(x ' + k.pm(b / 2) + ')² ' + k.pm(-amt) + ' ' + k.pm(c); }
        else {
          if (kind === 2) { bad = 2; q = Math.abs(p) * 2 === P ? P * 4 : Math.abs(p) * 2; }
          l2 = O + '(' + X + ' + ' + q + ' − ' + q + ') ' + k.pm(c); amt = a * q; if (kind === 3) { bad = 3; if (a === 1) sg = k.pm(-p); else amt = q; }
          l3 = O + '(x ' + sg + ')² ' + k.pm(-amt) + ' ' + k.pm(c);
        }
        fin = c - amt; if (kind === 4) { bad = 4; fin = c + amt; } out = kind === 1 ? k.pm(b / 2) : sg; l4 = O + '(x ' + out + ')²' + (fin ? ' ' + k.pm(fin) : '');
        var WHY = { 1: 'Taking ' + k.n(a) + ' out of ' + k.n(b) + 'x leaves ' + k.n(2 * p) + 'x, not ' + k.n(b) + 'x.', 2: 'Half of ' + k.n(2 * p) + ' is ' + k.n(p) + ', and ' + k.br(p) + '² is ' + P + ', not ' + q + '.', 3: a === 1 ? 'The bracket must keep the sign of the x-term: (x ' + k.pm(p) + ')².' : 'The −' + q + ' inside the bracket is multiplied by ' + k.n(a) + ' when it comes out.', 4: 'The last two numbers make ' + k.n(c - amt) + ', not ' + k.n(fin) + '.' };
        var tip = 'That line follows correctly from the one before it. Test each line by expanding it.', tr = function (i) { return ['Line ' + i, 'accepts or blames the wrong line', tip]; };
        return { text: nm + ' writes a function in vertex form. Which line has the first mistake?', math: 'y = ' + k.poly([a, b, c]), key: [a, b, c, kind].join(), fig: k.fig.table({ side: true, head: ['Line', 'y ='], rows: [['1', l1], ['2', l2], ['3', l3], ['4', l4]], label: 'Four lines of working' }), keep: true, ans: bad - 1, choices: [tr(1), tr(2), tr(3), tr(4)], chk: 'Line ' + [0, 1, 2, 3, 4][kind],
          steps: ['Check each line against the one before it.', 'Line ' + bad + ' goes wrong. ' + WHY[bad], 'Correct vertex form: y = ' + vf(k, a, -p, c - a * P)] };
      } }
    ]
  });
})();
