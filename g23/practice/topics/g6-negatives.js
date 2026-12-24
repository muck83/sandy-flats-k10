/* Grade 6 topic: negative numbers and absolute value (6.NS.5, 6.NS.6, 6.NS.7). Written to curriculum/k10/TOPIC-BRIEF.md. */
(function () {
  function asc(a, b) { return a - b; }
  function abs(k, x) { return '|' + k.n(x) + '|'; }
  // [value, display] in quarters, thirds and so on: a proper or mixed negative or positive fraction
  function fracd(k, n, d) { return [n / d, k.mix(n, d)]; }
  function line(k, o) { return k.fig.numline(o); }

  // a story that gives one signed number: [sentence, sign, unit, positive meaning, negative meaning]
  var CTX = [
    [function (v) { return 'A diver is ' + v + ' metres below sea level.'; }, -1, 'm', 'above sea level', 'below sea level', 3, 40, 'Sea level is 0.'],
    [function (v) { return 'The night in the desert was ' + v + ' °C below zero.'; }, -1, '°C', 'above zero', 'below zero', 2, 15, 'Use degrees Celsius.'],
    [function (v) { return 'A hill rises ' + v + ' metres above sea level.'; }, 1, 'm', 'above sea level', 'below sea level', 20, 300, 'Sea level is 0.'],
    [function (v) { return 'A shop takes SAR ' + v + ' out of an account.'; }, -1, 'SAR', 'paid in', 'taken out', 20, 200, 'Money paid in is positive.'],
    [function (v) { return 'Someone pays SAR ' + v + ' into an account.'; }, 1, 'SAR', 'paid in', 'taken out', 20, 200, 'Money taken out is negative.'],
    [function (v) { return 'The car park is ' + v + ' floors below the ground floor.'; }, -1, 'floors', 'above the ground floor', 'below the ground floor', 2, 6, 'The ground floor is 0.'],
    [function (v) { return 'A team lets in ' + v + ' more goals than it scores.'; }, -1, 'goals', 'more goals scored than let in', 'more goals let in than scored', 2, 14, 'Scoring more than you let in is positive.'],
    [function (v) { return 'The water in a tank drops by ' + v + ' centimetres.'; }, -1, 'cm', 'up', 'down', 3, 45, 'A rise is positive.'],
    [function (v) { return 'The water in a harbour rises by ' + v + ' centimetres.'; }, 1, 'cm', 'up', 'down', 10, 90, 'A fall is negative.'],
    [function (v) { return 'A well is dug to ' + v + ' metres below the ground.'; }, -1, 'm', 'above the ground', 'below the ground', 5, 60, 'Ground level is 0.'],
    [function (v) { return 'A player loses ' + v + ' points in a quiz round.'; }, -1, 'points', 'won', 'lost', 2, 30, 'Points won are positive.'],
    [function (v) { return 'A drone flies ' + v + ' metres above the launch pad.'; }, 1, 'm', 'above the launch pad', 'below the launch pad', 5, 90, 'The launch pad is 0.']
  ];
  // two amounts compared: [question start, unit before, unit after, word for the lower number, word for the higher number, lower noun, things]
  var CMP = [
    { a: 'Town A', b: 'Town B', is: function (x, y) { return 'At dawn, Town A is at ' + x + ' °C and Town B is at ' + y + ' °C.'; }, low: 'colder', high: 'warmer', lo: 2, hi: 20, u: ' °C' },
    { a: 'Diver A', b: 'Diver B', is: function (x, y) { return 'Diver A is at ' + x + ' m and Diver B is at ' + y + ' m. Sea level is 0.'; }, low: 'deeper', high: 'nearer the surface', lo: 3, hi: 40, u: ' m' },
    { a: 'Account A', b: 'Account B', is: function (x, y) { return 'Account A shows SAR ' + x + ' and Account B shows SAR ' + y + '. A negative balance is a debt.'; }, low: 'further in debt', high: 'less in debt', lo: 10, hi: 150, u: '' },
    { a: 'Cave A', b: 'Cave B', is: function (x, y) { return 'The floor of Cave A is at ' + x + ' m and the floor of Cave B is at ' + y + ' m. The ground is 0.'; }, low: 'deeper', high: 'less deep', lo: 5, hi: 90, u: ' m' },
    { a: 'Team A', b: 'Team B', is: function (x, y) { return 'The goal difference is ' + x + ' for Team A and ' + y + ' for Team B.'; }, low: 'worse off', high: 'better off', lo: 2, hi: 25, u: '' },
    { a: 'Freezer A', b: 'Freezer B', is: function (x, y) { return 'Freezer A is set to ' + x + ' °C and Freezer B to ' + y + ' °C.'; }, low: 'colder', high: 'warmer', lo: 5, hi: 30, u: ' °C' },
    { a: 'Lift A', b: 'Lift B', is: function (x, y) { return 'In a deep mine, Lift A is at ' + x + ' m and Lift B is at ' + y + ' m. The surface is 0.'; }, low: 'deeper', high: 'nearer the surface', lo: 20, hi: 200, u: ' m' }
  ];
  var ASN = [
    ['The absolute value of a number is negative.', 2, 'Absolute value is a distance from 0, and a distance is never negative.', '|−5| = 5 and |5| = 5.'],
    ['A negative number is less than a positive number.', 0, 'Negative numbers are to the left of 0 and positive numbers are to the right.', '−2 < 1 and −50 < 3.'],
    ['The opposite of a number is negative.', 1, 'The opposite of a positive number is negative, but the opposite of a negative number is positive.', 'The opposite of 4 is −4, and the opposite of −4 is 4.'],
    ['A number and its opposite have the same absolute value.', 0, 'They are the same distance from 0, on opposite sides.', '|−8| = 8 and |8| = 8.'],
    ['The absolute value of a number is equal to the number.', 1, 'It is true for 0 and positive numbers, but not for negative numbers.', '|6| = 6, but |−6| = 6 too.'],
    ['Of two negative numbers, the one with the greater absolute value is greater.', 2, 'It is further left of 0, so it is less.', '|−9| is more than |−4|, but −9 < −4.'],
    ['Of two positive numbers, the one with the greater absolute value is greater.', 0, 'Going right, distance from 0 and size grow together.', '|7| is more than |3|, and 7 > 3.'],
    ['0 is greater than a negative number.', 0, 'Every negative number is to the left of 0.', '0 > −3 and 0 > −100.'],
    ['A number is greater than its opposite.', 1, 'It is true for positive numbers only.', '5 > −5, but −5 is not greater than 5.'],
    ['The opposite of the opposite of a number is the number itself.', 0, 'Crossing 0 twice brings you back to where you began.', 'The opposite of −3 is 3, and the opposite of 3 is −3.'],
    ['Two different numbers have the same absolute value.', 1, 'It happens only when they are opposites.', '|−2| = |2|, but |2| and |5| are different.'],
    ['A decimal between −1 and 0 is greater than 0.', 2, 'Every number between −1 and 0 is to the left of 0.', '−0.4 < 0.'],
    ['A number further left on the number line is less.', 0, 'Numbers get greater as you move right.', '−8 is left of −3, and −8 < −3.'],
    ['If a number is less than −3, its absolute value is greater than 3.', 0, 'It is further than 3 units from 0.', '−7 < −3 and |−7| = 7.'],
    ['A number less than 2 is negative.', 1, 'Some numbers less than 2 are negative, but others are not.', '−4 is less than 2, but so is 1.'],
    ['A number between −6 and −5 is a whole number.', 2, 'There is no whole number between −6 and −5, only decimals and fractions.', '−5.5 is between −6 and −5.']
  ];

  G23Topic({
    id: 'g6-negatives', grade: '6', strand: 'The number system', standard: '6.NS.7', also: ['6.NS.5', '6.NS.6'], title: 'Negative numbers and absolute value', icon: '🌡️', after: [],
    skills: [
      { id: 'meaning', title: 'What negative numbers mean', blurb: '12 m below sea level is −12', make: function (k, L) {
        var c = k.pick(CTX), v = k.int(c[5], c[6]), x = c[1] * v, n = k.name();
        if (L < 3) {
          if (L === 1) while (c[6] > 60 || (v % 5 && v > 20)) { c = k.pick(CTX); v = k.int(c[5], c[6]); x = c[1] * v; }
          return { text: c[0](k.n(v)) + (L === 1 ? ' ' + c[7] : '') + ' What number shows this?', ans: x, unit: c[2] === 'SAR' ? '' : c[2], pre: c[2] === 'SAR' ? 'SAR' : '', chk: c[1] > 0 ? Math.abs(x) : 0 - v,
            wrong: [[-x, 'uses the wrong sign', 'Zero is the starting level. Decide which side of zero the story is on.']], steps: [c[7], 'The story says "' + (c[1] > 0 ? c[3] : c[4]) + '", so the number is ' + (c[1] > 0 ? 'positive' : 'negative') + '.', 'The number is ' + k.n(x) + '.'] };
        }
        if (L === 3) {
          var pos = c[1] < 0 ? c[4] : c[3], neg = c[1] < 0 ? c[3] : c[4], u = c[2], q = u === 'SAR' ? function (y) { return 'SAR ' + y; } : function (y) { return y + ' ' + u; }, sg = k.flip() ? 1 : -1, xx = sg * v, right = sg > 0 ? c[3] : c[4], other = sg > 0 ? c[4] : c[3];
          return { text: c[7] + ' What does ' + q(k.n(xx)) + ' mean?', key: c[7] + c[3] + xx, choices: [q(v) + ' ' + right, [q(v) + ' ' + other, 'reads the sign the wrong way', 'A minus sign puts the number on the opposite side of zero from a positive number.'], [sg < 0 ? 'Nothing at all' : 'Exactly at zero', 'thinks the number means zero', 'Only 0 means exactly at the starting level. ' + k.n(xx) + ' is ' + v + ' away from it.']],
            chk: q(Math.abs(xx)) + ' ' + (xx < 0 ? c[4] : c[3]), steps: [c[7], k.n(xx) + ' is ' + (sg < 0 ? 'negative, so it is on the opposite side of zero from positive numbers.' : 'positive.'), 'It means ' + q(v) + ' ' + right + '.'] };
        }
        var S = k.pick([['height', 'm', 200, 900, function (z, y) { return n + ' camps at a height of ' + z + ' m and calls that level 0. A spring is at ' + y + ' m.'; }], ['time', 's', 40, 95, function (z, y) { return n + ' calls the target time of ' + z + ' s "0". A slower time is positive. A runner takes ' + y + ' s.'; }], ['mass', 'g', 250, 800, function (z, y) { return 'A bag should hold ' + z + ' g, and that is called 0. More than that is positive. One bag holds ' + y + ' g.'; }], ['temperature', '°C', 18, 25, function (z, y) { return 'A museum keeps a room at ' + z + ' °C and calls that 0. Warmer is positive. Today the room is at ' + y + ' °C.'; }], ['score', 'points', 50, 90, function (z, y) { return 'The class average is ' + z + ' points, and ' + n + ' calls that 0. Higher scores are positive. One score is ' + y + ' points.'; }], ['steps', 'steps', 6000, 9000, function (z, y) { return n + ' aims for ' + z + ' steps a day and calls that 0. Extra steps are positive. Today they walk ' + y + ' steps.'; }]]);
        var z = k.int(S[2], S[3]), d = k.nz(S[0] === 'temperature' ? -9 : -25, S[0] === 'temperature' ? 9 : 25); if (S[0] === 'steps') { z = Math.round(z / 500) * 500; d *= 10; }
        return { text: S[4](k.n(z), k.n(z + d)) + ' What number shows this?', ans: d, unit: S[1], chk: (d < 0 ? -1 : 1) * Math.abs(z + d - z),
          wrong: [[-d, 'uses the wrong sign', 'Check whether it is above or below the level called 0.'], [z + d, 'does not use the new zero', 'Zero is not at the usual place here. Say how far the value is from the level called 0.']],
          steps: ['The level called 0 is ' + k.n(z) + ' ' + S[1] + '.', k.n(z + d) + ' is ' + k.n(Math.abs(d)) + (d < 0 ? ' less' : ' more') + ' than ' + k.n(z) + '.', 'So the number is ' + k.n(d) + '.'] };
      } },
      { id: 'opposites', title: 'Opposites', blurb: 'The opposite of −6 is 6', make: function (k, L) {
        var x = k.nz(-10, 10), t, s;
        if (L === 1) return { text: 'What is the opposite of the number at P?', fig: line(k, { min: -10, max: 10, step: 1, every: 2, points: [{ x: x, label: 'P' }], label: 'Number line from −10 to 10 with point P marked' }), ans: -x, chk: 0 - x,
          wrong: [[x, 'gives the number itself', 'P is that number. Its opposite is the same distance from 0 on the other side.'], [0, 'gives zero', 'Zero is the middle. Go the same distance past it.']],
          steps: ['P is at ' + k.n(x) + ', which is ' + Math.abs(x) + ' from 0.', 'The opposite is the same distance on the other side of 0.', 'The opposite of ' + k.n(x) + ' is ' + k.n(-x) + '.'] };
        if (L === 2) { x = k.nz(-90, 90); return { text: 'What is the opposite of ' + k.n(x) + '?', ans: -x, chk: 0 - x, wrong: [[x, 'gives the number itself', 'Cross over 0 to the other side of the number line.']], steps: [k.n(x) + ' is ' + Math.abs(x) + ' from 0.', 'The opposite is ' + Math.abs(x) + ' from 0 on the other side: ' + k.n(-x) + '.'] }; }
        if (L === 3) x = k.flip() ? k.int(2, 60) : k.int(11, 99) / 10; else x = k.int(3, 40) / (k.flip() ? 10 : 1);
        var m = L === 3 ? 2 : k.int(3, 4), e = k.n(x), i; for (i = 1; i < m; i++) e = '−(' + (i === 1 ? '−' : '') + e.replace(/^−(?=\d)/, '−') + ')'; // m minus signs in all
        var v = m % 2 ? -x : x, seq = [], y = -x; seq.push('Start inside: ' + k.n(y) + '.'); for (i = 2; i <= m; i++) { seq.push('The opposite of ' + k.n(y) + ' is ' + k.n(-y) + '.'); y = -y; }
        return { text: 'Write this as one number without brackets.', math: e, ans: v, chk: (e.match(/−/g) || []).length % 2 ? -x : x,
          wrong: [[-v, 'miscounts the opposites', 'Each minus sign in front of a bracket means "the opposite of". Work from the inside out.']], steps: seq };
      } },
      { id: 'read-line', title: 'Read the number line', blurb: 'What number is at P?', make: function (k, L) {
        var o, x, st, d;
        if (L === 1) { var lo1 = k.pick([-10, -15, -20]); do { x = k.int(lo1 + 1, Math.min(-1, lo1 + 14)); } while (x % 5 === 0); o = { min: lo1, max: lo1 + 15, step: 1, every: 5 }; }
        else if (L === 2) { st = k.pick([2, 5, 10]); x = st * k.int(-9, 3); if (!(x % (5 * st))) x += st; o = { min: -10 * st, max: 5 * st, step: st, every: 5 }; }
        else if (L === 3) { d = k.pick([2, 4, 5]); var n = -k.int(1, 3 * d - 1); if (n % d === 0) n -= 1; x = n / d; o = { min: -3, max: 1, step: 1 / d, every: d }; if (n < -3 * d) x = -1 / d; }
        else { var lo = -k.int(1, 6), dd = k.pick([4, 5, 10]); x = lo + k.int(1, dd - 1) / dd; o = { min: lo, max: lo + 1, step: 1 / dd, every: dd }; d = dd; }
        o.points = [{ x: x, label: 'P' }]; o.label = 'Number line from ' + k.n(o.min) + ' to ' + k.n(o.max) + ' with point P marked'; var s = o.step, near0 = L < 3 ? Math.ceil(x / (5 * s)) * 5 * s : Math.ceil(x), c = Math.round((near0 - x) / s), fl = near0 - 1 + (near0 - x);
        var disp = L < 3 ? k.n(x) : k.mix(Math.round(x * d), d), stp = L < 3 ? k.n(s) : k.f(1, d);
        return { text: 'What number is at P?' + (L > 2 ? ' Give a fraction, a mixed number or a decimal.' : ''), fig: line(k, o), ans: x, form: L > 2 ? 'frac' : '', chk: near0 - c * s,
          wrong: [[-x, 'leaves out the minus sign', 'P is to the left of 0, so the number is negative.'], [L < 3 ? near0 + c * s : near0 - 1 - (near0 - x), 'counts the wrong way', 'Numbers get smaller as you go left. Check the labels on both sides of P.'], [L < 3 ? near0 - c : near0 - c / 10, 'uses the wrong step', 'Count the gaps between two labels to find what each tick is worth.']],
          steps: ['Each small gap is worth ' + stp + '.', 'Start at ' + k.n(near0) + ' and count ' + c + (c === 1 ? ' gap' : ' gaps') + ' to the left.', 'P is at ' + disp + '.'] };
      } },
      { id: 'place', title: 'Find the point', blurb: 'Which point is at −1.5?', make: function (k, L) {
        var d = L === 1 ? 1 : L === 2 ? 2 : L === 3 ? k.pick([3, 4]) : k.pick([4, 5, 8]), w = L === 1 ? 8 : L === 2 ? k.int(4, 6) : L === 3 ? k.int(2, 3) : 2, n; do { n = -k.int(1, w * d - 1); } while (L > 1 && n % d === 0);
        // decoys: the opposite, the right fraction on the wrong side of the whole number, one step away
        var whole = Math.floor(-n / d), alt = L === 1 ? n + (n < -4 ? 3 : -3) : -(whole * d + d - (-n % d)), cand = [n, k.flip(0.6) ? -n : n + (n > -4 ? -3 : 4), alt]; if (alt === n || alt === 0) cand[2] = n < -2 ? n + 1 : n - 1; if (cand[1] === cand[2] || cand[1] <= -w * d) cand[1] = -n; var ex = [n - 1, n + 1, n + 2, n - 2].filter(function (y) { return cand.indexOf(y) < 0 && y !== 0 && y > -w * d && y < w * d; }); cand.push(k.pick(ex));
        var pos = cand.slice().sort(asc), LET = ['A', 'B', 'C', 'D'], x = n / d, dec = d !== 3 && (L === 2 || L === 4) && k.flip(), disp = L === 1 ? k.n(n) : dec ? k.n(x) : k.mix(n, d), at = pos.indexOf(n);
        return { text: 'Which point is at ' + disp + '?', fig: line(k, { min: -w, max: w, step: 1 / d, every: d * (L === 1 ? 2 : 1), points: pos.map(function (p, i) { return { x: p / d, label: LET[i], c: k.fig.C.blue }; }), label: 'Number line from ' + k.n(-w) + ' to ' + w + ' with points A, B, C and D' }), keep: true, ans: at, chk: LET[pos.filter(function (p) { return p / d < x - 1e-9; }).length],
          choices: LET.map(function (l, i) { return [l, pos[i] === -n ? 'goes to the right of zero' : pos[i] === cand[2] ? 'counts from the wrong whole number' : 'miscounts the ticks', pos[i] === -n ? 'That point is at the opposite number. Negative numbers are to the left of 0.' : 'Start at 0 and count left. Check how many gaps make one whole.']; }),
          steps: ['The number is negative, so go left from 0.', d === 1 ? 'Each gap is worth 1. Count ' + -n + (n === -1 ? ' gap.' : ' gaps.') : 'Each gap is worth ' + k.f(1, d) + ', so count ' + -n + (n === -1 ? ' gap.' : ' gaps.'), 'That is point ' + LET[at] + '.'] };
      } },
      { id: 'compare', title: 'Compare numbers', blurb: '−7 < −3', make: function (k, L) {
        var a, b, A, B, r; 
        if (L < 3) { do { a = L === 1 ? k.int(-9, 6) : k.int(-60, 20); b = L === 1 ? k.int(-9, 6) : k.int(-60, 20); } while (a === b || (a > 0 && b > 0)); A = k.n(a); B = k.n(b); }
        else if (L === 3) { do { a = -k.int(1, 99) / 10; b = k.pick([a - k.int(1, 9) / 100, -k.int(1, 99) / 10, Math.round(a)]); b = k.round(b, 2); } while (a === b); if (k.flip()) { r = a; a = b; b = r; } A = k.n(a); B = k.n(b); }
        else { var d = k.pick([2, 4, 5, 8]), n = -k.int(1, 3 * d), e; if (n % d === 0) n -= 1; a = n / d; A = k.mix(n, d); if (k.flip(0.2)) { b = a; B = k.n(b); } else if (k.flip()) { b = k.round(a + k.pick([-0.25, 0.15, -0.1, 0.05, 0.3]), 3); B = k.n(b); } else { do { e = k.pick([2, 3, 4, 5]); r = -k.int(1, 3 * e); } while (r % e === 0 || Math.abs(r / e - a) < 1e-9 || Math.abs(r / e - a) > 1); b = r / e; B = k.mix(r, e); } }
        var S = ['<', '=', '>'], at = Math.abs(a - b) < 1e-9 ? 1 : a < b ? 0 : 2, diff = Math.round((b - a) * 1e6), both = a < 0 && b < 0;
        return { text: 'Which sign goes in the box?', math: A + ' ☐ ' + B, sayMath: false, fig: L === 1 ? line(k, { min: -10, max: 10, step: 1, every: 2, points: [{ x: a, c: k.fig.C.blue }, { x: b, c: k.fig.C.blue }], label: 'Number line with both numbers marked' }) : null, keep: true, ans: at, chk: diff > 0 ? '<' : diff < 0 ? '>' : '=',
          choices: S.map(function (s, i) { return [s, i === 1 ? 'says they are equal' : at === 1 ? 'misses that they are equal' : both ? 'compares the distances from zero' : 'reads the sign backwards', i === 1 ? 'They are at different places on the number line.' : at === 1 ? 'Change the fraction to a decimal and compare again.' : both ? 'Both are negative. The one further from 0 is further left, so it is less.' : 'The number further left is less. The open side of the sign faces the greater number.']; }),
          steps: [at === 1 ? 'Write ' + A + ' as a decimal: ' + k.n(a) + '.' : 'Think of the number line. The number further left is less.', at === 1 ? 'Both numbers are at the same place.' : (a < b ? A : B) + ' is to the left of ' + (a < b ? B : A) + '.', A + ' ' + S[at] + ' ' + B] };
      } },
      { id: 'order', title: 'Put numbers in order', blurb: 'From least to greatest', make: function (k, L) {
        var l, disp, c = L === 1 ? 3 : 4;
        do {
          if (L === 1) l = [k.int(-9, -1), k.int(-9, -1), k.int(0, 9)]; else if (L === 2) l = [k.int(-30, -1), k.int(-30, -1), k.int(-30, -1), k.int(0, 30)];
          else if (L === 3) { var w = k.int(1, 8); l = [-w - k.int(1, 9) / 10, -w - k.int(1, 99) / 100, -w, k.pick([w, -w - 1, w + 0.5])]; }
          else { var q = [2, 4, 8, 5, 10], f = function (s) { var d = k.pick(q); return s * k.int(1, 2 * d) / d; }; l = [f(-1), f(-1), f(-1), k.pick([-1, 0, -2, f(1)])]; }
          l = l.map(function (x) { return k.round(x, 4); });
        } while (l.slice().sort(asc).some(function (x, i, s) { return i && s[i - 1] === x; }) || (L === 4 && l.filter(function (x) { return x % 1; }).length < 3));
        l = k.shuffle(l); var s = l.slice().sort(asc), sel = [], left = l.slice(); while (left.length) { var m = Math.min.apply(0, left); sel.push(m); left.splice(left.indexOf(m), 1); }
        disp = function (x) { if (L < 4) return k.n(x); for (var d = 1; d < 50; d++) if (Math.abs(x * d - Math.round(x * d)) < 1e-9) return k.mix(Math.round(x * d), d); };
        if (l.join() === s.join()) l.reverse(); var byAbs = l.slice().sort(function (a, b) { return Math.abs(a) - Math.abs(b) || a - b; }), neg = s.filter(function (x) { return x < 0; }), rest = s.filter(function (x) { return x >= 0; });
        return { text: 'Write the numbers in order, from least to greatest.', math: l.map(disp).join(',&nbsp; '), key: s.join(), tpl: s.map(function () { return '_'; }).join(', '), ans: s, form: L === 4 ? 'frac' : '', chk: sel,
          wrong: [[neg.slice().reverse().concat(rest), 'orders the negatives by size without the sign', 'For negative numbers, the one furthest from 0 is the least. Swap the negatives around.'], [byAbs, 'ignores the minus signs', 'Negative numbers come before 0 and positive numbers.'], [s.slice().reverse(), 'orders from greatest to least', 'The question asks for the least first. The least is furthest left on the number line.']],
          steps: ['The negative numbers come first. The one furthest from 0 is the least: ' + disp(s[0]) + '.', 'Going right along the number line: ' + s.map(disp).join(', ')].concat(L === 4 ? ['Check with decimals: ' + s.map(function (x) { return k.n(x); }).join(', ')] : []) };
      } },
      { id: 'absolute', title: 'Absolute value', blurb: '|−7| = 7, the distance from 0', make: function (k, L) {
        var a, b, x;
        if (L === 1) { x = k.nz(-10, 10, 1, -1); return { text: 'Find the absolute value.', math: abs(k, x), fig: line(k, { min: -10, max: 10, step: 1, every: 2, points: [{ x: x }], label: 'Number line from −10 to 10 with one point marked' }), ans: Math.abs(x), chk: Math.max(x, -x), wrong: [[-Math.abs(x), 'keeps or adds a minus sign', 'Absolute value is a distance from 0, so it is never negative.']], steps: ['|  | means the distance from 0.', k.n(x) + ' is ' + Math.abs(x) + ' units from 0, so ' + abs(k, x) + ' = ' + Math.abs(x) + '.'] }; }
        if (L === 2) {
          x = k.flip() ? k.nz(-99, 99) : k.nz(-99, 99) / 10; if (k.flip(0.35)) { x = Math.abs(x); return { text: 'Find the value. Look carefully at where the minus sign is.', math: '−' + abs(k, -x), ans: -x, chk: 0 - x, wrong: [[x, 'misses the minus outside the bars', 'The minus sign outside the bars is still there after you find the distance.']], steps: [abs(k, -x) + ' = ' + k.n(x), 'The minus sign outside gives the opposite: ' + k.n(-x) + '.'] }; }
          return { text: 'Find the absolute value.', math: abs(k, x), ans: Math.abs(x), chk: Math.sqrt(x * x), wrong: [[-Math.abs(x), 'keeps or adds a minus sign', 'Absolute value is a distance from 0, so it is never negative.']], steps: ['The bars ask for the distance from 0.', k.n(x) + ' is ' + k.n(Math.abs(x)) + ' from 0, so the answer is ' + k.n(Math.abs(x)) + '.'] };
        }
        if (L === 3 || k.flip(0.5)) {
          do { a = k.nz(-20, 20); b = k.nz(-20, 20); } while ((a > 0 && b > 0) || Math.abs(a) === Math.abs(b)); var minus = L === 4 || k.flip(); if (minus && Math.abs(a) < Math.abs(b)) { x = a; a = b; b = x; } var A = Math.abs(a), B = Math.abs(b), v = minus ? A - B : A + B, c = L === 4 ? k.int(2, 5) : 1; v = minus ? c * A - B : v;
          return { text: 'Work out the value.', math: (c > 1 ? c + ' × ' : '') + abs(k, a) + (minus ? ' − ' : ' + ') + abs(k, b), ans: v, chk: c * Math.sqrt(a * a) + (minus ? -1 : 1) * Math.sqrt(b * b),
            wrong: [[minus ? c * a - b : a + b, 'keeps the minus signs inside the bars', 'Find each distance from 0 first. Then add or subtract.'], [minus ? c * A + B : A - B, 'uses the wrong operation', 'Look at the sign between the two absolute values.']],
            steps: [abs(k, a) + ' = ' + A + ' and ' + abs(k, b) + ' = ' + B, (c > 1 ? c + ' × ' : '') + A + (minus ? ' − ' : ' + ') + B + ' = ' + v] };
        }
        x = k.flip() ? k.int(2, 60) : k.int(11, 99) / 10;
        return { text: 'Two different numbers have an absolute value of ' + k.n(x) + '. What are they?', tpl: '_ and _', anyOrder: true, ans: [-x, x], chk: Math.abs(-x) === Math.abs(x) && x > 0, wrong: [[[x, x], 'finds only one of the numbers', 'One number is on each side of 0.'], [[0, x], 'thinks one of them is zero', 'The distance of 0 from 0 is 0. Go the same distance left and right.']], steps: ['Absolute value is distance from 0.', 'Go ' + k.n(x) + ' to the right of 0, then ' + k.n(x) + ' to the left of 0.', 'The numbers are ' + k.n(x) + ' and ' + k.n(-x) + '.'] };
      } },
      { id: 'how-far', title: 'Size and sign in stories', blurb: 'Which debt is bigger?', make: function (k, L) {
        var c = k.pick(CMP), x, y; do { x = -k.int(c.lo, c.hi); y = -k.int(c.lo, c.hi); } while (x === y);
        if (L < 3) {
          var ty = [['A cave floor is at ' + k.n(x) + ' m. The ground is 0.', 'How many metres below the ground is it?', 'm'], ['A bank account shows SAR ' + k.n(x) + '.', 'How much money is owed?', 'SAR'], ['A freezer is at ' + k.n(x) + ' °C.', 'How many degrees below zero is it?', '°C'], ['A submarine is at ' + k.n(x) + ' m. Sea level is 0.', 'How far must it rise to reach the surface?', 'm'], ['A lift is at floor ' + k.n(x) + '. The ground floor is 0.', 'How many floors up is the ground floor?', 'floors'], ['A quiz score is ' + k.n(x) + ' points.', 'How many points are needed to get back to 0?', 'points']];
          var q = k.pick(ty); if (L === 1 && q[2] === 'floors') { x = -k.int(1, 9); q[0] = 'A lift is at floor ' + k.n(x) + '. The ground floor is 0.'; }
          if (L === 1) return { text: q[0] + ' ' + q[1], ans: -x, unit: q[2] === 'SAR' ? '' : q[2], pre: q[2] === 'SAR' ? 'SAR' : '', chk: Math.abs(x), wrong: [[x, 'gives a distance with a minus sign', 'The question asks how far or how much. A distance is not negative.']], steps: ['The question asks for the distance from 0, which is the absolute value.', abs(k, x) + ' = ' + -x, 'The answer is ' + -x + '.'] };
          var hi = k.flip(), w = hi ? c.high : c.low, r = (x < y) !== hi ? c.a : c.b, o = r === c.a ? c.b : c.a;
          return { text: c.is(k.n(x), k.n(y)) + ' Which is ' + w + '?', keep: true, ans: r === c.a ? 0 : 1, chk: (hi ? Math.max(x, y) : Math.min(x, y)) === x ? c.a : c.b, choices: [c.a, c.b].map(function (n) { return [n, 'compares without the minus signs', 'Mark both numbers on a number line. The one further left is ' + c.low + '.']; }), steps: ['On a number line, ' + k.n(Math.min(x, y)) + ' is to the left of ' + k.n(Math.max(x, y)) + '.', 'Further left means ' + c.low + '.', 'So ' + r + ' is ' + w + '.'] };
        }
        if (L === 4 && k.flip()) {
          y = k.int(2, 30); x = -k.int(2, 30); var T = k.pick([['A bird is ' + y + ' m above the sea and a fish is at ' + k.n(x) + ' m.', 'How far apart are their heights?', 'm'], ['It is ' + k.n(x) + ' °C at dawn and ' + y + ' °C at noon.', 'How many degrees warmer is it at noon?', '°C'], ['A crane hook moves from ' + y + ' m to ' + k.n(x) + ' m. The ground is 0.', 'How far does it move?', 'm'], ['One team has a goal difference of ' + y + ' and another has ' + k.n(x) + '.', 'How far apart are they?', 'goals'], ['An account goes from SAR ' + k.n(x) + ' to SAR ' + y + '.', 'How much was paid in?', 'SAR']]);
          return { text: T[0] + ' ' + T[1], ans: y - x, unit: T[2] === 'SAR' ? '' : T[2], pre: T[2] === 'SAR' ? 'SAR' : '', chk: Math.abs(x) + Math.abs(y), wrong: [[Math.abs(y + x), 'subtracts the two distances', 'The numbers are on opposite sides of 0. Go to 0 first, then on to the other number.'], [y, 'uses only one of the distances', 'Count from the negative number all the way to the positive one.'], [-x, 'uses only one of the distances', 'Count from the negative number all the way to the positive one.']],
            steps: ['From ' + k.n(x) + ' to 0 is ' + -x + '.', 'From 0 to ' + y + ' is ' + y + '.', 'Altogether: ' + -x + ' + ' + y + ' = ' + (y - x)] };
        }
        if (L === 4) { if (c.a === 'Team A' || c.a === 'Account A') c = CMP[0]; x = k.round(x + k.int(1, 9) / 10, 1); do { y = k.round(Math.trunc(x) - k.int(-9, 9) / 10, 1); } while (y === x || y >= 0); }
        var lw = x < y ? c.a : c.b, ot = x < y ? c.b : c.a, X = k.n(x), Y = k.n(y), s = x < y ? '<' : '>', t = x < y ? '>' : '<', verb = ' is ' + c.low;
        return { text: c.is(X, Y) + ' Which is true?', choices: [lw + verb + ', and ' + X + ' ' + s + ' ' + Y, [ot + verb + ', and ' + X + ' ' + s + ' ' + Y, 'reads the story the wrong way', 'The inequality is right. But the lesser number is the one that is ' + c.low + '.'], [lw + verb + ', and ' + X + ' ' + t + ' ' + Y, 'compares the distances from zero', 'The greater distance from 0 does not make a negative number greater. Further left is less.'], [ot + verb + ', and ' + X + ' ' + t + ' ' + Y, 'compares without the minus signs', 'Mark both numbers on a number line. The one further left is less.']],
          chk: (Math.min(x, y) === x ? c.a : c.b) + verb + ', and ' + X + (y - x > 0 ? ' < ' : ' > ') + Y, steps: ['Distances from 0: ' + abs(k, x) + ' = ' + k.n(-x) + ' and ' + abs(k, y) + ' = ' + k.n(-y) + '.', 'Both are negative, so the greater distance is further left: ' + X + ' ' + s + ' ' + Y + '.', lw + verb + '.'] };
      } },
      { id: 'statements', title: 'Inequalities from stories', blurb: '−3 °C is warmer than −8 °C', make: function (k, L) {
        var a, b, V = [['°C', 'is warmer than', 'is colder than', 2, 20], ['m', 'is higher than', 'is lower than', 3, 60], ['SAR', 'is a better balance than', 'is a worse balance than', 10, 90], ['points', 'is a higher score than', 'is a lower score than', 2, 40], ['floor', 'is above', 'is below', 1, 5], ['°C', 'is a higher temperature than', 'is a lower temperature than', 3, 30]], v = k.pick(V);
        function u(x) { return v[0] === 'SAR' ? 'SAR ' + k.n(x) : v[0] === 'floor' ? 'Floor ' + k.n(x) : k.n(x) + ' ' + v[0]; } function low(s) { return s.replace('Floor', 'floor'); }
        do { a = k.int(-v[4], L === 1 ? v[4] : 3); b = k.int(-v[4], L === 1 ? v[4] : 3); } while (a === b || Math.min(a, b) >= 0 || Math.abs(a) === Math.abs(b) || (L > 1 && (a >= 0 || b >= 0)));
        if (L === 4) {
          var c; do { c = k.int(-v[4], v[4]); } while (c === a || c === b); var s = [a, b, c].sort(asc), S = s.map(function (x) { return k.n(x); }), ab = [a, b, c].sort(function (x, y) { return Math.abs(x) - Math.abs(y) || y - x; }).map(function (x) { return k.n(x); }).join(' < '), rt = S.join(' < '), mid = [S[1], S[0], S[2]].join(' < '), rev = S.slice().reverse().join(' < ');
          var P = { '°C': 'temperatures', m: 'heights', SAR: 'bank balances', points: 'scores', floor: 'floor numbers' }[v[0]], ch = [[mid, 'swaps the two negatives', 'For negative numbers, the one further from 0 is less.'], [rev, 'orders from greatest to least', 'The < sign points to the lesser number, so the least must come first.'], [ab, 'compares without the minus signs', 'Negative numbers are less than 0. Put the one furthest left first.']], seen = {}; seen[rt] = 1; ch = ch.filter(function (q) { if (seen[q[0]]) return false; return (seen[q[0]] = 1); });
          return { text: 'Here are three ' + P + ': ' + [a, b].map(u).map(function (t, i) { return i || v[0] !== 'floor' ? low(t) : low(t); }).join(', ') + ' and ' + low(u(c)) + '. Which statement is right?', key: s.join() + P, choices: [rt].concat(ch), chk: k.n(Math.min(a, b, c)) + ' < ' + k.n(a + b + c - Math.min(a, b, c) - Math.max(a, b, c)) + ' < ' + k.n(Math.max(a, b, c)),
            steps: ['Put the numbers in order along a number line. The least is ' + S[0] + '.', 'Next comes ' + S[1] + ', then ' + S[2] + '.', rt] };
        }
        var up = a > b, sen = up ? v[1] : v[2], sg = up ? ' > ' : ' < ', op = up ? ' < ' : ' > ';
        if (L === 3) return { text: 'What does this say about ' + { '°C': 'temperatures in °C', m: 'heights in metres', SAR: 'bank balances in SAR', points: 'quiz scores', floor: 'floors in a building' }[v[0]] + '?', math: k.n(a) + sg + k.n(b), choices: [u(a) + ' ' + sen + ' ' + low(u(b)), [u(b) + ' ' + sen + ' ' + low(u(a)), 'swaps the two numbers', 'Read the inequality from left to right, starting with ' + k.n(a) + '.'], [u(a) + ' ' + (up ? v[2] : v[1]) + ' ' + low(u(b)), 'reads the sign backwards', 'The open side of the sign faces the greater number.']], chk: u(a) + ' ' + (a - b > 0 ? v[1] : v[2]) + ' ' + low(u(b)),
          steps: ['Read from left to right: ' + k.n(a) + ' is ' + (up ? 'greater' : 'less') + ' than ' + k.n(b) + '.', 'So ' + k.n(a) + ' is further ' + (up ? 'right' : 'left') + ' on the number line.', u(a) + ' ' + sen + ' ' + low(u(b)) + '.'] };
        var ok = k.n(a) + sg + k.n(b), pa = Math.abs(a) + (Math.abs(a) > Math.abs(b) ? ' > ' : ' < ') + Math.abs(b);
        var chs = [ok, [k.n(a) + op + k.n(b), 'reads the sign backwards', 'The open side of the sign faces the greater number. The greater number is further right.'], [pa, 'leaves out the minus signs', 'Keep the minus signs. They tell you which side of 0 each number is on.']];
        return { text: u(a) + ' ' + sen + ' ' + low(u(b)) + '. Which inequality says this?', choices: chs, chk: k.n(a) + (a - b > 0 ? ' > ' : ' < ') + k.n(b), steps: [k.n(Math.max(a, b)) + ' is further right on the number line than ' + k.n(Math.min(a, b)) + ', so it is greater.', 'The open side of the sign faces ' + k.n(Math.max(a, b)) + '.', ok] };
      } },
      { id: 'think', title: 'Is it always true?', blurb: 'Test an idea about negative numbers', make: function (k, L) {
        if (L > 2) {
          var s = k.pick(ASN), W = ['Always true', 'Sometimes true', 'Never true'];
          return { text: 'Try some numbers. Is this always, sometimes or never true?', math: s[0], keep: true, ans: s[1], chk: W[s[1]], key: s[0], choices: W.map(function (w, i) { return [w, i === 1 ? 'does not see a general rule' : 'decides from one example', s[2] + ' ' + s[3]]; }), steps: ['Test some numbers: ' + s[3], s[2], 'So it is ' + W[s[1]].toLowerCase() + '.'] };
        }
        var n = k.name(), a, b, hi = L === 1 ? 12 : 60; do { a = k.int(2, hi); b = k.int(2, hi); } while (a <= b);
        var T = [[k.n(-a) + ' is greater than ' + k.n(-b), false, 'Further from 0 on the left means less: ' + k.n(-a) + ' < ' + k.n(-b) + '.'], [k.n(-a) + ' is less than ' + k.n(-b), true, k.n(-a) + ' is further left, so it is less.'], ['|' + k.n(-a) + '| is greater than |' + k.n(-b) + '|', true, 'The distances from 0 are ' + a + ' and ' + b + ', and ' + a + ' > ' + b + '.'], [k.n(-a) + ' is further from 0 than ' + b, true, 'The distances from 0 are ' + a + ' and ' + b + '.'], [k.n(-a) + ' is greater than ' + b, false, k.n(-a) + ' is negative and ' + b + ' is positive, so ' + k.n(-a) + ' is less.'], ['the opposite of ' + k.n(-a) + ' is ' + a, true, 'Both are ' + a + ' from 0, on opposite sides.'], ['|' + k.n(-a) + '| = ' + k.n(-a), false, 'A distance is not negative: |' + k.n(-a) + '| = ' + a + '.'], ['0 is less than ' + k.n(-b), false, 'Every negative number is to the left of 0, so 0 is greater.']], t = k.pick(T);
        return { text: n + ' says: “' + t[0].charAt(0).toUpperCase() + t[0].slice(1) + '.” Is that right?', key: t[0], keep: true, ans: t[1] ? 0 : 1, chk: t[1] ? 'Yes' : 'No', choices: [['Yes', 'mixes up size and distance from zero', t[2]], ['No', 'mixes up size and distance from zero', t[2]]], steps: ['Picture the number line. Order goes from left to right, and absolute value is distance from 0.', t[2], 'So the statement is ' + (t[1] ? 'right' : 'wrong') + '.'] };
      } }
    ]
  });
})();
