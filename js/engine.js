/* Homework Helper engine.
   Lessons live in lessons/*.js and call registerLesson({...}); lessons/lessons.json lists the files.
   Practice packs live in practice/*.js (see js/practice.js); practice/packs.json lists them.
   See CLAUDE.md for the formats. Nothing in here is lesson-specific.

   Learning rules built in (see CLAUDE.md "How she learns"):
   - a wrong choice is never greyed out, so she can't just tap until something turns green;
     options with 3+ choices are shuffled again after a miss
   - a specific wrong answer gets its own message (`wrong`), naming the mix-up instead of "try again"
   - answering wrong in under 1.5 seconds gets "slow down and read it", and buttons pause after a miss
   - hooks (onRight/onMiss/onHelp) let the practice system score the FIRST try, not the last */
(() => {
const COLORS = {blue:'#3b82f6',orange:'#f59e0b',green:'#22c55e',pink:'#ec4899',purple:'#8b5cf6',teal:'#14b8a6',red:'#ef4444',yellow:'#eab308'};
const PRAISE = ['Yes! 🎉','You got it! ⭐','Super! 🌟','Great thinking! 💪','Correct! 🙌','Awesome! 🚀'];
const KEY = 'hw-progress-v1';
const LESSONS = [], ACTIVITIES = {}, HOME_CARDS = [];
window.registerLesson = l => LESSONS.push(l);

const $ = id => document.getElementById(id);
const app = $('app'), titleEl = $('title'), subEl = $('sub'), tabs = $('tabs');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const val = x => typeof x === 'function' ? x(R) : x;

let store = {};
try { store = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { store = {}; }
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} };
const prog = (l, p) => ((store[l.id] || {})[p.id]) || null;

/* ---------- routing: #  |  #lessonId  |  #lessonId/problemId  |  #activity/... ---------- */
function route() {
  speakStop();
  const [lid, ...rest] = decodeURIComponent(location.hash.slice(1)).split('/');
  if (ACTIVITIES[lid]) return ACTIVITIES[lid](rest.join('/'));
  const lesson = LESSONS.find(l => l.id === lid);
  if (!lesson) return home();
  const problem = lesson.problems.find(p => p.id === rest[0]);
  if (!problem) return lessonPage(lesson);
  openProblem(lesson, problem);
}
const go = h => { if (location.hash === '#' + h) route(); else location.hash = h; };
function header(title, sub, tabsHtml) { titleEl.textContent = title; subEl.textContent = sub || ''; tabs.innerHTML = tabsHtml || ''; document.title = title === 'My homework' ? 'Homework Helper' : title + ' · Homework Helper'; }

function doneCount(l) { return l.problems.filter(p => (prog(l, p) || {}).fin).length; }
function fmtDate(d) { const [y, m, day] = d.split('-').map(Number); return new Date(y, m - 1, day).toLocaleDateString(undefined, {weekday:'long', month:'long', day:'numeric'}); }

function home() {
  header('My homework', 'Pick one to start. Take your time!');
  const ls = [...LESSONS].sort((a, b) => (!!a.done - !!b.done) || b.date.localeCompare(a.date));
  const extra = HOME_CARDS.map(f => f()).join('');
  app.innerHTML = ls.length || extra ? '<div class="list">' + extra + ls.map(l => {
    const n = l.problems.length, d = l.done ? n : doneCount(l);
    const when = l.test ? `Test on ${fmtDate(l.test)}` : fmtDate(l.date);
    return `<a class="card" href="#${esc(l.id)}"><p class="when">${esc(when)} · ${esc(l.subject || '')}</p><h3>${esc(l.title)}</h3><p class="meta">${l.done ? 'Finished ✅ (you can still practise)' : d === n ? 'All done! ✅' : `${d} of ${n} done`}${l.test && !l.done ? ' · Practise a little every day until then! 📅' : ''}${l.links && l.links.length && !l.done ? ' · Review game inside! 🎮' : ''}</p><div class="bar"><i style="width:${Math.round(100 * d / n)}%"></i></div></a>`;
  }).join('') + '</div>' : '<div class="card empty"><h2>No homework yet!</h2><p>Check back soon. 😊</p></div>';
}

function lessonPage(l) {
  header(l.title, l.intro || 'Pick a problem to start.');
  const ext = (l.links || []).map(x => `<a class="card ext" href="${esc(x.url)}" target="_blank" rel="noopener"><p class="when">${esc(x.tab || 'Extra practice')} ↗</p><h3>${esc(x.title)}</h3><p class="meta">${esc(x.text || 'Opens in a new tab.')}</p></a>`).join('');
  app.innerHTML = '<div class="list">' + ext + l.problems.map((p, k) => {
    const s = prog(l, p);
    return `<a class="card" href="#${esc(l.id)}/${esc(p.id)}"><p class="when">${esc(p.tab || 'Problem ' + (k + 1))}</p><h3>${esc(p.title)}</h3><p class="meta">${s && s.fin ? 'Done! ✅' : s && s.i ? 'Keep going ➜' : 'Not started yet'}</p></a>`;
  }).join('') + '</div>';
}

/* ---------- problem player ---------- */
let L, P, R, view, tries, entry, shownAt = 0, token = 0, fig = null, attempt = null;
const els = {};

function openProblem(lesson, problem) {
  L = lesson; P = problem; fig = null;
  const tabList = (L.problems || []).length > 1 && !P.notabs
    ? L.problems.map((p, k) => `<a href="#${esc(L.id)}/${esc(p.id)}" class="${p === P ? 'on' : ''}">${esc(p.tab || 'Problem ' + (k + 1))}${(prog(L, p) || {}).fin ? ' ✓' : ''}</a>`).join('') : '';
  header(L.title, P.sub || '', tabList);
  document.title = P.title + ' · ' + L.title;
  const hasFig = !!P.figure || P.steps.some(s => s.figure), ch = !!P.choices, work = !P.hideWork;
  app.innerHTML = `<div class="wrap${hasFig ? '' : ' nofig'}" id="wrap">${hasFig ? '<div class="card figcard" id="figcard"><svg id="fig" role="img" aria-label="The shape for this question"></svg></div>' : ''}<section class="card panel"><div id="q"></div><div id="fb" aria-live="polite"></div><div id="ctl"></div></section></div>`
    + (ch || work ? `<div class="row2${ch && work ? '' : ' solo'}">${ch ? '<section class="card"><h2>The choices</h2><div id="choices" class="chs"></div></section>' : ''}${work ? '<section class="card"><h2>Your work</h2><ol id="work"></ol></section>' : ''}</div>` : '');
  for (const id of ['fig','figcard','wrap','q','fb','ctl','choices','work']) els[id] = $(id);
  R = build(P.nosave ? null : prog(L, P));
  /* homework attempts are recorded too (js/records.js), one record per time she plays a problem to the end */
  attempt = P.nosave ? null : {kind:'homework', lesson:L.id, lessonTitle:L.title, problem:P.id, problemTitle:P.title, started:new Date().toISOString(), t0:Date.now(), last:Date.now(), active:0, resumed:R.i > 0, steps:[]};
  show();
}
function build(saved) {
  const r = {mark:{}, work:[], picks:[], i:0, fin:false, steps:[...P.steps]};
  R = r;
  if (saved) {
    r.mark = saved.mark || {}; r.work = saved.work || []; r.fin = !!saved.fin;
    for (const p of saved.picks || []) p.help ? applyHelp(r, p.at) : applyPick(r, p.at, p.c);
    r.i = Math.min(saved.i || 0, r.steps.length - 1);
  }
  return r;
}
function save() {
  if (P.nosave) return;
  (store[L.id] = store[L.id] || {})[P.id] = {i:R.i, mark:R.mark, work:R.work, picks:R.picks, fin:R.fin};
  persist();
}
const hook = (name, ...a) => { if (typeof P[name] === 'function') return P[name](...a, R); };

/* ---------- figure (each step can bring its own: step.figure, else problem.figure) ---------- */
const piece = n => fig && fig.pieces && fig.pieces[n];
const TILEC = ['blue', 'orange', 'green', 'pink', 'teal', 'yellow', 'red', 'purple'];
const cellsOf = f => {
  if (f._cells) return f._cells;
  const seen = new Set(), out = [];
  for (const n of f.area || []) { const p = f.pieces[n];
    for (let y = p.y; y < p.y + p.h; y++) for (let x = p.x; x < p.x + p.w; x++) { const k = x + ',' + y; if (!seen.has(k)) { seen.add(k); out.push([x, y]); } } }
  return (f._cells = out.sort((a, b) => a[1] - b[1] || a[0] - b[0]));
};
function setFig(f) {
  if (!els.figcard) return;
  if (f !== fig) { fig = f; if (f) els.fig.setAttribute('viewBox', f.viewBox); }
  els.figcard.hidden = !f; els.wrap.classList.toggle('nofig', !f);
}
const inP = (p, x, y) => x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h;
function numbers(c) {
  const m = {}, p = piece(c.piece);
  if (c.how === 'all') cellsOf(fig).forEach(([x, y], k) => m[x + ',' + y] = k + 1);
  else if (c.how === 'piece') { let k = 1; for (let y = p.y; y < p.y + p.h; y++) for (let x = p.x; x < p.x + p.w; x++) m[x + ',' + y] = k++; }
  else if (c.how === 'col') for (let k = 0; k < p.h; k++) m[p.x + ',' + (p.y + p.h - 1 - k)] = k + 1;
  else if (c.how === 'row') for (let k = 0; k < p.w; k++) m[(p.x + k) + ',' + (p.y + p.h - 1)] = k + 1;
  return m;
}
function draw() {
  if (!fig || !els.fig) return;
  const f = fig, U = f.unit;
  let s = f.pre || '';
  const ps = (view.pieces || []).map(piece).filter(Boolean), fp = view.focus && piece(view.focus);
  const tl = view.tile;
  for (const [x, y] of cellsOf(f)) {
    const hit = ps.filter(p => inP(p, x, y)), tn = tl && tl.n[x + ',' + y];
    const fill = tl ? (tn ? COLORS[TILEC[(y - tl.y0) % TILEC.length]] : 'var(--cell)') : hit.length > 1 ? COLORS.purple : hit.length ? COLORS[hit[0].color] || hit[0].color : 'var(--cell)';
    if (tl) { s += `<rect class="cell tap${tn ? ' on' : ''}" data-k="${x},${y}" x="${x * U + 1.5}" y="${y * U + 1.5}" width="${U - 3}" height="${U - 3}" rx="${U > 30 ? 5 : 3}" fill="${fill}"/>`
      + (tn ? `<text class="cn" x="${x * U + U / 2}" y="${y * U + U / 2 + 6}" style="font-size:${U > 30 ? 18 : Math.round(U * .55)}px">${tn}</text>` : ''); continue; }
    const dim = fp && !inP(fp, x, y) ? ' dim' : '';
    s += f.dots ? `<circle class="cell${dim}" cx="${x * U + U / 2}" cy="${y * U + U / 2}" r="${U * .36}" fill="${fill}"/>`
      : `<rect class="cell${dim}" x="${x * U + 1.5}" y="${y * U + 1.5}" width="${U - 3}" height="${U - 3}" rx="${U > 30 ? 5 : 3}" fill="${fill}"/>`;
    const n = view.nums && view.nums[x + ',' + y];
    const t = hit.length > 1 && view.overlap ? '×2' : n || '';
    if (t) s += `<text class="cn" x="${x * U + U / 2}" y="${y * U + U / 2 + 6}" style="font-size:${U > 30 ? 18 : Math.round(U * .55)}px${hit.length ? '' : ';fill:var(--ink)'}">${t}</text>`;
  }
  if (f.outline) s += `<path class="outline" d="${f.outline}"/>`;
  if (view.trace && f.sides) f.sides.forEach(([x1, y1, x2, y2], i) => { const on = view.trace.on.includes(i);
    s += (on ? `<line class="walked" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>` : `<line class="side" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`)
      + `<line class="sidehit" data-i="${i}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`; });
  s += view.extra || '';
  if (view.cut) s += `<line class="cutdone" ${f.cuts[view.cut].done}/>`;
  for (const c of view.cuts || []) s += `<g class="cut" data-cut="${c}" tabindex="0" role="button" aria-label="${esc(f.cuts[c].label)}"><line class="hitl" ${f.cuts[c].line}/><line class="dash" ${f.cuts[c].line}/></g>`;
  s += view.labels != null ? view.labels : (f.labels || '');
  els.fig.innerHTML = s;
  if (tl) els.fig.querySelectorAll('.tap').forEach(c => { c.onclick = () => tapCell(c.dataset.k); });
  if (view.trace) els.fig.querySelectorAll('.sidehit').forEach(l => { l.onclick = () => tapSide(+l.dataset.i); });
  els.fig.querySelectorAll('.cut').forEach(g => { g.onclick = () => pickCut(g.dataset.cut); g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickCut(g.dataset.cut); } }; });
}
/* {blue} → swatch + label, {#blue} → swatch only (for pieces of the current figure) */
function fmt(s) {
  return String(s == null ? '' : s).replace(/\{(#?)([a-zA-Z0-9_]+)\}/g, (m, only, n) => {
    const p = piece(n); if (!p) return m;
    const sw = `<i class="sw" style="background:${COLORS[p.color] || p.color}"></i>`;
    return only ? sw : sw + esc(p.label || n);
  });
}
function drawSide() {
  if (els.choices) els.choices.innerHTML = Object.keys(P.choices).map(k => `<div class="ch ${R.mark[k] === 'x' ? 'x' : R.mark[k] ? 'o' : ''}"><b>${esc(k)}</b><span>${esc(P.choices[k])}</span>${R.mark[k] === 'o' ? '<em>circled ⭕</em>' : R.mark[k] === 'x' ? '<em>crossed out</em>' : R.mark[k] ? `<em>✓ ${esc(R.mark[k])}</em>` : ''}</div>`).join('');
  if (els.work) els.work.innerHTML = R.work.length ? R.work.map(w => `<li>${fmt(w)}</li>`).join('') : '<li class="none">Your answers will show up here.</li>';
}

/* ---------- speech: `say` (spelling) and the read-aloud button ---------- */
/* Read-aloud is ON by default: every question (with its choices), every message box, and each square or side she taps.
   The 🔊/🔇 button in the header mutes it, remembered on this device. speak(t, true) queues instead of interrupting. */
let voiceOn = (() => { try { return localStorage.getItem('hw-voice') !== 'off'; } catch (e) { return true; } })();
/* use the most natural English voice the phone has (Premium / Enhanced / Natural / Google voices), never the novelty
   or old robotic ones; voices load late on some phones, so pick again when the list changes */
let bestVoice = null;
const NOVELTY = /albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|grandma|grandpa|eddy|flo|reed|rocko|sandy|shelley/i;
function pickVoice() {
  try {
    const score = v => (/^en[-_]US/i.test(v.lang) ? 6 : /^en/i.test(v.lang) ? 3 : -99) + (/premium/i.test(v.name) ? 8 : 0) + (/enhanced|natural|neural|wavenet|online/i.test(v.name) ? 6 : 0)
      + (/google/i.test(v.name) ? 4 : 0) + (/samantha|ava|zoe|allison|susan|aria|jenny|nicky/i.test(v.name) ? 2 : 0) + (v.localService === false ? 1 : 0) + (NOVELTY.test(v.name) ? -20 : 0);
    const vs = speechSynthesis.getVoices().filter(v => score(v) > 0).sort((a, b) => score(b) - score(a));
    bestVoice = vs[0] || null;
  } catch (e) {}
}
try { pickVoice(); speechSynthesis.addEventListener('voiceschanged', pickVoice); } catch (e) {}
function speak(t, queue, rate) { try { if (!t) return; if (!queue) speechSynthesis.cancel(); if (!bestVoice) pickVoice(); const u = new SpeechSynthesisUtterance(t);
  if (bestVoice) { u.voice = bestVoice; u.lang = bestVoice.lang; } else u.lang = 'en-US'; u.rate = rate || .95; u.pitch = 1; speechSynthesis.speak(u); } catch (e) {} }
const voice = (t, queue, rate) => { if (voiceOn) speak(t, queue, rate); };
function speakStop() { try { speechSynthesis.cancel(); } catch (e) {} }
const UNITW = {ft:'feet', 'in.':'inches', cm:'centimeters', m:'meters', yd:'yards'};
const plainText = h => { const d = document.createElement('div'); d.innerHTML = h; d.querySelectorAll('svg').forEach(x => x.remove());
  return d.textContent.replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu, '').replace(/×/g, ' times ').replace(/ − /g, ' minus ').replace(/ = \?/g, ' equals what?').replace(/ = /g, ' equals ')
    .replace(/_{2,}/g, ' blank ').replace(/(\d+) (ft|in\.|cm|m|yd)(?=[\s.,!?)]|$)/g, (m, n, u) => `${n} ${UNITW[u]}`).replace(/\s+/g, ' ').replace(/([.!?])\s*\.+/g, '$1').trim(); };
function voiceButton() {
  const b = document.getElementById('voice'); if (!b) return;
  b.textContent = voiceOn ? '🔊' : '🔇'; b.setAttribute('aria-label', voiceOn ? 'Reading out loud is on. Tap to mute.' : 'Reading out loud is off. Tap to turn it on.');
  b.onclick = () => { voiceOn = !voiceOn; try { localStorage.setItem('hw-voice', voiceOn ? 'on' : 'off'); } catch (e) {} voiceButton(); if (voiceOn) speak('Reading out loud is on.'); else speakStop(); };
}
voiceButton();

/* ---------- steps ---------- */
let showing = false, pendingFb = '';
/* the message box: shown, and read out loud (while a step is opening it is queued after the question) */
const fb = (m, c, silent) => { els.fb.className = c || ''; els.fb.innerHTML = m || ''; if (!m || silent) return; if (showing) pendingFb = plainText(m); else voice(plainText(m)); };
const ctlInputs = () => els.ctl.querySelectorAll('button,input');
const lock = () => ctlInputs().forEach(b => b.disabled = true);
/* pause the controls for a moment after a miss, so she reads the message before trying again */
function lockFor(ms, then) {
  lock(); const t = token;
  setTimeout(() => { if (t !== token || els.ctl.querySelector('.next')) return; ctlInputs().forEach(b => b.disabled = false); if (then) then(); const inp = $('wordIn'); if (inp) inp.focus({preventScroll:true}); }, ms);
}
function nextBtn() { const b = document.createElement('button'); b.className = 'big next'; b.textContent = 'Next ➜'; b.onclick = advance; els.ctl.appendChild(b); b.focus({preventScroll:true}); }
function advance() { R.i++; save(); show(); }
function btns(list, cls) { const d = document.createElement('div'); d.className = 'opts' + (cls ? ' ' + cls : ''); const long = list.some(([t]) => t.length > 28); for (const [t, f] of list) { const b = document.createElement('button'); b.textContent = t; if (long) b.className = 'long'; b.onclick = () => f(b); d.appendChild(b); } els.ctl.appendChild(d); return d; }
const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
function choiceButtons(st, order) {
  const old = els.ctl.querySelector('.opts.choice'); if (old) old.remove();
  let list;
  if (st.options === 'choices-left') list = Object.keys(P.choices).filter(k => !R.mark[k]).map(k => [`${k}.  ${P.choices[k]}`, b => answer(k === st.answer, b, k)]);
  else list = (order || st.options).map(o => [String(o), b => answer(o === st.answer, b, o)]);
  const d = btns(list, 'choice');
  els.ctl.insertBefore(d, els.ctl.firstChild);
}

function show() {
  const st = R.steps[R.i]; tries = 0; entry = ''; token++; shownAt = Date.now(); fb(''); showing = true; pendingFb = '';
  if (attempt) { attempt.active += Math.min(shownAt - attempt.last, 120000); attempt.last = shownAt; }   // active time only (gaps capped at 2 minutes)
  setFig(st.figure || P.figure || null);
  view = Object.assign({pieces:[], cuts:[], cut:null, nums:null, overlap:false, focus:null, extra:'', k:0}, st.show || {});
  if (st.type === 'cut') { if (st.prev) Object.assign(view, fig.cuts[st.prev].show); view.cuts = st.cuts; }
  draw(); drawSide();
  const n = R.steps.slice(0, R.i + 1).filter(s => s.type !== 'start' && s.type !== 'end' && s.type !== 'rate').length;
  const plain = st.type === 'start' || st.type === 'end' || st.type === 'rate';
  const label = val(st.label) || (plain ? '' : `Step ${n}`);
  const q = fmt(val(st.q || st.title)), text = st.text ? fmt(val(st.text)) : '';
  const readBtn = !st.say && st.type !== 'end' ? '<button class="say mini" type="button" aria-label="Read the question out loud">🔊 Read it</button>' : '';
  els.q.innerHTML = (label || readBtn ? `<p class="step">${esc(label)}${readBtn}</p>` : '') + `<h2>${q}</h2>` + (text ? `<p class="txt">${text}</p>` : '') + (st.pic ? `<div class="pic" aria-hidden="true">${st.pic}</div>` : '')
    + (st.say ? '<button class="say" type="button">Hear it 🔊</button>' : '');
  const sayBtn = els.q.querySelector('.say');
  const choicesText = st.type === 'choice' && Array.isArray(st.options) ? ' ' + (st.options.length === 2 ? `${st.options[0]}, or ${st.options[1]}?` : st.options.map(String).join('. ') + '.')
    : st.type === 'choice' && st.options === 'choices-left' ? ' ' + Object.keys(P.choices).filter(k => !R.mark[k]).map(k => `${k}: ${P.choices[k]}`).join('. ') + '.'
    : st.type === 'rate' ? ' ' + st.options.join('. ') + '.' : '';
  /* don't read the choices if the question already says them ("Is that 16 feet or 16 square feet?") */
  const norm = x => plainText(String(x)).toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const qn = norm(q + ' ' + text), saysAll = Array.isArray(st.options) && st.options.every(o => qn.includes(norm(o)));
  const readAll = () => plainText(q + '. ' + text + (saysAll ? '' : choicesText));
  if (st.say) { sayBtn.onclick = () => speak(st.say); voice(st.say); }
  else if (sayBtn) sayBtn.onclick = () => speak(readAll());
  els.ctl.innerHTML = '';
  if (st.type === 'start') btns([[st.button || "Let's go! 🚀", advance]]);
  else if (st.type === 'choice') choiceButtons(st);
  else if (st.type === 'number') {
    els.ctl.innerHTML = '<div class="ans" id="ans" aria-live="polite">?</div><div class="pad">' + [1,2,3,4,5,6,7,8,9].map(k => `<button data-k="${k}">${k}</button>`).join('') + '<button data-k="del" aria-label="Erase">⌫</button><button data-k="0">0</button><button data-k="ok" class="ok">Check ✓</button></div>';
    els.ctl.querySelectorAll('.pad button').forEach(b => b.onclick = () => key(b.dataset.k));
  } else if (st.type === 'word') {
    els.ctl.innerHTML = '<form class="word"><input id="wordIn" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Your answer"><button class="big" type="submit">Check ✓</button></form>';
    const inp = $('wordIn');
    els.ctl.querySelector('form').onsubmit = e => { e.preventDefault(); if (inp.disabled) return; const v = inp.value.trim().toLowerCase(); if (!v) { fb('Type your answer first.', 'bad'); return; } const ok = [].concat(st.answer).some(a => String(a).toLowerCase() === v); answer(ok, inp, v); if (!ok) inp.select(); };
    inp.focus({preventScroll:true});
  } else if (st.type === 'build') btns([[st.button || 'Show me ➕', revealNext]]);
  else if (st.type === 'trace') { view.trace = {on:[]}; draw(); if (st.start) fb(fmt(st.start), 'note'); }   // the question already says what to tap: no second copy
  else if (st.type === 'tile') { const cs = cellsOf(fig); view.tile = {n:{}, count:0, y0:Math.min(...cs.map(c => c[1])), rows:false}; draw(); if (st.start) fb(fmt(st.start), 'note'); }
  else if (st.type === 'rate') btns(st.options.map(o => [String(o), () => { hook('onRate', st, o); advance(); }]), 'rate');
  else if (st.type === 'cut') btns(st.cuts.map(c => [fig.cuts[c].label, () => pickCut(c)]));
  else if (st.type === 'end') endButtons();
  if (innerWidth <= 600) { const top = (els.figcard && !els.figcard.hidden ? els.figcard : els.q.closest('.card')).getBoundingClientRect().top + scrollY - 6; scrollTo(0, Math.max(0, top)); }
  if (st.help && !P.test) {
    const b = document.createElement('button'); b.className = 'helpb'; b.textContent = 'Break it down 🧩'; b.onclick = helpNow;
    const ans = $('ans');
    if (ans) { const row = document.createElement('div'); row.className = 'ansrow'; ans.replaceWith(row); row.append(ans, b); }   // next to the answer box, so it's always on screen
    else { const d = document.createElement('div'); d.className = 'opts helpbar'; d.appendChild(b); els.ctl.appendChild(d); }
  }
  hook('onShow', st);
  showing = false;
  if (!st.say) voice(st.type === 'end' ? plainText(q + '. ' + text) : readAll());
  if (pendingFb) voice(pendingFb, true);
}
/* tile: she covers the shape herself, one square at a time, and each square gets the next number.
   With rows:true, once she has counted one whole row by hand, tapping an empty row adds the whole row at once
   (counting one by one grows into counting by rows: rows × squares in each row). */
function tapCell(k) {
  const st = R.steps[R.i], t = view.tile; if (!t || st.type !== 'tile' || els.ctl.querySelector('.next')) return;
  if (t.n[k]) { fb('That square already has a number. Find one without a number! 👀', 'note'); return; }
  const before = t.count;
  const cs = cellsOf(fig), [kx, ky] = k.split(',').map(Number);
  const row = cs.filter(c => c[1] === ky), rowEmpty = row.every(c => !t.n[c[0] + ',' + c[1]]);
  const fullRow = y => cs.filter(c => c[1] === y).every(c => t.n[c[0] + ',' + c[1]]);
  if (st.rows && t.rows && rowEmpty) { for (const [x] of row.sort((a, b) => a[0] - b[0])) t.n[x + ',' + ky] = ++t.count; t.rowTaps = (t.rowTaps || 0) + 1; }
  else t.n[k] = ++t.count;
  const ys = [...new Set(cs.map(c => c[1]))].sort((a, b) => a - b), done = ys.filter(fullRow).length, per = cs.filter(c => c[1] === ys[0]).length;
  draw();
  voice(t.count - before > 1 ? `${before} plus ${t.count - before} makes ${t.count}` : String(t.count), false, 1.05);   // "1", "2", … or "5 plus 5 makes 10" for a whole row
  const then = m => voice(plainText(m), true);   // after the number, the message
  if (t.count >= cs.length) { lock(); const m = fmt(st.done || `You counted all <b>${t.count}</b> squares! 🎉`); fb(m, 'good', true); then(m); hook('onTile', st, t); nextBtn(); return; }
  if (st.rows && !t.rows && fullRow(ky)) { t.rows = true; const m = `Row ${ys.indexOf(ky) + 1} has <b>${row.length}</b> squares. Every row has the same number! Now tap an empty row to add the <b>whole row</b> at once. ➕`; fb(m, 'good', true); then(m); return; }
  fb(st.rows && t.rows && done ? `<b>${done}</b> row${done > 1 ? 's' : ''} so far: ${Array(done).fill(per).join(' + ')}${(t.count - done * per) ? '' : ` = <b>${t.count}</b>`}` : `<b>${t.count}</b> counted so far.`, 'note', true);
}
/* trace: she walks around the shape by tapping every side; each side turns red and its length joins the sum.
   A side can't be walked twice, and it isn't done until every side is red (so no side gets left out). */
function tapSide(i) {
  const st = R.steps[R.i], t = view.trace; if (!t || st.type !== 'trace' || els.ctl.querySelector('.next')) return;
  if (t.on.includes(i)) { fb('You already walked that side! Find one that isn\'t red yet. 👀', 'note'); return; }
  t.on.push(i); draw();
  const expr = t.on.map(j => st.values[j]).join(' + '), n = fig.sides.length;
  voice(String(st.values[i]), false, 1.05);
  if (t.on.length >= n) { lock(); const m = fmt(st.done || `You walked all <b>${n}</b> sides: ${expr}`); fb(m, 'good', true); voice(plainText(m), true); nextBtn(); }
  else fb(`${t.on.length} side${t.on.length > 1 ? 's' : ''} walked: ${expr}`, 'note', true);
}
/* build: each tap reveals the next part of the picture ({pieces, svg, labels, note}); she watches the area get built */
function revealNext() {
  const st = R.steps[R.i], r = st.reveal[view.k++];
  if (r.pieces) view.pieces = r.pieces;
  if (r.svg != null) view.extra = r.svg;
  if (r.labels != null) view.labels = r.labels;
  draw(); fb(fmt(r.note || ''), r.note ? 'good' : '');
  if (view.k >= st.reveal.length) { lock(); nextBtn(); }
}
function logStep(st, ok, given) {
  const q = plainText(fmt(val(st.q || ''))).slice(0, 160);
  const last = attempt.steps[attempt.steps.length - 1];
  if (last && last.at === R.i && last.q === q) { if (!ok) last.wrong.push(given); else { last.ok = true; last.ms = Date.now() - shownAt; } return; }
  attempt.steps.push({at:R.i, q, first:ok, ok, wrong:ok ? [] : [given], ms:ok ? Date.now() - shownAt : null});
}
function endButtons() {
  if (attempt && !attempt.logged && window.HWRecords) {
    attempt.logged = true; const s = attempt.steps;
    HWRecords.add(Object.assign({}, attempt, {t0:undefined, logged:undefined, minutes:Math.round(attempt.active / 6000) / 10, last:undefined, active:undefined, firstTry:s.filter(x => x.first).length, of:s.length}));
  }
  if (P.endList) { btns(P.endList(R)); return; }
  if (!R.fin) { R.fin = true; save(); tabs.querySelector('a.on') && (tabs.querySelector('a.on').textContent += ' ✓'); }
  const ps = L.problems || [], k = ps.indexOf(P), nx = ps.slice(k + 1).concat(ps.slice(0, k)).find(p => !(prog(L, p) || {}).fin);
  const list = [];
  if (nx) list.push([`Go to ${nx.tab || 'the next problem'} ➜`, () => go(L.id + '/' + nx.id)]);
  else list.push(['All done! Back home 🏠', () => go('')]);
  if (fig && cellsOf(fig).length) list.push(['Count all the squares 🔢', () => { view.nums = view.nums ? null : numbers({how:'all'}); draw(); fb(view.nums ? 'Every square has a number now. Does the last number match your total?' : '', 'good'); }]);
  list.push(['Start this one over', () => { delete (store[L.id] || {})[P.id]; persist(); R = build(null); show(); }]);
  btns(list);
}
function key(k) {
  const st = R.steps[R.i]; if (st.type !== 'number' || els.ctl.querySelector('.next')) return;
  const a = $('ans'), pad = els.ctl.querySelector('.pad button'); if (pad && pad.disabled) return;
  if (k === 'del') entry = entry.slice(0, -1);
  else if (k === 'ok') { if (!entry) { fb('Tap the numbers to type your answer first.', 'bad'); return; } answer(+entry === st.answer, a, +entry); return; }
  else if (entry.length < 4) entry += k;
  a.textContent = entry || '?';
}
/* the message for a specific wrong answer: wrong: {14: 'msg'} or {14: {say:'msg', tag:'added-for-area'}} */
function wrongFor(st, given) {
  if (!st.wrong || given == null) return null;
  const w = st.wrong[String(given)] ?? st.wrong[String(given).toLowerCase()];
  return w == null ? null : typeof w === 'string' ? {say:w} : w;
}
function answer(ok, el, given) {
  const st = R.steps[R.i];
  /* test mode (check-ups): one try, no hints, no right/wrong shown until the end */
  if (P.test) { hook('onTest', st, ok, given, Date.now() - shownAt); lock(); advance(); return; }
  if (attempt) logStep(st, ok, given);
  if (ok) {
    if (st.mark) Object.assign(R.mark, st.mark);
    if (st.log) R.work.push(val(st.log));
    drawSide(); lock(); save();
    fb(PRAISE[Math.floor(Math.random() * PRAISE.length)] + (st.yes ? ' ' + fmt(val(st.yes)) : ''), 'good');
    hook('onRight', st, tries === 0);
    nextBtn();
    return;
  }
  tries++;
  const w = wrongFor(st, given), quick = Date.now() - shownAt < 1500;
  hook('onMiss', st, w && w.tag || (quick ? 'rushed' : null), given);
  el.classList.remove('shake'); void el.getBoundingClientRect(); el.classList.add('shake');
  if (st.type === 'number') { entry = ''; setTimeout(() => { const a = $('ans'); if (a && !els.ctl.querySelector('.next')) a.textContent = '?'; }, 450); }
  if (quick && !w && tries === 1) { fb('Whoa, slow down 🐢 Read the question again, then answer.', 'bad'); lockFor(2500); return; }
  if (st.help && (!w || tries >= 2)) {
    lock(); fb((w ? fmt(w.say) + ' ' : 'Not quite. ') + "Let's break it into smaller steps! 🧩", 'bad');
    const t = token; setTimeout(() => { if (t === token) helpNow(true); }, w ? 2600 : 1100);
    return;
  }
  const reshuffle = st.type === 'choice' && Array.isArray(st.options) && st.options.length > 2 && !st.keepOrder;
  /* third miss: never stuck. Practice shows a worked example (then she still types the answer herself, and a new
     question of the same kind comes back later); homework asks for a grown-up instead of showing the answer */
  if (tries >= 3) {
    hook('onExplain', st);
    fb(st.explain ? `Let's work it out together 💡 ${fmt(val(st.explain))}<br><b>Now you answer it.</b>` : `Not quite. ${fmt(st.hint2 || st.hint || '')}<br>Still stuck? Ask a grown-up to work this one out with you. 💛`, 'note');
    if (st.count && fig) { view.nums = numbers(st.count); draw(); }
    lockFor(2500, reshuffle ? () => choiceButtons(st, shuffle(st.options)) : null);
    return;
  }
  const two = tries >= 2 && st.hint2;
  const msg = w ? fmt(w.say) + (two ? ' ' + fmt(st.hint2) : '') : fmt(two ? st.hint2 : st.hint || '');
  fb('Not quite. ' + msg, 'bad');
  if (two && st.count && fig) { view.nums = numbers(st.count); draw(); }
  lockFor(w || two ? 1800 : 1200, reshuffle ? () => choiceButtons(st, shuffle(st.options)) : null);
}
function applyPick(r, at, c) {
  const st = r.steps[at], cut = (st.figure || P.figure).cuts[c];
  r.picks.push({at, c});
  const left = st.cuts.filter(x => x !== c);
  const extra = left.length && st.againQ ? [{type:'cut', q:st.againQ, cuts:left, prev:c, figure:st.figure}] : [];
  r.steps.splice(at + 1, 0, ...cut.steps.map(x => Object.assign({figure:st.figure, label:st.label, _item:st._item}, x)), ...extra);
}
/* help: smaller teaching steps slotted in before this step; the step is then asked again (q replaced by `after`) */
function applyHelp(r, at) {
  const st = r.steps[at]; if (!st || !st.help) return;
  r.picks.push({at, help:1});
  const again = Object.assign({}, st, {help:null}, typeof st.after === 'string' ? {q:st.after} : st.after || {});
  r.steps.splice(at, 1, ...st.help.map(h => Object.assign({figure:st.figure, label:st.label, _item:st._item}, h)), again);
}
function helpNow(auto) {
  const st = R.steps[R.i]; if (!st.help || els.ctl.querySelector('.next')) return;
  if (auto !== true) hook('onHelp', st);
  applyHelp(R, R.i); save(); show();
}
function pickCut(c) {
  const st = R.steps[R.i]; if (st.type !== 'cut' || !st.cuts.includes(c) || els.ctl.querySelector('.next')) return;
  applyPick(R, R.i, c);
  Object.assign(view, fig.cuts[c].show, {cuts:[], nums:null}); draw(); lock(); save();
  fb(fmt(fig.cuts[c].said || 'Nice cut! ✂️'), 'good');
  nextBtn();
}
document.addEventListener('keydown', e => {
  if (!R || !P || !els.ctl || !document.body.contains(els.ctl) || R.steps[R.i].type !== 'number') return;
  if (/^[0-9]$/.test(e.key)) key(e.key); else if (e.key === 'Backspace') key('del'); else if (e.key === 'Enter' && !els.ctl.querySelector('.next')) { e.preventDefault(); key('ok'); }
});

/* API for practice packs (js/practice.js) and the tests */
window.HW = {
  lessons: LESSONS, COLORS, esc, fmtDate, go, header, speak, app: () => app,
  activity: (id, fn) => { ACTIVITIES[id] = fn; },
  homeCard: fn => HOME_CARDS.push(fn),
  play: (lesson, problem) => openProblem(lesson, problem),
  /* test hooks (tests/check.js only): answer the current step right, or wrong */
  step: () => R && R.steps[R.i],
  help: helpNow,
  solve() {
    const st = R.steps[R.i];
    if (st.type === 'start' || st.type === 'build' || st.type === 'tile' || st.type === 'trace') return advance();
    if (st.type === 'cut') { pickCut(st.cuts[0]); return advance(); }
    if (st.type === 'end') return;
    if (st.type === 'rate') { hook('onRate', st, st.options[0]); return advance(); }
    answer(true, els.ctl); if (!P.test) advance();
  },
  miss(given) { shownAt = 0; answer(false, els.ctl, given); },
  plainText, fmt: x => fmt(x)
};

/* ---------- boot ---------- */
async function loadList(list, dir, required) {
  let files;
  try { files = await (await fetch(list, {cache:'no-cache'})).json(); } catch (e) { if (required) throw e; return; }
  for (const f of files) await new Promise((ok, bad) => { const s = document.createElement('script'); s.src = dir + f; s.onload = ok; s.onerror = () => bad(new Error('Could not load ' + f)); document.body.appendChild(s); });
}
async function boot() {
  try { await loadList('lessons/lessons.json', 'lessons/', true); await loadList('practice/packs.json', 'practice/', false); }
  catch (e) { app.innerHTML = `<div class="card empty"><h2>Oops, something didn't load.</h2><p>${esc(e.message)}</p><p>Try refreshing the page.</p></div>`; return; }
  addEventListener('hashchange', route);
  route();
}
boot();
})();
