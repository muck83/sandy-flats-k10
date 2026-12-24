/* Grade 8 topic: the Pythagorean theorem and distance (8.G.6, 8.G.7, 8.G.8). Written to curriculum/k10/TOPIC-BRIEF.md. */
(function () {
  var TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]];
  function triple(k, L) { var t = k.pick(TRIPLES.slice(0, L < 2 ? 2 : L < 3 ? 4 : 6)), m = t[2] > 20 ? k.int(1, 2) : k.int(1, L < 2 ? 3 : 5); t = [t[0] * m, t[1] * m, t[2] * m]; return k.flip() ? t : [t[1], t[0], t[2]]; }
  function pic(k, a, b, sides, what) { return k.fig.poly({ pts: [[0, 0], [b, 0], [0, a]], right: [0], sides: sides, label: what }); }
  var U = ['cm', 'm', 'km', 'mm'];

  G23Topic({
    id: 'g8-pythagoras', grade: '8', strand: 'Geometry', standard: '8.G.7', also: ['8.G.6', '8.G.8'], title: 'The Pythagorean theorem', icon: '📐', after: ['g8-roots'],
    skills: [
      { id: 'hyp', title: 'Find the hypotenuse', blurb: 'Two legs are known: a² + b² = c²', make: function (k, L) {
        var t = triple(k, L), a = t[0], b = t[1], c = t[2], u = k.pick(U);
        if (L === 4) { do { a = k.int(2, 12); b = k.int(2, 12); c = Math.sqrt(a * a + b * b); } while (Number.isInteger(c)); }
        var ans = L === 4 ? k.round(c, 1) : c;
        return { text: 'Find the length of the hypotenuse.' + (L === 4 ? ' Round to 1 decimal place.' : ''), fig: pic(k, a, b, [b + ' ' + u, '?', a + ' ' + u], 'Right triangle with legs ' + b + ' ' + u + ' and ' + a + ' ' + u + ', hypotenuse unknown'),
          ans: ans, unit: u, chk: k.round(Math.hypot(a, b), 1),
          wrong: [[a + b, 'adds the legs', 'The hypotenuse is shorter than going along both legs. Square the legs before you add.'], [a * a + b * b, 'forgets the square root', 'That is c². Take the square root to get c.'], [Math.abs(a * a - b * b), 'subtracts the squares', 'To find the hypotenuse, add the squares of the legs.']],
          steps: ['The hypotenuse is opposite the right angle: a² + b² = c².', a + '² + ' + b + '² = ' + k.n(a * a) + ' + ' + k.n(b * b) + ' = ' + k.n(a * a + b * b), 'c = ' + k.root(a * a + b * b) + (L === 4 ? ' ≈ ' : ' = ') + k.n(ans) + ' ' + u] };
      } },
      { id: 'leg', title: 'Find a missing leg', blurb: 'The hypotenuse and one leg are known', make: function (k, L) {
        var t = triple(k, L), a = t[0], b = t[1], c = t[2], u = k.pick(U);
        if (L === 4) { do { a = k.int(3, 11); c = k.int(a + 2, 16); b = Math.sqrt(c * c - a * a); } while (Number.isInteger(b)); }
        var ans = L === 4 ? k.round(b, 1) : b;
        return { text: 'Find the length of the missing leg.' + (L === 4 ? ' Round to 1 decimal place.' : ''), fig: pic(k, a, b, ['?', c + ' ' + u, a + ' ' + u], 'Right triangle with one leg ' + a + ' ' + u + ' and hypotenuse ' + c + ' ' + u + ', other leg unknown'),
          ans: ans, unit: u, chk: k.round(Math.sqrt((c - a) * (c + a)), 1),
          wrong: [[c - a, 'subtracts the lengths', 'Subtract the squares, not the lengths.'], [k.round(Math.hypot(a, c), 1), 'adds the squares for a leg', 'The hypotenuse is already known, so subtract: c² − a² = b².'], [c * c - a * a, 'forgets the square root', 'That is b². Take the square root to get b.']],
          steps: ['The hypotenuse is ' + c + ', so ' + a + '² + b² = ' + c + '².', 'b² = ' + k.n(c * c) + ' − ' + k.n(a * a) + ' = ' + k.n(c * c - a * a), 'b = ' + k.root(c * c - a * a) + (L === 4 ? ' ≈ ' : ' = ') + k.n(ans) + ' ' + u] };
      } },
      { id: 'converse', title: 'Is it a right triangle?', blurb: 'Check three side lengths with a² + b² = c²', make: function (k, L) {
        var t = triple(k, L).sort(function (x, y) { return x - y; }), yes = k.flip(), s = t.slice(); if (!yes) s[k.int(0, 2)] += k.pick([1, 2]); s.sort(function (x, y) { return x - y; });
        var l = s[0] * s[0] + s[1] * s[1], r = s[2] * s[2]; yes = l === r; if (s[0] + s[1] <= s[2]) { s = [5, 6, 8]; l = 61; r = 64; }
        return { text: 'A triangle has sides ' + k.shuffle(s).join(', ').replace(/, (\d+)$/, ' and $1') + '. Is it a right triangle?', key: s.join(), keep: true, ans: yes ? 0 : 1, chk: yes ? 'Yes' : 'No',
          choices: [['Yes', 'does not test the squares', 'Test it: add the squares of the two shorter sides and compare with the square of the longest side.'], ['No', 'does not test the squares', 'The squares do match, so there is a right angle opposite the longest side.']],
          steps: ['The longest side is ' + s[2] + '. If there is a right angle, ' + s[0] + '² + ' + s[1] + '² = ' + s[2] + '².', s[0] + '² + ' + s[1] + '² = ' + k.n(l) + ' and ' + s[2] + '² = ' + k.n(r), yes ? 'They are equal, so it is a right triangle.' : 'They are not equal, so it is not a right triangle.'] };
      } },
      { id: 'distance', title: 'Distance between two points', blurb: 'Draw the right triangle on the grid', make: function (k, L) {
        var t = k.pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10]]), exact = L < 3, dx = exact ? t[0] : k.int(2, 8), dy = exact ? t[1] : k.int(2, 8);
        var x = k.int(-5, 5 - Math.max(0, dx - 1) + 0), y = k.int(-5, 5 - Math.max(0, dy - 1)); x = Math.min(x, 5 - dx); y = Math.min(y, 5 - dy); var up = k.flip(), A = [x, up ? y : y + dy], B = [x + dx, up ? y + dy : y], d = Math.hypot(dx, dy), ans = k.round(d, 1);
        return { text: 'How far is it from A to B?' + (Number.isInteger(d) ? '' : ' Round to 1 decimal place.'), fig: k.fig.graph({ x: [-6, 6], y: [-6, 6], points: [{ x: A[0], y: A[1], label: 'A', at: 'w' }, { x: B[0], y: B[1], label: 'B', at: 'e' }], segs: [{ a: A, b: B }], label: 'Points A at ' + A + ' and B at ' + B + ' joined by a line' }),
          figAfter: k.fig.graph({ x: [-6, 6], y: [-6, 6], points: [{ x: A[0], y: A[1], label: 'A', at: 'w' }, { x: B[0], y: B[1], label: 'B', at: 'e' }], segs: [{ a: A, b: B }, { a: A, b: [B[0], A[1]], c: k.fig.C.blue, dash: true }, { a: [B[0], A[1]], b: B, c: k.fig.C.blue, dash: true }], label: 'The same points with the horizontal and vertical legs drawn' }),
          ans: ans, unit: 'units', chk: k.round(Math.sqrt((A[0] - B[0]) * (A[0] - B[0]) + (A[1] - B[1]) * (A[1] - B[1])), 1),
          wrong: [[dx + dy, 'adds the legs', 'That is the distance along the grid lines. The straight line is the hypotenuse.'], [dx, 'uses one direction only', 'Use both the horizontal and the vertical change.'], [dy, 'uses one direction only', 'Use both the horizontal and the vertical change.']],
          steps: ['Across: ' + dx + ' units. Up or down: ' + dy + ' units. These are the legs of a right triangle.', dx + '² + ' + dy + '² = ' + (dx * dx + dy * dy), 'Distance = ' + k.root(dx * dx + dy * dy) + (Number.isInteger(d) ? ' = ' : ' ≈ ') + k.n(ans) + ' units'] };
      } }
    ]
  });
})();
