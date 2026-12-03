import os
import sys, re
p = sys.argv[1]
t = open(p).read()
def rep(old, new, count=1):
    global t
    n = t.count(old)
    if n != count: raise SystemExit(f"expected {count} got {n}: {old[:90]!r}")
    t = t.replace(old, new)

# ---------- 1. Data: live sheet, no fake fallback ----------
rep("const SHEET = null;",
"""const SHEET = { id: '1fhWWX016CjgRKcLO-qekAEg-VQvSdADKI9Tb_yDpvqE', pub: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSa4gFJZ5jcqahogFlLBzFsgNIFO6R-syD-aj4P_zCSWaQ5XjqaxpWLLU74fdFV7qQSH-qmcq7szyf6/pub', tabs: { setup: 191461754, players: 1399795872, nights: 914967033, games: 428013248, results: 1085297294, champions: 2114891820 } };
const LIVE = /(^|\\.)baddarts\\.club$|\\.netlify\\.app$/.test(location.hostname);""")
rep("""  const get = gid => fetch(`${S.base}?gid=${gid}&single=true&output=csv`, { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error('Sheet ' + gid + ' ' + r.status); return r.text(); }).then(parseCSV);""",
"""  const pub = (S.pub || '').split('?')[0];
  const urls = gid => [pub && `${pub}?gid=${gid}&single=true&output=csv`, `https://docs.google.com/spreadsheets/d/${S.id}/export?format=csv&gid=${gid}`, `https://docs.google.com/spreadsheets/d/${S.id}/gviz/tq?tqx=out:csv&headers=1&gid=${gid}`].filter(Boolean);
  const get = async gid => { for (const u of urls(gid)) { try { const r = await fetch(u, { cache: 'no-store' }); if (!r.ok) continue; const tx = await r.text(); if (/^\\s*</.test(tx)) continue; return parseCSV(tx); } catch (e) {} } throw new Error('Sheet ' + gid + ' unreachable'); };""")
rep("""  let d = SNAPSHOT, live = false;
  if (SHEET) { try { d = await loadSheet(SHEET); live = true; try""",
"""  let d = LIVE ? null : demoData();
  if (LIVE) { try { d = await loadSheet(SHEET); try""")
rep("async function boot() {",
"""function demoData() {
  if (!SNAPSHOT) return null;
  let m = 'mid'; try { m = localStorage.getItem('darts_demo') || 'mid'; } catch (e) {}
  const bar = document.createElement('div'); bar.className = 'demo-bar';
  bar.innerHTML = `<span>Preview data</span><button data-demo="mid" class="${m === 'mid' ? 'on' : ''}">Mid-season</button><button data-demo="fin" class="${m === 'fin' ? 'on' : ''}">Season finished</button>`;
  bar.onclick = e => { const b = e.target.closest('[data-demo]'); if (!b) return; try { localStorage.setItem('darts_demo', b.dataset.demo); } catch (x) {} location.hash = 'home'; location.reload(); };
  document.body.appendChild(bar);
  return m === 'fin' ? Object.assign({}, SNAPSHOT, { nights: [], start: 'Fri 8 Jan 2027', total: 17 }) : SNAPSHOT;
}
async function boot() {""")
rep("' · Updated after every darts night'", "' · Updated every Friday'")

# ---------- 2. Season finished home ----------
rep("""function preseason() {""",
r"""function finishedSeason() {
  const H = Object.assign({}, HISTORY || {}, L.history || {});
  if (N && L.champion && ST[L.champion] && N >= (L.total || N)) { const c = ST[L.champion];
    return { key: SEASON, cur: true, champion: L.champion, year: L.year, no: L.seasonNo || 1, acc: L.acc || '', logo: typeof L.logo === 'string' ? L.logo : '', pts: c.pts, nick: L.nicks[L.champion],
      table: standings.map(s => ({ name: s.name, pts: s.pts, played: s.played, wins: s.wins, best: ST[s.name].bestNight, ppn: +ST[s.name].ppn })), records: seasonRecs(),
      weeks: L.nights.map(n => ({ n: n.n, head: n.head, w: n.r.filter(r => r.f === 1).map(r => r.p) })), nights: L.nights, line: '' }; }
  if (!N) { const a = (L.archive || []).slice().sort((x, y) => (+y.year || 0) - (+x.year || 0)).find(x => x.champion && H[x.season] && H[x.season].table); if (!a) return null; const h = H[a.season];
    return { key: a.season, cur: false, champion: a.champion, year: a.year, no: h.seasonNo || 1, acc: h.acc || '', logo: a.logo, pts: a.pts, nick: a.nick, table: h.table, records: h.records || [], weeks: h.weeks || [], nights: h.nights || [], line: (a.line || '').replace(/\s*\(Simulated\)/, '') }; }
  return null;
}
function startDate(s) { const m = /(\d{1,2})\s+([A-Za-z]{3})[a-z]*\.?\s+(\d{4})/.exec(s || ''); if (!m) return null; const mo = 'janfebmaraprmayjunjulaugsepoctnovdec'.indexOf(m[2].toLowerCase()) / 3; return mo < 0 ? null : new Date(+m[3], mo, +m[1]); }
function finishedHome(F) {
  const tb = F.table || [], ch = tb.find(x => x.name === F.champion) || tb[0] || {}, second = tb.find(x => x.name !== F.champion) || null, margin = second ? (ch.pts - second.pts) : 0;
  const champA = { season: F.key, year: F.year, champion: F.champion, pts: F.pts != null ? F.pts : ch.pts, logo: F.logo, nick: F.nick, acc: F.acc, stats: [] };
  const pp = ch.ppn != null ? (+ch.ppn).toFixed(2) : (ch.played ? (ch.pts / ch.played).toFixed(2) : '—');
  const tiles = [['Points', champA.pts], ['Weeks won', ch.wins], ['Per week', pp], ['Winning margin', second ? (margin === 1 ? '1 pt' : margin + ' pts') : '—']].filter(x => x[1] != null)
    .map(x => `<div class="tile"><span class="lbl">${x[0]}</span><b class="num">${esc(String(x[1]))}</b></div>`).join('');
  const why = F.line || (second ? `${champA.pts} points from ${ch.played} weeks, ${margin} clear of ${second.name}. Everyone else can start making excuses for next season.` : `${champA.pts} points. Champion.`);
  const back = `<div class="sb-card"><div class="sb-n">${esc(F.champion)}</div><div class="sb-s">${esc(F.key)} champion · Season ${F.no} · ${esc(String(F.year || ''))}</div>${[['Points', champA.pts], ['Weeks won', ch.wins], ['Weeks played', ch.played], ['Best week', ch.best != null ? ch.best + ' pts' : null], ['Points per week', pp]].filter(r => r[1] != null && r[1] !== '').map(r => `<div class="sb-r"><span>${r[0]}</span><b>${esc(String(r[1]))}</b></div>`).join('')}</div>`;
  const slab = `<div class="slab3d" role="button" aria-label="Flip ${esc(F.champion)}'s case"><div class="slab-in"><div class="slab slab-f"><div class="slab-lab"><i></i><span>${esc(F.champion)} · ${esc(F.key)} · ${esc(String(F.year || ''))}</span><b>${esc(String(champA.pts))}</b></div>${cardHTML(champCard(champA), innerWidth < 560 ? 210 : 250)}<span class="slab-glare"></span></div><div class="slab slab-b"><div class="slab-lab"><i></i><span>Season ${F.no} Champion</span><b>★</b></div>${back}<span class="slab-glare"></span></div></div></div>`;
  const wins = {}; (F.weeks || []).forEach(w => (w.w || []).forEach(p => wins[p] = (wins[p] || 0) + 1));
  const lead = tb.length ? tb[0].pts : 0, nW = Math.max(1, (F.weeks || []).length), elig = tb.filter(x => x.played >= Math.max(3, nW * .25)), ppw = x => x.ppn != null ? +x.ppn : x.pts / Math.max(1, x.played);
  const spoon = elig.length > 3 ? elig.slice().sort((a, b) => ppw(a) - ppw(b))[0].name : null;
  const thumb = (p, i) => `<span class="wr-mini ${['mt-g', 'mt-s', 'mt-b'][i] || ''}" style="width:34px;height:48px">${IMAGES[p] ? `<img src="${IMAGES[p].img}" alt="">` : `<span>${esc(p[0])}</span>`}</span>`;
  const rows = tb.map((x, i) => `<div class="fn-r ${i === 0 ? 'fn-1' : ''}"><span class="fn-p">${i + 1}</span>${thumb(x.name, i)}<span class="fn-n"><b>${esc(x.name)}</b><small>${x.played} played · ${x.wins} won${x.name === spoon ? ' · <span class="fn-spoon">Wooden spoon</span>' : ''}${i === 0 ? ' · <span class="fn-ch">Champion</span>' : ''}</small></span>${(F.nights || []).length ? `<button class="wbtn" data-wrap="${esc(F.key)}|${esc(x.name)}" aria-label="${esc(x.name)}'s season wrapped"><svg viewBox="0 0 10 10"><path d="M2 1l7 4-7 4z"/></svg>Wrapped</button>` : ''}<span class="fn-g">${i ? '−' + (lead - x.pts) : ''}</span><b class="fn-pt num">${x.pts}</b></div>`).join('');
  const recs = (F.records || []).slice(0, 6), plaques = recs.length ? `<section class="fn-sec"><h2 class="pg-t wk-t">Season highlights</h2><div class="plaques">${recs.map(plaqueHTML).join('')}</div></section>` : '';
  const story = (F.weeks || []).length ? `<section class="fn-sec"><h2 class="pg-t wk-t">How it was won</h2><div class="fn-wk">${F.weeks.map(w => `<div class="fn-w ${(w.w || []).includes(F.champion) ? 'on' : ''}" title="${esc(w.head || '')}"><small>W${w.n}</small><span>${esc((w.w || []).join(' & ') || '—')}</span></div>`).join('')}</div><p class="lbl" style="margin:0">Highlighted weeks were won by ${esc(F.champion)}. ${Object.keys(wins).length} different players won a week this season.</p></section>` : '';
  let next = '';
  if (!F.cur) { const d = startDate(L.start), days = d ? Math.ceil((d - new Date()) / 864e5) : null;
    next = `<section class="fn-next"><div><div class="k">Next up</div><h2>${esc(SEASON)}</h2><p>${days != null && days > 0 ? `Starts ${esc(L.start)}. <b>${days} day${days === 1 ? '' : 's'}</b> to sort your throw out.` : `Starts ${esc(L.start || 'soon')}.`} ${L.total ? esc(String(L.total)) + ' Fridays, everyone back on zero.' : ''}</p><div class="fn-ros">${(L.players || []).map(p => `<span class="chip">${esc(p)}</span>`).join('')}</div></div><div class="fn-btns"><a class="btn" href="#rules">Read the rules</a><a class="btn" href="#archive">Archive</a></div></section>`; }
  else next = `<section class="fn-next"><div><div class="k">That's a wrap</div><h2>Season ${F.no + 1} is next</h2><p>New name, new colour, everyone back on zero. Details land here soon.</p></div><div class="fn-btns"><a class="btn" href="#deck">Final cards</a><a class="btn" href="#archive">Archive</a></div></section>`;
  return `<div class="stack fin" style="--acc2:${esc(L.acc || getComputedStyle(document.documentElement).getPropertyValue('--acc').trim() || '#2FBF85')};${F.acc && /^#[0-9a-f]{6}$/i.test(F.acc) ? `--acc:${F.acc};` : ''}">
<section class="fn-hero"><div class="fn-t"><div class="k">Season ${F.no} · ${esc(String(F.year || ''))} · Final table</div><h1 class="hero-t"><span class="hl">${esc(F.champion)}</span><br>wins ${esc(F.key)}</h1><p class="fn-why">${esc(why)}</p><div class="tiles">${tiles}</div></div><div class="fn-c">${slab}<span class="fn-tip">${TOUCH ? 'Tap' : 'Click'} the case to flip it</span></div></section>
<section class="fn-sec"><h2 class="pg-t wk-t">Final table</h2><div class="fn-tb box">${rows}</div></section>
${plaques}${story}${next}</div>`;
}
function preseason() {""")
rep("""  document.getElementById('app').innerHTML = !N && key === 'home' ? preseason() : PAGES[key]();""",
"""  const FIN = key === 'home' ? finishedSeason() : null;
  document.getElementById('app').innerHTML = FIN ? finishedHome(FIN) : !N && key === 'home' ? preseason() : PAGES[key]();""")
rep("""  if (key === 'home' && N) { drawRace(); countUp(); }""",
"""  if (key === 'home' && N && !FIN) { drawRace(); countUp(); } else if (FIN) countUp();
  watchCards();""")

# ---------- 3. Career + TV buttons ----------
rep("""<h1 class="pg-t pg-deck">The Deck</h1>""",
"""<h1 class="pg-t pg-deck">The Deck</h1><div class="dk-act"><span>Pick a card to pull it out and see that player's whole career.</span></div>""")
rep("""<div class="sl-tag"><span>#${i + 1} · ${ST[p].played} played · ${ST[p].wins} won</span><b>${ST[p].pts} pts</b></div></div>`)""",
"""<div class="sl-tag"><span>#${i + 1} · ${ST[p].played} played · ${ST[p].wins} won</span><b>${ST[p].pts} pts</b></div></div>`)""")
rep("""<span class="chip">${cur.r.length} players</span>${L.full ? `<span class="chip">${esc(cur.date)}</span><span class="chip">${cur.game} · double out</span>` : ''}</div>""",
"""<span class="chip">${cur.r.length} players</span>${L.full ? `<span class="chip">${esc(cur.date)}</span><span class="chip">${cur.game} · double out</span>` : ''}<a class="chip tvb" href="#tv"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8"/></svg>TV mode</a></div>""")

# ---------- 4. Night wording ----------
rep("""<span class="tv-live"><i></i>TONIGHT</span>""", """<span class="tv-live"><i></i>LIVE</span>""")
rep("""Finish above ${esc(leader.name)} tonight and""", """Finish above ${esc(leader.name)} this week and""")

# ---------- 5. Gold only for trophies ----------
rep(""".hero-t .hl{background:linear-gradient(100deg,#8a6a1f,#f6dc8a 30%,#fff4c9 45%,#c9a23f 60%,#f3d67a 80%,#8a6a1f);""",
""".hero-t .hl{background:linear-gradient(100deg,color-mix(in srgb,var(--acc) 55%,#000),var(--acc) 30%,color-mix(in srgb,var(--acc) 35%,#fff) 45%,var(--acc) 60%,color-mix(in srgb,var(--acc) 70%,#fff) 80%,color-mix(in srgb,var(--acc) 55%,#000));""")
rep(""".tk-gold{color:#3a2600}.tk-gold .tk-b{background:linear-gradient(115deg,#a9812c,#f6dc8a 28%,#fff4c9 42%,#c9a23f 58%,#f3d67a 78%,#a9812c);""",
""".tk-gold{color:var(--acc-ink)}.tk-gold .tk-b{background:linear-gradient(115deg,color-mix(in srgb,var(--acc) 70%,#000),color-mix(in srgb,var(--acc) 75%,#fff) 28%,color-mix(in srgb,var(--acc) 30%,#fff) 42%,var(--acc) 58%,color-mix(in srgb,var(--acc) 70%,#fff) 78%,color-mix(in srgb,var(--acc) 70%,#000));""")
rep(""".mv.up{background:rgba(217,182,78,.15);color:var(--acc)}""", """.mv.up{background:color-mix(in srgb,var(--acc) 16%,transparent);color:var(--acc)}""")
rep("""background:rgba(217,182,78,.15);color:var(--acc)">${done ? 'Finished' : 'Live'}""", """background:color-mix(in srgb,var(--acc) 16%,transparent);color:var(--acc)">${done ? 'Finished' : 'Live'}""")
rep(""".boot-r{stroke:#D9B64E;""", """.boot-r{stroke:#9AA0AD;""")
rep(""".boot-b{fill:#D9B64E;""", """.boot-b{fill:#9AA0AD;""")

# ---------- 6. Drop Worn / Battered / Wrecked ----------
rep("""${ordn(c.rank)} · ${c.pts} pts${q > 0 ? ' · ' + ['', 'Worn', 'Battered', 'Wrecked'][q] : ''}""", """${ordn(c.rank)} · ${c.pts} pts""")

# ---------- 7. Calmer motion ----------
rep("""function render() {""",
"""let CARD_IO = null;
function watchCards() {
  if (!('IntersectionObserver' in window)) return;
  if (CARD_IO) CARD_IO.disconnect();
  CARD_IO = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('off', !e.isIntersecting)), { rootMargin: '120px' });
  document.querySelectorAll('#app .pcard').forEach(c => CARD_IO.observe(c));
}
function render() {""")

# ---------- CSS for the new bits ----------
rep("""</style>
</head>""", """/* season finished home */
.fin{gap:56px}
.fn-hero{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:40px;align-items:center;padding-top:8px}
.fn-t{display:flex;flex-direction:column;gap:18px}
.k{font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--acc)}
.fin .hero-t .hl{background:linear-gradient(100deg,#8a6a1f,#f6dc8a 30%,#fff4c9 45%,#c9a23f 60%,#f3d67a 80%,#8a6a1f);background-size:220% 100%;-webkit-background-clip:text;background-clip:text}
.fn-why{margin:0;font-size:17px;line-height:1.6;color:var(--soft);max-width:560px}
.fin .tiles{grid-template-columns:repeat(4,minmax(0,1fr));max-width:620px}
.fn-c{display:flex;flex-direction:column;align-items:center;gap:10px}
.fn-tip{font-size:12px;color:var(--muted)}
.fn-sec{display:flex;flex-direction:column;gap:16px}
.fn-tb{padding:6px 0}
.fn-r{display:flex;align-items:center;gap:14px;padding:10px 18px;border-top:1px solid #1E222B}.fn-r:first-child{border-top:0}
.fn-1{background:linear-gradient(90deg,rgba(232,195,90,.12),transparent 60%)}
.fn-p{width:22px;font-weight:700;color:var(--muted);text-align:right}
.fn-n{flex:1;display:flex;flex-direction:column}.fn-n b{font-family:'Space Grotesk',sans-serif;font-size:17px}.fn-n small{font-size:12px;color:var(--muted)}
.fn-ch{color:#E8C35A;font-weight:700}.fn-spoon{color:#dcbc80;font-weight:700}
.fn-g{font-size:13px;color:var(--muted);min-width:40px;text-align:right}
.fn-pt{font-family:'Space Grotesk',sans-serif;font-size:20px;min-width:44px;text-align:right}
.fn-wk{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:6px}
.fn-w{background:#12151B;border:1px solid #222731;border-radius:8px;padding:7px 9px;display:flex;flex-direction:column;gap:2px}
.fn-w small{font-size:10px;font-weight:700;letter-spacing:.06em;color:var(--muted)}.fn-w span{font:italic 800 13px/1.15 Kanit,sans-serif;text-transform:uppercase}
.fn-w.on{border-color:#E8C35A;background:linear-gradient(160deg,rgba(232,195,90,.16),#12151B 70%)}.fn-w.on span{color:#f3d67a}
.fn-next{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:20px;padding:28px;border-radius:18px;border:1px solid color-mix(in srgb,var(--acc2,#2FBF85) 45%,#222731);background:linear-gradient(135deg,color-mix(in srgb,var(--acc2,#2FBF85) 18%,#12151B),#12151B 70%)}
.fn-next .k{color:var(--acc2,#2FBF85)}.fn-next h2{font:italic 900 clamp(30px,4vw,44px)/1 Kanit,sans-serif;text-transform:uppercase;margin:6px 0 8px}.fn-next p{margin:0 0 14px;color:var(--soft);max-width:560px}.fn-next b{color:var(--ink)}
.fn-ros{display:flex;flex-wrap:wrap;gap:6px}.fn-btns{display:flex;gap:8px;flex-wrap:wrap}
@media(max-width:760px){.fn-hero{grid-template-columns:1fr}.fn-c{order:-1}.fin .tiles{grid-template-columns:repeat(2,minmax(0,1fr))}.fn-r{gap:10px;padding:10px 12px}.fn-r .wbtn{display:none}.fn-g{display:none}}
/* deck career links, TV button */
.dk-act{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:10px 16px;margin-top:-12px;color:var(--muted);font-size:14px}
.dk-cr{border-color:var(--acc);color:var(--ink)}
.sl-cr{align-self:stretch;margin-top:-4px;padding:7px 10px;border-radius:8px;border:1px solid #262B35;background:transparent;color:var(--soft);font:600 12px Inter,sans-serif;cursor:pointer}.sl-cr:hover{border-color:var(--acc);color:var(--ink)}
.tvb{margin-left:auto;gap:6px;color:var(--ink);border-color:var(--acc)}
/* preview-only data switch (never shows on the live site) */
.demo-bar{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:200;display:flex;align-items:center;gap:6px;padding:6px;border-radius:12px;background:#1A1E26;border:1px solid #2f3540;box-shadow:0 10px 30px rgba(0,0,0,.5);font-size:12px;color:var(--muted)}
.demo-bar span{padding:0 8px}.demo-bar button{border:0;border-radius:8px;padding:8px 12px;background:transparent;color:var(--soft);font:600 12px Inter,sans-serif;cursor:pointer}.demo-bar button.on{background:var(--acc);color:var(--acc-ink)}
/* calmer motion */
.pcard.off,.pcard.off *{animation-play-state:paused!important}
@media (hover:none){.bd-grid .pc-idle{animation:none}.bd-grid .fairy{display:none}}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.001ms!important;animation-iteration-count:1!important;transition-duration:.001ms!important;scroll-behavior:auto!important}}
</style>
</head>""")

# ---------- 8. Site name: BAD DARTS CLUB, season as subheading ----------
rep("""<div class="brand"><a href="#home" class="logo" aria-label="Home"><img src="assets/season-logo.webp" alt="GGPWDC season logo" width="64" height="64"></a><a href="#home" class="title" id="stitle" aria-label="GGPWDC home">GGPWDC</a></div>""",
"""<div class="brand"><a href="#home" class="bdc" id="stitle" aria-label="Bad Darts Club home"><span class="bdc-bad" aria-hidden="true">BAD</span><span class="bdc-r"><span class="bdc-dc">Darts Club</span><span class="bdc-sub" id="ssub"></span></span></a></div>""")
rep("""const st = document.getElementById('stitle'); if (st && d) { st.textContent = d.season; if (d.season.length > 12) st.style.fontSize = 'clamp(22px,3vw,34px)'; }
  if (d && !d.logo) { const lg = document.querySelector('.brand .logo'); if (lg) lg.style.display = 'none'; }""",
"""const sb = document.getElementById('ssub'); if (sb && d) sb.textContent = d.season + (d.start ? ' · starts ' + d.start : '');""")
rep("""if (typeof L.logo === 'string' && L.logo) { const li = document.querySelector('.brand .logo img'); if (li) li.src = L.logo; }""", "")
rep("""(() => { const st = document.getElementById('stitle'); if (st) { st.textContent = SEASON; if (SEASON.length > 12) st.style.fontSize = 'clamp(22px,3vw,34px)'; } if (L.logo === false) { const lg = document.querySelector('.brand .logo'); if (lg) lg.style.display = 'none'; } document.title = SEASON + ' darts league'; })();""",
"""document.title = 'Bad Darts Club · ' + SEASON;""")
rep("""l.textContent = `${SEASON} · Updated after every darts day`;""", """l.textContent = `Bad Darts Club · ${SEASON} · Updated every Friday`;""")
rep("""  watchCards();""", """  watchCards();
  const sb = document.getElementById('ssub'); if (sb) sb.textContent = FIN && !FIN.cur ? `${FIN.key} · Final table` : FIN ? `${SEASON} · Final table` : N ? `${SEASON} · Week ${N} of ${L.total || '?'}` : `${SEASON} · starts ${L.start || 'soon'}`;""")
rep("""<title>GGPWDC darts league</title>""", """<title>Bad Darts Club</title>""")
rep("""<meta property="og:title" content="Darts league">""", """<meta property="og:title" content="Bad Darts Club">""")
rep("""<meta name="apple-mobile-web-app-title" content="Darts">""", """<meta name="apple-mobile-web-app-title" content="Bad Darts">""")
rep("""/* season finished home */""", """/* BAD DARTS CLUB wordmark */
.bdc{display:flex;align-items:center;gap:12px;color:var(--ink);text-decoration:none}
.bdc-i{width:48px;height:48px;border-radius:12px;flex:none;box-shadow:0 4px 14px rgba(0,0,0,.5)}
.bdc-bad{position:relative;display:inline-block;padding:.02em .2em .02em .16em;font:italic 900 34px/1 Kanit,sans-serif;letter-spacing:.01em;color:#fff;background:#C8102E;transform:rotate(-7deg);clip-path:polygon(0 0,100% 0,100% calc(100% - 9px),calc(100% - 9px) 100%,0 100%);box-shadow:inset 0 -3px 0 rgba(0,0,0,.18);filter:drop-shadow(0 2px 2px rgba(0,0,0,.55))}
.bdc-bad::after{content:"";position:absolute;right:0;bottom:0;width:9px;height:9px;background:linear-gradient(135deg,#ffd9de 0%,#f3a9b3 50%,transparent 51%)}
.bdc-r{display:flex;flex-direction:column;gap:3px;margin-left:2px}
.bdc-dc{font:italic 900 34px/.9 Kanit,sans-serif;text-transform:uppercase;letter-spacing:-.005em;padding-right:.08em;background:linear-gradient(100deg,#fff 0%,#fff 40%,color-mix(in srgb,var(--acc) 60%,#fff) 50%,#fff 60%,#fff 100%);background-size:250% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;animation:pgsweep 9s ease-in-out infinite}
.bdc-sub{display:flex;align-items:center;gap:7px;font:700 11px/1.2 Inter,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:46vw}
.bdc-sub:not(:empty)::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--acc);flex:none}
.bdc:hover .bdc-bad{transform:rotate(-3deg) scale(1.05);transition:transform .2s}
@media(max-width:600px){.bdc{gap:9px}.bdc-i{width:36px;height:36px;border-radius:9px}.bdc-bad,.bdc-dc{font-size:24px}.bdc-sub{font-size:9px;max-width:62vw;white-space:normal;line-height:1.3}}
/* season finished home */""")

# ---------- 9. Results: swipeable week strip on phones ----------
rep("""<aside style="flex:1 1 220px;display:flex;flex-direction:column;gap:8px"><div class="lbl" style="letter-spacing:.08em;font-weight:600">EVERY WEEK</div>${nav}<button id="allw" """,
"""<aside class="wk-nav" style="flex:1 1 220px;display:flex;flex-direction:column;gap:8px"><div class="lbl" style="letter-spacing:.08em;font-weight:600">EVERY WEEK</div><div class="wk-strip">${innerWidth <= 760 ? list.map(({ n, i }) => `<button data-night="${i}" class="wk-b ${i === sel ? 'on' : ''}"><small>Week ${n.n}</small><span>${esc(n.head)}</span></button>`).join('') : nav}</div><button id="allw" """)
rep("""  if (key === 'nights') { document.getElementById('allw').onclick""",
"""  if (key === 'nights') { const on = document.querySelector('.wk-strip .wk-b.on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' }); }
  if (key === 'nights') { document.getElementById('allw').onclick""")

# ---------- 10. TV mode shows the club name ----------
rep("""<div class="tv-brand">${esc(L.season || SEASON)} <span>· Week ${nextWk}</span></div>""",
"""<div class="tv-brand"><small class="tv-bdc"><b>BAD</b> Darts Club</small>${esc(L.season || SEASON)} <span>· Week ${nextWk}</span></div>""")

rep("""/* season finished home */""", """/* results week strip (phones) */
.wk-strip{display:flex;flex-direction:column;gap:8px}
.wk-b{flex:none;width:172px;min-height:72px;scroll-snap-align:start;text-align:left;padding:10px 12px;border-radius:10px;border:1px solid #1E222B;background:#12151B;color:var(--ink);cursor:pointer;display:flex;flex-direction:column;gap:3px}
.wk-b small{font-size:11px;color:var(--muted)}.wk-b span{font-size:13px;font-weight:600;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.wk-b.on{border-color:var(--acc);background:#171C23}
@media(max-width:760px){.wk-nav{flex:1 1 100%!important;min-width:0}.wk-strip{flex-direction:row;overflow-x:auto;scroll-snap-type:x mandatory;margin:0 -16px;padding:2px 16px 8px;scrollbar-width:none}.wk-strip::-webkit-scrollbar{display:none}#allw{display:none}}
/* TV club name */
.tv-bdc{display:flex;align-items:center;gap:.45em;font:800 italic 1.7vh/1 Kanit,sans-serif;letter-spacing:.06em;color:var(--soft);margin-bottom:.8vh}
.tv-bdc b{display:inline-block;padding:.1em .35em;background:#C8102E;color:#fff;transform:rotate(-6deg);font-weight:900}
/* season finished home */""")

# ---------- 11. Career card flips instead of reopening the player pop-up ----------


# ---------- 12. Career lives in The Deck pull-out; career page removed ----------
a = t.find('function career() {'); b = t.find("document.addEventListener('click', e => { const b = e.target.closest('[data-cp]')", a)
assert a > 0 and b > a
old = t[a:b]
new = old.replace('function career() {', 'function careerPanel(p) {')
new = new.replace("  const p = S.cp && all.includes(S.cp) ? S.cp : (standings[0] || {}).name || all[0];\n", "")
r0 = new.find("  const card = ST[p]"); assert r0 > 0
new = new[:r0] + r"""  return `<div class="ppanel cpanel"><div><div class="cp-n">${esc(p)}</div><div class="cp-k">${esc((L.nicks || {})[p] || '')}${(L.nicks || {})[p] ? ' · ' : ''}Career</div></div>
<div class="cr-tiles cp-tiles">${tiles.map(t => `<div><small>${t[0]}</small><b>${t[1]}</b><span>${esc(t[2])}</span></div>`).join('')}</div>
${medalStrip(p)}
<div class="pp-sec"><div class="pp-l">Season by season</div><div class="cp-scroll"><table class="cr-t"><thead><tr><th>Season</th><th class="r">Finish</th><th class="r">Pts</th><th class="r">Won</th><th class="r">Played</th><th class="r">Per wk</th></tr></thead><tbody>${rows.map(r => `<tr><td><span class="sw" style="background:${(Object.values(H).find(h => (h.seasonNo || 1) === r.no) || {}).acc || 'var(--acc)'}"></span>${esc(r.name)}${r.live ? ' <span class="mv nw" style="margin-left:6px">LIVE</span>' : ''}</td><td class="r">${ordn(r.pos)}${r.pos === 1 && !r.live ? ' <span style="color:#E8C35A">★</span>' : ''}</td><td class="r">${r.pts}</td><td class="r">${r.wins}</td><td class="r">${r.played}/${r.weeks}</td><td class="r">${(r.pts / Math.max(1, r.played)).toFixed(2)}</td></tr>`).join('')}</tbody></table></div></div>
<div class="pp-sec"><div class="pp-l">All-time rivals <span>weeks finished above · below</span></div><div class="pp-nm">${nem ? `<div class="nm-n"><small>NEMESIS</small><b>${esc(nem.q)}</b><span>${nem.w}–${nem.l} all time</span></div>` : '<div><small>NEMESIS</small><b>None</b><span>Nobody owns you</span></div>'}${own ? `<div class="nm-o"><small>OWNS</small><b>${esc(own.q)}</b><span>${own.w}–${own.l} all time</span></div>` : '<div><small>OWNS</small><b>Nobody</b><span>Yet</span></div>'}</div></div></div>`;
}
"""
t = t[:a] + new + t[b:]
rep("""<div class="pull-h">Tap the card to flip it</div></div>${playerPanel(p)}</div>`;""", """<div class="pull-h">Tap the card to flip it</div></div>${careerPanel(p)}</div>`;""")
rep("""const PAGES = { home, deck, nights, compare, archive, rules, tv, career };""", """const PAGES = { home, deck, nights, compare, archive, rules, tv };""")
rep("""<button class="btn" data-career="${esc(p)}" style="align-self:flex-start">Career page →</button>""", "")
rep(""".pull.in{background:rgba(6,7,9,.86);backdrop-filter:blur(3px)}""", """.pull.in{background:rgba(6,7,9,.7);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}""")
rep("""/* season finished home */""", """/* career pull-out */
.cpanel{width:min(620px,calc(100vw - 48px));gap:18px}
.cp-n{font:900 italic clamp(40px,6vw,64px)/.9 Kanit,sans-serif;text-transform:uppercase;padding-right:.08em}
.cp-k{font:700 12px/1 Inter,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:var(--acc);margin-top:8px}
.cp-tiles{grid-template-columns:repeat(4,minmax(0,1fr))}.cp-tiles b{font-size:24px}
.cp-scroll{overflow-x:auto}
@media(max-width:760px){.cp-tiles{grid-template-columns:repeat(2,minmax(0,1fr))}.cpanel .cr-t{font-size:12px}}
/* season finished home */""")

# ---------- 13. Pull-out polish for phones ----------
rep("""const sl = src.closest('.sl'), r = src.getBoundingClientRect(), W = Math.min(320, innerWidth - 60);""",
"""const sl = src.closest('.sl'), r = src.getBoundingClientRect(), W = innerWidth < 560 ? Math.min(230, innerWidth - 120) : Math.min(320, innerWidth - 60);""")
rep("""ov.innerHTML = `<div class="pull-w"><div class="pull-col">""", """ov.innerHTML = `<button class="pull-x" aria-label="Close">×</button><div class="pull-w"><div class="pull-col">""")
t = t.replace("""<th class="r">Per wk</th>""", """<th class="r cp-hm">Per wk</th>""")
t = t.replace("""<td class="r">${(r.pts / Math.max(1, r.played)).toFixed(2)}</td></tr>`).join('')}</tbody></table></div></div>""", """<td class="r cp-hm">${(r.pts / Math.max(1, r.played)).toFixed(2)}</td></tr>`).join('')}</tbody></table></div></div>""")
rep("""/* season finished home */""", """.pull-x{position:fixed;top:14px;right:14px;z-index:3;width:44px;height:44px;border-radius:50%;border:1px solid #2f3540;background:rgba(20,23,29,.9);color:var(--ink);font-size:24px;line-height:1;cursor:pointer;opacity:0;transition:opacity .3s .3s}.pull.in .pull-x{opacity:1}
@media(max-width:760px){.cp-hm{display:none}.cpanel .cr-t td:first-child{white-space:normal}.cpanel{padding:16px 14px}}
/* season finished home */""")

# ---------- 14. Missing players: greyed sleeve with stamp, still opens their career ----------
rep("""ghosts.map(p => `<div class="sl sl-ghost"><div class="sl-ph">${IMAGES[p] ? `<img src="${IMAGES[p].img}" alt="${esc(p)}'s card, not unlocked">` : esc(p)}</div><div class="sl-tag"><span style="font-weight:600;color:var(--soft)">${esc(p)}</span><b style="color:var(--muted);font-size:12px">Not played yet</b></div></div>`)""",
"""ghosts.map(p => `<div class="sl sl-ghost" data-p="${esc(p)}"><button class="sl-ph gh-ph" aria-label="${esc(p)}: missing. Open career">${posterHTML(p)}</button><div class="sl-tag"><span style="font-weight:600;color:var(--soft)">${esc(p)}</span><b style="color:var(--muted);font-size:12px">Not played this season</b></div></div>`)""")
rep("""ov.innerHTML = `<button class="pull-x" aria-label="Close">×</button><div class="pull-w"><div class="pull-col"><div class="pull-c">${cardHTML(cardOf(p), W)}</div><div class="pull-h">Tap the card to flip it</div></div>${careerPanel(p)}</div>`;""",
"""const ghost = !ST[p];
  ov.innerHTML = `<button class="pull-x" aria-label="Close">×</button><div class="pull-w"><div class="pull-col"><div class="pull-c">${ghost ? `<div class="gh-card" style="width:${W}px;height:${Math.round(W * 1.4)}px;font-size:${(W / 21).toFixed(1)}px">${posterHTML(p)}</div>` : cardHTML(cardOf(p), W)}</div><div class="pull-h">${ghost ? 'Not played this season' : 'Tap the card to flip it'}</div></div>${careerPanel(p)}</div>`;""")
rep("""  const c = e.target.closest('.sl .pcard'); if (c && !document.querySelector('.pull')) { e.preventDefault(); e.stopImmediatePropagation(); pullCard(c.closest('.sl').dataset.p, c); } }, true);""",
"""  const c = e.target.closest('.sl .pcard'); if (c && !document.querySelector('.pull')) { e.preventDefault(); e.stopImmediatePropagation(); pullCard(c.closest('.sl').dataset.p, c); return; }
  const g = e.target.closest('.sl-ghost .gh-ph'); if (g && !document.querySelector('.pull')) { e.preventDefault(); e.stopImmediatePropagation(); pullCard(g.closest('.sl').dataset.p, g); } }, true);""")
rep("""/* season finished home */""", """/* missing players */
.gh-ph{position:relative;padding:0;border:0;cursor:pointer;background:#101318;font:inherit;color:inherit}
.gh-ph:hover img{filter:grayscale(1) brightness(.55)}
.sl.out .sl-ph{visibility:hidden}
.gh-stamp{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-12deg);padding:.35em .7em;border:3px solid #E8655A;border-radius:6px;color:#F08C8C;font:italic 900 clamp(14px,1.6vw,20px)/1 Kanit,sans-serif;letter-spacing:.06em;text-transform:uppercase;white-space:nowrap;background:rgba(20,10,10,.55);box-shadow:0 0 0 2px rgba(0,0,0,.3)}
.gh-in{font:italic 900 64px Kanit,sans-serif;color:#3a404c}
.gh-card{position:relative;border-radius:14px;overflow:hidden;background:#101318;border:1px dashed #3a404c;display:flex;align-items:center;justify-content:center;box-shadow:0 20px 40px rgba(0,0,0,.5)}
.gh-card img{width:100%;height:100%;object-fit:cover;filter:grayscale(1) brightness(.45)}
.gh-card .gh-stamp{font-size:26px}
/* season finished home */""")

# ---------- 15. Missing poster + Compare remembers ----------
rep("""function careerPanel(p) {""", """function lastSeen(p) {
  const H = Object.assign({}, HISTORY || {}, L.history || {}); let ls = null;
  seasonsForMedals().forEach(se => se.nights.forEach(n => { if (n.r.some(r => r.p === p)) ls = { no: se.no, n: n.n }; }));
  if (!ls) return 'never';
  const k = Object.keys(H).find(k => (H[k].seasonNo || 1) === ls.no), nm = ls.no === (L.seasonNo || 1) ? (L.season || SEASON) : k || 'Season ' + ls.no;
  return `${nm}, week ${ls.n}`;
}
function posterHTML(p) {
  const nick = (L.nicks || {})[p];
  return `<div class="mp"><span class="mp-tape"></span><b class="mp-h">Missing</b><div class="mp-ph">${IMAGES[p] ? `<img src="${IMAGES[p].img}" alt="">` : `<span>${esc(p[0])}</span>`}</div><div class="mp-n">${esc(p)}</div>${nick ? `<div class="mp-l">Answers to “${esc(nick)}”</div>` : ''}<div class="mp-l">Last seen: <b>${esc(lastSeen(p))}</b></div><div class="mp-r">Reward: 1 attendance point</div></div>`;
}
function careerPanel(p) {""")
rep("""  const names = standings.map(x => x.name), a = S.a || names[0], b = S.b || names[1];""",
"""  const names = standings.map(x => x.name);
  if (!S.a && !S.b) { try { const c = JSON.parse(localStorage.getItem('bdc_compare') || 'null'); if (c && names.includes(c[0]) && names.includes(c[1])) { S.a = c[0]; S.b = c[1]; } } catch (e) {} }
  const a = S.a || names[0], b = S.b || names[1];""")
rep("""document.getElementById('pa').onchange = e => { S.a = e.target.value; S.b = S.b || standings[1].name; render(); }; document.getElementById('pb').onchange = e => { S.b = e.target.value; S.a = S.a || standings[0].name; render(); };""",
"""const keep = () => { try { localStorage.setItem('bdc_compare', JSON.stringify([S.a, S.b])); } catch (x) {} };
    document.getElementById('pa').onchange = e => { S.a = e.target.value; S.b = S.b || standings[1].name; keep(); render(); }; document.getElementById('pb').onchange = e => { S.b = e.target.value; S.a = S.a || standings[0].name; keep(); render(); };""")
rep("""/* season finished home */""", """/* missing poster */
.gh-ph{font-size:10px}
.mp{position:relative;width:100%;height:100%;padding:1.6em 1.3em 1.2em;display:flex;flex-direction:column;align-items:center;gap:.35em;text-align:center;color:#2b2418;background:#EDE6D3;border-radius:4px;transform:rotate(-1.2deg);box-shadow:0 .6em 1.4em rgba(0,0,0,.45)}
.mp::before{content:"";position:absolute;inset:0;border-radius:inherit;opacity:.55;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2'/%3E%3CfeColorMatrix values='0 0 0 0 .35 0 0 0 0 .3 0 0 0 0 .2 0 0 0 .35 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E"),linear-gradient(160deg,transparent 60%,rgba(120,90,40,.18));pointer-events:none}
.mp-tape{position:absolute;top:-.7em;left:50%;width:6em;height:1.7em;margin-left:-3em;background:rgba(235,225,190,.75);transform:rotate(3deg);box-shadow:0 1px 2px rgba(0,0,0,.2)}
.mp-h{position:relative;font:italic 900 3.5em/.9 Kanit,sans-serif;text-transform:uppercase;color:#B3121F;letter-spacing:.02em}
.mp-ph{position:relative;width:78%;flex:1;min-height:0;border:.3em solid #fff;box-shadow:0 .1em .3em rgba(0,0,0,.25);background:#c9c1ad;overflow:hidden;display:grid;place-items:center}
.mp-ph img{width:100%;height:100%;object-fit:cover;object-position:50% 20%;filter:grayscale(1) contrast(1.1) sepia(.25)!important}
.mp-ph span{font:italic 900 4em Kanit,sans-serif;color:#8c846f}
.mp-n{position:relative;font:italic 900 2.1em/1 Kanit,sans-serif;text-transform:uppercase;margin-top:.15em}
.mp-l{position:relative;font:500 1.05em/1.3 Inter,sans-serif}.mp-l b{font-weight:800}
.mp-r{position:relative;margin-top:.2em;padding:.25em .7em;border:.15em dashed #B3121F;color:#B3121F;font:800 .95em/1.2 Inter,sans-serif;text-transform:uppercase;letter-spacing:.06em}
.gh-ph:hover .mp{transform:rotate(0) scale(1.02);transition:transform .2s}
.gh-card{border:0!important;background:transparent!important;overflow:visible!important;box-shadow:none!important}
/* season finished home */""")

exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fridaypack.py')).read())
rep("""let CARD_IO = null;""", FP_JS + "\nlet CARD_IO = null;")
rep("""/* season finished home */""", FP_CSS)
rep("""<button data-demo="fin" class="${m === 'fin' ? 'on' : ''}">Season finished</button>`;""", """<button data-demo="fin" class="${m === 'fin' ? 'on' : ''}">Season finished</button><button data-pack>Friday pack</button>`;""")
rep("""bar.onclick = e => { const b = e.target.closest('[data-demo]');""", """bar.onclick = e => { if (e.target.closest('[data-pack]')) { if (window.__fp) window.__fp(); return; } const b = e.target.closest('[data-demo]');""")
rep("""window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
render();""", """window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
render();
if (LIVE && packDue()) setTimeout(fridayPack, 900);""")

open(p, 'w').write(t)
print("patched OK")
