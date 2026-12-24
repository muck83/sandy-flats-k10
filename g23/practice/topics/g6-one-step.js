/* Grade 6 topic: one-step equations (6.EE.5, 6.EE.6, 6.EE.7). Written to curriculum/k10/TOPIC-BRIEF.md. */
(function () {
  var LET = ['x', 'n', 'y', 'm', 'p', 'k', 't', 'w'];
  function uniq(l) { var s = {}; return l.filter(function (c) { var t = String(Array.isArray(c) ? c[0] : c); if (s[t]) return false; return (s[t] = true); }); }
  function r6(x) { return Math.round((x + (x < 0 ? -1e-10 : 1e-10)) * 1e6) / 1e6; }
  function pos(l) { return l.filter(function (w) { return w[0] > 0 && Math.abs(w[0] * 1e4 - Math.round(w[0] * 1e4)) < 1e-6; }); }
  // a level balance: boxes on the left pan (some marked with the letter), one weight on the right
  function balance(k, boxes, right, label) {
    var F = k.fig, C = F.C, b = '', n = boxes.length, bw = Math.min(46, 150 / n);
    b += F.line(170, 60, 170, 150, C.line, 5) + F.line(66, 60, 274, 60, C.line, 5) + '<polygon points="140,158 200,158 170,138" fill="' + C.line + '"/>';
    [66, 274].forEach(function (x) { b += F.line(x, 60, x, 74, C.line, 3) + F.line(x - 62, 76, x + 62, 76, C.ink, 4); });
    function box(x, w, t) { var ask = /[a-z]/.test(t); return '<rect x="' + (x - w / 2 + 1) + '" y="38" width="' + (w - 2) + '" height="36" rx="4" fill="' + (ask ? C.askfill : C.fill) + '" stroke="' + (ask ? C.ask : C.blue) + '" stroke-width="2"/>' + F.text(x, 56, t, { size: 16, halo: false, c: ask ? C.ask : C.ink }); }
    var w = Math.min(bw, 122 / n); boxes.forEach(function (t, i) { b += box(66 + (i - (n - 1) / 2) * w, w, t); }); b += box(274, 62, right);
    return F.svg(340, 164, b, label);
  }
  // stories: each gives [text, equation, answer, unit, wrong equation, wrong equation, inverse words]
  function addStory(k, a, b, x) { // x + a = b, or x − a = b when a is taken off
    var n = k.name();
    return k.pick([
      [n + ' has some stamps. A friend gives them ' + a + ' more, and now they have ' + b + '.', 'How many did they have at first?', '+', '', 'stamps'],
      ['A plant grows ' + a + ' cm in a month. Now it is ' + b + ' cm tall.', 'How tall was it before?', '+', '', 'cm'],
      [n + ' walks some of the way, then ' + a + ' km more. The whole walk is ' + b + ' km.', 'How long was the first part?', '+', '', 'km'],
      ['A bag and SAR ' + a + ' of fruit cost SAR ' + b + ' altogether.', 'What does the bag cost?', '+', 'SAR', ''],
      ['The temperature rises by ' + a + ' °C and reaches ' + b + ' °C.', 'What was it before?', '+', '', '°C'],
      ['A book has ' + b + ' pages. ' + n + ' has ' + a + ' pages left to read.', 'How many pages have they read?', '+', '', 'pages']
    ]);
  }
  function subStory(k, a, b) {
    var n = k.name();
    return k.pick([
      [n + ' spends SAR ' + a + ' and has SAR ' + b + ' left.', 'How much did they have at first?', '−', 'SAR', ''],
      ['A tank loses ' + a + ' litres of water and has ' + b + ' litres left.', 'How much water did it have before?', '−', '', 'litres'],
      [a + ' people get off a bus, and ' + b + ' people are still on it.', 'How many were on it before?', '−', '', 'people'],
      ['A shop takes SAR ' + a + ' off a lamp. The new price is SAR ' + b + '.', 'What was the old price?', '−', 'SAR', ''],
      [n + ' cuts ' + a + ' cm off a ribbon, and ' + b + ' cm is left.', 'How long was the ribbon?', '−', '', 'cm'],
      ['A baker sells ' + a + ' loaves and has ' + b + ' left.', 'How many loaves were there at first?', '−', '', 'loaves']
    ]);
  }
  function mulStory(k, a, b) {
    var n = k.name();
    return k.pick([
      [a + ' tickets cost SAR ' + b + ' altogether, and all cost the same.', 'What does one ticket cost?', '×', 'SAR', ''],
      [n + ' runs the same distance each day. In ' + a + ' days they run ' + b + ' km.', 'How far do they run each day?', '×', '', 'km'],
      [a + ' equal boxes have a mass of ' + b + ' kg altogether.', 'What is the mass of one box?', '×', '', 'kg'],
      ['A rectangle is ' + a + ' cm wide and has an area of ' + b + ' cm².', 'How long is it?', '×', '', 'cm'],
      ['A tap fills ' + b + ' litres in ' + a + ' minutes, at a steady rate.', 'How many litres is that each minute?', '×', '', 'litres'],
      [n + ' saves the same amount each week. After ' + a + ' weeks they have SAR ' + b + '.', 'How much do they save each week?', '×', 'SAR', '']
    ]);
  }
  function divStory(k, a, b) {
    var n = k.name();
    return k.pick([
      [a + ' friends share the cost of a meal equally. Each pays SAR ' + b + '.', 'What did the meal cost?', '÷', 'SAR', ''],
      ['A rope is cut into ' + a + ' equal pieces. Each piece is ' + b + ' m long.', 'How long was the rope?', '÷', '', 'm'],
      [n + ' pours juice equally into ' + a + ' jugs. Each jug gets ' + b + ' litres.', 'How much juice was there?', '÷', '', 'litres'],
      ['Sand is put equally into ' + a + ' sacks. Each sack holds ' + b + ' kg.', 'How much sand was there?', '÷', '', 'kg'],
      ['A trip is split into ' + a + ' equal parts. Each part is ' + b + ' km.', 'How long is the trip?', '÷', '', 'km'],
      ['A prize is shared equally by ' + a + ' winners. Each gets SAR ' + b + '.', 'How much was the prize?', '÷', 'SAR', '']
    ]);
  }
  function eqn(k, op, x, a, b) { return op === '+' ? x + ' + ' + a + ' = ' + b : op === '−' ? x + ' − ' + a + ' = ' + b : op === '×' ? a + x + ' = ' + b : k.f(x, a) + ' = ' + b; }
  function solve(op, a, b) { return r6(op === '+' ? b - a : op === '−' ? b + a : op === '×' ? b / a : b * a); }
  var UNDO = { '+': ['subtract', 'from'], '−': ['add', 'to'], '×': ['divide by', ''], '÷': ['multiply by', ''] };
  function undo(op, a) { return op === '+' ? 'Subtract ' + a + ' from both sides' : op === '−' ? 'Add ' + a + ' to both sides' : op === '×' ? 'Divide both sides by ' + a : 'Multiply both sides by ' + a; }
  function work(k, op, a, b) { return k.n(b) + { '+': ' − ', '−': ' + ', '×': ' ÷ ', '÷': ' × ' }[op] + k.n(a); }
  // riyals with halalas always show two decimal places
  function sar(t) { return t.replace(/SAR (\d[\d,]*\.\d)(?!\d)/g, function (m, a) { return 'SAR ' + a + '0'; }); }
  // numbers for a story at each level; x is the unknown
  function nums(k, L, op) {
    var a, b, x, d = L > 2 ? 10 : 1;
    if (op === '+' || op === '−') { a = k.int(3, L === 1 ? 15 : 80); x = k.int(L === 1 ? 4 : 12, L === 1 ? 30 : 150); if (op === '−') x = x + a; b = op === '+' ? x + a : x - a; }
    else { a = k.int(2, L === 1 ? 9 : 12); x = k.int(2, L === 1 ? 12 : 40); if (op === '÷') { b = x; x = a * b; } else b = a * x; }
    if (d > 1 && (op !== '×' && op !== '÷')) { a = a / 10 + k.int(0, 5); x = x / 10 + 6; if (op === '−') { b = r6(x); x = r6(a + b); } else b = r6(a + x); a = r6(a); }
    else if (d > 1) { if (op === '×') { x = r6(k.int(15, 95) / 10); b = r6(a * x); } else { b = r6(k.int(15, 95) / 10); x = r6(a * b); } }
    return [a, r6(b), r6(x)];
  }

  G23Topic({
    id: 'g6-one-step', grade: '6', strand: 'Expressions and equations', standard: '6.EE.7', also: ['6.EE.5', '6.EE.6'], title: 'One-step equations', icon: '⚖️', after: ['g6-expressions'],
    skills: [
      { id: 'solution', title: 'Is it a solution?', blurb: 'Does x = 4 make 3x = 12 true?', make: function (k, L) {
        var x = k.pick(LET), op = k.pick(['+', '−', '×', '÷']), v, a, e, f, b, dec = L === 4;
        a = k.int(2, L < 2 ? 9 : 12); v = k.int(3, L === 1 ? 12 : 30); if (op === '÷') v = a * k.int(2, 9); if (op === '−') v = a + k.int(2, 20); if (dec) { if (op === '÷') { v = r6(a * k.int(11, 49) / 10); } else v = r6(v + k.int(1, 9) / 10); }
        f = function (u) { return r6(op === '+' ? u + a : op === '−' ? u - a : op === '×' ? a * u : u / a); }; b = f(v); e = eqn(k, op, x, a, k.n(b));
        var alt = uniq([v, r6(op === '+' ? b + a : op === '−' ? Math.abs(b - a) : op === '×' ? b - a : b / a), b, r6(v + 1), r6(v + 2)].filter(function (u) { return u > 0 && Math.abs(u * 1000 - Math.round(u * 1000)) < 1e-6; }));
        if (L === 1 || (L === 2 && k.flip())) {
          var t = k.flip() ? v : alt[k.int(1, alt.length - 1)], yes = t === v;
          return { text: 'Is ' + x + ' = ' + k.n(t) + ' a solution of this equation?', math: e, keep: true, ans: yes ? 0 : 1, chk: f(t) === b ? 'Yes' : 'No', choices: [['Yes', 'does not test the value', 'Put ' + k.n(t) + ' in place of ' + x + '. The left side is ' + k.n(k.round(f(t), 2)) + ', not ' + k.n(b) + '.'], ['No', 'does not test the value', 'Put ' + k.n(t) + ' in place of ' + x + '. Both sides are ' + k.n(b) + '.']], steps: ['Put ' + k.n(t) + ' in place of ' + x + '.', 'The left side is ' + k.n(t) + { '+': ' + ', '−': ' − ', '×': ' × ', '÷': ' ÷ ' }[op] + a + (Math.abs(f(t) * 100 - Math.round(f(t) * 100)) < 1e-6 ? ' = ' : ' ≈ ') + k.n(k.round(f(t), 2)) + '. The right side is ' + k.n(b) + '.', yes ? 'They are equal, so it is a solution.' : 'They are not equal, so it is not a solution.'] };
        }
        return { text: 'Which value of ' + x + ' is the solution?', math: e, choices: alt.slice(0, 4).map(function (u, i) { return i ? [k.n(u), i === 1 && u !== b ? 'uses the wrong operation' : u === b ? 'copies the number after the equals sign' : 'does not test the value', 'Put it into the equation. The left side becomes ' + k.n(k.round(f(u), 2)) + ', not ' + k.n(b) + '.'] : k.n(u); }), chk: k.n(alt.filter(function (u) { return f(u) === b; })[0]), steps: ['Test each value by putting it in place of ' + x + '.', 'Try ' + k.n(v) + ': the left side is ' + k.n(v) + { '+': ' + ', '−': ' − ', '×': ' × ', '÷': ' ÷ ' }[op] + a + ' = ' + k.n(b) + '.', 'That matches the right side, so ' + x + ' = ' + k.n(v) + '.'] };
      } },
      { id: 'balance', title: 'The balance', blurb: 'Keep both sides equal', make: function (k, L) {
        var x = k.pick(LET), mult = L > 1 && k.flip(L === 4 ? 0.7 : 0.5), a = mult ? k.int(2, 4) : k.int(2, L < 3 ? 12 : 40), v = k.int(2, L < 3 ? 12 : 30), b, B, op = mult ? '×' : '+'; if (L === 4) v = v + k.pick([0.5, 0.2, 0.4, 0.8]); if (mult && L === 4) v = r6(v); while (!mult && v === a) v++; b = r6(mult ? a * v : a + v); B = []; for (var i = 0; i < (mult ? a : 1); i++) B.push(x); if (!mult) { B.push(k.n(a)); if (L > 1 && k.flip()) B.reverse(); }
        var fig = balance(k, B, k.n(b), 'A level balance. Left pan: ' + (mult ? a + ' boxes marked ' + x : 'a box marked ' + x + ' and a weight of ' + a) + '. Right pan: ' + k.n(b)), what = mult ? 'Share the right side equally between the ' + a + ' boxes' : 'Take ' + a + ' off both pans';
        if (L === 3 && k.flip() || L === 2 && k.flip(0.4)) { var ok = undo(op, a); return { text: 'The balance is level. What can you do to both sides to find ' + x + '?', fig: fig, choices: uniq([ok, [mult ? 'Subtract ' + a + ' from both sides' : 'Add ' + a + ' to both sides', 'uses the wrong inverse', mult ? 'There are ' + a + ' equal boxes. Split both sides into ' + a + ' equal parts.' : 'You want ' + x + ' alone, so take the ' + a + ' away.'], [mult ? 'Multiply both sides by ' + a : 'Subtract ' + a + ' from the left side only', mult ? 'repeats the operation' : 'changes only one side', mult ? 'That makes more boxes. You want just one.' : 'If you change one side only, the balance tips.'], [mult ? 'Divide the left side only by ' + a : 'Subtract ' + k.n(b) + ' from both sides', mult ? 'changes only one side' : 'uses the wrong number', mult ? 'If you change one side only, the balance tips.' : 'Look at what is on the pan with ' + x + '.']]), chk: mult ? 'Divide both sides by ' + B.length : 'Subtract ' + (b - v) + ' from both sides', steps: ['The equation is ' + (mult ? a + x : x + ' + ' + a) + ' = ' + k.n(b) + '.', 'You want one ' + x + ' alone on its pan, and both sides must stay equal.', ok + '.'] }; }
        return { text: 'The balance is level. What is the value of ' + x + '?', fig: fig, pre: x + ' =', ans: v, chk: mult ? b / B.length : b - a, wrong: pos(mult ? [[b - a, 'subtracts instead of dividing', 'There are ' + a + ' equal boxes. Share ' + k.n(b) + ' between them.'], [b, 'copies the total', 'That is the total for all the boxes. Find just one.'], [a * b, 'multiplies instead of dividing', 'One box must be less than the total.']] : [[b + a, 'adds instead of subtracting', 'The box and ' + a + ' make ' + k.n(b) + ' together. Take ' + a + ' away.'], [b, 'copies the total', 'That is the total on the pan. Take away the ' + a + '.']]), steps: ['The equation is ' + (mult ? a + x : x + ' + ' + a) + ' = ' + k.n(b) + '.', what + ': ' + work(k, op, a, b) + ' = ' + k.n(v), x + ' = ' + k.n(v)] };
      } },
      { id: 'add', title: 'Solve x + p = q', blurb: 'Subtract from both sides', make: function (k, L) {
        var x = k.pick(LET), a = k.int(2, L === 1 ? 12 : 90), v = k.int(L === 1 ? 1 : 10, L === 1 ? 20 : 200), b, m, F = k.int(0, L === 1 ? 0 : 2); if (L === 3) { a = k.int(11, 99) / 10; v = k.int(5, 120) / 10; if (k.flip()) a = r6(a + k.int(1, 9) / 100); } if (L === 4) { a = k.int(101, 999) / (k.flip() ? 100 : 10); v = k.int(1, 99) / 100; if (k.flip()) v = r6(v * 10); } b = r6(a + v);
        m = F === 0 ? x + ' + ' + k.n(a) + ' = ' + k.n(b) : F === 1 ? k.n(a) + ' + ' + x + ' = ' + k.n(b) : k.n(b) + ' = ' + x + ' + ' + k.n(a);
        return { text: 'Solve the equation.', math: m, fig: L === 1 ? k.fig.bar({ rows: [{ total: String(b), parts: [{ w: Math.max(v, b * 0.2), label: x, ask: true }, { w: Math.max(a, b * 0.2), label: String(a) }] }], label: 'A bar of length ' + b + ' in two parts: ' + x + ' and ' + a }) : null, pre: x + ' =', ans: v, chk: b - a, wrong: pos([[r6(b + a), 'adds instead of subtracting', 'The ' + k.n(a) + ' is added to ' + x + '. Undo it by subtracting.'], [b, 'copies the total', 'That is the total. Take away ' + k.n(a) + '.']]), steps: [k.n(a) + ' is added to ' + x + ', so subtract ' + k.n(a) + ' from both sides.', x + ' = ' + k.n(b) + ' − ' + k.n(a) + ' = ' + k.n(v), 'Check: ' + k.n(v) + ' + ' + k.n(a) + ' = ' + k.n(b)] };
      } },
      { id: 'subtract', title: 'Solve x − p = q', blurb: 'Add to both sides', make: function (k, L) {
        var x = k.pick(LET), a = k.int(2, L === 1 ? 12 : 90), b = k.int(L === 1 ? 1 : 10, L === 1 ? 20 : 150), v, rev = L > 1 && k.flip(0.4), m; if (L === 3) { a = k.int(11, 99) / 10; b = k.int(5, 120) / 10; } if (L === 4) { a = k.int(101, 999) / 100; b = k.int(3, 99) / 10; } v = r6(a + b);
        if (L === 4 && k.flip(0.4)) { // the unknown is taken away
          m = k.n(v) + ' − ' + x + ' = ' + k.n(b); return { text: 'Solve the equation.', math: m, pre: x + ' =', ans: a, chk: v - b, wrong: pos([[r6(v + b), 'adds the two numbers', 'Here ' + x + ' is what is taken away. Ask: ' + k.n(v) + ' minus what is ' + k.n(b) + '?'], [b, 'copies the result', 'That is what is left. Find what was taken away.']]), steps: [x + ' is the amount taken away from ' + k.n(v) + ' to leave ' + k.n(b) + '.', 'So ' + x + ' + ' + k.n(b) + ' = ' + k.n(v) + '.', x + ' = ' + k.n(v) + ' − ' + k.n(b) + ' = ' + k.n(a)] }; }
        m = rev ? k.n(b) + ' = ' + x + ' − ' + k.n(a) : x + ' − ' + k.n(a) + ' = ' + k.n(b);
        return { text: 'Solve the equation.', math: m, fig: L === 1 ? k.fig.bar({ rows: [{ total: x + ' = ?', parts: [{ w: Math.max(a, v * 0.2), label: String(a), c: 1 }, { w: Math.max(b, v * 0.2), label: String(b) }] }], label: 'A bar for ' + x + ' in two parts: ' + a + ' taken away and ' + b + ' left' }) : null, pre: x + ' =', ans: v, chk: b + a, wrong: pos([[r6(Math.abs(b - a)), 'subtracts instead of adding', 'The ' + k.n(a) + ' is taken away from ' + x + '. Undo it by adding.'], [b, 'copies the result', 'That is what is left after taking ' + k.n(a) + ' away.']]), steps: [k.n(a) + ' is subtracted from ' + x + ', so add ' + k.n(a) + ' to both sides.', x + ' = ' + k.n(b) + ' + ' + k.n(a) + ' = ' + k.n(v), 'Check: ' + k.n(v) + ' − ' + k.n(a) + ' = ' + k.n(b)] };
      } },
      { id: 'multiply', title: 'Solve px = q', blurb: 'Divide both sides', make: function (k, L) {
        var x = k.pick(LET), a = k.int(2, L === 1 ? 6 : 12), v = k.int(2, L === 1 ? 10 : 15), b, rev = L > 1 && k.flip(0.4); if (L === 2) v = k.int(4, 30); if (L === 3) { v = k.int(12, 99) / 10; if (k.flip(0.4)) { a = k.int(11, 25); v = k.int(5, 25); } } if (L === 4) { a = k.pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1.2, 1.5, 2.5, 0.25]); v = k.int(3, 40); if (k.flip(0.4)) v = v / 10; } b = r6(a * v);
        var i, P = []; for (i = 0; i < a && i < 7; i++) P.push({ w: 1, label: x, ask: true });
        return { text: 'Solve the equation.', math: rev ? k.n(b) + ' = ' + k.n(a) + x : k.n(a) + x + ' = ' + k.n(b), fig: L === 1 ? k.fig.bar({ rows: [{ total: String(b), parts: P }], label: 'A bar of length ' + b + ' split into ' + a + ' equal parts marked ' + x }) : null, pre: x + ' =', ans: v, chk: k.round(b / a, 6), wrong: pos([[r6(b - a), 'subtracts instead of dividing', k.n(a) + x + ' means ' + k.n(a) + ' × ' + x + '. Undo it by dividing.'], [r6(a * b), 'multiplies instead of dividing', x + ' is already multiplied by ' + k.n(a) + '. Undo it by dividing.'], [L > 2 ? r6(v / 10) : 0, 'puts the decimal point one place out', 'Check by multiplying your answer by ' + k.n(a) + '.'], [L > 2 ? r6(v * 10) : 0, 'puts the decimal point one place out', 'Check by multiplying your answer by ' + k.n(a) + '.']]), steps: [x + ' is multiplied by ' + k.n(a) + ', so divide both sides by ' + k.n(a) + '.', x + ' = ' + k.n(b) + ' ÷ ' + k.n(a) + ' = ' + k.n(v), 'Check: ' + k.n(a) + ' × ' + k.n(v) + ' = ' + k.n(b)] };
      } },
      { id: 'divide', title: 'Solve x ÷ p = q', blurb: 'Multiply both sides', make: function (k, L) {
        var x = k.pick(LET), a = k.int(2, L === 1 ? 6 : 12), b = k.int(2, L === 1 ? 10 : 25), v, rev = L > 1 && k.flip(0.4); if (L === 3) b = k.int(12, 95) / 10; if (L === 4) { a = k.int(6, 25); b = k.int(11, 99) / (k.flip() ? 10 : 100); } v = r6(a * b); var l = k.f(x, a), i, P = []; for (i = 0; i < a && i < 7; i++) P.push({ w: 1, label: String(b) });
        return { text: 'Solve the equation.', math: rev ? k.n(b) + ' = ' + l : l + ' = ' + k.n(b), fig: L === 1 ? k.fig.bar({ rows: [{ total: x + ' = ?', parts: P }], label: 'A bar for ' + x + ' split into ' + a + ' equal parts of ' + b }) : null, pre: x + ' =', ans: v, chk: b * a, wrong: pos([[r6(b / a), 'divides instead of multiplying', 'The fraction bar means ' + x + ' is divided by ' + a + '. Undo it by multiplying.'], [r6(b + a), 'adds instead of multiplying', x + ' is divided by ' + a + '. The inverse of dividing is multiplying.'], [L > 2 ? r6(v / 10) : 0, 'puts the decimal point one place out', 'Check by dividing your answer by ' + a + '.']]), steps: [x + ' is divided by ' + a + ', so multiply both sides by ' + a + '.', x + ' = ' + k.n(b) + ' × ' + a + ' = ' + k.n(v), 'Check: ' + k.n(v) + ' ÷ ' + a + ' = ' + k.n(b)] };
      } },
      { id: 'fractions', title: 'Equations with fractions', blurb: 'Fractions in the equation or the answer', make: function (k, L) {
        var x = k.pick(LET), d, n, e, m, v, st, w, c, F, N, D, f = k.f;
        function low(p, q) { return k.mix(p, q); }
        if (L === 1) { d = k.int(3, 12); do { n = k.int(1, d - 2); c = k.int(n + 1, d + 3); } while (c === n * 2); F = k.flip(); N = F ? c - n : c + n; if (k.flip(0.5)) { m = x + (F ? ' + ' : ' − ') + f(n, d) + ' = ' + f(c, d); } else m = f(c, d) + ' = ' + x + (F ? ' + ' : ' − ') + f(n, d); v = N / d; return { text: 'Solve the equation. Give a fraction or a mixed number.', math: m, pre: x + ' =', form: 'frac', ans: v, chk: F ? c / d - n / d : c / d + n / d, wrong: [[F ? (c + n) / d : (c - n) / d, 'uses the wrong inverse', 'Undo adding by subtracting. Undo subtracting by adding.'], [F ? (c - n) : (c + n) / (2 * d), 'works on the denominators too', 'The parts are all the same size, so the denominator stays the same.']], steps: [(F ? 'Subtract ' : 'Add ') + f(n, d) + (F ? ' from' : ' to') + ' both sides.', x + ' = ' + f(c, d) + (F ? ' − ' : ' + ') + f(n, d) + ' = ' + f(N, d), 'So ' + x + ' = ' + low(N, d) + '.'] }; }
        if (L === 2) { d = k.int(3, 12); do { n = k.int(2, 40); } while (n % d === 0); return { text: 'Solve the equation. Give a fraction or a mixed number.', math: d + x + ' = ' + n, pre: x + ' =', form: 'frac', ans: n / d, chk: 1 / (d / n), wrong: [[d / n, 'divides the wrong way round', 'Divide ' + n + ' by ' + d + ', not ' + d + ' by ' + n + '.'], [Math.abs(n - d), 'subtracts instead of dividing', d + x + ' means ' + d + ' × ' + x + '. Undo it by dividing.']], steps: ['Divide both sides by ' + d + '.', x + ' = ' + n + ' ÷ ' + d + ' = ' + f(n, d), 'So ' + x + ' = ' + low(n, d) + '.'] }; }
        if (L === 3) { d = k.int(2, 9); do { n = k.int(1, d + 2); } while (n % d === 0 || k.gcd(n, d) > 1); if (n === 1 && k.flip(0.6)) { n = d > 2 ? d - 1 : 3; } c = n * k.int(2, 9); if (k.flip(0.35)) c = k.int(2, 20); N = c * d; return { text: 'Solve the equation. Give a whole number, a fraction or a mixed number.', math: f(n, d) + x + ' = ' + c, pre: x + ' =', form: 'frac', ans: N / n, chk: c / (n / d), wrong: [[c * n / d, 'multiplies by the fraction', 'Undo multiplying by a fraction: divide by it, or multiply by its reciprocal.'], [c * d, 'uses only the denominator', 'Divide by ' + n + ' as well.'], [c / n, 'uses only the numerator', 'Multiply by ' + d + ' as well.']].filter(function (q) { return n > 1 || !/numerator/.test(q[1]); }), steps: [x + ' is multiplied by ' + f(n, d) + ', so multiply both sides by its reciprocal, ' + (n === 1 ? d : f(d, n)) + '.', x + ' = ' + c + ' × ' + (n === 1 ? d : f(d, n)) + ' = ' + (n === 1 ? N : f(N, n)), 'So ' + x + ' = ' + low(N, n) + '.'] }; }
        do { d = k.int(2, 9); e = k.int(2, 9); n = k.int(1, d - 1 || 1); c = k.int(1, e + 3); F = k.int(0, 2); } while (d === e || k.gcd(n, d) > 1 || c % e === 0 || k.gcd(c, e) > 1 || n % d === 0 || (F === 0 && c / e <= n / d) || (F < 2 && k.lcm(d, e) > 40));
        if (F < 2) { D = k.lcm(d, e); N = F === 0 ? c * D / e - n * D / d : c * D / e + n * D / d; return { text: 'Solve the equation. Give a fraction or a mixed number.', math: x + (F ? ' − ' : ' + ') + f(n, d) + ' = ' + f(c, e), pre: x + ' =', form: 'frac', ans: N / D, chk: F ? c / e + n / d : c / e - n / d, wrong: [[F ? c / e - n / d : c / e + n / d, 'uses the wrong inverse', 'Undo adding by subtracting. Undo subtracting by adding.'], [F ? (c + n) / (d + e) : d < e ? (c - n) / (e - d) : -1, 'works on tops and bottoms separately', 'Write both fractions with the same denominator first.']], steps: [(F ? 'Add ' : 'Subtract ') + f(n, d) + (F ? ' to' : ' from') + ' both sides: ' + x + ' = ' + f(c, e) + (F ? ' + ' : ' − ') + f(n, d), 'Use the denominator ' + D + ': ' + f(c * D / e, D) + (F ? ' + ' : ' − ') + f(n * D / d, D) + ' = ' + f(N, D), 'So ' + x + ' = ' + low(N, D) + '.'] }; }
        return { text: 'Solve the equation. Give a whole number, a fraction or a mixed number.', math: f(n, d) + x + ' = ' + f(c, e), pre: x + ' =', form: 'frac', ans: c * d / (e * n), chk: (c / e) / (n / d), wrong: [[c * n / (e * d), 'multiplies by the fraction', 'Divide by ' + f(n, d) + ', or multiply by its reciprocal.'], [e * n / (c * d), 'turns the wrong fraction over', 'Keep the right side as it is. Turn over the fraction you divide by.']], steps: ['Divide both sides by ' + f(n, d) + '. That is the same as multiplying by ' + (n === 1 ? d : f(d, n)) + '.', x + ' = ' + f(c, e) + ' × ' + (n === 1 ? d : f(d, n)) + ' = ' + f(c * d, e * n), 'So ' + x + ' = ' + low(c * d, e * n) + '.'] };
      } },
      { id: 'write', title: 'Write the equation', blurb: 'Let x be what you do not know', make: function (k, L) {
        var op = k.pick(L === 1 ? ['+', '×'] : ['+', '−', '×', '÷']), t = nums(k, L < 3 ? L : 3, op), a = k.n(t[0]), b = k.n(t[1]);
        if (L > 2 && (op === '+' || op === '−')) while (t[0] === t[1]) { t = nums(k, 3, op); a = k.n(t[0]); b = k.n(t[1]); }
        // people, pages, stamps and loaves only come in whole numbers
        var s, g = 0; do { s = { '+': addStory, '−': subStory, '×': mulStory, '÷': divStory }[op](k, a, b); } while (L > 2 && /stamps|pages|people|loaves/.test(s[4]) && g++ < 60);
        var F = { '+': ['+', '−', '×'], '−': ['−', '+', '×'], '×': ['×', '+', '÷'], '÷': ['÷', '×', '+'] }[op], E = F.map(function (o) { return eqn(k, o, 'x', a, b); }), tip = { '+': 'The unknown amount and ' + a + ' make ' + b + ' together.', '−': 'Start with the unknown amount and take away ' + a + '. That leaves ' + b + '.', '×': 'There are ' + a + ' equal amounts of x, and they make ' + b + '.', '÷': 'The unknown amount is split into ' + a + ' equal parts, and each part is ' + b + '.' }[op];
        var ch = [E[0], [E[1], 'uses the wrong operation', tip], [E[2], 'uses the wrong operation', tip]]; if (L === 4) ch.push([op === '+' ? 'x + ' + b + ' = ' + a : op === '−' ? a + ' − x = ' + b : op === '×' ? b + 'x = ' + a : k.f('x', b) + ' = ' + a, 'puts the numbers in the wrong places', tip + ' Check which number is the result.']); if (L === 4 && op === '÷') ch.pop();
        return { text: sar(s[0]) + ' ' + s[1] + ' Let x be the answer. Which equation fits?', choices: uniq(ch), key: s[0], chk: { '+': 'x + ' + a + ' = ' + b, '−': 'x − ' + a + ' = ' + b, '×': a + 'x = ' + b, '÷': k.f('x', a) + ' = ' + b }[r6(t[2] + t[0]) === t[1] && op === '+' ? '+' : r6(t[2] - t[0]) === t[1] && op === '−' ? '−' : r6(t[2] * t[0]) === t[1] ? '×' : '÷'], steps: ['x is what the question asks for.', tip, 'The equation is ' + E[0] + '.'] };
      } },
      { id: 'stories', title: 'Solve a story', blurb: 'Write an equation, then solve it', make: function (k, L) {
        var op = k.pick(L === 1 ? ['+', '×'] : ['+', '−', '×', '÷']), t = nums(k, L < 3 ? L : 3, op), g = 0, s, a, b, x = 'x', v; if (L === 4 && (op === '×' || op === '÷')) { t[0] = k.int(6, 24); if (op === '×') { t[2] = k.int(11, 99) / 10; t[1] = r6(t[0] * t[2]); } else { t[1] = k.int(105, 990) / 10; t[2] = r6(t[0] * t[1]); } } if (L === 4 && (op === '+' || op === '−')) { t[0] = r6(k.int(150, 999) / 100); if (op === '+') { t[2] = r6(k.int(300, 2000) / 100); t[1] = r6(t[0] + t[2]); } else { t[1] = r6(k.int(300, 2000) / 100); t[2] = r6(t[0] + t[1]); } } a = k.n(t[0]); b = k.n(t[1]); v = t[2];
        do { s = { '+': addStory, '−': subStory, '×': mulStory, '÷': divStory }[op](k, a, b); } while (L > 2 && /stamps|pages|people|loaves|°C/.test(s[4]) && g++ < 60);
        var w = { '+': [[r6(t[1] + t[0]), 'adds instead of subtracting', 'The total is already ' + b + '. Take away ' + a + '.']], '−': [[r6(Math.abs(t[1] - t[0])), 'subtracts instead of adding', 'There was more at the start than at the end. Put ' + a + ' back.']], '×': [[r6(t[1] * t[0]), 'multiplies instead of dividing', b + ' is the whole amount. Divide it to find one part.'], [r6(t[1] - t[0]), 'subtracts instead of dividing', 'There are ' + a + ' equal parts. Divide to find one of them.']], '÷': [[r6(t[1] / t[0]), 'divides instead of multiplying', b + ' is only one part. Multiply to find the whole amount.'], [r6(t[1] + t[0]), 'adds instead of multiplying', 'There are ' + a + ' equal parts of ' + b + '. Multiply.']] }[op];
        return { text: sar(s[0]) + ' ' + s[1], ans: v, pre: s[3], unit: s[4], key: s[0], chk: solve(op, t[0], t[1]), wrong: pos(w), steps: ['Let x be the answer. The equation is ' + eqn(k, op, x, a, b) + '.', undo(op, a) + ': x = ' + work(k, op, t[0], t[1]) + ' = ' + k.n(v), 'The answer is ' + (s[3] ? k.money(v) : k.n(v)) + (s[4] ? ' ' + s[4] : '') + '.'] };
      } },
      { id: 'mistake', title: 'Check the working', blurb: 'Right, or what went wrong?', make: function (k, L) {
        var x = k.pick(LET), n = k.name(), op = k.pick(L === 1 ? ['+', '×'] : ['+', '−', '×', '÷']), t = nums(k, L < 3 ? L : 3, op), a = t[0], b = t[1], v = t[2], ok = k.flip(0.3), inv = { '+': r6(b + a), '−': r6(Math.abs(b - a)), '×': r6(b - a), '÷': r6(b + a) }[op], e; if (inv <= 0 || inv === v) ok = true; e = eqn(k, op, x, k.n(a), k.n(b));
        var said = ok ? v : inv, right = undo(op, k.n(a)), A = k.n(a), bad = { '+': 'Add ' + A + ' to both sides', '−': 'Subtract ' + A + ' from both sides', '×': 'Subtract ' + A + ' from both sides', '÷': 'Add ' + A + ' to both sides' }[op], third = { '+': 'Divide both sides by ' + A, '−': 'Multiply both sides by ' + A, '×': 'Multiply both sides by ' + A, '÷': 'Divide both sides by ' + A }[op];
        var does = { '+': ' is added to ' + x, '−': ' is subtracted from ' + x, '×': ' multiplies ' + x, '÷': ' divides ' + x }[op], tip = 'Here ' + A + does + '. Use the inverse operation.', left = function (u) { return r6(op === '+' ? u + a : op === '−' ? u - a : op === '×' ? u * a : u / a); };
        var O = ['Yes, it is right', 'No. ' + right, 'No. ' + bad].concat(L > 2 ? ['No. ' + third] : []);
        return { text: n + ' says the solution is ' + x + ' = ' + k.n(said) + '. Is that right? If not, what should they do?', math: e, keep: true, ans: ok ? 0 : 1, chk: Math.abs(left(said) - b) < 1e-9 ? O[0] : 'No. ' + undo(op, A), choices: O.map(function (o, i) { return i === 0 ? [o, 'accepts a wrong solution', 'Put ' + k.n(said) + ' into the equation. The left side is ' + k.n(k.round(left(said), 2)) + ', not ' + k.n(b) + '.'] : i === 1 ? [o, 'doubts a right solution', 'Put ' + k.n(said) + ' into the equation. It works, so the solution is already right.'] : [o, 'uses the wrong inverse', tip]; }),
          steps: ['Test it: with ' + x + ' = ' + k.n(said) + ' the left side is ' + k.n(k.round(left(said), 2)) + '. It should be ' + k.n(b) + '.', A + does + ', so ' + right.charAt(0).toLowerCase() + right.slice(1) + '.', x + ' = ' + work(k, op, a, b) + ' = ' + k.n(v)] };
      } }
    ]
  });
})();
