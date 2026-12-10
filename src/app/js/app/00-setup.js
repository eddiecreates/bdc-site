const SNAPSHOT = null;
const SHEET = {
  id: '1fhWWX016CjgRKcLO-qekAEg-VQvSdADKI9Tb_yDpvqE',
  pub: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSa4gFJZ5jcqahogFlLBzFsgNIFO6R-syD-aj4P_zCSWaQ5XjqaxpWLLU74fdFV7qQSH-qmcq7szyf6/pub',
  tabs: {
    seasons: 191461754,
    players: 1399795872,
    weeks: 914967033,
    games: 428013248,
    results: 1085297294,
    rules: 2114891820,
    matches: 2027001
  }
};
const LIVE = /(^|\.)baddarts\.club$|\.github\.io$/.test(location.hostname);
const HISTORY = {};
const IMG_BASE = 'https://eddiecreates.github.io/bdc-assets/';
let ASSET_KEYS = ['eddie', 'will', 'mike', 'jai', 'ed', 'dunky', 'darren', 'barry', 'anj', 'alan'];
const DARK_KEYS = ['will', 'mike', 'jai', 'dunky', 'darren', 'barry', 'anj', 'alan'];
function parseCSV(text) {
  const rows = [];
  let row = [],
    cell = '',
    q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else q = false;
      } else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else cell += ch;
  }
  if (cell !== '' || row.length) {
    row.push(cell);
    rows.push(row);
  }
  const head = (rows.shift() || []).map(h => h.trim());
  return rows
    .filter(r => r.some(c => c.trim() !== ''))
    .map(r => {
      const o = {};
      head.forEach((h, i) => {
        o[h] = (r[i] || '').trim();
      });
      return o;
    });
}
const num = v => {
  if (v === undefined || v === null || v === '' || v === '-') return null;
  const n = Number(String(v).replace(/,/g, ''));
  return isNaN(n) ? null : n;
};

/* ---------- shared page hook: one watcher for the whole site (every feature that reacts to a new page hooks in here instead of watching the page itself), run once per frame after anything renders ---------- */
const BDC_HOOK = (() => {
  const fns = [];
  let t = 0;
  const run = () => {
    t = 0;
    fns.forEach(f => {
      try {
        f();
      } catch (e) {
        console.error(e);
      }
    });
  };
  const go = () => {
    if (!t) t = requestAnimationFrame(run);
  };
  new MutationObserver(go).observe(document.documentElement, { childList: true, subtree: true });
  addEventListener('hashchange', go);
  addEventListener('resize', go);
  return {
    on: f => {
      fns.push(f);
      go();
    },
    go
  };
})();
