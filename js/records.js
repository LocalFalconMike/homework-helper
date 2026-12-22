/* Records: one flat list of everything she does. Every homework attempt, practice session, check-up and real
   test result (typed in by a grown-up) becomes one JSON record.
   - Kept on this device in localStorage ('hw-records-v1'); never sent anywhere unless a grown-up turns on auto-save.
   - The grown-ups page can download them all as one JSON file or a CSV (opens in Excel / Google Sheets).
   - Optional auto-save: each record is also written as its own file (records/YYYY-MM-DD/<time>-<kind>.json) into a
     PRIVATE GitHub repository, using a token that is stored only on this device. A Claude session can then read her
     history before writing the next lesson.
   Record shapes are documented in CLAUDE.md ("Records"). */
(() => {
const KEY = 'hw-records-v1', CFG = 'hw-sync-v1';
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
let recs = load(KEY, []), cfg = load(CFG, {});
if (!cfg.device) { cfg.device = Math.random().toString(36).slice(2, 8); store(CFG, cfg); }
let syncing = false, lastError = '';

function add(rec) {
  rec = Object.assign({id:Date.now().toString(36) + Math.random().toString(36).slice(2, 6), at:new Date().toISOString(), device:cfg.device, v:1}, rec);
  recs.push(rec);
  if (!store(KEY, recs)) { recs = recs.slice(-500); store(KEY, recs); }   // storage full: keep the newest 500
  sync();
  return rec;
}
/* deleting adds a small {kind:'deleted', target} record instead of erasing, so it syncs the same way as everything else */
const gone = () => new Set(recs.filter(r => r.kind === 'deleted').map(r => r.target));
const live = () => { const g = gone(); return recs.filter(r => r.kind !== 'deleted' && !g.has(r.id)); };
const remove = id => add({kind:'deleted', target:id});
const stamp = () => new Date().toISOString().slice(0, 10);
function download(name, text, type) {
  const blob = new Blob([text], {type}), url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
}
const exportJSON = () => download(`homework-records-${stamp()}.json`, JSON.stringify(live(), null, 1), 'application/json');
function exportCSV() {
  const cols = ['at', 'kind', 'title', 'mode', 'score', 'of', 'percent', 'minutes', 'feelBefore', 'feelAfter', 'details'];
  const row = r => {
    const title = r.packTitle || r.lessonTitle && `${r.lessonTitle}: ${r.problemTitle}` || r.title || '';
    const score = r.score ?? r.firstTry ?? '', of = r.of ?? '';
    const details = r.kind === 'practice' ? (r.items || []).map(i => `${i.skill}${i.firstTry ? '✓' : '✗'}`).join(' ')
      : r.kind === 'checkup' ? (r.items || []).map(i => `${i.skill}:${i.ok ? '✓' : '✗'}${i.sure ? '(' + i.sure + ')' : ''}`).join(' ')
      : r.kind === 'homework' ? (r.steps || []).filter(s => !s.first).map(s => s.q).join(' | ') : r.notes || '';
    return [r.at, r.kind, title, r.mode || '', score, of, of ? Math.round(100 * score / of) : '', r.minutes ?? '', r.feelBefore || '', r.feelAfter || '', details];
  };
  const q = v => /[",\n]/.test(String(v)) ? '"' + String(v).replace(/"/g, '""') + '"' : String(v);
  download(`homework-records-${stamp()}.csv`, [cols, ...live().map(row)].map(r => r.map(q).join(',')).join('\n'), 'text/csv');
}

/* ---------- optional auto-save to a private GitHub repo ---------- */
const b64 = s => btoa(unescape(encodeURIComponent(s)));
async function sync() {
  if (syncing || !cfg.repo || !cfg.token) return;
  syncing = true; const done = new Set(cfg.synced || []);
  try {
    for (const r of recs.filter(x => !done.has(x.id))) {
      const path = `records/${r.at.slice(0, 10)}/${r.at.slice(11, 19).replace(/:/g, '')}-${r.kind}-${r.id}.json`;
      const res = await fetch(`https://api.github.com/repos/${cfg.repo}/contents/${path}`, {method:'PUT',
        headers:{Authorization:'Bearer ' + cfg.token, Accept:'application/vnd.github+json', 'X-GitHub-Api-Version':'2022-11-28'},
        body:JSON.stringify({message:`record: ${r.kind} ${r.at.slice(0, 16)}`, content:b64(JSON.stringify(r, null, 1) + '\n')})});
      if (res.ok || res.status === 422) { done.add(r.id); cfg.synced = [...done]; store(CFG, cfg); lastError = ''; }
      else { lastError = `GitHub said ${res.status}${res.status === 401 ? ' (token not accepted)' : res.status === 404 ? ' (repo not found, or the token can\'t see it)' : ''}`; break; }
    }
  } catch (e) { lastError = 'Offline? Will try again next time.'; }
  syncing = false;
}
function setConfig(repo, token) { cfg.repo = (repo || '').trim().replace(/^https:\/\/github\.com\//, '').replace(/\/$/, ''); if (token != null) cfg.token = token.trim(); store(CFG, cfg); return sync(); }
const status = () => ({count:live().length, unsynced:cfg.repo ? recs.filter(r => !(cfg.synced || []).includes(r.id)).length : null, repo:cfg.repo || '', hasToken:!!cfg.token, lastError, syncing});
function forget() { delete cfg.token; delete cfg.repo; store(CFG, cfg); }

addEventListener('online', sync);
window.HWRecords = {add, remove, all:live, raw:() => recs, of:kind => live().filter(r => r.kind === kind), exportJSON, exportCSV, sync, setConfig, status, forget};
})();
