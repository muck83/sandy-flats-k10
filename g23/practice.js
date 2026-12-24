/* Practice to 100: endless practice on one skill with a score from 0 to 100.
   g23-practice.html?s=<skill> runs one skill for the signed-in student; ?mod=<module> lists that module's skills.
   Skills are listed in G23_PRACTICE (g23/catalog.js: id, module, file, title, order) and register from
   g23/practice/<module>/<file>.js with G23Practice.register({ id, make(score, rand, recent) -> question, board(q, rand) }),
   after the module's shared kit (g23/practice/<module>/_kit.js).
   A question: { key, text, say, eq?, input: 'dial' (default, places) | 'choice' (choices, ans = index; choicesHtml? for rich choices such as stacked fractions, with choices kept as their spoken/aria text), show?(v) (formats an answer in the miss message, e.g. 45 -> '0.45'), fig?, check(v),
   detect(v) -> tag, tip(tag), explain: { steps, line?: { start, to }, fig?: like q.fig, shown after a miss }, tools, signed? (a sign wheel for negative
   answers), op? ('+' gives addition blocks: both numbers, ready to trade), blocks? (a G23BT config of its own), dialLabels? (e.g. { o: 'Digit' }), lineStart? (where the number line tool
   starts; default a) }. Kinds containing 'story' or 'compare' hide the equation (choosing the operation is the work).
   Scoring (our own design): a right answer adds 10 below 50, 7 below 70, 5 below 90 and 2 in the gold zone (90-100);
   a wrong one takes off 3 below 30, 5 below 60, 7 below 90 and 9 in the gold zone. About 17 right answers in a row reach
   100. One try per question; a wrong answer shows the worked steps and a tip read from the answer, then a new question.
   Whiteboard (g23/whiteboard.js): a worked example on similar numbers, drawn step by step. It opens by itself after two
   wrong answers in a row (once per run of misses) and from "Show me an example" on any question; watching costs nothing.
   The score is kept per student and skill (G23Store.practice), with counts, time, whiteboard views and the last 40 questions.
   Spaced review (g23/review.js): ?review=1 runs today's quick review (up to 2 due skills; answers move only the review
   schedule); every practice answer may join a skill to review, credit an overdue prerequisite, or offer an earlier skill
   when the student is stuck. */
(function () {
  /* Stacked fractions (the same code is in engine.js; whichever page loads first defines it): authors write
     {{frac:N|D}} or, for a mixed number, {{frac:W|N|D}} in any display string. html(s) renders tokens in a string that is
     already HTML; text(s) escapes a plain string first, so only the fraction becomes markup and its parts stay escaped;
     say(s) gives the words for speech ("3 quarters", "x plus 2, over x minus 3,"); plain(s) gives "3/4" for logs and
     labels. One outer pair of brackets around a part is dropped once it is stacked. Strings without a token are unchanged. */
  window.G23Frac = window.G23Frac || (function () {
    var RE = /\{\{frac:([^{}]*)\}\}/, REG = /\{\{frac:([^{}]*)\}\}/g;
    var NM = { 2: ['half', 'halves'], 3: ['third', 'thirds'], 4: ['quarter', 'quarters'], 5: ['fifth', 'fifths'], 6: ['sixth', 'sixths'], 7: ['seventh', 'sevenths'], 8: ['eighth', 'eighths'], 9: ['ninth', 'ninths'], 10: ['tenth', 'tenths'], 11: ['eleventh', 'elevenths'], 12: ['twelfth', 'twelfths'], 100: ['hundredth', 'hundredths'] };
    function has(s) { return s != null && RE.test(String(s)); }
    function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
    function unwrap(s) { s = String(s).trim(); if (s[0] !== '(' || s[s.length - 1] !== ')') return s; for (var i = 0, d = 0; i < s.length; i++) { if (s[i] === '(') d++; else if (s[i] === ')') { d--; if (!d && i < s.length - 1) return s; } } return s.slice(1, -1).trim(); }
    function parts(body) { var p = body.split('|'); return p.length >= 3 ? { w: p[0].trim(), n: unwrap(p[1]), d: unwrap(p.slice(2).join('|')) } : { w: '', n: unwrap(p[0]), d: unwrap(p[1] == null ? '' : p[1]) }; }
    function strip(h) { return String(h).replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&'); }
    function sym(t) { return String(t).replace(/−/g, ' minus ').replace(/\+/g, ' plus ').replace(/[×·]/g, ' times ').replace(/²/g, ' squared').replace(/³/g, ' cubed').replace(/√/g, ' root ').replace(/ {2,}/g, ' ').trim(); }
    function words1(p) {
      var n = strip(p.n), d = strip(p.d), m = /^([−-]?)(\d+)$/.exec(n), w = p.w ? strip(p.w) + ' and ' : '';
      if (m && NM[d]) return w + (m[1] ? 'minus ' : '') + m[2] + ' ' + NM[d][+m[2] === 1 ? 0 : 1];
      var compound = /[\s+−=]/.test(n.replace(/^[−-]/, '')) || /[\s+−=]/.test(d);
      return w + sym(n) + (compound ? ', over ' + sym(d) + ',' : ' over ' + sym(d));
    }
    function inner(s, fn) { s = String(s); var g = 0; while (RE.test(s) && g++ < 20) s = s.replace(REG, function (_, b) { return fn(parts(b)); }); return s; }
    // innermost tokens first; each becomes a placeholder holding its markup (h) and its words (s), so a fraction inside a
    // fraction is drawn stacked and read once
    function boxes(s) {
      var st = [], g = 0, ph = /\u0001(\d+)\u0002/g;
      function ex(t, k) { return String(t).replace(ph, function (_, i) { return st[+i][k]; }); }
      s = String(s);
      while (RE.test(s) && g++ < 20) s = s.replace(REG, function (_, b) {
        var p = parts(b), n = ex(p.n, 'h'), d = ex(p.d, 'h'), w = ex(p.w, 'h'), words = words1({ w: ex(p.w, 's'), n: ex(p.n, 's'), d: ex(p.d, 's') });
        var f = '<span class="g23-fr" aria-hidden="true"><span class="g23-fr-n">' + n + '</span><span class="g23-fr-d">' + d + '</span></span>', sr = '<span class="sr-only">' + esc(words) + '</span>';
        st.push({ h: w ? '<span class="g23-mixed">' + sr + '<span aria-hidden="true">' + w + '</span>' + f + '</span>' : '<span class="g23-frw">' + sr + f + '</span>', s: words });
        return '\u0001' + (st.length - 1) + '\u0002';
      });
      return ex(s, 'h');
    }
    function html(s) { return s == null ? s : has(s) ? boxes(s) : String(s); }
    function text(s) { return s == null ? s : boxes(esc(s)); }
    function wrapP(t) { t = strip(t); return /[\s+−=]/.test(t.replace(/^[−-]/, '')) ? '(' + t + ')' : t; }
    function plain(s) { return s == null ? s : inner(s, function (p) { return (p.w ? strip(p.w) + ' ' : '') + wrapP(p.n) + '/' + wrapP(p.d); }); }
    function say(s) { return s == null ? s : inner(s, words1); }
    // set a node's content: plain text as before, or escaped text with stacked fractions
    function put(node, s) { if (has(s)) node.innerHTML = text(s); else node.textContent = s == null ? '' : s; return node; }
    function tok(n, d, w) { return '{{frac:' + (w != null && w !== '' ? w + '|' : '') + n + '|' + d + '}}'; }
    // auto(s): plain-text slash fractions written by generators (3/4, −2/5, x/2, (x + 1)/(x − 3), 2(x + 1)/x) become tokens.
    // A side is a run of numbers, single letters and bracketed groups; a slash between words (km/h, and/or) or in a date is left alone.
    var AT = '(?:\\((?:[^()]|\\([^()]*\\))*\\)|[0-9]+(?:\\.[0-9]+)?[a-zθ]?[²³]?|[a-zθ][²³]?|[?□])';
    // a mixed number (2 3/4, 1 ?/5) becomes one mixed token when the fraction part is less than 1 (or has a missing top)
    var MIX = /(^|[\s(=+−×:])(\d+) (\d+|[?□])\/(\d+)(?![\d\/])/g;
    var AUTO = new RegExp('(^|[^A-Za-z0-9.²³)/])(−?(?:' + AT + ')+)\\s?\\/\\s?((?:' + AT + ')+?)(?![A-Za-z0-9(/])', 'g');
    function word(t) { return /[A-Za-zθ]{2}/.test(String(t).replace(/\([^()]*(\([^()]*\))?[^()]*\)/g, '()')); }
    // with { div: true } a ratio written a ÷ b (sin 40° = x ÷ 12, opp ÷ hyp, 9 ÷ sin 40°) is stacked too; leave it off where
    // ÷ is an operation to keep, such as dividing two fractions
    var DOP = '(?:\\((?:[^()]|\\([^()]*\\))*\\)|(?:sin|cos|tan)(?:⁻¹)?\\([^()]*\\)|(?:sin|cos|tan) (?:\\d+°|θ|[A-Z])|(?:the )?change in [a-z]|(?:[Rr]ise|[Rr]un) −?\\d+(?:\\.\\d+)?|−?[0-9A-Za-zθ?]+(?:\\.[0-9]+)?)', DIV = new RegExp('(' + DOP + ') ÷ (' + DOP + ')(?![A-Za-z0-9]|\\.\\d| in\\b)', 'g');
    // vulgar fraction characters (½x, ⅔) are stacked as well
    var VUL = { '½': '1|2', '⅓': '1|3', '⅔': '2|3', '¼': '1|4', '¾': '3|4', '⅕': '1|5', '⅖': '2|5', '⅗': '3|5', '⅘': '4|5', '⅙': '1|6', '⅚': '5|6', '⅛': '1|8', '⅜': '3|8', '⅝': '5|8', '⅞': '7|8' };
    function auto(s, o) { if (s == null) return s; s = String(s).replace(/(\d?)([½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞])/g, function (m, w, v) { return '{{frac:' + (w ? w + '|' : '') + VUL[v] + '}}'; }); if (o && o.div) s = s.replace(DIV, function (m, n, d) { return tok(n, d); }); s = s.replace(MIX, function (m, pre, w, n, d) { return isNaN(n) || +n < +d ? pre + tok(n, d, w) : m; }); var g = 0, t; while (g++ < 8 && (t = s.replace(AUTO, function (m, pre, n, d) { return word(n) || word(d) ? m : pre + tok(n, d); })) !== s) s = t; return s; }
    return { has: has, html: html, text: text, plain: plain, say: say, put: put, tok: tok, parts: parts, esc: esc, auto: auto };
  })();
  var FR = window.G23Frac;
  /* Maths markup for the practice topics (g23/pk.js), on top of {{frac:N|D}}: x^{2} (raised), a_{n} (lowered) and √{50} or
     √[3]{8} (a root with its bar). They nest. Installed over G23Frac here, so strings without the markup are unchanged. */
  (function () {
    var HAS = /\^\{|_\{|√(\[[^\]]*\])?\{/, IN = /\{\{frac:([^{}]*)\}\}|\^\{([^{}]*)\}|_\{([^{}]*)\}|√(?:\[([^\]]*)\])?\{([^{}]*)\}/, PH = /\u0001(\d+)\u0002/g;
    var o = { has: FR.has, html: FR.html, text: FR.text, plain: FR.plain, say: FR.say };
    var SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '−': '⁻', '-': '⁻', '+': '⁺', 'n': 'ⁿ', 'x': 'ˣ', '(': '⁽', ')': '⁾' };
    function uni(t) { return String(t).split('').every(function (c) { return SUP[c]; }) ? String(t).split('').map(function (c) { return SUP[c]; }).join('') : '^(' + t + ')'; }
    function run(s) {
      var st = [], g = 0, m; s = String(s);
      function ex(t, k) { return String(t).replace(PH, function (_, i) { return st[+i][k]; }); }
      function add(h, w, p) { st.push({ h: h, s: w, p: p }); return '\u0001' + (st.length - 1) + '\u0002'; }
      while ((m = IN.exec(s)) && g++ < 200) {
        var r;
        if (m[1] != null) {
          var q = m[1].split('|'), w = q.length > 2 ? q[0].trim() : '', n = q.length > 2 ? q[1] : q[0], d = q.length > 2 ? q.slice(2).join('|') : (q[1] || '');
          var words = o.say('{{frac:' + (w ? ex(w, 's') + '|' : '') + ex(n, 's') + '|' + ex(d, 's') + '}}');
          var f = '<span class="g23-fr" aria-hidden="true"><span class="g23-fr-n">' + ex(n, 'h') + '</span><span class="g23-fr-d">' + ex(d, 'h') + '</span></span>', sr = '<span class="sr-only">' + words + '</span>';
          var np = ex(n, 'p').trim(), dp = ex(d, 'p').trim(), wr = function (t) { return /[\s+]/.test(t) ? '(' + t + ')' : t; };
          r = add(w ? '<span class="g23-mixed">' + sr + '<span aria-hidden="true">' + ex(w, 'h') + '</span>' + f + '</span>' : '<span class="g23-frw">' + sr + f + '</span>', words, (w ? ex(w, 'p') + ' ' : '') + wr(np) + '/' + wr(dp));
        } else if (m[2] != null) {
          var e = ex(m[2], 's'); r = add('<sup class="pk-sup">' + ex(m[2], 'h') + '</sup>', e === '2' ? ' squared' : e === '3' ? ' cubed' : ' to the power of ' + e, uni(ex(m[2], 'p')));
        } else if (m[3] != null) r = add('<sub class="pk-sub">' + ex(m[3], 'h') + '</sub>', ' sub ' + ex(m[3], 's'), ex(m[3], 'p'));
        else { var ix = m[4] || '', ip = ex(m[5], 'p'); r = add('<span class="pk-root">' + (ix ? '<sup class="pk-ix">' + ix + '</sup>' : '') + '<span class="pk-rs" aria-hidden="true">√</span><span class="sr-only">' + (ix === '3' ? 'cube root of ' : ix ? ix + 'th root of ' : 'square root of ') + '</span><span class="pk-rad">' + ex(m[5], 'h') + '</span></span>', (ix === '3' ? 'the cube root of ' : ix ? 'the ' + ix + 'th root of ' : 'the square root of ') + ex(m[5], 's'), (ix ? uni(ix) : '') + '√' + (/^[\w.]+$/.test(ip) && ip.length < 2 || /^\d+$/.test(ip) ? ip : '(' + ip + ')')); }
        s = s.slice(0, m.index) + r + s.slice(m.index + m[0].length);
      }
      return { h: ex(s, 'h'), s: ex(s, 's'), p: ex(s, 'p') };
    }
    FR.has = function (s) { return o.has(s) || (s != null && HAS.test(String(s))); };
    FR.html = function (s) { return s != null && HAS.test(String(s)) ? run(s).h : o.html(s); };
    FR.text = function (s) { return s != null && HAS.test(String(s)) ? run(FR.esc(s)).h : o.text(s); };
    FR.plain = function (s) { return s != null && HAS.test(String(s)) ? run(s).p : o.plain(s); };
    FR.put = function (n, s) { if (FR.has(s)) n.innerHTML = FR.text(s); else n.textContent = s == null ? '' : s; return n; };
    FR.say = function (s) { return s != null && HAS.test(String(s)) ? run(s).s : o.say(s); };
  })();
  var S = window.G23Store, P = window.G23Practice = window.G23Practice || {};
  function el(tag, a, kids) {
    var n = document.createElement(tag); a = a || {};
    // text: plain text, except that {{frac:N|D}} tokens become stacked fractions (the rest stays escaped); html: tokens render too
    Object.keys(a).forEach(function (k) { if (k === 'text') { if (a[k] != null) FR.put(n, a[k]); } else if (k === 'html') { if (a[k] != null) n.innerHTML = FR.html(a[k]); } else if (k.slice(0, 2) === 'on') n[k] = a[k]; else if (a[k] != null && a[k] !== false) n.setAttribute(k, a[k]); });
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  function gain(s) { return s < 50 ? 10 : s < 70 ? 7 : s < 90 ? 5 : 2; }
  function loss(s) { return s < 30 ? 3 : s < 60 ? 5 : s < 90 ? 7 : 9; }
  P.gain = gain; P.loss = loss;
  P.score = function (s, ok) { return ok ? Math.min(100, s + gain(s)) : Math.max(0, s - loss(s)); };
  P.skills = P.skills || {};
  P.register = function (k) { var meta = (window.G23_PRACTICE || []).filter(function (x) { return x.id === k.id; })[0] || {}; P.skills[k.id] = Object.assign({}, meta, k); };
  P.list = function (mod) { return (window.G23_PRACTICE || []).filter(function (x) { return !mod || x.module === mod; }).sort(function (a, b) { return (a.order || 0) - (b.order || 0); }); };
  P.modules = function () { var seen = {}, out = []; (window.G23_PRACTICE || []).forEach(function (x) { if (!seen[x.module]) { seen[x.module] = 1; out.push(x.module); } }); return out; };
  // a lesson module or a practice topic (g23/topics.js) by id
  P.info = function (id) { return (window.G23_BUILT || []).concat(window.G23_TOPICS || []).filter(function (b) { return b.id === id; })[0] || null; };
  // the scripts a skill needs: its module's kit and file, or the topic's single file
  P.srcs = function (m) { return m.topic ? ['g23/practice/topics/' + m.module + '.js'] : ['g23/practice/' + m.module + '/_kit.js', 'g23/practice/' + m.module + '/' + m.file + '.js']; };
  // load scripts one after another (the module kit, then skill files)
  P.load = function (srcs, done) { var i = 0; (function nx() { if (i >= srcs.length) return done(); var sc = document.createElement('script'); sc.src = srcs[i++] + '?v=' + (window.G23_PV || '1'); sc.onload = nx; sc.onerror = nx; document.head.appendChild(sc); })(); };

  var muted = false; try { muted = localStorage.getItem('g23.mute') === '1'; } catch (e) { }
  // symbols the browser voice would read literally: −, ×, ÷, = and a lone ? standing for a number
  function sayable(t) {
    return String(FR.say(t)).replace(/−/g, ' minus ').replace(/×/g, ' times ').replace(/÷/g, ' divided by ')
      .replace(/(^|\s)\?(?=\s|$|[.,])/g, '$1what number').replace(/\s=\s/g, ' equals ');
  }
  P.sayable = sayable;
  // a question with autoFrac: true also has its plain slash fractions (3/4, 2/(x + 1)) drawn stacked in the question,
  // choices, miss message, worked steps, tip and whiteboard (G23Frac.auto); q.choices and q.say stay plain
  function AF(q, s) { return q && q.autoFrac && typeof s === 'string' ? FR.auto(s, q.autoFrac) : s; }
  // the same for an HTML string (choicesHtml, eq): only the text between tags is changed
  function AFH(q, h) { return q && q.autoFrac && typeof h === 'string' ? tagSafe(h, function (p) { return FR.auto(p, q.autoFrac); }) : h; }
  // apply fn to the text between tags, never to tags, attributes or anything inside an <svg> (SVG text cannot hold HTML)
  function tagSafe(h, fn) { var svg = 0; return h.split(/(<[^>]*>)/).map(function (p, i) { if (i % 2) { if (/^<svg\b/i.test(p)) svg++; else if (/^<\/svg/i.test(p)) svg = Math.max(0, svg - 1); return p; } return svg ? p : fn(p); }).join(''); }
  P.autoFrac = AF;
  // a kit can turn autoFrac on for every question of its module: G23Practice.autoFracMods['g5-frac-add'] = true
  P.autoFracMods = P.autoFracMods || {};
  function modFrac(q, K) { if (q && q.autoFrac == null && K && P.autoFracMods[K.module]) q.autoFrac = P.autoFracMods[K.module]; return q; }
  P.modFrac = modFrac;
  // whole numbers of 5 digits or more get thousands separators in the miss message (43,225); 4 digits stay plain (2026)
  function grp(n) { var s = String(n); return /^\d{5,}$/.test(s) ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : s; }
  function speak(t) { if (muted || !window.speechSynthesis) return; try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(sayable(t)); u.rate = 0.92; u.lang = 'en-GB'; speechSynthesis.speak(u); } catch (e) { } }

  // topics: when a screen is taller than the window, figures and the board shrink a step at a time (to 45%), then the text tightens
  P.fit = function (card) {
    var root = document.documentElement, busy = false;
    function over() { return root.scrollHeight - innerHeight > 0; }
    function run() { busy = false; var f = 1; card.classList.remove('tight'); root.style.setProperty('--fit', 1); while (over() && f > 0.45) { f = Math.round((f - 0.07) * 100) / 100; root.style.setProperty('--fit', f); } if (over()) card.classList.add('tight'); obs.takeRecords(); }
    var obs = new MutationObserver(function () { if (!busy) { busy = true; requestAnimationFrame(run); } }); obs.observe(card, { childList: true, subtree: true }); window.addEventListener('resize', run);
  };
    P.figLine = function (f, K) {
      var L = G23Line({ start: f.start, max: f.max || K.lineMax || 100, jumps: K.jumps || [10, 1], zoom: true, hideValue: !!f.hideEnd, noMerge: !!f.hideEnd }), hops = f.hops;
      if (!hops) { var diff = f.to - f.start, sg = diff < 0 ? -1 : 1, n = Math.abs(diff), big = (f.max || K.lineMax || 100) > 200; hops = []; if (big) { for (var hh = Math.floor(n / 100); hh > 0; hh--) hops.push(100 * sg); n %= 100; } for (var t = Math.floor(n / 10); t > 0; t--) hops.push(10 * sg); for (var o = n % 10; o > 0; o--) hops.push(sg); }
      L.show(hops); L.lock(); L.node.classList.add('pr-static'); if (f.hideEnd) L.node.classList.add('pr-hideend');
      return L.node;
    };
  // how a question and an answer read in the teacher's views
  P.shown = function (q, v) { return q.show ? String(FR.plain(q.show(v))) : q.input === 'choice' ? String(FR.plain(q.choices[v])) : v < 0 ? '−' + grp(-v) : grp(v); };
  P.qtext = function (q) { var m = q.raw && q.raw.math != null ? String(q.raw.math) : q.eq && q.showEq !== false && !/story|compare/.test(q.kind || '') ? q.eq.join(' ') : ''; return (FR.plain(q.text) + (m && String(q.text).indexOf(m) < 0 ? '  ' + FR.plain(m.replace(/<[^>]*>/g, ' ')) : '')).replace(/\s+/g, ' ').trim().slice(0, 220); };
  P.run = function (app) {
    var q0 = new URLSearchParams(location.search), me = S.me();
    q0goal = q0.get('goal') || '';
    // teacher preview from the dashboard (?preview=1): a stand-in student whose scores stay under the id 'preview'
    if (!me && q0.get('preview')) me = { sid: 'preview', name: 'Teacher preview', pic: '👩‍🏫', cls: '' };
    if (!me) { location.href = 'g23.html'; return; }
    if (q0.get('review')) return reviewPage(app, me);
    if (q0.get('awards')) return awardsPage(app, me);
    if (q0.get('quiz') || q0.get('level')) return G23Check.run(app, me, q0, el);
    if (q0.get('mod') && !q0.get('s')) return listPage(app, q0.get('mod'), me);
    if (!q0.get('s')) return gradePage(app, q0.get('grade') || String((S.cls(me.cls) || {}).grade || '2'), me);
    var id = q0.get('s') || 'sub-2d', meta = P.list().filter(function (x) { return x.id === id; })[0];
    if (!meta) { app.appendChild(el('p', { text: 'That practice skill is not ready yet.' })); return; }
    P.load(P.srcs(meta), function () { runSkill(app, id, me); });
  };
  // spaced review (g23/review.js): this student's practice skills for their grade, and the ones due today
  function myIds(me) { var c = S.cls(me.cls) || {}; return P.list().filter(function (x) { return !c.grade || !x.grade || x.grade === c.grade; }).map(function (x) { return x.id; }); }
  function getter(me) { return function (sid) { return S.practice(me.sid, sid); }; }
  P.dueToday = function (me) { return window.G23Review ? G23Review.today(myIds(me), getter(me), Date.now()) : []; };
  function reviewBanner(me) {
    var due = P.dueToday(me); if (!due.length) return null;
    return el('a', { 'class': 'pr-review', href: 'g23-practice.html?review=1' }, [el('b', { text: '🔁 Quick review' }), el('span', { text: due.length + (due.length === 1 ? ' question' : ' questions') + ' on skills you learned earlier. Keeps them fresh.' }), el('span', { 'class': 'pr-review-go', text: 'Start ➜' })]);
  }
  function reviewPage(app, me) {
    var due = P.dueToday(me);
    if (!due.length) { app.appendChild(el('section', { 'class': 'g23-card pr-done' }, [el('div', { 'class': 'pr-medal', text: '✅' }), el('h2', { text: 'Nothing to review today' }), el('p', { text: 'Skills you have learned come back for a quick check after 1, 3, 7, 14 and 30 days.' }), el('a', { 'class': 'g23-go', href: 'g23.html', text: 'Back to my work' })])); return; }
    var files = [], seen = {};
    due.forEach(function (sid) { var m = P.list().filter(function (x) { return x.id === sid; })[0]; if (!m) return; P.srcs(m).forEach(function (f) { if (!seen[f]) { seen[f] = 1; files.push(f); } }); });
    P.load(files, function () { runSkill(app, due[0], me, { queue: due.slice() }); });
  }
  // every topic of a grade, by strand, with its skills and this student's scores: the way into Practice to 100
  P.catalog = function (grade) {
    var by = {}, order = [], G = P.list().filter(function (x) { return String(x.grade) === String(grade); });
    G.forEach(function (x) { var i = P.info(x.module) || { title: x.module, strand: 'More practice', icon: '🎯' }, s = i.strand || 'More practice'; if (!by[s]) { by[s] = { strand: s, topics: [], seen: {} }; order.push(by[s]); } if (!by[s].seen[x.module]) { by[s].seen[x.module] = { id: x.module, info: i, skills: [] }; by[s].topics.push(by[s].seen[x.module]); } by[s].seen[x.module].skills.push(x); });
    order.forEach(function (s) { s.topics.sort(function (a, b) { return String(a.info.standard).localeCompare(String(b.info.standard), undefined, { numeric: true }); }); s.topics.forEach(function (t) { t.skills.sort(function (a, b) { return (a.order || 0) - (b.order || 0); }); }); });
    return order;
  };
  // every skill this student has taken to 100, with a certificate to print
  function awardsPage(app, me) {
    document.title = 'My awards'; document.body.classList.add('aw'); var won = P.list().map(function (x) { return { x: x, r: S.practice(me.sid, x.id) }; }).filter(function (o) { return o.r && (o.r.best >= 100 || o.r.score >= 100); }).sort(function (a, b) { return (b.r.last || 0) - (a.r.last || 0); }), n = won.length, next = [1, 5, 10, 25, 50, 100, 200, 400].filter(function (k) { return k > n; })[0];
    var fmt = function (t) { return new Date(t || Date.now()).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); };
    app.appendChild(el('header', { 'class': 'pr-head' }, [el('div', { 'class': 'pr-title' }, [el('a', { href: 'g23.html', 'class': 'g23-link', text: '← My work' }), el('h1', { text: 'My awards' }), el('span', { 'class': 'pr-kicker', text: me.pic + ' ' + me.name })])]));
    app.appendChild(el('section', { 'class': 'g23-card aw-top' }, [el('p', { 'class': 'aw-n', text: String(n) }), el('p', { text: n === 1 ? 'skill at 100' : 'skills at 100' }), next ? el('p', { 'class': 'pr-listhint', text: (next - n) + ' more to reach ' + next + '.' }) : null, n ? el('button', { type: 'button', 'class': 'g23-go', text: 'Print my certificate', onclick: function () { print(); } }) : el('a', { 'class': 'g23-go', href: 'g23-practice.html', text: 'Choose a skill ➜' })]));
    if (n) app.appendChild(el('section', { 'class': 'aw-list' }, [el('ul', {}, won.map(function (o) { return el('li', {}, [el('span', { text: '🏅 ' + (o.x.id === o.x.module ? (P.info(o.x.module) || {}).title + ': mixed review' : o.x.title) }), el('small', { text: 'Grade ' + o.x.grade + ' · ' + fmt(o.r.last) })]); }))]));
    if (n) app.appendChild(el('section', { 'class': 'aw-cert' }, [el('p', { text: 'Sandy Flats Maths' }), el('h2', { text: 'Certificate of practice' }), el('p', { text: 'This certificate is for' }), el('b', { text: me.name }), el('p', { text: 'who practised with care and took ' + n + (n === 1 ? ' skill' : ' skills') + ' to 100.' }), el('p', { 'class': 'aw-s', text: won.slice(0, 8).map(function (o) { return o.x.id === o.x.module ? (P.info(o.x.module) || {}).title : o.x.title; }).join(' · ') + (n > 8 ? ' and ' + (n - 8) + ' more' : '') }), el('p', { 'class': 'aw-d', text: fmt() })]));
  }
  function gradePage(app, grade, me) {
    var grades = []; P.list().forEach(function (x) { if (x.grade && grades.indexOf(String(x.grade)) < 0) grades.push(String(x.grade)); }); grades.sort(function (a, b) { return a - b; }); if (grades.indexOf(grade) < 0) grade = grades[0];
    document.title = 'Grade ' + grade + ' practice'; if (+grade >= 6) document.body.classList.add('g23-older'); document.body.classList.add('pg');
    var cat = P.catalog(grade), n = 0, gold = 0, pv = me.sid === 'preview' ? '&preview=1' : ''; cat.forEach(function (s) { s.topics.forEach(function (t) { t.skills.forEach(function (x) { n++; var r = S.practice(me.sid, x.id); if (r && (r.best >= 100 || r.score >= 100)) gold++; }); }); });
    app.appendChild(el('header', { 'class': 'pr-head' }, [el('div', { 'class': 'pr-title' }, [el('a', { href: 'g23.html', 'class': 'g23-link', text: '← My work' }), el('h1', { text: 'Grade ' + grade + ' practice' }), el('span', { 'class': 'pr-kicker', text: me.pic + ' ' + me.name + ' · ' + n + ' skills · 🏅 ' + gold + ' at 100' })])]));
    var rb = reviewBanner(me); if (rb) app.appendChild(rb);
    var find = el('input', { type: 'search', 'class': 'pg-find', placeholder: 'Find a skill in Grade ' + grade, 'aria-label': 'Find a skill in Grade ' + grade });
    app.appendChild(el('div', { 'class': 'pg-bar' }, [el('nav', { 'class': 'pg-grades', 'aria-label': 'Grade' }, grades.map(function (g) { return el('a', { href: 'g23-practice.html?grade=' + g + pv, 'aria-current': g === grade ? 'page' : null, 'aria-label': 'Grade ' + g, text: g }); })), find]));
    var nav = el('nav', { 'class': 'pg-strands', 'aria-label': 'Strands' }), body = el('div', { 'class': 'pg-body' }), none = el('p', { 'class': 'pr-listhint', text: 'No skill matches that search in Grade ' + grade + '.', hidden: 'hidden' }), rows = [];
    cat.forEach(function (s, si) {
      nav.appendChild(el('a', { href: '#s' + si, text: s.strand }));
      var sec = el('section', { 'class': 'pg-strand', id: 's' + si }, [el('h2', { text: s.strand })]), grid = el('div', { 'class': 'pg-topics' }); sec.appendChild(grid); body.appendChild(sec);
      s.topics.forEach(function (t) {
        var done = 0, going = false, ol = el('ol', {}, t.skills.map(function (x) {
          var r = S.practice(me.sid, x.id), sc = r ? r.score : 0; if (sc >= 100) done++; if (r) going = true;
          var li = el('li', {}, [el('a', { href: 'g23-practice.html?s=' + x.id + pv }, [el('span', { 'class': 'pg-t', text: x.title }), el('span', { 'class': 'pg-sc' + (sc >= 100 ? ' gold' : r ? ' on' : ''), text: sc >= 100 ? '🏅' : r ? String(sc) : '' })])]);
          rows.push({ li: li, txt: (x.title + ' ' + (x.blurb || '') + ' ' + t.info.title + ' ' + t.info.standard).toLowerCase() }); return li; }));
        grid.appendChild(el('article', { 'class': 'pg-topic' }, [el('header', {}, [el('span', { 'class': 'pg-ic', 'aria-hidden': 'true', text: t.info.icon || '🎯' }), el('h3', {}, [el('a', { href: 'g23-practice.html?mod=' + t.id + pv, text: t.info.title })]), el('small', { text: t.info.standard + (going ? ' · ' + done + ' of ' + t.skills.length + ' at 100' : '') })]), ol]));
      });
    });
    find.oninput = function () { var q = find.value.trim().toLowerCase(), any = false; rows.forEach(function (r) { r.li.hidden = !!q && q.split(/\s+/).some(function (w) { return r.txt.indexOf(w) < 0; }); if (!r.li.hidden) any = true; }); [].forEach.call(body.querySelectorAll('.pg-topic,.pg-strand'), function (b) { b.hidden = !b.querySelector('li:not([hidden])'); }); none.hidden = any; };
    app.appendChild(nav); app.appendChild(none); app.appendChild(body);
  }
  // the module's skills, with this student's score on each
  function listPage(app, mod, me) {
    var items = P.list(mod), info = P.info(mod) || { title: mod, icon: '🎯' };
    document.title = 'Practice to 100: ' + info.title;
    app.appendChild(el('header', { 'class': 'pr-head' }, [el('div', { 'class': 'pr-title' }, [el('a', { href: 'g23-practice.html' + (info.grade ? '?grade=' + info.grade : ''), 'class': 'g23-link', text: '← All ' + (info.grade ? 'Grade ' + info.grade + ' ' : '') + 'practice' }), el('h1', { text: info.icon + ' ' + info.title }), el('span', { 'class': 'pr-kicker', text: me.pic + ' ' + me.name + ' · Practice to 100' })])]));
    var list = el('ol', { 'class': 'pr-list' });
    items.forEach(function (x, i) {
      var r = S.practice(me.sid, x.id), sc = r ? r.score : 0;
      list.appendChild(el('li', {}, [el('a', { 'class': 'pr-item' + (sc >= 100 ? ' done' : r ? ' going' : ''), href: 'g23-practice.html?s=' + x.id }, [
        el('span', { 'class': 'pr-inum', text: String(i + 1) }),
        el('span', { 'class': 'pr-iname' }, [el('b', { text: x.title + (r && r.rv && r.rv.due <= Date.now() ? ' 🔁' : '') }), x.blurb ? el('small', { text: x.blurb }) : null]),
        el('span', { 'class': 'pr-iscore' }, [el('span', { 'class': 'pr-ibar' }, [el('i', { style: 'width:' + sc + '%' })]), el('b', { text: sc >= 100 ? '🏅 100' : r ? String(sc) : '–' })])])]));
    });
    var rb = reviewBanner(me); if (rb) app.appendChild(rb);
    app.appendChild(el('section', { 'class': 'g23-card pr-listcard' }, [el('p', { 'class': 'pr-listhint', text: 'Pick a skill. Answer questions to grow your score to 100.' }), list]));
  }
  var q0goal = '';
  function runSkill(app, id, me, opts) {
    opts = opts || {}; var queue = opts.queue || null, reviewing = !!queue, revTotal = queue ? queue.length : 0, revDone = 0, revRight = 0, pendingStuck = null;
    var K = P.skills[id];
    if (!K) { app.appendChild(el('p', { text: 'That practice skill is not ready yet.' })); return; }
    function load(sid) { return S.practice(me.sid, sid) || { score: 0, best: 0, answered: 0, right: 0, ms: 0, tags: {}, recent: [], started: Date.now() }; }
    var rec = load(id);
    var R = Math.random, cur = null, shownAt = 0, sessionStart = Date.now(), sessionQ = 0, screenId = 0;
    document.title = reviewing ? 'Quick review' : 'Practice: ' + K.title;
    if (+K.grade >= 6) document.body.classList.add('g23-older');
    if (K.topic) document.body.classList.add('pk');

    // header
    var scoreNum = el('b', { 'class': 'pr-num' }), fill = el('i', { 'class': 'pr-fill' }), stats = el('small', { 'class': 'pr-stats' });
    var sndBtn = el('button', { type: 'button', 'class': 'g23-tool', 'aria-label': 'Sound on or off', text: muted ? '🔇' : '🔊', onclick: function () { muted = !muted; try { localStorage.setItem('g23.mute', muted ? '1' : '0'); } catch (e) { } this.textContent = muted ? '🔇' : '🔊'; if (muted && window.speechSynthesis) speechSynthesis.cancel(); } });
    app.appendChild(el('header', { 'class': 'pr-head' }, [
      reviewing ? el('div', { 'class': 'pr-title' }, [el('a', { href: 'g23.html', 'class': 'g23-link', text: '← My work' }), el('h1', { text: '🔁 Quick review' }), el('span', { 'class': 'pr-kicker', text: me.pic + ' ' + me.name + ' · skills you learned earlier' })])
      : el('div', { 'class': 'pr-title' }, [el('a', { href: 'g23-practice.html?mod=' + K.module, 'class': 'g23-link', text: '← All ' + (P.info(K.module) || { title: 'skills' }).title.toLowerCase() + ' skills' }), el('h1', { text: (K.icon || '🎯') + ' ' + K.title }), el('span', { 'class': 'pr-kicker', text: me.pic + ' ' + me.name + ' · Practice to 100' })]),
      sndBtn]));
    var meter = el('section', { 'class': 'pr-meter', 'aria-label': 'Practice score' }, [
      el('div', { 'class': 'pr-scorebox' }, [el('span', { text: 'Score' }), scoreNum]),
      el('div', { 'class': 'pr-barwrap' }, [el('div', { 'class': 'pr-bar' }, [fill, el('span', { 'class': 'pr-gold', title: 'Gold zone: 90 to 100' })]), el('div', { 'class': 'pr-ticks', html: '<span>0</span><span>50</span><span class="g">🏅 90</span><span>100</span>' }), stats])]);
    // a practice goal from the teacher (?goal=<id>): a target line on the bar, and a mark once it is reached
    var goal = reviewing ? null : (S.practiceAssignments ? S.practiceAssignments().filter(function (g) { return g.id === q0goal && g.skills.indexOf(id) >= 0; })[0] : null), goalBar = null;
    if (goal) { goalBar = el('span', { 'class': 'pr-target', style: 'left:' + goal.target + '%', title: 'Your goal: ' + goal.target }); meter.querySelector('.pr-bar').appendChild(goalBar); meter.classList.add('pr-goalmeter'); }
    app.appendChild(meter);
    var card = el('section', { 'class': 'g23-card pr-card' }); app.appendChild(card); if (K.topic) P.fit(card);
    // a double-click on "Got it" or Check must not answer the next question: the second click of a double-click (e.detail > 1) on a new screen is ignored
    var drawnAt = 0;
    ['click', 'pointerup', 'dblclick'].forEach(function (ev) { card.addEventListener(ev, function (e) { if (Date.now() - drawnAt < 700 && (e.type === 'dblclick' || e.detail > 1)) { e.stopPropagation(); e.preventDefault(); } }, true); });

    if (reviewing) meter.classList.add('pr-revmeter');
    function paintMeter(bump) {
      if (reviewing) { scoreNum.textContent = Math.min(revDone + 1, revTotal) + '/' + revTotal; fill.style.width = (100 * revDone / revTotal) + '%'; stats.textContent = (K.title || '') + ' · review answers never change your scores'; return; }
      scoreNum.textContent = rec.score; fill.style.width = rec.score + '%';
      meter.classList.toggle('gold', rec.score >= 90);
      var mins = Math.round((Date.now() - sessionStart) / 60000);
      stats.textContent = sessionQ + (sessionQ === 1 ? ' question' : ' questions') + ' today · ' + mins + ' min';
      if (goal) {
        var reached = S.goalReached(goal, me.sid, id);
        if (!reached && rec.score >= goal.target) { S.goalMark(goal.id, me.sid, id); reached = true; }
        meter.classList.toggle('pr-goalmet', reached);
        if (!reached) stats.textContent = '🎯 Goal ' + goal.target + ' · ' + stats.textContent;
        else {
          var nxt = goal.skills.filter(function (k) { return !S.goalReached(goal, me.sid, k); })[0], nm = nxt && (P.list().filter(function (x) { return x.id === nxt; })[0] || {}).title;
          stats.textContent = '';
          stats.appendChild(el('b', { 'class': 'pr-goalok', text: '✓ Goal reached ' }));
          stats.appendChild(nxt ? el('a', { href: 'g23-practice.html?s=' + nxt + '&goal=' + goal.id, text: 'Next: ' + (nm || 'skill') + ' ➜' }) : el('a', { href: 'g23.html', text: 'All goals done ➜' }));
        }
      }
      if (bump) { scoreNum.classList.remove('up', 'down'); void scoreNum.offsetWidth; scoreNum.classList.add(bump); }
    }
    function save() { S.savePractice(me.sid, id, rec); }
    // a locked number line showing jumps: { start, to } (tens then ones) or { start, hops: [...] }
    function figLine(f) { return P.figLine(f, K); }

    // two wrong answers in a row: the whiteboard opens by itself before the next question (once per run of misses)
    function next() {
      if (reviewing) {
        if (!queue.length) return reviewDone();
        id = queue.shift(); K = P.skills[id]; rec = load(id);
        if (!K) return next();
        cur = K.make(G23Review.reviewScore(rec), R, rec.recent.slice(0, 12).map(function (r) { return r.key; })); modFrac(cur, K);
        shownAt = Date.now(); cur.boarded = false; return render();
      }
      if (pendingStuck) return stuckOffer();
      if (rec.score >= 100) return finished();
      cur = K.make(rec.score, R, rec.recent.slice(0, 12).map(function (r) { return r.key; })); modFrac(cur, K);
      shownAt = Date.now(); cur.boarded = false;
      if (K.board && (rec.wrongRun || 0) >= 2 && !rec.boardedRun) { rec.boardedRun = true; save(); return openBoard(true); }
      render();
    }
    // stuck: 8 answers without a new high under 70 (g23/review.js) offers an earlier skill once
    function stuckOffer() {
      var off = pendingStuck; pendingStuck = null; var m = P.list().filter(function (x) { return x.id === off; })[0];
      if (!m) return next();
      screenId++; drawnAt = Date.now(); card.innerHTML = ''; card.classList.remove('has-tool', 'no-left', 'has-fig');
      card.appendChild(el('div', { 'class': 'pr-stuck' }, [el('h2', { text: 'This one is tricky right now' }), el('p', { text: 'A few questions on an earlier skill often help: ' + m.title + '. Then come back here.' }),
        el('div', { 'class': 'g23-nextrow' }, [el('a', { 'class': 'g23-go', href: 'g23-practice.html?s=' + m.id, text: 'Try ' + m.title + ' ➜' }), el('button', { type: 'button', 'class': 'g23-link', text: 'Keep going here', onclick: next })])]));
      speak('This one is tricky right now. A few questions on ' + m.title + ' often help.');
    }
    function reviewDone() {
      card.innerHTML = ''; revDone = revTotal; paintMeter();
      var dueNow = P.dueToday(me);
      card.appendChild(el('div', { 'class': 'pr-done' }, [el('div', { 'class': 'pr-medal', text: revRight === revTotal ? '🌟' : '✅' }), el('h2', { text: 'Review done' }),
        el('p', { text: revRight + ' of ' + revTotal + ' right. ' + (revRight === revTotal ? 'These skills will come back later, after a longer gap.' : 'The ones you missed come back tomorrow.') }),
        el('div', { 'class': 'g23-nextrow' }, [el('a', { 'class': 'g23-go', href: 'g23.html', text: 'Back to my work' }), dueNow.length ? el('a', { 'class': 'g23-link', href: 'g23-practice.html?review=1', text: 'Review more' }) : null])]));
      speak('Review done.');
    }
    function openBoard(auto) {
      screenId++; drawnAt = Date.now(); var B = K.board(cur, R); cur.boarded = true; rec.boards = (rec.boards || 0) + 1; save();
      if (cur.autoFrac || B.autoFrac) { var aq = { autoFrac: B.autoFrac || cur.autoFrac }; B.title = AF(aq, B.title); B.steps.forEach(function (s) { s.say = AF(aq, s.say); (s.ink || []).forEach(function (k) { if (k.t === 'text') k.txt = AF(aq, k.txt); }); }); }
      card.innerHTML = ''; card.classList.remove('has-tool', 'no-left', 'has-fig');
      if (auto) card.appendChild(el('p', { 'class': 'wb-intro', text: 'Those were tricky. Let’s watch one together first.' }));
      var W = (B.lines ? G23PK.board : G23Board)({ title: B.title, steps: B.steps, lines: B.lines, fig: B.fig, el: el, speak: speak, onDone: render });
      card.appendChild(W.node);
      card.appendChild(el('div', { 'class': 'wb-skip' }, [el('button', { type: 'button', 'class': 'g23-link', text: 'Skip to my question', onclick: render })]));
      W.start();
    }
    function render() {
      screenId++; drawnAt = Date.now(); card.innerHTML = ''; card.classList.remove('has-tool', 'no-left', 'has-fig');
      var sayBtn = el('button', { type: 'button', 'class': 'g23-replay', 'aria-label': 'Hear it again', text: '🔊', onclick: function () { speak(cur.say); } });
      var wbBtn = K.board ? el('button', { type: 'button', 'class': 'pr-wbbtn', text: '📋 Show me an example', onclick: function () { openBoard(false); } }) : null;
      card.appendChild(el('div', { 'class': 'g23-sayrow' }, [sayBtn, el('p', { 'class': 'g23-say', text: AF(cur, cur.text) }), wbBtn]));
      var left = el('div', { 'class': 'pr-left' }), right = el('div', { 'class': 'pr-right' });
      card.appendChild(el('div', { 'class': 'pr-body' }, [left, right]));
      // story and comparison questions don't show the equation: choosing the operation is part of the work
      if (cur.eq && !/story|compare/.test(cur.kind || '') && cur.showEq !== false) right.appendChild(el('div', { 'class': 'g23-eq', html: cur.eq.map(function (x) { return AFH(cur, String(x)).replace('?', '<span class="g23-qm">?</span>'); }).join(' ') }));
      // a picture the question is about: number-line jumps to read (fig.line), or a node the skill builds (fig.node())
      if (cur.fig) { var fg = cur.fig.line ? figLine(cur.fig.line) : cur.fig.node ? cur.fig.node() : null; if (fg) { left.appendChild(fg); card.classList.add('has-fig'); } }
      // tools
      var area = el('div', { 'class': 'g23-toolarea pr-area' }), bt = null, line = null, used = [];
      function show(node, name) { area.innerHTML = ''; area.appendChild(node); if (used.indexOf(name) < 0) used.push(name); card.classList.add('has-tool'); }
      var row = el('div', { 'class': 'g23-toolrow' }); cur.tools = cur.tools || [];
      if (cur.tools.indexOf('blocks') >= 0) row.appendChild(el('button', { type: 'button', 'class': 'g23-toolbtn', text: '🧱 Use blocks', onclick: function () { if (!bt) bt = G23BT(cur.blocks || (cur.op === '+' ? { skin: 'blocks', h: Math.floor((cur.a % 1000) / 100) + Math.floor((cur.b % 1000) / 100), t: Math.floor(cur.a / 10) % 10 + Math.floor(cur.b / 10) % 10, o: cur.a % 10 + cur.b % 10, readout: 'digits', allow: { add: false, remove: false, pack: true, unpack: true } } : { skin: 'blocks', h: Math.floor(cur.a / 100), t: Math.floor(cur.a / 10) % 10, o: cur.a % 10, readout: 'digits', allow: { add: false, remove: true, pack: false, unpack: true } })); show(bt.node, 'blocks'); } }));
      if (cur.tools.indexOf('line') >= 0) row.appendChild(el('button', { type: 'button', 'class': 'g23-toolbtn', text: '📏 Use a number line', onclick: function () { if (!line) line = G23Line({ start: cur.lineStart != null ? cur.lineStart : cur.kind === 'missing' && cur.eq && cur.eq[0] === '?' ? cur.eq[4] : cur.a, max: K.lineMax, jumps: K.jumps }); show(line.node, 'line'); } }));
      if (row.children.length) right.appendChild(row); if (cur.tools.length) left.appendChild(area);
      if (!cur.fig && !cur.tools.length) card.classList.add('no-left');
      // the answer: a dial for numbers, or choices (tap one, then Check)
      var d, picked = null, done = false, chk = el('button', { type: 'button', 'class': 'g23-check', text: '✓ Check' }), fb = el('div', { 'class': 'g23-fb', role: 'status' });
      if (cur.input === 'choice') {
        var ch = el('div', { 'class': 'g23-choices pr-choices' + (!cur.pics && cur.choices.some(function (c) { return String(FR.plain(c)).length > 14; }) ? ' long' : '') + (cur.pics ? ' pics' : ''), role: 'group', 'aria-label': 'Choices' });
        var btns = cur.choices.map(function (c, i) { var b = el('button', { type: 'button', 'class': 'g23-choice', 'aria-pressed': 'false', text: cur.choicesHtml ? null : AF(cur, String(c)), html: cur.choicesHtml ? AFH(cur, cur.choicesHtml[i]) : null, 'aria-label': cur.choicesHtml ? String(c) : null, onclick: function () { if (done) return; picked = i; btns.forEach(function (x, j) { x.setAttribute('aria-pressed', j === i ? 'true' : 'false'); x.classList.toggle('picked', j === i); }); chk.disabled = false; } }); ch.appendChild(b); return b; });
        d = { node: ch, get: function () { return picked; }, lock: function () { done = true; btns.forEach(function (b) { b.disabled = true; }); } };
        chk.disabled = true;
      } else if (cur.input === 'type') d = G23PK.field(cur, el, function () { chk.click(); });
      else d = G23Dial({ places: cur.places || ['t', 'o'], signed: !!cur.signed, labels: cur.dialLabels });
      right.appendChild(d.node); right.appendChild(el('div', { 'class': 'g23-checkrow' }, [chk])); right.appendChild(fb);
      chk.onclick = function () {
        var v = d.get(); if (v === null) return;
        if (cur.input === 'type') { var hold = cur.hold && cur.hold(v); if (hold) { fb.className = 'g23-fb'; fb.textContent = hold; return; } }
        var ok = cur.check(v), tag = ok ? null : cur.detect(v), before = rec.score, now = Date.now();
        chk.disabled = true; d.lock(); if (wbBtn) wbBtn.disabled = true; if (bt) bt.lock && bt.lock(); if (line) line.lock();
        if (reviewing) { // review answers move the review schedule only, never the score
          G23Review.reviewed(rec, ok, now); G23Review.markReviewedToday(rec, now); if (tag) rec.tags[tag] = (rec.tags[tag] || 0) + 1;
          rec.recent.unshift({ key: cur.key, kind: cur.kind, level: cur.level, v: v, ans: cur.ans, ok: ok, tag: tag, review: true, at: now, from: before, to: before });
          rec.recent = rec.recent.slice(0, 40); save(); revDone++; if (ok) revRight++; paintMeter();
          if (ok) { fb.className = 'g23-fb yes'; fb.textContent = 'Yes! Still remembered.'; speak('Yes!'); var tk = ++screenId; setTimeout(function () { if (tk === screenId) next(); }, 1100); }
          else explain(v, tag, before);
          return;
        }
        rec.score = P.score(rec.score, ok); rec.best = Math.max(rec.best, rec.score); rec.answered++; sessionQ++; if (ok) rec.right++;
        var ms = Date.now() - shownAt; rec.ms += Math.min(ms, 180000);
        if (tag) rec.tags[tag] = (rec.tags[tag] || 0) + 1;
        if (ok) { rec.wrongRun = 0; rec.boardedRun = false; } else rec.wrongRun = (rec.wrongRun || 0) + 1;
        rec.recent.unshift({ key: cur.key, kind: cur.kind, level: cur.level, v: v, ans: cur.ans, ok: ok, tag: tag, tools: used.slice(), board: !!cur.boarded, ms: ms, at: Date.now(), from: before, to: rec.score });
        // the words of the question and both answers, kept for the teacher (all recent misses; the last 6 right ones)
        rec.recent[0].t = P.qtext(cur); rec.recent[0].sv = P.shown(cur, v); rec.recent[0].sa = P.shown(cur, cur.ans); if (cur.fig) rec.recent[0].pic = 1;
        rec.recent = rec.recent.slice(0, 40); rec.recent.forEach(function (r, i) { if (r.ok && i > 5) { delete r.t; delete r.sv; delete r.sa; } }); rec.last = Date.now();
        if (S.logPractice) S.logPractice(me.sid, id, ok, Math.min(ms, 180000)); if (S.setLive) S.setLive(me.sid, { skill: id, score: rec.score, ok: ok, run: rec.wrongRun || 0, last: rec.recent.slice(0, 5).map(function (r) { return r.ok ? 1 : 0; }) });
        if (window.G23Review) { var rv = G23Review.afterAnswer(rec, id, ok, now, function (sid) { return S.practice(me.sid, sid); }, function (sid, r) { S.savePractice(me.sid, sid, r); }); if (rv.stuck && rv.stuck.offer) pendingStuck = rv.stuck.offer; }
        save(); paintMeter(ok ? 'up' : 'down');
        if (ok) {
          fb.className = 'g23-fb yes'; fb.textContent = ['Yes! That’s it.', 'Great work!', 'Correct!', 'Well done!'][rec.answered % 4] + ' +' + (rec.score - before);
          speak('Yes!'); var token = ++screenId; setTimeout(function () { if (token === screenId) next(); }, 1100);
        } else explain(v, tag, before);
      };
      if (!reviewing && S.setLive) S.setLive(me.sid, { skill: id, score: rec.score, q: P.qtext(cur), last: (rec.recent || []).slice(0, 5).map(function (r) { return r.ok ? 1 : 0; }) });
      paintMeter(); speak(cur.say);
    }

    function explain(v, tag, before) {
      var q = cur; drawnAt = Date.now(); card.innerHTML = ''; card.classList.remove('has-tool', 'no-left', 'has-fig');
      // q.show(x), if a skill gives one, formats its own answers (e.g. a decimal entered on the dial as 45 shows as 0.45)
      var shown = function (x) { return q.show ? q.show(x) : q.input === 'choice' ? '“' + q.choices[x] + '”' : x < 0 ? '−' + grp(-x) : grp(x); };
      // when choicesHtml draws fractions (the choices are kept as spoken text), the message shows them as drawn; otherwise plain text as before
      var fracH = function (h) { return h != null && !/<(svg|img|canvas)/i.test(h) && /\{\{frac:|g23-fr|rx-f|fr-frac/.test(h); };
      var drawn = q.input === 'choice' && q.choicesHtml && !q.show && fracH(AFH(q, q.choicesHtml[v])) && fracH(AFH(q, q.choicesHtml[q.ans]));
      var shownH = function (x) { return '“<span class="pr-inchoice">' + FR.html(AFH(q, q.choicesHtml[x])) + '</span>”'; };
      card.appendChild(el('div', { 'class': 'g23-sayrow' }, [drawn ? el('p', { 'class': 'g23-say pr-no', html: 'Not quite. You answered ' + shownH(v) + '. The answer is ' + shownH(q.ans) + '.' }) : el('p', { 'class': 'g23-say pr-no', text: AF(q, 'Not quite. You answered ' + shown(v) + '. The answer is ' + shown(q.ans) + '.') })]));
      var left = el('div', { 'class': 'pr-left' }), right = el('div', { 'class': 'pr-right pr-why' });
      card.appendChild(el('div', { 'class': 'pr-body' }, [left, right]));
      if (q.explain.fig) left.appendChild(q.explain.fig.line ? figLine(q.explain.fig.line) : q.explain.fig.node());
      else if (q.explain.line) left.appendChild(figLine(q.explain.line));
      else if (q.fig) left.appendChild(q.fig.line ? figLine(q.fig.line) : q.fig.node());
      else card.classList.add('no-left');
      right.appendChild(el('h2', { text: 'Here is one way' }));
      right.appendChild(el('ol', { 'class': 'pr-steps' }, q.explain.steps.map(function (s) { return el('li', { text: AF(q, s) }); })));
      var tipText = AF(q, tag ? q.tip(tag) : '');
      if (tipText) right.appendChild(el('p', { 'class': 'pr-tip', text: '💡 ' + tipText }));
      right.appendChild(el('p', { 'class': 'pr-lost', text: reviewing ? 'This skill comes back for review tomorrow. Your score is not changed.' : (before === rec.score ? 'Your score stays at ' + before + '.' : 'Score ' + before + ' → ' + rec.score + '.') + ' Keep going: every right answer moves you up.' }));
      var go = el('button', { type: 'button', 'class': 'g23-next', text: 'Got it ➜', onclick: next });
      right.appendChild(el('div', { 'class': 'g23-nextrow' }, [go])); go.focus();
      speak(AF(q, 'Not quite. The answer is ' + (q.show ? q.show(q.ans) : q.input === 'choice' ? q.choices[q.ans] : grp(q.ans)) + '. ') + (tipText || ''));
    }

    function finished() {
      card.innerHTML = ''; paintMeter();
      var mins = Math.max(1, Math.round(rec.ms / 60000));
      card.appendChild(el('div', { 'class': 'pr-done' }, [
        el('div', { 'class': 'pr-medal', text: '🏅' }),
        el('h2', { text: 'You reached 100!' }),
        el('p', { text: 'You answered ' + rec.answered + ' questions on ' + K.title.toLowerCase() + ' in about ' + mins + (mins === 1 ? ' minute.' : ' minutes.') }),
        el('div', { 'class': 'g23-nextrow' }, [el('a', { 'class': 'g23-go', href: 'g23.html', text: 'Back to my work' }), el('button', { type: 'button', 'class': 'g23-link', text: 'Practise again from 0', onclick: function () { rec.score = 0; rec.recent = rec.recent.slice(0, 12); save(); next(); } })])]));
      speak('You reached 100! Amazing work.');
    }

    P.cur = function () { return cur; }; // for the test robot (g23/tools/walk-practice.js)
    next();
  };
})();
