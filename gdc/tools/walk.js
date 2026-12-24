/* Walks the real page in Chromium: every skill, guided then alone then exam, on both calculators, desktop and phone.
   Fails on page errors, stuck steps, answers that are refused, and sideways scrolling.   node gdc/tools/walk.js [file or url] */
var pw = require('playwright'), path = require('path'), url = process.argv[2] || 'file://' + path.join(__dirname, '../../gdc.html');
(async function () {
  var b = await pw.chromium.launch(), bad = [], n = 0;
  await Promise.all([['falcon', 1280, 800], ['oryx', 1280, 800], ['falcon', 390, 844], ['oryx', 390, 844]].map(async function (q) {
    var c = await b.newContext({ viewport: { width: q[1], height: q[2] } }), p = await c.newPage(); p.on('pageerror', function (e) { bad.push(q + ' ' + e.message); }); p.setDefaultTimeout(8000);
    await p.goto(url + '?c=' + q[0] + '#home'); var ids = await p.evaluate('GDC.COURSE.map(function(q){return q.id})');
    for (var id of ids) for (var st of [1, 2, 3]) { n++; try {
      await p.evaluate(function (h) { location.hash = h; }, id + '-' + st); await p.waitForFunction(function (a) { var s = KeyTrainer.state(); return s.skill === a[0] && s.stage === a[1] && document.querySelector('.tabs [aria-selected=true]').dataset.stage == a[1]; }, [id, st]);
      var r = await p.evaluate(function (st) { var press = function (w) { [].filter.call(document.querySelectorAll('.k'), function (b) { return b.dataset.k === w; })[0].click(); }, i = 0, w; while ((w = KeyTrainer.want()) && i++ < 900) { if (w === '?') return 'stuck'; press(w); if (st > 1) break; } if (st === 1 && KeyTrainer.state().pos < KeyTrainer.state().n) return 'not finished'; if (st > 1) { var a = KeyTrainer.ans(), f = document.getElementById('ans'); a.forEach(function (v, i) { f.elements['a' + i].value = v; }); f.querySelector('.btn').click(); if (!KeyTrainer.state().solved) return 'answer refused: ' + a + ' / ' + document.getElementById('fb').textContent; } var l = document.getElementById('lcd'), o = document.documentElement; if (o.scrollWidth > innerWidth + 1) return 'page is ' + o.scrollWidth + ' wide'; return ''; }, st);
      if (r) bad.push(q + ' ' + id + '/' + st + ' ' + r); } catch (e) { bad.push(q + ' ' + id + '/' + st + ' ' + e.message.split('\n')[0]); } }
    for (var h of ['home', 'free', 'review', 'cards-1', 'cards-4', 'cards-5']) { await p.evaluate(function (h) { location.hash = h; }, h); await p.waitForTimeout(60); var w = await p.evaluate('document.documentElement.scrollWidth'); if (w > q[1] + 1) bad.push(q + ' ' + h + ' is ' + w + ' wide'); }
  }));
  console.log(n + ' walks, ' + bad.length + ' problems'); bad.slice(0, 30).forEach(function (x) { console.log('✗ ' + x); }); await b.close(); process.exit(bad.length ? 1 : 0);
})();
