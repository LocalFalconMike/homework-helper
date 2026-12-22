// Checks the practice packs: thousands of generated questions for every skill and level, then plays whole sessions
// and check-ups with deliberate wrong answers, and simulates two weeks of daily practice (mastery, review, records).
// Run: node tests/practice.js
const {chromium} = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const types = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'};
const server = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  fs.readFile(p, (e, d) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, {'Content-Type': types[path.extname(p)] || 'text/plain'}); res.end(d); });
}).listen(0);
const SEEDS = +process.env.SEEDS || 300;

(async () => {
  const base = `http://localhost:${server.address().port}/`;
  const b = await chromium.launch(); const page = await b.newPage({viewport:{width:390, height:844}});
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.clock.install({time:new Date('2027-01-04T16:00:00')});
  await page.goto(base); await page.waitForSelector('.list');
  let fails = 0;

  /* 1. every skill × level × seed generates valid steps */
  const gen = await page.evaluate(SEEDS => {
    const {PACKS, rand, H} = window.PRACTICE, problems = [];
    const TYPES = new Set(['number', 'choice', 'word', 'build', 'tile', 'trace', 'cut', 'start', 'end', 'rate']);
    const txt = v => typeof v === 'function' ? v() : v;
    function check(st, where, fig) {
      const f = st.figure || fig, bad = m => problems.push(`${where}: ${m} :: ${String(txt(st.q)).slice(0, 90)}`);
      if (!TYPES.has(st.type)) bad('type ' + st.type);
      for (const k of ['q', 'text', 'hint', 'hint2', 'yes']) { const v = txt(st[k]); if (v != null && /undefined|NaN|\[object/.test(String(v))) bad(`${k} has ${v}`); }
      if (st.type === 'number') { if (!Number.isInteger(st.answer) || st.answer < 0 || st.answer > 9999) bad('number answer ' + st.answer); }
      if (st.type === 'choice') {
        if (!Array.isArray(st.options)) bad('options'); else {
          if (!st.options.includes(st.answer)) bad('answer not in options: ' + st.answer + ' / ' + st.options.join('|'));
          if (new Set(st.options.map(String)).size !== st.options.length) bad('duplicate options: ' + st.options.join('|'));
          if (st.options.some(o => /undefined|NaN/.test(String(o)))) bad('option text');
          for (const k of Object.keys(st.wrong || {})) if (!st.options.map(String).includes(k)) bad('wrong key not an option: ' + k);
        }
      }
      for (const k of Object.keys(st.wrong || {})) { if (String(k) === String(st.answer)) bad('wrong map has the answer ' + k); const w = st.wrong[k]; if (!w || !(typeof w === 'string' || w.say)) bad('wrong entry'); }
      if (st.type === 'build' && !(st.reveal && st.reveal.length)) bad('build without reveal');
      if (st.type === 'tile' && !(f && f.area && f.area.length)) bad('tile needs a figure with squares');
      if (st.type === 'trace' && !(f && f.sides && st.values && st.values.length === f.sides.length)) bad('trace needs sides and one value per side');
      if (st.type === 'cut') { if (!(f && f.cuts)) bad('cut needs figure.cuts'); else for (const c of st.cuts) { if (!f.cuts[c]) bad('missing cut ' + c); else f.cuts[c].steps.forEach((x, j) => check(H.autoExplain(Object.assign({}, x)), where + ' cut ' + c + '.' + j, f)); } }
      /* the stuck ladder: every question has a first hint, and a worked explanation for the third miss */
      if (['number', 'choice'].includes(st.type) && !st.hint && !st.wrong) bad('no hint');
      if (['number', 'choice'].includes(st.type) && !st.explain && !where.includes('help')) bad('no worked explanation (third miss)');
      if (f) {
        if (!f.viewBox || /NaN|undefined/.test(f.viewBox)) bad('viewBox ' + f.viewBox);
        for (const pc of (st.show && st.show.pieces) || []) if (!f.pieces[pc]) bad('missing piece ' + pc);
        if (st.count && st.count.piece && !f.pieces[st.count.piece]) bad('count piece ' + st.count.piece);
        if (st.show && st.show.focus && !f.pieces[st.show.focus]) bad('focus piece');
        for (const m of String(txt(st.q) || '').matchAll(/\{#?([a-zA-Z0-9_]+)\}/g)) if (!f.pieces[m[1]]) bad('token {' + m[1] + '} with no piece');
        const lab = (st.show && st.show.labels) || f.labels || ''; if (/NaN|undefined/.test(lab)) bad('labels');
      } else if (/\{#?[a-zA-Z0-9_]+\}/.test(String(txt(st.q) || ''))) bad('piece token without figure');
      if (st.count && !f) bad('count without figure');
      for (const h of st.help || []) check(h, where + ' help', f);
      if (st.help && !st.help.length) bad('empty help');
    }
    let n = 0;
    for (const p of Object.values(PACKS)) for (const sk of p.skills) for (let lv = 1; lv <= 3; lv++) for (let s = 1; s <= SEEDS; s++) {
      let steps; try { steps = sk.gen(rand(s * 9973 + lv), lv, H).map(x => H.autoExplain(Object.assign({}, x))); } catch (e) { problems.push(`${p.id}/${sk.id} L${lv} seed ${s}: THREW ${e.message}`); continue; }
      n++;
      if (!steps.length || !steps.some(x => ['number', 'choice', 'word'].includes(x.type))) problems.push(`${sk.id} L${lv} seed ${s}: no answer step`);
      steps.forEach((st, i) => check(st, `${p.id}/${sk.id} L${lv} seed ${s} step ${i}`, null));
    }
    for (const p of Object.values(PACKS)) for (const [tag, sk] of Object.entries(p.remedies || {})) { if (!p.tags[tag]) problems.push('remedy for unknown tag ' + tag); if (!p.skills.find(x => x.id === sk)) problems.push('remedy skill missing ' + sk); }
    return {n, problems:[...new Set(problems)].slice(0, 40), count:problems.length};
  }, SEEDS);
  console.log(`${gen.count ? 'FAIL' : 'ok  '} generated ${gen.n} questions (${SEEDS} seeds × every skill × 3 levels)`);
  if (gen.count) { fails++; console.log('  ' + gen.problems.join('\n  ')); }

  /* helper: play the current problem to its end; missRate = chance of a wrong first try */
  async function open(hash) { await page.goto(base + '#'); await page.waitForSelector('.list'); await page.goto(base + hash); await page.waitForSelector('#ctl button'); }
  async function playThrough(missRate, label) {
    let n = 0;
    while (n++ < 600) {
      const st = await page.evaluate(() => { const s = HW.step(); return s && {type:s.type, help:!!s.help, answer:s.answer, options:s.options}; });
      if (!st || st.type === 'end') break;
      if (['number', 'choice', 'word'].includes(st.type) && Math.random() < missRate) {
        const wrong = st.type === 'number' ? st.answer + 1 : st.type === 'choice' && Array.isArray(st.options) ? st.options.find(o => o !== st.answer) : 'zzz';
        await page.evaluate(w => HW.miss(w), wrong);
        const now = await page.evaluate(() => HW.step().type);
        if (now === 'end') break;
      }
      await page.evaluate(() => { const s = HW.step(); if (s.type === 'end') return; s.help && Math.random() < .3 ? HW.help() : HW.solve(); });
    }
    const end = await page.evaluate(() => HW.step() && HW.step().type);
    console.log(`${end === 'end' ? 'ok  ' : 'FAIL'} ${label} (${n} moves)`); if (end !== 'end') fails++;
  }

  /* 1b. tapping squares: each tap counts one square, a counted square can't be counted twice,
     and after one full row, tapping an empty row adds the whole row */
  const tile = await page.evaluate(() => {
    const p = PRACTICE.PACKS['area-perimeter'], ses = {items:[{skill:'area-rows', level:1, seed:11}], order:[0]};
    HW.play({id:'t', title:'t'}, {id:'t', title:'t', nosave:true, hideWork:true, steps:[...PRACTICE.genItem(p, ses, 0), {type:'end', title:'done'}]});
    return HW.step().type;
  });
  const cells = await page.$$eval('#fig .tap', els => els.map(e => e.dataset.k));
  const ys = [...new Set(cells.map(k => +k.split(',')[1]))].sort((a, b) => a - b), row0 = cells.filter(k => +k.split(',')[1] === ys[0]);
  const tapK = k => page.click(`#fig .tap[data-k="${k}"]`);
  await tapK(row0[0]); await tapK(row0[0]);
  let n = await page.$$eval('#fig .tap.on', e => e.length);
  const twiceOk = n === 1;
  for (const k of row0.slice(1)) await tapK(k);
  for (const y of ys.slice(1)) await tapK(cells.find(k => +k.split(',')[1] === y));
  n = await page.$$eval('#fig .tap.on', e => e.length);
  const next = await page.$('#ctl .next');
  const tileOk = tile === 'tile' && twiceOk && n === cells.length && !!next;
  console.log(`${tileOk ? 'ok  ' : 'FAIL'} tap each square: ${cells.length} squares, double tap ignored: ${twiceOk}, rows added after row 1, all counted: ${n === cells.length}`);
  if (!tileOk) fails++;

  /* 2. two weeks of daily practice, some mistakes; a check-up and a test mode along the way */
  for (let day = 0; day < 14; day++) {
    await open('#practice/area-perimeter/go');
    await playThrough(day < 4 ? .35 : day < 9 ? .2 : .08, `day ${day + 1}: practice session`);
    if (day === 5 || day === 12) { await open('#checkup/area-perimeter/calm'); await playThrough(.25, `day ${day + 1}: check-up (calm)`); }
    if (day === 6) { await open('#checkup/area-perimeter/timed'); await page.clock.runFor(4000); await playThrough(.4, `day ${day + 1}: test mode (timed)`); }
    await page.clock.fastForward('24:00:00');
  }
  /* 3. a homework problem is recorded too */
  await page.goto(base + '#2026-12-15-math-lesson-9-perimeter/problem-1'); await page.reload(); await page.waitForSelector('#ctl button');
  await playThrough(.3, 'homework problem (recorded)');

  const state = await page.evaluate(() => {
    const pd = window.PRACTICE.packDB('area-perimeter'), recs = HWRecords.all();
    return {sessions:pd.log.length, skills:Object.fromEntries(Object.entries(pd.skills).map(([k, v]) => [k, (v.mastered ? 'M' : 'L' + v.level) + ' ' + v.hist.length])),
      kinds:recs.reduce((a, r) => (a[r.kind] = (a[r.kind] || 0) + 1, a), {}), tags:Object.keys(pd.tags).length,
      extras:recs.filter(r => r.kind === 'practice').reduce((a, r) => a + r.items.filter(i => i.again || i.remedy).length, 0),
      checkups:recs.filter(r => r.kind === 'checkup').map(r => `${r.mode} ${r.score}/${r.of} feel:${r.feelBefore} sureWrong:${r.sureButWrong}`)};
  });
  console.log('  sessions:', state.sessions, ' records:', JSON.stringify(state.kinds), ' extra questions after misses:', state.extras, ' mix-up kinds:', state.tags);
  console.log('  skills:', JSON.stringify(state.skills));
  console.log('  check-ups:', state.checkups.join(' | '));
  if (!state.kinds.practice || !state.kinds.checkup || !state.kinds.homework) { fails++; console.log('FAIL records missing'); }
  if (!Object.values(state.skills).some(v => /^(M|L3)/.test(v))) { fails++; console.log('FAIL no skill reached level 3 in two weeks'); }
  /* the level and mastery rules, step by step */
  const rules = await page.evaluate(() => {
    const {record} = PRACTICE, s = {level:1, streak:0, miss:0, hist:[], l3:[], mastered:false, reviews:0, last:null}, out = [];
    record(s, 1, true); record(s, 1, true); out.push(s.level === 2);                 // 2 clean → up
    record(s, 2, false); record(s, 2, false); out.push(s.level === 1);               // 2 misses → down
    s.level = 3; s.streak = 0; record(s, 3, true); record(s, 3, true); record(s, 3, true); out.push(!s.mastered);   // 3 clean, same day → not yet
    s.l3 = ['2000-01-01', '2000-01-01']; record(s, 3, true); out.push(s.mastered);               // on 2+ days → mastered
    record(s, 3, false); out.push(!s.mastered && s.l3.length === 0);                 // a miss un-masters
    return out;
  });
  console.log(`${rules.every(Boolean) ? 'ok  ' : 'FAIL'} level and mastery rules: ${rules.join(' ')}`); if (!rules.every(Boolean)) fails++;

  /* 4. the grown-ups page renders, with a real test typed in */
  await page.evaluate(() => HWRecords.add({kind:'real-test', pack:'area-perimeter', packTitle:'Area and perimeter', date:'2027-01-15', title:'Test', score:11, of:23}));
  await page.goto(base + '#grown-ups'); await page.waitForSelector('.report');
  const gu = await page.evaluate(() => ({rows:document.querySelectorAll('.report .sk').length, notes:[...document.querySelectorAll('.notes li')].map(l => l.textContent.slice(0, 120))}));
  console.log(`${gu.rows ? 'ok  ' : 'FAIL'} grown-ups page (${gu.rows} rows)`); gu.notes.forEach(n => console.log('   • ' + n));
  await page.screenshot({path:path.join(root, 'tests', 'grownups.png'), fullPage:true});

  if (errs.length) { console.log('ERRORS:\n' + [...new Set(errs)].join('\n')); fails++; }
  await b.close(); server.close();
  process.exit(fails ? 1 : 0);
})();
