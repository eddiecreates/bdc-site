/* Builds the dummy data for baddarts.club/test.html (owner, 7 Dec 2026).
   usage (from src/): node sim/testscen.js   -> sim/test_scen.json
   Uses the simulated sheet in sim/sheet (made by simulate.py) and the page's own loader from app/js/app/,
   so the test page sees exactly what the real site would. Eddie gets personal write-ups; everyone else gets filler. */
const fs = require('fs'), path = require('path'), D = path.join(__dirname, 'sheet') + '/';
const csvP = t => { const rows = []; let row = [], cell = '', q = false; for (let i = 0; i < t.length; i++) { const c = t[i]; if (q) { if (c == '"') { if (t[i + 1] == '"') { cell += '"'; i++ } else q = false } else cell += c } else if (c == '"') q = true; else if (c == ',') { row.push(cell); cell = '' } else if (c == '\n') { row.push(cell); rows.push(row); row = []; cell = '' } else if (c != '\r') cell += c } if (cell || row.length) { row.push(cell); rows.push(row) } return rows };
const toCsv = rows => rows.map(r => r.map(x => /[",\n]/.test(x) ? '"' + String(x).replace(/"/g, '""') + '"' : x).join(',')).join('\n');
const map = { 191461754: 'seasons', 1399795872: 'players', 914967033: 'weeks', 428013248: 'games', 1085297294: 'results', 2114891820: 'rules', 2027001: 'matches' };
const REAL = JSON.parse(fs.readFileSync(path.join(__dirname, 'real.json'), 'utf8')).real.d;
let CUT = null, TWEAK = null;
global.fetch = async u => { const g = (u.match(/gid=(\d+)/) || [])[1], f = map[g]; if (!f || u.includes('2PACX')) return { ok: false };
  let rows = csvP(fs.readFileSync(D + f + '.csv', 'utf8'));
  if (['weeks', 'games', 'results'].includes(f)) rows = [rows[0], ...rows.slice(1).filter(r => { const s = +r[0], w = +r[1]; return s < CUT[0] || (s == CUT[0] && w <= CUT[1]) })];
  if (f === 'seasons') rows.slice(1).forEach(r => { if (r[0] === '2') { r[3] = '#FF3344'; } });   // Season 2's real colour
  if (f === 'players') rows.slice(1).forEach(r => { if (REAL.nicks[r[0]]) r[1] = REAL.nicks[r[0]]; });
  if (f === 'results') rows.slice(1).forEach(r => { if (r[2] === 'Eddie' && r[0] === '2') r[16] = EDDIE_WEEK[+r[1] % EDDIE_WEEK.length]; });
  if (TWEAK) rows = TWEAK(f, rows);
  return { ok: true, text: async () => toCsv(rows) } };
const EDDIE_WEEK = [
  "Built the website, designed the cards, still can't hit a double. The man has priorities and darts is fourth, behind his kids, jiu-jitsu and kerning.",
  "Treated the oche like a BJJ class: lots of grappling with the basics, one moment of brilliance, then a long lie down.",
  "Spent the week tweaking his own player card instead of practising. The card looks incredible. The darts did not.",
  "Threw like a man who'd been up since 5 with the kids, because he had. Still somehow outscored half the room.",
  "Calmly took the points and then redesigned the scoreboard to make it look better. Nobody asked. Everybody noticed."];
const S1_REVIEW = ["GGPWDC went the distance: thirty-two weeks, one board, and a lot of arguing about whose turn it was.", "Eddie led from the front for most of it and spent the rest of the time building a website about it, which is the most graphic-designer way to win a darts league ever recorded.", "Willy's witnessed-but-not-logged 180 remains the greatest moment in club history that nobody can prove."].join('\n\n');
const S1_VERDICTS = ['Eddie: Champion, web designer, card artist, BJJ coach and dad, in roughly that order on Fridays. Somehow still found time to win.', 'Mike: Pushed all season, finished second, will tell you the bull was wonky.', 'Willy: One 180, zero receipts, infinite stories.', 'Jai: Three weeks won from the bath. Medical science is baffled.', 'Darren: The Dazzler, occasionally.', 'Barry: Royal attendance, common finishing.'].join('\n');
const S2_REVIEW = ["Season 2 had colour, stats and averages, which meant everyone finally found out how bad they actually are.", "Eddie came in as defending champion and played like a man defending a thesis: thorough, nervous, and constantly checking the numbers on his own website.", "Tom turned up in week 6 knowing nobody and left with a reputation."].join('\n\n');
const S2_VERDICTS = ['Eddie: Designed the trophies, then spent seventeen weeks trying to win one back. Tapped out to the averages, not the opposition.', 'Mike: Loud, consistent, and briefly unbearable.', 'Jai: Still throwing from the bath. Still annoyingly good.', 'Tom: The new lad. Annoyingly good. Already hated.', 'Willy: Looked for a second 180 all season. Found a pint instead.'].join('\n');
const AJ = path.join(__dirname, '..', 'app', 'js', 'app'), src = fs.readdirSync(AJ).sort().map(f => fs.readFileSync(path.join(AJ, f), 'utf8')).join('');   // the page's own code, unminified
eval(src.match(/const SHEET = .*/)[0] + '\nfunction parseCSV' + src.split('function parseCSV')[1].split('function waiting(d) {')[0] + '\nglobal.SHEET=SHEET;global.loadSheet=loadSheet;');
const review = (no, rv, vd) => (f, rows) => { if (f !== 'seasons') return rows; const h = rows[0]; let a = h.indexOf('Season review'), b = h.indexOf('Player verdicts');
  if (a < 0) { h.push('Season review'); a = h.length - 1; } if (b < 0) { h.push('Player verdicts'); b = h.length - 1; }
  rows.slice(1).forEach(r => { while (r.length < h.length) r.push(''); if (r[0] === String(no)) { r[a] = rv; r[b] = vd; } }); return rows; };
const both = (...fs) => (f, rows) => fs.reduce((x, fn) => fn(f, x), rows);
const SC = [
  ['s1end', 'Season 1 ended (before 1 Jan)', [1, 32], review(1, S1_REVIEW, S1_VERDICTS), '2026-12-20T20:00:00'],
  ['s2soon', 'Season 2 countdown (after 1 Jan)', [1, 32], review(1, S1_REVIEW, S1_VERDICTS), '2027-01-03T12:00:00'],
  ['s2mid', 'Mid Season 2 (week 8)', [2, 8], review(1, S1_REVIEW, S1_VERDICTS), '2027-02-27T12:00:00'],
  ['s2end', 'Season 2 ended', [2, 17], both(review(1, S1_REVIEW, S1_VERDICTS), review(2, S2_REVIEW, S2_VERDICTS)), '2027-04-30T22:00:00']];
global.window = {};
(async () => { const out = { live: { label: 'Live now', d: REAL, now: '' } };
  for (const [k, label, cut, tw, now] of SC) { CUT = cut; TWEAK = tw || null; global.window.BDC_TEST_NOW = now; const d = await loadSheet(SHEET); d.cz = REAL.cz; { const seen = new Set(); d.nights = d.nights.filter(n => !seen.has(n.n) && seen.add(n.n)); } out[k] = { label, d, now };
    console.log(k, '|', d.season, 'w', d.nights.length, '| champ', d.champion, '| archive', d.archive.map(a => a.season + ':' + a.champion).join(', ')); }
  fs.writeFileSync(path.join(__dirname, 'test_scen.json'), JSON.stringify(out)); })();
