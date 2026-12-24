/* Screenshot a topic's contact sheet: node g23/tools/serve.js <port> node g23/tools/topic-sheet.js <topic> <out.png> [seed]
   Every skill at levels 1 to 4 with its figure, choices, answer, named slips and steps (g23/dev/topic-sheet.html). Long topics are split into <out>-2.png and so on. */
const { chromium } = require('playwright'); const [, , t, out, seed = '3'] = process.argv;
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1400, height: 900 } }); p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto(process.env.G23_URL + 'g23/dev/topic-sheet.html?t=' + t + '&seed=' + seed); await p.waitForFunction(() => document.title === 'ready', null, { timeout: 8000 }); await p.waitForTimeout(300);
  const H = await p.evaluate(() => document.documentElement.scrollHeight), n = Math.ceil(H / 1500), files = [];
  await p.setViewportSize({ width: 1400, height: H }); for (let i = 0; i < n; i++) { const f = i ? out.replace(/\.png$/, '-' + (i + 1) + '.png') : out; await p.screenshot({ path: f, clip: { x: 0, y: i * 1500, width: 1400, height: Math.min(1500, H - i * 1500) } }); files.push(f); }
  console.log(files.join('\n')); await b.close(); })();
