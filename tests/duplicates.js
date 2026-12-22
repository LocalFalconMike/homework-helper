// Reads every screen (practice skills at every level, and every homework lesson) the way she sees and hears it,
// including after a wrong answer, and flags any sentence that is shown or spoken twice on the same screen.
// Run: node tests/duplicates.js
const {chromium} = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const types = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'};
const server = http.createServer((req, res) => { const p = path.join(root, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  fs.readFile(p, (e, d) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, {'Content-Type': types[path.extname(p)] || 'text/plain'}); res.end(d); }); }).listen(0);
(async () => {
  const b = await chromium.launch(); const page = await b.newPage({viewport:{width:390, height:844}});
  await page.addInitScript(() => { window.__said = []; speechSynthesis.speak = u => window.__said.push(u.text); speechSynthesis.cancel = () => {}; });
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.goto(`http://localhost:${server.address().port}/`); await page.waitForSelector('.list');
  const found = {};
  /* sentences of 4+ words, normalised */
  const look = () => page.evaluate(() => {
    const norm = t => t.replace(/×/g, ' times ').replace(/−/g, ' minus ').toLowerCase().replace(/\p{Extended_Pictographic}|\uFE0F/gu, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
    const sentences = t => String(t).split(/(?<=[.!?])\s+|<br>|\n/).map(norm).filter(x => x.split(' ').length >= 3);
    /* near-duplicates count too: two sentences sharing most of their words ("tap each square to count it" / "tap a square to count it") */
    const STOP = new Set(['a', 'an', 'the', 'to', 'of', 'in', 'it', 'is', 'and', 'each', 'every', 'this', 'that', 'so', 'you', 'your', 'now']);
    const words = x => new Set(x.split(' ').filter(w => !STOP.has(w) && !/^\d+s?$/.test(w) && !['times', 'plus', 'minus', 'equals', 'what'].includes(w)));   // numbers and maths words alone don't make two sentences the same
    const similar = (a, b) => { const A = words(a), B = words(b); if (!A.size || !B.size) return a === b; let k = 0; for (const w of A) if (B.has(w)) k++; return k / Math.min(A.size, B.size) >= .75 && Math.min(A.size, B.size) >= 3; };
    const dup = list => { const d = []; list.forEach((x, i) => { for (let j = 0; j < i; j++) if (x === list[j] || similar(x, list[j])) { d.push(list[j] + '  ~  ' + x); break; } }); return d; };
    /* answer choices are meant to look alike, so two choices are never compared with each other, and a choice is only
       compared with the question (reading a list of choices the question already says out loud is a repeat) */
    const qs = [...document.querySelectorAll('#q h2, #q p.txt')].flatMap(x => sentences(x.innerText));
    const fbs = sentences(document.getElementById('fb').innerText);
    const opts = [...document.querySelectorAll('#ctl .opts.choice button, #ctl .opts.rate button')].map(x => norm(x.innerText.replace(/^[A-Z]\.\s+/, '')));
    const isOpt = x => opts.some(o => o && (x === o || x.endsWith(' ' + o)));
    const allOptsInQ = opts.length > 0 && opts.every(o => qs.some(q => q.includes(o) || similar(q, o)));
    const pairs = list => { const d = []; list.forEach((x, i) => { for (let j = 0; j < i; j++) { const a = list[j], oa = isOpt(a), ox = isOpt(x);
      if (oa && ox) continue; if ((oa || ox) && !allOptsInQ) continue;
      if (x === a || similar(x, a)) { d.push(a + '  ~  ' + x); break; } } }); return d; };
    const said = window.__said.splice(0).flatMap(t => t.split(/(?<=[.!?])\s+|,\s+or\s+/)).map(norm).filter(x => x.split(' ').length >= 3);
    const st = HW.step();
    return {q:String(typeof st.q === 'function' ? '' : st.q || st.title || '').replace(/<[^>]+>/g, '').slice(0, 70), shown:pairs([...qs, ...fbs]), spoken:pairs(said)};
  });
  const note = (where, r) => { for (const x of r.shown) found[`SHOWN twice  ${where}: "${x}"`] = r.q; for (const x of r.spoken) found[`SPOKEN twice ${where}: "${x}"`] = r.q; };
  async function walk(where) {
    for (let n = 0; n < 60; n++) {
      const t = await page.evaluate(() => { const s = HW.step(); return s && s.type; }); if (!t || t === 'end') break;
      if (t !== 'start') note(where, await look()); else await page.evaluate(() => window.__said.splice(0));   // a title screen repeats its own title on purpose
      if (['number', 'choice', 'word'].includes(t)) {          // what she sees and hears after one wrong answer
        await page.evaluate(() => { const s = HW.step(); HW.miss(s.type === 'number' ? s.answer + 1 : Array.isArray(s.options) ? s.options.find(o => o !== s.answer) : 'zzz'); });
        if (await page.evaluate(() => HW.step().type) === t) note(where + ' (after a miss)', await look());
      }
      await page.evaluate(() => { const s = HW.step(); if (s.type !== 'end') HW.solve(); });
    }
  }
  const skills = await page.evaluate(() => Object.values(PRACTICE.PACKS).flatMap(p => p.skills.map(s => [p.id, s.id])));
  for (const [pk, sk] of skills) for (let lv = 1; lv <= 3; lv++) for (let seed = 1; seed <= 3; seed++) {
    await page.evaluate(([pk, sk, lv, seed]) => { const p = PRACTICE.PACKS[pk], ses = {items:[{skill:sk, level:lv, seed:seed * 97}], order:[0]};
      HW.play({id:'x', title:p.title, problems:[]}, {id:'y', title:'t', nosave:true, hideWork:true, steps:[...PRACTICE.genItem(p, ses, 0), {type:'end', title:'done'}], endList:() => []}); }, [pk, sk, lv, seed]);
    await walk(`${sk} L${lv}`);
  }
  const lessons = await page.evaluate(() => HW.lessons.map(l => [l.id, l.problems.map(p => p.id)]));
  for (const [lid, pids] of lessons) for (const pid of pids) {
    await page.evaluate(() => localStorage.removeItem('hw-progress-v1')); await page.goto(`http://localhost:${server.address().port}/#${lid}/${pid}`); await page.reload(); await page.waitForSelector('#ctl button, #ctl input');
    await walk(`${lid}/${pid}`);
  }
  const keys = Object.keys(found);
  console.log(`${keys.length ? 'FAIL' : 'ok  '} no sentence shown or spoken twice on one screen (${keys.length} found)`);
  for (const k of keys.slice(0, 60)) console.log('  ' + k + '   [' + found[k] + ']');
  if (errs.length) console.log('ERRORS:\n' + [...new Set(errs)].join('\n'));
  await b.close(); server.close(); process.exit(keys.length || errs.length ? 1 : 0);
})();
