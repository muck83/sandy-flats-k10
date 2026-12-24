/* Grade 6 topic: greatest common factor and least common multiple (6.NS.4). Written to curriculum/k10/TOPIC-BRIEF.md. */
(function () {
  function factors(n) { var l = []; for (var i = 1; i <= n; i++) if (n % i === 0) l.push(i); return l; }
  function common(a, b) { return factors(a).filter(function (x) { return b % x === 0; }); }
  function firstCommon(l) { var m = Math.max.apply(0, l), v = m; while (l.some(function (x) { return v % x; })) v += m; return v; }
  function mults(n, c) { var l = []; for (var i = 1; i <= c; i++) l.push(n * i); return l; }
  function primes(n) { var l = [], p = 2; while (n > 1) { if (n % p === 0) { l.push(p); n /= p; } else p++; } return l; }
  // two numbers with greatest common factor g: g × p and g × q, with p and q sharing nothing
  function pair(k, g0, g1, m0, m1, max) { var g, p, q; do { g = k.int(g0, g1); p = k.int(m0, m1); q = k.int(m0, m1); } while (p === q || k.gcd(p, q) > 1 || g * Math.max(p, q) > (max || 1e9)); return [g * p, g * q, g]; }
  function and(l) { return l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]; }
  function listTable(k, a, b, fa, fb, what) { return k.fig.table({ side: true, rows: [[String(a), fa.join(', ')], [String(b), fb.join(', ')]], head: ['Number', what], label: what + ' of ' + a + ' and of ' + b }); }
  // a factor tree for a × b × c ...: each composite splits into a prime and the rest; ask is the index of the hidden leaf
  function tree(k, ps, ask) {
    var F = k.fig, b = '', x = 70, y = 20, n = ps.reduce(function (a, c) { return a * c; }, 1), i, late = F.text(x, y, String(n), { size: 18 });
    for (i = 0; i < ps.length - 1; i++) {
      var rest = n / ps[i], lx = x - 42, rx = x + 42, ny = y + 48, last = i === ps.length - 2;
      b += F.line(x - 5, y + 13, lx + 4, ny - 13, F.C.line, 2) + F.line(x + 5, y + 13, rx - 4, ny - 13, F.C.line, 2);
      late += F.text(lx, ny, ask === i ? '?' : String(ps[i]), { size: 18, c: ask === i ? F.C.ask : F.C.blue }) + F.text(rx, ny, last && ask === i + 1 ? '?' : String(rest), { size: 18, c: last ? (ask === i + 1 ? F.C.ask : F.C.blue) : F.C.ink });
      x = rx; y = ny; n = rest;
    }
    return F.svg(70 + 42 * (ps.length - 1) + 30, y + 20, b + late, 'Factor tree with one prime hidden');
  }
  // prime factors of two numbers sorted into two overlapping circles
  function venn(k, a, b, A, B, both) {
    var F = k.fig, C = F.C, s = '<circle cx="120" cy="100" r="76" fill="' + C.fill + '" fill-opacity=".7" stroke="' + C.blue + '" stroke-width="2.5"/><circle cx="210" cy="100" r="76" fill="' + C.goodfill + '" fill-opacity=".6" stroke="' + C.good + '" stroke-width="2.5"/>';
    function put(l, cx) { return l.map(function (p, i) { return F.text(cx, 100 + (i - (l.length - 1) / 2) * 27, String(p), { size: 18, halo: false }); }).join(''); }
    return F.svg(330, 182, s + put(A, 88) + put(both, 165) + put(B, 242) + F.text(62, 14, String(a), { size: 17, c: C.blue }) + F.text(268, 14, String(b), { size: 17, c: C.good }), 'Overlapping circles with the prime factors of ' + a + ' and ' + b);
  }
  function split(a, b) { var A = primes(a), B = primes(b), both = []; A = A.filter(function (p) { var i = B.indexOf(p); if (i < 0) return true; B.splice(i, 1); both.push(p); return false; }); return { A: A, B: B, both: both }; }

  var GSTORY = [
    function (n, a, b) { return [n + ' has ' + a + ' dates and ' + b + ' biscuits. They make snack boxes that are all the same, using everything.', 'What is the greatest number of boxes?', 'boxes', 'dates', 'biscuits', 'box']; },
    function (n, a, b) { return ['A school has ' + a + ' Grade 6 pupils and ' + b + ' Grade 7 pupils for a clean-up day. Every team must have the same mix, with nobody left out.', 'What is the greatest number of teams?', 'teams', 'Grade 6 pupils', 'Grade 7 pupils', 'team']; },
    function (n, a, b) { return ['A florist in Muscat has ' + a + ' roses and ' + b + ' lilies. Every bunch must be the same, with no flowers left over.', 'What is the greatest number of bunches?', 'bunches', 'roses', 'lilies', 'bunch']; },
    function (n, a, b) { return [n + ' packs ' + a + ' pens and ' + b + ' notebooks into identical gift bags, with nothing left over.', 'What is the greatest number of bags?', 'bags', 'pens', 'notebooks', 'bag']; },
    function (n, a, b) { return ['A camp near AlUla has ' + a + ' water bottles and ' + b + ' torches to share equally into kits. Nothing is left over.', 'What is the greatest number of kits?', 'kits', 'bottles', 'torches', 'kit']; },
    function (n, a, b) { return [n + ' sorts ' + a + ' shells and ' + b + ' pebbles into identical jars, using them all.', 'What is the greatest number of jars?', 'jars', 'shells', 'pebbles', 'jar']; },
    function (n, a, b) { return ['A coach has ' + a + ' cones and ' + b + ' balls. Every training station must get the same set, using everything.', 'What is the greatest number of stations?', 'stations', 'cones', 'balls', 'station']; }
  ];
  var CUT = [['ribbons', 'cm'], ['ropes', 'm'], ['planks', 'cm'], ['strips of cloth', 'cm'], ['wires', 'm'], ['pipes', 'cm']];
  var LSTORY = [
    function (n, a, b) { return ['One bus leaves the station every ' + a + ' minutes and another every ' + b + ' minutes. They have just left together.', 'After how many minutes will they next leave together?', 'minutes']; },
    function (n, a, b) { return ['A red lamp flashes every ' + a + ' seconds and a blue lamp every ' + b + ' seconds. They have just flashed together.', 'After how many seconds will they next flash together?', 'seconds']; },
    function (n, a, b) { return [n + ' waters the cactus every ' + a + ' days and the fern every ' + b + ' days. Today they watered both.', 'After how many days will they next water both on the same day?', 'days']; },
    function (n, a, b) { return ['Two runners start a circular track together. One takes ' + a + ' minutes a lap and the other ' + b + ' minutes.', 'After how many minutes are they next at the start together?', 'minutes']; },
    function (n, a, b) { return ['Cups come in packs of ' + a + ' and plates in packs of ' + b + '. ' + n + ' wants the same number of each.', 'What is the smallest number of cups they can buy?', 'cups']; },
    function (n, a, b) { return ['A ferry to the islands sails every ' + a + ' days and a supply boat every ' + b + ' days. Both sail today.', 'After how many days will both next sail on the same day?', 'days']; },
    function (n, a, b) { return ['Blue tiles are ' + a + ' cm wide and white tiles are ' + b + ' cm wide. ' + n + ' lays a row of each, and the rows must be the same length.', 'What is the shortest length the rows can be?', 'cm']; },
    function (n, a, b) { return ['One machine is checked every ' + a + ' days and another every ' + b + ' days. Both were checked today.', 'After how many days will both next be checked together?', 'days']; }
  ];
  function lpair(k, lo, hi, share, max) { var a, b, g = 0; do { a = k.int(lo, hi); b = k.int(lo, hi); } while (g++ < 500 && (a === b || (share && k.gcd(a, b) === 1) || k.lcm(a, b) > max || (a % b === 0 || b % a === 0))); return [a, b]; }

  // statements for always, sometimes, never (0, 1, 2)
  var ASN = [
    ['The GCF of two numbers is less than or equal to the smaller number.', 0, 'A factor of a number is never greater than the number itself.', 'For 8 and 12 the GCF is 4.'],
    ['The LCM of two different numbers is less than the larger number.', 2, 'A multiple of a number is at least as big as the number.', 'For 4 and 6 the LCM is 12.'],
    ['The LCM of two numbers is their product.', 1, 'It is true when the numbers share no factor except 1.', 'For 3 and 5 the LCM is 15, but for 4 and 6 it is 12, not 24.'],
    ['The GCF of two even numbers is 1.', 2, 'Two even numbers always share the factor 2.', 'For 4 and 6 the GCF is 2.'],
    ['The GCF of two odd numbers is 1.', 1, 'It depends on the numbers.', 'For 3 and 5 the GCF is 1, but for 9 and 15 it is 3.'],
    ['The GCF of two different prime numbers is 1.', 0, 'The only factors of a prime are 1 and itself.', 'For 5 and 7 the GCF is 1.'],
    ['The LCM of two different prime numbers is their product.', 0, 'Different primes share no factor except 1.', 'For 3 and 7 the LCM is 21.'],
    ['The GCF of two numbers is one of the two numbers.', 1, 'It is true when one number is a factor of the other.', 'For 4 and 12 the GCF is 4, but for 8 and 12 it is also 4, which is neither number.'],
    ['The GCF of two numbers is a factor of their LCM.', 0, 'The GCF goes into both numbers, and both numbers go into the LCM.', 'For 6 and 8 the GCF is 2 and the LCM is 24.'],
    ['Two numbers have a greatest common multiple.', 2, 'Common multiples go on for ever, so there is no greatest one.', 'For 2 and 3 the common multiples are 6, 12, 18 and so on.'],
    ['The GCF of a number and double that number is the number itself.', 0, 'The number is a factor of its double.', 'For 7 and 14 the GCF is 7.'],
    ['The LCM of an even number and an odd number is odd.', 2, 'A multiple of an even number is always even.', 'For 2 and 3 the LCM is 6.'],
    ['The LCM of two odd numbers is even.', 2, 'With no factor 2 in either number, the LCM has no factor 2.', 'For 3 and 5 the LCM is 15.'],
    ['Two numbers have 1 as a common factor.', 0, 'Every whole number has 1 as a factor.', 'For 8 and 9 the only common factor is 1.'],
    ['The GCF of two numbers that are next to each other, such as 8 and 9, is 1.', 0, 'A factor greater than 1 cannot go into both numbers when they differ by 1.', 'For 14 and 15 the GCF is 1.'],
    ['The GCF of two multiples of 6 is 6.', 1, 'They share 6, but they may share a greater factor too.', 'For 6 and 12 the GCF is 6, but for 12 and 24 it is 12.'],
    ['The LCM of two different numbers is equal to their GCF.', 2, 'The GCF is at most the smaller number and the LCM is at least the larger one.', 'For 4 and 6 the GCF is 2 and the LCM is 12.']
  ];

  G23Topic({
    id: 'g6-gcf-lcm', grade: '6', strand: 'The number system', standard: '6.NS.4', also: [], title: 'Greatest common factor and least common multiple', icon: '🧩', after: [],
    skills: [
      { id: 'common', title: 'Factors in common', blurb: 'Which numbers divide both 12 and 18?', make: function (k, L) {
        var t, a, b, c, n = L < 3 ? [3, 4] : L === 3 ? [4, 4] : [5, 6]; do { t = L === 1 ? pair(k, 4, 10, 1, 4, 30) : L === 2 ? pair(k, 4, 10, 2, 6, 48) : L === 3 ? pair(k, 6, 15, 2, 6, 75) : pair(k, 12, 28, 2, 5, 100); a = t[0]; b = t[1]; c = common(a, b); } while (c.length < n[0] || c.length > n[1]);
        var fa = factors(a), fb = factors(b), only = fa.filter(function (x) { return b % x; })[0] || fb.filter(function (x) { return a % x; })[0], w = c.slice(); w[w.length - 1] = only;
        var noOne = c.slice(1).concat([only]);
        return { text: 'Find all ' + c.length + ' common factors of ' + a + ' and ' + b + '.', fig: L === 1 ? listTable(k, a, b, fa, fb, 'Factors') : null, figAfter: listTable(k, a, b, fa, fb, 'Factors'),
          ans: c, tpl: c.map(function () { return '_'; }).join(', '), anyOrder: true, chk: factors(t[2]),
          wrong: [[w, 'lists a factor of one number only', only + ' divides only one of the numbers. A common factor divides both.'], [noOne, 'leaves out 1', '1 is a factor of every whole number, so it is always a common factor.']],
          steps: ['Factors of ' + a + ': ' + fa.join(', '), 'Factors of ' + b + ': ' + fb.join(', '), 'In both lists: ' + c.join(', ')] };
      } },
      { id: 'gcf', title: 'Greatest common factor', blurb: 'The GCF of 24 and 36', make: function (k, L) {
        var t = L === 1 ? pair(k, 2, 8, 1, 5, 30) : L === 2 ? pair(k, 3, 12, 2, 7, 50) : pair(k, 6, 24, 2, 9, 100), l = [t[0], t[1]], g = t[2];
        if (L === 4) { do { g = k.int(4, 15); l = k.some([2, 3, 4, 5, 6, 7], 3).map(function (x) { return x * g; }); } while (l.reduce(k.gcd) !== g || Math.max.apply(0, l) > 90); }
        var c = factors(l[0]).filter(function (x) { return l.every(function (y) { return y % x === 0; }); }), low = c.length > 2 ? c[c.length - 2] : 1, m = l.reduce(k.lcm);
        return { text: 'Find the greatest common factor (GCF) of ' + and(l) + '.', fig: L === 1 ? listTable(k, l[0], l[1], factors(l[0]), factors(l[1]), 'Factors') : null, ans: g, chk: c[c.length - 1],
          wrong: [[low, 'stops at a smaller common factor', low + ' is a common factor, but there is a greater one. Check the bigger factors too.'], [m, 'finds the LCM', 'That is the least common multiple. A factor cannot be bigger than the numbers.'], [Math.abs(l[0] - l[1]), 'subtracts the numbers', 'Do not subtract. Look for the greatest number that divides them all exactly.']],
          steps: l.map(function (x) { return 'Factors of ' + x + ': ' + factors(x).join(', '); }).concat(['In every list: ' + c.join(', '), 'The greatest of these is ' + g + '.']) };
      } },
      { id: 'primes', title: 'Prime factorisation', blurb: '60 = 2 × 2 × 3 × 5', make: function (k, L) {
        var ps, n, i;
        if (L === 1) {
          do { ps = [0, 0, 0].map(function () { return k.pick([2, 2, 3, 5, 7]); }); n = ps[0] * ps[1] * ps[2]; } while (n > 100); i = k.int(0, 2);
          return { text: 'Find the missing prime number in this factor tree for ' + n + '.', fig: tree(k, ps, i), ans: ps[i], chk: n / ps.reduce(function (a, p, j) { return j === i ? a : a * p; }, 1), key: n + ':' + ps.join() + ':' + i,
            wrong: [[n / ps[i], 'gives the other factor', 'Find what the other branch is multiplied by to make the number above.'], [n / ps[0] - ps[1], 'subtracts down the tree', 'The two numbers below multiply to make the number above. They do not add.']],
            steps: ['In a factor tree, the two numbers below multiply to make the number above.', n + ' = ' + ps[0] + ' × ' + n / ps[0], n / ps[0] + ' = ' + ps[1] + ' × ' + ps[2], 'So ' + n + ' = ' + ps.join(' × ') + '. The missing prime is ' + ps[i] + '.'] };
        }
        if (L === 4) {
          var p = k.pick([[2, 3], [2, 5], [3, 5], [2, 7], [3, 2]]), a, b; do { a = k.int(1, 5); b = k.int(1, 3); n = Math.pow(p[0], a) * Math.pow(p[1], b); } while (a + b < 4 || n > 700 || a === b); ps = primes(n);
          return { text: 'Find the exponents in the prime factorisation of ' + n + '.', math: n + ' = ' + p[0] + '^{a} × ' + p[1] + '^{b}', tpl: 'a = _, b = _', ans: [a, b], chk: [ps.filter(function (x) { return x === p[0]; }).length, ps.filter(function (x) { return x === p[1]; }).length],
            wrong: [[[b, a], 'swaps the exponents', 'Count how many times each prime is used. The first letter belongs to ' + p[0] + '.'], [[p[0] * a, p[1] * b], 'multiplies the prime by the count', 'The exponent only counts how many times the prime is used.']],
            steps: [n + ' = ' + ps.join(' × '), 'The prime ' + p[0] + ' is used ' + a + (a === 1 ? ' time' : ' times') + ', so a = ' + a + '.', 'The prime ' + p[1] + ' is used ' + b + (b === 1 ? ' time' : ' times') + ', so b = ' + b + '.'] };
        }
        var c = L === 2 ? 3 : 4; do { ps = []; for (i = 0; i < c; i++) ps.push(k.pick(L === 2 ? [2, 2, 3, 3, 5, 7, 11] : [2, 2, 2, 3, 3, 5, 7])); n = ps.reduce(function (x, y) { return x * y; }, 1); ps = primes(n); } while (n < (L === 2 ? 12 : 36) || n > (L === 2 ? 110 : 300));
        var w = [1, ps[0] * ps[1]].concat(ps.slice(2)), rest = n, st = []; ps.slice(0, -1).forEach(function (x) { st.push(rest + ' = ' + x + ' × ' + rest / x); rest /= x; });
        var w2 = ps.slice(); w2[0] = 1; w2[1] = ps[0] * ps[1];
        return { text: 'Write ' + n + ' as a product of ' + (c === 3 ? 'three' : 'four') + ' prime numbers.', tpl: ps.map(function () { return '_'; }).join(' × '), ans: ps, anyOrder: true, chk: ps.slice().reverse().sort(function (x, y) { return x - y; }).every(function (x) { return factors(x).length === 2; }) && ps.reduce(function (x, y) { return x * y; }, 1) === n,
          wrong: [[w, 'uses 1 or a number that is not prime', '1 is not prime, and ' + ps[0] * ps[1] + ' can be split again. Every factor must be prime.']], tip: 'Every box needs a prime, and the boxes must multiply to ' + n + '. Start by dividing by 2, 3 or 5.',
          steps: st.concat(['So ' + n + ' = ' + ps.join(' × ')]) };
      } },
      { id: 'lcm', title: 'Least common multiple', blurb: 'The LCM of 6 and 8', make: function (k, L) {
        var l = L === 1 ? lpair(k, 2, 8, false, 30) : L === 2 ? lpair(k, 4, 12, k.flip(0.7), 72) : lpair(k, 8, 25, true, 150);
        if (L === 4) do { l = [k.int(3, 12), k.int(4, 15), k.int(4, 20)].sort(function (x, y) { return x - y; }); } while (l[0] === l[1] || l[1] === l[2] || l.reduce(k.lcm) > 120 || l.reduce(k.lcm) === l[2] || k.lcm(l[1], l[2]) === l[1] * l[2]);
        var m = l.reduce(k.lcm), prod = l.reduce(function (a, b) { return a * b; }, 1), big = Math.max.apply(0, l), show = Math.max(6, m / Math.min(l[0], l[1])), ta = l[0], tb = l[1];
        return { text: 'Find the least common multiple (LCM) of ' + and(l) + '.', fig: L === 1 ? listTable(k, ta, tb, mults(ta, Math.min(3, m / ta - 1)).concat(['...']), mults(tb, Math.min(3, m / tb - 1)).concat(['...']), 'Multiples') : null, ans: m, chk: firstCommon(l),
          wrong: [[prod, 'multiplies the numbers', 'That is a common multiple, but there is a smaller one. List the multiples of the biggest number and test each one.'], [l.reduce(k.gcd), 'finds the GCF', 'That is a common factor. A common multiple is in the times table of every number.'], [2 * m, 'misses the first common multiple', 'That is a common multiple, but not the first one you reach.'], [l.length > 2 ? k.lcm(l[0], l[1]) : l[0] + l[1], l.length > 2 ? 'uses only two of the numbers' : 'adds the numbers', l.length > 2 ? 'Check that your answer is a multiple of every number.' : 'Do not add. Look for the first number in both times tables.']],
          steps: ['Count up in multiples of the biggest number, ' + big + ': ' + mults(big, m / big).join(', '), 'Stop at the first one that ' + and(l.filter(function (x) { return x !== big; }).map(String).concat(l.length === 2 ? [] : [])).replace(/^ and /, '') + ' also ' + (l.length > 2 ? 'divide' : 'divides') + ' exactly.', and(l.map(function (x) { return m + ' ÷ ' + x + ' = ' + m / x; })) + ', so the LCM is ' + m + '.'] };
      } },
      { id: 'from-primes', title: 'GCF and LCM from primes', blurb: 'Use the primes that are shared', make: function (k, L) {
        var a, b, s, g, m, gc = L === 1 ? true : L === 2 ? false : k.flip(), max = L < 3 ? 60 : L === 3 ? 120 : 200;
        do { a = k.int(12, max); b = k.int(12, max); s = split(a, b); g = k.gcd(a, b); m = k.lcm(a, b); } while (a === b || g < 4 || s.both.length < 2 || s.both.length > 4 || !s.A.length || !s.B.length || s.A.length > 3 || s.B.length > 3 || primes(a * b).some(function (p) { return p > 11; }) || m > (L < 3 ? 400 : 1300) || (L === 4 && primes(a).length < 4));
        function pw(n) { var o = [], P = primes(n); P.forEach(function (p, i) { if (P.indexOf(p) === i) { var c = P.filter(function (x) { return x === p; }).length; o.push(c > 1 ? k.sup(p, c) : p); } }); return o.join(' × '); }
        var form = function (n) { return n + ' = ' + (L === 4 ? pw(n) : primes(n).join(' × ')); }, one = s.both[0], prod = a * b;
        return { text: (L < 3 ? 'The circles show the prime factors of ' + a + ' and ' + b + '.' : 'Use the prime factorisations.') + ' Find the ' + (gc ? 'greatest common factor' : 'least common multiple') + ' of ' + a + ' and ' + b + '.', math: L > 2 ? form(a) + '<br>' + form(b) : null,
          fig: L < 3 ? venn(k, a, b, s.A, s.B, s.both) : null, figAfter: venn(k, a, b, s.A, s.B, s.both), ans: gc ? g : m, chk: gc ? common(a, b).pop() : firstCommon([a, b]),
          wrong: gc ? [[m, 'finds the LCM', 'The GCF uses only the primes the two numbers share.'], [one, 'uses only one shared prime', 'Multiply all the shared primes together, not just one of them.'], [s.both.reduce(function (x, y) { return x + y; }, 0), 'adds the shared primes', 'Multiply the shared primes. Do not add them.']]
            : [[prod, 'counts the shared primes twice', 'That is ' + a + ' × ' + b + '. Use each shared prime once.'], [g, 'finds the GCF', 'The LCM needs every prime in the circles, not only the shared ones.'], [m / g, 'leaves out the shared primes', 'Include the shared primes too, once each.']],
          steps: [a + ' = ' + primes(a).join(' × '), b + ' = ' + primes(b).join(' × '), 'Shared primes: ' + and(s.both.map(String)), gc ? 'GCF = ' + s.both.join(' × ') + ' = ' + g : 'LCM = every prime, with the shared ones used once: ' + s.A.concat(s.both, s.B).join(' × ') + ' = ' + m] };
      } },
      { id: 'distribute', title: 'Take out a common factor', blurb: '36 + 8 = 4(9 + 2)', make: function (k, L) {
        var t = L === 1 ? pair(k, 2, 9, 2, 9, 50) : L === 2 ? pair(k, 3, 10, 2, 9, 60) : L === 3 ? pair(k, 6, 15, 2, 9, 100) : pair(k, 8, 24, 2, 11, 100), a = t[0], b = t[1], g = t[2], p = a / g, q = b / g;
        if (L === 1) return { text: 'Fill in the brackets. The area model has the same total.', math: a + ' + ' + b + ' = ' + g + '(? + ?)', fig: k.fig.area({ cols: ['?', '?'], rows: [String(g)], cells: [[String(a), String(b)]], cw: [Math.max(p, q * 0.4), Math.max(q, p * 0.4)], label: 'A rectangle of height ' + g + ' split into areas ' + a + ' and ' + b }),
          tpl: g + '(_ + _)', ans: [p, q], chk: [a / k.gcd(a, b), b / k.gcd(a, b)],
          wrong: [[[p, b], 'divides only the first number', 'Both numbers must be divided by ' + g + '.'], [[a, b], 'does not divide by the common factor', 'Divide each number by the ' + g + ' outside the brackets.'], [[a - g, b - g], 'subtracts the common factor', g + ' multiplies the brackets, so divide by ' + g + '. Do not subtract it.']],
          steps: [a + ' = ' + g + ' × ' + p, b + ' = ' + g + ' × ' + q, a + ' + ' + b + ' = ' + g + '(' + p + ' + ' + q + ')'] };
        var sm = common(a, b).slice(0, -1).pop();
        return { text: 'Write the sum with the greatest common factor in front of the brackets.', math: a + ' + ' + b, tpl: '_(_ + _)', ans: [g, p, q], chk: [common(a, b).pop(), a / common(a, b).pop(), b / common(a, b).pop()],
          wrong: [[[sm, a / sm, b / sm], 'takes out a smaller common factor', 'That is equal, but the numbers in your brackets still share a factor. Take out the greatest one.'], [[g, p, b], 'divides only the first number', 'Divide both numbers by the common factor.'], [[g, a, b], 'does not divide by the common factor', 'Divide each number by the factor you put in front.']],
          steps: ['The GCF of ' + a + ' and ' + b + ' is ' + g + '.', a + ' = ' + g + ' × ' + p + ' and ' + b + ' = ' + g + ' × ' + q, a + ' + ' + b + ' = ' + g + '(' + p + ' + ' + q + ')'] };
      } },
      { id: 'which', title: 'GCF or LCM?', blurb: 'Decide what the story needs', make: function (k, L) {
        var gc = k.flip(), n = k.name(), t = gc ? (L === 1 ? pair(k, 3, 8, 2, 5, 40) : L === 2 ? pair(k, 4, 12, 2, 6, 60) : L === 3 ? pair(k, 6, 12, 2, 6, 60) : pair(k, 8, 24, 2, 7, 120)) : lpair(k, L < 3 ? 4 : L === 3 ? 6 : 9, L < 3 ? 12 : L === 3 ? 16 : 28, true, L === 1 ? 40 : L < 4 ? 80 : 180), a = t[0], b = t[1], s, tail;
        if (gc && k.flip(0.35)) { var cu = k.pick(CUT); s = 'Two ' + cu[0] + ' are ' + a + ' ' + cu[1] + ' and ' + b + ' ' + cu[1] + ' long. ' + n + ' cuts both into equal pieces, as long as possible, with none left over.'; }
        else { s = (gc ? k.pick(GSTORY) : k.pick(LSTORY))(n, a, b); s = s[0] + ' ' + s[1]; }
        tail = gc ? 'The amounts are split into equal groups, so look for a factor of both.' : 'The amounts are repeated until they match, so look for a multiple of both.';
        var g = k.gcd(a, b), m = k.lcm(a, b), st = [tail, gc ? 'It must be the greatest one that divides both ' + a + ' and ' + b + '.' : 'It must be the first one that is in both lists.', gc ? 'So find the GCF.' + (L > 2 ? ' The GCF of ' + a + ' and ' + b + ' is ' + g + '.' : '') : 'So find the LCM.' + (L > 2 ? ' The LCM of ' + a + ' and ' + b + ' is ' + m + '.' : '')];
        if (L < 3) return { text: s, math: 'What should you find?', keep: true, ans: gc ? 0 : 1, chk: (gc ? 'The GCF of ' : 'The LCM of ') + a + ' and ' + b, key: s,
          choices: [['The GCF of ' + a + ' and ' + b, 'chooses the GCF for a matching story', tail], ['The LCM of ' + a + ' and ' + b, 'chooses the LCM for a sharing story', tail]].concat(L === 1 ? [] : [['The sum of ' + a + ' and ' + b, 'adds the numbers', 'Adding does not help here. ' + tail]]), steps: st };
        return { text: s, math: 'What should you find, and what is it?', choices: gc ? ['The GCF, ' + g, ['The LCM, ' + m, 'chooses the LCM for a sharing story', tail], ['The GCF, ' + common(a, b).slice(-2)[0], 'stops at a smaller common factor', 'The GCF is right, but there is a greater common factor.'], ['The product, ' + a * b, 'multiplies the numbers', tail]] : ['The LCM, ' + m, ['The GCF, ' + g, 'chooses the GCF for a matching story', tail], ['The LCM, ' + 2 * m, 'misses the first common multiple', 'The LCM is right, but there is a smaller common multiple.'], ['The sum, ' + (a + b), 'adds the numbers', tail]],
          chk: gc ? 'The GCF, ' + common(a, b).pop() : 'The LCM, ' + firstCommon([a, b]), key: s, steps: st };
      } },
      { id: 'gcf-story', title: 'Sharing stories (GCF)', blurb: 'The greatest number of equal sets', make: function (k, L) {
        var t = L === 1 ? pair(k, 3, 8, 2, 4, 32) : L === 2 ? pair(k, 4, 12, 2, 6, 60) : pair(k, 8, 24, 2, 7, 120), a = t[0], b = t[1], g = t[2], n = k.name(), low = common(a, b).slice(-2)[0], m = k.lcm(a, b), s, fg = 'The GCF of ' + a + ' and ' + b + ' is ' + g + '.';
        if (L > 1 && L < 4 && k.flip(0.3)) { var c = k.pick(CUT); return { text: 'Two ' + c[0] + ' are ' + a + ' ' + c[1] + ' and ' + b + ' ' + c[1] + ' long. ' + n + ' cuts both into pieces of the same length with none left over. How long can the pieces be at most?', ans: g, unit: c[1], chk: common(a, b).pop(),
          wrong: [[low, 'stops at a smaller common factor', 'Pieces of ' + low + ' ' + c[1] + ' work, but longer ones do too.'], [m, 'finds the LCM', 'The pieces cannot be longer than the ' + c[0] + '. Look for a factor.'], [p2(a, b, g), 'counts the pieces', 'That is the number of pieces. The question asks how long each one is.']],
          steps: ['The length must divide both ' + a + ' and ' + b + '.', fg, 'So the pieces can be ' + g + ' ' + c[1] + ' long at most.'] }; }
        s = k.pick(GSTORY)(n, a, b);
        if (L === 4) return { text: s[0] + ' They make as many ' + s[2] + ' as possible. What goes in each ' + s[5] + '?', tpl: '_ ' + s[3] + ', _ ' + s[4], ans: [a / g, b / g], chk: [a / common(a, b).pop(), b / common(a, b).pop()],
          wrong: [[[g, g], 'gives the number of sets', 'That is how many ' + s[2] + ' there are. Divide each amount by it.'], [[b / g, a / g], 'swaps the two amounts', 'Check which number belongs to the ' + s[3] + '.'], [[a / low, b / low], 'uses a smaller common factor', 'More ' + s[2] + ' are possible. Use the greatest common factor.']],
          steps: [fg + ' That is the number of ' + s[2] + '.', a + ' ÷ ' + g + ' = ' + a / g + ' ' + s[3] + ' in each ' + s[5], b + ' ÷ ' + g + ' = ' + b / g + ' ' + s[4] + ' in each ' + s[5]] };
        return { text: s[0] + ' ' + s[1], ans: g, unit: s[2], chk: common(a, b).pop(),
          wrong: [[low, 'stops at a smaller common factor', low + ' ' + s[2] + ' would work, but more are possible.'], [m, 'finds the LCM', 'There are not enough ' + s[3] + ' for that many ' + s[2] + '. Look for a factor of both numbers.'], [p2(a, b, g), 'counts the items in one set', 'That is how many things are in each ' + s[5] + '. The question asks for the number of ' + s[2] + '.']],
          steps: ['The number of ' + s[2] + ' must divide both ' + a + ' and ' + b + '.', 'Common factors: ' + common(a, b).join(', '), 'The greatest is ' + g + ', so there are ' + g + ' ' + s[2] + ' at most.'] };
        function p2(x, y, z) { return (x + y) / z; }
      } },
      { id: 'lcm-story', title: 'Matching stories (LCM)', blurb: 'When do they next happen together?', make: function (k, L) {
        var t = L === 1 ? lpair(k, 2, 10, false, 30) : L === 2 ? lpair(k, 4, 15, true, 60) : lpair(k, 8, 30, true, 180), a = t[0], b = t[1], m = k.lcm(a, b), n = k.name(), g = k.gcd(a, b);
        if (L === 4) {
          var P = k.pick([['Bread rolls', 'burgers', 'packs of rolls', 'packs of burgers'], ['Envelopes', 'cards', 'packs of envelopes', 'packs of cards'], ['Pencils', 'erasers', 'boxes of pencils', 'boxes of erasers'], ['Torches', 'batteries', 'packs of torches', 'packs of batteries'], ['Cups', 'lids', 'packs of cups', 'packs of lids'], ['Frames', 'photos', 'boxes of frames', 'boxes of photos']]);
          return { text: P[0] + ' come in packs of ' + a + ' and ' + P[1] + ' in packs of ' + b + '. ' + n + ' wants the same number of each, and as few as possible. How many packs of each should they buy?', key: P[0] + a + ',' + b, tpl: '_ of ' + P[0].toLowerCase() + ', _ of ' + P[1], ans: [m / a, m / b], chk: [firstCommon([a, b]) / a, firstCommon([a, b]) / b],
            wrong: [[[b, a], 'buys one number as the packs of the other', 'That works, but fewer packs will do. Use the least common multiple.'], [[m / b, m / a], 'swaps the packs', 'Divide the total by the pack size of that item.'], [[m, m], 'gives the number of items', 'That is how many items there are. Divide by the pack size to count the packs.']],
            steps: ['The LCM of ' + a + ' and ' + b + ' is ' + m + ', so they need ' + m + ' of each.', m + ' ÷ ' + a + ' = ' + m / a + ' packs of ' + P[0].toLowerCase(), m + ' ÷ ' + b + ' = ' + m / b + ' packs of ' + P[1]] };
        }
        var s = k.pick(LSTORY)(n, a, b);
        return { text: s[0] + ' ' + s[1], ans: m, unit: s[2], chk: firstCommon([a, b]), 
          wrong: [[a * b, 'multiplies the numbers', 'They do match then, but there is an earlier match. Look for the least common multiple.'], [g, 'finds the GCF', 'The answer must be a multiple of both ' + a + ' and ' + b + '.'], [a + b, 'adds the numbers', 'Adding does not make them match. List the multiples of each number.'], [b - a > 0 ? b - a : a - b, 'subtracts the numbers', 'The gap between the numbers does not tell you when they match. List the multiples of each number.']],
          steps: ['Multiples of ' + a + ': ' + mults(a, m / a).slice(-6).map(function (x, i, l) { return (i === 0 && m / a > 6 ? '..., ' : '') + x; }).join(', '), 'Multiples of ' + b + ': ' + mults(b, m / b).slice(-6).map(function (x, i) { return (i === 0 && m / b > 6 ? '..., ' : '') + x; }).join(', '), 'The first number in both lists is ' + m + '.'] };
      } },
      { id: 'think', title: 'Check the thinking', blurb: 'Find the mistake, or is it always true?', make: function (k, L) {
        if (L > 2 && (L === 4 || k.flip(0.5))) {
          var s = k.pick(ASN), W = ['Always true', 'Sometimes true', 'Never true'];
          return { text: 'Think about pairs of whole numbers greater than 1. Is this always, sometimes or never true?', math: s[0], keep: true, ans: s[1], chk: W[s[1]], key: s[0],
            choices: W.map(function (w, i) { return [w, i === 1 ? 'does not see a general rule' : 'decides from one example', s[2] + ' ' + s[3]]; }), steps: ['Test a pair of numbers first. ' + s[3], s[2], 'So it is ' + W[s[1]].toLowerCase() + '.'] };
        }
        var t, a, b, g, m, low; do { t = L === 1 ? pair(k, 4, 8, 2, 5, 40) : pair(k, 6, 15, 2, 6, 80); a = t[0]; b = t[1]; g = t[2]; m = k.lcm(a, b); low = common(a, b).slice(-2)[0]; } while (low === 1);
        var gc = k.flip(), n = k.name(), mode = k.int(0, 2), said = gc ? [m, low, g][mode] : [g, a * b, m][mode];
        var opt = ['They found the ' + (gc ? 'LCM' : 'GCF') + ' instead', gc ? 'It is a common factor, but not the greatest' : 'It is a common multiple, but not the least', 'Nothing. The answer is right'];
        var chk = gc ? (said === common(a, b).pop() ? opt[2] : a % said === 0 && b % said === 0 ? opt[1] : opt[0]) : (said === firstCommon([a, b]) ? opt[2] : said % a === 0 && said % b === 0 ? opt[1] : opt[0]), R = gc ? 'The GCF of ' + a + ' and ' + b + ' is ' + g + '.' : 'The LCM of ' + a + ' and ' + b + ' is ' + m + '.';
        return { text: n + ' says the ' + (gc ? 'GCF' : 'LCM') + ' of ' + a + ' and ' + b + ' is ' + said + '. Check their answer. What do you find?', key: [gc, a, b, said].join(), keep: true, ans: mode, chk: chk,
          choices: opt.map(function (o, i) { return [o, i === 2 ? 'accepts a wrong answer' : mode === 2 ? 'doubts a right answer' : 'names the wrong mistake', 'Work it out yourself first. Then test whether ' + said + ' divides both numbers, or both numbers divide ' + said + '.']; }),
          steps: ['Work it out: ' + R, gc ? (mode === 0 ? said + ' is a multiple of both numbers, not a factor.' : said + ' divides both ' + a + ' and ' + b + '.') : (mode === 0 ? said + ' is a factor of both numbers, not a multiple.' : said + ' is a multiple of both ' + a + ' and ' + b + '.'), mode === 0 ? 'So they found the ' + (gc ? 'LCM' : 'GCF') + '.' : mode === 1 ? 'But ' + (gc ? g + ' is greater and also divides both.' : m + ' is smaller and is also a multiple of both.') : 'It matches ' + n + '’s answer, so it is right.'] };
      } }
    ]
  });
})();
