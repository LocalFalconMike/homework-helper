// Plays every problem of every lesson from start to finish and fails on any script error.
// Run: node tests/check.js   (starts its own local server; needs Playwright, preinstalled in Claude cloud sessions)
const {chromium} = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const types = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'};
const server = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  fs.readFile(p, (e, d) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, {'Content-Type': types[path.extname(p)] || 'text/plain'}); res.end(d); });
}).listen(0);
(async () => {
  const base = `http://localhost:${server.address().port}/`;
  const b = await chromium.launch(); const page = await b.newPage({viewport:{width:390, height:844}});
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.goto(base); await page.waitForSelector('.list, .empty');
  const lessons = await page.evaluate(() => HW.lessons.map(l => ({id:l.id, problems:l.problems.map(p => p.id)})));
  let fails = 0;
  for (const l of lessons) for (const pid of l.problems) {
    await page.evaluate(() => localStorage.clear());
    await page.goto(`${base}#${l.id}/${pid}`); await page.reload(); await page.waitForSelector('#ctl button, #ctl input');
    let n = 0;
    while (n++ < 200 && await page.evaluate(() => HW.step().type !== 'end')) await page.evaluate(() => HW.step().help ? HW.help() : HW.solve());
    const ok = await page.evaluate(() => HW.step().type === 'end');
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${l.id} / ${pid} (${n - 1} steps)`); if (!ok) fails++;
  }
  await page.goto(base); await page.screenshot({path: path.join(root, 'tests', 'home.png')});
  if (errs.length) console.log('ERRORS:\n' + errs.join('\n'));
  await b.close(); server.close();
  process.exit(fails || errs.length ? 1 : 0);
})();
