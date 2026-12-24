/* Grade 4 topic: area and perimeter of rectangles (4.MD.3). Written to curriculum/k10/TOPIC-BRIEF.md. */
(function () {
  function rect(k, w, h, sides, what, extra) { return k.fig.poly({ pts: [[0, 0], [w, 0], [w, h], [0, h]], right: [0, 1, 2, 3], sides: sides, extra: extra, label: what }); }
  // two side lengths, long side first, never more than 4 times as long as wide
  function sides(k, lo, hi) { var a, b, g = 0; do { a = k.int(lo, hi); b = k.int(lo, hi); } while ((a <= b || a > 4 * b) && g++ < 500); return a > b ? [a, b] : [hi, hi - 1]; }
  function flipFig(k, a, b) { return k.flip(0.7) ? [a, b] : [b, a]; }
  // an L shape: W by H with a piece a by b missing at the top right. Sides: bottom, right, step, inner, top, left
  function ell(k, W, H, a, b, lab, what, extra) { return k.fig.poly({ pts: [[0, 0], [W, 0], [W, H - b], [W - a, H - b], [W - a, H], [0, H]], sides: lab, extra: extra, label: what }); }
  function ellNums(k, L) { var H = k.int(6, L < 3 ? 9 : 13), W = k.int(H, L < 3 ? 12 : 18), a = k.int(Math.ceil(W * 0.4), W - 3), b = k.int(Math.ceil(H / 2), H - 2); return { W: W, H: H, a: a, b: b }; }
  // a U shape: W by H with a notch a by b cut from the middle of the top, p to the left of it
  function you(k, n, lab, what) { return k.fig.poly({ pts: [[0, 0], [n.W, 0], [n.W, n.H], [n.p + n.a, n.H], [n.p + n.a, n.H - n.b], [n.p, n.H - n.b], [n.p, n.H], [0, n.H]], sides: lab, label: what }); }
  function youNums(k) { var p = k.int(3, 5), a = k.int(4, 6), W = p + a + k.int(3, 5), H = k.int(6, 10); return { p: p, a: a, W: W, H: H, b: k.int(Math.ceil(H / 2), H - 2) }; }

  G23Topic({
    id: 'g4-area-perim', grade: '4', strand: 'Measurement and geometry', standard: '4.MD.3', also: [], title: 'Area and perimeter formulas', icon: '🟦', after: ['ge-perimeter', 'ge-area-multiply', 'g4-mult'],
    skills: [
      { id: 'perimeter', title: 'Perimeter of a rectangle', blurb: 'Add all the way round, or 2 × (length + width)', make: function (k, L) {
        var u = L === 4 ? 'cm' : k.pick(['cm', 'm', 'mm']), s = L === 1 ? sides(k, 2, 9) : L === 2 ? sides(k, 6, 25) : sides(k, 28, 130), a = s[0], b = s[1], text = 'Find the perimeter of the rectangle.', fig, mixed = false, m;
        if (L === 4) { mixed = true; m = k.int(1, 4); a = m * 100; b = k.int(3, 19) * 5; text = k.pick(['A shelf', 'A banner', 'A rug', 'A flower bed', 'A noticeboard', 'A bench top']) + ' is a rectangle. It is ' + m + ' m long and ' + b + ' cm wide. What is its perimeter in centimetres?'; }
        else { var f = flipFig(k, a, b); fig = rect(k, f[0], f[1], L === 1 ? [f[0] + ' ' + u, f[1] + ' ' + u, f[0] + ' ' + u, f[1] + ' ' + u] : [f[0] + ' ' + u, f[1] + ' ' + u], 'Rectangle with sides ' + f[0] + ' ' + u + ' and ' + f[1] + ' ' + u); }
        var ans = 2 * (a + b);
        return { text: text, fig: fig, ans: ans, unit: u, chk: a + b + a + b,
          wrong: (mixed ? [[2 * (m + b), 'does not change the units', 'Change metres to centimetres first. 1 m is 100 cm.']] : []).concat([[a + b, 'adds only two sides', 'A rectangle has four sides. Add both lengths and both widths.'], [a * b, 'finds the area', 'Length × width gives the area. Perimeter is the distance round the edge.'], [2 * a + b, 'misses one side', 'Count the sides you added. There should be four.']]),
          steps: (mixed ? [m + ' m = ' + k.n(a) + ' cm, so the sides are ' + k.n(a) + ' cm and ' + b + ' cm.'] : ['Opposite sides of a rectangle are equal: two sides of ' + a + ' ' + u + ' and two of ' + b + ' ' + u + '.']).concat(['Length + width = ' + k.n(a) + ' + ' + b + ' = ' + k.n(a + b), 'Perimeter = 2 × ' + k.n(a + b) + ' = ' + k.n(ans) + ' ' + u]) };
      } },
      { id: 'area', title: 'Area of a rectangle', blurb: 'Area = length × width, in square units', make: function (k, L) {
        var u = k.pick(['cm', 'm']), s = L === 1 ? sides(k, 3, 9) : L === 2 ? sides(k, 4, 12) : [k.int(13, 28), k.int(7, 9)], a = s[0], b = s[1], sq = false;
        if (L === 4) { sq = k.flip(0.3); a = k.int(12, 35); b = sq ? a : k.int(11, Math.min(a, 25)); if (!sq && a === b) a++; }
        var f = flipFig(k, a, b), ans = a * b;
        return { text: sq ? 'One side of a square is ' + a + ' ' + u + '. Find the area of the square.' : 'Find the area of the rectangle.' + (L === 1 ? ' Each small square is 1 ' + u + '².' : ''),
          fig: L === 1 ? k.fig.grid({ rows: b, cols: a, shade: a * b, label: 'Rectangle of small squares, ' + b + ' rows with ' + a + ' in each row' }) : sq ? rect(k, a, a, [a + ' ' + u], 'Square with side ' + a + ' ' + u) : rect(k, f[0], f[1], [f[0] + ' ' + u, f[1] + ' ' + u], 'Rectangle with sides ' + f[0] + ' ' + u + ' and ' + f[1] + ' ' + u),
          ans: ans, unit: u + '²', chk: (function () { for (var t = 0, i = 0; i < b; i++) t += a; return t; })(),
          wrong: [[2 * (a + b), 'finds the perimeter', 'That is the distance round the edge. For area, multiply length by width.'], [a + b, 'adds the sides', 'Think of equal rows of squares. Multiply, do not add.'], [ans - a, 'miscounts the rows', 'Count the rows again and multiply by the number in each row.']],
          steps: ['There are ' + b + ' rows with ' + a + ' squares in each row.', 'Area = length × width = ' + a + ' × ' + b].concat(b > 9 ? [a + ' × ' + b + ' = ' + a + ' × 10 + ' + a + ' × ' + (b - 10) + ' = ' + k.n(a * 10) + ' + ' + k.n(a * (b - 10))].filter(function () { return b > 10; }) : a > 12 ? [a + ' × ' + b + ' = 10 × ' + b + ' + ' + (a - 10) + ' × ' + b + ' = ' + 10 * b + ' + ' + (a - 10) * b] : [], ['Area = ' + k.n(ans) + ' ' + u + '²']) };
      } },
      { id: 'side-area', title: 'Missing side from the area', blurb: 'Area ÷ one side = the other side', make: function (k, L) {
        var u = k.pick(['cm', 'm']), a, b;
        if (L === 1) { a = k.int(3, 9); b = k.int(3, 9); } else if (L === 2) { b = k.int(4, 9); a = k.int(11, 24); } else if (L === 3) { b = k.int(6, 9); a = k.int(26, 60); } else { b = k.int(2, 9) * 10; a = k.int(12, 60); }
        var A = a * b, w = Math.max(a, b), h = Math.max(Math.min(a, b), w / 4), thing = k.pick(['playground', 'car park', 'date farm', 'hall floor', 'swimming pool', 'sports field']);
        return { text: L === 4 ? 'The area of a rectangular ' + thing + ' is ' + k.n(A) + ' m². One side is ' + b + ' m long. How long is the other side?' : 'The area is ' + k.n(A) + ' ' + u + '². Find the missing side.',
          fig: L === 4 ? null : a >= b ? rect(k, w, h, ['?', b + ' ' + u], 'Rectangle with one side ' + b + ' ' + u + ' and the other side unknown') : rect(k, w, h, [b + ' ' + u, '?'], 'Rectangle with one side ' + b + ' ' + u + ' and the other side unknown'),
          ans: a, unit: L === 4 ? 'm' : u, chk: A / b,
          wrong: [[A - b, 'subtracts the side from the area', 'The sides multiply to give the area. To go back, divide.'], [A / b * 10, 'place value slip in the division', 'Check: your side × ' + b + ' should give ' + k.n(A) + '.'], [A / 2 - b, 'uses the perimeter rule', 'You know the area here, not the perimeter. Divide the area by the known side.']].filter(function (w) { return w[0] > 0; }),
          steps: ['Area = length × width, so ? × ' + b + ' = ' + k.n(A) + '.', 'Divide to find the missing side: ' + k.n(A) + ' ÷ ' + b + ' = ' + a, 'Check: ' + a + ' × ' + b + ' = ' + k.n(A)] };
      } },
      { id: 'side-perim', title: 'Missing side from the perimeter', blurb: 'Halve the perimeter, then subtract', make: function (k, L) {
        var u = k.pick(['cm', 'm']), s = L === 1 ? sides(k, 2, 9) : L === 2 ? sides(k, 6, 25) : sides(k, 28, 95), a = s[0], b = s[1], P;
        if (L === 4) {
          var t = k.int(2, 5); b = k.int(4, 24); P = 2 * (t + 1) * b;
          return { text: 'The length of a rectangle is ' + (t === 2 ? 'twice' : t + ' times') + ' its width. Its perimeter is ' + k.n(P) + ' ' + u + '. Find the width.', ans: b, unit: u, chk: P / 2 / (t + 1),
            figAfter: k.fig.bar({ rows: [{ name: 'width', parts: [{ w: 1, label: '?' }] }, { name: 'length', parts: Array.apply(null, Array(t)).map(function () { return { w: 1, label: '' }; }) }], label: 'The width is one part and the length is ' + t + ' equal parts' }),
            wrong: [[P / 2, 'only halves the perimeter', 'Half the perimeter is length + width. Now share it into equal parts.'], [P / (t + 1), 'forgets there are two of each side', 'Halve the perimeter first, because each side appears twice.'], [t * b, 'gives the length', 'That is the length. The question asks for the width.'], [P / 2 / t, 'counts too few parts', 'Length is ' + t + ' parts and width is 1 more part.']],
            steps: ['Length + width is half the perimeter: ' + k.n(P) + ' ÷ 2 = ' + k.n(P / 2) + ' ' + u, 'The width is 1 part and the length is ' + t + ' parts. That makes ' + (t + 1) + ' equal parts.', 'Width = ' + k.n(P / 2) + ' ÷ ' + (t + 1) + ' = ' + b + ' ' + u] };
        }
        P = 2 * (a + b); var ask = k.flip(), known = ask ? b : a, un = ask ? a : b;
        return { text: 'The perimeter is ' + P + ' ' + u + '. Find the missing side.', fig: ask ? rect(k, a, b, ['?', b + ' ' + u], 'Rectangle with one side ' + b + ' ' + u + ' and the other side unknown') : rect(k, a, b, [a + ' ' + u, '?'], 'Rectangle with one side ' + a + ' ' + u + ' and the other side unknown'),
          ans: un, unit: u, chk: (P - known - known) / 2,
          wrong: [[P - known, 'subtracts one side only', 'The known side appears twice. Halve the perimeter first.'], [P - 2 * known, 'forgets to halve', 'That is two missing sides together. Halve it.'], [P / 2, 'only halves the perimeter', 'Half the perimeter is length + width. Now subtract the known side.']],
          steps: ['Length + width is half the perimeter: ' + P + ' ÷ 2 = ' + P / 2, 'Subtract the known side: ' + P / 2 + ' − ' + known + ' = ' + un, 'Check: 2 × (' + a + ' + ' + b + ') = ' + P] };
      } },
      { id: 'which', title: 'Area or perimeter?', blurb: 'Round the edge, or covering the inside?', make: function (k, L) {
        var POOL = [['the length of fence to go round a goat pen', 1], ['the amount of grass to cover a football pitch', 0], ['the number of square tiles to cover a kitchen floor', 0], ['the ribbon to go round the edge of a card', 1], ['the distance walked in one lap of a park', 1], ['the paint to cover a wall', 0],
          ['the wood for a frame round a photo', 1], ['the paper to cover a noticeboard', 0], ['the length of lights to hang round a window', 1], ['the cloth needed to cover a table top', 0], ['the carpet to cover a bedroom', 0], ['the rope to mark round a swimming area', 1], ['the plastic sheet to cover a vegetable bed', 0], ['the lace sewn round the edge of a scarf', 1],
          ['the glass to fill a window frame', 0], ['the kerb stones round a car park', 1], ['the space a poster takes up on a door', 0], ['the tape to go round the edge of a court', 1], ['the wall tiles behind a sink', 0], ['the skirting board round a room', 1]];
        if (L === 1) {
          var it = k.pick(POOL);
          return { text: 'You need to find ' + it[0] + '. Do you need the area or the perimeter?', keep: true, choices: [['Area', 'chooses area for an edge', 'This goes along the edge only. The distance round a shape is its perimeter.'], ['Perimeter', 'chooses perimeter for a surface', 'This covers the whole inside. The space inside a shape is its area.']], ans: it[1], chk: it[1] ? 'Perimeter' : 'Area',
            steps: ['Ask: does it go round the edge, or does it cover the inside?', it[1] ? 'Think of ' + it[0] + '. It follows the edge.' : 'Think of ' + it[0] + '. It covers the inside.', it[1] ? 'The distance round the edge is the perimeter.' : 'The space inside is the area.'] };
        }
        var q = k.pick([['a garden', 'the fence round it', 'the grass to cover it'], ['a mirror', 'the frame round it', 'the glass inside the frame', 'cm'], ['a rug', 'the fringe sewn all round it', 'the floor it covers', 'cm'], ['a stage', 'the lights along all its edges', 'the wood to cover it'], ['a pond', 'the path walked once round its edge', 'the net to cover it'], ['a flag', 'the hem along all its edges', 'the cloth to make it', 'cm'], ['a court', 'the line painted round it', 'the rubber to cover it'], ['a tray', 'the rim round it', 'the cork to line it', 'cm']]), Q = q[3] || 'm', QW = Q === 'cm' ? 'centimetres' : 'metres';
        var P = k.flip(), s = L === 2 ? sides(k, 3, 9) : sides(k, 11, 40), a = s[0], b = s[1];
        if (L < 4) { var ap = a + ' + ' + b + ' + ' + a + ' + ' + b, ar = a + ' × ' + b, right = P ? (L === 2 ? ap : '2 × (' + a + ' + ' + b + ')') : ar;
          return { text: q[0].replace(/^a/, 'A') + ' is ' + a + ' ' + Q + ' long and ' + b + ' ' + Q + ' wide. Which calculation gives ' + (P ? q[1] : q[2]) + '?',
            choices: [right, P ? [ar, 'uses area for an edge', 'Length × width counts squares inside. You need the distance round.'] : [L === 2 ? ap : '2 × (' + a + ' + ' + b + ')', 'uses perimeter for a surface', 'That gives the distance round. You need the space inside.'], [a + ' + ' + b, 'adds only two sides', 'That is one length and one width. It is not enough for the edge, and it does not count squares.'], ['2 × ' + a + ' × ' + b, 'mixes the two rules', 'Doubling goes with adding the sides, for perimeter. Area is just length × width.']],
            chk: P ? right : ar, steps: [P ? 'You need ' + q[1] + '. That is a distance, so use perimeter.' : 'You need ' + q[2] + '. That is a surface, so use area.', P ? 'Perimeter counts two sides of ' + a + ' ' + Q + ' and two sides of ' + b + ' ' + Q + '.' : 'Area is length × width.', 'The calculation is ' + right + '.'] }; }
        // level 4: what does a worked number mean?
        var v = P ? 2 * (a + b) : a * b, un = ' ' + Q + (P ? '' : '²');
        return { text: q[0].replace(/^a/, 'A') + ' is ' + a + ' ' + Q + ' long and ' + b + ' ' + Q + ' wide. ' + k.name() + ' works out ' + (P ? '2 × ' + (a + b) : a + ' × ' + b) + ' = ' + k.n(v) + '. What does ' + k.n(v) + ' tell you?',
          choices: [k.n(v) + un + ' is ' + (P ? q[1] : q[2]), [k.n(v) + un + ' is ' + (P ? q[2] : q[1]), 'mixes up area and perimeter', 'Look at the calculation. Adding sides gives the edge. Multiplying sides gives the inside.'], [k.n(v) + ' ' + Q + (P ? '²' : '') + ' is ' + (P ? q[1] : q[2]), 'uses the wrong units', 'Lengths are in ' + QW + '. Areas are in square ' + QW + '.']],
          chk: k.n(v) + ' ' + Q + (P ? '' : '²') + ' is ' + (P ? q[1] : q[2]),
          steps: [P ? a + ' + ' + b + ' = ' + (a + b) + ', so 2 × ' + (a + b) + ' is all four sides.' : a + ' × ' + b + ' counts the square ' + QW + ' inside.', P ? 'That is the perimeter, measured in ' + QW + '.' : 'That is the area, measured in square ' + QW + '.', 'So ' + k.n(v) + un + ' is ' + (P ? q[1] : q[2]) + '.'] };
      } },
      { id: 'l-area', title: 'Area of compound shapes', blurb: 'Split into rectangles, then add', make: function (k, L) {
        var u = k.pick(['cm', 'm']), U = ' ' + u, n, fig, fa, ans, A1, A2, what;
        if (L < 4) {
          n = ellNums(k, L); var W = n.W, H = n.H, a = n.a, b = n.b, low = H - b; A1 = W * low; A2 = (W - a) * b; ans = A1 + A2; what = 'L shape, ' + W + U + ' along the bottom and ' + H + U + ' tall, with a corner missing';
          var cut = [{ a: [0, low], b: [W - a, low], dash: true, c: k.fig.C.ask }], lab = L === 3 ? [W + U, low + U, a + U, '', '', H + U] : [W + U, low + U, '', b + U, (W - a) + U, ''];
          fig = ell(k, W, H, a, b, lab, what, L === 1 ? cut : null); fa = ell(k, W, H, a, b, [W + U, low + U, '', b + U, (W - a) + U, ''], 'The same shape split into two rectangles', cut);
          return { text: 'Find the area of the shape. All corners are right angles.', fig: fig, figAfter: L > 1 ? fa : null, ans: ans, unit: u + '²', chk: W * H - a * b,
            wrong: [[W * H, 'ignores the missing corner', 'That is the area of the full rectangle. A corner is missing.'], [A1, 'finds one part only', 'That is one rectangle. Add the area of the other one.'], [2 * (W + H), 'finds the perimeter', 'That is the distance round. Split the shape and find areas.'], [A1 + H * (W - a), 'counts a part twice', 'Your two rectangles overlap. Draw the split and use the shorter height for the top part.']],
            steps: ['Split the shape into two rectangles.'].concat(L === 3 ? ['Top part: width ' + W + ' − ' + a + ' = ' + (W - a) + ', height ' + H + ' − ' + low + ' = ' + b] : [], ['Bottom rectangle: ' + W + ' × ' + low + ' = ' + A1, 'Top rectangle: ' + (W - a) + ' × ' + b + ' = ' + A2, 'Total area = ' + A1 + ' + ' + A2 + ' = ' + ans + ' ' + u + '²']) };
        }
        n = youNums(k); ans = n.W * n.H - n.a * n.b;
        return { text: 'Find the area of the shape. All corners are right angles.', fig: you(k, n, [n.W + U, n.H + U, '', n.b + U, n.a + U, '', '', ''], 'U shape: a rectangle ' + n.W + U + ' by ' + n.H + U + ' with a notch ' + n.a + U + ' wide and ' + n.b + U + ' deep cut from the top'), ans: ans, unit: u + '²', chk: n.p * n.H + (n.W - n.p - n.a) * n.H + n.a * (n.H - n.b),
          wrong: [[n.W * n.H, 'ignores the notch', 'Take away the area of the piece that is missing.'], [n.W * n.H + n.a * n.b, 'adds the notch', 'The notch is not part of the shape. Subtract it.'], [n.a * n.b, 'finds the notch only', 'That is the missing piece. Subtract it from the full rectangle.']],
          steps: ['Imagine the full rectangle: ' + n.W + ' × ' + n.H + ' = ' + n.W * n.H, 'The missing piece: ' + n.a + ' × ' + n.b + ' = ' + n.a * n.b, 'Area = ' + n.W * n.H + ' − ' + n.a * n.b + ' = ' + ans + ' ' + u + '²'] };
      } },
      { id: 'l-perim', title: 'Perimeter of compound shapes', blurb: 'Find every side before you add', make: function (k, L) {
        var u = k.pick(['cm', 'm']), U = ' ' + u, n, ans, fig, all;
        if (L < 4) {
          n = ellNums(k, L); var W = n.W, H = n.H, a = n.a, b = n.b, low = H - b, full = [W, low, a, b, W - a, H], hide = L === 1 ? [] : L === 2 ? [k.pick([2, 3])] : k.pick([[2, 3], [1, 4], [2, 1], [4, 3]]); all = full; ans = 2 * (W + H);
          fig = ell(k, W, H, a, b, full.map(function (x, i) { return hide.indexOf(i) >= 0 ? '?' : x + U; }), 'L shape, ' + W + U + ' along the bottom and ' + H + U + ' tall' + (hide.length ? ', with ' + (hide.length === 1 ? 'one side' : 'two sides') + ' not labelled' : ', all six sides labelled'));
          var seen = full.filter(function (x, i) { return hide.indexOf(i) < 0; }).reduce(function (p, c) { return p + c; }, 0), WHY = { 1: H + ' − ' + b + ' = ' + low, 2: W + ' − ' + (W - a) + ' = ' + a, 3: H + ' − ' + low + ' = ' + b, 4: W + ' − ' + a + ' = ' + (W - a) };
          return { text: 'Find the perimeter of the shape. All corners are right angles.', fig: fig, ans: ans, unit: u, chk: full.reduce(function (p, c) { return p + c; }, 0),
            wrong: [[seen, 'leaves out the sides without a number', 'Some sides have no number. Work them out, then add all six sides.'], [W * H - a * b, 'finds the area', 'That is the space inside. Add the side lengths instead.'], [W + H, 'adds only two sides', 'Go all the way round. This shape has six sides.'], [ans - 2 * b, 'misses the step', 'Trace the edge with a finger and count six sides.']],
            steps: (hide.length ? hide.map(function (i) { return (i === 2 || i === 4 ? 'Missing side going across: ' : 'Missing side going up: ') + WHY[i] + U; }) : ['Start at one corner and go all the way round. There are six sides.']).concat(['Add all six sides: ' + full.join(' + '), 'Perimeter = ' + ans + U]) };
        }
        n = youNums(k); all = [n.W, n.H, n.W - n.p - n.a, n.b, n.a, n.b, n.p, n.H]; ans = 2 * (n.W + n.H + n.b);
        return { text: 'Find the perimeter of the shape. All corners are right angles.', fig: you(k, n, [n.W + U, n.H + U, '', n.b + U, '', '', '', ''], 'U shape: ' + n.W + U + ' wide and ' + n.H + U + ' tall, with a notch ' + n.b + U + ' deep cut from the top'), ans: ans, unit: u, chk: all.reduce(function (p, c) { return p + c; }, 0),
          wrong: [[2 * (n.W + n.H), 'ignores the notch', 'The two sides going down into the notch make the edge longer. Add them.'], [2 * (n.W + n.H) + n.b, 'adds one side of the notch', 'The notch has two sides going down. Add both.'], [2 * (n.W + n.H) - 2 * n.b, 'subtracts the notch', 'A notch takes away area, but it adds to the edge.']],
          steps: ['The top pieces and the bottom of the notch fit together to make ' + n.W + U + ' across.', 'So the sides going across add to 2 × ' + n.W + ' = ' + 2 * n.W, 'The sides going up and down are ' + n.H + ' + ' + n.H + ' + ' + n.b + ' + ' + n.b + ' = ' + 2 * (n.H + n.b), 'Perimeter = ' + 2 * n.W + ' + ' + 2 * (n.H + n.b) + ' = ' + ans + U] };
      } },
      { id: 'compare', title: 'Same perimeter, different area', blurb: 'Long and thin, or nearly square?', make: function (k, L) {
        if (L > 2) {
          // the largest area for a fixed perimeter, whole-number sides
          var half = L === 3 ? 2 * k.int(4, 20) : 2 * k.int(5, 20) + 1, P = 2 * half, x = Math.floor(half / 2), y = half - x, thing = k.pick(['a rabbit run', 'a vegetable plot', 'a play area', 'a camel pen', 'a sandpit', 'a duck pen']);
          var best = 0; for (var i = 1; i < half; i++) best = Math.max(best, i * (half - i));
          return { text: k.name() + ' has ' + P + ' m of fence for ' + thing + '. It must be a rectangle with sides in whole metres. What is the largest area it can have?' + (L === 3 ? ' A square is a rectangle too.' : ''), ans: x * y, unit: 'm²', chk: best,
            wrong: [[half - 1, 'makes the thinnest rectangle', 'A thin rectangle has a small area. Try sides that are closer together.'], [(x - 1) * (y + 1), 'stops one step early', 'Close! Try sides that are even closer in length.'], [P, 'gives the perimeter', 'That is the length of the fence. Find the space inside.'], [half * half, 'forgets to halve the perimeter', 'Length + width is only half of the fence.']],
            steps: ['Length + width = ' + P + ' ÷ 2 = ' + half + ' m', 'The area is largest when the sides are as close as they can be: ' + y + ' m and ' + x + ' m.', 'Area = ' + y + ' × ' + x + ' = ' + x * y + ' m²'] };
        }
        var a, b, c, d, u = k.pick(['cm', 'm']), kind = k.int(0, 2), g = 0; // which of A and B has the greater area
        do { a = k.int(2, L === 1 ? 8 : 14); b = k.int(2, 8); if (kind < 2 || L === 1) { c = k.int(2, a + b - 2); d = a + b - c; if (L === 1 && kind === 2) { d = k.int(2, 8); } } else { c = k.int(2, 14); d = k.int(2, 8); } } while ((a < b || c < d || a === c && b === d || a > 4 * b || c > 4 * d || d > 8 || c > 14) && g++ < 900);
        var A = a * b, B = c * d, p1 = 2 * (a + b), p2 = 2 * (c + d), ask = L === 1 ? 'area' : k.pick(['area', 'perimeter']), v = ask === 'area' ? [A, B] : [p1, p2], ix = v[0] > v[1] ? 0 : v[0] < v[1] ? 1 : 2;
        var z = Math.min((L === 1 ? 210 : 140) / Math.max(a, c), 120 / Math.max(b, d), 26); // one scale for both
        function pic(x, y, n) { return k.fig.svg(230, 175, two(x, y, z, L === 1) + k.fig.text(L === 1 ? 115 : 95, 12, n, { size: 18, c: k.fig.C.blue }) + (L === 1 ? '' : k.fig.text(95, 40 + y * z, x + ' ' + u, { size: 16 }) + k.fig.text(95 + x * z / 2 + 5, 26 + y * z / 2, y + ' ' + u, { size: 16, a: 'start' })), 'Rectangle ' + n + ', ' + x + (L === 1 ? ' squares' : ' ' + u) + ' by ' + y + (L === 1 ? ' squares' : ' ' + u)); }
        var tip = ask === 'area' ? 'Work out length × width for each one, then compare.' : 'Work out 2 × (length + width) for each one, then compare.', sl = ask === 'area' ? 'judges area by looking' : 'judges perimeter by looking';
        return { text: 'Which rectangle has the greater ' + ask + '?', fig: k.fig.row([pic(a, b, 'A'), pic(c, d, 'B')]), keep: true, ans: ix, chk: ix === 2 ? 'They are the same' : ix ? 'Rectangle B' : 'Rectangle A',
          choices: [['Rectangle A', sl, tip], ['Rectangle B', sl, tip], ['They are the same', ask === 'area' && p1 === p2 ? 'thinks the same perimeter means the same area' : ask === 'perimeter' && A === B ? 'thinks the same area means the same perimeter' : sl, ask === 'area' && p1 === p2 ? 'The perimeters match, but the areas do not have to. ' + tip : tip]],
          steps: ask === 'area' ? ['A: ' + a + ' × ' + b + ' = ' + A, 'B: ' + c + ' × ' + d + ' = ' + B, ix === 2 ? 'The areas are equal.' : 'Rectangle ' + 'AB'[ix] + ' has the greater area.'] : ['A: 2 × (' + a + ' + ' + b + ') = ' + p1, 'B: 2 × (' + c + ' + ' + d + ') = ' + p2, ix === 2 ? 'The perimeters are equal.' : 'Rectangle ' + 'AB'[ix] + ' has the greater perimeter.'] };
      } },
      { id: 'mistake', title: 'Find the mistake', blurb: 'What went wrong, and how do you fix it?', make: function (k, L) {
        var who = k.name(), s = sides(k, L < 3 ? 3 : 12, L < 3 ? 12 : 30), a = s[0], b = s[1], t = k.int(0, L === 1 ? 1 : 4), u = k.pick(['cm', 'm']), U = ' ' + u;
        var M = { ap: 'They found the area, not the perimeter', pa: 'They found the perimeter, not the area', two: 'They added only two of the four sides', half: 'They forgot to halve the perimeter', one: 'They took the known side away only once', div: 'They subtracted when they should divide', none: 'Nothing is wrong' };
        var C = [
          { say: 'The perimeter of the rectangle is ' + a * b + U + '.', r: 'ap', o: ['two', 'pa'], fix: ['Perimeter = 2 × (' + a + ' + ' + b + ') = ' + 2 * (a + b) + U, a + ' × ' + b + ' = ' + a * b + ' is length × width.', 'Length × width gives the area.'] },
          { say: 'The area of the rectangle is ' + 2 * (a + b) + U + '².', r: 'pa', o: ['ap', 'two'], fix: ['Area = ' + a + ' × ' + b + ' = ' + a * b + U + '²', '2 × (' + a + ' + ' + b + ') = ' + 2 * (a + b) + ' is the distance round.', 'The distance round is the perimeter.'] },
          { say: 'The perimeter of the rectangle is ' + (a + b) + U + '.', r: 'two', o: ['ap', 'pa'], fix: ['Perimeter = 2 × (' + a + ' + ' + b + ') = ' + 2 * (a + b) + U, a + ' + ' + b + ' = ' + (a + b) + ' is one length and one width.', 'The other two sides are missing.'] },
          { say: 'The perimeter is ' + 2 * (a + b) + U + ' and one side is ' + b + U + ', so the other side is ' + 2 * a + U + '.', hide: 1, r: 'half', o: ['one', 'two'], fix: [2 * (a + b) + ' − ' + b + ' − ' + b + ' = ' + 2 * a + ' is two missing sides together.', 'Halve it: ' + 2 * a + ' ÷ 2 = ' + a + U, 'The other side is ' + a + U + '.'] },
          { say: 'The area is ' + a * b + U + '² and one side is ' + b + U + ', so the other side is ' + (a * b - b) + U + '.', hide: 1, r: 'div', o: ['half', 'pa'], fix: [a * b + ' − ' + b + ' = ' + (a * b - b) + ', but sides multiply to give the area.', 'Divide: ' + a * b + ' ÷ ' + b + ' = ' + a + U, 'The other side is ' + a + U + '.'] }][t];
        if (a * b === 2 * (a + b)) { a++; return this.make(k, L); }
        if (L > 2 && k.flip(0.3)) { C = [{ say: 'The perimeter of the rectangle is ' + 2 * (a + b) + U + '.', r: 'none', o: ['two', 'ap'], fix: ['2 × (' + a + ' + ' + b + ') = 2 × ' + (a + b) + ' = ' + 2 * (a + b), 'Going all round gives ' + a + ' + ' + b + ' + ' + a + ' + ' + b + ' = ' + 2 * (a + b), 'The answer is right.'] }, { say: 'The area of the rectangle is ' + a * b + U + '².', r: 'none', o: ['pa', 'two'], fix: [a + ' × ' + b + ' = ' + a * b, 'Area is measured in square units, and they used them.', 'The answer is right.'] }][k.int(0, 1)]; }
        var o = C.o.slice(); if (L > 1 && C.r !== 'none') o[1] = 'none';
        return { text: who + ' says: “' + C.say + '” What went wrong?'.replace('What went wrong?', L > 2 ? 'What do you think?' : 'What went wrong?'), fig: C.hide ? rect(k, a, b, ['?', b + U], 'Rectangle with one side ' + b + U + ' and the other side unknown') : rect(k, a, b, [a + U, b + U], 'Rectangle with sides ' + a + U + ' and ' + b + U),
          choices: [M[C.r]].concat(o.map(function (x) { return [M[x], x === 'none' ? 'does not spot the mistake' : 'picks another mistake', 'Work it out yourself first. Then compare your number with theirs.']; })), chk: M[C.r], steps: C.fix };
      } },
      { id: 'stories', title: 'Area and perimeter stories', blurb: 'Fences, tiles, paint and costs', make: function (k, L) {
        var w = k.name(), s = L < 3 ? sides(k, 4, 12) : sides(k, 11, 24), a = s[0], b = s[1], P = 2 * (a + b), A = a * b, c = k.pick(L < 3 ? [2, 3, 4, 5] : [5, 6, 8, 9]), pw = 'finds the area', aw = 'finds the perimeter', pt = 'This goes along the edge, so use perimeter.', at = 'This covers the inside, so use area.', per = 'Perimeter = 2 × (' + a + ' + ' + b + ') = ' + P + ' m', ar = 'Area = ' + a + ' × ' + b + ' = ' + k.n(A) + ' m²', T;
        if (L === 1) T = [
          { t: w + ' puts a fence all round a ' + a + ' m by ' + b + ' m garden. How much fence do they need?', v: P, u: 'm', e: 1 }, { t: 'A classroom floor is ' + a + ' m by ' + b + ' m. How many square metres of carpet will cover it?', v: A, u: 'm²' },
          { t: w + ' jogs once round the edge of a ' + a + ' m by ' + b + ' m court. How far do they jog?', v: P, u: 'm', e: 1 }, { t: 'A wall in the school hall is ' + a + ' m long and ' + b + ' m high. What area must be painted?', v: A, u: 'm²' },
          { t: 'Lights go all round the edge of a ' + a + ' m by ' + b + ' m roof terrace. How long is the string of lights?', v: P, u: 'm', e: 1 }, { t: 'A shade sail covers a ' + a + ' m by ' + b + ' m play area. What is the area of the sail?', v: A, u: 'm²' }];
        else if (L === 2) T = [
          { t: 'A pen for goats is ' + a + ' m by ' + b + ' m. Fence costs SAR ' + c + ' for each metre. What does the fence cost?', v: P * c, p: 'SAR', e: 1, s: ['Cost = ' + P + ' × ' + c + ' = SAR ' + k.n(P * c)] }, { t: 'A patio is ' + a + ' m by ' + b + ' m. Tiles cost SAR ' + c * 10 + ' for each square metre. What do the tiles cost?', v: A * c * 10, p: 'SAR', s: ['Cost = ' + A + ' × ' + c * 10 + ' = SAR ' + k.n(A * c * 10)], c: c * 10 },
          { t: w + ' runs ' + c + ' times round a ' + a + ' m by ' + b + ' m hall. How far do they run?', v: P * c, u: 'm', e: 1, s: ['Total = ' + P + ' × ' + c + ' = ' + k.n(P * c) + ' m'] }, { t: 'A lawn is ' + a + ' m by ' + b + ' m. Each square metre needs ' + c + ' litres of water. How much water does the lawn need?', v: A * c, u: 'litres', s: ['Water = ' + A + ' × ' + c + ' = ' + k.n(A * c) + ' litres'] },
          { t: 'Trim goes round a ' + a + ' m by ' + b + ' m stage. It costs SAR ' + c + ' for each metre. What does the trim cost?', v: P * c, p: 'SAR', e: 1, s: ['Cost = ' + P + ' × ' + c + ' = SAR ' + k.n(P * c)] }, { t: 'A wall is ' + a + ' m long and ' + b + ' m high. It gets ' + c + ' coats of paint. What area is painted in all?', v: A * c, u: 'm²', s: ['Total painted = ' + A + ' × ' + c + ' = ' + k.n(A * c) + ' m²'] }];
        else if (L === 3) { var g = k.int(2, 4), d = k.int(2, 5), q = k.int(2, 4); T = [
          { t: 'A fence goes round a ' + a + ' m by ' + b + ' m yard, with a gap of ' + g + ' m for a gate. How much fence is needed?', v: P - g, u: 'm', e: 1, s: ['Leave out the gate: ' + P + ' − ' + g + ' = ' + (P - g) + ' m'], x: [P, 'forgets the gap', 'Take away the gap, because there is no fence there.'] },
          { t: 'A wall is ' + a + ' m by ' + b + ' m. It has a window ' + d + ' m by ' + q + ' m. What area of wall is left to paint?', v: A - d * q, u: 'm²', s: ['Window: ' + d + ' × ' + q + ' = ' + d * q + ' m²', 'Left to paint: ' + A + ' − ' + d * q + ' = ' + (A - d * q) + ' m²'], x: [A, 'forgets the window', 'Take away the area of the window.'] },
          { t: 'A hall floor is ' + a + ' m by ' + b + ' m. A rug ' + d + ' m by ' + q + ' m lies on it. What area of floor can you still see?', v: A - d * q, u: 'm²', s: ['Rug: ' + d + ' × ' + q + ' = ' + d * q + ' m²', 'Floor you can see: ' + A + ' − ' + d * q + ' = ' + (A - d * q) + ' m²'], x: [A, 'forgets the rug', 'Take away the area under the rug.'] },
          { t: 'Skirting board goes round a ' + a + ' m by ' + b + ' m room, but not across the ' + g + ' m wide doorway. How much is needed?', v: P - g, u: 'm', e: 1, s: ['Leave out the doorway: ' + P + ' − ' + g + ' = ' + (P - g) + ' m'], x: [P, 'forgets the gap', 'Take away the doorway, because there is no board there.'] }]; }
        else { var B = k.int(4, 9), cc = k.int(6, 14), half = B + cc, sq = k.int(6, 20), n = k.int(2, 4); T = [
          { t: w + ' uses ' + 2 * half + ' m of fence round a rectangular plot. One side is ' + B + ' m. What is the area of the plot?', v: B * cc, u: 'm²', full: ['Length + width = ' + 2 * half + ' ÷ 2 = ' + half + ' m', 'Other side = ' + half + ' − ' + B + ' = ' + cc + ' m', 'Area = ' + cc + ' × ' + B + ' = ' + B * cc + ' m²'], x: [(2 * half - B) * B, 'takes one side from the whole perimeter', 'Halve the perimeter first. Then subtract the side you know.'] },
          { t: 'A rectangular rooftop has an area of ' + B * cc + ' m². One side is ' + B + ' m. A rail goes all round it. How long is the rail?', v: 2 * half, u: 'm', full: ['Other side = ' + B * cc + ' ÷ ' + B + ' = ' + cc + ' m', 'Length + width = ' + cc + ' + ' + B + ' = ' + half + ' m', 'Rail = 2 × ' + half + ' = ' + 2 * half + ' m'], x: [half, 'adds only two sides', 'The rail goes along all four sides.'] },
          { t: 'A square courtyard has a perimeter of ' + 4 * sq + ' m. What is its area?', v: sq * sq, u: 'm²', full: ['One side = ' + 4 * sq + ' ÷ 4 = ' + sq + ' m', 'Area = side × side', 'Area = ' + sq + ' × ' + sq + ' = ' + sq * sq + ' m²'], x: [4 * sq * 4, 'multiplies the perimeter by 4', 'Divide the perimeter by 4 to get one side first.'] },
          { t: 'A path ' + n + ' m wide goes all round a ' + (a + 0) + ' m by ' + b + ' m pool. What is the perimeter of the outside edge of the path?', v: 2 * (a + 2 * n + b + 2 * n), u: 'm', full: ['The path adds ' + n + ' m at both ends, so each side grows by ' + 2 * n + ' m.', 'Outside edge: ' + (a + 2 * n) + ' m by ' + (b + 2 * n) + ' m', 'Perimeter = 2 × (' + (a + 2 * n) + ' + ' + (b + 2 * n) + ') = ' + 2 * (a + b + 4 * n) + ' m'], x: [2 * (a + b + 2 * n), 'adds the path at one end only', 'There is path at both ends of each side, so add the width twice.'] }]; }
        var q2 = k.pick(T), W = [], m = q2.c || (L === 2 ? c : 1); if (q2.x) W.push(q2.x);
        if (!q2.full) { W.push(q2.e ? [A * m, pw, pt] : [P * m, aw, at]); if (m > 1) W.push([q2.e ? P : A, 'stops after one step', 'Good start. Now read the last part of the story again.']); if (q2.e) W.push([(a + b) * m, 'adds only two sides', 'Go all the way round. Count four sides.']); }
        return { text: q2.t, ans: q2.v, unit: q2.u, pre: q2.p, chk: check(q2, L, a, b, c), wrong: W, steps: q2.full || [q2.e ? 'It goes along the edge, so find the perimeter.' : 'It covers a surface, so find the area.', q2.e ? per : ar].concat(q2.s || []) };
      } }
    ]
  });
  function two(x, y, z, grid) { var x0 = (grid ? 115 : 95) - x * z / 2, b = '', i, j, n = grid ? 1 : 0; function sq(p, q, w, h) { b += '<rect x="' + p.toFixed(1) + '" y="' + q.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" fill="#DCE7FB" stroke="#1B3A8C" stroke-width="' + (n ? 1.4 : 2.5) + '"/>'; } if (!grid) sq(x0, 26, x * z, y * z); else for (i = 0; i < y; i++) for (j = 0; j < x; j++) sq(x0 + j * z, 26 + i * z, z, z); return b; }
  // the story answer again from the numbers in its own words
  function check(q, L, a, b, c) {
    var n = (q.t.match(/\d+/g) || []).map(Number), t = q.t, i, s = 0;
    if (L === 1) { if (q.e) return a + b + a + b; for (i = 0; i < b; i++) s += a; return s; }
    if (L === 2) return q.e ? c * a + c * b + c * a + c * b : a * (b * (q.c || c));
    if (L === 3) return q.e ? a + b + a + (b - n[2]) : (a - n[2]) * b + n[2] * (b - n[3]);
    if (/uses/.test(t)) return n[1] * (n[0] - 2 * n[1]) / 2;
    if (/rooftop/.test(t)) return 2 * n[0] / n[1] + 2 * n[1];
    if (/courtyard/.test(t)) return n[0] * n[0] / 16;
    return 2 * n[1] + 2 * n[2] + 8 * n[0];
  }
})();
