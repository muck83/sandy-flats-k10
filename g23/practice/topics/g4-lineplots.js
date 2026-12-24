/* Grade 4 topic: line plots with halves, quarters and eighths (4.MD.4). Written to curriculum/k10/TOPIC-BRIEF.md. */
(function () {
  // [what was measured (axis), one of them, many of them, unit, longest word, shortest word, smallest whole]
  var THINGS = [
    ['Pencil length (cm)', 'pencil', 'pencils', 'cm', 'longest', 'shortest', 8], ['Leaf length (cm)', 'leaf', 'leaves', 'cm', 'longest', 'shortest', 3], ['Water drunk (litres)', 'child', 'children', 'litres', 'most', 'least', 0],
    ['Ribbon length (m)', 'ribbon', 'ribbons', 'm', 'longest', 'shortest', 1], ['Shell width (cm)', 'shell', 'shells', 'cm', 'widest', 'narrowest', 2], ['Mass of dates (kg)', 'box', 'boxes', 'kg', 'heaviest', 'lightest', 1],
    ['Walk to school (km)', 'walk', 'walks', 'km', 'longest', 'shortest', 0], ['Seedling height (cm)', 'seedling', 'seedlings', 'cm', 'tallest', 'shortest', 4], ['Time spent reading (hours)', 'child', 'children', 'hours', 'longest', 'shortest', 0], ['Mass of parcel (kg)', 'parcel', 'parcels', 'kg', 'heaviest', 'lightest', 2]];
  // plain text for SVG labels ('1 3/4' is stacked) and marked-up text for sentences
  function low(k, n, d) { var g = k.gcd(n, d) || 1; return [n / g, d / g]; }
  function pt(k, n, d) { var w = Math.floor(n / d), r = n % d, q = low(k, r, d); return r ? (w ? w + ' ' : '') + q[0] + '/' + q[1] : String(w); }
  function mk(k, n, d) { return n ? k.mix(n, d) : '0'; }
  // a data set: list of counts for each tick. d is the denominator, lo the first tick in d-ths, n the number of ticks
  function data(k, L, t) {
    var d = L === 1 ? k.pick([2, 4]) : L === 2 ? 4 : 8, n = d === 2 ? 7 : d === 4 ? k.pick([7, 9]) : 9, lo = t[6] * d, c = [], i, tot = 0, max = L < 3 ? 4 : 5;
    if (lo === 0) lo = d === 2 ? 1 : d === 4 ? 1 : 0; if (lo === 0) lo = 1;
    for (i = 0; i < n; i++) c.push(k.flip(0.22) ? 0 : k.int(1, max));
    if (!c[0] && !c[1]) c[1] = 2; if (!c[n - 1] && !c[n - 2]) c[n - 2] = 1; c.forEach(function (x) { tot += x; });
    return { d: d, lo: lo, n: n, c: c, tot: tot };
  }
  function list(D) { var l = []; D.c.forEach(function (x, i) { for (var j = 0; j < x; j++) l.push(D.lo + i); }); return l; }
  function plot(k, D, t, lab) { return k.fig.dots({ min: D.lo / D.d, max: (D.lo + D.n - 1) / D.d, step: 1 / D.d, data: list(D).map(function (v) { return v / D.d; }), x: true, every: 1, xl: t[0], fmt: function (v) { return pt(k, Math.round(v * D.d), D.d); }, label: lab || 'Line plot. ' + t[0] + ', from ' + pt(k, D.lo, D.d) + ' to ' + pt(k, D.lo + D.n - 1, D.d) }); }
  // the unit after a number: 1/2 litre, 1 litre, 2 litres
  function un(t, x) { return ' ' + (x <= 1 ? t[3].replace(/^(litre|hour)s$/, '$1') : t[3]); }
  function setup(k, L) { var t = k.pick(THINGS); return { t: t, D: data(k, L, t) }; }
  function some(D) { var l = []; D.c.forEach(function (x, i) { if (x) l.push(i); }); return l; }
  function xs(n) { return n === 1 ? 'one X' : n + ' Xs'; }
  var PEOPLE = /child|walk/;

  G23Topic({
    id: 'g4-lineplots', grade: '4', strand: 'Measurement and geometry', standard: '4.MD.4', also: [], title: 'Line plots with fractions', icon: '📊', after: ['da-lineplots', 'g4-frac-equiv', 'g4-frac-add'],
    skills: [
      { id: 'read', title: 'Read a line plot', blurb: 'Each X is one measurement', make: function (k, L) {
        var S = setup(k, L), D = S.D, t = S.t, U = ' ' + t[3], i, one = 'Each X is one ' + t[1] + '. ';
        if (L < 4) {
          i = L === 1 ? k.pick(some(D)) : k.int(0, D.n - 1); var v = D.lo + i, nb = i ? D.c[i - 1] : D.c[i + 1];
          var twin = L === 3 && low(k, v % D.d, D.d)[1] < 8 && v % D.d ? k.f(v % D.d, D.d, Math.floor(v / D.d) || null) : mk(k, v, D.d);
          return { text: 'Each X is one ' + t[1] + '. How many ' + t[2] + ' are marked at ' + twin + un(t, v / D.d) + '?', fig: plot(k, D, t), ans: D.c[i], chk: list(D).filter(function (x) { return x === v; }).length,
            wrong: [[nb, 'reads the next mark', 'Put a finger on the number line first. Then count the Xs straight above it.'], [D.tot, 'counts every X', 'Count only the Xs above ' + mk(k, v, D.d) + '.']],
            steps: ['Find ' + twin + ' on the number line' + (twin !== mk(k, v, D.d) ? '. It is the same as ' + mk(k, v, D.d) + '.' : '.'), 'Count the Xs straight above that mark.', D.c[i] ? 'There ' + (D.c[i] === 1 ? 'is one X' : 'are ' + D.c[i] + ' Xs') + ', so the answer is ' + D.c[i] + '.' : 'There are no Xs, so the answer is 0.'] };
        }
        // level 4: the most common measurement (one winner only)
        i = k.int(1, D.n - 2); D.c = D.c.map(function (x, j) { return j === i ? 6 : Math.min(x, 4); }); D.tot = D.c.reduce(function (a, b) { return a + b; }, 0); var w = D.lo + i, end = D.lo + some(D).pop();
        return { text: one + 'Which measurement is the most common?', fig: plot(k, D, t), ans: w / D.d, form: 'frac', unit: t[3], chk: (function () { var m = {}, b = 0, bv = 0; list(D).forEach(function (x) { m[x] = (m[x] || 0) + 1; if (m[x] > b) { b = m[x]; bv = x; } }); return bv / D.d; })(),
          wrong: [[6, 'gives the number of Xs', 'That is how many Xs there are. Read the number under the tallest stack.'], [end / D.d, 'gives the largest measurement', 'Most common means the tallest stack, not the biggest number.']],
          steps: ['The most common measurement has the tallest stack of Xs.', 'The tallest stack has 6 Xs.', 'Read the number line under it: ' + mk(k, w, D.d) + U] };
      } },
      { id: 'total', title: 'How many altogether?', blurb: 'Count all the Xs, or find a missing part', make: function (k, L) {
        var S = setup(k, L === 1 ? 1 : L - 1), D = S.D, t = S.t, U = ' ' + t[3], full = D.c.filter(Boolean);
        if (L < 3) return { text: 'Each X is one ' + t[1] + '. How many ' + t[2] + ' are on the line plot altogether?', fig: plot(k, D, t), ans: D.tot, chk: list(D).length,
          wrong: [[D.n, 'counts the marks on the line', 'Count the Xs, not the marks. Each X is one ' + t[1] + '.'], [full.length, 'counts the stacks', 'Some stacks have more than one X. Count every X.'], [D.tot - 1, 'misses an X', 'Count again, one stack at a time.'], [D.tot + 1, 'counts an X twice', 'Count again, one stack at a time.']],
          steps: ['Every X is one ' + t[1] + ', so count all the Xs.', 'Stack by stack: ' + full.join(' + '), 'Total = ' + D.tot] };
        // some are still missing from the plot
        var more = k.int(3, 9), all = D.tot + more, i = k.pick(some(D)), v = D.lo + i;
        if (L === 3) return { text: all + ' ' + t[2] + ' should be on the plot. How many Xs are still missing?', fig: plot(k, D, t), ans: more, chk: all - list(D).length,
          wrong: [[D.tot, 'counts the Xs already there', 'Good count. Now subtract it from ' + all + '.'], [all + D.tot, 'adds instead of subtracts', 'You know the total. Take away the Xs that are already there.'], [all - full.length, 'counts the stacks', 'Count every X, not every stack.']],
          steps: ['Xs on the plot: ' + full.join(' + ') + ' = ' + D.tot, 'There should be ' + all + ' Xs.', all + ' − ' + D.tot + ' = ' + more] };
        return { text: 'The Xs above ' + mk(k, v, D.d) + U + ' were rubbed out. The full plot had ' + D.tot + ' Xs. How many Xs belong there?', key: D.c.join() + '|' + i, fig: plot(k, { d: D.d, lo: D.lo, n: D.n, c: D.c.map(function (x, j) { return j === i ? 0 : x; }) }, t), ans: D.c[i], chk: list(D).filter(function (x) { return x === v; }).length,
          wrong: [[D.tot - D.c[i], 'counts the Xs that are left', 'Good count. Now subtract it from the total.'], [D.tot, 'gives the total', 'Take away the Xs you can still see.']],
          steps: ['Count the Xs that are left: ' + (D.tot - D.c[i]), 'There were ' + D.tot + ' measurements in all.', 'Missing: ' + D.tot + ' − ' + (D.tot - D.c[i]) + ' = ' + D.c[i]] };
      } },
      { id: 'least', title: 'At least, more than, less than', blurb: 'Which stacks count?', make: function (k, L) {
        var S = setup(k, L), D = S.D, t = S.t, U = ' ' + t[3], i = k.int(2, D.n - 3), v = D.lo + i, type, a, b, f;
        if (!D.c[i]) { D.c[i] = 2; D.tot += 2; }
        type = L === 1 ? k.pick(['more than', 'less than']) : L < 4 ? k.pick(['at least', 'at most', 'more than', 'less than']) : 'between'; a = i; b = Math.min(D.n - 1, i + k.int(2, 3)); if (type === 'between' && !D.c[b]) { D.c[b] = 1; D.tot++; }
        f = { 'more than': function (j) { return j > i; }, 'less than': function (j) { return j < i; }, 'at least': function (j) { return j >= i; }, 'at most': function (j) { return j <= i; }, between: function (j) { return j >= a && j <= b; } }[type];
        var use = D.c.filter(function (x, j) { return f(j); }), ans = use.reduce(function (p, c) { return p + c; }, 0), inc = /at|be/.test(type), other = D.c.reduce(function (p, c, j) { return p + ({ 'more than': j < i, 'at least': j <= i, 'less than': j > i, 'at most': j >= i, between: j > a && j < b }[type] ? c : 0); }, 0);
        var edge = type === 'between' ? ans - D.c[a] : inc ? ans - D.c[i] : ans + D.c[i], stop = mk(k, v, D.d), V = v / D.d, V2 = (D.lo + b) / D.d;
        return { text: type === 'between' ? 'How many Xs are from ' + stop + ' to ' + mk(k, D.lo + b, D.d) + U + '? Count both ends.' : 'How many Xs show ' + type + ' ' + stop + un(t, V) + '?', fig: plot(k, D, t), ans: ans,
          chk: list(D).filter(function (x) { x /= D.d; return type === 'between' ? x >= V && x <= V2 : type === 'more than' ? x > V : type === 'less than' ? x < V : type === 'at least' ? x >= V : x <= V; }).length,
          wrong: [[edge, inc ? 'leaves out the end value' : 'includes the end value', type === 'between' ? 'Both ends count this time.' : inc ? '“' + type.replace('a', 'A') + '” includes ' + stop + ' itself.' : '“' + type.replace(/^./, function (c) { return c.toUpperCase(); }) + '” does not include ' + stop + ' itself.'], [other, type === 'between' ? 'leaves out both ends' : 'counts the wrong side', type === 'between' ? 'Both ends count this time.' : 'Look which way the numbers grow. Bigger measurements are on the right.'], [D.c[i], 'counts one stack only', 'Count every stack that fits, not just one.'], [use.filter(Boolean).length, 'counts the stacks', 'Count every X in those stacks.']],
          steps: [type === 'between' ? 'Start at ' + stop + ' and stop at ' + mk(k, D.lo + b, D.d) + '. Both ends count.' : type === 'at least' ? '“At least ' + stop + '” means ' + stop + ' or more.' : type === 'at most' ? '“At most ' + stop + '” means ' + stop + ' or less.' : type === 'more than' ? '“More than ' + stop + '” means to the right of ' + stop + ', not on it.' : '“Less than ' + stop + '” means to the left of ' + stop + ', not on it.', 'Add the Xs in those stacks: ' + (use.length ? use.join(' + ') : '0'), 'Total = ' + ans] };
      } },
      { id: 'range', title: 'Longest and shortest', blurb: 'Subtract the smallest from the largest', make: function (k, L) {
        var S = setup(k, L), D = S.D, t = S.t, U = ' ' + t[3], e0, e1; do { e0 = k.int(0, 2); e1 = k.int(D.n - 3, D.n - 1); } while ((e1 - e0) % D.d === 0); D.c = D.c.map(function (x, j) { return j < e0 || j > e1 ? 0 : j === e0 || j === e1 ? x || 1 : x; }); var s = some(D), a = D.lo + s[0], b = D.lo + s[s.length - 1], people = PEOPLE.test(t[1]);
        if (L === 4) { // difference between two chosen stacks: the tallest and the smallest measurement
          var i = k.pick(s.slice(1, -1).length ? s.slice(1, -1) : [s[1]]); D.c = D.c.map(function (x, j) { return j === i ? 6 : Math.min(x, 4); }); var m = D.lo + i, up = k.flip(), hi = up ? b : m, lo = up ? m : a;
          return { text: 'What is the difference between the most common measurement and the ' + (up ? 'largest' : 'smallest') + ' measurement?', fig: plot(k, D, t), ans: (hi - lo) / D.d, form: 'frac', unit: t[3], chk: hi / D.d - lo / D.d,
            wrong: [[(b - a) / D.d, 'uses largest and smallest', 'Find the tallest stack. That measurement is the most common.'], [hi - lo, 'counts the gaps as wholes', 'Each gap on this number line is ' + k.f(1, D.d) + ', not 1.'], [(up ? m - a : b - m) / D.d, 'uses the wrong end', 'Read the question again. Do you need the largest or the smallest?']],
            steps: ['Most common (tallest stack): ' + mk(k, m, D.d) + U, (up ? 'Largest: ' : 'Smallest: ') + mk(k, up ? b : a, D.d) + U, mk(k, hi, D.d) + ' − ' + mk(k, lo, D.d) + ' = ' + mk(k, hi - lo, D.d) + U] };
        }
        return { text: people ? 'What is the difference between the largest and the smallest measurement?' : 'How much ' + { longest: 'longer', widest: 'wider', heaviest: 'heavier', tallest: 'taller' }[t[4]] + ' is the ' + t[4] + ' ' + t[1] + ' than the ' + t[5] + '?', fig: plot(k, D, t), ans: (b - a) / D.d, form: 'frac', unit: t[3], chk: b / D.d - a / D.d,
          wrong: [[(D.n - 1) / D.d, 'uses the ends of the number line', 'Look for the first and last marks that have an X above them.'], [b - a, 'counts the gaps as wholes', 'Each gap on this number line is ' + k.f(1, D.d) + ', not 1.'], [b / D.d, 'gives the largest only', 'Now subtract the smallest measurement.'], [(b - a + 1) / D.d, 'counts marks, not gaps', 'Count the jumps between the marks, not the marks.']],
          steps: ['Largest with an X: ' + mk(k, b, D.d) + U, 'Smallest with an X: ' + mk(k, a, D.d) + U, mk(k, b, D.d) + ' − ' + mk(k, a, D.d) + ' = ' + mk(k, b - a, D.d) + U] };
      } },
      { id: 'add', title: 'Add the measurements', blurb: 'Put the pieces end to end', make: function (k, L) {
        var S, D, t, i, n, v, g = 0; do { S = setup(k, L === 1 ? 1 : L); t = S.t; } while ((/child|walk/.test(t[1])) && g++ < 90); D = S.D; var U = ' ' + t[3], s = some(D);
        var join = /kg|litres/.test(t[3]) ? 'What is their mass altogether?' : 'They are put end to end. How long is the line?'; if (/width|height/.test(t[0])) join = 'What do these measurements add up to?';
        if (L < 4) {
          i = k.pick(s.filter(function (j) { return (D.lo + j) % D.d; }).concat(s.length ? [] : [0])); if (i == null) i = 1; n = L === 1 ? 2 : L === 2 ? 3 : k.int(3, 5); D.c[i] = n; v = D.lo + i;
          var w = Math.floor(v / D.d), rr = v % D.d;
          return { text: 'Look at all the ' + t[2] + ' at ' + mk(k, v, D.d) + U + '. ' + join, fig: plot(k, D, t), ans: n * v / D.d, form: 'frac', unit: t[3], chk: (function () { for (var q = 0, j = 0; j < n; j++) q += v; return q / D.d; })(),
            wrong: [[v / D.d, 'uses one measurement only', 'There are ' + xs(n) + ' above that mark. Add all of them.'], [n, 'gives the number of Xs', 'That is how many there are. Now add their measurements.'], [v / D.d + n, 'adds the count to the measurement', 'Multiply the measurement by how many there are.'], [n * w + rr / D.d, 'multiplies the whole number only', 'Multiply the fraction part too.']],
            steps: ['There are ' + n + ' Xs above ' + mk(k, v, D.d) + '.', 'Add ' + n + ' of them: ' + n + ' × ' + mk(k, v, D.d) + (rr && w ? ' = ' + n * w + ' + ' + k.f(n * low(k, rr, D.d)[0], low(k, rr, D.d)[1]) : ''), 'Total = ' + mk(k, n * v, D.d) + U] };
        }
        // level 4: the two smallest and the largest, or all at two marks
        var a = s[0], b = s[s.length - 1]; D.c[a] = k.int(1, 3); D.c[b] = k.int(1, 3); var A = D.lo + a, B = D.lo + b, T = D.c[a] * A + D.c[b] * B;
        return { text: 'Add the measurements at the lowest mark with an X and at the highest mark with an X. What is the total?', fig: plot(k, D, t), ans: T / D.d, form: 'frac', unit: t[3], chk: list(D).filter(function (x) { return x === A || x === B; }).reduce(function (p, c) { return p + c; }, 0) / D.d,
          wrong: [[(A + B) / D.d, 'uses each stack once', 'Count the Xs in each stack. Every X must be added.'], [D.c[a] * A / D.d, 'adds one stack only', 'Now add the other stack too.'], [D.c[a] + D.c[b], 'gives the number of Xs', 'That is how many there are. Add their measurements.']],
          steps: ['Lowest: ' + D.c[a] + ' at ' + mk(k, A, D.d) + ' makes ' + mk(k, D.c[a] * A, D.d) + '.', 'Highest: ' + D.c[b] + ' at ' + mk(k, B, D.d) + ' makes ' + mk(k, D.c[b] * B, D.d) + '.', 'Total = ' + mk(k, D.c[a] * A, D.d) + ' + ' + mk(k, D.c[b] * B, D.d) + ' = ' + mk(k, T, D.d) + U] };
      } },
      { id: 'match', title: 'Which plot shows the data?', blurb: 'One X for every measurement in the list', make: function (k, L) {
        var t = k.pick(THINGS), d = L === 1 ? 2 : L < 4 ? 4 : 8, n = L === 1 ? 4 : L < 4 ? 5 : 6, lo = Math.max(1, t[6] * d), c = [], i, m = L === 1 ? 2 : 3;
        do { c = []; for (i = 0; i < n; i++) c.push(k.int(0, m)); } while (c.reduce(function (p, q) { return p + q; }, 0) < (L < 3 ? 5 : 7) || c.reduce(function (p, q) { return p + q; }, 0) > (L < 3 ? 7 : 9) || c.join() === c.slice().reverse().join() || c.some(function (x, j) { return j && x === c[j - 1]; }));
        var D = { d: d, lo: lo, n: n, c: c }, sw = c.slice(), j = k.int(0, n - 2), one = c.slice(), h = k.int(0, n - 1); sw[j] = c[j + 1]; sw[j + 1] = c[j]; one[h] += one[h] ? -1 : 1; var flat = c.map(function (x) { return x ? 1 : 0; });
        function P(q) { return small(k, D, q, t); }
        var bad = [[sw, 'swaps two marks', 'Check each fraction one at a time. Two of these stacks have swapped places.'], [one, 'has one X too many or too few', 'Tick off each number in the list. There must be one X for each.'], [flat, 'draws one X for each different value', 'If a number is in the list twice, it needs two Xs.']], seen = {}; seen[c.join()] = 1; bad = bad.filter(function (b) { var q = b[0].join(); return seen[q] ? false : (seen[q] = 1); }).slice(0, 3);
        var l = list(D), sh = k.shuffle(l), tb = function (z) { return z.map(function (x) { return L > 2 && x % d && k.flip(0.4) ? k.f(x % d, d, Math.floor(x / d) || null) : mk(k, x, d); }).join(',\u2002'); };
        return { text: 'Which line plot shows these measurements in ' + t[3].replace('cm', 'centimetres').replace(/^m$/, 'metres').replace('kg', 'kilograms').replace('km', 'kilometres') + '?', math: tb(sh), choices: [P(c)].concat(bad.map(function (b) { return [P(b[0]), b[1], b[2]]; })), chk: P(tally(l, D)),
          steps: ['Take each number in the list in turn and draw one X above it.', 'There are ' + l.length + ' numbers, so there must be ' + l.length + ' Xs.', 'Check each mark: ' + c.map(function (x, q) { return mk(k, lo + q, d) + ' has ' + x; }).join(', ') + '.'] };
      } },
      { id: 'build', title: 'From a list to a line plot', blurb: 'How many Xs above each mark?', make: function (k, L) {
        var t = k.pick(THINGS), d = L < 3 ? 4 : 8, lo = Math.max(1, t[6] * d) + k.int(0, 2), n = L === 1 ? 2 : 3, c = [], i, l = []; for (i = 0; i < 4; i++) c.push(k.int(1, L < 3 ? 2 : i < 2 ? 3 : 2));
        c.forEach(function (x, j) { for (var q = 0; q < x; q++) l.push(lo + j); }); var ask = k.some(c.map(function (x, j) { return j; }), n).sort(), eq = L === 2 || L === 4, names = ask.map(function (j) { return mk(k, lo + j, d); });
        var shown = k.shuffle(l).map(function (x) { return eq && x % 2 === 0 && x % d && k.flip() ? k.f(x % d, d, Math.floor(x / d) || null) : mk(k, x, d); });
        return { text: 'You draw a line plot of this list. How many Xs go above ' + names.slice(0, -1).join(', ') + ' and ' + names[n - 1] + '?', math: shown.join(',\u2002'), ans: ask.map(function (j) { return c[j]; }), tpl: ask.map(function () { return '_'; }).join('  ,  '), chk: ask.map(function (j) { return l.filter(function (x) { return x === lo + j; }).length; }),
          wrong: [[ask.map(function () { return 1; }), 'draws one X for each different value', 'Count how many times the number is in the list. Each time needs its own X.'], [ask.map(function (j) { return c[j]; }).reverse(), 'mixes up the order', 'Write the counts in the same order as the question.']],
          steps: ['Go through the list and tick each number as you count it.'].concat(eq ? ['Look for equal fractions: ' + k.f(2, 4) + ' = ' + k.f(1, 2) + (d === 8 ? ' and ' + k.f(2, 8) + ' = ' + k.f(1, 4) : '') + '.'] : [], [ask.map(function (j) { return mk(k, lo + j, d) + ' is there ' + (c[j] === 1 ? 'once' : c[j] === 2 ? 'twice' : '3 times'); }).join(', ') + '.']) };
      } },
      { id: 'true', title: 'What does the plot tell you?', blurb: 'Check each sentence against the Xs', make: function (k, L) {
        var S = setup(k, L), D = S.D, t = S.t, U = ' ' + t[3], s = some(D), i = k.pick(s), j, g = 0, v, a, w = k.name(); do { j = k.pick(s); } while (j === i && g++ < 50); if (j === i) j = i ? i - 1 : i + 1;
        var lo = D.lo + s[0], hi = D.lo + s[s.length - 1], nm = function (q) { return mk(k, D.lo + q, D.d); }, over = function (q) { return D.c.slice(q + 1).reduce(function (x, y) { return x + y; }, 0); }, y = k.flip();
        var P = [
          function () { v = y ? D.c[i] : D.c[i] + k.pick([1, 2]); return [xs(v).replace('one X', 'One ' + t[1]).replace(/ Xs$/, ' ' + t[2]) + (v === 1 ? ' is' : ' are') + ' at ' + nm(i) + U + '.', y, 'Above ' + nm(i) + ' there ' + (D.c[i] === 1 ? 'is one X.' : 'are ' + D.c[i] + ' Xs.'), 'miscounts a stack']; },
          function () { var gr = D.c[i] > D.c[j]; return ['There are more ' + t[2] + ' at ' + nm(i) + U + ' than at ' + nm(j) + U + '.', gr, nm(i) + ' has ' + xs(D.c[i]) + ' and ' + nm(j) + ' has ' + xs(D.c[j]) + '.', 'compares the numbers, not the stacks']; },
          function () { v = y ? hi - lo : hi - lo + 1; return ['The largest and smallest measurements are ' + mk(k, v, D.d) + U + ' apart.', y, mk(k, hi, D.d) + ' − ' + mk(k, lo, D.d) + ' = ' + mk(k, hi - lo, D.d) + '.', 'counts marks, not gaps']; },
          function () { var q = k.int(1, D.n - 2), o = over(q); return ['More than half of the ' + t[2] + ' are above ' + nm(q) + U + '.', 2 * o > D.tot, o + ' of the ' + D.tot + ' Xs are above ' + nm(q) + '. Half of ' + D.tot + ' is ' + D.tot / 2 + '.', 'does not compare with half']; },
          function () { v = y ? D.tot : D.n; return [v + ' ' + t[2] + ' are on the plot.', v === D.tot, 'There are ' + D.tot + ' Xs in all.', 'counts the marks on the line']; }];
        a = P[L === 1 ? k.pick([0, 1, 4]) : L === 2 ? k.pick([0, 1, 2]) : L === 3 ? k.pick([1, 2]) : 3]();
        return { text: w + ' says: “' + a[0] + '” Is that true?', fig: plot(k, D, t), keep: true, choices: [['True', a[3], 'Check with the Xs. ' + a[2]], ['False', a[3], 'Check with the Xs. ' + a[2]]], ans: a[1] ? 0 : 1, chk: a[1] ? 'True' : 'False', steps: ['Find the part of the plot that the sentence is about.', a[2], 'So the sentence is ' + (a[1] ? 'true.' : 'false.')] };
      } },
      { id: 'stories', title: 'Line plot stories', blurb: 'Read, then add, subtract or multiply', make: function (k, L) {
        var d = L < 3 ? 4 : 8, n = L < 3 ? 6 : 8, T = [
          ['Juice in each jug (litres)', 'jug', 'jugs', 'litres', 'How much juice is that altogether?'], ['Cloth pieces (m)', 'piece', 'pieces', 'm', 'What length of cloth is that altogether?'], ['Bags of rice (kg)', 'bag', 'bags', 'kg', 'How heavy are those bags altogether?'], ['Training runs (km)', 'run', 'runs', 'km', 'What distance is that altogether?'],
          ['Model road pieces (m)', 'piece', 'pieces', 'm', 'What length of road do they make?'], ['Jars of honey (kg)', 'jar', 'jars', 'kg', 'How much honey is that altogether?'], ['Paint in each tin (litres)', 'tin', 'tins', 'litres', 'How much paint is that altogether?'], ['Lengths of rope (m)', 'rope', 'ropes', 'm', 'What length of rope is that altogether?']], t = k.pick(T), c = [], i; for (i = 0; i < n; i++) c.push(k.int(L < 2 ? 1 : 0, 4));
        var D = { d: d, lo: 1, n: n, c: c }, a = k.int(0, n - 2), b = k.int(a + 1, n - 1); c[a] = k.int(1, 4); c[b] = k.int(1, 4); if (c[a] === c[b]) c[b] = c[a] === 4 ? 2 : c[a] + 1; D.tot = c.reduce(function (p, q) { return p + q; }, 0); var A = 1 + a, B = 1 + b, U = ' ' + t[3];
        if (L < 3) { if (c[a] === 1) c[a] = 2; return { text: 'Take all the ' + t[2] + ' at ' + mk(k, A, d) + U + '. ' + t[4], fig: plot(k, D, t), ans: c[a] * A / d, form: 'frac', unit: t[3], chk: list(D).filter(function (x) { return x === A; }).reduce(function (p, q) { return p + q; }, 0) / d,
          wrong: [[c[a], 'gives the number of Xs', 'That is how many ' + t[2] + ' there are. Add their sizes.'], [A / d, 'uses one measurement only', 'Count the Xs above the mark and add all of them.'], [c[a] * A, 'forgets the denominator', 'You counted parts. Each part is ' + k.f(1, d) + '.']], steps: ['There are ' + c[a] + ' ' + t[2] + ' at ' + mk(k, A, d) + U + '.', c[a] + ' × ' + mk(k, A, d) + ' = ' + (A % d && (k.gcd(c[a] * A, d) > 1 || c[a] * A > d) ? k.f(c[a] * A, d) + ' = ' : '') + mk(k, c[a] * A, d) + U, 'Total: ' + mk(k, c[a] * A, d) + U] }; }
        var x = c[a] * A, y = c[b] * B; if (x === y) { c[b] = c[b] === 1 ? 2 : c[b] - 1; y = c[b] * B; } var add = L === 3, ans = add ? x + y : Math.abs(x - y);
        return { text: 'Group 1 is all the ' + t[2] + ' at ' + mk(k, A, d) + U + '. Group 2 is all the ' + t[2] + ' at ' + mk(k, B, d) + U + '. ' + (add ? 'What is the total of both groups?' : 'What is the difference between the two group totals?'), fig: plot(k, D, t), ans: ans / d, form: 'frac', unit: t[3], chk: add ? list(D).filter(function (q) { return q === A || q === B; }).reduce(function (p, q) { return p + q; }, 0) / d : Math.abs(c[a] * (A / d) - c[b] * (B / d)),
          wrong: [[add ? (A + B) / d : (B - A) / d, 'uses each stack once', 'Count the Xs in each stack first. Every X counts.'], [add ? Math.abs(x - y) / d : (x + y) / d, add ? 'subtracts instead of adds' : 'adds instead of subtracts', add ? 'Total means add the two groups.' : 'Difference means subtract the smaller total.'], [ans, 'forgets the denominator', 'You counted parts. Each part is ' + k.f(1, d) + '.']],
          steps: ['Group 1: ' + c[a] + ' × ' + mk(k, A, d) + ' = ' + mk(k, x, d) + U, 'Group 2: ' + c[b] + ' × ' + mk(k, B, d) + ' = ' + mk(k, y, d) + U, add ? 'Total: ' + mk(k, x, d) + ' + ' + mk(k, y, d) + ' = ' + mk(k, ans, d) + U : 'Difference: ' + mk(k, Math.max(x, y), d) + ' − ' + mk(k, Math.min(x, y), d) + ' = ' + mk(k, ans, d) + U] };
      } }
    ]
  });
  function tally(l, D) { var c = []; for (var i = 0; i < D.n; i++) c.push(l.filter(function (x) { return x === D.lo + i; }).length); return c; }
  // a small line plot for a choice
  function small(k, D, c, t) {
    var F = k.fig, W = 250, X = function (i) { return 24 + i * (W - 48) / (D.n - 1); }, y = 82, b = F.line(8, y, W - 8, y, F.C.line, 2.4), say = [];
    c.forEach(function (m, i) { b += F.line(X(i), y - 4, X(i), y + 5, F.C.line, 2) + F.text(X(i), y + 23, pt(k, D.lo + i, D.d), { size: 17, b: false, frac: true }); for (var j = 0; j < m; j++) { var cy = y - 13 - j * 18; b += F.line(X(i) - 6, cy - 6, X(i) + 6, cy + 6, F.C.blue, 3) + F.line(X(i) - 6, cy + 6, X(i) + 6, cy - 6, F.C.blue, 3); } say.push(m + ' at ' + pt(k, D.lo + i, D.d)); });
    return F.svg(W, 124, b, 'Line plot: ' + say.join(', '));
  }
})();
