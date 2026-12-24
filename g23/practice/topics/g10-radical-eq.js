/* Grade 10 topic: radical equations (A-REI.2). Written to curriculum/k10/TOPIC-BRIEF.md. */
(function () {
  function x1(k, h) { return k.poly([1, h]); }
  function lin(k, p, q) { return k.root(k.poly([p, q])); }
  function line(k, l) { return k.fig.table({ rows: l.map(function (t, i) { return [i ? 'Line ' + i : 'Start', t]; }), side: true, label: 'The working, one line at a time' }); }
  // √(px + q) = x − h whose squared form has the roots h + m (true when m > 0) and h + u (true when u > 0)
  function quad(m, u, h) { var r = h + m, p = m + u; return { r: r, s: h + u, p: p, q: m * m - p * r, h: h }; }
  function eqn(k, Q) { return lin(k, Q.p, Q.q) + ' = ' + x1(k, -Q.h); }
  function works(Q, x) { return Q.p * x + Q.q >= 0 && Math.abs(Math.sqrt(Q.p * x + Q.q) - (x - Q.h)) < 1e-9; }
  // a·root + c, or c − a·root
  function co(k, a, rt) { return (a === 1 ? '' : k.n(a)) + rt; }

  var FORM = [
    { t: 'Waves in shallow water travel at v metres per second, where d is the depth in metres.', f: 'v = √{10d}', o: 'v', i: 'd', a: 1, b: 10, out: [5, 10, 15, 20, 25, 30], ou: 'm/s', iu: 'm', on: 'speed', in_: 'depth' },
    { t: 'A stone dropped from h metres lands at v metres per second.', f: 'v = √{20h}', o: 'v', i: 'h', a: 1, b: 20, out: [4, 6, 8, 10, 12, 14, 16, 20], ou: 'm/s', iu: 'm', on: 'speed', in_: 'height' },
    { t: 'A stone falls h metres in t seconds.', f: 't = √{0.2h}', o: 't', i: 'h', a: 1, b: 0.2, out: [1, 2, 3, 4, 5], ou: 's', iu: 'm', on: 'time', in_: 'height' },
    { t: 'A square garden with area A square metres has a diagonal of d metres.', f: 'd = √{2A}', o: 'd', i: 'A', a: 1, b: 2, out: [4, 6, 8, 10, 12, 14, 16, 20], ou: 'm', iu: 'm²', on: 'diagonal', in_: 'area' },
    { t: 'A pendulum L metres long takes T seconds to swing there and back.', f: 'T = 2√{L}', o: 'T', i: 'L', a: 2, b: 1, out: [1, 2, 3, 4, 5, 6], ou: 's', iu: 'm', on: 'time', in_: 'length' },
    { t: 'From a tower h metres high you can see d kilometres out to sea.', f: 'd = 3.6√{h}', o: 'd', i: 'h', a: 3.6, b: 1, out: [7.2, 10.8, 14.4, 18, 21.6, 25.2, 28.8, 36], ou: 'km', iu: 'm', on: 'distance', in_: 'height' },
    { t: 'A car that skids d metres on a wet road was going about s km/h.', f: 's = 10√{d}', o: 's', i: 'd', a: 10, b: 1, out: [20, 30, 40, 50, 60, 70, 80], ou: 'km/h', iu: 'm', on: 'speed', in_: 'skid length' }
  ];

  G23Topic({
    id: 'g10-radical-eq', grade: '10', strand: 'Algebra', standard: 'A-REI.2 (radical)', also: [], title: 'Radical equations', icon: '🌱', after: ['g10-rational-exp', 'g9-equations'],
    skills: [
      { id: 'square', title: 'Square both sides', blurb: '√x = 5, so x = 25', make: function (k, L) {
        var c = k.int(2, L < 3 ? 9 : 8), a = L < 3 ? 1 : k.int(2, 6), b, x, g = 0;
        if (L === 1) { b = k.flip() ? 0 : k.int(1, 6); }
        else if (L === 2) b = k.nz(-12, 12);
        else do { b = k.nz(-12, 12); } while ((L === 3) !== ((c * c - b) % a === 0) && g++ < 200);
        x = (c * c - b) / a; var fr = L === 4;
        return { text: 'Solve the equation.' + (fr ? ' Give an exact answer.' : ''), math: lin(k, a, b) + ' = ' + c, pre: 'x =', ans: x, form: fr ? 'frac' : undefined, chk: c * c / a - b / a,
          wrong: [[(c - b) / a, 'does not square the other side', 'Squaring removes the root, but you must square the number on the other side too.'], [(c * c + b) / a, 'wrong sign when moving a term', 'Do the opposite to both sides to move the number that stands with x.'], [(2 * c - b) / a, 'doubles instead of squaring', c + '² means ' + c + ' × ' + c + '.']].concat(a > 1 ? [[c * c - b, 'forgets to divide', 'That is ' + a + 'x. Divide to find x.']] : []),
          steps: ['Square both sides: ' + k.poly([a, b]) + ' = ' + c + '² = ' + c * c + '.'].concat(b ? [k.poly([a, 0]) + ' = ' + k.n(c * c - b)] : [], a > 1 ? ['x = ' + k.fr(c * c - b, a)] : [], ['Check: ' + k.root(c * c) + ' = ' + c + '.']) };
      } },
      { id: 'isolate', title: 'Get the root alone first', blurb: 'Undo what is outside the root, then square', make: function (k, L) {
        var a = L === 1 ? 1 : k.int(2, 5), r = k.int(1, L < 3 ? 9 : 7), p = L === 4 ? k.int(2, 4) : 1, b = L < 3 ? 0 : k.nz(-9, 9), c = L === 1 ? k.nz(-9, 9) : k.nz(-12, 12), g = 0;
        while (L === 4 && (r * r - b) % p && g++ < 200) { b = k.nz(-9, 9); r = k.int(1, 7); }
        if (L === 4 && (r * r - b) % p) { p = 1; }
        if (L === 4) c = k.int(3, 20);
        var x = (r * r - b) / p, rt = lin(k, p, b), d = L === 4 ? c - a * r : a * r + c;
        var m = L === 4 ? c + ' − ' + co(k, a, rt) + ' = ' + k.n(d) : co(k, a, rt) + ' ' + k.pm(c) + ' = ' + k.n(d);
        return { text: 'Solve the equation.', math: m, pre: 'x =', ans: x, chk: (Math.pow((d - c) / a, 2) - b) / p,
          wrong: [[(r - b) / p, 'forgets to square', 'When the root is alone, square both sides to remove it.'], [(d * d - c * c - b) / p, 'squares before the root is alone', 'Get the root on its own first. Squaring a sum is not squaring each part.'], [(a * a * r * r - b) / p, 'leaves the number outside the root', 'Divide by the number in front of the root before you square.'], [(r * r + b) / p, 'wrong sign when moving a term', 'Do the opposite to both sides to move the number inside the root.']],
          steps: [(L === 4 ? 'Subtract ' + c + ' from both sides: ' + co(k, -a, rt) + ' = ' + k.n(d - c) : (c > 0 ? 'Subtract ' : 'Add ') + Math.abs(c) + (c > 0 ? ' from' : ' to') + ' both sides: ' + co(k, a, rt) + ' = ' + k.n(a * r)) + '.'].concat(a > 1 ? ['Divide by ' + k.n(L === 4 ? -a : a) + ': ' + rt + ' = ' + r + '.'] : [], ['Square both sides: ' + k.poly([p, b]) + ' = ' + r * r + '.'], b || p > 1 ? ['x = ' + k.n(x)] : []) };
      } },
      { id: 'no-solution', title: 'Is there a solution?', blurb: 'A square root is never negative', make: function (k, L) {
        var yes = k.flip(), v = k.int(1, 9), cube = L === 4 && k.flip(0.4), a = L < 3 ? 1 : k.int(2, 5), b = L < 3 ? (L === 1 ? k.int(0, 9) : k.nz(-9, 9)) : k.nz(-9, 9), c = L === 1 ? 0 : k.nz(-12, 12), val = yes ? v : -v, rt, m, d;
        if (cube) { val = -v; yes = true; }
        rt = cube ? k.root(k.poly([1, b]), 3) : lin(k, 1, b);
        if (L === 4) { c = k.int(1, 12); d = c - a * val; m = c + ' − ' + co(k, a, rt) + ' = ' + k.n(d); } else { d = a * val + c; m = co(k, a, rt) + (c ? ' ' + k.pm(c) : '') + ' = ' + k.n(d); }
        var ev = (d - c) / (L === 4 ? -a : a);
        return { text: 'Does this equation have a real solution?', math: m, keep: true, ans: yes ? 0 : 1, chk: cube || ev >= 0 ? 'Yes' : 'No',
          choices: [['Yes', 'gives a square root a negative value', 'Get the root alone. A square root is 0 or more, so it can never equal a negative number.'], ['No', cube ? 'treats a cube root like a square root' : 'does not get the root alone', cube ? 'A cube root can be negative: the cube root of −8 is −2.' : 'Get the root alone before you decide. The sign that matters is the sign of the root, not of the other numbers.']],
          steps: [a > 1 || c ? 'Get the root alone: ' + rt + ' = ' + k.n(val) + '.' : 'The root is already alone, and it equals ' + k.n(val) + '.', cube ? 'A cube root can be negative, because a negative number cubed is negative.' : 'A square root is always 0 or more.', yes ? 'There is a solution: x = ' + k.n((cube ? val * val * val : val * val) - b) + '.' : 'So nothing makes this true: there is no real solution.'] };
      } },
      { id: 'check', title: 'Test for extra solutions', blurb: 'Squaring can add answers that do not work', make: function (k, L) {
        var ty = L < 3 ? k.pick(['one', 'one', 'both']) : k.pick(['one', 'one', 'both', 'neither']), m, u, h, Q, g = 0;
        do { m = k.int(1, 6); u = k.int(1, 6); if (ty === 'one') { if (k.flip(0.3) && L > 2 || m > u) u = -u; else { m = -m; } } if (ty === 'neither') { m = -m; u = -u; } h = L === 1 ? k.int(-3, 3) : k.int(-6, 6); Q = quad(m, u, h); } while ((m === u || m + u === 0 || (L < 3 && Q.p < 0) || (L === 1 && Q.p > 5) || Math.abs(Q.q) > 60) && g++ < 400);
        var A = k.flip() ? [Q.r, Q.s] : [Q.s, Q.r], w = A.map(function (x) { return works(Q, x); }), ans = w[0] && w[1] ? 2 : w[0] ? 0 : w[1] ? 1 : 3, C = ['Only x = ' + k.n(A[0]), 'Only x = ' + k.n(A[1]), 'Both of them', 'Neither of them'];
        function t(x) { var lhs = Math.abs(x - Q.h); return 'x = ' + k.n(x) + ': the left side is ' + k.root(lhs * lhs) + ' = ' + lhs + ' and the right side is ' + k.n(x - Q.h) + '. ' + (works(Q, x) ? 'It works.' : 'It does not work.'); }
        var want = [A[0] - Q.h >= 0, A[1] - Q.h >= 0], c2 = want[0] && want[1] ? 2 : want[0] ? 0 : want[1] ? 1 : 3;
        return { text: 'Squaring both sides gives x = ' + k.n(A[0]) + ' or x = ' + k.n(A[1]) + '. Which of these solve the original equation?', math: eqn(k, Q), keep: true, ans: ans, chk: C[c2],
          choices: C.map(function (c, i) { return [c, i === 2 ? 'keeps an extra solution' : i === 3 ? 'rejects a true solution' : ans === 2 ? 'rejects a true solution' : 'keeps the extra solution', i === 2 ? 'Put each value into the original equation. A square root is never negative.' : 'Test both values in the original equation, not in the squared one.']; }),
          steps: ['Test each value in the original equation.', t(A[0]), t(A[1]), 'Answer: ' + C[ans].toLowerCase().replace('neither of them', 'neither value works') + '.'] };
      } },
      { id: 'quadratic', title: 'Solve and check', blurb: '√(x + 6) = x becomes a quadratic', make: function (k, L) {
        var m, u, h, Q, g = 0;
        do { m = k.int(2, L < 2 ? 8 : 7); u = -k.int(1, 7); h = L === 1 ? 0 : k.nz(-6, 6); Q = quad(m, u, h); } while ((m + u === 0 || (L < 3 && Q.p < 1) || (L === 2 && Q.p > 4) || Q.q === 0 || Math.abs(Q.q) > 70 || (L === 4 && Q.h > 0 && k.flip(0.3))) && g++ < 400);
        var rt = lin(k, Q.p, Q.q), math = L < 4 ? rt + ' = ' + x1(k, -h) : k.flip() || h < 0 ? 'x − ' + rt + ' = ' + k.n(h) : rt + ' ' + k.pm(h) + ' = x', B = -2 * h - Q.p, C = h * h - Q.q;
        var disc = Math.sqrt(B * B - 4 * C);
        return { text: 'Solve the equation. Check your answers and give only the one that works.', math: math, pre: 'x =', ans: Q.r, chk: (-B + disc) / 2,
          wrong: [[Q.s, 'keeps the extra solution', 'That value solves the squared equation, but not the original one. Test both values.'], [-Q.r, 'wrong sign from the factors', 'If (x − 5) is a factor, the solution is 5, not −5.'], [-Q.s, 'wrong sign from the factors', 'If (x + 2) is a factor, the solution is −2, not 2.']],
          steps: [L === 4 ? 'Get the root alone, then square: ' + k.poly([Q.p, Q.q]) + ' = (' + x1(k, -h) + ')².' : 'Square both sides: ' + k.poly([Q.p, Q.q]) + ' = ' + (h ? '(' + x1(k, -h) + ')²' : 'x²') + '.', 'Put everything on one side: ' + k.poly([1, B, C]) + ' = 0.', 'Factor: ' + (Q.s === 0 ? 'x' : '(' + x1(k, -Q.s) + ')') + (Q.r === 0 ? 'x' : '(' + x1(k, -Q.r) + ')') + ' = 0, so x = ' + k.n(Q.r) + ' or x = ' + k.n(Q.s) + '.', 'Check x = ' + k.n(Q.s) + ': the root is ' + -u + ', but it would need to be ' + k.n(u) + '. Reject it.', 'Check x = ' + k.n(Q.r) + ': both sides are ' + m + '. It works.'] };
      } },
      { id: 'two-roots', title: 'Roots on both sides', blurb: '√(3x − 2) = √(x + 8)', make: function (k, L) {
        var r, a, b, c, d, q = 1, g = 0, s;
        if (L === 4) {
          var e, v; c = k.int(1, 4); s = k.int(1, 6); e = k.flip(0.4) ? 0 : k.nz(-5, 5); r = s * s - e; v = (s + c) * (s + c) - r;
          return { text: 'Solve the equation.', math: lin(k, 1, v) + ' = ' + lin(k, 1, e) + ' + ' + c, pre: 'x =', ans: r, chk: Math.pow((v - e - c * c) / (2 * c), 2) - e,
            wrong: [[s, 'forgets the last square', 'That is the value of ' + lin(k, 1, e) + '. Square it, then finish finding x.'], [s * s + e, 'wrong sign when moving a term', 'Do the opposite to both sides to move the number inside the root.'], [Math.pow((v - e) / (2 * c), 2) - e, 'leaves out a square', 'When you square ' + 'a root plus ' + c + ', the ' + c + ' is squared too.']],
            steps: ['Square both sides: ' + k.poly([1, v]) + ' = ' + k.poly([1, e]) + ' + ' + 2 * c + lin(k, 1, e) + ' + ' + c * c + '.', 'The x terms cancel: ' + k.n(v - e - c * c) + ' = ' + 2 * c + lin(k, 1, e) + '.', 'Divide by ' + 2 * c + ': ' + lin(k, 1, e) + ' = ' + s + '.', 'Square again: ' + (e ? k.poly([1, e]) + ' = ' + s * s + ', so ' : '') + 'x = ' + k.n(r) + '.'] };
        }
        do { r = k.nz(-5, 9); if (L === 3) { q = k.int(2, 3); a = 1; b = k.int(-6, 9); c = k.int(1, 8); d = q * q * (r + b) - c * r; } else { a = k.int(2, L < 2 ? 4 : 7); c = L < 2 ? 1 : k.nz(-4, 6); d = k.nz(L < 2 ? 1 : -12, 15); b = c * r + d - a * r; } } while ((a * q * q === c || a * r + b <= 0 || b === 0 || d === 0 || Math.abs(b) > 40 || Math.abs(d) > 60) && g++ < 400);
        var A = q * q * a, B = q * q * b;
        return { text: 'Solve the equation.', math: (q > 1 ? q : '') + lin(k, a, b) + ' = ' + lin(k, c, d), pre: 'x =', ans: r, chk: (d - B) / (A - c),
          wrong: [[k.round((d + B) / (A - c), 6), 'wrong sign when moving a term', 'Do the opposite to both sides to move a number across.'], [-r, 'wrong sign', 'Check the signs when you collect the x terms and the numbers.'], q > 1 ? [q * a === c ? 0 : k.round((d - q * b) / (q * a - c), 6), 'does not square the number in front', 'Square the ' + q + ' as well: (' + q + '√{A})² = ' + q * q + 'A.'] : [k.round((d - B) / (A + c || 1), 6), 'adds the x terms', 'Subtract an x term from both sides, so that x is on one side only.']],
          steps: ['Square both sides: ' + (q > 1 ? q * q + '(' + k.poly([a, b]) + ')' : k.poly([a, b])) + ' = ' + k.poly([c, d]) + '.'].concat(q > 1 ? [k.poly([A, B]) + ' = ' + k.poly([c, d])] : [], [k.poly([A - c, 0]) + ' = ' + k.n(d - B), 'x = ' + k.n(r), 'Check: the numbers under the roots are ' + (a * r + b) + ' and ' + (c * r + d) + ', which are not negative.']) };
      } },
      { id: 'cube', title: 'Cube roots', blurb: 'Cube both sides. Negatives are allowed', make: function (k, L) {
        var c = L < 3 ? k.nz(-5, 5, L < 2 ? 1 : 0) : k.nz(-4, 4), a = L < 3 ? 1 : k.int(2, 4), p = L === 4 ? k.pick([1, 2, 3]) : 1, b = L === 1 ? 0 : k.nz(-9, 9), e = L === 1 ? k.int(0, 6) : L === 2 ? 0 : k.nz(-9, 9), g = 0, c3;
        while (L === 4 && (c * c * c - b) % p && g++ < 200) b = k.nz(-9, 9);
        c3 = c * c * c; var x = (c3 - b) / p, rt = k.root(k.poly([p, b]), 3), d = L === 4 ? e - a * c : a * c + e;
        return { text: 'Solve the equation.', math: (L === 4 ? k.n(e) + ' − ' + co(k, a, rt) : co(k, a, rt) + (e ? ' ' + k.pm(e) : '')) + ' = ' + k.n(d), pre: 'x =', ans: x, chk: (Math.pow((d - e) / (L === 4 ? -a : a), 3) - b) / p,
          wrong: [[(c * c - b) / p, 'squares instead of cubing', 'A cube root is undone by cubing: multiply the number by itself, then by itself again.'], [(-c3 - b) / p, 'wrong sign for the cube', 'A negative number cubed stays negative. A positive number cubed stays positive.'], [(3 * c - b) / p, 'multiplies by 3', 'Cubing is not multiplying by 3: 2³ = 2 × 2 × 2 = 8.'], [(c3 + b) / p, 'wrong sign when moving a term', 'Do the opposite to both sides to move the number inside the root.']],
          steps: [e || a > 1 ? 'Get the root alone: ' + rt + ' = ' + k.n(c) + '.' : 'The cube root is already alone.', 'Cube both sides: ' + k.poly([p, b]) + ' = ' + k.br(c) + '³ = ' + k.n(c3) + '.', p > 1 ? k.poly([p, 0]) + ' = ' + k.n(c3 - b) + ', so x = ' + k.n(x) + '.' : 'x = ' + k.n(x)] };
      } },
      { id: 'formulas', title: 'Formulas with roots', blurb: 'Find the depth from the speed', make: function (k, L) {
        var F = k.pick(L === 2 ? FORM.slice(0, 4) : L === 3 ? FORM.slice(4) : FORM), out = k.pick(F.out), inp = k.round(out * out / (F.a * F.a * F.b), 4), rt = F.b === 1 ? F.i : k.n(F.b) + F.i;
        if (L === 1) return { text: F.t + ' Find the ' + F.on + ' when ' + F.i + ' = ' + k.n(inp) + '.', math: F.f, pre: F.o + ' =', ans: out, unit: F.ou, chk: k.round(F.a * Math.sqrt(F.b) * Math.sqrt(inp), 6),
          wrong: [[k.round(F.a * F.b * inp, 4), 'forgets the square root', 'Work out the number under the root, then take its square root.'], [k.round(F.a * F.b * inp / 2, 4), 'halves instead of taking the root', 'A square root is the number that multiplies by itself, not a half.']], steps: ['Put ' + F.i + ' = ' + k.n(inp) + ' into the formula: ' + F.f.replace(F.b === 1 ? '{' + F.i + '}' : F.i + '}', F.b === 1 ? '{' + k.n(inp) + '}' : ' × ' + k.n(inp) + '}') + '.', 'Take the root: ' + k.root(k.round(F.b * inp, 4)) + ' = ' + k.n(k.round(out / F.a, 4)) + '.', F.o + ' = ' + k.n(out) + ' ' + F.ou] };
        if (L < 4) return { text: F.t + ' Find the ' + F.in_ + ' when ' + F.o + ' = ' + k.n(out) + '.', math: F.f, pre: F.i + ' =', ans: inp, unit: F.iu, chk: k.round(Math.pow(out / F.a, 2) / F.b, 4),
          wrong: [[k.round(out / F.a / F.b, 4), 'forgets to square', 'Square both sides to remove the root.'], [k.round(out * out / F.b, 4), F.a > 1 ? 'leaves the number outside the root' : 'forgets to divide', F.a > 1 ? 'Divide by ' + k.n(F.a) + ' first, so that the root is alone. Then square.' : 'After squaring, divide to find ' + F.i + '.'], [k.round(out * out, 4), 'forgets to divide', 'After squaring, divide to find ' + F.i + '.']].concat([[k.round(F.a * Math.sqrt(F.b * out), 4), 'puts the number in the wrong place', k.n(out) + ' is the value of ' + F.o + ', not of ' + F.i + '.']]),
          steps: [k.n(out) + F.f.slice(1) + '. Get the root alone' + (F.a > 1 ? ' by dividing by ' + k.n(F.a) : '') + ': ' + k.root(rt) + ' = ' + k.n(k.round(out / F.a, 4)) + '.', 'Square both sides: ' + rt + ' = ' + k.n(k.round(out * out / F.a / F.a, 4)) + '.', F.i + ' = ' + k.n(inp) + ' ' + F.iu] };
        var o2 = k.pick(F.out.filter(function (v) { return v !== out; })), lo = Math.min(out, o2), hi = Math.max(out, o2), q = F.a * F.a * F.b, i1 = lo * lo / q, i2 = hi * hi / q, ans = k.round(k.round(i2, 6) - k.round(i1, 6), 4);
        return { text: F.t + ' By how much must the ' + F.in_ + ' grow for ' + F.o + ' to go from ' + k.n(lo) + ' to ' + k.n(hi) + '?', math: F.f, ans: ans, unit: F.iu, chk: k.round((hi - lo) * (hi + lo) / q, 4),
          wrong: [[k.round((hi - lo) * (hi - lo) / q, 4), 'uses the change in the formula', 'Find the ' + F.in_ + ' for each value of ' + F.o + ' first. Then subtract.'], [k.round(i2, 4), 'forgets to subtract', 'That is the new ' + F.in_ + '. The question asks how much it grows.'], [k.round((hi - lo) / F.a / F.b, 4), 'forgets to square', 'Square both sides to remove the root.']],
          steps: ['Make ' + F.i + ' the subject: ' + k.root(rt) + ' = ' + (F.a > 1 ? k.f(F.o, F.a) : F.o) + ', so ' + rt + ' = ' + (F.a > 1 ? '(' + k.f(F.o, F.a) + ')' : F.o) + '².', 'When ' + F.o + ' = ' + k.n(lo) + ', ' + F.i + ' = ' + k.n(k.round(i1, 4)) + '.', 'When ' + F.o + ' = ' + k.n(hi) + ', ' + F.i + ' = ' + k.n(k.round(i2, 4)) + '.', 'The growth is ' + k.n(k.round(i2, 4)) + ' − ' + k.n(k.round(i1, 4)) + ' = ' + k.n(ans) + ' ' + F.iu + '.'] };
      } },
      { id: 'mistake', title: 'Find the mistake', blurb: 'Which line went wrong?', make: function (k, L) {
        var ty = k.pick(L === 1 ? ['noSq', 'sign', 'ok'] : L === 2 ? ['noSq', 'early', 'front', 'sign', 'ok'] : L === 3 ? ['early', 'front', 'expand', 'keep', 'ok'] : ['expand', 'expand', 'keep', 'keep', 'okq']), l, bad, why, ok, c = k.int(3, 9), b = k.int(1, 9), a = k.int(2, 5), Q, x, g = 0, M = k.name();
        if (ty === 'noSq') { x = c - b; if (x === 0) { b += 1; x = c - b; } l = [lin(k, 1, b) + ' = ' + c, k.poly([1, b]) + ' = ' + c, 'x = ' + k.n(x)]; bad = 1; why = 'The left side was squared, but the right side was not. It should be ' + c + '² = ' + c * c + '.'; ok = Math.sqrt(x + b) !== c; }
        if (ty === 'sign') { while ((c * c + b) % a && g++ < 200) { b = k.int(1, 9); a = k.int(2, 5); } x = (c * c + b) / a; l = [lin(k, a, b) + ' = ' + c, k.poly([a, b]) + ' = ' + c * c, k.poly([a, 0]) + ' = ' + (c * c + b), 'x = ' + k.fr(c * c + b, a)]; bad = 2; why = 'To move + ' + b + ', subtract ' + b + ' from both sides. It should be ' + a + 'x = ' + (c * c - b) + '.'; ok = Math.abs(Math.sqrt(a * x + b) - c) > 1e-9; }
        if (ty === 'early') { b = k.int(1, c - 1); x = c * c - b * b; l = ['√{x} + ' + b + ' = ' + c, 'x + ' + b * b + ' = ' + c * c, 'x = ' + x]; bad = 1; why = 'Squaring a sum is not squaring each part. Get the root alone first: √{x} = ' + (c - b) + '.'; ok = Math.abs(Math.sqrt(x) + b - c) > 1e-9; }
        if (ty === 'front') { l = [a + '√{x} = ' + a * c, a + 'x = ' + a * a * c * c, 'x = ' + a * c * c]; bad = 1; why = 'The ' + a + ' must be squared too, or divided away first: √{x} = ' + c + '.'; ok = Math.abs(a * Math.sqrt(a * c * c) - a * c) > 1e-9; }
        if (ty === 'ok') { while ((c * c - b) % a && g++ < 200) { b = k.int(1, 9); a = k.int(2, 5); } x = (c * c - b) / a; l = [lin(k, a, b) + ' = ' + c, k.poly([a, b]) + ' = ' + c * c, k.poly([a, 0]) + ' = ' + (c * c - b), 'x = ' + k.fr(c * c - b, a)]; bad = 0; why = 'Every line follows from the one before, and x = ' + k.fr(c * c - b, a) + ' works in the original equation.'; ok = Math.abs(Math.sqrt(a * x + b) - c) < 1e-9; }
        if (ty === 'expand' || ty === 'keep' || ty === 'okq') {
          do { Q = quad(k.int(2, 7), -k.int(1, 6), k.nz(ty === 'expand' ? 1 : -4, 5)); } while ((Q.p < 1 || Q.q === 0 || Math.abs(Q.q) > 50 || Q.r === 0 || Q.s === 0) && g++ < 400);
          var h = Q.h, P = k.poly([1, -2 * h - Q.p, h * h - Q.q]), first = [eqn(k, Q), k.poly([Q.p, Q.q]) + ' = (' + x1(k, -h) + ')²'];
          if (ty === 'expand') { l = first.concat([k.poly([Q.p, Q.q]) + ' = x² + ' + h * h, '0 = ' + k.poly([1, -Q.p, h * h - Q.q])]); bad = 2; why = '(' + x1(k, -h) + ')² has a middle term: ' + k.poly([1, -2 * h, h * h]) + '.'; ok = -2 * h !== 0; }
          else { l = first.concat(['0 = ' + P, 'x = ' + k.n(Q.r) + ' or x = ' + k.n(Q.s), ty === 'keep' ? 'Both values are solutions.' : 'Only x = ' + k.n(Q.r) + ' is a solution.']); bad = ty === 'keep' ? 4 : 0; why = ty === 'keep' ? 'x = ' + k.n(Q.s) + ' makes the right side ' + k.n(Q.s - h) + ', but a square root is never negative.' : 'x = ' + k.n(Q.s) + ' makes the right side negative, so it is right to reject it.'; ok = works(Q, Q.r) && !works(Q, Q.s); }
        }
        var C = l.slice(1).map(function (t, i) { return ['Line ' + (i + 1), 'blames a correct line', 'That line follows from the line before it. Check what was done to each side.']; }).concat([['There is no mistake', 'misses the mistake', 'Test the answer in the first equation. It does not work, so look for the line that broke the balance.']]);
        return { text: M + ' solved this equation. Which line has the first mistake?', fig: line(k, l), key: l.join('|'), keep: true, choices: C, ans: bad ? bad - 1 : C.length - 1, chk: ok, steps: ['Check each line against the one before it: was the same thing done to both whole sides?', why, bad ? 'The first mistake is in line ' + bad + '.' : 'There is no mistake.'] };
      } }
    ]
  });
})();
