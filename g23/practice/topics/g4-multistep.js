/* Grade 4 topic: multi-step problems and what a remainder means (4.OA.3). Written to curriculum/k10/TOPIC-BRIEF.md. */
(function () {
  function opts(right, list, n) { var seen = {}; seen[right] = 1; return [right].concat(list.filter(function (c) { if (seen[c[0]]) return false; seen[c[0]] = 1; return true; }).slice(0, n || 3)); }
  // g groups of e, then c more or c fewer. each story gives [text, unit, total can be left over]
  var PLUS = [
    function (g, e, c, n) { return [n + ' buys ' + g + ' packs of ' + e + ' stickers. A friend gives ' + n + ' ' + c + ' more. How many stickers is that?', 'stickers', 'packs']; },
    function (g, e, c, n) { return ['A hall has ' + g + ' rows of ' + e + ' chairs. Then ' + c + ' more chairs are added. How many chairs are there now?', 'chairs', 'rows']; },
    function (g, e, c, n) { return [n + ' saves SAR ' + e + ' each week for ' + g + ' weeks. Then ' + n + ' gets SAR ' + c + ' as a gift. How much is that in all?', 'SAR', 'weeks']; },
    function (g, e, c, n) { return ['A farmer fills ' + g + ' boxes with ' + e + ' figs each. There are ' + c + ' more figs in a bowl. How many figs are there?', 'figs', 'boxes']; },
    function (g, e, c, n) { return [n + ' reads ' + e + ' pages a day for ' + g + ' days. The next day ' + n + ' reads ' + c + ' pages. How many pages is that?', 'pages', 'days']; },
    function (g, e, c, n) { return ['A boat makes ' + g + ' trips with ' + e + ' divers each time. On the last trip it takes ' + c + ' divers. How many divers is that?', 'divers', 'trips']; }
  ];
  var MINUS = [
    function (g, e, c, n) { return ['A baker makes ' + g + ' trays of ' + e + ' rolls and sells ' + c + ' rolls. How many rolls are left?', 'rolls', 'trays']; },
    function (g, e, c, n) { return [n + ' picks ' + g + ' baskets of ' + e + ' lemons. Then ' + n + ' gives away ' + c + ' lemons. How many are left?', 'lemons', 'baskets']; },
    function (g, e, c, n) { return ['There are ' + g + ' bags with ' + e + ' beads in each. ' + n + ' uses ' + c + ' beads. How many beads are left?', 'beads', 'bags']; },
    function (g, e, c, n) { return ['A theatre has ' + g + ' rows of ' + e + ' seats. ' + c + ' seats are empty. How many people are sitting down?', 'people', 'rows']; },
    function (g, e, c, n) { return ['A shop gets ' + g + ' crates of ' + e + ' melons. ' + c + ' are too soft to sell. How many can it sell?', 'melons', 'crates']; },
    function (g, e, c, n) { return [n + ' has ' + g + ' sheets of ' + e + ' stamps and uses ' + c + ' of them. How many stamps are left?', 'stamps', 'sheets']; }
  ];
  function sizes(k, L) { return L === 1 ? [k.int(3, 5), k.int(4, 8), k.int(2, 9)] : L === 2 ? [k.int(4, 9), k.int(6, 9), k.int(5, 20)] : L === 3 ? [k.int(4, 9), k.int(12, 25), k.int(11, 45)] : [k.int(6, 9), k.int(26, 75), k.int(35, 140)]; }
  function groupsBar(k, g, e, c, lab) { var p = []; for (var i = 0; i < g; i++) p.push({ w: 2, label: e }); if (c) p.push({ w: 1.4, label: c, c: 1 }); return k.fig.bar({ rows: [{ parts: p, total: '?' }], label: lab }); }
  // dividing: total t, group size d, quotient q, remainder r (never 0)
  function div(k, L) { var d = L === 1 ? k.int(3, 5) : L === 2 ? k.int(4, 9) : L === 3 ? k.int(6, 9) : k.int(4, 9), q = L === 1 ? k.int(3, 6) : L === 2 ? k.int(4, 9) : L === 3 ? k.int(11, 24) : k.int(25, 80), r = k.int(1, d - 1); return { d: d, q: q, r: r, t: d * q + r }; }
  // t dots in groups of d, for small totals
  function dots(k, v, lab) {
    var C = k.fig.C, b = '', n = v.q + (v.r ? 1 : 0), per = Math.min(n, 4), w = 82, h = 14 + 22 * Math.ceil(v.d / 3), i, j; for (i = 0; i < n; i++) { var x = 6 + (i % per) * (w + 8), y = 6 + Math.floor(i / per) * (h + 8), full = i < v.q; b += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10" fill="' + (full ? C.fill : '#fff') + '" stroke="' + C.blue + '" stroke-width="2"' + (full ? '' : ' stroke-dasharray="5 4"') + '/>'; for (j = 0; j < (full ? v.d : v.r); j++) b += k.fig.dot(x + 17 + (j % 3) * 24, y + 18 + Math.floor(j / 3) * 22, full ? C.blue : C.ask, false, 6); }
    return k.fig.svg(12 + per * (w + 8) - 8, 12 + Math.ceil(n / per) * (h + 8) - 8, b, lab);
  }
  var UP = [
    ['children go on a trip. Each van holds', 'How many vans do they need?', 'vans'], ['eggs must be packed. Each box holds', 'How many boxes are needed for all the eggs?', 'boxes'],
    ['people come to dinner. Each table seats', 'How many tables are needed?', 'tables'], ['photos go in an album. Each page holds', 'How many pages are needed for all the photos?', 'pages'],
    ['litres of water must be carried. Each can holds', 'How many cans are needed?', 'cans'], ['campers need a place to sleep. Each tent sleeps', 'How many tents are needed?', 'tents'],
    ['people wait for the cable car. Each cabin holds', 'How many cabins are needed for everyone?', 'cabins']
  ];
  var DOWN = [
    ['beads are on the table. One bracelet uses', 'How many whole bracelets can be made?', 'bracelets'], ['roses are cut. One bunch has', 'How many full bunches can be made?', 'bunches'],
    ['SAR is in the jar. One ticket costs SAR', 'How many tickets can be bought?', 'tickets'], ['planks are in the workshop. One bench uses', 'How many benches can be built?', 'benches'],
    ['dates are ready to pack. A full gift bag has', 'How many full gift bags can be made?', 'bags'], ['students sign up. A full team has', 'How many full teams can be made?', 'teams'],
    ['metres of rope are on the reel. One swing uses', 'How many swings can be made?', 'swings']
  ];
  var LEFT = [
    ['pencils are shared into cups of', 'How many pencils are left over?', 'pencils'], ['tiles are laid in rows of', 'How many tiles are left over?', 'tiles'],
    ['cards are dealt in hands of', 'How many cards are left over?', 'cards'], ['cookies are packed in bags of', 'How many cookies are left for the baker?', 'cookies'],
    ['plants go in rows of', 'The last, shorter row gets the rest. How many plants are in it?', 'plants'], ['shells are sorted into jars of', 'How many shells do not fill a jar?', 'shells']
  ];
  function story(s, v, k) { return s[0].indexOf('SAR is') === 0 ? 'SAR ' + k.n(v.t) + ' is in the jar. One ticket costs SAR ' + v.d + '. ' + s[1] : k.n(v.t) + ' ' + s[0] + ' ' + v.d + '. ' + s[1]; }
  function divSteps(v, k) { return k.n(v.t) + ' ÷ ' + v.d + ' = ' + v.q + ' remainder ' + v.r; }

  G23Topic({
    id: 'g4-multistep', grade: '4', strand: 'Operations and algebraic thinking', standard: '4.OA.3', also: [], title: 'Multi-step problems and remainders', icon: '🚌', after: ['g4-mult', 'g4-divide'],
    skills: [
      { id: 'two-step', title: 'Multiply, then add or subtract', blurb: '4 packs of 6, and 3 more', make: function (k, L) {
        var z = sizes(k, L), g = z[0], e = z[1], c = z[2], plus = k.flip(), n = k.name(); if (!plus) c = Math.min(c, g * e - 3); var s = k.pick(plus ? PLUS : MINUS)(g, e, c, n), p = g * e, a = plus ? p + c : p - c;
        return { text: s[0], fig: L === 1 && plus ? groupsBar(k, g, e, c, g + ' parts of ' + e + ' and one part of ' + c) : undefined, ans: a, unit: s[1], chk: plus ? (g - 1) * e + (e + c) : (g - 1) * e + (e - c),
          wrong: [[p, 'stops after one step', 'You found the ' + s[2] + '. Now use the ' + c + '.'], [plus ? p - c : p + c, plus ? 'subtracts the extra' : 'adds instead of subtracts', plus ? 'The ' + c + ' are extra. Add them.' : 'The ' + c + ' are taken off. Subtract them.'], [g + e + c, 'adds every number', 'There are ' + g + ' equal groups of ' + e + '. Multiply first.']],
          steps: ['Equal groups first: ' + g + ' × ' + e + ' = ' + p, 'Then ' + (plus ? 'add' : 'subtract') + ' the ' + c + '.', p + (plus ? ' + ' : ' − ') + c + ' = ' + a] };
      } },
      { id: 'pick-equation', title: 'Choose the equation', blurb: 'A letter stands for the unknown', make: function (k, L) {
        var z = sizes(k, L), g = z[0], e = z[1], c = z[2], plus = k.flip(), n = k.name(), x = k.pick(['n', 'p', 't', 'y']); if (!plus) c = Math.min(c, g * e - 3); while (c === g || c === e) c++;
        var s = k.pick(plus ? PLUS : MINUS)(g, e, c, n), o = plus ? ' + ' : ' − ', w = plus ? ' − ' : ' + ', p = g * e, right, bad;
        if (L < 4) { right = x + ' = ' + g + ' × ' + e + o + c; bad = [[x + ' = ' + g + ' × ' + e + w + c, 'uses the opposite operation', plus ? 'The ' + c + ' are extra, so add.' : 'The ' + c + ' are taken off, so subtract.'], [x + ' = ' + g + ' + ' + e + o + c, 'adds the groups', 'There are ' + g + ' equal groups of ' + e + '. Multiply.'], [x + ' = ' + g + ' × ' + c + o + e, 'multiplies the wrong numbers', 'Which numbers are the equal groups?']]; }
        else { right = plus ? x + ' − ' + c + ' = ' + g + ' × ' + e : x + ' + ' + c + ' = ' + g + ' × ' + e; bad = [[plus ? x + ' + ' + c + ' = ' + g + ' × ' + e : x + ' − ' + c + ' = ' + g + ' × ' + e, 'uses the opposite operation', plus ? 'Take the ' + c + ' away from the total and the equal groups are left.' : 'Put the ' + c + ' back and you have all the equal groups.'], [x + ' = ' + g + ' × ' + c + o + e, 'multiplies the wrong numbers', 'Which numbers are the equal groups?'], [x + ' = ' + g + ' + ' + e + o + c, 'adds the groups', 'There are ' + g + ' equal groups of ' + e + '. Multiply.']]; }
        return { text: s[0] + ' Which equation fits? The answer is ' + x + '.', choices: opts(right, bad), chk: L < 4 ? [x, '=', g, '×', p / g, plus ? '+' : '−', c].join(' ') : [x, plus ? '−' : '+', c, '=', p / e, '×', e].join(' '),
          steps: ['Equal groups: ' + g + ' × ' + e, plus ? 'The ' + c + ' are added on, so the total is ' + g + ' × ' + e + ' + ' + c + '.' : 'The ' + c + ' are taken off, so what is left is ' + g + ' × ' + e + ' − ' + c + '.', 'An equation that fits: ' + right] };
      } },
      { id: 'solve-letter', title: 'Find the number for the letter', blurb: 'n = 4 × 6 + 5', make: function (k, L) {
        var z = sizes(k, Math.min(L, 3)), a = z[0], b = z[1], c = z[2], x = k.pick(['n', 'p', 't', 'y']), p = a * b, m, ans, st, wr, chk;
        if (L === 1) { m = x + ' = ' + a + ' × ' + b + ' + ' + c; ans = p + c; chk = (a - 1) * b + b + c; st = [a + ' × ' + b + ' = ' + p, p + ' + ' + c + ' = ' + ans]; wr = [[a * (b + c), 'adds before multiplying', 'Multiply first, then add.'], [p, 'stops after one step', 'You multiplied. Now add ' + c + '.']]; }
        else if (L === 2) { if (k.flip()) { ans = k.int(5, 30); m = a + ' × ' + b + ' + ' + x + ' = ' + (p + ans); chk = p + ans - a * b; st = [a + ' × ' + b + ' = ' + p, p + ' + ' + x + ' = ' + (p + ans), x + ' = ' + (p + ans) + ' − ' + p + ' = ' + ans]; wr = [[2 * p + ans, 'adds instead of undoing', 'Ask what must be added to ' + p + ' to make ' + (p + ans) + '.'], [p + ans, 'copies the total', 'That is the total. Take away ' + p + '.']]; } else { c = Math.min(c, p - 2); ans = p - c; m = x + ' = ' + a + ' × ' + b + ' − ' + c; chk = (a - 1) * b + (b - c); st = [a + ' × ' + b + ' = ' + p, p + ' − ' + c + ' = ' + ans]; wr = [[p + c, 'adds instead of subtracts', 'Look at the sign: subtract ' + c + '.'], [p, 'stops after one step', 'Now subtract ' + c + '.']]; } }
        else if (L === 3) { ans = k.int(4, 9); c = k.int(6, 40); var t = a * ans + c; m = a + ' × ' + x + ' + ' + c + ' = ' + t; chk = (t - c) / a; st = ['Something + ' + c + ' = ' + t + ', so ' + a + ' × ' + x + ' = ' + (t - c) + '.', x + ' = ' + (t - c) + ' ÷ ' + a + ' = ' + ans]; wr = [[t - c, 'stops after one step', 'That is ' + a + ' × ' + x + '. Now divide by ' + a + '.'], [t - c - a, 'subtracts instead of divides', a + ' × ' + x + ' means ' + a + ' groups. Divide by ' + a + '.']]; }
        else { var d = k.int(3, 8), q = k.int(12, 40), e = k.int(11, 60), up = k.flip(); if (!up) e = Math.min(e, q - 3); ans = up ? q + e : q - e; m = x + ' = ' + k.n(d * q) + ' ÷ ' + d + (up ? ' + ' : ' − ') + e; chk = up ? (d * q + d * e) / d : (d * q - d * e) / d; st = [d * q + ' ÷ ' + d + ' = ' + q, q + (up ? ' + ' : ' − ') + e + ' = ' + ans]; wr = [[q, 'stops after one step', 'Now ' + (up ? 'add ' : 'subtract ') + e + '.'], [up ? q - e : q + e, 'uses the opposite operation', 'Look at the second sign again.']]; }
        return { text: 'Find the number that ' + x + ' stands for.', math: m, tpl: x + ' = _', ans: ans, chk: chk, wrong: wr, steps: st };
      } },
      { id: 'round-up', title: 'Remainder: one more is needed', blurb: '14 children, 4 in each car', make: function (k, L) {
        var v = div(k, L), s = k.pick(UP);
        return { text: story(s, v, k), fig: L === 1 ? k.fig.bar({ rows: [{ total: v.t + ' in all', parts: [{ w: 3, label: v.d }, { w: 3, label: v.d }, { w: 5, label: 'and so on', dash: true }] }], label: 'A bar of ' + v.t + ' cut into groups of ' + v.d }) : undefined, figAfter: L < 3 ? dots(k, v, v.q + ' full groups of ' + v.d + ' and one group of ' + v.r) : undefined,
          ans: v.q + 1, unit: s[2], chk: Math.ceil(v.t / v.d), wrong: [[v.q, 'drops the remainder', v.r + (v.r === 1 ? ' is' : ' are') + ' still left out. Add one more for the remainder.'], [v.r, 'gives the remainder', 'That is how many are left. How many ' + s[2] + ' are needed for everything?'], [v.q + v.r, 'adds the remainder', 'All the ones left over fit together. You need just one more.']],
          steps: [divSteps(v, k), v.q + ' full ' + s[2] + ' leave ' + v.r + ' out.', 'One more is needed: ' + v.q + ' + 1 = ' + (v.q + 1)] };
      } },
      { id: 'drop-it', title: 'Remainder: not enough for one more', blurb: '14 planks, 4 for each bench', make: function (k, L) {
        var v = div(k, L), s = k.pick(DOWN);
        return { text: story(s, v, k), fig: L === 1 ? k.fig.bar({ rows: [{ total: v.t + ' in all', parts: [{ w: 3, label: v.d }, { w: 3, label: v.d }, { w: 5, label: 'and so on', dash: true }] }], label: 'A bar of ' + v.t + ' cut into groups of ' + v.d }) : undefined, figAfter: L < 3 ? dots(k, v, v.q + ' full groups of ' + v.d + ' and ' + v.r + ' left over') : undefined,
          ans: v.q, unit: s[2], chk: Math.floor(v.t / v.d), wrong: [[v.q + 1, 'rounds up', 'The ' + v.r + ' left over cannot make another one. Each one needs ' + v.d + '.'], [v.r, 'gives the remainder', 'That is how many are left over. Count the full groups.'], [v.q - 1, 'misses a group', 'Check: ' + v.q + ' × ' + v.d + ' still fits into ' + v.t + '.']],
          steps: [divSteps(v, k), 'The ' + v.r + ' left over ' + (v.r === 1 ? 'is' : 'are') + ' not enough for one more, because each needs ' + v.d + '.', 'So ' + v.q + ' ' + s[2] + ' can be made.'] };
      } },
      { id: 'use-it', title: 'Remainder: it is the answer', blurb: 'How many are left over?', make: function (k, L) {
        var v, g = 0; do v = div(k, L); while ((v.r < 2 || v.d - v.r < 2) && g++ < 99); var s = k.pick(LEFT), twist = L === 4 && k.flip(), short = v.d - v.r;
        if (twist) return { text: k.n(v.t) + ' ' + s[0] + ' ' + v.d + '. How many more ' + s[2] + ' would make the last group full?', ans: short, unit: s[2], chk: (v.q + 1) * v.d - v.t, wrong: [[v.r, 'gives the remainder', 'That is how many are in the last group. How many more would make ' + v.d + '?'], [v.q, 'gives the number of groups', 'Look at the last group. It has ' + v.r + '.']], steps: [divSteps(v, k), 'The last group has ' + v.r + '. A full group has ' + v.d + '.', v.d + ' − ' + v.r + ' = ' + short] };
        return { text: story(s, v, k), figAfter: L < 3 ? dots(k, v, v.q + ' full groups of ' + v.d + ' and ' + v.r + ' left over') : undefined, ans: v.r, unit: s[2], chk: v.t % v.d,
          wrong: [[v.q, 'gives the number of groups', 'That is how many full groups there are. How many are not in a full group?'], [v.d - v.r, 'finds how many are missing', 'That is how many more would fill a group. Count the ones left over.'], [v.d, 'gives the group size', 'Take away as many full groups as you can. What is left?']],
          steps: [v.q + ' × ' + v.d + ' = ' + v.q * v.d + ' is the closest without going over ' + v.t + '.', v.t + ' − ' + v.q * v.d + ' = ' + v.r, v.r + (v.r === 1 ? ' is' : ' are') + ' left over.'] };
      } },
      { id: 'which-use', title: 'What do you do with it?', blurb: 'Add one, drop it, or use it', make: function (k, L) {
        var v = div(k, Math.min(L, 3)), ty = k.int(0, 2), s = k.pick([UP, DOWN, LEFT][ty]);
        var R = ['Add 1 to ' + v.q, 'Drop the ' + v.r + ' and keep ' + v.q, 'The answer is the ' + v.r + ' left over'];
        if (L > 2) R = ['The answer is ' + (v.q + 1), 'The answer is ' + v.q, 'The answer is ' + v.r];
        var tips = [['adds one when it should not', ty === 1 ? 'What is left is not enough for one more.' : 'The question asks what is left over.'], ['drops the remainder', ty === 0 ? 'Then some would be left out.' : 'The question asks what is left over.'], ['uses the remainder', ty === 0 ? 'The question asks how many ' + s[2] + ' are needed.' : 'The question asks how many full ones can be made.']];
        var w = R.map(function (r, i) { return [r, tips[i][0], tips[i][1]]; }), right = w.splice(ty, 1)[0][0]; if (v.q === v.r || v.q + 1 === v.r) w = w.filter(function (x) { return x[0] !== right; });
        return { text: story(s, v, k) + (L > 3 ? ' Divide, then decide.' : ' ' + divSteps(v, k) + '.' + (L > 2 ? '' : ' What do you do with the remainder?')), choices: opts(right, w), chk: L > 2 ? 'The answer is ' + [Math.ceil(v.t / v.d), Math.floor(v.t / v.d), v.t % v.d][ty] : R[ty],
          steps: ['The division says ' + v.q + ' full groups, with ' + v.r + ' left over.', ty === 0 ? 'Nothing can be left out, so one more is needed.' : ty === 1 ? 'The ' + v.r + ' left over cannot make another full one.' : 'The question asks about the ones left over.', 'So the answer is ' + [v.q + 1, v.q, v.r][ty] + '.'] };
      } },
      { id: 'estimate', title: 'Estimate to check', blurb: 'Is the answer sensible?', make: function (k, L) {
        var g = k.int(3, L < 3 ? 6 : 9), e = L < 3 ? 10 * k.int(2, 6) + k.pick([-2, -1, 1, 2]) : L < 4 ? 10 * k.int(3, 9) + k.pick([-3, -2, 2, 3]) : 100 * k.int(2, 6) + k.pick([-4, -2, 3, 5]), u = L < 4 ? 10 : 100, c = u * k.int(2, 5) + k.pick([-3, -2, 1, 2]) * (L < 4 ? 1 : 3), plus = k.flip(), E = Math.round(e / u) * u, Cc = Math.round(c / u) * u; if (!plus && g * E < 2 * Cc) plus = true;
        var n = k.name(), s = k.pick(plus ? (L < 4 ? PLUS : [PLUS[0], PLUS[2], PLUS[3]]) : (L < 4 ? MINUS : [MINUS[1], MINUS[2], MINUS[4]]))(g, e, c, n), est = plus ? g * E + Cc : g * E - Cc, ex = plus ? g * e + c : g * e - c, wr = [[g * E, 'leaves out a step', 'Use the ' + c + ' too.'], [plus ? E + Cc : Math.abs(E - Cc), 'leaves out the groups', 'There are ' + g + ' groups of about ' + E + '.'], [plus ? g * E - Cc : g * E + Cc, 'uses the opposite operation', plus ? 'The ' + c + ' are extra, so add.' : 'The ' + c + ' are taken off, so subtract.']];
        if (L % 2) return { text: 'Estimate. Round ' + e + ' and ' + c + ' to the nearest ' + u + ' first. ' + s[0], ans: est, pre: 'about', unit: s[1], chk: plus ? g * k.round(e / u) * u + k.round(c / u) * u : g * k.round(e / u) * u - k.round(c / u) * u, wrong: wr.concat([[ex, 'works it out exactly', 'Round the numbers first, then work it out.']]), steps: [e + ' is about ' + E + ', and ' + c + ' is about ' + Cc + '.', g + ' × ' + E + ' = ' + g * E, g * E + (plus ? ' + ' : ' − ') + Cc + ' = ' + est] };
        var yes = k.flip(), f = yes ? ex : k.pick([plus ? E + Cc + k.int(1, 6) : g * E * 10 - Cc + k.int(1, 6), ex + g * E + k.int(1, 9), ex * 10].filter(function (x) { return Math.abs(x - est) > est * 0.45; }));
        return { text: s[0] + ' ' + k.name() + ' gets ' + k.n(f) + '. Estimate: is that sensible?', key: s[0] + f, keep: true, ans: yes ? 0 : 1, chk: Math.abs(f - est) < est * 0.4 ? 'Yes, it is close' : 'No, it is far off',
          choices: [['Yes, it is close', 'does not check the size', 'Round first: the answer should be about ' + k.n(est) + '.'], ['No, it is far off', 'does not trust a good answer', 'Round first: the estimate is ' + k.n(est) + ', and that is close.']],
          steps: [e + ' is about ' + E + ', and ' + c + ' is about ' + Cc + '.', g + ' × ' + E + (plus ? ' + ' : ' − ') + Cc + ' = ' + k.n(est), k.n(f) + (yes ? ' is close to ' : ' is far from ') + k.n(est) + '.'] };
      } },
      { id: 'three-step', title: 'Stories with more steps', blurb: 'Plan the steps, then work them out', make: function (k, L) {
        var n = k.names(2), a = k.int(3, L < 3 ? 5 : 9), b = L < 3 ? k.int(4, 9) : k.int(12, 28), c = k.not(2, L < 3 ? 5 : 9, a), d = L < 3 ? k.int(3, 9) : k.int(11, 30), ty = L === 1 ? k.int(0, 1) : k.int(0, 5), T, u, ans, chk, st, wr, P = a * b, Q = c * d, r;
        if (ty === 0) { T = n[0] + ' buys ' + a + ' books at SAR ' + b + ' each and ' + c + ' caps at SAR ' + d + ' each. What is the total cost?'; u = 'SAR'; ans = P + Q; chk = (a - 1) * b + (c - 1) * d + b + d; st = [a + ' × ' + b + ' = ' + P, c + ' × ' + d + ' = ' + Q, P + ' + ' + Q + ' = ' + ans]; wr = [[P, 'leaves out a step', 'Work out the caps too.'], [(a + c) * (b + d), 'mixes the groups', 'Find each cost on its own first.'], [a + b + c + d, 'adds every number', 'Each kind is a set of equal groups. Multiply.']]; }
        else if (ty === 1) { T = 'A hall has ' + a + ' long rows of ' + b + ' seats and ' + c + ' short rows of ' + d + ' seats. How many seats are there?'; u = 'seats'; ans = P + Q; chk = (a - 1) * b + (c - 1) * d + b + d; st = [a + ' × ' + b + ' = ' + P, c + ' × ' + d + ' = ' + Q, P + ' + ' + Q + ' = ' + ans]; wr = [[P, 'leaves out a step', 'Work out the short rows too.'], [(a + c) * (b + d), 'mixes the groups', 'Find the seats in each kind of row first.'], [a + b + c + d, 'adds every number', 'Rows of seats are equal groups. Multiply.']]; }
        else if (ty === 2) { var note = Math.ceil((P + 5) / 50) * 50; r = note - P; T = n[0] + ' and ' + n[1] + ' buy ' + a + ' tickets at SAR ' + b + ' each. They pay with SAR ' + note + ' and share the change equally. How much does each get?'; if (r % 2) { b += a % 2 ? 1 : 0; P = a * b; if (P % 2) { a++; P = a * b; } note = Math.ceil((P + 4) / 50) * 50; r = note - P; T = n[0] + ' and ' + n[1] + ' buy ' + a + ' tickets at SAR ' + b + ' each. They pay with SAR ' + note + ' and share the change equally. How much does each get?'; } u = 'SAR'; ans = r / 2; chk = note / 2 - P / 2; st = ['Tickets: ' + a + ' × ' + b + ' = ' + P, 'Change: ' + note + ' − ' + P + ' = ' + r, 'Each: ' + r + ' ÷ 2 = ' + ans]; wr = [[r, 'forgets to share', 'That is all the change. Two people share it.'], [P / 2, 'shares the cost', 'Find the change first, then share it.']]; }
        else if (ty === 3) { var e = k.pick([4, 5, 6, 8]), bg = k.int(L < 3 ? 4 : 11, L < 3 ? 9 : 25), left = k.int(1, 9), tot = e * bg; a = k.int(2, 4); while ((tot + left) % a) left++; b = (tot + left) / a; T = n[0] + ' picks ' + a + ' baskets of ' + b + ' figs and eats ' + left + '. The rest go into bags of ' + e + '. How many bags are filled?'; u = 'bags'; ans = bg; chk = (a * b - left) / e; st = ['Figs picked: ' + a + ' × ' + b + ' = ' + a * b, 'Figs to pack: ' + a * b + ' − ' + left + ' = ' + tot, 'Bags: ' + tot + ' ÷ ' + e + ' = ' + bg]; wr = [[tot, 'stops before the last step', 'That is the number of figs. Now put them in bags of ' + e + '.'], [a * b, 'stops after one step', 'Take away the figs eaten, then divide.']]; }
        else if (ty === 4) { var hv = k.int(5, P - 5); T = n[0] + ' needs ' + a + ' boxes of ' + b + ' tiles. There are ' + hv + ' tiles here now, and ' + c + ' more arrive. How many tiles are still needed?'; if (hv + c >= P) { hv = P - c - 1; T = n[0] + ' needs ' + a + ' boxes of ' + b + ' tiles. There are ' + hv + ' tiles here now, and ' + c + ' more arrive. How many tiles are still needed?'; } u = 'tiles'; ans = P - hv - c; chk = P - (hv + c); st = ['Needed: ' + a + ' × ' + b + ' = ' + P, 'Here now: ' + hv + ' + ' + c + ' = ' + (hv + c), P + ' − ' + (hv + c) + ' = ' + ans]; wr = [[P - hv, 'leaves out a step', 'Count the tiles that arrive too.'], [P - hv + c, 'adds instead of subtracts', 'The tiles that arrive make the number still needed smaller.']]; }
        else { var dd = k.int(4, 9), qq = k.int(L < 3 ? 4 : 11, L < 3 ? 8 : 20), rr = k.int(1, dd - 1), t2 = dd * qq + rr, g1 = k.int(8, t2 - 8); T = g1 + ' students and ' + (t2 - g1) + ' parents go on a boat trip. Each boat holds ' + dd + ' people. How many boats do they need?'; u = 'boats'; ans = qq + 1; chk = Math.ceil(t2 / dd); st = ['People: ' + g1 + ' + ' + (t2 - g1) + ' = ' + t2, t2 + ' ÷ ' + dd + ' = ' + qq + ' remainder ' + rr, 'Nobody can be left out, so ' + qq + ' + 1 = ' + (qq + 1) + ' boats.']; wr = [[qq, 'drops the remainder', rr + (rr === 1 ? ' person still needs' : ' people still need') + ' a boat.'], [t2, 'stops after one step', 'That is all the people. Now divide by ' + dd + '.']]; }
        return { text: T, ans: ans, unit: u, chk: chk, wrong: wr, steps: st };
      } }
    ]
  });
})();
