/* Quick browser smoke test of a practice module: node g23/tools/serve.js 8790 node g23/tools/smoke-practice.js <module> [sid]
   For every skill at scores 0, 50 and 92, at 1366x768 and 390x844: open a question, answer it wrong (checks the screen
   after a miss), then open the whiteboard and step to the end. Reports page errors and any vertical scroll. */
const { chromium } = require('playwright');
(async () => {
  const mod = process.argv[2], sid = process.argv[3] || 'e01', U = process.env.G23_URL || 'http://localhost:8766/';
  const b = await chromium.launch(); const problems = []; let n = 0, TOPIC = false;
  for (const [w, h] of [[1366, 768], [390, 844]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(U + 'g23.html'); const ids = await p.evaluate((m) => (window.G23_PRACTICE || []).filter(x => x.module === m).map(x => x.id), mod); TOPIC = await p.evaluate((m) => (window.G23_TOPICS || []).some((t) => t.id === m), mod);
    if (!ids.length) problems.push('no skills listed for ' + mod);
    const scroll = () => p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    for (const id of ids) for (const sc of (TOPIC ? [0, 75, 92] : [0, 50, 92])) {
      await p.evaluate(([s, id, sc]) => { localStorage.setItem('g23.me', JSON.stringify({ sid: s })); localStorage.setItem('g23.mute', '1'); localStorage.setItem('g23.pr.' + s + '.' + id, JSON.stringify({ score: sc, best: sc, answered: 0, right: 0, ms: 0, tags: {}, recent: [], started: 1 })); }, [sid, id, sc]);
      await p.goto(U + 'g23-practice.html?s=' + id); await p.waitForSelector('.g23-check', { timeout: 6000 }).catch(() => {}); await p.waitForTimeout(TOPIC ? 60 : 500); n++;
      let s = await scroll(); if (s > 0) problems.push(w + ' ' + id + '@' + sc + ' question scrolls ' + s);
      const q = await p.evaluate(() => G23Practice.cur() && { want: (G23Practice.cur().want || []).length, input: G23Practice.cur().input, ans: G23Practice.cur().ans, n: (G23Practice.cur().choices || []).length });
      if (!q) { problems.push(w + ' ' + id + '@' + sc + ' no question'); continue; }
      if (q.input === 'choice') { await p.locator('.g23-choice').nth(q.ans === 0 ? 1 : 0).click(); } // a wrong choice; dial left at 0 (wrong unless the answer is 0)
      if (q.input === 'type') { // the right value with the keypad for the first box, then wrong values
        const over = await p.evaluate(() => [].concat([...document.querySelectorAll('.pk-svg,.pk-table,.g23-eq,.pk-line,.pr-choices')]).some((n) => { const r = n.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); })); if (over) problems.push(w + ' ' + id + '@' + sc + ' something is wider than the screen');
        for (let k = 0; k < q.want; k++) await p.locator('.pk-in').nth(k).fill('7777'); }
      else if (q.input !== 'choice' && q.ans === 0) { await p.locator('.dl-col:not(.dl-signcol)').last().locator('.dl-num').click(); await p.locator('.dl-col:not(.dl-signcol)').last().locator('.dl-pad button').nth(1).click(); }
      await p.click('.g23-check'); await p.waitForTimeout(TOPIC ? 90 : 400);
      s = await scroll(); if (s > 0) problems.push(w + ' ' + id + '@' + sc + ' miss screen scrolls ' + s);
      if (await p.locator('.g23-next').count()) { await p.click('.g23-next'); await p.waitForTimeout(TOPIC ? 90 : 400); }
      if (await p.locator('.wb-skip button').count()) { await p.click('.wb-skip button'); await p.waitForTimeout(TOPIC ? 90 : 400); }
      if (await p.locator('.pr-wbbtn:not([disabled])').count()) { await p.click('.pr-wbbtn'); for (let k = 0; k < 12 && await p.locator('.wb').count(); k++) { await p.waitForTimeout(TOPIC ? 40 : 250); s = await scroll(); if (s > 0) { problems.push(w + ' ' + id + '@' + sc + ' whiteboard scrolls ' + s); break; } await p.click('.wb-next'); } }
    }
    errs.forEach(e => problems.push(w + ' page error: ' + e)); await p.close();
  }
  console.log(problems.length ? 'SMOKE PROBLEMS (' + mod + '): \n  ' + problems.slice(0, 30).join('\n  ') : 'SMOKE OK: ' + mod + ', ' + n + ' skill-level runs, no errors, no scroll');
  await b.close(); process.exit(problems.length ? 1 : 0);
})();
