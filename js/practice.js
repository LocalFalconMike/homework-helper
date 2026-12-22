/* Practice: short, mixed, daily sessions with fresh numbers every time, so she has to understand, not memorise.

   Why it works this way (see CLAUDE.md "How she learns" for the research):
   - every question is generated from a seed, so the numbers change each time and remembering answers doesn't help
   - skills are mixed in one session (interleaving), so she has to decide WHAT to do, not just do it
   - only the first try counts; a miss brings back a NEW question of the same kind a little later
   - each skill fades its help: level 1 guided (build it, step by step), level 2 coached (she picks the method),
     level 3 on her own; 2 clean first tries move her up, 2 misses move her down
   - a skill is mastered after 3 clean first tries on her own, on at least 2 different days (successive relearning);
     mastered skills come back for review after 3, then 7 days
   - a grown-ups page (#grown-ups) shows first-try accuracy and the exact mix-ups she makes

   A pack (practice/*.js) calls registerPack({id, title, subject, skills:[...], tags:{...}}). Each skill:
   {id, name (kid), parent (what it checks), start: level, needs: {skillId: level}, gen(r, level, H) → steps}.
   r is a seeded random source (r(), r.int(a,b), r.pick(arr), r.shuffle(arr), r.chance(p)); H holds the drawing
   and teaching helpers below. Steps use the normal lesson step format (see CLAUDE.md); a step may carry `figure`. */
(() => {
const KEY = 'hw-practice-v1';
const PACKS = {};
const COST = {1:2, 2:1.5, 3:1};          // a guided item takes about twice as long as an independent one
const BUDGET = 12, MAX_REQUEUE = 3, MAX_PER_SKILL = 4;

const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const daysSince = d => d ? Math.round((Date.parse(today()) - Date.parse(d)) / 864e5) : 99;
let DB; try { DB = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { DB = {}; }
const saveDB = () => { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) {} };
const packDB = id => DB[id] || (DB[id] = {skills:{}, session:null, log:[], tags:{}});
const skillDB = (pd, sk) => pd.skills[sk.id] || (pd.skills[sk.id] = {level:sk.start || 1, streak:0, miss:0, hist:[], l3:[], mastered:false, reviews:0, last:null});
const started = (pd, id) => !!(pd.skills[id] && pd.skills[id].hist.length);

/* seeded random numbers (mulberry32), so a question can be rebuilt exactly from its seed */
function rand(seed) {
  let s = seed >>> 0;
  const f = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  f.int = (a, b) => a + Math.floor(f() * (b - a + 1));
  f.pick = a => a[Math.floor(f() * a.length)];
  f.shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  f.chance = p => f() < p;
  return f;
}

/* ================= helpers for packs (H) ================= */
const H = {};
H.NAMES = ['Leo', 'Mia', 'Zoe', 'Sam', 'Lily', 'Max', 'Ben', 'Nora', 'Theo', 'Ruby'];
H.UNITS = [
  {one:'foot', many:'feet', ab:'ft', sq:'square feet', big:true}, {one:'meter', many:'meters', ab:'m', sq:'square meters', big:true}, {one:'inch', many:'inches', ab:'in.', sq:'square inches'},
  {one:'centimeter', many:'centimeters', ab:'cm', sq:'square centimeters'}, {one:'yard', many:'yards', ab:'yd', sq:'square yards', big:true}];
/* things that fit the unit: no inch-sized patios */
H.thing = (r, u) => r.pick(u.big ? ['rug', 'garden', 'patio', 'sandbox', 'playroom floor', 'deck', 'classroom rug'] : ['sticker', 'card', 'photo', 'notebook cover', 'tile', 'drawing', 'bookmark']);
const ROWC = ['blue', 'orange', 'green', 'pink', 'teal', 'yellow', 'red', 'purple', 'blue', 'orange'];
const unitPx = (c, h) => Math.max(20, Math.min(44, Math.floor(Math.min(300 / c, 190 / h))));
H.sides = (W, Hh, t = {}) => (t.top ? `<text class="lb" x="${W / 2}" y="-14">${t.top}</text>` : '')
  + (t.left ? `<text class="lb" x="-12" y="${Hh / 2 + 6}" style="text-anchor:end">${t.left}</text>` : '')
  + (t.bottom ? `<text class="lb" x="${W / 2}" y="${Hh + 30}">${t.bottom}</text>` : '')
  + (t.right ? `<text class="lb" x="${W + 12}" y="${Hh / 2 + 6}" style="text-anchor:start">${t.right}</text>` : '');
/* a c-by-h rectangle of unit squares; pieces: all, r1..rh (one per row), r12, and five/rest when h > 5 */
H.grid = (c, h, t = {}) => {
  const U = unitPx(c, h), W = c * U, Hh = h * U;
  const pieces = {all:{x:0, y:0, w:c, h, color:t.color || 'teal', label:'all'}};
  for (let y = 0; y < h; y++) pieces['r' + (y + 1)] = {x:0, y, w:c, h:1, color:ROWC[y], label:'row ' + (y + 1)};
  pieces.r12 = {x:0, y:0, w:c, h:Math.min(2, h), color:'blue', label:'rows 1 and 2'};
  if (h > 5) { pieces.five = {x:0, y:0, w:c, h:5, color:'blue', label:'the top 5 rows'}; pieces.rest = {x:0, y:5, w:c, h:h - 5, color:'orange', label:`the other ${h - 5} row${h - 5 > 1 ? 's' : ''}`}; }
  return {unit:U, viewBox:`-80 -46 ${W + 160} ${Hh + 92}`, area:['all'], pieces, outline:`M0 0H${W}V${Hh}H0Z`, labels:H.sides(W, Hh, t), W, Hh};
};
/* a plain rectangle (no squares drawn): the sides are all she gets */
H.plain = (c, h, t = {}) => {
  const U = unitPx(c, h), W = c * U, Hh = h * U;
  return {unit:U, viewBox:`-80 -46 ${W + 160} ${Hh + 92}`, area:[], pieces:{}, pre:`<rect x="0" y="0" width="${W}" height="${Hh}" fill="${t.fill || '#99f6e4'}" opacity=".5"/>`,
    outline:`M0 0H${W}V${Hh}H0Z`, labels:H.sides(W, Hh, t), W, Hh, U, c, h};
};
/* subdivide a plain rectangle: tick marks every unit along the bottom / left side, then lines across (Cullen et al. 2018) */
H.ticks = (f, which) => {
  const {U, W, Hh, c, h} = f; let s = '';
  if (which.includes('bottom')) for (let k = 0; k <= c; k++) s += `<line class="tick" x1="${k * U}" y1="${Hh - 8}" x2="${k * U}" y2="${Hh + 8}"/>` + (k < c ? `<text class="tn" x="${k * U + U / 2}" y="${Hh + 26}">${k + 1}</text>` : '');
  if (which.includes('left')) for (let k = 0; k <= h; k++) s += `<line class="tick" x1="-8" y1="${k * U}" x2="8" y2="${k * U}"/>` + (k < h ? `<text class="tn" x="${W + 16}" y="${k * U + U / 2 + 5}">${k + 1}</text>` : '');
  if (which.includes('cols')) for (let k = 1; k < c; k++) s += `<line class="gl" x1="${k * U}" y1="0" x2="${k * U}" y2="${Hh}"/>`;
  if (which.includes('rows')) for (let k = 1; k < h; k++) s += `<line class="gl" x1="0" y1="${k * U}" x2="${W}" y2="${k * U}"/>`;
  return s;
};
/* any polygon (points in px, clockwise) with one label per side. walk(walked, sum, texts) gives the labels for a step:
   walked sides in red and the running sum in the middle */
H.poly = (pts, texts, mid, color = '#fde68a', at = []) => {   /* at[i]: where along side i its label sits (0 to 1, default the middle) */
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
  const path = 'M' + pts.map(p => p.join(' ')).join('L') + 'Z';
  const walk = (walked = [], sum = '', tx = null) => {
    let s = '';
    for (const i of walked) { const a = pts[i], b = pts[(i + 1) % pts.length]; s += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" style="stroke:#e11d48;stroke-width:9;stroke-linecap:round"/>`; }
    pts.forEach((a, i) => {
      const b = pts[(i + 1) % pts.length], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), t = (tx || texts)[i];
      if (!t) return;
      const t0 = at[i] ?? .5, nx = dy / len, ny = -dx / len, x = a[0] + dx * t0 + nx * 16, y = a[1] + dy * t0 + ny * 16 + 6 + (ny < -.5 ? -4 : ny > .5 ? 6 : 0);
      s += `<text class="lb" x="${x.toFixed(1)}" y="${y.toFixed(1)}" style="text-anchor:${nx > .4 ? 'start' : nx < -.4 ? 'end' : 'middle'}">${t}</text>`;
    });
    if (sum !== '' && sum != null) s += `<text class="lt" x="${mid[0]}" y="${mid[1] + 9}">${sum}</text>`;
    return s;
  };
  const sides = pts.map((a, i) => { const b = pts[(i + 1) % pts.length]; return [a[0], a[1], b[0], b[1]]; });
  const figure = {unit:20, viewBox:`${x0 - 80} ${y0 - 44} ${w + 160} ${h + 88}`, area:[], pieces:{}, pre:`<path d="${path}" fill="${color}" opacity=".5"/>`, outline:path, labels:walk(), sides};
  return {figure, walk, n:pts.length};
};
H.rectPts = (c, h) => { const U = unitPx(c, h); return [[0, 0], [c * U, 0], [c * U, h * U], [0, h * U]]; };

/* strategy hints that never say the answer */
H.addHint = (a, b) => {
  if (a % 10 === 0 && b % 10 === 0) return 'Count by 10s.';
  if (b % 10 === 0) return `Adding ${b} means adding ${b / 10} ten${b > 10 ? 's' : ''}. The ones stay the same.`;
  if (a % 10 === 0) return `${a} and ${b} more: put the tens and the ones together.`;
  if (a < 10 && b < 10) { const x = Math.max(a, b), y = Math.min(a, b);
    return x + y > 10 ? `Make a ten! ${x} + ${10 - x} = 10. Then add the ${y - (10 - x)} left over.` : x + y === 10 ? `${a} and ${b} are friends of 10!` : `Start at ${x} and count up ${y} more.`; }
  if (a < 10 || b < 10) { const big = Math.max(a, b), small = Math.min(a, b), k = 10 - big % 10;
    return big % 10 + small === 10 ? `${big % 10} and ${small} make a ten! So you jump to the next ten.` : big % 10 + small > 10 ? `Make a ten! ${big} + ${k} = ${big + k}. Then add the ${small - k} left over.` : `Just add the ones: ${big % 10} + ${small}. The tens stay the same.`; }
  return `Add the tens: ${a - a % 10} + ${b - b % 10}. Then the ones: ${a % 10} + ${b % 10}. Then put them together.`;
};
H.timesHint = (a, c) => a === 1 ? 'Just one row.' : a === 2 ? `Double ${c}: ${c} + ${c}.` : a === 3 ? `Double ${c}, then add one more ${c}.` : a === 4 ? `Double ${c}, then double that.`
  : a === 5 ? `Count by 5s, ${c} times: 5, 10, 15, …` : `5 rows of ${c}, and ${a - 5} more row${a > 6 ? 's' : ''} of ${c}. Then add them.`;
/* worked explanations for the third miss: they show HOW, then she types the answer herself */
H.addExplain = (a, b) => {
  const t = a + b, x = Math.max(a, b), y = Math.min(a, b);
  if (a % 10 === 0 || b % 10 === 0) return `${a} + ${b}: put the tens together and keep the ones. That makes <b>${t}</b>.`;
  if (x < 10) return x + y > 10 ? `${x} + ${10 - x} = 10, and ${y - (10 - x)} more makes <b>${t}</b>.` : `Start at ${x} and count up ${y}: ${Array.from({length:y}, (_, i) => x + i + 1).join(', ')}. That's <b>${t}</b>.`;
  if (y < 10) { const k = 10 - x % 10; return x % 10 + y >= 10 ? `${x} + ${k} = ${x + k}, and ${y - k} more makes <b>${t}</b>.` : `Ones: ${x % 10} + ${y} = ${x % 10 + y}. The tens stay, so it's <b>${t}</b>.`; }
  return `Tens: ${a - a % 10} + ${b - b % 10} = ${a - a % 10 + b - b % 10}. Ones: ${a % 10} + ${b % 10} = ${a % 10 + b % 10}. Together: <b>${t}</b>.`;
};
H.timesExplain = (h, c) => `${h} row${h > 1 ? 's' : ''} of ${c}: count by ${c}s, one row at a time: ${Array.from({length:h}, (_, i) => c * (i + 1)).join(', ')}. That's <b>${h * c}</b>.`;
H.areaExplain = (h, c) => `Area counts the squares inside. There are ${h} rows with ${c} squares in each row. ` + H.timesExplain(h, c);
H.perimExplain = (c, h) => `Perimeter adds all 4 sides: ${c} + ${h} + ${c} + ${h}. Doubles first: ${c} + ${c} = ${2 * c} and ${h} + ${h} = ${2 * h}. Then ${2 * c} + ${2 * h} = <b>${2 * c + 2 * h}</b>.`;
H.sumExplain = list => { let run = 0; return `Add every side, one at a time: ${list.map(v => (run += v)).join(', ')}. All together: <b>${run}</b>.`; };
/* a step with no explanation gets one worked out from its question ("a + b = ?", "a × b = ?") when possible */
H.autoExplain = st => {
  if (st.explain || !['number', 'choice'].includes(st.type)) return st;
  const q = String(typeof st.q === 'function' ? '' : st.q || '').replace(/<[^>]+>/g, '');
  let m;
  if ((m = q.match(/(\d+) \+ (\d+) = \?/))) st.explain = H.addExplain(+m[1], +m[2]);
  else if ((m = q.match(/(\d+) × (\d+) = \?/))) st.explain = H.timesExplain(+m[1], +m[2]);
  if (st.help) st.help = st.help.map(x => H.autoExplain(Object.assign({}, x)));
  return st;
};
const N = (q, answer, hint, extra) => Object.assign({type:'number', q, answer, hint}, extra || {});
/* break an addition into smaller steps (make a ten, or tens then ones); null when it is already one small step */
H.addHelp = (a, b) => {
  if (a % 10 === 0 || b % 10 === 0) return null;
  if (a < 10 && b < 10) { const x = Math.max(a, b), y = Math.min(a, b), k = 10 - x;
    if (x + y <= 10) return null;
    return [N(`Make a ten! ${x} + ${k} = ?`, 10, `${x} and ${k} are friends of 10.`), N(`${y} take away ${k} leaves ${y - k}. Now 10 + ${y - k} = ?`, 10 + y - k, '10 and some more ones.')]; }
  if (a < 10 || b < 10) { const big = Math.max(a, b), small = Math.min(a, b), k = 10 - big % 10;
    if (big % 10 + small === 10) return null;
    if (big % 10 + small > 10) return [N(`Make a ten! ${big} + ${k} = ?`, big + k, `${big % 10} and ${k} make 10, so you jump to the next ten.`), N(`${small} take away ${k} leaves ${small - k}. Now ${big + k} + ${small - k} = ?`, big + small, 'Just add the ones.')];
    return [N(`Ones first: ${big % 10} + ${small} = ?`, big % 10 + small, H.addHint(big % 10, small)), N(`The tens stay. ${big - big % 10} + ${big % 10 + small} = ?`, big + small, 'Tens and ones together.')]; }
  const A = a - a % 10, B = b - b % 10, o = a % 10 + b % 10;
  return [N(`Tens first: ${A} + ${B} = ?`, A + B, 'Count by 10s.'), N(`Now the ones: ${a % 10} + ${b % 10} = ?`, o, H.addHint(a % 10, b % 10)), N(`Put them together: ${A + B} + ${o} = ?`, a + b, H.addHint(A + B, o))];
};
/* build h rows of c from the picture, one or two rows at a time (needs an H.grid figure g) */
H.multHelp = (h, c, g) => {
  const rows = k => Array.from({length:k}, (_, i) => 'r' + (i + 1));
  const S = (q, answer, pieces, hint, hint2, count) => ({type:'number', figure:g, show:{pieces}, q, answer, hint, hint2, count});
  if (h === 1) return [S(`One row of ${c}. How many squares?`, c, ['r1'], 'Count them.', null, {how:'row', piece:'all'})];
  const two = S(`Let's build it from the rows! {r1} has ${c} squares. Add {r2}: ${c} + ${c} = ?`, 2 * c, rows(2), `${c} + ${c} is a double.`, 'I numbered the squares in the first 2 rows. Count them! 👀', {how:'piece', piece:'r12'});
  if (h === 2) return [two];
  if (h === 3) return [two, S(`2 rows made ${2 * c}. Add {r3}: ${2 * c} + ${c} = ?`, 3 * c, rows(3), H.addHint(2 * c, c), 'Count all the squares. I numbered them! 👀', {how:'all'})];
  if (h === 4) return [two, S(`2 rows make ${2 * c}. 4 rows is 2 rows and 2 more rows: ${2 * c} + ${2 * c} = ?`, 4 * c, rows(4), H.addHint(2 * c, 2 * c), 'Count all the squares. I numbered them! 👀', {how:'all'})];
  const five = S(`Each column has 5 squares. Count by 5s, one column at a time: 5, 10, 15, … How many in ${h > 5 ? '{five}' : 'all'}?`, 5 * c, h > 5 ? ['five'] : rows(5), `Touch each column and say the next 5s number. There are ${c} columns.`, 'Count all of them. I numbered them! 👀', h > 5 ? {how:'piece', piece:'five'} : {how:'all'});
  if (h === 5) return [five];
  const k = h - 5;
  return [five, S(`Now {rest}: ${k} row${k > 1 ? 's' : ''} of ${c}. How many squares?`, k * c, ['five', 'rest'], H.timesHint(k, c), 'Count the orange squares. I numbered them! 👀', {how:'piece', piece:'rest'}),
    S(`Put them together: ${5 * c} + ${k * c} = ?`, h * c, ['five', 'rest'], H.addHint(5 * c, k * c))];
};
/* a map of likely wrong answers to their own messages: [[value, tag, message], ...]; skips the right answer and repeats */
H.wrong = (answer, list) => { const o = {}; for (const [v, tag, say] of list) if (v !== answer && v >= 0 && o[v] == null) o[v] = {tag, say}; return o; };
/* "The area is 12 …" → square feet or feet? */
H.unitStep = (kind, u, value) => ({type:'choice', q:`The ${kind} is ${value} …`, options:kind === 'area' ? [u.sq, u.many] : [u.many, u.sq], answer:kind === 'area' ? u.sq : u.many,
  wrong:kind === 'area' ? {[u.many]:{tag:'unit-area', say:`Area counts <b>squares</b>, so we say <b>square</b> ${u.many}.`}} : {[u.sq]:{tag:'unit-perimeter', say:`Perimeter is a length around the edge, not squares. So it's just ${u.many}.`}},
  hint:'Area counts squares. Perimeter measures a line around the edge.',
  explain:kind === 'area' ? `Area counts squares, so we say <b>${u.sq}</b>.` : `Perimeter is the length of the edge (a line, not squares), so we say <b>${u.many}</b>.`});
H.choice = (r, q, right, wrongs, extra) => Object.assign({type:'choice', q, options:r.shuffle([right, ...wrongs.map(w => Array.isArray(w) ? w[0] : w)]), answer:right,
  wrong:Object.fromEntries(wrongs.filter(Array.isArray).map(([o, tag, say]) => [o, {tag, say}]))}, extra || {});

/* ================= daily practice sessions ================= */
const levelOf = (pd, id) => started(pd, id) ? pd.skills[id].level + (pd.skills[id].mastered ? 1 : 0) : 0;
const unlocked = (pd, sk) => !sk.hidden && (!sk.needs || Object.entries(sk.needs).every(([id, lv]) => levelOf(pd, id) >= lv));
const due = s => s.mastered && daysSince(s.last) >= (s.reviews >= 2 ? 7 : 3);
const MAX_EXTRA = 4;   // extra questions a session may add after misses (a new approach, then a fresh one)

function newSession(pack, pd) {
  const r = rand(Date.now() % 2147483646 + 1), first = !pd.log.length;
  /* questions left unfinished in an earlier session come back as "redo" skills */
  const old = pd.session;
  if (old && old.day !== today()) for (const it of old.items) if (!it.done) { const sk = pack.skills.find(x => x.id === it.skill); if (sk && !sk.hidden) { const s = skillDB(pd, sk); s.redo = true; s.redoDay = old.day; } }
  const cand = pack.skills.filter(sk => unlocked(pd, sk)), score = {}, count = {};
  cand.forEach((sk, i) => {
    const s = pd.skills[sk.id];
    if (!started(pd, sk.id)) score[sk.id] = 3 + (cand.length - i) * .05;
    else if (s.mastered) score[sk.id] = due(s) ? 3.2 : .2;
    else score[sk.id] = 4 + s.hist.slice(-5).filter(h => !h[2]).length * .8 + Math.min(daysSince(s.last), 3) * .3;
    if (s && s.boost) score[sk.id] += 2;            // missed on a check-up: practise it soon
    if (s && s.redo) score[sk.id] += 1.5;           // missed, needed help, or left unfinished on an earlier day: comes back (see below)
    score[sk.id] += r() * .8;
  });
  const items = [], fresh = new Set(), maxNew = first ? 3 : 2;
  let budget = BUDGET, prev = null;
  while (budget > 0) {
    const opts = cand.filter(sk => sk.id !== prev && (count[sk.id] || 0) < MAX_PER_SKILL && (started(pd, sk.id) || fresh.has(sk.id) || fresh.size < maxNew));
    if (!opts.length) break;
    const sk = opts.sort((a, b) => score[b.id] - score[a.id])[0];
    const level = started(pd, sk.id) ? pd.skills[sk.id].level : sk.start || 1;
    items.push({skill:sk.id, level, seed:r.int(1, 2147483646), miss:0, help:false, done:false});
    if (!started(pd, sk.id)) fresh.add(sk.id);
    budget -= COST[level]; score[sk.id] -= 2.2; count[sk.id] = (count[sk.id] || 0) + 1; prev = sk.id;
  }
  /* up to 3 redo skills (oldest first) always get a place, so nothing missed is forgotten, but redo can't crowd out everything else */
  const redo = cand.filter(sk => pd.skills[sk.id] && pd.skills[sk.id].redo).sort((a, b) => (pd.skills[a.id].redoDay || '').localeCompare(pd.skills[b.id].redoDay || '')).slice(0, 3);
  for (const sk of redo) if (!items.some(i => i.skill === sk.id)) items.splice(Math.min(items.length, 1 + r.int(0, items.length)), 0, {skill:sk.id, level:pd.skills[sk.id].level, seed:r.int(1, 2147483646), miss:0, help:false, done:false});
  /* and there is always room to start one new skill when one is ready, so she keeps moving forward */
  const ready = cand.filter(sk => !started(pd, sk.id));
  if (ready.length && !items.some(i => !started(pd, i.skill))) {
    const sk = ready[0], at = items.map((it, k) => [it, k]).reverse().find(([it]) => !(pd.skills[it.skill] && pd.skills[it.skill].redo) && items.filter(x => x.skill === it.skill).length > 1);
    const item = {skill:sk.id, level:sk.start || 1, seed:r.int(1, 2147483646), miss:0, help:false, done:false};
    if (at) items.splice(at[1], 1, item); else items.splice(Math.min(items.length, 2), 0, item);
  }
  for (const id of new Set(items.map(i => i.skill))) if (pd.skills[id] && pd.skills[id].boost) pd.skills[id].boost--;
  return {day:today(), items, order:items.map((_, i) => i), extras:0, remedied:{}, started:Date.now(), done:false, ups:[], tags:{}};
}

/* one finished item: up a level after 2 clean first tries at her level, down after 2 misses;
   mastery = 3 clean first tries on her own (level 3) on 2+ different days */
function record(s, level, clean) {
  const d = today(); s.last = d; s.hist.push([d, level, clean ? 1 : 0]); if (s.hist.length > 80) s.hist.shift();
  if (clean) {
    s.miss = 0; if (level >= s.level) s.streak++;
    if (level === 3) { s.l3.push(d); if (s.mastered) s.reviews++; }
    if (s.level < 3 && level >= s.level && s.streak >= 2) { s.level++; s.streak = 0; }
    if (!s.mastered && s.level === 3 && s.l3.length >= 3 && new Set(s.l3).size >= 2) s.mastered = true;
  } else {
    s.streak = 0; s.miss++; s.l3 = [];
    if (s.mastered) { s.mastered = false; s.reviews = 0; }
    if (s.miss >= 2 && s.level > 1) { s.level--; s.miss = 0; }
  }
}

const ANSWER = new Set(['number', 'choice', 'word']);
/* active time: each new screen adds the time since the last one, capped at 2 minutes, so breaks and an app left open don't count */
const tickActive = o => { const n = Date.now(); o.active = (o.active || 0) + Math.min(n - (o.lastAct || n), 120000); o.lastAct = n; };
const activeMin = o => Math.round((o.active || 0) / 6000) / 10;
const textOf = t => typeof t === 'function' ? t() : t || '';
function genItem(pack, ses, idx, labelFn) {
  const it = ses.items[idx], sk = pack.skills.find(s => s.id === it.skill);
  const steps = sk.gen(rand(it.seed), it.level, H).map(s => H.autoExplain(Object.assign({}, s)));
  const label = labelFn || (() => `Question ${ses.order.indexOf(idx) + 1} of ${ses.order.length}`);
  steps.forEach(s => { s._item = idx; if (!s.label) s.label = label; });
  for (let k = steps.length - 1; k >= 0; k--) if (ANSWER.has(steps[k].type)) { steps[k]._end = true; break; }
  if (it.note) steps[0] = Object.assign({}, steps[0], {text:[`<i>${it.note}</i>`, textOf(steps[0].text)].filter(Boolean).join('<br>')});
  return steps;
}
/* add a new item to a running session: into the play order after `afterIdx`, and its steps after that item's last step */
function insertItem(pack, ses, R, item, afterIdx) {
  const n = ses.items.push(Object.assign({miss:0, help:false, done:false}, item)) - 1;
  ses.order.splice(ses.order.indexOf(afterIdx) + 1, 0, n);
  let at = -1; R.steps.forEach((x, k) => { if (x._item === afterIdx && x._end && k >= R.i) at = k; });
  R.steps.splice(at >= 0 ? at + 1 : R.steps.length - 1, 0, ...genItem(pack, ses, n));
  return n;
}

function play(pack) {
  const pd = packDB(pack.id);
  if (!pd.session || pd.session.day !== today() || pd.session.done) { pd.session = newSession(pack, pd); saveDB(); }
  const ses = pd.session, fresh = !ses.items.some(i => i.done);
  const steps = [];
  if (fresh) steps.push({type:'start', title:`${pack.title} 🧠`, button:'Start ▶',
    text:'About 10 minutes. The numbers are new every time, so read each question and <b>think before you tap</b>. Not sure? Tap <b>Break it down 🧩</b>. Mistakes are how your brain learns!'});
  for (const idx of ses.order) if (!ses.items[idx].done) steps.push(...genItem(pack, ses, idx));
  steps.push({type:'end', title:'Practice done! 🎉', text:() => summary(pack, ses)});
  let curR = null;
  const problem = {id:'session', title:'Daily practice', nosave:true, hideWork:true, read:true, notabs:true, steps,
    sub:fresh ? '' : 'Welcome back! Let\'s keep going.',
    onMiss(st, tag, given, R) { const it = ses.items[st._item]; if (!it) return; it.miss++;
      if (tag) { ses.tags[tag] = (ses.tags[tag] || 0) + 1; const t = pd.tags[tag] || (pd.tags[tag] = {n:0}); t.n++; t.last = today(); }
      /* a specific mix-up gets a short lesson that teaches it a different way, right after this question (once per mix-up per day) */
      const rem = tag && pack.remedies && pack.remedies[tag];
      if (rem && !ses.remedied[tag] && ses.extras < MAX_EXTRA && rem !== it.skill) { ses.remedied[tag] = 1; ses.extras++;
        insertItem(pack, ses, R, {skill:rem, level:1, seed:(it.seed * 31 + tag.length) % 2147483646 + 1, remedy:tag, note:'💡 Let\'s look at that a new way.'}, st._item); }
      saveDB(); },
    onHelp(st) { const it = ses.items[st._item]; if (it) { it.help = true; saveDB(); } },
    onExplain(st) { const it = ses.items[st._item]; if (it) { it.help = true; it.explained = true; saveDB(); } },
    onRight(st, first, R) { curR = R; if (st._end) finishItem(pack, pd, ses, st._item, R); },
    onShow(st) { tickActive(ses); saveDB(); if (st.type === 'end' && !ses.done) finishSession(pack, pd, ses); },
    endList:() => [['Back home 🏠', () => HW.go('')], ['Show a grown-up 📊', () => HW.go('grown-ups')]]};
  ses.lastAct = Date.now();   // a resumed session starts counting from now, not from when it was left
  HW.play({id:'practice-' + pack.id, title:pack.title}, problem);
}

function finishItem(pack, pd, ses, idx, R) {
  const it = ses.items[idx]; if (!it || it.done) return;
  /* level 1 is for learning: one slip on a small step is fine. Levels 2 and 3 need a clean first try, no help */
  it.done = true; it.clean = it.level === 1 ? it.miss <= 1 : !it.miss && !it.help; const clean = it.clean;
  const sk = pack.skills.find(s => s.id === it.skill), s = skillDB(pd, sk), before = {level:s.level, mastered:s.mastered};
  if (!it.remedy) record(s, it.level, clean);
  /* loop back: anything missed or helped comes back on a later day until she gets it clean then */
  if (!it.remedy) { if (it.miss || it.help) { s.redo = true; s.redoDay = today(); } else if (s.redo && s.redoDay !== today()) { s.redo = false; ses.fixed = (ses.fixed || []).concat(sk.name); } }
  if (s.level > before.level) ses.ups.push({name:sk.name, text:`moved up to <b>${['', 'step by step', 'with a little help', 'on your own'][s.level]}</b>`});
  if (s.mastered && !before.mastered) ses.ups.push({name:sk.name, text:'<b>mastered</b> ⭐'});
  if (s.level !== before.level) for (const j of ses.order) { const f = ses.items[j];   // later questions follow the new level
    if (j !== idx && !f.done && !f.remedy && !f.again && f.skill === it.skill && f.level !== s.level) { f.level = s.level; replaceSteps(R, j, genItem(pack, ses, j)); } }
  /* a miss brings back the same kind of question with NEW numbers, one step more hands-on, after the next question */
  if (!clean && !it.remedy && ses.extras < MAX_EXTRA) {
    ses.extras++;
    const pos = ses.order.indexOf(idx), next = ses.order.slice(pos + 1).find(j => !ses.items[j].done);
    insertItem(pack, ses, R, {skill:it.skill, level:it.explained ? 1 : Math.max(1, Math.min(s.level, it.level - 1)), seed:(it.seed * 7919) % 2147483646 + 1, again:true,
      note:it.explained ? 'Let\'s try one like that again, step by step, with new numbers.' : 'One more like the one you missed, with new numbers.'}, next != null ? next : idx);
  }
  saveDB();
}
function replaceSteps(R, j, steps) {
  const a = R.steps.findIndex((x, k) => k > R.i && x._item === j); if (a < 0) return;
  let b = a; while (b + 1 < R.steps.length && R.steps[b + 1]._item === j) b++;
  R.steps.splice(a, b - a + 1, ...steps);
}
function finishSession(pack, pd, ses) {
  ses.done = true;
  const done = ses.items.filter(i => i.done), clean = done.filter(i => !i.miss && !i.help).length, minutes = activeMin(ses);
  pd.log.push({day:ses.day, n:done.length, clean, min:minutes, tags:ses.tags}); if (pd.log.length > 200) pd.log.shift();
  saveDB();
  if (window.HWRecords) HWRecords.add({kind:'practice', pack:pack.id, packTitle:pack.title, day:ses.day, minutes, firstTry:clean, of:done.length, tags:ses.tags,
    items:ses.items.filter(i => i.done).map(i => ({skill:i.skill, level:i.level, firstTry:!i.miss && !i.help, counted:!!i.clean, misses:i.miss, help:i.help, again:!!i.again, remedy:i.remedy || null})),
    levels:Object.fromEntries(Object.entries(pd.skills).map(([k, v]) => [k, v.mastered ? 'mastered' : v.level]))});
}

function summary(pack, ses) {
  const done = ses.items.filter(i => i.done), clean = done.filter(i => !i.miss && !i.help).length;
  let s = `<b>${clean} of ${done.length}</b> questions right on the first try, with no help.`;
  if (ses.ups.length) s += '<br>' + ses.ups.map(u => `⭐ ${HW.esc(u.name)}: ${u.text}`).join('<br>');
  const tips = Object.keys(ses.tags).map(t => pack.tags[t] && pack.tags[t].kid).filter(Boolean);
  if (tips.length) s += '<br><br><b>Remember:</b><br>' + [...new Set(tips)].slice(0, 3).map(t => '👉 ' + t).join('<br>');
  if (ses.fixed && ses.fixed.length) s += `<br><br>🎯 You fixed one from before: <b>${[...new Set(ses.fixed)].map(HW.esc).join(', ')}</b>!`;
  const back = [...new Set(ses.items.filter(i => i.done && !i.remedy && (i.miss || i.help)).map(i => (pack.skills.find(x => x.id === i.skill) || {}).name))];
  if (back.length) s += `<br><br>🔁 Coming back next time, so you can nail it: <b>${back.map(HW.esc).join(', ')}</b>.`;
  return s + '<br><br>Come back tomorrow! Practising on different days helps your brain keep it. 🧠';
}

/* ================= check-ups: like a test at home ================= */
/* calm: no hints, one try, no clock. timed: the same plus a clock, like a real test.
   After each question she says how sure she was; before and after she says how she feels. Comparing practice,
   calm check-ups, timed check-ups and real tests tells knowledge gaps apart from test pressure. */
const FEEL = ['😀 Great', '🙂 OK', '😐 Not sure', '😟 Worried'];
const SURE = ['😃 Sure', '🙂 Kind of', '😟 I guessed'];
let timer = null;
const stopTimer = () => { if (timer) { clearInterval(timer); timer = null; } };
addEventListener('hashchange', stopTimer);

function newCheckup(pack, mode) {
  const r = rand(Date.now() % 2147483646 + 1), cfg = pack.checkup || {};
  const all = pack.skills.filter(s => !s.hidden).map(s => s.id), always = (cfg.always || []).filter(id => all.includes(id));
  const ids = [...always, ...r.shuffle(all.filter(id => !always.includes(id)))].slice(0, cfg.size || 10);
  const items = r.shuffle(ids).map(id => ({skill:id, level:3, seed:r.int(1, 2147483646), parts:[], sure:null}));
  return {mode, items, order:items.map((_, i) => i), started:Date.now(), limit:mode === 'timed' ? Math.max(5, Math.round(items.length * (cfg.minutesPer || 1.25))) * 60 : 0, feelBefore:null, feelAfter:null, overtime:0, done:false};
}
function playCheckup(pack, mode) {
  stopTimer();
  const pd = packDB(pack.id), ck = newCheckup(pack, mode), n = ck.items.length, timed = mode === 'timed';
  const steps = [
    {type:'start', title:timed ? 'Test mode ⏱' : 'Check-up 🌱', button:'I\'m ready ▶',
      text:(timed ? `Just like a real test: <b>no hints</b>, one try each, and a <b>clock</b> at the top (about ${Math.round(ck.limit / 60)} minutes). If the clock runs out, just keep going.`
        : 'Like a test, but just at home: <b>no hints</b>, one try each, and <b>no clock</b>. Take your time.')
        + '<br><br>It\'s not about getting them all right. It shows us what to practise next. 💛'
        + '<br><br><b>First, 3 balloon breaths 🎈</b> Breathe in slowly through your nose, and out through your mouth. If something feels worrying, tell a grown-up or draw the worry on paper, then crumple it up!'},
    {type:'rate', q:'How do you feel about this check-up?', options:FEEL, _feel:'before'}];
  ck.items.forEach((it, i) => {
    const label = () => `Question ${i + 1} of ${n}`;
    const s = genItem(pack, ck, i, label);
    steps.push(...s, {type:'rate', q:'How sure are you about that answer?', options:SURE, _sure:true, _item:i, label});
  });
  steps.push({type:'rate', q:'All done! How did that feel?', options:FEEL, _feel:'after'},
    {type:'end', title:'You finished! 🎉', text:() => checkupSummary(pack, ck)});
  const problem = {id:'checkup', title:timed ? 'Test mode' : 'Check-up', nosave:true, hideWork:true, read:true, notabs:true, test:true, steps,
    onTest(st, ok, given, ms) { const it = ck.items[st._item]; if (!it) return;
      it.parts.push({q:HW.plainText(HW.fmt(typeof st.q === 'function' ? st.q() : st.q || '')).slice(0, 160), ok, given:given ?? null, answer:st.answer, ms, late:timed && (Date.now() - ck.started) / 1000 > ck.limit});
      if (st.wrong && !ok && given != null) { const w = st.wrong[String(given)]; if (w && w.tag) { it.tags = it.tags || []; it.tags.push(w.tag); } } },
    onRate(st, v) { if (st._feel) ck[st._feel === 'before' ? 'feelBefore' : 'feelAfter'] = v; else if (st._sure) ck.items[st._item].sure = v;
      if (st._feel === 'before' && timed) startTimer(ck); },
    onShow(st) { tickActive(ck); if (st.type === 'end' && !ck.done) finishCheckup(pack, pd, ck); },
    endList:() => [['Back home 🏠', () => HW.go('')], ['Show a grown-up 📊', () => HW.go('grown-ups')]]};
  HW.play({id:'checkup-' + pack.id, title:pack.title}, problem);
}
function startTimer(ck) {
  stopTimer();
  const sub = document.getElementById('sub'), tick = () => {
    const left = Math.round(ck.limit - (Date.now() - ck.started) / 1000);
    if (!document.body.contains(sub)) return stopTimer();
    sub.textContent = left > 0 ? `⏱ ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')} left` : '⏰ Time\'s up! Keep going and finish.';
    sub.className = left <= 60 ? 'clock low' : 'clock';
  };
  ck.started = Date.now(); tick(); timer = setInterval(tick, 1000);
}
function finishCheckup(pack, pd, ck) {
  ck.done = true; stopTimer();
  const parts = ck.items.flatMap(i => i.parts), score = parts.filter(p => p.ok).length;
  ck.items.forEach(i => { i.ok = i.parts.length > 0 && i.parts.every(p => p.ok); });
  ck.overtime = parts.filter(p => p.late).length;
  /* right on her own counts toward mastery; a miss means that skill comes up sooner in practice */
  for (const it of ck.items) { const sk = pack.skills.find(s => s.id === it.skill), s = skillDB(pd, sk);
    if (it.ok && s.level === 3 && s.hist.length) record(s, 3, true);
    if (!it.ok) { s.boost = 2; for (const t of it.tags || []) { const g = pd.tags[t] || (pd.tags[t] = {n:0}); g.n++; g.last = today(); } } }
  saveDB();
  const sureWrong = ck.items.filter(i => !i.ok && i.sure === SURE[0]).length, guessRight = ck.items.filter(i => i.ok && i.sure === SURE[2]).length;
  if (window.HWRecords) HWRecords.add({kind:'checkup', mode:ck.mode, pack:pack.id, packTitle:pack.title, minutes:activeMin(ck),
    limitMinutes:ck.limit ? ck.limit / 60 : null, overtimeParts:ck.overtime, feelBefore:ck.feelBefore, feelAfter:ck.feelAfter, score, of:parts.length,
    questionsRight:ck.items.filter(i => i.ok).length, questions:ck.items.length, sureButWrong:sureWrong, guessedButRight:guessRight,
    items:ck.items.map(i => ({skill:i.skill, name:(pack.skills.find(s => s.id === i.skill) || {}).name, ok:i.ok, sure:i.sure, tags:i.tags || [], parts:i.parts}))});
}
function checkupSummary(pack, ck) {
  const parts = ck.items.flatMap(i => i.parts), score = parts.filter(p => p.ok).length;
  const missed = [...new Set(ck.items.filter(i => !i.ok).map(i => (pack.skills.find(s => s.id === i.skill) || {}).name))];
  return `<b>${score} of ${parts.length}</b> answers right, all on your own! 💪`
    + (missed.length ? `<br><br>Tricky ones today:<br>${missed.map(m => '• ' + HW.esc(m)).join('<br>')}<br><br>Your daily practice will work on these next. That's how you get better!` : '<br><br>Every single one! Amazing! 🌟')
    + '<br><br>Thank you for trying your best. 💛';
}

/* ================= menu, home card ================= */
const mastered = (p, pd) => p.skills.filter(sk => !sk.hidden && pd.skills[sk.id] && pd.skills[sk.id].mastered).length;
const visible = p => p.skills.filter(sk => !sk.hidden).length;
HW.homeCard(() => Object.values(PACKS).map(p => {
  const pd = packDB(p.id), ses = pd.session, doneToday = pd.log.some(l => l.day === today()), m = mastered(p, pd);
  const status = doneToday ? 'Practice done today ✅' : ses && ses.day === today() && !ses.done && ses.items.some(i => i.done) ? 'Keep going ➜' : 'Daily practice: about 10 minutes';
  return `<a class="card practice" href="#practice/${HW.esc(p.id)}"><p class="when">Practice · ${HW.esc(p.subject || '')}${p.test ? ' · Test on ' + HW.esc(HW.fmtDate(p.test)) : ''}</p><h3>${HW.esc(p.title)} 🧠</h3><p class="meta">${status}</p><p class="meta">⭐ ${m} of ${visible(p)} skills mastered</p><div class="bar"><i style="width:${Math.round(100 * m / visible(p))}%"></i></div></a>`;
}).join('') + (Object.values(PACKS).length ? '<a class="card grown" href="#grown-ups"><p class="when">For grown-ups</p><h3>How is she doing? 📊</h3><p class="meta">First-try scores, check-ups vs. real tests, and every saved record.</p></a>' : ''));

function menu(p) {
  const pd = packDB(p.id), doneToday = pd.log.some(l => l.day === today()), m = mastered(p, pd);
  HW.header(p.title + ' 🧠', `⭐ ${m} of ${visible(p)} skills mastered`);
  const card = (href, when, title, meta, cls) => `<a class="card ${cls || ''}" href="${href}"><p class="when">${when}</p><h3>${title}</h3><p class="meta">${meta}</p></a>`;
  HW.app().innerHTML = '<div class="list">'
    + card(`#practice/${p.id}/go`, 'Every day', doneToday ? 'Practise again ▶' : 'Daily practice ▶', doneToday ? 'You already practised today ✅. One more round is fine too!' : 'About 10 minutes. New questions every time, with help when you need it.', 'practice')
    + card(`#checkup/${p.id}/calm`, 'Once or twice a week', 'Check-up 🌱', 'Like a test at home: no hints, no clock, one try each.')
    + card(`#checkup/${p.id}/timed`, 'Before a real test', 'Test mode ⏱', 'Like the real test: no hints, and a clock at the top.')
    + '</div>';
}
HW.activity('practice', rest => { const [id, go] = rest.split('/'); const p = PACKS[id] || Object.values(PACKS)[0]; if (!p) return HW.go(''); go === 'go' ? play(p) : menu(p); });
HW.activity('checkup', rest => { const [id, mode] = rest.split('/'); const p = PACKS[id]; if (!p) return HW.go(''); playCheckup(p, mode === 'timed' ? 'timed' : 'calm'); });

/* ================= grown-ups page ================= */
const pct = (a, b) => b ? Math.round(100 * a / b) : null;
const ago = d => { const n = daysSince(d); return n === 0 ? 'today' : n === 1 ? 'yesterday' : n + ' days ago'; };
const STATUS = s => !s || !s.hist.length ? ['Not started', 'ns'] : s.mastered ? ['Mastered ⭐', 'ms'] : [['', 'Learning, step by step', 'Getting there, with a little help', 'On her own, not yet mastered'][s.level], 'l' + s.level];

/* the comparison that answers "is it the knowledge, or the test?" */
function pressurePanel(p, pd) {
  const recs = window.HWRecords ? HWRecords.all() : [];
  const practice = recs.filter(r => r.kind === 'practice' && r.pack === p.id && daysSince(r.at.slice(0, 10)) < 14);
  const pr = [practice.reduce((a, r) => a + r.firstTry, 0), practice.reduce((a, r) => a + r.of, 0)];
  const cks = mode => recs.filter(r => r.kind === 'checkup' && r.pack === p.id && r.mode === mode);
  const calm = cks('calm'), timed = cks('timed'), real = recs.filter(r => r.kind === 'real-test' && r.pack === p.id);
  const avg = list => list.length ? Math.round(list.reduce((a, r) => a + 100 * r.score / r.of, 0) / list.length) : null;
  const last = list => list.length ? list[list.length - 1] : null;
  const row = (name, list, note) => { const l = last(list);
    return `<div class="cmprow"><div><b>${name}</b><span>${l ? `latest <b>${l.score} of ${l.of}</b> (${pct(l.score, l.of)}%)` : 'none yet'}${list.length > 1 ? ` · average ${avg(list)}% of ${list.length}` : ''}</span></div><small>${l ? HW.esc(l.date || l.at.slice(0, 10)) + (l.title ? ' · ' + HW.esc(l.title) + '. ' : '. ') : ''}${note}</small></div>`; };
  const cAll = [...calm, ...timed], sw = cAll.reduce((a, r) => a + (r.sureButWrong || 0), 0), gr = cAll.reduce((a, r) => a + (r.guessedButRight || 0), 0);
  const worried = cAll.filter(r => r.feelBefore === FEEL[3] || r.feelBefore === FEEL[2]).length;
  const swCount = {}; cAll.forEach(r => (r.items || []).filter(i => !i.ok && i.sure === SURE[0]).forEach(i => { swCount[i.name] = (swCount[i.name] || 0) + 1; }));
  const sureWrongSkills = Object.entries(swCount).sort((a, b) => b[1] - a[1]).slice(0, 3).map(e => e[0]);
  const P = pct(pr[0], pr[1]), C = avg(calm), T = avg(timed), Rl = last(real) ? pct(last(real).score, last(real).of) : null;
  const notes = [];
  if (!calm.length && !timed.length) notes.push('Not enough check-ups yet. This week, do one <b>Check-up 🌱</b> and, a few days later, one <b>Test mode ⏱</b>. Then this panel can compare them.');
  if (C != null && Rl != null && C >= 80 && Rl < 70) notes.push(`At home, with no hints, she scores <b>${C}%</b>, but <b>${Rl}%</b> on the real test. That gap points to <b>test pressure or the test's format</b> more than the math itself. Try Test mode a few times before the next test, use the breathing card, and ask her teacher how she seemed during the test.`);
  else if (C != null && Rl != null && C - Rl >= 20) notes.push(`She scores <b>${C}%</b> in check-ups at home but <b>${Rl}%</b> on the real test. Some of that gap may be test pressure or the format; the rest is still learning (see the skills below).`);
  if (C != null && T != null && C - T >= 15) notes.push(`The clock costs her about <b>${C - T} points</b> (${C}% calm vs ${T}% timed). That suggests time pressure (or speed) is part of the problem.`);
  if (C != null && T != null && Math.abs(C - T) < 10 && Rl != null && T - Rl >= 20) notes.push(`She does about as well with a clock at home (${T}%) as without one, but drops to ${Rl}% at school. Pressure at school may come from the setting (classmates, the real stakes), not the clock.`);
  if (C != null && C < 70) notes.push(`In check-ups she gets <b>${C}%</b> on her own. That is still a <b>knowledge gap</b>: the skills table below shows exactly which pieces.`);
  if (P != null && C != null && P >= 80 && C < 65) notes.push(`She does well in practice (${P}%, where help is close by) but not on her own (${C}%). She may lean on the hints: check-ups show what she can really do alone.`);
  if (sw >= 2) notes.push(`She was <b>sure</b> about ${sw} wrong answer${sw > 1 ? 's' : ''}. Those are real misunderstandings, not nerves${sureWrongSkills.length ? ', mostly in: ' + sureWrongSkills.map(HW.esc).join(', ') : ''}.`);
  if (gr >= 2) notes.push(`She <b>guessed</b> on ${gr} answer${gr > 1 ? 's' : ''} that turned out right: those skills are shakier than the score shows.`);
  if (cAll.length >= 2 && worried >= cAll.length / 2) notes.push(`Before check-ups she often says she feels <b>${FEEL[3]}</b> or <b>${FEEL[2]}</b>. Worth talking about calmly; the worry itself can use up the "thinking space" she needs for math.`);
  return `<h3>Is it the knowledge, or the test?</h3>
    <div class="cmp"><div class="cmprow"><div><b>Daily practice</b><span>${pr[1] ? `<b>${pr[0]} of ${pr[1]}</b> right first try (${P}%)` : 'none yet'}</span></div><small>Last 14 days. Help is close by, so this is the "learning" score.</small></div>
    ${row('Check-up 🌱', calm, 'At home, no hints, no clock: what she knows on her own.')}
    ${row('Test mode ⏱', timed, 'At home, no hints, with a clock: adds time pressure.')}
    ${row('Real tests', real, 'Typed in by you, below.')}</div>`
    + (notes.length ? '<ul class="notes">' + notes.map(n => `<li>${n}</li>`).join('') + '</ul>' : '<p>No big gaps showing yet. Keep going!</p>')
    + '<p class="fine">These are hints, not a diagnosis. They get more reliable with more check-ups.</p>';
}

HW.activity('grown-ups', () => {
  HW.header('How is she doing? 📊', 'Saved on this device. Only her FIRST try at each question counts.');
  let html = '';
  for (const p of Object.values(PACKS)) {
    const pd = packDB(p.id), log = pd.log, week = log.filter(l => daysSince(l.day) < 7);
    const wn = week.reduce((a, l) => a + l.n, 0), wc = week.reduce((a, l) => a + l.clean, 0);
    const days = [...Array(14)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; return log.some(l => l.day === k) ? '🟩' : '⬜'; }).join('');
    html += `<section class="card report"><h2>${HW.esc(p.title)}</h2>
      <p>Practice, last 14 days: <span class="days">${days}</span><br>This week: <b>${week.length}</b> session${week.length === 1 ? '' : 's'}, <b>${wc} of ${wn}</b> right on the first try${wn ? ` (${pct(wc, wn)}%)` : ''}.</p>`
      + pressurePanel(p, pd)
      + `<h3>Add a real test or quiz score</h3><form class="realtest" data-pack="${HW.esc(p.id)}">
        <label>Date <input type="date" name="date" value="${today()}" required></label>
        <label>What <input name="title" placeholder="e.g. Unit 5 test" required></label>
        <label>Score <input type="number" name="score" min="0" required></label>
        <label>Out of <input type="number" name="of" min="1" required></label>
        <label class="wide">Notes <input name="notes" placeholder="e.g. vocab part, what the teacher said"></label>
        <button class="big" type="submit">Save score</button></form>
      <h3>Skills</h3><div class="skills">`
      + p.skills.filter(sk => !sk.hidden).map(sk => { const s = pd.skills[sk.id], [st, c] = STATUS(s), last = s ? s.hist.slice(-10) : [];
        return `<div class="sk"><div class="skt"><b>${HW.esc(sk.name)}</b><span class="pill ${c}">${st}${s && s.redo ? ' · 🔁 redo next time' : ''}</span></div><small>${HW.esc(sk.parent)}</small>${last.length ? `<div class="sk2">First try, last ${last.length}: <b>${last.filter(h => h[2]).length} right</b> <span class="dots">${last.map(h => h[2] ? '●' : '○').join('')}</span> · ${ago(s.last)}</div>` : ''}</div>`; }).join('')
      + '</div>';
    const tags = Object.entries(pd.tags).filter(([t]) => p.tags[t]).sort((a, b) => b[1].n - a[1].n);
    html += '<h3>Mix-ups we caught</h3>' + (tags.length ? '<ul class="mix">' + tags.map(([t, v]) => `<li><b>${HW.esc(p.tags[t].name)}</b>: ${v.n} time${v.n > 1 ? 's' : ''} (last ${ago(v.last)})<br><small>Try at home: ${HW.esc(p.tags[t].tip)}</small></li>`).join('') + '</ul>' : '<p>None yet.</p>')
      + '<p class="fine">How it works: questions use new numbers every time, so remembering answers doesn\'t help. After a miss she gets a short lesson that explains it a different way, then a fresh question of the same kind. A skill moves up after 2 first-try wins in a row and back down after 2 misses. "Mastered" means 3 first-try wins on her own, on at least 2 different days; mastered skills come back for review after 3, then 7 days.</p>'
      + `<p><button class="big ghost" data-reset="${HW.esc(p.id)}">Reset this practice</button></p></section>`;
  }
  html += recordsSection();
  HW.app().innerHTML = '<div class="reports">' + html + '<p><a class="big homeb" href="#">Back home 🏠</a></p></div>';
  wireGrownUps();
});

function recordsSection() {
  if (!window.HWRecords) return '';
  const st = HWRecords.status(), recent = HWRecords.all().slice(-12).reverse();
  const line = r => { const when = new Date(r.at).toLocaleString(undefined, {month:'short', day:'numeric', hour:'numeric', minute:'2-digit'});
    const what = r.kind === 'homework' ? `Homework: ${r.lessonTitle} · ${r.problemTitle}` : r.kind === 'practice' ? `Practice: ${r.packTitle}` : r.kind === 'checkup' ? `${r.mode === 'timed' ? 'Test mode ⏱' : 'Check-up 🌱'}: ${r.packTitle}` : `Real test: ${r.title}`;
    const sc = r.kind === 'homework' || r.kind === 'practice' ? `${r.firstTry} of ${r.of} first try` : `${r.score} of ${r.of}`;
    return `<li><b>${HW.esc(what)}</b> · ${HW.esc(sc)}${r.kind === 'real-test' ? ` <button class="del" data-del="${HW.esc(r.id)}" aria-label="Delete this score">Delete</button>` : ''}<br><small>${HW.esc(when)}${r.minutes != null ? ` · ${r.minutes} min` : ''}${r.feelBefore ? ` · felt ${HW.esc(r.feelBefore)} before, ${HW.esc(r.feelAfter || '?')} after` : ''}</small></li>`; };
  return `<section class="card report"><h2>Every record 🗂️</h2>
    <p>Each homework, practice, check-up and real test score is saved as one record: <b>${st.count}</b> so far on this device.</p>
    ${recent.length ? '<ul class="recs">' + recent.map(line).join('') + '</ul>' : ''}
    <p class="btnrow"><button class="big" id="dl-json">Download all (JSON)</button> <button class="big ghost" id="dl-csv">Download for a spreadsheet (CSV)</button></p>
    <h3>Auto-save to GitHub (optional)</h3>
    <p class="fine">Saves every new record as its own small file in a GitHub repository, on a separate <b>${HW.esc(st.branch)}</b> branch (the website is built from <b>main</b>, so saving never changes the site). Nothing is lost if this phone is reset, and Claude can read her history before writing the next lesson. The token is kept only on this device and is only sent to GitHub.
    Make it at github.com → Settings → Developer settings → Fine-grained tokens: access to <b>only this repo</b>, permission <b>Contents: Read and write</b>.</p>
    <form id="syncform" class="realtest"><label class="wide">Repo (owner/name) <input name="repo" value="${HW.esc(st.repo || st.siteRepo)}" placeholder="you/homework-helper"></label>
      <label class="wide">Token <input name="token" type="password" placeholder="${st.hasToken ? 'saved (leave blank to keep)' : 'github_pat_…'}" autocomplete="off"></label>
      <button class="big" type="submit">Save and sync</button> ${st.hasToken ? '<button class="big ghost" type="button" id="forget">Turn off</button>' : ''}</form>
    <p id="syncstatus">${st.repo ? (st.unsynced ? `${st.unsynced} record${st.unsynced > 1 ? 's' : ''} waiting to sync.` : 'All records synced ✅') + (st.lastError ? ' ' + HW.esc(st.lastError) : '') : 'Auto-save is off.'}</p></section>`;
}
function wireGrownUps() {
  document.querySelectorAll('[data-reset]').forEach(b => b.onclick = () => { const id = b.dataset.reset; if (confirm('Erase practice levels for ' + PACKS[id].title + ' on this device? (Saved records stay.)')) { delete DB[id]; saveDB(); HW.go('grown-ups'); } });
  document.querySelectorAll('form.realtest[data-pack]').forEach(f => f.onsubmit = e => { e.preventDefault(); const d = new FormData(f), p = PACKS[f.dataset.pack];
    HWRecords.add({kind:'real-test', pack:p.id, packTitle:p.title, date:d.get('date'), title:d.get('title'), score:+d.get('score'), of:+d.get('of'), notes:d.get('notes') || ''});
    HW.go('grown-ups'); });
  const j = document.getElementById('dl-json'), c = document.getElementById('dl-csv'), sf = document.getElementById('syncform'), fg = document.getElementById('forget');
  if (j) j.onclick = HWRecords.exportJSON; if (c) c.onclick = HWRecords.exportCSV;
  if (sf) sf.onsubmit = async e => { e.preventDefault(); const d = new FormData(sf), out = document.getElementById('syncstatus'); out.textContent = 'Syncing…';
    await HWRecords.setConfig(d.get('repo'), d.get('token') || null); const st = HWRecords.status();
    out.textContent = st.lastError ? st.lastError : st.unsynced ? `${st.unsynced} still waiting.` : 'All records synced ✅'; };
  if (fg) fg.onclick = () => { HWRecords.forget(); HW.go('grown-ups'); };
  document.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { if (confirm('Delete this test score?')) { HWRecords.remove(b.dataset.del); HW.go('grown-ups'); } });
}

window.registerPack = p => { PACKS[p.id] = p; };
window.PRACTICE = {PACKS, rand, H, genItem, newSession, newCheckup, record, packDB, DB:() => DB, today};
})();
