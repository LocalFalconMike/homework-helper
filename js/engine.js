/* Homework Helper engine.
   Lessons live in lessons/*.js and call registerLesson({...}); lessons/lessons.json lists the files.
   See CLAUDE.md for the lesson format. Nothing in here is lesson-specific. */
(() => {
const COLORS = {blue:'#3b82f6',orange:'#f59e0b',green:'#22c55e',pink:'#ec4899',purple:'#8b5cf6',teal:'#14b8a6',red:'#ef4444',yellow:'#eab308'};
const PRAISE = ['Yes! 🎉','You got it! ⭐','Super! 🌟','Great thinking! 💪','Correct! 🙌','Awesome! 🚀'];
const KEY = 'hw-progress-v1';
const LESSONS = [];
window.registerLesson = l => LESSONS.push(l);

const $ = id => document.getElementById(id);
const app = $('app'), titleEl = $('title'), subEl = $('sub'), tabs = $('tabs');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

let store = {};
try { store = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { store = {}; }
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} };
const prog = (l, p) => ((store[l.id] || {})[p.id]) || null;

/* ---------- routing: #  |  #lessonId  |  #lessonId/problemId ---------- */
function route() {
  const [lid, pid] = decodeURIComponent(location.hash.slice(1)).split('/');
  const lesson = LESSONS.find(l => l.id === lid);
  if (!lesson) return home();
  const problem = lesson.problems.find(p => p.id === pid);
  if (!problem) return lessonPage(lesson);
  openProblem(lesson, problem);
}
const go = h => { if (location.hash === '#' + h) route(); else location.hash = h; };

function doneCount(l) { return l.problems.filter(p => (prog(l, p) || {}).fin).length; }
function fmtDate(d) { const [y, m, day] = d.split('-').map(Number); return new Date(y, m - 1, day).toLocaleDateString(undefined, {weekday:'long', month:'long', day:'numeric'}); }

function home() {
  document.title = 'Homework Helper';
  titleEl.textContent = 'My homework';
  subEl.textContent = 'Pick one to start. Take your time!';
  tabs.innerHTML = '';
  const ls = [...LESSONS].sort((a, b) => (!!a.done - !!b.done) || b.date.localeCompare(a.date));
  app.innerHTML = ls.length ? '<div class="list">' + ls.map(l => {
    const n = l.problems.length, d = l.done ? n : doneCount(l);
    const when = l.test ? `Test on ${fmtDate(l.test)}` : fmtDate(l.date);
    return `<a class="card" href="#${esc(l.id)}"><p class="when">${esc(when)} · ${esc(l.subject || '')}</p><h3>${esc(l.title)}</h3><p class="meta">${l.done ? 'Finished ✅ (you can still practise)' : d === n ? 'All done! ✅' : `${d} of ${n} done`}${l.test && !l.done ? ' · Practise a little every day until then! 📅' : ''}${l.links && l.links.length && !l.done ? ' · Review game inside! 🎮' : ''}</p><div class="bar"><i style="width:${Math.round(100 * d / n)}%"></i></div></a>`;
  }).join('') + '</div>' : '<div class="card empty"><h2>No homework yet!</h2><p>Check back soon. 😊</p></div>';
}

function lessonPage(l) {
  document.title = l.title + ' · Homework Helper';
  titleEl.textContent = l.title;
  subEl.textContent = (l.intro || 'Pick a problem to start.');
  tabs.innerHTML = '';
  const ext = (l.links || []).map(x => `<a class="card ext" href="${esc(x.url)}" target="_blank" rel="noopener"><p class="when">${esc(x.tab || 'Extra practice')} ↗</p><h3>${esc(x.title)}</h3><p class="meta">${esc(x.text || 'Opens in a new tab.')}</p></a>`).join('');
  app.innerHTML = '<div class="list">' + ext + l.problems.map((p, k) => {
    const s = prog(l, p);
    return `<a class="card" href="#${esc(l.id)}/${esc(p.id)}"><p class="when">${esc(p.tab || 'Problem ' + (k + 1))}</p><h3>${esc(p.title)}</h3><p class="meta">${s && s.fin ? 'Done! ✅' : s && s.i ? 'Keep going ➜' : 'Not started yet'}</p></a>`;
  }).join('') + '</div>';
}

/* ---------- problem player ---------- */
let L, P, R, view, tries, entry;
const els = {};

function openProblem(lesson, problem) {
  L = lesson; P = problem;
  document.title = P.title + ' · ' + L.title;
  titleEl.textContent = L.title;
  subEl.textContent = '';
  tabs.innerHTML = L.problems.map((p, k) => `<a href="#${esc(L.id)}/${esc(p.id)}" class="${p === P ? 'on' : ''}">${esc(p.tab || 'Problem ' + (k + 1))}${(prog(L, p) || {}).fin ? ' ✓' : ''}</a>`).join('');
  const fig = !!P.figure, ch = !!P.choices;
  app.innerHTML = `<div class="wrap${fig ? '' : ' nofig'}">${fig ? '<div class="card"><svg id="fig" role="img" aria-label="The shape drawn on a grid of squares"></svg></div>' : ''}<section class="card panel"><div id="q"></div><div id="fb" aria-live="polite"></div><div id="ctl"></div></section></div>
  <div class="row2${ch ? '' : ' solo'}">${ch ? '<section class="card"><h2>The choices</h2><div id="choices" class="chs"></div></section>' : ''}<section class="card"><h2>Your work</h2><ol id="work"></ol></section></div>`;
  for (const id of ['fig','q','fb','ctl','choices','work']) els[id] = $(id);
  if (fig) { els.fig.setAttribute('viewBox', P.figure.viewBox); P._cells = cellsOf(P.figure); }
  R = build(prog(L, P));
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
  (store[L.id] = store[L.id] || {})[P.id] = {i:R.i, mark:R.mark, work:R.work, picks:R.picks, fin:R.fin};
  persist();
}

/* ---------- figure ---------- */
const piece = n => P.figure && P.figure.pieces[n];
function cellsOf(f) {
  const seen = new Set(), out = [];
  for (const n of f.area) { const p = f.pieces[n];
    for (let y = p.y; y < p.y + p.h; y++) for (let x = p.x; x < p.x + p.w; x++) { const k = x + ',' + y; if (!seen.has(k)) { seen.add(k); out.push([x, y]); } } }
  return out.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
}
const inP = (p, x, y) => x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h;
function numbers(c) {
  const m = {}, p = piece(c.piece);
  if (c.how === 'all') P._cells.forEach(([x, y], k) => m[x + ',' + y] = k + 1);
  else if (c.how === 'piece') { let k = 1; for (let y = p.y; y < p.y + p.h; y++) for (let x = p.x; x < p.x + p.w; x++) m[x + ',' + y] = k++; }
  else if (c.how === 'col') for (let k = 0; k < p.h; k++) m[p.x + ',' + (p.y + p.h - 1 - k)] = k + 1;
  else if (c.how === 'row') for (let k = 0; k < p.w; k++) m[(p.x + k) + ',' + (p.y + p.h - 1)] = k + 1;
  return m;
}
function draw() {
  if (!P.figure) return;
  const f = P.figure, U = f.unit;
  let s = f.pre || '';
  const ps = (view.pieces || []).map(piece).filter(Boolean), fp = view.focus && piece(view.focus);
  for (const [x, y] of P._cells) {
    const hit = ps.filter(p => inP(p, x, y));
    const fill = hit.length > 1 ? COLORS.purple : hit.length ? COLORS[hit[0].color] || hit[0].color : 'var(--cell)';
    const dim = fp && !inP(fp, x, y) ? ' dim' : '';
    s += f.dots ? `<circle class="cell${dim}" cx="${x * U + U / 2}" cy="${y * U + U / 2}" r="${U * .36}" fill="${fill}"/>`
      : `<rect class="cell${dim}" x="${x * U + 1.5}" y="${y * U + 1.5}" width="${U - 3}" height="${U - 3}" rx="${U > 30 ? 5 : 3}" fill="${fill}"/>`;
    const n = view.nums && view.nums[x + ',' + y];
    const t = hit.length > 1 && view.overlap ? '×2' : n || '';
    if (t) s += `<text class="cn" x="${x * U + U / 2}" y="${y * U + U / 2 + 6}" style="font-size:${U > 30 ? 18 : Math.round(U * .55)}px${hit.length ? '' : ';fill:var(--ink)'}">${t}</text>`;
  }
  s += `<path class="outline" d="${f.outline}"/>`;
  if (view.cut) s += `<line class="cutdone" ${f.cuts[view.cut].done}/>`;
  for (const c of view.cuts || []) s += `<g class="cut" data-cut="${c}" tabindex="0" role="button" aria-label="${esc(f.cuts[c].label)}"><line class="hitl" ${f.cuts[c].line}/><line class="dash" ${f.cuts[c].line}/></g>`;
  s += view.labels != null ? view.labels : (f.labels || '');
  els.fig.innerHTML = s;
  els.fig.querySelectorAll('.cut').forEach(g => { g.onclick = () => pickCut(g.dataset.cut); g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickCut(g.dataset.cut); } }; });
}
/* {blue} → swatch + label, {#blue} → swatch only (for pieces of this problem's figure) */
function fmt(s) {
  return String(s || '').replace(/\{(#?)([a-zA-Z0-9_]+)\}/g, (m, only, n) => {
    const p = piece(n); if (!p) return m;
    const sw = `<i class="sw" style="background:${COLORS[p.color] || p.color}"></i>`;
    return only ? sw : sw + esc(p.label || n);
  });
}
function drawSide() {
  if (P.choices) els.choices.innerHTML = Object.keys(P.choices).map(k => `<div class="ch ${R.mark[k] === 'x' ? 'x' : R.mark[k] ? 'o' : ''}"><b>${esc(k)}</b><span>${esc(P.choices[k])}</span>${R.mark[k] === 'o' ? '<em>circled ⭕</em>' : R.mark[k] === 'x' ? '<em>crossed out</em>' : R.mark[k] ? `<em>✓ ${esc(R.mark[k])}</em>` : ''}</div>`).join('');
  els.work.innerHTML = R.work.length ? R.work.map(w => `<li>${fmt(w)}</li>`).join('') : '<li class="none">Your answers will show up here.</li>';
}

/* ---------- steps ---------- */
const fb = (m, c) => { els.fb.className = c || ''; els.fb.innerHTML = m || ''; };
const lock = () => els.ctl.querySelectorAll('button,input').forEach(b => b.disabled = true);
function nextBtn() { const b = document.createElement('button'); b.className = 'big next'; b.textContent = 'Next ➜'; b.onclick = advance; els.ctl.appendChild(b); b.focus({preventScroll:true}); }
function advance() { R.i++; save(); show(); }
function btns(list) { const d = document.createElement('div'); d.className = 'opts'; const long = list.some(([t]) => t.length > 28); for (const [t, f] of list) { const b = document.createElement('button'); b.textContent = t; if (long) b.className = 'long'; b.onclick = () => f(b); d.appendChild(b); } els.ctl.appendChild(d); }

function show() {
  const st = R.steps[R.i]; tries = 0; entry = ''; fb('');
  view = Object.assign({pieces:[], cuts:[], cut:null, nums:null, overlap:false, focus:null}, st.show || {});
  if (st.type === 'cut') { if (st.prev) Object.assign(view, P.figure.cuts[st.prev].show); view.cuts = st.cuts; }
  draw(); drawSide();
  const n = R.steps.slice(0, R.i + 1).filter(s => s.type !== 'start' && s.type !== 'end').length;
  const plain = st.type === 'start' || st.type === 'end';
  els.q.innerHTML = (plain ? '' : `<p class="step">Step ${n}</p>`) + `<h2>${fmt(st.q || st.title)}</h2>` + (st.text ? `<p class="txt">${fmt(st.text)}</p>` : '') + (st.pic ? `<div class="pic" aria-hidden="true">${st.pic}</div>` : '') + (st.say ? '<button class="say" type="button">Hear it 🔊</button>' : '');
  if (st.say) { els.q.querySelector('.say').onclick = () => speak(st.say); speak(st.say); }
  els.ctl.innerHTML = '';
  if (st.type === 'start') btns([[st.button || "Let's go! 🚀", advance]]);
  else if (st.type === 'choice') {
    if (st.options === 'choices-left') {
      const left = Object.keys(P.choices).filter(k => !R.mark[k]);
      btns(left.map(k => [`${k}.  ${P.choices[k]}`, b => answer(k === st.answer, b)]));
    } else btns(st.options.map(o => [o, b => answer(o === st.answer, b)]));
  } else if (st.type === 'number') {
    els.ctl.innerHTML = '<div class="ans" id="ans" aria-live="polite">?</div><div class="pad">' + [1,2,3,4,5,6,7,8,9].map(k => `<button data-k="${k}">${k}</button>`).join('') + '<button data-k="del" aria-label="Erase">⌫</button><button data-k="0">0</button><button data-k="ok" class="ok">Check ✓</button></div>';
    els.ctl.querySelectorAll('.pad button').forEach(b => b.onclick = () => key(b.dataset.k));
  } else if (st.type === 'word') {
    els.ctl.innerHTML = '<form class="word"><input id="wordIn" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Your answer"><button class="big" type="submit">Check ✓</button></form>';
    const inp = $('wordIn');
    els.ctl.querySelector('form').onsubmit = e => { e.preventDefault(); const v = inp.value.trim().toLowerCase(); if (!v) { fb('Type your answer first.', 'bad'); return; } const ok = [].concat(st.answer).some(a => String(a).toLowerCase() === v); answer(ok, inp); if (!ok) inp.select(); };
    inp.focus({preventScroll:true});
  } else if (st.type === 'cut') btns(st.cuts.map(c => [P.figure.cuts[c].label, () => pickCut(c)]));
  else if (st.type === 'end') endButtons();
  if (innerWidth <= 600) { const top = (els.fig ? els.fig.closest('.card') : els.q.closest('.card')).getBoundingClientRect().top + scrollY - 6; scrollTo(0, Math.max(0, top)); }
  if (st.help) { const d = document.createElement('div'); d.className = 'opts helpbar'; const b = document.createElement('button'); b.className = 'helpb'; b.textContent = 'Break it down 🧩'; b.onclick = helpNow; d.appendChild(b); els.ctl.appendChild(d); }
}
/* read a step's `say` text aloud (spelling tests); silent where the device has no voice */
function speak(t) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.rate = .8; speechSynthesis.speak(u); } catch (e) {} }
function endButtons() {
  if (!R.fin) { R.fin = true; save(); tabs.querySelector('a.on') && (tabs.querySelector('a.on').textContent += ' ✓'); }
  const k = L.problems.indexOf(P), nx = L.problems.slice(k + 1).concat(L.problems.slice(0, k)).find(p => !(prog(L, p) || {}).fin);
  const list = [];
  if (nx) list.push([`Go to ${nx.tab || 'the next problem'} ➜`, () => go(L.id + '/' + nx.id)]);
  else list.push(['All done! Back home 🏠', () => go('')]);
  if (P.figure && P._cells.length) list.push(['Count all the squares 🔢', () => { view.nums = view.nums ? null : numbers({how:'all'}); draw(); fb(view.nums ? 'Every square has a number now. Does the last number match your total?' : '', 'good'); }]);
  list.push(['Start this one over', () => { delete (store[L.id] || {})[P.id]; persist(); R = build(null); show(); }]);
  btns(list);
}
function key(k) {
  const st = R.steps[R.i]; if (st.type !== 'number' || els.ctl.querySelector('.next')) return;
  const a = $('ans');
  if (k === 'del') entry = entry.slice(0, -1);
  else if (k === 'ok') { if (!entry) { fb('Tap the numbers to type your answer first.', 'bad'); return; } answer(+entry === st.answer, a); return; }
  else if (entry.length < 4) entry += k;
  a.textContent = entry || '?';
}
function answer(ok, el) {
  const st = R.steps[R.i];
  if (ok) {
    if (st.mark) Object.assign(R.mark, st.mark);
    if (st.log) R.work.push(st.log);
    drawSide(); lock(); save();
    fb(PRAISE[Math.floor(Math.random() * PRAISE.length)] + (st.yes ? ' ' + fmt(st.yes) : ''), 'good');
    nextBtn();
  } else if (st.help) {
    el.classList.remove('shake'); void el.getBoundingClientRect(); el.classList.add('shake');
    if (st.type === 'number') entry = '';
    lock(); fb("Not quite. Let's break it into smaller steps! 🧩", 'bad');
    setTimeout(helpNow, 900);
  } else {
    tries++;
    el.classList.remove('shake'); void el.getBoundingClientRect(); el.classList.add('shake');
    if (st.type === 'choice') el.disabled = true;
    if (st.type === 'number') { entry = ''; setTimeout(() => { const a = $('ans'); if (a && !els.ctl.querySelector('.next')) a.textContent = '?'; }, 450); }
    const two = tries >= 2 && st.hint2;
    fb('Not quite, try again! ' + fmt(two ? st.hint2 : st.hint || ''), 'bad');
    if (two && st.count && P.figure) { view.nums = numbers(st.count); draw(); }
  }
}
function applyPick(r, at, c) {
  const st = r.steps[at], cut = P.figure.cuts[c];
  r.picks.push({at, c});
  const left = st.cuts.filter(x => x !== c);
  const extra = left.length && st.againQ ? [{type:'cut', q:st.againQ, cuts:left, prev:c}] : [];
  r.steps.splice(at + 1, 0, ...cut.steps, ...extra);
}
/* help: smaller teaching steps slotted in before this step; the step is then asked again (q replaced by `after`) */
function applyHelp(r, at) {
  const st = r.steps[at]; if (!st || !st.help) return;
  r.picks.push({at, help:1});
  const again = Object.assign({}, st, {help:null}, typeof st.after === 'string' ? {q:st.after} : st.after || {});
  r.steps.splice(at, 1, ...st.help, again);
}
function helpNow() {
  const st = R.steps[R.i]; if (!st.help || els.ctl.querySelector('.next')) return;
  applyHelp(R, R.i); save(); show();
}
function pickCut(c) {
  const st = R.steps[R.i]; if (st.type !== 'cut' || !st.cuts.includes(c) || els.ctl.querySelector('.next')) return;
  applyPick(R, R.i, c);
  Object.assign(view, P.figure.cuts[c].show, {cuts:[], nums:null}); draw(); lock(); save();
  fb(fmt(P.figure.cuts[c].said || 'Nice cut! ✂️'), 'good');
  nextBtn();
}
document.addEventListener('keydown', e => {
  if (!R || !P || !els.ctl || !document.body.contains(els.ctl) || R.steps[R.i].type !== 'number') return;
  if (/^[0-9]$/.test(e.key)) key(e.key); else if (e.key === 'Backspace') key('del'); else if (e.key === 'Enter' && !els.ctl.querySelector('.next')) { e.preventDefault(); key('ok'); }
});

/* test hook: answer the current step correctly (used by tests/check.js only) */
window.HW = {
  lessons: LESSONS,
  step: () => R && R.steps[R.i],
  help: helpNow,
  solve() {
    const st = R.steps[R.i];
    if (st.type === 'start') return advance();
    if (st.type === 'cut') { pickCut(st.cuts[0]); return advance(); }
    if (st.type === 'end') return;
    answer(true, els.ctl); advance();
  }
};

/* ---------- boot ---------- */
async function boot() {
  try {
    const files = await (await fetch('lessons/lessons.json', {cache:'no-cache'})).json();
    for (const f of files) await new Promise((ok, bad) => { const s = document.createElement('script'); s.src = 'lessons/' + f; s.onload = ok; s.onerror = () => bad(new Error('Could not load ' + f)); document.body.appendChild(s); });
  } catch (e) { app.innerHTML = `<div class="card empty"><h2>Oops, something didn't load.</h2><p>${esc(e.message)}</p><p>Try refreshing the page.</p></div>`; return; }
  addEventListener('hashchange', route);
  route();
}
boot();
})();
