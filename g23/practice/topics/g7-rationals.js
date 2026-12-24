/* Grade 7 topic: rational numbers as decimals (7.NS.2d). Written to curriculum/k10/TOPIC-BRIEF.md. */
(function () {
  // a recurring decimal with a drawn bar: a small picture (for choices) and HTML (for the maths line); in sentences it is said in words
  function rd(k, a, rep) { var F = k.fig, z = 26, cw = 14.4, W = 210, all = a + rep, w = 0, x0, bw = 0; all.split('').forEach(function (c, i) { var u = c === '.' ? 7.2 : c === '−' ? 15 : cw; w += u; if (i >= a.length) bw += u; }); x0 = (W - w) / 2; var x = x0, b = ''; all.split('').forEach(function (c) { var u = c === '.' ? 7.2 : c === '−' ? 15 : cw; b += F.text(x + u / 2, 27, c, { size: z, halo: false }); x += u; }); return F.svg(W, 46, b + (rep ? F.line(x - bw + 1, 11, x - 1, 11, F.C.ink, 2.4) : ''), said(a, rep), { max: 210 }); }
  function said(a, rep) { return a + rep + (rep ? ' with ' + rep + ' repeating' : ' exactly'); }
  function bar(s) { return s ? '<span style="text-decoration:overline;text-decoration-thickness:.07em">' + s + '</span>' : ''; }
  // long division of n by d: whole part, digits before the repeat, repeating digits
  function longDiv(n, d) { var w = Math.floor(n / d), r = n % d, seen = {}, s = ''; while (r && seen[r] == null) { seen[r] = s.length; r *= 10; s += Math.floor(r / d); r %= d; } return r ? { w: w, pre: s.slice(0, seen[r]), rep: s.slice(seen[r]) } : { w: w, pre: s, rep: '' }; }
  function show(o, neg) { var a = (neg ? '−' : '') + o.w + (o.pre || o.rep ? '.' + o.pre : ''); return o.rep ? said(a, o.rep) : a; }
  function low(k, d) { var n; do { n = k.int(1, d - 1); } while (k.gcd(n, d) > 1); return n; }
  function terminates(d) { while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1; }
  function uniq(k, right, list) { var seen = [right], out = []; list.forEach(function (c) { if (seen.indexOf(c[0]) < 0) { seen.push(c[0]); out.push(c); } }); return [right].concat(out.slice(0, 3)); }

  G23Topic({
    id: 'g7-rationals', grade: '7', strand: 'The number system', standard: '7.NS.2d', also: [], title: 'Rational numbers as decimals', icon: '🔢', after: ['g7-integers'],
    skills: [
      { id: 'terminating', title: 'Fraction to decimal', blurb: 'Divide the top by the bottom', make: function (k, L) {
        var d = k.pick(L < 2 ? [2, 4, 5, 10, 20] : L < 3 ? [8, 20, 25, 40] : L < 4 ? [8, 16, 25, 40] : [16, 32, 80, 125]), n = low(k, d), neg = L > 2 && k.flip(0.7); if (L === 4 && k.flip()) n += d;
        var v = k.round(n / d, 6), s = neg ? -1 : 1, f = (neg ? '−' : '') + k.f(n, d), p = 1; while (Math.pow(10, p) % d) p++; p = Math.pow(10, p);
        return { text: 'Write this fraction as a decimal.', math: f, fig: L === 1 ? k.fig.frac({ n: d, k: n, label: 'A bar cut into ' + d + ' equal parts with ' + n + ' shaded' }) : null, ans: s * v, chk: s * n * (p / d) / p,
          wrong: [[s * (n + d / Math.pow(10, String(d).length)), 'writes the two numbers as digits', 'The fraction bar means divide. Work out ' + n + ' ÷ ' + d + '.'], [s * k.round(d / n, 4), 'divides the wrong way round', 'Divide the top by the bottom: ' + n + ' ÷ ' + d + '.'], [neg ? v : s * v, 'loses the negative sign', 'A negative fraction is a negative decimal. Check the sign.'], [s * v / 10, 'puts the point in the wrong place', 'Estimate first, then check where the decimal point goes.']],
          steps: ['The fraction bar means divide: ' + n + ' ÷ ' + d + '.', 'An equal fraction is ' + k.f(n * p / d, p) + ', because ' + d + ' × ' + k.n(p / d) + ' = ' + k.n(p) + '.', f + ' = ' + k.n(s * v)] };
      } },
      { id: 'mixed', title: 'Mixed numbers and decimals', blurb: 'The whole part stays, the fraction part is divided', make: function (k, L) {
        var d = k.pick(L < 2 ? [2, 4, 5, 10] : L < 3 ? [4, 8, 20, 25] : [8, 16, 20, 25, 40]), n = low(k, d), w = k.int(1, L < 2 ? 9 : 14), neg = L > 2 || L === 2 && k.flip(), s = neg ? -1 : 1, v = k.round(w + n / d, 6), m = (neg ? '−' : '') + k.f(n, d, w);
        if (L === 4) return { text: 'Write this decimal as a mixed number in lowest terms.', math: k.n(s * v), ans: s * v, form: 'mixed', chk: s * (w * d + n) / d,
          wrong: [[s * n / d, 'leaves out the whole part', 'Keep the whole number in front of the fraction.'], [-s * v, 'loses the negative sign', 'The decimal is negative, so the mixed number is negative too.'], [s * (w - n / d), 'moves the wrong way from the whole number', 'The number is ' + w + ' and a bit more, taken as a negative.']],
          steps: ['The whole part of ' + k.n(v) + ' is ' + w + ' and the decimal part is ' + k.n(n / d) + '.', k.n(n / d) + ' = ' + k.fr(n, d) + ' in lowest terms.', 'So ' + k.n(s * v) + ' = ' + m + '.'] };
        return { text: 'Write this mixed number as a decimal.', math: m, ans: s * v, chk: s * k.round((w * d + n) / d, 6),
          wrong: [[neg ? v : s * v, 'loses the negative sign', 'The sign belongs to the whole mixed number.'], [s * k.round(w - n / d, 6), 'moves the wrong way from the whole number', 'The fraction part takes you further from 0, not closer to it.'], [s * k.round(n / d, 6), 'leaves out the whole part', 'Keep the ' + w + ' in front of the decimal point.'], [s * k.round(w + n / 10, 6), 'uses the top as tenths', 'Divide the top by the bottom to get the decimal part.']],
          steps: ['The whole part is ' + w + '.', 'The fraction part is ' + n + ' ÷ ' + d + ' = ' + k.n(n / d) + '.', 'Put them together' + (neg ? ' and keep the negative sign' : '') + ': ' + k.n(s * v) + '.'] };
      } },
      { id: 'notation', title: 'Recurring decimal notation', blurb: 'A bar goes over the digits that repeat', make: function (k, L) {
        function two() { var a = k.int(0, 9), b = k.not(0, 9, a); return '' + a + b; }
        var pre = '', rep, w = k.int(0, L < 2 ? 3 : 9);
        if (L < 3) {
          rep = k.flip(0.3) ? '' + k.int(1, 9) : two(); if (L === 2) { do { pre = '' + k.int(0, 9); } while (pre === rep.slice(-1)); }
          var long = w + '.' + pre + (rep + rep + rep + rep).slice(0, rep.length > 1 ? 6 : 4) + '…', right = rd(k, w + '.' + pre, rep);
          return { text: 'Which is the short way to write this recurring decimal?', math: long, choices: uniq(k, right, [
            pre ? [rd(k, w + '.', pre + rep), 'puts the bar over every digit', 'The bar goes only over the digits that repeat. The ' + pre + ' appears once.'] : [rep.length < 2 ? rd(k, w + '.', rep + '0') : rd(k, w + '.' + rep, rep[1]), 'puts the bar on the wrong digits', 'Find the block that repeats and put the bar over just that block.'],
            [rd(k, w + '.' + pre + rep, ''), 'leaves out the bar', 'Without a bar the decimal stops. The digits here go on forever.'],
            rep.length > 1 ? [rd(k, w + '.' + pre + rep[0], rep[1]), 'puts the bar over one digit only', 'Two digits repeat as a block, so the bar covers both.'] : [rd(k, w + '.' + pre + rep + rep, ''), 'leaves out the bar', 'Without a bar the decimal stops. The digits here go on forever.'],
            [rd(k, w + '.' + pre, rep.split('').reverse().join('') + (rep.length < 2 ? '0' : '')), 'copies the wrong block', 'Read the digits in order from the decimal point.']]), chk: (pre + (rep.length < 2 ? rep + rep + rep + rep : rep + rep + rep)) === long.slice(String(w).length + 1, -1),
          steps: ['Look for the block of digits that repeats: ' + rep + '.', pre ? 'The digit ' + pre + ' comes before the repeat, so it has no bar.' : 'The repeat starts straight after the decimal point.', 'Write the digits up to the end of the first block, ' + w + '.' + pre + rep + ', and put the bar over the ' + rep + '.'] };
        }
        rep = two() + k.int(0, 9); if (L === 3 && k.flip()) rep = rep.slice(0, 2); if (rep[2] === rep[1] && rep[1] === rep[0]) rep = '274'; if (L === 4) do { pre = k.flip() ? '' + k.int(0, 9) : two(); } while (pre.slice(-1) === rep.slice(-1));
        var n = L < 4 ? k.int(8, 25) : k.int(20, 60), p = pre.length, l = rep.length, i = (n - p - 1) % l, full = pre; while (full.length < n) full += rep;
        var h = '0.' + pre + bar(rep), wr = [[+rep[(i + 1) % l], 'counts one place too far', 'Count the first digit after the point as place 1.'], [+rep[(i + l - 1) % l], 'stops one place short', 'Check what the remainder tells you about the place in the block.']];
        if (p) wr.unshift([+rep[(n - 1) % l], 'ignores the digits before the repeat', 'Take away the digits before the repeating block first.']);
        return { text: 'What is digit number ' + n + ' after the decimal point?', math: h, say: 'The digits ' + rep.split('').join(' ') + ' repeat. What is digit number ' + n + ' after the decimal point?', ans: +rep[i], chk: +full[n - 1], wrong: wr,
          steps: [(p ? 'The block starts after ' + p + (p > 1 ? ' digits' : ' digit') + ', so digit ' + n + ' is number ' + (n - p) + ' in the repeating part.' : 'The block ' + rep + ' starts straight after the decimal point.'), 'The block ' + rep + ' has ' + l + ' digits: ' + (n - p) + ' ÷ ' + l + ' = ' + Math.floor((n - p) / l) + ' remainder ' + ((n - p) % l) + '.', (n - p) % l ? 'Remainder ' + ((n - p) % l) + ' means digit ' + ((n - p) % l) + ' of the block: ' + rep[i] + '.' : 'Remainder 0 means the last digit of the block: ' + rep[i] + '.'] };
      } },
      { id: 'recurring', title: 'Fractions that recur', blurb: 'Divide until the remainders repeat', make: function (k, L) {
        var d = k.pick(L < 2 ? [3, 9, 9, 11, 6] : L < 3 ? [11, 6, 12, 15] : L < 4 ? [12, 15, 18, 22, 30] : [7, 22, 27, 36, 37, 44, 45]), n = low(k, d), add = L > 2 ? k.int(0, 3) : 0, neg = L > 2 && k.flip(), o = longDiv(n + add * d, d), right;
        var s = neg ? '−' : ''; right = rd(k, s + o.w + '.' + o.pre, o.rep); var head = s + o.w + '.', dg = o.pre + o.rep, f = s + k.f(n + add * d, d), rem = [], r = (n + add * d) % d, i; for (i = 0; i < Math.min(3, dg.length); i++) { rem.push(r * 10 + ' ÷ ' + d + ' gives ' + Math.floor(r * 10 / d)); r = r * 10 % d; }
        return { text: 'Which decimal is equal to this fraction?', math: f, choices: uniq(k, right, [
          [rd(k, head + dg, ''), 'stops a recurring decimal', 'The remainders never reach 0, so the digits go on forever and need a bar.'],
          o.pre ? [rd(k, head, dg), 'puts the bar over every digit', 'Only the digits that repeat have the bar over them.'] : [rd(k, head + '0', o.rep), 'puts an extra 0 after the point', 'Check the first step of the division. The first digit is not 0.'],
          o.rep.length > 1 ? [rd(k, head + dg.slice(0, -1), dg.slice(-1)), 'puts the bar over one digit only', 'The whole block repeats, so the bar covers the whole block.'] : [rd(k, head + o.pre + o.rep + o.rep, ''), 'stops a recurring decimal', 'The remainders never reach 0, so the digits go on forever and need a bar.'],
          [rd(k, s + n + '.', String(d)), 'writes the two numbers as digits', 'The fraction bar means divide the top by the bottom.']]), chk: Math.abs(+(o.w + '.' + o.pre + o.rep + o.rep + o.rep + o.rep + o.rep + o.rep + o.rep) - (n + add * d) / d) < 1e-6,
          steps: ['Divide the top by the bottom: ' + (n + add * d) + ' ÷ ' + d + '.', 'Decimal digits: ' + rem.join(', ') + (dg.length > 3 ? ', and so on.' : '.'), 'The remainders start to repeat, so the digits ' + (o.rep.length > 1 ? 'repeat in the block ' : 'repeat: ') + o.rep + '.', f + ' = ' + s + o.w + '.' + dg + ' with a bar over the ' + o.rep] };
      } },
      { id: 'which-kind', title: 'Terminating or recurring?', blurb: 'Look at the factors of the denominator', make: function (k, L) {
        function fac(d) { var o = [], p = 2; while (d > 1) { while (d % p === 0) { o.push(p); d /= p; } p++; } return o; }
        var T = L < 3 ? [4, 5, 8, 10, 20, 25] : [16, 32, 40, 50, 64, 80, 125], N = L < 3 ? [3, 6, 7, 9, 11, 12, 15] : [14, 18, 24, 30, 35, 45, 60, 75], ok = k.flip(), d = k.pick(ok ? T : N), n = low(k, d), g = 1, F;
        if (L === 4) {
          ok = k.flip(); var td = k.pick(T), nd = k.some(N, 3), tn = low(k, td), one = k.f(tn, td), others = nd.map(function (x) { return k.f(low(k, x), x); });
          if (!ok) { nd = [k.pick(N)]; one = k.f(low(k, nd[0]), nd[0]); others = k.some(T, 3).map(function (x) { return k.f(low(k, x), x); }); td = nd[0]; }
          return { text: 'All these fractions are in lowest terms. Which one is a ' + (ok ? 'terminating' : 'recurring') + ' decimal?', choices: [one].concat(others.map(function (h) { return [h, 'does not check the factors of the denominator', ok ? 'Its denominator has a prime factor other than 2 and 5, so it recurs.' : 'Its denominator has only the prime factors 2 and 5, so it terminates.']; })), chk: terminates(td) === ok,
            steps: ['A fraction in lowest terms terminates only when the denominator has no prime factors except 2 and 5.', td + ' = ' + fac(td).join(' × ') + '. ' + (ok ? 'Only 2s and 5s, so ' : 'There is a factor other than 2 and 5, so ') + one + (ok ? ' terminates.' : ' recurs.')] };
        }
        if (L > 1 && k.flip(0.6)) { g = k.pick([3, 6, 7, 9]); if (L === 2) g = 3; }
        F = k.f(n * g, d * g); ok = terminates(d);
        return { text: 'Is this fraction a terminating or a recurring decimal?', math: F, keep: true, ans: ok ? 0 : 1, chk: ok ? 'Terminating' : 'Recurring',
          choices: [['Terminating', 'misses a prime factor in the denominator', 'In lowest terms the denominator has a prime factor other than 2 and 5, so the division never ends.'], ['Recurring', g > 1 ? 'does not simplify first' : 'does not check the factors of the denominator', 'In lowest terms the denominator has only the prime factors 2 and 5, so the division ends.']],
          steps: [g > 1 ? 'Simplify first: ' + F + ' = ' + k.f(n, d) + '.' : F + ' is already in lowest terms.', 'Factors of the denominator: ' + d + ' = ' + fac(d).join(' × ') + '.', ok ? 'Only 2s and 5s, so the decimal terminates.' : 'There is a prime factor other than 2 and 5, so the decimal recurs.'] };
      } },
      { id: 'compare', title: 'Compare rational numbers', blurb: 'Is it <, = or >?', make: function (k, L) {
        var d = k.pick(L < 2 ? [2, 4, 5, 10, 20] : L < 3 ? [4, 5, 8, 20, 25] : [3, 6, 8, 9, 11]), n = low(k, d), neg = L > 1, s = neg ? -1 : 1, w = L < 2 ? 0 : k.int(0, 3), a = s * (w + n / d), A = (neg ? '−' : '') + (w ? k.f(n, d, w) : k.f(n, d)), b, B, bn, bd = 1000;
        if (L < 4) { var base = Math.floor(Math.abs(a) * (L < 3 ? 100 : 100) + 1e-9); bn = s * (base + (k.flip(0.35) ? 0 : k.pick(L < 3 ? [-5, 4, 7, -3] : [-1, 1]))) * 10; if (k.gcd(100, d) === d || 1000 % d) { } if (L === 3 && d === 8 && k.flip()) bn = Math.round(a * 1000); b = bn / bd; B = k.n(b); }
        else { bd = k.not(4, 12, d); if (k.flip(0.25)) { bd = d * k.int(2, 3); bn = (w * d + n) * bd / d; } else bn = Math.max(1, Math.round((w + n / d) * bd) + k.int(-1, 1)); bn = -bn; b = bn / bd; B = '−' + k.f(-bn, bd); }
        var c = Math.round((a - b) * 1e7), i = c < 0 ? 0 : c === 0 ? 1 : 2, x = s * (w * d + n) * bd - bn * d, tip = neg ? 'Both numbers are negative. The one further from 0 is the smaller one.' : 'Write both numbers as decimals and compare place by place.', slip = neg ? 'orders negatives by their size' : 'compares without a common form';
        return { text: 'Which sign goes in the box?', math: A + ' □ ' + B, keep: true, ans: i, chk: x < 0 ? '<' : x > 0 ? '>' : '=', choices: [['<', slip, tip], ['=', 'treats close numbers as equal', 'They are close but not equal. Write both as decimals with enough places.'], ['>', slip, tip]],
          steps: ['As decimals: ' + A + (Math.abs(a * 1000 - Math.round(a * 1000)) < 1e-7 ? ' = ' : ' ≈ ') + k.n(k.round(a, 4)) + (L < 4 ? '.' : ' and ' + B + (Math.abs(b * 1000 - Math.round(b * 1000)) < 1e-7 ? ' = ' : ' ≈ ') + k.n(k.round(b, 4)) + '.'), i === 1 ? 'The two values are exactly the same.' : 'On a number line, ' + (i ? B : A) + ' is further to the left, so it is smaller.', A + ' ' + ['<', '=', '>'][i] + ' ' + B] };
      } },
      { id: 'order', title: 'Order rational numbers', blurb: 'Smallest to largest, fractions and decimals mixed', make: function (k, L) {
        var m = L < 4 ? 3 : 4, it, g = 0, ok, D = L < 2 ? [2, 4, 5, 10] : L < 3 ? [4, 5, 8, 10] : [3, 6, 8, 9, 5];
        do {
          it = []; for (var j = 0; j < m; j++) { var s = L < 2 ? 1 : L < 3 ? (j ? k.pick([1, -1]) : -1) : j < 2 ? -1 : k.pick([1, -1, -1]), d = k.pick(D), n = low(k, d), w = L < 3 ? 0 : k.int(0, 1); it.push(j % 2 === 0 ? { v: s * (w + n / d), h: (s < 0 ? '−' : '') + (w ? k.f(n, d, w) : k.f(n, d)) } : (function (c) { return { v: s * c, h: k.n(s * c) }; })(k.int(5, L < 3 ? 95 : 180) / 100)); }
          ok = it.every(function (a, i) { return it.every(function (b, j) { return i === j || Math.abs(Math.abs(a.v) - Math.abs(b.v)) > (L < 3 ? 0.04 : 0.015); }); }) && (L < 2 || it.filter(function (a) { return a.v < 0; }).length > (L < 3 ? 0 : 1));
        } while (!ok && g++ < 400);
        function j2(l) { return l.map(function (a) { return a.h; }).join(', '); }
        var up = it.slice().sort(function (a, b) { return a.v - b.v; }), abs = it.slice().sort(function (a, b) { return Math.abs(a.v) - Math.abs(b.v); }), sw = up.slice(), q = k.int(0, m - 2), t = sw[q]; sw[q] = sw[q + 1]; sw[q + 1] = t; var sw2 = up.slice(); t = sw2[0]; sw2[0] = sw2[m - 1]; sw2[m - 1] = t;
        return { text: 'Which list goes from smallest to largest?', key: j2(up), choices: uniq(k, j2(up), [[j2(abs), 'orders negatives by their size', 'With negative numbers, further from 0 means smaller.'], [j2(up.slice().reverse()), 'orders from largest to smallest', 'Start with the smallest number, furthest to the left on a number line.'], [j2(sw), 'mixes up two close numbers', 'Write every number as a decimal and compare again.'], [j2(sw2), 'mixes up the ends of the list', 'Find the smallest number first, then the largest.']]), chk: up.every(function (a, i) { return !i || up[i - 1].v < a.v; }),
          steps: ['Write each number as a decimal: ' + it.map(function (a) { return k.n(k.round(a.v, 3)); }).join(', ') + '.', 'Place them on a number line. Further left is smaller' + (L > 1 ? ', so the negative number furthest from 0 comes first.' : '.'), 'In order: ' + up.map(function (a) { return k.n(k.round(a.v, 3)); }).join(', ') + '.'] };
      } },
      { id: 'line', title: 'On the number line', blurb: 'Read a point, or find the halfway number', make: function (k, L) {
        if (L === 4) {
          var d1 = k.pick([2, 4, 5, 8]), a4 = -(k.int(1, 3) * d1 + low(k, d1)) / d1, c = k.int(-15, 25), b4, mid; while (c / 10 <= a4 + 0.4 || !c || Math.abs(a4 + c / 10) < 0.01) c++; b4 = c / 10; mid = k.round((a4 + b4) / 2, 6); var A = k.mix(Math.round(a4 * d1), d1);
          return { text: 'What number is exactly halfway between ' + A + ' and ' + k.n(b4) + '? Give a decimal.', ans: mid, chk: k.round(a4 + (b4 - a4) / 2, 6),
            wrong: [[k.round((b4 - a4) / 2, 6), 'gives half the gap, not the number', 'That is half the distance. Start from one of the numbers and move that far.'], [k.round((Math.abs(a4) + Math.abs(b4)) / 2, 6), 'ignores the negative signs', 'Keep the signs when you add the two numbers.'], [k.round(a4 + b4, 6), 'forgets to halve', 'Add the numbers, then divide by 2.']],
            steps: ['As a decimal, ' + A + ' = ' + k.n(a4) + '.', 'Add the two numbers: ' + k.n(a4) + ' + ' + k.br(b4) + ' = ' + k.n(k.round(a4 + b4, 6)) + '.', 'Divide by 2 to get the halfway number: ' + k.n(mid) + '.'] };
        }
        var d = k.pick(L < 3 ? [3, 4, 5, 6, 8, 10] : [3, 4, 5, 6, 8]), lo = L < 2 ? k.int(0, 2) : L < 3 ? -1 : k.int(-5, -2), len = L < 2 ? 1 : 2, t; do { t = k.int(1, len * d - 1); } while (t % d === 0); var v = lo + t / d, lab = []; for (var i = 0; i <= len; i++) lab.push([lo + i, k.n(lo + i)]);
        var num = lo * d + t, side = Math.ceil(v) , h = k.mix(num, d);
        return { text: 'What number is at point P? Give a fraction or a decimal.', fig: k.fig.numline({ min: lo, max: lo + len, step: 1 / d, labels: lab, points: [{ x: v, label: 'P' }], label: 'Number line from ' + lo + ' to ' + (lo + len) + ' with ' + d + ' equal parts between whole numbers, and a point P' }), ans: v, form: 'frac', chk: num / d,
          wrong: [[-v, v < 0 ? 'loses the negative sign' : 'adds a negative sign', 'Check which side of 0 the point is on.'], [lo + t / 10, 'reads every tick as a tenth', 'Count the equal parts between two whole numbers. There are ' + d + '.'], [Math.floor(v) + (Math.ceil(v) - v), 'counts from the wrong end', 'Count the parts from the whole number on the left, going right.'], [v < 0 ? side - 1 - (side - v) : v + 1, 'uses the wrong whole number', 'Check which two whole numbers the point is between.']],
          steps: ['There are ' + d + ' equal parts between whole numbers, so each part is ' + k.f(1, d) + '.', v < 0 ? 'From ' + k.n(side) + ', P is ' + Math.round((side - v) * d) + (Math.round((side - v) * d) > 1 ? ' parts' : ' part') + ' to the left.' : 'From ' + Math.floor(v) + ', P is ' + Math.round((v - Math.floor(v)) * d) + (Math.round((v - Math.floor(v)) * d) > 1 ? ' parts' : ' part') + ' to the right.', 'P is at ' + h + '.'] };
      } },
      { id: 'mistake', title: 'Find the mistake', blurb: 'What went wrong in the conversion?', make: function (k, L) {
        var W = { digits: ['They wrote the two numbers as digits.', 'The digits of the fraction are not the digits of the decimal here. Compare the claim with the numbers in the fraction.'], flip: ['They divided the bottom by the top.', 'Try the division both ways and see which one gives the claim.'], round: ['They rounded, so it is not exactly equal.', 'Work out the exact decimal and compare it with the claim.'], toward: ['They moved towards 0 for the fraction part.', 'Work out how far each number is from 0.'], none: ['Nothing. It is correct.', 'Do the division yourself. The claim is not exactly equal.'] };
        var kind = k.pick(L < 2 ? ['digits', 'flip', 'round'] : L < 3 ? ['digits', 'flip', 'round', 'toward', 'none'] : ['round', 'toward', 'none', 'flip']), n, d, w = 0, claim, neg = L > 2 && k.flip(), v, F, who = k.name(), t;
        if (kind === 'digits') { d = k.pick(L < 2 ? [4, 5, 8] : [8, 25, 40, 20]); n = low(k, d); claim = n + '.' + d; }
        else if (kind === 'flip') { t = k.pick(L < 2 ? [[2, 5], [4, 5], [5, 8], [2, 3], [4, 7], [5, 6], [5, 9], [2, 9]] : [[8, 25], [16, 25], [5, 16], [8, 11], [4, 15], [20, 33], [25, 32], [16, 21]]); n = t[0]; d = t[1]; claim = String(k.round(d / n, 6)); }
        else if (kind === 'round') { d = k.pick(L < 3 ? [3, 6, 9, 11] : [7, 12, 15, 18, 22]); n = low(k, d); claim = k.round(n / d, L < 3 ? 2 : 3).toFixed(L < 3 ? 2 : 3); }
        else if (kind === 'toward') { d = k.pick(L < 3 ? [4, 5, 10, 8] : [8, 16, 25, 40]); n = low(k, d); w = k.int(1, 9); if (2 * n === d) n = 1; neg = true; claim = String(k.round(w - n / d, 6)); }
        else { d = k.pick([8, 16, 20, 25, 40]); n = low(k, d); w = k.int(0, 6); claim = String(k.round(w + n / d, 6)); }
        if (kind === 'digits' || kind === 'flip') neg = neg && kind === 'flip';
        F = (neg ? '−' : '') + (w ? k.f(n, d, w) : k.f(n, d)); v = (neg ? -1 : 1) * (w + n / d); claim = (neg ? '−' : '') + claim;
        var o = longDiv(w * d + n, d), true1 = show(o, neg), others = k.shuffle(['digits', 'flip', 'round', 'toward', 'none'].filter(function (x) { return x !== kind; })).slice(0, 3);
        return { text: who + ' writes this. What is wrong with it, if anything?', math: F + ' = ' + claim, key: F + claim, choices: [W[kind][0]].concat(others.map(function (x) { return [W[x][0], 'does not see the error in a conversion', W[x][1]]; })), chk: kind === 'none' ? Math.abs(parseFloat(claim.replace('−', '-')) - v) < 1e-9 : Math.abs(parseFloat(claim.replace('−', '-')) - v) > 1e-9,
          steps: ['Do the conversion: ' + F + ' means ' + (w ? w + ' and ' : '') + n + ' ÷ ' + d + (neg ? ', made negative' : '') + '.', 'The exact decimal is ' + true1 + '.', kind === 'none' ? 'This matches the claim, so nothing is wrong.' : 'The claim was ' + claim + '. ' + W[kind][0]] };
      } }
    ]
  });
})();
