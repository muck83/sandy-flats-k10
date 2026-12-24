/* Grade 9 topic: rigid transformations (G-CO.2, G-CO.3, G-CO.4, G-CO.5). Written to curriculum/k10/TOPIC-BRIEF.md. */
(function () {
  // the right choice first, then up to n wrong ones, dropping repeats
  function ch(right, wrongs, n) { var seen = {}, out = [right]; seen[right] = 1; wrongs.forEach(function (w) { if (w && out.length <= (n || 3) && !seen[w[0]]) { seen[w[0]] = 1; out.push(w); } }); return out; }
  function pt(k, p) { return '(' + k.n(p[0]) + ', ' + k.n(p[1]) + ')'; }
  function vec(k, v) { return '⟨' + k.n(v[0]) + ', ' + k.n(v[1]) + '⟩'; }
  function same(a, b) { return a[0] === b[0] && a[1] === b[1]; }
  function point(k, m) { var a = k.nz(-m, m), b = k.nz(-m, m, a, -a); return [a, b]; }
  // the transformations about the origin and the axes: t (an instruction), r (the rule), f
  var D = {
    rx: { t: 'reflect in the x-axis', n: 'a reflection in the x-axis', r: '(x, y) → (x, −y)', f: function (p) { return [p[0], -p[1] + 0]; }, why: 'keeps x and changes the sign of y' },
    ry: { t: 'reflect in the y-axis', n: 'a reflection in the y-axis', r: '(x, y) → (−x, y)', f: function (p) { return [-p[0] + 0, p[1]]; }, why: 'changes the sign of x and keeps y' },
    yx: { t: 'reflect in y = x', n: 'a reflection in y = x', r: '(x, y) → (y, x)', f: function (p) { return [p[1], p[0]]; }, why: 'swaps x and y' },
    yn: { t: 'reflect in y = −x', n: 'a reflection in y = −x', r: '(x, y) → (−y, −x)', f: function (p) { return [-p[1] + 0, -p[0] + 0]; }, why: 'swaps x and y and changes both signs' },
    r1: { t: 'rotate 90° anticlockwise about the origin', s: 'rotate 90° anticlockwise about O', n: 'a 90° anticlockwise rotation about O', r: '(x, y) → (−y, x)', f: function (p) { return [-p[1] + 0, p[0]]; }, why: 'swaps x and y, then changes the sign of the new x' },
    r2: { t: 'rotate 180° about the origin', s: 'rotate 180° about O', n: 'a 180° rotation about O', r: '(x, y) → (−x, −y)', f: function (p) { return [-p[0] + 0, -p[1] + 0]; }, why: 'changes both signs' },
    r3: { t: 'rotate 90° clockwise about the origin', s: 'rotate 90° clockwise about O', n: 'a 90° clockwise rotation about O', r: '(x, y) → (y, −x)', f: function (p) { return [p[1], -p[0] + 0]; }, why: 'swaps x and y, then changes the sign of the new y' }
  };
  var KEYS = ['rx', 'ry', 'yx', 'yn', 'r1', 'r2', 'r3'];
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function short(d) { return d.s || d.t; }
  function grid(k, o) { o.x = o.y = [-6, 6]; return k.fig.graph(o); }
  function one(k, p, what) { return grid(k, { points: [{ x: p[0], y: p[1], label: what || 'P', at: (p[1] < 0 ? 's' : 'n') + (p[0] < 0 ? 'w' : 'e') }], label: 'Point ' + (what || 'P') + ' at ' + pt(k, p) + ' on a grid from −6 to 6' }); }
  function move(k, v) { var a = []; if (v[0]) a.push(Math.abs(v[0]) + (v[0] > 0 ? ' right' : ' left')); if (v[1]) a.push(Math.abs(v[1]) + (v[1] > 0 ? ' up' : ' down')); return a.join(' and '); }
  function tr(v) { return function (p) { return [p[0] + v[0], p[1] + v[1]]; }; }
  function lineRef(ax, h) { return ax === 'x' ? function (p) { return [2 * h - p[0], p[1]]; } : function (p) { return [p[0], 2 * h - p[1]]; }; }
  // a right triangle with unequal legs and its image, both on the grid and not overlapping; make() gives { f, ... }
  function pair(k, make) {
    for (var g = 0; g < 400; g++) {
      var p = k.pick([[2, 3], [3, 2], [2, 4], [4, 2], [3, 1], [1, 3]]), sx = k.pick([1, -1]), sy = k.pick([1, -1]), a = [k.int(-5, 5), k.int(-5, 5)], S = [a, [a[0] + sx * p[0], a[1]], [a[0], a[1] + sy * p[1]]], m = make(), I = S.map(m.f), all = S.concat(I);
      if (all.some(function (q) { return Math.abs(q[0]) > 5 || Math.abs(q[1]) > 5 || !q[0] || !q[1]; })) continue;
      var b = function (P, i) { var l = P.map(function (q) { return q[i]; }); return [Math.min.apply(0, l), Math.max.apply(0, l)]; }, gap = [0, 1].some(function (i) { var u = b(S, i), v = b(I, i); return u[1] < v[0] || v[1] < u[0]; });
      if (gap) return { S: S, I: I, m: m };
    }
    return { S: [[1, 1], [4, 1], [1, 3]], I: [[1, 1], [4, 1], [1, 3]].map(D.ry.f), m: { f: D.ry.f, t: D.ry.t, w: D.ry } };
  }
  function pairFig(k, q) { return grid(k, { polys: [{ pts: q.S, label: ['A', 'B', 'C'] }, { pts: q.I, label: ['A′', 'B′', 'C′'] }], label: 'Triangle ABC with vertices ' + q.S.map(function (p) { return pt(k, p); }).join(', ') + ' and its image A′B′C′ with vertices ' + q.I.map(function (p) { return pt(k, p); }).join(', ') }); }
  function agrees(S, I, f) { return S.every(function (p, i) { return same(f(p), I[i]); }); }
  function ngon(n) { var p = []; for (var i = 0; i < n; i++) { var a = Math.PI / 2 + Math.PI / n * (n % 2 ? 0 : 1) + 2 * Math.PI * i / n; p.push([Math.cos(a), Math.sin(a)]); } return p; }
  var NG = { 3: 'equilateral triangle', 4: 'square', 5: 'regular pentagon', 6: 'regular hexagon', 7: 'regular heptagon', 8: 'regular octagon', 9: 'regular nonagon', 10: 'regular decagon' };
  var ASN = [
    ['A translation keeps every angle the same size.', 0, 'A translation slides the whole figure without turning or stretching it.', 'Angles do not change under any rigid motion.'],
    ['A reflection changes the length of a segment.', 2, 'A reflection is a rigid motion.', 'Every rigid motion keeps lengths the same, so this cannot happen.'],
    ['A rotation maps a line to a line parallel to it.', 1, 'A 180° rotation about a point off the line gives a parallel line.', 'A 90° rotation gives a perpendicular line instead.'],
    ['A translation by a non-zero vector leaves some point where it was.', 2, 'Every point moves by the same vector.', 'The vector is not zero, so no point stays still.'],
    ['A reflection leaves the points on the mirror line where they are.', 0, 'A point on the mirror line is 0 units from it.', 'Its image is also 0 units from the line, so it does not move.'],
    ['Two reflections, one after the other, give a translation.', 1, 'Two reflections in parallel lines give a translation.', 'Two reflections in lines that cross give a rotation.'],
    ['A reflection reverses the order of the vertices of a triangle from clockwise to anticlockwise.', 0, 'A mirror image has the opposite orientation.', 'Clockwise becomes anticlockwise and the other way round.'],
    ['A rotation reverses the order of the vertices from clockwise to anticlockwise.', 2, 'A rotation turns the figure without flipping it.', 'The order of the vertices stays the same.'],
    ['A rotation about the origin moves the origin.', 2, 'The centre of a rotation is 0 units from itself.', 'Turning cannot move the centre.'],
    ['Under a reflection, the mirror line is the perpendicular bisector of the segment from P to P′ (P not on the line).', 0, 'P and P′ are the same distance from the mirror line.', 'The segment PP′ meets the mirror line at a right angle, so the line bisects it at 90°.'],
    ['The image of a triangle after a reflection is in a different place from the triangle.', 1, 'Usually the image is somewhere else.', 'An isosceles triangle reflected in its own line of symmetry lands on itself.'],
    ['A translation maps a segment to a parallel segment of equal length, or to a segment on the same line.', 0, 'Every point moves the same distance in the same direction.', 'So the direction and the length of the segment stay the same.'],
    ['A 90° rotation about O and a 90° rotation the other way move P (not at O) to the same point.', 2, 'The two images of P are on opposite sides of O.', 'They are 180° apart, so they are different points.'],
    ['Changing the order of two transformations changes the final image.', 1, 'For two translations the order makes no difference.', 'For a reflection in the x-axis and a 90° rotation about O, it does.'],
    ['A 180° rotation about O gives the same image as a reflection in the x-axis followed by a reflection in the y-axis.', 0, 'The first reflection changes the sign of y and the second changes the sign of x.', 'Both signs change, which is what a 180° rotation does.'],
    ['Under a rotation about O, the distance from P to O equals the distance from P′ to O.', 0, 'P moves along a circle with centre O.', 'Every point on that circle is the same distance from O.'],
    ['A rigid motion maps a triangle to a triangle with a larger area.', 2, 'All sides and angles stay the same.', 'So the area stays the same too.']
  ];

  G23Topic({
    id: 'g9-rigid', grade: '9', strand: 'Geometry', standard: 'G-CO.5', also: ['G-CO.2', 'G-CO.3', 'G-CO.4'], title: 'Rigid transformations', icon: '🪞', after: ['g6-coordinate'],
    skills: [
      { id: 'translate', title: 'Translate by a vector', blurb: 'P moves by ⟨3, −2⟩. Where does it land?', make: function (k, L) {
        var m = L < 2 ? 4 : L < 3 ? 6 : 12, p = [k.nz(-m, m), k.nz(-m, m)], v = [k.nz(-m, m), k.nz(-m, m)], q; if (L === 1) { v = [k.pick([1, 2, 3]) * (p[0] > 0 ? -1 : 1), k.pick([1, 2, 3]) * (p[1] > 0 ? -1 : 1)]; if (k.flip()) v = [v[0], -v[1]]; if (Math.abs(p[1] + v[1]) > 6) v[1] = -v[1]; }
        q = tr(v)(p);
        if (L < 3) return { text: 'Translate P' + pt(k, p) + ' by the vector ' + vec(k, v) + '. What are the coordinates of P′?', fig: L < 2 ? one(k, p) : null, tpl: '(_, _)', ans: q, chk: [-(-p[0] - v[0]), -(-p[1] - v[1])],
          wrong: [[[p[0] - v[0], p[1] - v[1]], 'moves the opposite way', 'Add each part of the vector to the coordinate. A positive first part moves right.'], [[p[0] + v[1], p[1] + v[0]], 'swaps the parts of the vector', 'The first part of the vector changes x and the second part changes y.'], [[p[0] + v[0], p[1] - v[1]], 'wrong direction for y', 'A positive second part moves up and a negative one moves down.']],
          steps: ['The vector ' + vec(k, v) + ' means ' + move(k, v) + '.', 'x: ' + k.n(p[0]) + ' ' + k.pm(v[0]) + ' = ' + k.n(q[0]), 'y: ' + k.n(p[1]) + ' ' + k.pm(v[1]) + ' = ' + k.n(q[1])] };
        if (L === 3) return { text: 'After a translation by ' + vec(k, v) + ', the image is P′' + pt(k, q) + '. Where was P?', tpl: '(_, _)', ans: p, chk: [-(v[0] - q[0]), -(v[1] - q[1])],
          wrong: [[[q[0] + v[0], q[1] + v[1]], 'translates again', 'P′ is already the image. Go back by subtracting the vector.'], [[-p[0], -p[1]], 'subtracts the wrong way round', 'Start from P′ and subtract the vector.']],
          steps: ['Undo the translation: subtract the vector from the image.', 'x: ' + k.n(q[0]) + ' ' + k.pm(-v[0]) + ' = ' + k.n(p[0]), 'y: ' + k.n(q[1]) + ' ' + k.pm(-v[1]) + ' = ' + k.n(p[1])] };
        var b = [k.nz(-9, 9, p[0]), k.nz(-9, 9, p[1])], c = tr(v)(b);
        return { text: 'A translation maps A' + pt(k, p) + ' to A′' + pt(k, q) + '. Where does it map B' + pt(k, b) + '?', tpl: '(_, _)', ans: c, chk: [b[0] - p[0] + q[0], b[1] - p[1] + q[1]],
          wrong: [[[b[0] - v[0], b[1] - v[1]], 'moves the opposite way', 'The vector is A′ minus A. Add it to B.'], [q, 'gives the image of A', 'Find the vector from A to A′, then use it on B.'], [[b[0] + q[0], b[1] + q[1]], 'adds A′ instead of the vector', 'The vector is the change from A to A′, not the point A′.']],
          steps: ['Vector from A to A′: ' + vec(k, v) + '.', 'Every point moves by the same vector.', 'x: ' + k.n(b[0]) + ' ' + k.pm(v[0]) + ' = ' + k.n(c[0]), 'y: ' + k.n(b[1]) + ' ' + k.pm(v[1]) + ' = ' + k.n(c[1])] };
      } },
      { id: 'vector', title: 'Find the translation vector', blurb: 'Read the move from A to A′', make: function (k, L) {
        var S, I, v, fig = null, i = 0, n;
        if (L < 3) { var q = pair(k, function () { var w = [k.nz(-8, 8), k.nz(-8, 8)]; if (L === 1 && k.flip(0.3)) w[k.int(0, 1)] = 0; return { f: tr(w), v: w }; }); S = q.S; I = q.I; v = [I[0][0] - S[0][0], I[0][1] - S[0][1]]; fig = pairFig(k, q); }
        else { v = [k.nz(-14, 14), k.nz(-14, 14, 0)]; S = [[k.nz(-9, 9), k.nz(-9, 9)]]; I = [tr(v)(S[0])]; }
        var back = L === 2 && k.flip(), a = v; if (L === 4) back = true; n = back ? [-v[0] + 0, -v[1] + 0] : a;
        var text = L < 3 ? (back ? 'Which vector translates triangle A′B′C′ back to triangle ABC?' : 'Which vector translates triangle ABC to triangle A′B′C′?') : L === 3 ? 'A translation maps P' + pt(k, S[0]) + ' to P′' + pt(k, I[0]) + '. What is the vector?' : 'A drone flies from ' + pt(k, S[0]) + ' in a straight line to ' + pt(k, I[0]) + '. Which vector takes it straight back?';
        return { text: text, fig: fig, tpl: '⟨ _ , _ ⟩', ans: n, chk: back ? [S[0][0] - I[0][0], S[0][1] - I[0][1]] : [I[0][0] - S[0][0], I[0][1] - S[0][1]],
          wrong: [[[-n[0], -n[1]], 'goes the wrong way', 'Subtract the start from the end: end minus start.'], [[n[1], n[0]], 'swaps the parts of the vector', 'The first part is the change in x and the second is the change in y.'], [[S[0][0] + I[0][0], S[0][1] + I[0][1]], 'adds the coordinates', 'A change is a difference. Subtract the start from the end.']],
          steps: ['Choose one point and its partner: ' + (back ? 'start ' + pt(k, I[0]) + ', end ' + pt(k, S[0]) : 'start ' + pt(k, S[0]) + ', end ' + pt(k, I[0])) + '.', 'Change in x: ' + (back ? k.n(S[0][0]) + ' − ' + k.br(I[0][0]) : k.n(I[0][0]) + ' − ' + k.br(S[0][0])) + ' = ' + k.n(n[0]), 'Change in y: ' + (back ? k.n(S[0][1]) + ' − ' + k.br(I[0][1]) : k.n(I[0][1]) + ' − ' + k.br(S[0][1])) + ' = ' + k.n(n[1])] };
      } },
      { id: 'axes', title: 'Reflect in the axes', blurb: 'Which sign changes?', make: function (k, L) {
        var id = k.pick(['rx', 'ry']), d = D[id], o = D[id === 'rx' ? 'ry' : 'rx'], p = point(k, L < 2 ? 5 : L < 3 ? 9 : 15), q = d.f(p), ax = id === 'rx' ? 'x-axis' : 'y-axis';
        if (L < 3) return { text: 'Reflect P' + pt(k, p) + ' in the ' + ax + '. What are the coordinates of P′?', fig: L < 2 ? one(k, p) : null, tpl: '(_, _)', ans: q, chk: id === 'rx' ? [p[0], p[1] - 2 * p[1]] : [p[0] - 2 * p[0], p[1]],
          wrong: [[o.f(p), 'reflects in the other axis', 'The mirror is the ' + ax + '. A point moves straight across it.'], [D.r2.f(p), 'changes both signs', 'Only one coordinate changes sign in one reflection.'], [D.yx.f(p), 'swaps the coordinates', 'Swapping happens in the line y = x, not in an axis.']],
          steps: ['The mirror line is the ' + ax + ', so the point moves straight across it.', 'A reflection in the ' + ax + ' ' + d.why + '.', 'P′ is ' + pt(k, q) + '.'] };
        if (L === 3) { var both = k.flip(0.35), r = both ? D.r2.f(p) : q; if (both) return { text: 'P' + pt(k, p) + ' is reflected in the x-axis, and then the image is reflected in the y-axis. Where does it end?', tpl: '(_, _)', ans: r, chk: [0 - p[0], 0 - p[1]], wrong: [[D.rx.f(p), 'does only one reflection', 'Reflect the image again, this time in the y-axis.'], [D.ry.f(p), 'does only one reflection', 'Start with the x-axis, then use the y-axis.']], steps: ['Reflect in the x-axis: ' + pt(k, D.rx.f(p)) + '.', 'Reflect that in the y-axis: ' + pt(k, r) + '.'] };
          return { text: 'After a reflection in the ' + ax + ', the image is P′' + pt(k, q) + '. Where was P?', tpl: '(_, _)', ans: p, chk: d.f(q), wrong: [[o.f(q), 'reflects in the other axis', 'Reflect back in the same mirror line, the ' + ax + '.'], [q, 'gives the image again', 'P is on the other side of the ' + ax + '.']], steps: ['A second reflection in the same line takes the image back.', 'Reflecting in the ' + ax + ' ' + d.why + '.', 'P was ' + pt(k, p) + '.'] }; }
        var a = k.int(2, 5), t = k.nz(-6, 6), b = k.nz(-9, 9), w = a * t + b, c = k.nz(-9, 9), img = id === 'ry' ? [-w, c] : [c, -w], e = k.poly([[a, 'a'], [b, '']]); if (!w) { w = a * (t = 7) + b; img = id === 'ry' ? [-w, c] : [c, -w]; }
        return { text: 'P(' + (id === 'ry' ? e + ', ' + k.n(c) : k.n(c) + ', ' + e) + ') is reflected in the ' + ax + ' to ' + pt(k, img) + '. What is a?', pre: 'a =', ans: t, chk: (w - b) / a,
          wrong: [[k.round((-w - b) / a, 6), 'does not change the sign', 'The reflection changes the sign, so set the expression equal to the opposite of the image.'], [w - b, 'forgets to divide', 'That is ' + a + 'a. Divide by ' + a + '.']], steps: ['A reflection in the ' + ax + ' ' + d.why + '.', 'So ' + e + ' = ' + k.n(w) + '.', a + 'a = ' + k.n(w - b), 'a = ' + k.n(t)] };
      } },
      { id: 'lines', title: 'Reflect in other lines', blurb: 'y = x, y = −x, x = 2 and more', make: function (k, L) {
        var p = point(k, L < 2 ? 5 : 8), id, d, q, ax, h;
        if (L < 3) { id = L < 2 || k.flip(0.4) ? 'yx' : 'yn'; d = D[id]; q = d.f(p); var ln = id === 'yx' ? 'y = x' : 'y = −x';
          return { text: 'Reflect P' + pt(k, p) + ' in the line ' + ln + '. What are the coordinates of P′?', fig: L < 2 ? grid(k, { lines: [{ m: 1, b: 0, c: k.fig.C.blue, dash: true }], points: [{ x: p[0], y: p[1], label: 'P', at: p[1] > p[0] ? 'nw' : 'se' }], label: 'Point P at ' + pt(k, p) + ' and the dashed line y = x' }) : null, tpl: '(_, _)', ans: q, chk: id === 'yx' ? [p[1], p[0]] : D.r2.f(D.yx.f(p)),
            wrong: [[D[id === 'yx' ? 'yn' : 'yx'].f(p), 'uses the other diagonal', id === 'yx' ? 'For y = x, swap the coordinates and keep the signs.' : 'For y = −x, swap the coordinates and change both signs.'], [D.r2.f(p), 'changes signs without swapping', 'A reflection in a diagonal line swaps the coordinates.'], [D.r1.f(p), 'changes only one sign', 'Changing one sign after a swap gives a rotation, not a reflection.'], [D.r3.f(p), 'changes only one sign', 'Changing one sign after a swap gives a rotation, not a reflection.']],
            steps: ['A reflection in ' + ln + ' ' + d.why + '.', d.r, pt(k, p) + ' → ' + pt(k, q)] }; }
        ax = k.pick(['x', 'y']); h = k.nz(-5, 5); var i = ax === 'x' ? 0 : 1; if (p[i] === h) p[i] = h + 3; q = lineRef(ax, h)(p); var far = p[i] - h, oth = lineRef(ax === 'x' ? 'y' : 'x', h)(p);
        if (L === 3 || k.flip(0.4)) return { text: 'Reflect P' + pt(k, p) + ' in the line ' + ax + ' = ' + k.n(h) + '. What are the coordinates of P′?', tpl: '(_, _)', ans: q, chk: i ? [p[0], h - far] : [h - far, p[1]],
          wrong: [[(ax === 'x' ? D.ry : D.rx).f(p), 'reflects in an axis', 'The mirror is ' + ax + ' = ' + k.n(h) + ', not an axis. Measure the distance to that line.'], [oth, 'moves in the wrong direction', 'Points with ' + ax + ' = ' + k.n(h) + ' form a ' + (i ? 'horizontal' : 'vertical') + ' line, so only ' + ax + ' changes.'], [i ? [p[0], h] : [h, p[1]], 'stops at the mirror line', 'Go the same distance again on the other side of the line.']],
          steps: ['The line ' + ax + ' = ' + k.n(h) + ' is ' + (i ? 'horizontal' : 'vertical') + ', so only the ' + ax + '-coordinate changes.', 'P is ' + Math.abs(far) + ' units ' + (i ? (far > 0 ? 'above' : 'below') : (far > 0 ? 'to the right of' : 'to the left of')) + ' the line.', 'P′ is ' + Math.abs(far) + ' units on the other side: ' + ax + ' = ' + k.n(h - far) + '.', 'P′ is ' + pt(k, q) + '.'] };
        return { text: 'A reflection maps P' + pt(k, p) + ' to P′' + pt(k, q) + '. The mirror line is ' + ax + ' = c. What is c?', pre: 'c =', ans: h, chk: (p[i] + q[i]) / 2,
          wrong: [[p[i] + q[i], 'forgets to halve', 'The mirror is halfway, so divide the sum by 2.'], [k.round((q[i] - p[i]) / 2, 6), 'halves the distance', 'Half the distance tells you how far to go from P. The line is at the midpoint.'], [p[1 - i], 'uses the coordinate that stays the same', 'Use the coordinate that changes.']],
          steps: ['The mirror line is halfway between P and P′.', 'Only the ' + ax + '-coordinate changes: ' + k.n(p[i]) + ' and ' + k.n(q[i]) + '.', 'c = (' + k.n(p[i]) + ' ' + k.pm(q[i]) + ') ÷ 2 = ' + k.n(h)] };
      } },
      { id: 'rotate', title: 'Rotate about a point', blurb: 'Quarter turns and half turns', make: function (k, L) {
        var id = k.pick(L < 2 ? ['r2', 'r1'] : ['r1', 'r2', 'r3']), d = D[id], p = point(k, L < 3 ? 5 : 12), q = d.f(p), alt = L > 2 && id !== 'r2' && k.flip(), name = id === 'r2' ? '180°' : id === 'r1' ? (alt ? '270° clockwise' : '90° anticlockwise') : (alt ? '270° anticlockwise' : '90° clockwise'), op = D[id === 'r1' ? 'r3' : 'r1'];
        var W = id === 'r2' ? [[D.r1.f(p), 'makes a quarter turn', 'A half turn changes both signs and does not swap.'], [D.rx.f(p), 'changes only one sign', 'A half turn moves the point to the opposite side of the origin. Both signs change.'], [D.ry.f(p), 'changes only one sign', 'A half turn moves the point to the opposite side of the origin. Both signs change.']]
          : [[op.f(p), 'turns the wrong way', 'Check the direction. Anticlockwise from the positive x-axis goes to the positive y-axis.'], [D.r2.f(p), 'makes a half turn', 'A quarter turn swaps the coordinates.'], [D.yx.f(p), 'swaps without changing a sign', 'After the swap, one sign changes too. Sketch the point to see which.']];
        if (L < 4) return { text: 'Rotate P' + pt(k, p) + ' ' + name + ' about the origin. What are the coordinates of P′?', fig: L < 3 ? one(k, p) : null, tpl: '(_, _)', ans: q, chk: id === 'r2' ? [-p[0], -p[1]] : id === 'r1' ? D.r2.f(D.r3.f(p)) : D.r2.f(D.r1.f(p)), wrong: W,
          steps: (alt ? ['A turn of ' + name + ' is the same as 90° the other way.'] : ['A turn of ' + name + ' about the origin ' + d.why + '.']).concat(['The rule is ' + d.r + '.', pt(k, p) + ' → ' + pt(k, q)]) };
        var c = [k.nz(-5, 5), k.nz(-5, 5)], u = point(k, 6), s = tr(c)(u), v = d.f(u), e = tr(c)(v);
        return { text: 'Rotate P' + pt(k, s) + ' ' + (id === 'r2' ? '180°' : id === 'r1' ? '90° anticlockwise' : '90° clockwise') + ' about C' + pt(k, c) + '. What are the coordinates of P′?', tpl: '(_, _)', ans: e, chk: id === 'r2' ? [2 * c[0] - s[0], 2 * c[1] - s[1]] : id === 'r1' ? [c[0] - (s[1] - c[1]), c[1] + (s[0] - c[0])] : [c[0] + (s[1] - c[1]), c[1] - (s[0] - c[0])],
          wrong: [[d.f(s), 'rotates about the origin', 'The centre is C. Work with the vector from C to P.'], [v, 'forgets to add the centre back', 'You turned the vector from C. Now start at C and add it.'], [tr(c)(op.f(u)), 'turns the wrong way', 'Check the direction of the turn.']],
          steps: ['The vector from C to P is ' + vec(k, u) + '.', 'Turn the vector: ' + vec(k, v) + '.', 'Add it to C: ' + pt(k, c) + ' moves to ' + pt(k, e) + '.'] };
      } },
      { id: 'compose', title: 'Two in a row', blurb: 'Reflect, then translate', make: function (k, L) {
        var p = point(k, L < 3 ? 6 : 9), v = [k.nz(-6, 6), k.nz(-6, 6)], T = { t: 'translate by ' + vec(k, v), f: tr(v) }, a, b, c = null;
        if (L === 1) { a = D[k.pick(['rx', 'ry'])]; b = T; } else if (L === 2) { a = k.flip() ? D[k.pick(['rx', 'ry', 'r2'])] : T; b = a === T ? D[k.pick(['rx', 'ry', 'r2'])] : T; }
        else if (L === 3) { a = k.flip(0.6) ? D[k.pick(['yx', 'r1', 'r3', 'yn'])] : T; b = a === T ? D[k.pick(['yx', 'r1', 'r3', 'yn'])] : k.flip() ? T : D[k.pick(['rx', 'ry'])]; }
        else { var h = k.nz(-4, 4), ax = k.pick(['x', 'y']); a = D[k.pick(['yx', 'yn', 'r1', 'r3'])]; b = { t: 'reflect in the line ' + ax + ' = ' + k.n(h), f: lineRef(ax, h) }; if (k.flip()) { c = a; a = b; b = T; } else { c = T; } }
        var q = a.f(p), r = b.f(q), e = c ? c.f(r) : r, wrongOrder = c ? a.f(b.f(c.f(p))) : a.f(b.f(p));
        return { text: 'Start with P' + pt(k, p) + '. First ' + a.t + ', then ' + b.t + (c ? ', then ' + c.t : '') + '. Where does P end?', tpl: '(_, _)', ans: e, chk: (function () { var z = [[0, 0], [1, 0], [0, 1]].map(function (w) { w = b.f(a.f(w)); return c ? c.f(w) : w; }); return [z[0][0] + p[0] * (z[1][0] - z[0][0]) + p[1] * (z[2][0] - z[0][0]), z[0][1] + p[0] * (z[1][1] - z[0][1]) + p[1] * (z[2][1] - z[0][1])]; })(),
          wrong: [[wrongOrder, 'does them in the wrong order', 'The order matters. Do the first instruction first and use its image for the next.'], [q, 'stops after the first step', 'That is the first image. Carry on with the next instruction.'], [r, 'stops before the last step', 'There is one more instruction to do.'], [b.f(p), 'uses the starting point again', 'Use the image from the step before, not P.']],
          steps: [cap(a.t) + ': ' + pt(k, p) + ' → ' + pt(k, q), cap(b.t) + ': ' + pt(k, q) + ' → ' + pt(k, r)].concat(c ? [cap(c.t) + ': ' + pt(k, r) + ' → ' + pt(k, e)] : ['So P ends at ' + pt(k, e) + '.']) };
      } },
      { id: 'single', title: 'One move that does the same', blurb: 'Replace two transformations with one', make: function (k, L) {
        var u = [k.nz(-9, 9), k.nz(-9, 9)], v = [k.nz(-9, 9), k.nz(-9, 9)], s = [u[0] + v[0], u[1] + v[1]];
        if (L === 1) return { text: 'A translation by ' + vec(k, u) + ' is followed by a translation by ' + vec(k, v) + '. Which single vector does the same?', tpl: '⟨ _ , _ ⟩', ans: s, chk: tr(v)(tr(u)([0, 0])),
          wrong: [[[u[0] - v[0], u[1] - v[1]], 'subtracts the vectors', 'One move after another: add the vectors.'], [[u[0] * v[0], u[1] * v[1]], 'multiplies the vectors', 'One move after another: add the vectors.']], steps: ['Add the first parts: ' + k.n(u[0]) + ' ' + k.pm(v[0]) + ' = ' + k.n(s[0]), 'Add the second parts: ' + k.n(u[1]) + ' ' + k.pm(v[1]) + ' = ' + k.n(s[1]), 'The single translation is ' + vec(k, s) + '.'] };
        if (L === 2 && k.flip(0.4)) return { text: 'Which vector undoes a translation by ' + vec(k, u) + ' followed by a translation by ' + vec(k, v) + '?', tpl: '⟨ _ , _ ⟩', ans: [-s[0] + 0, -s[1] + 0], chk: [0 - u[0] - v[0], 0 - u[1] - v[1]],
          wrong: [[s, 'gives the total move', 'That vector does the move. To undo it, change both signs.'], [[-u[0], -u[1]], 'undoes only the first move', 'Undo both moves.']], steps: ['The two moves together are ' + vec(k, s) + '.', 'To undo a translation, change both signs.', 'The vector is ' + vec(k, [-s[0] + 0, -s[1] + 0]) + '.'] };
        if (L === 3 || L === 4 && k.flip(0.35)) {
          var ax = k.pick(['x', 'y']), i = ax === 'x' ? 0 : 1, a = k.int(-7, 7), b = k.not(-7, 7, a), w = 2 * (b - a), V = i ? [0, w] : [w, 0], g = [2, 3], e = lineRef(ax, b)(lineRef(ax, a)(g));
          return { text: 'A figure is reflected in ' + ax + ' = ' + k.n(a) + ', then in ' + ax + ' = ' + k.n(b) + '. Which single translation does the same?', tpl: '⟨ _ , _ ⟩', ans: V, chk: [e[0] - g[0], e[1] - g[1]],
            wrong: [[i ? [0, b - a] : [b - a, 0], 'uses the distance once', 'The figure moves twice the distance between the two mirror lines.'], [i ? [0, -w] : [-w, 0], 'goes the wrong way', 'The move goes from the first mirror line towards the second.'], [i ? [w, 0] : [0, w], 'moves along the mirror lines', 'The move is at right angles to the mirror lines.']],
            steps: ['Two reflections in parallel lines make a translation.', 'From ' + ax + ' = ' + k.n(a) + ' to ' + ax + ' = ' + k.n(b) + ' is a change of ' + k.n(b - a) + '.', 'The figure moves twice as far: 2 × ' + k.br(b - a) + ' = ' + k.n(w) + '.', 'The vector is ' + vec(k, V) + '.'] };
        }
        var A, B, r, t = [2, 5], ks = L === 2 ? ['rx', 'ry', 'r1', 'r2', 'r3'] : KEYS, z; do { A = k.pick(ks); B = k.pick(ks); z = D[B].f(D[A].f(t)); r = KEYS.filter(function (x) { return same(D[x].f(t), z); })[0]; } while (!r || L === 4 && 'yx yn'.indexOf(A) < 0 && 'yx yn'.indexOf(B) < 0);
        var wr = k.shuffle(KEYS.filter(function (x) { return x !== r; })), first = [A, B].filter(function (x) { return x !== r; })[0], ord = first ? [first].concat(wr.filter(function (x) { return x !== first; })) : wr;
        return { text: 'A figure is transformed twice. Which single transformation does the same?', math: 'First: ' + short(D[A]) + '<br>Then: ' + short(D[B]), sayMath: true, choices: ch(cap(D[r].n), ord.map(function (x) { return [cap(D[x].n), x === first ? 'uses only one of the two' : 'does not track a point', 'Follow one point, such as (2, 5), through both steps. Then see which single rule gives the same image.']; })), chk: cap(D[KEYS.filter(function (x) { var m = [-3, 1]; return same(D[x].f(m), D[B].f(D[A].f(m))); })[0]].n),
          steps: ['Follow one point, such as (2, 5).', 'First step: (2, 5) → ' + pt(k, D[A].f(t)), 'Second step: ' + pt(k, D[A].f(t)) + ' → ' + pt(k, z), '(2, 5) → ' + pt(k, z) + ' is ' + D[r].n + '.'] };
      } },
      { id: 'symmetry', title: 'Symmetry of figures', blurb: 'Lines of symmetry and turns', make: function (k, L) {
        var n;
        if (L === 1) { n = k.int(3, 10); var li = k.flip(); return { text: li ? 'How many lines of symmetry does this ' + NG[n] + ' have?' : 'How many times does this ' + NG[n] + ' fit onto itself in one full turn?', fig: k.fig.poly({ pts: ngon(n), h: 200, label: 'A ' + NG[n] }), ans: n, chk: ngon(n).length,
          wrong: [[2 * n, 'counts each one twice', 'A line through a vertex or a midpoint comes out on the other side. Count it once.'], [n / 2, 'counts only half', 'Look for lines through vertices and lines through midpoints of sides.'], [1, 'counts only one', 'The figure is regular, so there are more. Turn it in your mind.']],
          steps: ['All ' + n + ' sides and all ' + n + ' angles are equal.', li ? 'A regular figure has one line of symmetry for each side.' : 'Each turn that moves one vertex to the next fits exactly.', 'The figure has ' + n + ' sides, so the answer is ' + n + '.'] }; }
        if (L === 2) { n = k.pick([3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36]); var g = 360 / n; if (k.flip()) return { text: 'What is the smallest turn, in degrees, that maps a regular polygon with ' + n + ' sides onto itself?', ans: g, unit: '°', chk: 180 - (n - 2) * 180 / n, wrong: [[180 - g, 'gives an interior angle', 'The turn takes one vertex to the next. Divide the full turn by the number of sides.'], [180 / n, 'divides a half turn', 'A full turn is 360°, not 180°.']], steps: ['A full turn is 360°.', 'The polygon fits onto itself ' + n + ' times in a full turn.', '360° ÷ ' + n + ' = ' + g + '°'] };
          return { text: 'The smallest turn that maps a regular polygon onto itself is ' + g + '°. How many sides does it have?', ans: n, chk: 360 / g, unit: 'sides', wrong: [[180 / g, 'divides a half turn', 'A full turn is 360°, not 180°.'], [n - 1, 'counts one too few', 'Count every position in the full turn, including the last one.']], steps: ['The polygon fits once for every ' + g + '° of turn.', '360° ÷ ' + g + '° = ' + n, 'So it has ' + n + ' sides.'] }; }
        if (L === 3) {
          var a = k.int(1, 4), b = k.not(1, 4, a), x = k.int(-3, 3), y = k.int(-3, 3), rh = k.flip(), Q = rh ? [[x + a, y], [x, y + b], [x - a, y], [x, y - b]] : [[x + a, y + b], [x - a, y + b], [x - a, y - b], [x + a, y - b]], nm = rh ? 'rhombus' : 'rectangle';
          var ok = [['Reflection in x = ' + k.n(x), lineRef('x', x)], ['Reflection in y = ' + k.n(y), lineRef('y', y)], ['180° rotation about ' + pt(k, [x, y]), function (p) { return [2 * x - p[0], 2 * y - p[1]]; }]], R = k.pick(ok), on = function (f) { return Q.every(function (p) { var q = f(p); return Q.some(function (z) { return same(z, q); }); }); };
          var bad = [['90° rotation about ' + pt(k, [x, y]), 'thinks a quarter turn works', 'The two directions have different lengths, so a quarter turn does not fit.', function (p) { return [x - (p[1] - y), y + p[0] - x]; }], ['Reflection in x = ' + k.n(x + a), 'uses the edge as the mirror', 'The mirror must go through the centre of the figure.', lineRef('x', x + a)], ['Reflection in y = ' + k.n(y - b), 'uses the edge as the mirror', 'The mirror must go through the centre of the figure.', lineRef('y', y - b)], ['180° rotation about ' + pt(k, Q[0]), 'turns about a vertex', 'The centre of the turn must be the centre of the figure.', function (p) { return [2 * Q[0][0] - p[0], 2 * Q[0][1] - p[1]]; }]].filter(function (w) { return !on(w[3]); });
          return { text: 'Which transformation maps this ' + nm + ' onto itself?', fig: k.fig.graph({ x: [-8, 8], y: [-8, 8], num: 2, w: 300, polys: [{ pts: Q }], label: 'A ' + nm + ' with vertices ' + Q.map(function (p) { return pt(k, p); }).join(', ') }), choices: ch(R[0], k.shuffle(bad)), chk: on(R[1]),
            steps: ['Find the centre of the ' + nm + ': ' + pt(k, [x, y]) + '.', 'A ' + nm + ' that is not a square has two lines of symmetry through its centre, and a 180° turn about its centre.', R[0] + ' maps every vertex to a vertex.'] };
        }
        n = k.pick([5, 6, 8, 9, 10, 12, 15, 18, 20]); var u = 360 / n, m = k.int(2, n - 1), good = u * m, wa = []; k.shuffle([u / 2 + u * k.int(1, n - 2), good + (u > 20 ? 10 : 5), good - (u > 30 ? 12 : 4), u * k.int(1, n - 2) + Math.round(u / 3), 180 - u, 90, 180, 270]).forEach(function (z) { if (z > 0 && z < 360 && z % u && z !== good && wa.indexOf(z) < 0) wa.push(z); });
        return { text: 'Which turn about its centre maps a regular polygon with ' + n + ' sides onto itself?', choices: ch(k.n(good) + '°', wa.map(function (z) { return [k.n(z) + '°', 'not a multiple of the smallest turn', 'The smallest turn is 360° ÷ ' + n + '. Any turn that works is a multiple of that.']; })), chk: good * n % 360 === 0 && wa.every(function (z) { return z * n % 360 !== 0; }),
          steps: ['The smallest turn is 360° ÷ ' + n + ' = ' + u + '°.', 'Every turn that works is a multiple of ' + u + '°.', good + '° ÷ ' + u + '° = ' + m + ', a whole number.'] };
      } },
      { id: 'find', title: 'Find the transformation', blurb: 'What takes ABC to A′B′C′?', make: function (k, L) {
        function T() { var w = [k.int(-8, 8), k.int(-8, 8)]; if (!w[0] && !w[1]) w[0] = 6; if (L < 2 && k.flip()) w[k.int(0, 1)] = 0; if (!w[0] && !w[1]) w[0] = 6; return { f: tr(w), t: 'Translate ' + move(k, w), kind: 't', w: w }; }
        function G(id) { return { f: D[id].f, t: cap(short(D[id])), kind: id }; }
        function H() { var ax = k.pick(['x', 'y']), h = k.nz(-3, 3); return { f: lineRef(ax, h), t: 'Reflect in ' + ax + ' = ' + k.n(h), kind: 'h', ax: ax, h: h }; }
        function two() { var ax = k.pick(['rx', 'ry', 'yx', 'r1', 'r3']), v = k.flip() ? [k.nz(-5, 5), 0] : [0, k.nz(-5, 5)], a = D[ax], short2 = short(a).replace(' about O', ''); return { f: function (p) { return tr(v)(a.f(p)); }, t: cap(short2) + ', then ' + move(k, v), kind: 'two', id: ax, v: v }; }
        var q = pair(k, function () { return L === 1 ? (k.flip(0.4) ? T() : G(k.pick(['rx', 'ry']))) : L === 2 ? G(k.pick(['rx', 'ry', 'r1', 'r2', 'r3'])) : L === 3 ? (k.flip(0.4) ? H() : G(k.pick(['yx', 'yn', 'r1', 'r2', 'r3']))) : two(); });
        var m = q.m, t, bad = []; if (!m.kind) { m = { f: D.ry.f, t: cap(D.ry.t), kind: 'ry' }; }
        if (m.kind === 'two') { var mk = function (id, v) { var a = D[id]; return { f: function (p) { return tr(v)(a.f(p)); }, t: cap(short(a).replace(' about O', '')) + ', then ' + move(k, v) }; }, v = m.v; bad = [mk(m.id, [-v[0] + 0, -v[1] + 0]), mk({ rx: 'ry', ry: 'rx', yx: 'rx', r1: 'r3', r3: 'r1' }[m.id], v), mk(m.id, [v[1], v[0]]), mk('yx', v)]; }
        else { if (m.kind === 't') bad.push({ f: tr([-m.w[0], -m.w[1]]), t: 'Translate ' + move(k, [-m.w[0], -m.w[1]]) }); if (m.kind === 'h') { bad.push({ f: lineRef(m.ax === 'x' ? 'y' : 'x', m.h), t: 'Reflect in ' + (m.ax === 'x' ? 'y' : 'x') + ' = ' + k.n(m.h) }, G(m.ax === 'x' ? 'ry' : 'rx')); }
          var v0 = [q.I[0][0] - q.S[0][0], q.I[0][1] - q.S[0][1]]; if (m.kind !== 't' && L < 3 && (v0[0] || v0[1])) bad.push({ f: tr(v0), t: 'Translate ' + move(k, v0) });
          bad = bad.concat(k.shuffle(L < 2 ? ['rx', 'ry', 'r2'] : L < 3 ? ['rx', 'ry', 'r1', 'r2', 'r3'] : ['yx', 'yn', 'r1', 'r2', 'r3']).map(G)); }
        bad = bad.filter(function (b) { return !agrees(q.S, q.I, b.f); });
        return { text: 'Which ' + (L > 3 ? 'pair of moves' : 'transformation') + ' maps triangle ABC onto triangle A′B′C′?' + (L > 3 ? ' Rotations are about the origin.' : ''), fig: pairFig(k, q), choices: ch(m.t, bad.map(function (b) { return [b.t, 'does not check a vertex', 'Test it: apply it to A and see if you land on A′. Then test B.']; })), chk: agrees(q.S, q.I, m.f) && bad.every(function (b) { return !agrees(q.S, q.I, b.f); }),
          steps: ['Pick a vertex and its image: A' + pt(k, q.S[0]) + ' → A′' + pt(k, q.I[0]) + '.', 'Pick another: B' + pt(k, q.S[1]) + ' → B′' + pt(k, q.I[1]) + '.', m.kind === 'two' ? 'After the first step, A is at ' + pt(k, D[m.id].f(q.S[0])) + '. The translation finishes the job.' : 'Look for one rule that works for both.', 'It is: ' + m.t.charAt(0).toLowerCase() + m.t.slice(1) + '.'] };
      } },
      { id: 'rigid', title: 'Rigid or not?', blurb: 'Which moves keep lengths and angles?', make: function (k, L) {
        if (L === 4) { var s = k.pick(ASN), W = ['Always', 'Sometimes', 'Never']; return { text: 'Is this always, sometimes or never true?', math: '<span style="font-size:.72em;font-weight:600;line-height:1.35;display:block">' + s[0] + '</span>', keep: true, ans: s[1], chk: W[s[1]], choices: W.map(function (w, i) { return [w, i === 0 ? 'thinks it always holds' : i === 1 ? 'thinks it depends' : 'thinks it cannot happen', i === 1 ? 'Try to find one case that works and one that does not. Here you cannot find both.' : i === 0 ? 'Look for a case where it fails.' : 'Look for a case where it works.']; }), steps: [s[2], s[3]] }; }
        var a = k.nz(-6, 6), b = k.nz(-6, 6), c = k.int(2, 4), X = function (v) { return 'x ' + k.pm(v); }, Y = function (v) { return 'y ' + k.pm(v); }, r = function (u, v) { return '(' + u + ', ' + v + ')'; };
        var easy = [r(X(a), Y(b)), r('−x', 'y'), r('x', '−y'), r(X(a), 'y'), r('x', Y(b))], hard = [r('y', 'x'), r('−y', 'x'), r('y', '−x'), r('−x', '−y'), r('−x', Y(b)), r(X(a), '−y'), r('−y', X(a)), r('y ' + k.pm(b), 'x')];
        var not = [[r(c + 'x', c + 'y'), 'An enlargement multiplies every length by ' + c + '. Lengths change.'], [r(c + 'x', 'y'), 'This stretches the figure sideways, so lengths change.'], [r('x', c + 'y'), 'This stretches the figure upwards, so lengths change.'], [r('x + y', 'y'), 'This slants the figure, so angles change.'], [r(c + 'x', Y(b)), 'This stretches the figure sideways before it moves.'], [r(X(a), c + 'y'), 'This stretches the figure upwards before it moves.'], [r('−' + c + 'x', '−' + c + 'y'), 'This turns the figure and makes it ' + c + ' times as big.']];
        if (L < 3) { var good = k.pick(L < 2 ? easy : hard), n = k.shuffle(not); if (L < 2) n.sort(function (p, q) { return (q[0].indexOf(c + 'x, ') >= 0) - (p[0].indexOf(c + 'x, ') >= 0); });
          return { text: 'Each rule tells you where (x, y) goes. Which rule keeps every length the same?', choices: ch(good, n.map(function (w) { return [w[0], 'picks a rule that stretches', w[1]]; })), chk: !/\dx|\dy|x \+ y/.test(good), steps: ['A rigid motion may add or subtract a number, change a sign or swap x and y.', 'Multiplying a coordinate by a number such as ' + c + ' stretches the figure.', 'Only ' + good + ' has no stretching or slanting.'] }; }
        var N = k.pick(not), H = k.shuffle(hard.concat(easy.slice(0, 1)));
        return { text: 'Each rule tells you where (x, y) goes. Which rule does not keep every length the same?', choices: ch(N[0], H.map(function (w) { return [w, 'picks a rigid motion', 'Sign changes, swaps and adding a number keep every length. Look for a rule that stretches or slants.']; })), chk: /\dx|\dy|x \+ y/.test(N[0]), steps: ['Rules that add a number, change a sign or swap x and y keep every length.', 'Look for a rule that multiplies a coordinate or mixes x and y in one place.', N[1]] };
      } }
    ]
  });
})();
