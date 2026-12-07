import os
"""Version B: the original design, pulled together, with the best of the TV concept.
Run on a copy of work/: python3 polish.py workb/index.html"""
import sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()

def rep(old, new, count=1):
    global s
    n = s.count(old)
    assert n >= 1, ('missing', old[:90])
    if count == 1:
        assert n == 1, ('not unique', n, old[:90])
    s = s.replace(old, new)

# ---------- type: three families only ----------
rep("family=Space+Grotesk:wght@500;600;700&family=Orbitron:wght@700;900&display=swap", "family=Barlow+Condensed:wght@600;700;800&display=swap")
s = s.replace("'Space Grotesk',sans-serif", "'Barlow Condensed',sans-serif").replace("'Space Grotesk', sans-serif", "'Barlow Condensed', sans-serif").replace('"Space Grotesk",sans-serif', '"Barlow Condensed",sans-serif').replace('Space Grotesk, sans-serif', 'Barlow Condensed, sans-serif')

CSS = r"""
/* ================= VERSION B =================
   Original layout and card world, pulled into one system:
   Kanit italic for names and headlines, Barlow Condensed for labels and numbers, Inter for reading.
   One radius scale, one panel, one label, one section marker. Moving studio background tinted by the season. */
:root{--bc:'Barlow Condensed','Arial Narrow',sans-serif;--r1:16px;--r2:10px;--r3:6px;--bg:#090c13;
  --pan:linear-gradient(180deg,rgba(24,30,46,.78),rgba(12,15,24,.86));--pan-b:rgba(255,255,255,.07);--row:rgba(255,255,255,.035);--row2:rgba(255,255,255,.07)}
body{background:#090c13}
body::before{content:"";position:fixed;inset:0;z-index:-3;background:radial-gradient(80% 60% at 75% -5%,#18213a 0,#0d1220 45%,#090c13 80%)}
body::after{content:"";position:fixed;inset:-12%;z-index:-2;pointer-events:none;background:
  radial-gradient(26% 22% at 18% 22%,color-mix(in srgb,var(--acc) 11%,transparent),transparent 70%),
  radial-gradient(30% 26% at 86% 70%,color-mix(in srgb,var(--acc) 7%,transparent),transparent 70%),
  radial-gradient(24% 20% at 60% 100%,rgba(200,16,46,.07),transparent 70%);animation:bhaze 22s ease-in-out infinite alternate}
@keyframes bhaze{to{transform:translate(3%,-2%) scale(1.06)}}
.bk{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden}
.bk i{position:absolute;border-radius:50%;background:radial-gradient(circle,rgba(190,210,255,.08),rgba(190,210,255,0) 70%);animation:bfloat 26s ease-in-out infinite alternate}
@keyframes bfloat{to{transform:translate(24px,-60px)}}
/* header */
header{background:rgba(9,12,19,.86);border-bottom:1px solid var(--pan-b)}
nav a{border-radius:var(--r2);font:700 16px/1 var(--bc);letter-spacing:.06em;text-transform:uppercase;padding:11px 14px}
nav a.on{background:rgba(255,255,255,.07);box-shadow:inset 0 -2px 0 var(--acc)}
.bdc-sub{font-family:var(--bc);font-size:13px;letter-spacing:.2em}
.och{font-family:var(--bc);font-size:12px;letter-spacing:.16em;border-radius:var(--r3)}
.tabbar a{font:700 11px/1 var(--bc);letter-spacing:.03em;text-transform:uppercase;border-radius:var(--r2)}
.tabbar a.on{background:rgba(255,255,255,.06)}
/* ticker: pinned to the bottom on desktop, not shown on phones */
.tkr{position:fixed;left:0;right:0;bottom:0;z-index:45;display:flex;align-items:center;height:38px;overflow:hidden;background:rgba(9,12,19,.94);backdrop-filter:blur(8px);border-top:1px solid color-mix(in srgb,var(--acc) 45%,transparent)}
.tkr-l{flex:none;margin-left:16px;display:inline-flex;align-items:center;gap:7px;height:24px;padding:0 11px;border-radius:var(--r3);background:var(--acc);color:var(--acc-ink);font:italic 900 13px/1 Kanit,sans-serif;letter-spacing:.06em;position:relative;z-index:1}
.tkr-l i{width:6px;height:6px;border-radius:50%;background:currentColor;animation:tkp 1.6s ease-in-out infinite}
@keyframes tkp{50%{opacity:.25}}
.tkr-v{flex:1;overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 40px,#000 calc(100% - 60px),transparent);mask-image:linear-gradient(90deg,transparent,#000 40px,#000 calc(100% - 60px),transparent)}
.tkr-run{display:flex;gap:40px;white-space:nowrap;width:max-content;padding-left:30px;font:600 15px/38px var(--bc);letter-spacing:.04em;color:#cfd5df;animation:tkrun var(--dur,90s) linear infinite}
.tkr-run>span{flex:none}.tkr-run b{color:var(--acc);font-weight:800;margin-right:8px;text-transform:uppercase;letter-spacing:.08em}
.tkr-run .sep{color:#3d4452;margin:0 4px}
.tkr:hover .tkr-run{animation-play-state:paused}
@keyframes tkrun{to{transform:translateX(-50%)}}
main{padding-bottom:110px}
.demo-bar{bottom:54px}
@media(max-width:760px){.tkr{display:none}main{padding-bottom:64px}.demo-bar{bottom:12px}}
/* type */
h1,h2{font-family:Kanit,sans-serif;font-style:italic;font-weight:900;text-transform:uppercase;letter-spacing:0}
#app h1:not(.pg-t):not(.hero-t){line-height:.95!important}
.lbl,th,.gm-t,.sl-tag,.dk-act,.hero-k,.legend button{font-family:var(--bc)!important;letter-spacing:.14em!important;text-transform:uppercase}
.lbl{font-size:13px;font-weight:700}
th{font-size:12px!important;font-weight:700!important}
.num,td.r,.wr-p{font-variant-numeric:tabular-nums}
/* section marker + kicker */
.pg-t,#app h2{position:relative}
#app h2.pg-t,#app section>h2,#app .box>div>h2,h1.pg-t{padding-top:16px}
#app h2.pg-t::before,#app section>h2::before,#app .box>div>h2::before,h1.pg-t::before{content:"";position:absolute;left:1px;top:0;width:42px;height:5px;border-radius:3px;background:var(--acc)}
h1.pg-deck::before{left:50%;margin-left:-21px}
.kick{font:700 14px/1.1 var(--bc);letter-spacing:.24em;text-transform:uppercase;color:var(--muted);margin-top:-8px}
.kick b{color:var(--acc);font-weight:800}
/* one panel, one radius scale */
.box{background:var(--pan);border:1px solid var(--pan-b);border-radius:var(--r1);box-shadow:inset 0 1px 0 rgba(255,255,255,.05),0 20px 44px rgba(0,0,0,.32)}
.binder{background:var(--pan);border-color:var(--pan-b);border-radius:var(--r1)}
.ppanel,.spec{background:var(--pan)!important;border-color:var(--pan-b)!important;border-radius:var(--r1)!important}
.chip{border-radius:var(--r2);background:rgba(255,255,255,.05);border-color:var(--pan-b);font:700 14px/1 var(--bc);letter-spacing:.1em;text-transform:uppercase;padding:8px 12px 7px}
.btn{border-radius:var(--r2);border-color:var(--pan-b);background:rgba(255,255,255,.04);font:700 15px/1 var(--bc);letter-spacing:.1em;text-transform:uppercase;padding:12px 18px}
.btn:hover{background:rgba(255,255,255,.08)}
.tile{border-radius:var(--r2);background:var(--row);border-color:var(--pan-b)}
.gm{border-radius:var(--r2);background:rgba(255,255,255,.04);border-color:var(--pan-b);font-family:var(--bc);font-size:15px;letter-spacing:.03em}
.pill,.seg2{border-radius:var(--r2)!important}.pill button,.seg2 button{border-radius:var(--r3)!important;font-family:var(--bc);font-weight:700;letter-spacing:.1em;text-transform:uppercase}
.pos{border-radius:var(--r3);font-family:var(--bc);font-size:16px;font-weight:800}
.form span,.mv{border-radius:4px;font-family:var(--bc)}
.form span{font-size:12px}
select{border-radius:var(--r2)!important;font-family:var(--bc)!important;font-size:17px!important;font-weight:700!important;letter-spacing:.06em;text-transform:uppercase}
.wk-b{border-radius:var(--r2);background:rgba(255,255,255,.035);border-color:var(--pan-b)}
.wk-b small{font-family:var(--bc);letter-spacing:.12em;text-transform:uppercase}
.wk-nav button[data-night]{border-radius:var(--r2)!important}
.wk-nav button[data-night]:not([style*="var(--acc)"]){background:rgba(255,255,255,.03)!important;border-color:var(--pan-b)!important}
.wk-nav button[data-night]>span:first-child{font-family:var(--bc);letter-spacing:.1em;text-transform:uppercase}
.demo-bar{border-radius:var(--r2)}
/* tables as stacked rows */
table{border-collapse:separate;border-spacing:0 4px}
td{border-top:0!important;background:var(--row)}
td:first-child{border-radius:var(--r2) 0 0 var(--r2)}td:last-child{border-radius:0 var(--r2) var(--r2) 0}
tbody tr:hover td{background:var(--row2)}
.box table{padding:0 10px 8px}
/* everyone's week: stacked rows */
.wkbox{padding:4px 14px 14px!important}
.wk-hd{padding:18px 4px 4px!important;flex-direction:column;align-items:flex-start!important;gap:12px}
.wr{border-top:0;background:var(--row);border-radius:var(--r2);margin-top:6px;padding:2px 12px 4px;transition:background .2s}
.wr:hover{background:var(--row2)}
.wr-n b{font:italic 900 18px/1.1 Kanit,sans-serif;text-transform:uppercase}
.wr-n small{font-family:var(--bc);font-size:13px;letter-spacing:.08em;text-transform:uppercase}
.wr-p{font:800 24px/1 var(--bc)!important}
.wr-t{font-family:var(--bc)!important;letter-spacing:.1em!important;border-radius:4px!important}
/* numbers */
.tile b,.rec b,.sl-tag b,.cr-tiles b{font-family:var(--bc)!important;font-weight:800!important}
.tile b{font-size:24px}.rec b{font-size:40px}.sl-tag b{font-size:19px}
.sl-tag{font-size:13px}
.cmp>span:nth-child(3){font:700 13px/1.1 var(--bc)!important;letter-spacing:.16em;text-transform:uppercase}
.cmp .num{font-size:22px!important}
.bar{height:12px}
/* game chips */
.gms{gap:6px}
.gm{display:inline-flex;align-items:center;gap:7px;height:30px;padding:0 11px 0 8px;border-radius:999px;background:rgba(255,255,255,.04);border:1px solid var(--pan-b);font:600 13px/1 var(--bc);letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.gm-i{display:grid;place-items:center;width:18px;height:18px;border-radius:50%;background:rgba(255,255,255,.06);color:var(--soft)}.gm-i svg{width:11px;height:11px}
.gm-g{color:var(--muted);display:inline-flex;gap:5px;align-items:center}.gm-g em{font-style:normal;font-weight:800;color:#b9a8ff}
.gm-w{font:italic 800 14px/1 Kanit,sans-serif;text-transform:uppercase;letter-spacing:0;color:var(--ink)}
.gm-main{border-color:color-mix(in srgb,var(--acc) 45%,transparent)}.gm-main .gm-i{background:var(--acc);color:var(--acc-ink)}.gm-main .gm-w{color:var(--acc)}
.gm-tiebreak{background:rgba(109,91,208,.12);border-color:rgba(109,91,208,.45)}.gm-tiebreak .gm-i{background:#6d5bd0;color:#fff}
.hstrip{display:none!important}
.hgms{clear:both}
/* plaques: one frame, in step */
.pq{animation:pqgold 7s ease-in-out infinite!important;padding:3px;display:flex;flex-direction:column}
.pq-in{flex:1}
.pq-in{min-height:156px}
/* home: the table */
.lt{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.5fr);gap:28px;align-items:end}
.lt-hero{position:relative;align-self:stretch;min-height:420px;cursor:pointer;overflow:hidden;border-radius:var(--r1);background:radial-gradient(70% 60% at 50% 100%,color-mix(in srgb,var(--acc) 26%,transparent),transparent 72%)}
.lt-hero img{position:absolute;left:50%;bottom:0;height:100%;max-height:560px;transform:translateX(-50%);filter:drop-shadow(0 18px 36px rgba(0,0,0,.55));transition:transform .5s cubic-bezier(.2,.9,.2,1);-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 16%,#000 84%,transparent 100%),linear-gradient(#000 80%,transparent);-webkit-mask-composite:source-in;mask-image:linear-gradient(90deg,transparent 0,#000 16%,#000 84%,transparent 100%),linear-gradient(#000 80%,transparent);mask-composite:intersect}
.lt-hero:hover img{transform:translateX(-50%) scale(1.03)}
.lt-lab{position:absolute;left:14px;right:14px;bottom:14px;display:flex;flex-direction:column;align-items:flex-start;gap:4px}
.lt-lab span{background:var(--acc);color:var(--acc-ink);font:italic 900 15px/1 Kanit,sans-serif;text-transform:uppercase;padding:7px 11px 6px;border-radius:var(--r3)}
.lt-lab b{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;background:rgba(9,12,19,.88);backdrop-filter:blur(6px);padding:8px 14px 10px;border-radius:var(--r2);font:italic 900 clamp(36px,4.4vw,56px)/.95 Kanit,sans-serif;text-transform:uppercase;font-weight:900}
.lt-lab small{font:700 16px/1 var(--bc);letter-spacing:.18em;color:#cfd5df;font-style:normal}
.lt-t{display:flex;flex-direction:column;gap:4px}
.lt-t h2{margin-bottom:6px}.lt-t .kick{margin:0 0 12px}
.ltr{display:grid;grid-template-columns:48px minmax(0,1fr) 42px 42px 124px 52px 58px;align-items:center;min-height:48px;border-radius:var(--r2);background:var(--row);cursor:pointer;transition:background .2s;animation:ltin .45s var(--d,0ms) cubic-bezier(.2,.9,.2,1) both}
.ltr:hover{background:var(--row2)}.ltr:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
@keyframes ltin{from{opacity:0;transform:translateX(-24px)}}
.ltr>span{font:700 20px/1 var(--bc);text-align:center;color:#b9c0cc}
.ltr .p{margin:6px;align-self:stretch;display:grid;place-items:center;border-radius:var(--r3);background:rgba(255,255,255,.06);color:#fff;font-weight:800;font-size:22px}
.ltr.t1 .p{background:var(--acc);color:var(--acc-ink)}.ltr.t2 .p,.ltr.t3 .p{background:#2A303B;color:var(--ink)}
.ltr .n{text-align:left;padding-left:12px;font:italic 900 21px/1 Kanit,sans-serif;text-transform:uppercase;color:var(--ink);display:flex;align-items:center;gap:8px;white-space:nowrap;overflow:hidden}
.ltr .n em{font:800 12px/1 var(--bc);font-style:normal;letter-spacing:.04em;padding:3px 6px 2px;border-radius:4px}
.ltr .n em.up{background:color-mix(in srgb,var(--acc) 16%,transparent);color:var(--acc)}.ltr .n em.dn{background:#3A1F22;color:#F08C8C}.ltr .n em.nw{background:#1F2630;color:#CFD5DF}
.ltr .pt{color:#fff;font-weight:800;font-size:26px}
.ltr .f{display:flex;gap:4px;justify-content:center}
.ltr .f i{width:20px;height:20px;display:grid;place-items:center;border-radius:4px;font:800 12px/1 var(--bc);font-style:normal;background:#1A1E26;color:var(--muted)}
.ltr .f i.w{background:var(--acc);color:var(--acc-ink)}.ltr .f i.p2{background:#2A303B;color:var(--ink)}.ltr .f i.x{background:transparent;border:1px solid #262B35}
.ltr-h{min-height:0;background:none;cursor:default;animation:none}.ltr-h:hover{background:none}
.ltr-h>span{font:700 12px/1 var(--bc);letter-spacing:.18em;text-transform:uppercase;color:var(--muted);padding-bottom:4px}
.ltr-h>span:nth-child(2){text-align:left;padding-left:12px}
@media(max-width:900px){.lt{grid-template-columns:1fr}.lt-hero{min-height:320px}}
@media(max-width:640px){.ltr{grid-template-columns:40px minmax(0,1fr) 30px 112px 46px;min-height:44px}.ltr .hsm{display:none}.ltr .n{font-size:18px;padding-left:10px}.ltr>span{font-size:18px}.ltr .pt{font-size:22px}.ltr .p{font-size:19px;margin:5px}.ltr .f i{width:18px;height:18px}.ltr-h>span{font-size:10px;letter-spacing:.06em}.ltr-h>span:nth-child(2){padding-left:10px}}
/* compare: tale of the tape */
.tp-h{text-align:center;display:flex;flex-direction:column;gap:8px;align-items:center}
.tp-vs{display:flex;align-items:baseline;justify-content:center;gap:20px;flex-wrap:wrap;font:italic 900 clamp(36px,6vw,72px)/.95 Kanit,sans-serif;text-transform:uppercase}
.tp-vs em{color:var(--acc);font-size:.55em}
.tp{position:relative;overflow:hidden}.tp>*:not(.tp-g){position:relative;z-index:1}
.tp-g{position:absolute;top:30px;height:min(560px,70%);opacity:.14;pointer-events:none;-webkit-mask-image:linear-gradient(#000 60%,transparent);mask-image:linear-gradient(#000 60%,transparent)}
.tp-g.l{left:-5%}.tp-g.r{right:-5%;transform:scaleX(-1)}
.tp .sc>div:first-child{display:none}
.tp .sc>div{border-radius:var(--r2)!important;font:700 15px/1.2 var(--bc)!important;letter-spacing:.12em;text-transform:uppercase;padding:10px 14px!important}
/* entrances play once per page per visit; after that everything is instant */
.calm #app [style*="cardIn"],.calm #app .rise,.calm #app .tk,.calm #app .ltr,.calm #app .pg-t::before,.calm #app .hl3 span,.calm #app .hl3 b{animation:none!important}
.calm #app .draw{animation:none!important;stroke-dashoffset:0!important}
/* header: fixed, folds down to the BDC sticker once you scroll */
header{position:fixed;top:0;left:0;right:0}
body{padding-top:var(--hdh,96px)}
html{scroll-padding-top:110px}
.hd,.bdc-r,.bdc-bad{transition:all .65s cubic-bezier(.25,.8,.25,1)}
.bdc-bad{display:inline-grid!important;overflow:hidden}
.bdc-bad .b1,.bdc-bad .b2{grid-area:1/1;transition:transform .6s cubic-bezier(.25,.8,.25,1),opacity .45s}
.bdc-bad .b2{transform:translateY(110%);opacity:0}
.bdc-r{max-width:520px;max-height:70px;overflow:hidden;white-space:nowrap}
.mini .hd{padding-block:8px}
.mini .bdc-bad{transform:rotate(-5deg) scale(.82)}
.mini .bdc-bad .b1{transform:translateY(-110%);opacity:0}
.mini .bdc-bad .b2{transform:none;opacity:1}
.mini .bdc-r{max-width:0;max-height:0;opacity:0;margin-left:-12px}
.mini #och{display:none}
header{box-shadow:0 10px 30px rgba(0,0,0,0);transition:box-shadow .3s}
.mini header{box-shadow:0 10px 30px rgba(0,0,0,.35)}
/* phones */
.hl3,.rmore{display:none}
@media(max-width:760px){
  .bdc-bad{font-size:24px}.bdc-dc{font-size:20px}.bdc-sub{font-size:10px;letter-spacing:.14em;max-width:62vw}
  .hd{padding-block:9px 6px;row-gap:6px}
  .mini .hd{padding-block:6px;flex-wrap:nowrap}.mini .brand{flex:none}.mini .bdc{gap:0}.mini .tabbar{order:2;flex:1;width:auto;margin:0 0 0 4px}.mini .tabbar a{min-height:36px}.mini .tabbar a svg{width:16px;height:16px}
  .tabbar a{min-height:40px;padding:5px 0 6px;gap:2px}.tabbar a svg{width:18px;height:18px}
  main{padding-top:22px}
  .hero-fc{width:148px!important;position:relative;margin-bottom:20px!important}
  .hl3{display:flex;flex-direction:column;align-items:flex-start;gap:3px;position:absolute;left:-10px;bottom:-14px;z-index:30;pointer-events:none}
  .hl3 span{background:var(--acc);color:var(--acc-ink);font:italic 900 12px/1 Kanit,sans-serif;text-transform:uppercase;padding:5px 8px 4px;border-radius:5px;animation:hlin .45s .5s cubic-bezier(.2,.9,.2,1) both}
  .hl3 b{background:rgba(9,12,19,.94);color:#fff;font:800 15px/1 var(--bc);letter-spacing:.12em;padding:5px 8px 4px;border-radius:5px;animation:hlin .45s .6s cubic-bezier(.2,.9,.2,1) both}
  .hero-x>p.rc{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;margin-bottom:4px!important}
  .rmore{display:inline-flex;align-items:center;gap:6px;margin:0 0 12px!important;padding:6px 0;border:0;background:none;color:var(--acc);font:800 13px/1 var(--bc);letter-spacing:.16em;text-transform:uppercase;cursor:pointer}
  .rmore::after{content:"";width:7px;height:7px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg) translateY(-2px);transition:transform .2s}
  .rmore.open::after{transform:rotate(-135deg) translateY(-2px)}
  .lt{gap:14px}.lt-hero{min-height:290px}
  .lt-lab span{font-size:13px}.lt-lab b{font-size:36px}.lt-lab small{font-size:13px}
}
@keyframes hlin{from{opacity:0;transform:translateX(-14px)}}
@media(prefers-reduced-motion:reduce){body::after,.bk i,.tkr-run,.tkr-l i{animation:none!important}}
"""
rep("</style>\n</head>", CSS + "</style>\n</head>")

# preview bar: ticker position switch

JS = r"""
/* ---------- version B ---------- */
let BK = null, TKH = '';
(() => { const b = document.createElement('div'); b.className = 'bk'; b.setAttribute('aria-hidden', 'true');
  b.innerHTML = Array.from({ length: 18 }, (_, i) => `<i style="left:${(i * 61) % 100}%;top:${(i * 37) % 90}%;width:${30 + (i * 13) % 70}px;height:${30 + (i * 13) % 70}px;animation-delay:-${i * 1.7}s"></i>`).join('');
  document.body.prepend(b);
})();
function ticker() {
  if (!N) { const t = document.getElementById('tkr'); if (t) t.remove(); return; }
  const top = standings.slice(0, 5), wk = last.r.slice().sort((a, b) => a.f - b.f);
  const items = [`<span><b>Week ${last.n}</b>${esc(last.head)}</span>`,
    `<span><b>Table</b>${top.map((s, i) => `${i + 1}. ${esc(s.name)} ${s.pts}`).join('<span class="sep">/</span>')}</span>`,
    ...wk.filter(r => r.vd).map(r => `<span><b>${esc(r.p)}</b>${esc(r.vd.split(/(?<=[.!?])\s/)[0])}</span>`),
    last.tv ? `<span><b>Top score</b>${last.tv} · ${esc((last.by || []).joinAnd())}</span>` : '',
    standings[1] ? `<span><b>Gap at the top</b>${esc(standings[0].name)} leads ${esc(standings[1].name)} by ${standings[0].pts - standings[1].pts}</span>` : ''];
  const html = items.filter(Boolean).join('');
  let t = document.getElementById('tkr');
  if (!t) { t = document.createElement('div'); t.className = 'tkr'; t.id = 'tkr'; t.setAttribute('role', 'marquee'); t.setAttribute('aria-label', 'Latest');
    t.innerHTML = '<span class="tkr-l"><i></i>LATEST</span><div class="tkr-v"><div class="tkr-run"></div></div>'; document.body.appendChild(t); }
  if (TKH !== html) { TKH = html; const r = t.querySelector('.tkr-run'); r.innerHTML = html + html + html + html; r.style.setProperty('--dur', Math.max(100, Math.round(html.replace(/<[^>]+>/g, '').length / 4)) + 's'); }
}
function hdMeasure() { const h = document.querySelector('header'); if (!h || document.body.classList.contains('mini')) return; document.documentElement.style.setProperty('--hdh', h.offsetHeight + 'px'); }
addEventListener('resize', () => { const m = document.body.classList.contains('mini'); document.body.classList.remove('mini'); hdMeasure(); document.body.classList.toggle('mini', m); });
(() => { const t = document.getElementById('stitle'); if (t) { const b = t.querySelector('.bdc-bad'); if (b && !b.querySelector('.b1')) b.innerHTML = '<span class="b1">BAD</span><span class="b2" aria-hidden="true">BDC</span>'; }
  let on = false; const set = () => { const y = scrollY, want = on ? y > 40 : y > 90; if (want !== on) { on = want; document.body.classList.toggle('mini', on); } };
  addEventListener('scroll', set, { passive: true }); })();
function fold() { const p = document.querySelector('#app .hero-x>p'); if (!p || (p.nextElementSibling && p.nextElementSibling.classList.contains('rmore'))) return;
  p.classList.add('rc'); const b = document.createElement('button'); b.className = 'rmore'; b.type = 'button'; b.textContent = 'Full report'; b.setAttribute('aria-expanded', 'false');
  b.onclick = () => { const c = p.classList.toggle('rc'); b.classList.toggle('open', !c); b.textContent = c ? 'Full report' : 'Less'; b.setAttribute('aria-expanded', String(!c)); }; p.after(b); }
let PK = null;
function afterRender(key) {
  ticker(); if (key === 'home') fold(); document.body.classList.remove('mini'); hdMeasure(); requestAnimationFrame(hdMeasure);
  let seen = []; try { seen = JSON.parse(sessionStorage.getItem('bdc_seen_pages') || '[]'); } catch (e) {}
  const fresh = PK !== key && seen.indexOf(key) < 0; document.body.classList.toggle('calm', !fresh);
  if (fresh) { seen.push(key); try { sessionStorage.setItem('bdc_seen_pages', JSON.stringify(seen)); } catch (e) {} }
  PK = key;
}
document.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; const r = e.target.closest && e.target.closest('.ltr[data-open]'); if (r) { e.preventDefault(); openCard(r.dataset.open); } });
/* the podium trio, fanned out like a hand of cards */
function podFan() { const sm = innerWidth < 560, top = [standings[1], standings[0], standings[2]];
  return `<div class="lt-fan">${top.map((x, i) => x ? `<div class="fc ${['l', 'm', 'r'][i]}" style="--i:${i}">${cardHTML(cardOf(x.name), (i === 1 ? 196 : 176) * (sm ? .62 : 1), { compact: true, pop: true, delay: 250 + [1, 0, 2][i] * 140 })}</div>` : '').join('')}</div>`; }
function leadTable() {
  const prev = N > 1 ? tableAt(N - 1) : [], lead = standings[0], lp = lead.name;
  const rows = standings.map((s, i) => { const pi = prev.findIndex(x => x.name === s.name), d = pi < 0 ? null : pi - i;
    const mv = d === null ? (N > 1 ? '<em class="nw">NEW</em>' : '') : d > 0 ? `<em class="up">▲${d}</em>` : d < 0 ? `<em class="dn">▼${-d}</em>` : '';
    const form = L.nights.slice(-5).map(n => { const r = n.r.find(x => x.p === s.name); return `<i class="${!r ? 'x' : r.f === 1 ? 'w' : r.f <= 3 ? 'p2' : ''}">${!r ? '' : r.f === 1 ? 'W' : r.f}</i>`; }).join('');
    return `<div class="ltr ${i < 3 ? 't' + (i + 1) : ''}" data-open="${esc(s.name)}" role="button" tabindex="0" aria-label="${esc(s.name)}, ${ordn(s.rank)}, ${s.pts} points" style="--d:${120 + i * 45}ms"><span class="p">${s.rank}</span><span class="n">${esc(s.name)}${mv}</span><span class="hsm">${ST[s.name].played}</span><span>${s.wins}</span><span class="f">${form}</span><span class="hsm">${i ? '−' + (lead.pts - s.pts) : '—'}</span><span class="pt">${s.pts}</span></div>`; }).join('');
  return `<section class="lt">${podFan()}
<div class="lt-t"><h2 class="pg-t wk-t">The table</h2><div class="kick">After week <b>${N}</b> of ${L.total || N}</div><div class="ltr ltr-h" aria-hidden="true"><span>Pos</span><span>Player</span><span class="hsm">P</span><span>W</span><span>Form</span><span class="hsm">Gap</span><span>Pts</span></div>${rows}</div></section>`;
}
"""
rep("let CARD_IO = null;", JS + "\nlet CARD_IO = null;")
rep("  watchCards();\n  const sb = document.getElementById('ssub');", "  watchCards(); afterRender(key);\n  const sb = document.getElementById('ssub');")
# count-ups jump to the end on revisits
rep("const t0 = performance.now(); const step = now => { const t = Math.min(1, (now - t0) / 1000)",
    "const t0 = performance.now(); const step = now => { const t = document.body.classList.contains('calm') ? 1 : Math.min(1, (now - t0) / 1000)")

# home: table graphic replaces the old leaderboard band, kickers on each section
a = s.index('<section style="display:flex;flex-direction:column;gap:20px"><h2 class="pg-t wk-t">Leaderboard</h2>')
b = s.index('<section class="box" style="padding:24px"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;align-items:baseline"><h2 style="font-size:22px">The race</h2>')
s = s[:a] + s[b:]
rep("${sinceHTML()}<section>${weekBox(last, true)}</section>", "${sinceHTML()}${leadTable()}<section>${weekBox(last, true)}</section>")
rep('<h2 style="font-size:22px">The race</h2>', '<div><h2 class="pg-t wk-t">The race</h2><div class="kick" style="margin-top:6px">Points by week</div></div>')
rep('<h2 class="pg-t wk-t">Season records</h2>', '<div><h2 class="pg-t wk-t">Season records</h2><div class="kick" style="margin-top:10px">${esc(SEASON)} so far</div></div>')
rep('<div class="wk-hd" style="align-items:center"><h2 class="pg-t wk-t">${title || "Everyone\\u2019s week"}</h2></div>',
    '<div class="wk-hd" style="align-items:center"><h2 class="pg-t wk-t">${title || "Everyone\\u2019s week"}</h2><div class="kick">Week <b>${n.n}</b> · the verdicts</div></div>')
rep("<div class=\"m-only hero-k\">Week ${last.n}${last.date ? ' · ' + esc(last.date) : ''}</div>",
    "<div class=\"m-only hero-k\">Week ${last.n}${last.date ? ' · ' + esc(last.date) : ''}${L.full && last.game ? ' · ' + last.game : ''}</div>")
rep('<div class="m-only hero-fc">${cardHTML(Object.assign(cardOf(winner), { sub: `Week ${last.n} winner` }), 132, { delay: 150, pop: true })}</div>',
    '<div class="m-only hero-fc">${cardHTML(Object.assign(cardOf(winner), { sub: `Week ${last.n} winner` }), 148, { delay: 150, pop: true })}<div class="hl3" aria-hidden="true"><span>Week ${last.n} winner</span><b>+${(last.r.find(r => r.p === winner) || {}).tot || 0} pts</b></div></div>')

# game chips: smaller, icon-led
rep("const gameRow = g => `<div class=\"gm gm-${g.t.toLowerCase()}\"><span class=\"gm-t\">${g.t === 'Tiebreak' ? BOLT + 'Tiebreak' + (g.tb ? ' · ' + esc(g.tb) : '') : g.t === 'Main' ? 'Main game' : 'Side game'}</span><span class=\"gm-g\">${esc(g.g)}</span><span class=\"gm-w\">${esc(g.w)}</span></div>`;",
    "const GI = { Main: '<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"12\" cy=\"12\" r=\"4.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"12\" cy=\"12\" r=\"1.6\" fill=\"currentColor\"/></svg>', Side: '<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M4 20 14 10M14 10l2-6 4 4-6 2z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></svg>', Tiebreak: '<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M13 2 4 14h7l-1 8 9-12h-7z\" fill=\"currentColor\"/></svg>' };\n"
    "const gameRow = g => { const k = g.t === 'Tiebreak' ? 'Tiebreak' : g.t === 'Main' ? 'Main' : 'Side', lab = k === 'Tiebreak' ? `Tiebreak${g.tb ? ' for ' + g.tb : ''}` : k === 'Main' ? 'Main game' : 'Side game';\n"
    "  return `<div class=\"gm gm-${k.toLowerCase()}\" title=\"${esc(lab)}: ${esc(g.g)}, won by ${esc(g.w)}\" aria-label=\"${esc(lab)}: ${esc(g.g)}, won by ${esc(g.w)}\"><i class=\"gm-i\">${GI[k]}</i><span class=\"gm-g\">${k === 'Tiebreak' && g.tb ? `<em>${esc(g.tb)}</em>` : ''}${esc(g.g)}</span><b class=\"gm-w\">${esc(g.w)}</b></div>`; };")
rep('<div class="gms d-only">', '<div class="gms hgms">')

# compare: tale of the tape
rep('return `<div class="stack" style="gap:32px">\n<section class="box" style="padding:28px;display:flex;flex-direction:column;gap:28px;border-radius:18px">',
    'return `<div class="stack" style="gap:32px">\n<div class="tp-h"><div class="kick" style="margin:0">Tale of the tape</div><div class="tp-vs"><span>${esc(a)}</span><em>VS</em><span>${esc(b)}</span></div></div>\n<section class="box tp" style="padding:28px;display:flex;flex-direction:column;gap:28px">${CUT[a] ? `<img class="tp-g l" src="assets/${CUT[a]}-cut.webp" alt="">` : \'\'}${CUT[b] ? `<img class="tp-g r" src="assets/${CUT[b]}-cut.webp" alt="">` : \'\'}')

# remove side game specialists from home
a = s.index('${HAS_GAMES ? `<section style="display:flex;flex-direction:column;gap:20px"><h2>Side game specialists</h2>')
b = s.index("</section>` : ''}", a) + len("</section>` : ''}")
s = s[:a] + s[b:]
# retire the old TV mode: no link, no route
rep('<a class="chip tvb" href="#tv"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8"/></svg>TV mode</a>', '')
rep("const PAGES = { home, deck, nights, compare, archive, rules, tv };", "const PAGES = { home, deck, nights, compare, archive, rules };")

open(p, 'w', encoding='utf-8').write(s)

# ---------- dead code ----------
import re as _re
# old TV mode (replaced by tv.html)
a = s.index('let TVT = null;\nfunction tv() {'); b = s.index('function lastSeen(p) {')
s = s[:a] + s[b:]
rep("  document.body.classList.toggle('tvmode', key === 'tv'); if (key === 'tv') tvStart(); else clearInterval(TVT);\n", "")
# phone game strip (the icon chips are used on phones now)
rep("""${last.games && last.games.length ? `<div class="m-only hstrip">${last.games.map(g => { const ab = { 'Follow the leader': 'FTL' }[g.g] || g.g; return `<div class="hs hs-${g.t.toLowerCase()}"><span>${g.t === 'Tiebreak' ? BOLT + esc(g.tb || 'TB') : esc(ab)}</span><b>${esc(g.w)}</b></div>`; }).join('')}</div>` : ''}""", "")
# unused helper
s = _re.sub(r"\nconst onFire = \(\) => \{[^\n]*\n", "\n", s, count=1)
# CSS rules for things that no longer exist
DEAD = _re.compile(r'\.(tv(?:-[\w-]+)?|tvmode|tvb|specs?|spec-[gnw]|fan(?:-c)?|cr-(?:l|n|pick|k)|dk-cr|sl-cr|hstrip|hs(?:-[\w-]+)?)(?![\w-])')
st0 = s.index('<style>'); st1 = s.index('</style>')
css = s[st0:st1]
def prune(m):
    sels = [x for x in m.group(1).split(',') if not DEAD.search(x)]
    return (','.join(sels) + '{' + m.group(2) + '}') if sels else ''
before = len(css)
for _ in range(2):
    css = _re.sub(r'([^{}]+)\{([^{}]*)\}', prune, css)
    css = _re.sub(r'@media[^{}]*\{\s*\}', '', css)
css = css.replace('@keyframes tick{to{transform:translateX(-100%)}}', '')
s = s[:st0] + css + s[st1:]
print('css trimmed', before - len(css), 'chars')

# hero stickers: swap "Fridays to go" for the week's best checkout (or most 100+ visits)
rep("['Fridays to go', Math.max(0, (L.total || N) - N), (L.total || N) - N > 0 ? (L.finaleLabel || 'Last week 18 Dec') : 'Season over', 'paper', -2]",
    "(() => { const co = last.r.slice().sort((a, b) => (b.co || 0) - (a.co || 0))[0], tn = last.r.slice().sort((a, b) => (b.ton || 0) - (a.ton || 0))[0]; return co && co.co ? ['Best checkout', co.co, co.p, 'paper', -2] : tn && tn.ton ? ['Most 100+ visits', tn.ton, tn.p, 'paper', -2] : ['Players', last.r.length, 'Week ' + last.n, 'paper', -2]; })()")

# ---------- preview tools ----------
# Friday pack from any preview state: switch to mid-season data and open the pack after reload
rep("bar.onclick = e => { if (e.target.closest('[data-pack]')) { if (window.__fp) window.__fp(); return; }",
    "bar.onclick = e => { const sw = e.target.closest('[data-acc]'); if (sw) { bdcAcc(sw.dataset.acc, true); return; } if (e.target.closest('[data-pack]')) { if (m === 'fin') { try { localStorage.setItem('darts_demo', 'mid'); sessionStorage.setItem('bdc_open_pack', '1'); } catch (x) {} location.hash = 'home'; location.reload(); return; } if (window.__fp) window.__fp(); return; }")
rep("if (LIVE && packDue()) setTimeout(fridayPack, 900);", "if (LIVE && packDue()) setTimeout(fridayPack, 900);\ntry { if (!LIVE && sessionStorage.getItem('bdc_open_pack')) { sessionStorage.removeItem('bdc_open_pack'); setTimeout(fridayPack, 700); } } catch (e) {}")
# colour swatches to try season colours
rep('<button data-pack>Friday pack</button>`;', '<button data-pack>Friday pack</button><span class="sws">${[["#2FBF85", "Green"], ["#4C7DFF", "Blue"], ["#9B6BFF", "Purple"], ["#FF6B3D", "Orange"], ["#E8457A", "Pink"]].map(([c, n]) => `<button class="sw" data-acc="${c}" style="--c:${c}" title="${n}" aria-label="Try ${n}"></button>`).join("")}</span>`;')
rep("if (L.acc) { document.documentElement.style.setProperty('--acc', L.acc); document.documentElement.style.setProperty('--acc-ink', L.accInk || '#06140E'); }",
    "if (L.acc) { document.documentElement.style.setProperty('--acc', L.acc); document.documentElement.style.setProperty('--acc-ink', L.accInk || '#06140E'); }\ntry { const da = !LIVE && localStorage.getItem('bdc_demo_acc'); if (da) bdcAcc(da); } catch (e) {}")
rep("function demoData() {", """function bdcAcc(c, save) { const h = c.replace('#', ''), r = parseInt(h.slice(0, 2), 16) / 255, g = parseInt(h.slice(2, 4), 16) / 255, b = parseInt(h.slice(4, 6), 16) / 255, lin = v => v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4), lum = .2126 * lin(r) + .7152 * lin(g) + .0722 * lin(b);
  document.documentElement.style.setProperty('--acc', c); document.documentElement.style.setProperty('--acc-ink', lum > .3 ? '#06140E' : '#ffffff');
  document.querySelectorAll('.sw').forEach(x => x.classList.toggle('on', x.dataset.acc.toLowerCase() === c.toLowerCase()));
  if (save) try { localStorage.setItem('bdc_demo_acc', c); } catch (e) {} }
function demoData() {""")
rep("/* game chips */", """/* preview colour swatches */
.sws{display:inline-flex;gap:6px;align-items:center;margin-left:6px;padding-left:10px;border-left:1px solid var(--pan-b)}
.sw{width:20px;height:20px;padding:0!important;border-radius:50%!important;border:2px solid rgba(255,255,255,.2)!important;background:var(--c)!important;cursor:pointer}
.sw.on{border-color:#fff!important;box-shadow:0 0 0 2px var(--c)}
@media(max-width:760px){.sws{display:none}}
/* game chips */""")

# ---------- missing players: back to the greyed-out card (still opens their career) ----------
a = s.index('function posterHTML(p) {'); b = s.index('function careerPanel(p) {')
s = s[:a] + """function posterHTML(p) {
  return `<div class="ghc">${IMAGES[p] ? `<img src="${IMAGES[p].img}" alt="">` : `<span class="ghc-i">${esc(p[0])}</span>`}<span class="gh-stamp">Player missing</span><b class="ghc-n">${esc(p)}</b></div>`;
}
""" + s[b:]
rep('for (let k = 0; k < pad; k++) sleeves.push(\'<div class="sl sl-empty"><div class="sl-ph">Empty sleeve<br>for a new signing</div></div>\');', '')
rep("/* game chips */", """/* missing player: greyed-out card */
.ghc{position:absolute;inset:0;border-radius:inherit;overflow:hidden;background:#101318;border-radius:12px;box-shadow:0 20px 40px rgba(0,0,0,.45);font-size:16px}
.gh-card .ghc,.gh-card{border-radius:14px}
.ghc img{width:100%;height:100%;object-fit:cover;filter:grayscale(1) brightness(.42) contrast(1.05);transition:filter .3s}
.gh-ph:hover .ghc img,.gh-card:hover .ghc img{filter:grayscale(1) brightness(.55)}
.ghc::after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 45%,rgba(9,12,19,.85));pointer-events:none}
.ghc-i{position:absolute;inset:0;display:grid;place-items:center;font:italic 900 4em Kanit,sans-serif;color:#3a404c}
.ghc .gh-stamp{z-index:2;font-size:1em}
.ghc-n{position:absolute;left:.7em;bottom:.7em;z-index:2;font:italic 900 1.9em/1 Kanit,sans-serif;text-transform:uppercase;color:#9aa0ad}
.ghc-s{position:absolute;left:1em;bottom:.7em;z-index:2;font:700 .75em/1 var(--bc);letter-spacing:.14em;text-transform:uppercase;color:#6c7380}
.gh-card{position:relative}
/* game chips */""")

# ---------- Season 1 read live from its own sheet; champion announced automatically after the last week ----------
rep("async function boot() {", r"""/* Season 1 (GGPWDC) lives in its own sheet: read its Weekly scores grid live, rebuild the season, and crown the champion once the last week is in */
const S1 = { id: '1KCquKO9-8gVq9okGHgiHhPKBJf-4FdLUpSs3v9nTYPc', gid: 661126630, season: 'GGPWDC', year: 2026, total: 32, logo: 'assets/season-logo.webp', names: { Will: 'Willy', Ange: 'Anj' } };
function csvRows(text) { const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) { const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
    else if (ch === '"') q = true; else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; } else cell += ch; }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); } return rows; }
async function liveSeason1(d) {
  const base = `https://docs.google.com/spreadsheets/d/${S1.id}`, urls = [`${base}/gviz/tq?tqx=out:csv&gid=${S1.gid}&range=B6:BB20&headers=1`, `${base}/export?format=csv&gid=${S1.gid}`];
  let rows = null;
  for (const u of urls) { try { const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 6000); const r = await fetch(u, { cache: 'no-store', signal: ctl.signal }); clearTimeout(t); if (!r.ok) continue; const tx = await r.text(); if (/^\s*</.test(tx)) continue; rows = csvRows(tx); break; } catch (e) {} }
  if (!rows) { try { const c = JSON.parse(localStorage.getItem('bdc_s1') || 'null'); if (c && c.nights) { HISTORY[S1.season] = c.h; if (c.a) { d.archive = (d.archive || []).filter(a => a.season !== S1.season).concat(c.a); d.titles = d.titles || {}; (d.titles[c.a.champion] = d.titles[c.a.champion] || []).indexOf(S1.season) < 0 && d.titles[c.a.champion].push(S1.season); } } } catch (e) {} return; }
  const hi = rows.findIndex(r => r.some(c => c.trim() === 'Player')); if (hi < 0) return;
  const head = rows[hi], pc = head.findIndex(c => c.trim() === 'Player'), wk = []; head.forEach((c, i) => { const m = /^W(\d+)$/.exec(c.trim()); if (m) wk.push([i, +m[1]]); });
  const pl = []; for (let i = hi + 1; i < rows.length; i++) { const n = (rows[i][pc] || '').trim(); if (!n || /^\d+$/.test(n) || /^(week|cumulative|total)/i.test(n)) break; pl.push({ p: S1.names[n] || n, v: rows[i] }); }
  if (!pl.length || !wk.length) return;
  const nights = [];
  wk.forEach(([ci, w]) => { const r = pl.map(x => ({ p: x.p, tot: Number(String(x.v[ci] || '').replace(/,/g, '')) || 0 })).filter(x => x.tot > 0).sort((a, b) => b.tot - a.tot);
    if (!r.length) return; r.forEach((x, i) => x.f = i && x.tot === r[i - 1].tot ? r[i - 1].f : i + 1); nights.push({ n: w, r }); });
  if (!nights.length) return;
  const old = HISTORY[S1.season] || {}, T = {};
  nights.forEach(n => n.r.forEach(r => { const x = T[r.p] || (T[r.p] = { name: r.p, pts: 0, played: 0, wins: 0, best: 0 }); x.pts += r.tot; x.played++; if (r.f === 1) x.wins++; x.best = Math.max(x.best, r.tot); }));
  const table = Object.values(T).sort((a, b) => b.pts - a.pts || b.wins - a.wins || a.played - b.played); table.forEach(x => x.ppn = Math.round(x.pts / x.played * 100) / 100);
  const jn = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' & ' + a[a.length - 1];
  const weeks = nights.map(n => { const w = n.r.filter(r => r.f === 1).map(r => r.p); return { n: n.n, head: `${jn(w)} win${w.length > 1 ? '' : 's'} week ${n.n}`, w }; });
  let bw = null; nights.forEach(n => n.r.forEach(r => { if (!bw || r.tot > bw.tot) bw = { tot: r.tot, p: r.p, n: n.n }; }));
  const reg = table.filter(x => x.played >= 10), bp = reg.slice().sort((a, b) => b.ppn - a.ppn)[0], mw = Math.max(...table.map(x => x.wins));
  let sk = { c: 0 }; table.forEach(x => { let c = 0; nights.forEach(n => { const r = n.r.find(r => r.p === x.name); if (!r) return; c = r.f === 1 ? c + 1 : 0; if (c > sk.c) sk = { c, p: x.name, end: n.n }; }); });
  const records = [['Best single week', bw.tot, `${bw.p} · Week ${bw.n}`]].concat(bp ? [['Best points per week', bp.ppn, `${bp.name} · 10+ played`]] : [], [['Most weeks won', mw, jn(table.filter(x => x.wins === mw).map(x => x.name))]], sk.c ? [['Longest win streak', sk.c, `${sk.p} · weeks ${sk.end - sk.c + 1}–${sk.end}`]] : [], (old.records || []).filter(r => r[0] === '180 club' || r[0] === 'Total flairs'));
  const done = nights.some(n => n.n >= S1.total);
  const h = { season: S1.season, seasonNo: 1, year: S1.year, status: done ? '' : 'in progress', acc: old.acc || '#D9B64E', collection: {}, weeks, table, records, nights };
  HISTORY[S1.season] = h;
  let a = null;
  if (done && !(d.archive || []).some(x => x.season === S1.season && x.champion)) { const c = table[0], s2 = table[1], m = s2 ? c.pts - s2.pts : 0;
    a = { season: S1.season, year: S1.year, champion: c.name, pts: c.pts, logo: S1.logo, nick: (d.nicks || {})[c.name], stats: [['Total points', c.pts], ['Weeks won', c.wins], ['Weeks played', c.played], ['Best week', c.best + ' pts'], ['Points per week', c.ppn]],
      line: s2 ? (m ? `Won it by ${m} point${m === 1 ? '' : 's'} from ${s2.name}.` : `Level on points with ${s2.name}, ahead on weeks won.`) : '' };
    d.archive = (d.archive || []).filter(x => x.season !== S1.season).concat(a); d.titles = d.titles || {}; (d.titles[c.name] = d.titles[c.name] || []).indexOf(S1.season) < 0 && d.titles[c.name].push(S1.season); }
  try { localStorage.setItem('bdc_s1', JSON.stringify({ nights: nights.length, h, a })); } catch (e) {}
}
async function boot() {""")
rep("  if (!d || !d.nights) { waiting(d); return; }\n  app(d);", "  if (!d || !d.nights) { waiting(d); return; }\n  if (LIVE) { try { await liveSeason1(d); } catch (e) { console.warn('Season 1 sheet', e); } }\n  app(d);")

# ---------- Home between seasons: live Season 1 table while GGPWDC is still running ----------
rep("FIN ? finishedHome(FIN) : !N && key === 'home' ? preseason() : PAGES[key]()", "FIN ? finishedHome(FIN) : !N && key === 'home' ? (s1Live() || preseason()) : PAGES[key]()")
rep("function preseason() {", r"""function s1Live() {
  const h = (typeof HISTORY === 'object' && HISTORY) ? HISTORY.GGPWDC : null; if (!h || h.status !== 'in progress' || !(h.nights || []).length || !(h.table || []).length) return '';
  const ns = h.nights, last = ns[ns.length - 1], total = (typeof S1 === 'object' && S1.total) || 32, left = Math.max(0, total - last.n), t = h.table, lead = t[0];
  const prev = {}; ns.slice(0, -1).forEach(n => n.r.forEach(r => { const x = prev[r.p] || (prev[r.p] = { p: r.p, pts: 0, w: 0, pl: 0 }); x.pts += r.tot; x.pl++; if (r.f === 1) x.w++; }));
  const pr = Object.values(prev).sort((a, b) => b.pts - a.pts || b.w - a.w || a.pl - b.pl).map(x => x.p);
  const wk = (h.weeks || []).find(w => w.n === last.n), winners = wk ? wk.w : last.r.filter(r => r.f === 1).map(r => r.p), jn = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' & ' + a[a.length - 1];
  const gap = t[1] ? lead.pts - t[1].pts : 0;
  const rows = t.map((s, i) => { const pi = pr.indexOf(s.name), d = pi < 0 ? null : pi - i;
    const mv = d === null ? '<em class="nw">NEW</em>' : d > 0 ? `<em class="up">▲${d}</em>` : d < 0 ? `<em class="dn">▼${-d}</em>` : '';
    const form = ns.slice(-5).map(n => { const r = n.r.find(x => x.p === s.name); return `<i class="${!r ? 'x' : r.f === 1 ? 'w' : r.f <= 3 ? 'p2' : ''}">${!r ? '' : r.f === 1 ? 'W' : r.f}</i>`; }).join('');
    return `<div class="ltr ${i < 3 ? 't' + (i + 1) : ''}" style="--d:${120 + i * 45}ms;cursor:default"><span class="p">${i + 1}</span><span class="n">${esc(s.name)}${mv}</span><span class="hsm">${s.played}</span><span>${s.wins}</span><span class="f">${form}</span><span class="hsm">${i ? '−' + (lead.pts - s.pts) : '—'}</span><span class="pt">${s.pts}</span></div>`; }).join('');
  const headline = left ? `<span class="hl">${esc(lead.name)}</span> leads with ${left} week${left === 1 ? '' : 's'} to go` : `<span class="hl">${esc(lead.name)}</span> leads going into the final`;
  return `<div class="stack">
<section class="hero" style="display:flex;flex-direction:column;gap:20px">
<div class="hero-k m-only" style="display:block">GGPWDC · Season 1 · ${left ? left + ' week' + (left === 1 ? '' : 's') + ' to go · final Fri 18 Dec' : 'Final week'}</div>
<h1 class="hero-t">${headline}</h1>
<p style="margin:0;font-size:16px;line-height:1.65;color:var(--soft);max-width:640px">Week ${last.n}: ${winners.length ? esc(jn(winners)) + ' won it' : 'in the books'}. ${t[1] ? (gap ? `${esc(lead.name)} is ${gap} point${gap === 1 ? '' : 's'} clear of ${esc(t[1].name)}` : `${esc(lead.name)} and ${esc(t[1].name)} are level on points`) : ''}. The champion is crowned here automatically once the last week is in.</p>
<div style="display:flex;flex-wrap:wrap;gap:8px"><span class="chip">Week ${last.n} of ${total}</span><span class="chip">${t.length} players</span><span class="chip">Season 2 starts ${esc(L.start || 'soon')}</span></div>
</section>
<section class="lt">${podFan()}
<div class="lt-t"><h2 class="pg-t wk-t">GGPWDC table</h2><div class="kick">After week <b>${last.n}</b> of ${total}</div><div class="ltr ltr-h" aria-hidden="true"><span>Pos</span><span>Player</span><span class="hsm">P</span><span>W</span><span>Form</span><span class="hsm">Gap</span><span>Pts</span></div>${rows}</div></section>
${(h.records || []).length ? `<section style="display:flex;flex-direction:column;gap:20px"><div><h2 class="pg-t wk-t">Season records</h2><div class="kick" style="margin-top:10px">GGPWDC so far</div></div><div class="plaques">${h.records.map((r, i) => plaqueHTML(r, i)).join('')}</div></section>` : ''}
</div>`;
}
function preseason() {""")

# image keys: fall back to the built-in list when the sheet gives none
s = s.replace("L.imgKeys || {", "(L.imgKeys && Object.keys(L.imgKeys).length ? L.imgKeys : null) || {")

# ---------- one master sheet for every season ----------
rep("tabs: { setup: 191461754, players: 1399795872, nights: 914967033, games: 428013248, results: 1085297294, champions: 2114891820 }",
    "tabs: { seasons: 191461754, players: 1399795872, weeks: 914967033, games: 428013248, results: 1085297294, rules: 2114891820 }")
a = s.index('async function loadSheet(S) {'); b = s.index('function waiting(d) {')
s = s[:a] + open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'master_loader.js'), encoding='utf-8').read() + '\n' + s[b:]
# the old Season 1 helper is replaced by the loader
a = s.index('/* Season 1 (GGPWDC) lives in its own sheet'); b = s.index('async function boot() {')
s = s[:a] + s[b:]
rep("  if (LIVE) { try { await liveSeason1(d); } catch (e) { console.warn('Season 1 sheet', e); } }\n", "  if (d.history) Object.assign(HISTORY, d.history);\n")
# rules page: text from the Rules tab, points from the current season's row
rep("""<section><h2>How a week works</h2><p>We warm up with a side game (Follow the leader, Halve it or Killer), then play the main game: 301 or 501, double out. Your place for the week comes from how many games you win.</p></section>
<section><h2>Points</h2><div class="rl-t">${row('1st', '5', 'Plus the weekly trophy')}${row('2nd', '3', 'So close')}${row('3rd', '2', 'On the podium')}${row('Everyone else', '1', 'Turn up, throw one dart, get a point.')}</div>
<div class="rl-t" style="margin-top:10px">${row('Top score', '+1', 'Highest 3-dart visit of the week. Ties all get it.')}${row('Flair', '+1', 'Majority vote. Rare. Earn it.')}</div></section>
<section><h2>Ties</h2><p>You have to win at least one game to finish 1st. Ties for 1st, 2nd or 3rd are settled on the spot with a bull-off or a play-off. No draws, no excuses.</p></section>
<section><h2>The season</h2><p>17 Fridays, January to April, three seasons a year, and everyone starts on zero. Play any week you can and join any time. Whoever is top of the table after the last week wins. There’s no final, so nobody loses out for missing one week. The champion gets the trophy and the season logo on their card for good.</p></section>""",
"""${(() => { const R = (L.rules && L.rules.length) ? L.rules : [['How a week works', 'We warm up with a side game (Follow the leader, Halve it or Killer), then play the main game: 301 or 501, double out. Your place for the week comes from how many games you win.'], ['Ties', 'You have to win at least one game to finish 1st. Ties for 1st, 2nd or 3rd are settled on the spot with a bull-off or a play-off. No draws, no excuses.'], ['The season', 'Three seasons a year, and everyone starts on zero. Play any week you can and join any time. Whoever is top of the table after the last week wins. There’s no final, so nobody loses out for missing one week. The champion gets the trophy and the season logo on their card for good.']];
  const pt = (L.points || []).map((v, i) => v == null ? [5, 3, 2, 1, 1, 1][i] : v);
  const pts = `<section><h2>Points</h2><div class="rl-t">${row('1st', pt[0] ?? 5, 'Plus the weekly trophy')}${row('2nd', pt[1] ?? 3, 'So close')}${row('3rd', pt[2] ?? 2, 'On the podium')}${row('Everyone else', pt[3] ?? 1, 'Turn up, throw one dart, get a point.')}</div>
<div class="rl-t" style="margin-top:10px">${row('Top score', '+' + (pt[4] ?? 1), 'Highest 3-dart visit of the week. Ties all get it.')}${row('Flair', '+' + (pt[5] ?? 1), 'Majority vote. Rare. Earn it.')}</div></section>`;
  return R.map(([h, t], i) => `<section><h2>${esc(h)}</h2>${String(t).split(/\\n+/).map(x => `<p>${esc(x)}</p>`).join('')}</section>${i === 0 ? pts : ''}`).join(''); })()}""")

a = s.index('function s1Live() {'); b = s.index('\n}\n', a) + 3
s = s[:a] + s[b:]
rep("(s1Live() || preseason())", "preseason()")

# no fake fallbacks: weeks without stats show real numbers instead
rep("""${[['Top score', last.top ? last.top.v : L.full ? last.tv : TOPSCORE.v, last.top ? last.top.p : L.full ? (last.by || []).joinAnd() : TOPSCORE.p, 'gold', -4], ['Highest average', last.hiAvg ? last.hiAvg.v : L.full ? byAvg[byAvg.length - 1].avg : HIAVG.v, last.hiAvg ? last.hiAvg.p : L.full ? byAvg[byAvg.length - 1].p : HIAVG.p, 'holo', 3], (""",
"""${[...(() => { const tv = last.top ? [last.top.v, last.top.p] : L.full && last.tv ? [last.tv, (last.by || []).joinAnd()] : null, ba = byAvg[byAvg.length - 1], ha = last.hiAvg ? [last.hiAvg.v, last.hiAvg.p] : L.full && ba && ba.avg ? [ba.avg, ba.p] : null, w = last.r.find(r => r.f === 1) || last.r[0] || { tot: 0, p: '' }, ld = standings[0] || { pts: 0, name: '' };
  return [tv ? ['Top score', tv[0], tv[1], 'gold', -4] : ['Winner’s points', w.tot, w.p, 'gold', -4], ha ? ['Highest average', ha[0], ha[1], 'holo', 3] : ['Top of the table', ld.pts, ld.name, 'holo', 3]]; })(), (""")
rep("['Top score', `${(last.top || TOPSCORE).p} · ${(last.top || TOPSCORE).v}`]", "(last.top ? ['Top score', `${last.top.p} · ${last.top.v}`] : ['Top of the table', `${(standings[0] || {}).name || ''} · ${(standings[0] || {}).pts || 0}`])")
rep("const TOPSCORE = { p: 'Mike', v: 120 }, HIAVG = { p: 'Jai', v: 50 };\n", "")
rep("""<div class="wr-b">${r.vd ? `<p>${esc(r.vd)}</p>` : '<p style="color:var(--muted)">No write-up this week.</p>'}</div>""", """${r.vd ? `<div class="wr-b"><p>${esc(r.vd)}</p></div>` : ''}""")
rep("""<div class="kick">Week <b>${n.n}</b> · the verdicts</div>""", """<div class="kick">Week <b>${n.n}</b> · ${n.r.some(r => r.vd) ? 'the verdicts' : 'the points'}</div>""")

# rosette gradient ids must be unique per card (hidden mobile copy on Home was stealing them)
rep("const k = w / 230, t = c.rank <= 3 ? c.rank : 0,", "const k = w / 230, t = c.rank <= 3 ? c.rank : 0, gid = 'rg' + t + '_' + (cardHTML.n = (cardHTML.n || 0) + 1),")
assert s.count('rg${t}') == 4, s.count('rg${t}')
s = s.replace('id="rg${t}"', 'id="${gid}"').replace('url(#rg${t})', 'url(#${gid})')

rep('<b style="color:var(--muted);font-size:12px">Not played this season</b>', '<b style="color:var(--muted);font-size:12px;margin-left:8px">Not played this season</b>')

rep("${done ? 'Finished' : 'Live'}</span>", "${done ? 'Finished' : N ? 'Live' : 'Up next'}</span>")

# level on points (play-off champion): no "0 pts" margin or "−0" gap
rep("['Winning margin', second ? (margin === 1 ? '1 pt' : margin + ' pts') : '—']", "margin > 0 || !second ? ['Winning margin', second ? (margin === 1 ? '1 pt' : margin + ' pts') : '—'] : ['Decided by', 'Play-off']")
rep("<span class=\"fn-g\">${i ? '−' + (lead - x.pts) : ''}</span>", "<span class=\"fn-g\">${i ? (lead - x.pts ? '−' + (lead - x.pts) : 'Level') : ''}</span>")

rep("const why = F.line || (second ? `${champA.pts} points", "const why = F.line || (second && !margin ? `Level on ${champA.pts} points with ${second.name}, and took the title in the play-off. Nobody can say it wasn't earned.` : second ? `${champA.pts} points")

# end-of-season review: paragraphs + a verdict per player (Seasons tab: Season review, Player verdicts)
rep("function finishedHome(F) {", """function seasonReview(a, order) {
  const paras = String(a.review || '').split(/\\n\\s*\\n|\\n/).map(x => x.trim()).filter(Boolean), V = a.verdicts || {};
  const names = (order && order.length ? order.filter(n => V[n]) : []).concat(Object.keys(V).filter(n => !(order || []).includes(n)));
  if (!paras.length && !names.length) return '';
  const th = p => `<span class="wr-mini" style="width:34px;height:48px;flex:none">${IMAGES[p] ? `<img src="${IMAGES[p].img}" alt="">` : `<span>${esc(p[0])}</span>`}</span>`;
  return `<section class="fn-sec rv"><h2 class="pg-t wk-t">Season review</h2>${paras.length ? `<div class="rv-t">${paras.map(x => `<p>${esc(x)}</p>`).join('')}</div>` : ''}${names.length ? `<div class="rv-v">${names.map(n => `<div class="rv-c">${th(n)}<div><b>${esc(n)}</b><p>${esc(V[n])}</p></div></div>`).join('')}</div>` : ''}</section>`;
}
function finishedHome(F) {""")
rep("${plaques}${story}${next}</div>`;", "${seasonReview(F, tb.map(x => x.name))}${plaques}${story}${next}</div>`;")
rep("return { key: a.season, cur: false, champion: a.champion,", "return { review: a.review, verdicts: a.verdicts, key: a.season, cur: false, champion: a.champion,")
rep('<div class="ps-b">${histHTML(H[a.season], !a.pending)}</div>', '<div class="ps-b">${a.pending ? \'\' : seasonReview(a, ((H[a.season] || {}).table || []).map(x => x.name))}${histHTML(H[a.season], !a.pending)}</div>')
rep("</style>", ".rv-t{max-width:760px;display:flex;flex-direction:column;gap:12px}.rv-t p{margin:0;font-size:16px;line-height:1.7;color:var(--soft)}.rv-t p:first-child{font-size:18px;color:var(--ink,#fff)}.rv-v{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px;margin-top:18px}.rv-c{display:flex;gap:12px;align-items:flex-start;padding:14px 16px;border-radius:14px;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.07)}.rv-c b{font-family:'Barlow Condensed',sans-serif;font-size:19px;letter-spacing:.02em;text-transform:uppercase}.rv-c p{margin:4px 0 0;font-size:14px;line-height:1.55;color:var(--soft)}.ps-b .rv{margin-bottom:18px}</style>")

# live data on GitHub Pages too

# card photo submissions: small camera button under each Deck card -> upload panel -> sheet script -> private GitHub inbox
PHOTO_BTN = '<button class="ph-btn" data-photo="${esc(p)}" aria-label="Send a new card photo for ${esc(p)}" title="New card photo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l1.6-2.2h6.8L17 8h3v11H4z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="12" cy="13.2" r="3.4" fill="none" stroke="currentColor" stroke-width="1.7"/></svg></button>'
# (small Deck camera icons removed: the photo option lives in the opened card only)
# bigger, labelled option in the opened card's stats panels
BIG = '<button class="ph-big" data-photo="${esc(p)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l1.6-2.2h6.8L17 8h3v11H4z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="12" cy="13.2" r="3.4" fill="none" stroke="currentColor" stroke-width="1.7"/></svg><span>New photo<small>Goes on the card once it\'s approved</small></span></button>'
rep("</div></div></div>`;\n}\ndocument.addEventListener('click', e => { const b = e.target.closest('[data-cp]')", "</div></div>" + BIG + "</div>`;\n}\ndocument.addEventListener('click', e => { const b = e.target.closest('[data-cp]')")
rep("${h2hRows || '<div class=\"pp-row\"><span>No shared weeks yet</span></div>'}</div></div>`;", "${h2hRows || '<div class=\"pp-row\"><span>No shared weeks yet</span></div>'}</div>" + BIG + "</div>`;")
rep("</style>", """button.ph-btn.ph-btn{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;position:absolute;right:12px;bottom:10px;border-radius:6px;color:var(--muted,#8a919c);opacity:.7;transition:color .2s,opacity .2s}button.ph-btn.ph-btn svg{width:15px;height:15px}button.ph-btn.ph-btn:hover,button.ph-btn.ph-btn:focus-visible{color:var(--acc);opacity:1}.sl-tag .sl-pt{display:inline-flex;align-items:center;gap:2px;font-size:inherit;text-align:inherit;flex:none}.sl-tag .sl-pt b{flex:none}.sl:has(.ph-btn){position:relative}
button.ph-big{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:12px;width:100%;margin-top:18px;padding:13px 16px;border-radius:12px;border:1px dashed color-mix(in srgb,var(--acc) 55%,transparent);color:var(--ink,#fff);background:color-mix(in srgb,var(--acc) 7%,transparent);transition:background .2s}button.ph-big:hover{background:color-mix(in srgb,var(--acc) 15%,transparent)}button.ph-big svg{width:22px;height:22px;color:var(--acc);flex:none}button.ph-big span{display:flex;flex-direction:column;font-weight:700;font-size:14px}button.ph-big small{font-weight:500;font-size:12px;color:var(--muted);margin-top:2px}
.phm{position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(5,7,10,.72);backdrop-filter:blur(6px)}.phm[hidden]{display:none}.phm-b{width:min(420px,100%);max-height:calc(100vh - 36px);overflow:auto;background:#12161c;border:1px solid rgba(255,255,255,.1);border-radius:18px;padding:22px;box-shadow:0 30px 80px rgba(0,0,0,.6)}.phm-k{font-size:11px;letter-spacing:.14em;text-transform:uppercase;font-weight:700;color:var(--acc)}.phm-t{font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:30px;text-transform:uppercase;margin:4px 0 6px}.phm-p{margin:0 0 14px;color:var(--soft);font-size:14px;line-height:1.5}.phm-pv{position:relative;width:100%;margin:0 0 14px;height:240px;border-radius:12px;overflow:hidden;background:#1b2028;border:1px dashed rgba(255,255,255,.18);display:flex;align-items:center;justify-content:center;cursor:pointer}.phm-pv img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}.phm-pv span{font-size:13px;color:var(--muted);text-align:center;padding:0 12px}.phm-a{display:flex;gap:10px}.phm-a button{all:unset;box-sizing:border-box;flex:1;text-align:center;padding:12px;border-radius:10px;font-weight:700;cursor:pointer;background:rgba(255,255,255,.06)}.phm-a .go{background:var(--acc);color:var(--acc-ink,#0b0d10)}.phm-a .go[disabled]{opacity:.45;cursor:default}.phm-m{min-height:20px;margin:10px 0 0;font-size:13px;color:var(--soft);text-align:center}
</style>""")
rep("</body>", r"""<div class="phm" id="phm" hidden role="dialog" aria-modal="true" aria-labelledby="phm-t"><div class="phm-b">
<div class="phm-k">New card photo</div><div class="phm-t" id="phm-t"></div>
<p class="phm-p">Pick a clear photo of your face. We'll cut it out and fit it to your card, and it goes live once it's approved.</p>
<label class="phm-pv" id="phm-pv"><span id="phm-hint">Tap to choose a photo</span><input type="file" id="phm-f" accept="image/*" hidden></label>
<div class="phm-a"><button type="button" id="phm-x">Cancel</button><button type="button" class="go" id="phm-go" disabled>Send for approval</button></div>
<p class="phm-m" id="phm-m" aria-live="polite"></p></div></div>
<script>(function () {
  var URL_ = 'https://script.google.com/macros/s/AKfycbz36QfhA_bojNrHOFexzjzMfWJe6Qa0uSKmZwBIkhglmHln67sbZgjhROwS2JYkcNjV/exec';
  var m = document.getElementById('phm'), f = document.getElementById('phm-f'), pv = document.getElementById('phm-pv'), go = document.getElementById('phm-go'), msg = document.getElementById('phm-m'), who = '', data = '';
  function reset() { data = ''; f.value = ''; go.disabled = true; go.textContent = 'Send for approval'; msg.textContent = ''; pv.querySelectorAll('img').forEach(function (x) { x.remove(); }); document.getElementById('phm-hint').hidden = false; }
  function open(p) { who = p; reset(); document.getElementById('phm-t').textContent = p; m.hidden = false; }
  function close() { m.hidden = true; }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-photo]'); if (!b) return; e.preventDefault(); e.stopPropagation(); open(b.getAttribute('data-photo')); }, true);
  document.getElementById('phm-x').onclick = close;
  m.addEventListener('click', function (e) { if (e.target === m) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !m.hidden) close(); });
  f.onchange = function () {
    var file = f.files && f.files[0]; if (!file) return; msg.textContent = 'Preparing…';
    var img = new Image(), u = URL.createObjectURL(file);
    img.onload = function () {
      var s = Math.min(1, 1800 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      data = c.toDataURL('image/jpeg', .88); URL.revokeObjectURL(u);
      if (Math.min(img.naturalWidth, img.naturalHeight) < 500) { msg.textContent = 'That photo is quite small, so the card may look soft.'; } else msg.textContent = '';
      pv.querySelectorAll('img').forEach(function (x) { x.remove(); });
      var el = new Image(); el.src = data; el.alt = ''; pv.appendChild(el);
      document.getElementById('phm-hint').hidden = true; go.disabled = false;
    };
    img.onerror = function () { msg.textContent = 'Couldn’t read that file. Try a JPEG or PNG photo.'; };
    img.src = u;
  };
  go.onclick = function () {
    if (!data || go.disabled) return; go.disabled = true; go.textContent = 'Sending…'; msg.textContent = '';
    fetch(URL_, { method: 'POST', body: JSON.stringify({ player: who, image: data }) })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (j && j.ok) { go.textContent = 'Sent'; msg.textContent = 'Thanks! Your new photo goes on your card once it’s approved.'; setTimeout(close, 2600); } else { throw new Error(j && j.error || 'failed'); } })
      .catch(function (e) { go.disabled = false; go.textContent = 'Try again'; msg.textContent = 'Couldn’t send it' + (e && e.message && e.message !== 'failed' ? ' (' + e.message + ')' : '') + '. Please try again.'; });
  };
})();</script>
</body>""")

# ---- audit fixes (3 Dec) ----
# Results: hide Previous/Next when there's nowhere to go
rep('<button class="btn" id="prevw">Previous week</button><button class="btn" id="nextw">Next week</button>', '<button class="btn" id="prevw"${S.night > 0 ? \'\' : \' style="visibility:hidden"\'}>Previous week</button><button class="btn" id="nextw"${S.night < N - 1 ? \'\' : \' style="visibility:hidden"\'}>Next week</button>')
# Archive case label: the year is already shown underneath, so keep the label to one line
rep("<span>${esc(a.champion)} · ${esc(a.season)} · ${esc(String(a.year || ''))}</span>", "<span>${esc(a.champion)} · ${esc(a.season)}</span>")
rep("</style>", """.sl-tag>span[style*="font-weight:600"]{flex:none}@media(min-width:761px){.sl-tag:has(b[style]){padding-bottom:18px}}.sl-tag .sl-pt:has(b[style]){flex:1 1 auto;min-width:0;justify-content:flex-end}.sl-tag .sl-pt b[style]{white-space:normal;flex:0 1 auto;min-width:0;text-align:right}
.pq .pq-s{white-space:normal!important;max-width:55%;text-shadow:0 1px 6px rgba(0,0,0,.6)}
@media(max-width:760px){.sl-tag .sl-pt{flex-direction:column;align-items:center}.sl-tag .sl-pt b[style]{margin-left:0!important;text-align:center}button.ph-btn.ph-btn{position:static;margin:4px auto 0}.cmp{grid-template-columns:44px minmax(0,1fr) 88px minmax(0,1fr) 44px!important}.cmp .num{font-size:18px!important}.cmp>span:nth-child(3){letter-spacing:.08em!important;font-size:11px!important}}
</style>""")

# points-only seasons (Season 1) have no 180 or flair data: show points-based records instead of "0 · Nobody yet"
rep("['180 club', t180.length, t180.map(r => `${r.p} · Week ${r.n}`).join(', ') || 'Nobody yet'], ", "...(L.full ? [['180 club', t180.length, t180.map(r => `${r.p} · Week ${r.n}`).join(', ') || 'Nobody yet']] : [['Ever present', ST[ma].played, `${ma} · ${ST[ma].played} of ${N} weeks`]]), ")
rep("['Total flairs', fmax, fmax ? fwho.joinAnd() : 'Nobody yet'], ", "...(L.full ? [['Total flairs', fmax, fmax ? fwho.joinAnd() : 'Nobody yet']] : [(() => { const pc = {}; L.nights.forEach(n => n.r.forEach(r => { if (r.f <= 3) pc[r.p] = (pc[r.p] || 0) + 1; })); const mx = Math.max(0, ...Object.values(pc)); return ['Most podiums', mx, Object.keys(pc).filter(q => pc[q] === mx).joinAnd()]; })()]), ")

# card back: tidier sticker pile (each sticker peeks out, gentler tilt, clear of the form line)
rep('<span class="pile" role="button" aria-label="Open sticker collection" style="width:${3.2 + c.collection.length * 1.15}em">${c.collection.map((x, i) => `<span class="pile-i" style="left:${i * 1.05}em;z-index:${i};top:${((hsh(x.label + c.name) % 5) - 2) * .12}em;rotate:${(hsh(c.name + x.label + i) % 29) - 14}deg">',
    '<span class="pile" role="button" aria-label="Open sticker collection" style="width:${4.8 + (c.collection.length - 1) * Math.min(1.5, 6.2 / c.collection.length)}em">${c.collection.map((x, i) => `<span class="pile-i" style="left:${i * Math.min(1.5, 6.2 / c.collection.length)}em;z-index:${i};top:${((hsh(x.label + c.name) % 3) - 1) * .1}em;rotate:${(hsh(c.name + x.label + i) % 13) - 6}deg">')
rep("</style>", ".pc-col{margin-top:.55em}\n</style>")

# Deck tag: position and points only
rep('<span>#${i + 1} · ${ST[p].played} played · ${ST[p].wins} won</span>', '<span>#${i + 1}</span>')
# No card wear: every card below the podium gets the same clean finish
rep("const q = c.shiny || opt.nowear || c.rank <= 3 ? -1 : c.rank === 4 ? 0 : c.rank <= 6 ? 1 : c.rank <= 8 ? 2 : 3;", "const q = c.shiny || opt.nowear || c.rank <= 3 ? -1 : 0;")
rep("const condOf = r => r <= 3 ? '' : r === 4 ? 'Clean' : r <= 6 ? 'Worn' : r <= 8 ? 'Battered' : 'Wrecked';", "const condOf = r => '';")
# The race: everyone by default, Top 4 button, tap names to show or hide
import re as _re
_m = _re.search(r"function drawRace\(\) \{.*?\n\}\n(?=function countUp)", s, _re.S); assert _m
s = s[:_m.start()] + r"""function drawRace() {
  const box = document.getElementById('race'); if (!box) return;
  const RC = ['var(--acc)', '#E9ECF1', '#5B8DEF', '#E0607E', '#9B7BEA', '#3FC1C9', '#F08A4B', '#A3D86B', '#D98CC8', '#8FA3BF', '#C08A5A', '#6FD3A8', '#B0B6C2', '#7E8593'];
  const all = standings.map(x => x.name), col = p => RC[all.indexOf(p) % RC.length];
  if (!S.race) S.race = 'all';
  const shown = S.race === 'all' ? all : S.race === 'top4' ? all.slice(0, 4) : all.filter(p => S.race.includes(p));
  const cum = {}; all.forEach(p => cum[p] = []); for (let k = 1; k <= N; k++) { const t = tableAt(k); all.forEach(p => { const r = t.find(x => x.name === p); cum[p].push(r ? r.pts : 0); }); }
  const VW = box.clientWidth > 760 ? Math.round(290 * Math.min(4, box.clientWidth / 300)) : 620, maxY = Math.max(5, Math.ceil(Math.max(0, ...shown.map(p => cum[p][N - 1] || 0)) / 10) * 10), step = (VW - 80) / Math.max(1, N - 1), X = i => 60 + i * step, Y = v => 260 - v / maxY * 200;
  const lines = shown.slice().reverse().map(p => `<polyline class="draw" points="${cum[p].map((v, j) => `${X(j)},${Y(v)}`).join(' ')}" fill="none" stroke="${col(p)}" stroke-opacity="${!S.focus || S.focus === p ? 1 : .15}" stroke-width="${all.indexOf(p) ? 2.3 : 3.4}" stroke-linejoin="round"/>`).join('');
  const labels = L.nights.map((n, i) => (i === 0 || (i + 1) % 4 === 0) ? `<text x="${X(i)}" y="282" fill="#7E8593" font-size="11" text-anchor="middle">W${n.n}</text>` : '').join('');
  const cols = L.nights.map((n, i) => `<rect data-hw="${i}" x="${X(i) - step / 2}" y="30" width="${step}" height="240" fill="transparent"/>`).join('');
  box.innerHTML = `<div class="rc-bar"><button data-race="all" class="${S.race === 'all' ? 'on' : ''}">Everyone</button><button data-race="top4" class="${S.race === 'top4' ? 'on' : ''}">Top 4</button></div><svg viewBox="0 0 ${VW} 290" role="img" aria-label="Points by week" style="width:100%;height:auto;margin-top:8px"><line x1="40" y1="260" x2="${VW - 20}" y2="260" stroke="#262B35"/><line x1="40" y1="160" x2="${VW - 20}" y2="160" stroke="#1A1E26"/><line x1="40" y1="60" x2="${VW - 20}" y2="60" stroke="#1A1E26"/><text x="8" y="264" fill="#7E8593" font-size="11">0</text><text x="8" y="164" fill="#7E8593" font-size="11">${maxY / 2}</text><text x="8" y="64" fill="#7E8593" font-size="11">${maxY}</text>${labels}${lines}<line id="hl" x1="0" y1="40" x2="0" y2="260" stroke="#4A505C" stroke-dasharray="3 3" style="display:none"/>${cols}</svg>`;
  const lg = document.getElementById('legend'); lg.className = 'legend rc-lg';
  lg.innerHTML = all.map(p => `<button data-rp="${esc(p)}" class="${shown.includes(p) ? 'on' : 'off'}" aria-pressed="${shown.includes(p)}"><span style="width:10px;height:10px;border-radius:50%;background:${col(p)}"></span>${esc(p)}</button>`).join('');
  const ro = document.getElementById('readout'), hl = document.getElementById('hl');
  const setHw = i => { if (i === null) { ro.textContent = TOUCH ? 'Tap the chart to see the points each week. Tap a name to show or hide it.' : 'Hover the chart to see the points each week. Click a name to show or hide it.'; hl.style.display = 'none'; return; } ro.textContent = `Week ${L.nights[i].n}  ·  ` + shown.map(p => [p, cum[p][i]]).sort((a, b) => b[1] - a[1]).map(([p, v]) => `${p} ${v}`).join('  ·  '); hl.setAttribute('x1', X(i)); hl.setAttribute('x2', X(i)); hl.style.display = ''; };
  setHw(null);
  box.querySelector('svg[role=img]').addEventListener('mouseover', e => { const r = e.target.closest('rect[data-hw]'); if (r) setHw(+r.dataset.hw); });
  box.querySelector('svg[role=img]').addEventListener('mouseleave', () => setHw(null));
}
""" + s[_m.end():]
rep("const f = e.target.closest('[data-focus]');", """const rb = e.target.closest('[data-race]'); if (rb) { S.race = rb.dataset.race; S.focus = null; drawRace(); return; }
  const rp = e.target.closest('[data-rp]'); if (rp) { const all = standings.map(x => x.name), cur = S.race === 'all' ? all.slice() : S.race === 'top4' ? all.slice(0, 4) : S.race.slice(), p = rp.dataset.rp, i = cur.indexOf(p); if (i > -1) { if (cur.length > 1) cur.splice(i, 1); } else cur.push(p); S.race = cur.length === all.length ? 'all' : cur; drawRace(); return; }
  const f = e.target.closest('[data-focus]');""")
rep("</style>", """.rc-bar{display:flex;gap:6px;margin-top:10px}.rc-bar button{all:unset;cursor:pointer;font-family:var(--bc);font-weight:700;font-size:12px;letter-spacing:.12em;text-transform:uppercase;padding:6px 12px;border-radius:999px;border:1px solid #3A404C;color:#CFD5DF}.rc-bar button.on{background:var(--acc);border-color:var(--acc);color:#0B0D10}
.legend.rc-lg{flex-wrap:wrap;gap:2px}.legend.rc-lg button.off{opacity:.38}.legend.rc-lg button.off span{background:transparent!important;box-shadow:inset 0 0 0 1.5px #7E8593}
</style>""")

# Change nickname: instant, saved straight to the Players tab by the sheet script
NICK = '<button class="ph-big nk-big" data-nick="${esc(p)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z M13.5 6.5l4 4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg><span>Nickname<small>Goes on the card straight away</small></span></button>'
assert s.count(BIG) == 2; s = s.replace(BIG, BIG + NICK)
rep("function app(L) {\n", "function app(L) {\nwindow.BDC = { L, st: () => ST, rerender: () => render(), openCard: p => openCard(p) };\n")
rep("</style>", """button.ph-big.nk-big{margin-top:10px}.phm-in{all:unset;box-sizing:border-box;display:block;width:100%;margin:0 0 6px;padding:13px 14px;border-radius:10px;background:#1b2028;border:1px solid rgba(255,255,255,.14);color:#fff;font-size:16px;font-weight:600}.phm-in:focus{border-color:var(--acc)}.phm-c{font-size:12px;color:var(--muted);text-align:right;margin:0 0 14px}
</style>""")
rep("</body>", r"""<div class="phm" id="nkm" hidden role="dialog" aria-modal="true" aria-labelledby="nkm-t"><div class="phm-b">
<div class="phm-k">Change nickname</div><div class="phm-t" id="nkm-t"></div>
<p class="phm-p">This goes on your card straight away. Keep it friendly, and only change your own.</p>
<input class="phm-in" id="nkm-i" maxlength="32" autocomplete="off" placeholder="The …"><div class="phm-c" id="nkm-c"></div>
<div class="phm-a"><button type="button" id="nkm-x">Cancel</button><button type="button" class="go" id="nkm-go" disabled>Save</button></div>
<div class="phm-m" id="nkm-m" role="status"></div></div></div>
<script>(function () {
  var URL_ = 'https://script.google.com/macros/s/AKfycbz36QfhA_bojNrHOFexzjzMfWJe6Qa0uSKmZwBIkhglmHln67sbZgjhROwS2JYkcNjV/exec', m = document.getElementById('nkm'), inp = document.getElementById('nkm-i'), go = document.getElementById('nkm-go'), msg = document.getElementById('nkm-m'), cnt = document.getElementById('nkm-c'), who = '', was = '';
  function clean(v) { return String(v || '').replace(/[<>\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 32); }
  function sync() { var v = clean(inp.value); cnt.textContent = inp.value.length + ' / 32'; go.disabled = !v || v === was; }
  function close() { m.hidden = true; document.body.style.overflow = ''; }
  function open(p) { who = p; was = ((window.BDC && BDC.L.nicks) || {})[p] || ''; document.getElementById('nkm-t').textContent = p; inp.value = was; msg.textContent = ''; go.textContent = 'Save'; m.hidden = false; sync(); setTimeout(function () { inp.focus(); inp.select(); }, 50); }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-nick]'); if (!b) return; e.preventDefault(); e.stopPropagation(); open(b.getAttribute('data-nick')); }, true);
  document.getElementById('nkm-x').onclick = close;
  m.addEventListener('click', function (e) { if (e.target === m) close(); });
  document.addEventListener('keydown', function (e) { if (!m.hidden && e.key === 'Escape') close(); if (!m.hidden && e.key === 'Enter' && !go.disabled) go.onclick(); });
  inp.addEventListener('input', sync);
  go.onclick = function () {
    var v = clean(inp.value); if (!v || go.disabled) return; go.disabled = true; go.textContent = 'Saving…'; msg.textContent = '';
    fetch(URL_, { method: 'POST', body: JSON.stringify({ player: who, nickname: v }) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || !j.ok) throw new Error(j && j.error || 'failed');
        try { BDC.L.nicks = BDC.L.nicks || {}; BDC.L.nicks[who] = j.nickname || v; var st = BDC.st(); if (st[who]) st[who].nick = (j.nickname || v).toUpperCase(); } catch (_) {}
        go.textContent = 'Saved'; msg.textContent = 'Done! ' + who + ' is now ' + (j.nickname || v) + '.';
        setTimeout(function () { close(); try { var nv = j.nickname || v; document.querySelectorAll('.pull, #mb').forEach(function (root) { var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) { if (was && n.nodeValue.indexOf(was) > -1) n.nodeValue = n.nodeValue.split(was).join(nv); if (was && n.nodeValue.indexOf(was.toUpperCase()) > -1) n.nodeValue = n.nodeValue.split(was.toUpperCase()).join(nv.toUpperCase()); } }); was = nv; if (!document.querySelector('.pull, #mb')) BDC.rerender(); } catch (_) {} }, 1200);
      })
      .catch(function (e) { go.disabled = false; go.textContent = 'Try again'; msg.textContent = 'Couldn’t save it' + (e && e.message && e.message !== 'failed' ? ' (' + e.message + ')' : '') + '. Please try again.'; });
  };
})();</script>
</body>""")

# ---- card customisation (backgrounds, finishes, glows) ----
_D = os.path.dirname(os.path.abspath(__file__))
SEASONRECS9 = open(os.path.join(_D, 'records9.js'), encoding='utf-8').read()
rep("function cardHTML(", open(os.path.join(_D, 'customise_card.js'), encoding='utf-8').read() + "\nfunction cardHTML(")
rep("</style>", open(os.path.join(_D, 'customise_card.css'), encoding='utf-8').read() + "\n</style>")
rep("const q = c.shiny || opt.nowear || c.rank <= 3 ? -1 : 0;", "const q = c.shiny || opt.nowear || c.rank <= 3 ? -1 : 0, LK = c.czCap ? { bg: c.czCap.style || '', fin: '', gl: '' } : czLook(c.name, opt);")
# position = border only; the rainbow holo behind the photo is now an unlock
rep("${t ? `<div class=\"pc-foil ${esc(c.maskCls)}${t ? (c.dk ? ' hbg dk' : ' hbg') : ''}\">", "${czBg(LK, c)}${LK.bg === 'bg:holo' ? `<div class=\"pc-foil ${esc(c.maskCls)}${c.dk ? ' hbg dk' : ' hbg'}\">")
rep("animation-delay:${lag}s\"></div>` : ''}</div>` : '';", "animation-delay:${lag}s\"></div>` : ''}${czGlow(LK, c)}</div>` : '';")
rep('${gloss}${sparkles}', '${gloss}${sparkles}${czStars(c, opt)}')
rep("window.BDC = { L, st: () => ST,", "window.BDC = { L, st: () => ST, card: (p, w, o) => cardHTML(cardOf(p), w, o), czItems: s => czItems(s), czUnlocked: p => czUnlocked(p), czLook: (p, o) => czLook(p, o),")
rep('<link href="https://fonts.googleapis.com/css2?family=', '<link href="https://fonts.googleapis.com/css2?family=Mrs+Saint+Delafield&family=Caveat:wght@600&family=')
CZB = '<button class="ph-big cz-big" data-cz="${esc(p)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.4 5.6L20 9.3l-4.3 3.9 1.3 5.8L12 16l-5 3 1.3-5.8L4 9.3l5.6-.7z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg><span>Card style<small>Backgrounds you\'ve unlocked</small></span></button>'
assert s.count(NICK) == 2; s = s.replace(NICK, NICK + CZB)
assert s.count(BIG + NICK + CZB) == 2; s = s.replace(BIG + NICK + CZB, '<div class="ph-row">' + BIG + NICK + CZB + '</div>')
rep("</body>", r"""<div class="phm czm" id="czm" hidden role="dialog" aria-modal="true" aria-labelledby="czm-t"><div class="phm-b">
<div class="phm-k">Card style</div><div class="phm-t" id="czm-t"></div>
<div class="czm-top"><div class="czm-card" id="czm-card"></div><div class="czm-side" id="czm-rows"></div></div>
<div class="czm-how" id="czm-how"></div>
<div class="phm-a"><button type="button" id="czm-x">Cancel</button><button type="button" class="go" id="czm-go" disabled>Save</button></div>
<div class="phm-m" id="czm-m" role="status"></div></div></div>
<script>(function () {
  var URL_ = 'https://script.google.com/macros/s/AKfycbz36QfhA_bojNrHOFexzjzMfWJe6Qa0uSKmZwBIkhglmHln67sbZgjhROwS2JYkcNjV/exec';
  var m = document.getElementById('czm'), go = document.getElementById('czm-go'), msg = document.getElementById('czm-m'), how = document.getElementById('czm-how'), who = '', sel = {}, was = '';
  var SW = { forge: 'linear-gradient(135deg,#2a2e34,#9aa1ab 40%,#3a3f47 55%,#6b717a 75%,#c2410c)', molten: 'radial-gradient(circle at 50% 65%,#fff2a8,#ff7a18 25%,#5a1606 55%,#1a1210)', holo: 'conic-gradient(#ff7ad1,#ffe27a,#7dffc9,#76cfff,#c792ff,#ff7ad1)', board: 'radial-gradient(circle,#fff36b,#ffb21a 55%,#ff4b1f)', flames: 'linear-gradient(0deg,#ffe066,#ff7a1a 45%,#b3160b)', chalk: 'linear-gradient(135deg,#20242b,#e9eef5 35%,#7c8593 50%,#fff 65%,#3a414c)', rocky: 'radial-gradient(circle at 35% 30%,#bdb8ae,#5b5954)', diamond: 'linear-gradient(135deg,#ffffff,#9fc9e6 50%,#e8f6ff)', glitter: 'radial-gradient(circle at 30% 30%,#fff 0 8%,transparent 9%),linear-gradient(135deg,#e98bd0,#8f7bf0,#5fd0e8)', wood: 'radial-gradient(circle,#1f5f6b 0 22%,transparent 24%) 0 0/8px 8px,repeating-conic-gradient(#7a1a2c 0 25%,#5a0f1e 0 50%) 0 0/8px 8px', ton: 'linear-gradient(110deg,#9aa1ab,#fff 50%,#9aa1ab)', ice: 'linear-gradient(135deg,#ffd6f2,#bff0ff,#e2ffd0)', prism: 'conic-gradient(#ff4d6d,#ffb84d,#f6ff4d,#4dff88,#4de1ff,#6d6dff,#e14dff,#ff4d6d)', sig: '#f8fbff', streak: '#3BE37A', tb: '#8FDFFF', neon: 'conic-gradient(#ff3d7f,#ffd23d,#3dff8b,#3dd2ff,#b13dff,#ff3d7f)', void: 'radial-gradient(circle,#08020f 45%,#6b2cff)', white: '#fff', gold: 'radial-gradient(circle at 35% 30%,#fff3c4,#F5C542 45%,#a87412)', arena: 'radial-gradient(circle at 50% 0,#fff 0 10%,#4a5ba8 40%,#0b1330)', disco: 'radial-gradient(circle at 40% 35%,#fff,#b9a6ff 30%,#3a1460 70%)', phoenix: 'radial-gradient(circle at 50% 70%,#fff,#6fd8ff 35%,#123a6b 75%)', frozen: 'linear-gradient(180deg,#eaf8ff,#5aa9d6)', hypno: 'repeating-radial-gradient(circle,#c8102e 0 2px,#141414 2px 4px,#0a8a3c 4px 6px,#eadcb8 6px 8px)', storm: 'linear-gradient(160deg,#1c2030 40%,#cfe0ff 50%,#1c2030 60%)', neon: 'radial-gradient(circle,#ff3dbe 0 30%,#1a0f0d 60%)', wanted: 'radial-gradient(circle,#e9d3a4 50%,#9c7440)' };
  var SLOTS = [['bg', 'Card style']];
  function key(id) { return (id || '').split(':')[1] || ''; }
  function esc(v) { return String(v).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function draw() {
    var un = BDC.czUnlocked(who);
    document.getElementById('czm-card').innerHTML = BDC.card(who, 190, { cz: sel, nowear: 1 });
    document.getElementById('czm-rows').innerHTML = SLOTS.map(function (s) {
      var items = BDC.czItems(s[0]);
      return '<div class="czm-row"><div class="czm-chips"><button data-czs="' + s[0] + '" data-czi="" class="' + (!sel[s[0]] ? 'on' : '') + '"><i></i>Plain</button>' + items.map(function (x) {
        var k = key(x.id).replace(/\d+$/, ''), lock = un.indexOf(x.id) < 0, bg = x.col || SW[k] || '#2a2f38';
        return '<button data-czs="' + s[0] + '" data-czi="' + x.id + '" data-how="' + esc(x.how) + '" data-lbl="' + esc(x.label) + '" class="' + (sel[s[0]] === x.id ? 'on' : '') + (lock ? ' lock' : '') + '"><i style="background:' + bg + '"></i>' + esc(x.label) + '</button>';
      }).join('') + '</div></div>';
    }).join('');
    go.disabled = JSON.stringify(sel) === was;
  }
  function close() { m.hidden = true; document.body.style.overflow = ''; }
  function open(p) {
    if (!window.BDC || !BDC.st()[p]) return;
    who = p; var lk = BDC.czLook(p); sel = { bg: lk.bg }; was = JSON.stringify(sel);
    document.getElementById('czm-t').textContent = p; msg.textContent = ''; go.textContent = 'Save';
    var n = BDC.czUnlocked(p).filter(function (i) { return i.indexOf('bg:') === 0; }).length; how.innerHTML = n ? 'You’ve unlocked <b>' + n + '</b> of ' + BDC.czItems('bg').length + '. Tap one to try it on. Locked ones show how to get them.' : 'None unlocked yet. Tap any of them to see how to get it.' + (BDC.czUnlocked(p).indexOf('fin:sig') > -1 ? '' : '');
    m.hidden = false; draw();
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-cz]'); if (!b) return; e.preventDefault(); e.stopPropagation(); open(b.getAttribute('data-cz')); }, true);
  m.addEventListener('click', function (e) {
    if (e.target === m) return close();
    var c = e.target.closest('[data-czs]'); if (!c) return;
    var id = c.getAttribute('data-czi'), slot = c.getAttribute('data-czs');
    if (c.classList.contains('lock')) { how.innerHTML = '<b>' + c.getAttribute('data-lbl') + '</b> is locked. To unlock it: ' + esc(c.getAttribute('data-how')).replace(/^./, function (x) { return x.toLowerCase(); }) + '.'; return; }
    sel[slot] = id; how.innerHTML = id ? '<b>' + c.getAttribute('data-lbl') + '</b>. Unlocked: ' + esc(c.getAttribute('data-how')).replace(/^./, function (x) { return x.toLowerCase(); }) + '.' : 'Plain background, as it comes.';
    draw();
  });
  document.getElementById('czm-x').onclick = close;
  document.addEventListener('keydown', function (e) { if (!m.hidden && e.key === 'Escape') close(); });
  go.onclick = function () {
    if (go.disabled) return; go.disabled = true; go.textContent = 'Saving…'; msg.textContent = '';
    var done = function () {
      try { var cz = BDC.L.cz = BDC.L.cz || {}; cz.looks = cz.looks || {}; cz.looks[who] = { bg: sel.bg || '' }; (globalThis.__CZ_SAVED = globalThis.__CZ_SAVED || {})[who] = 1; } catch (_) {}
      go.textContent = 'Saved'; msg.textContent = 'Saved. That’s your card now.';
      setTimeout(function () { close(); try { var pc = document.querySelector('.pull .pcard'); if (pc) { var w = parseInt(pc.style.width, 10) || 300, t = document.createElement('div'); t.innerHTML = BDC.card(who, w); pc.replaceWith(t.firstElementChild); } if (!document.querySelector('.pull, #mb')) BDC.rerender(); } catch (_) {} }, 900);
    };
    if (globalThis.__CZ_DEMO) return done();
    fetch(URL_, { method: 'POST', body: JSON.stringify({ player: who, look: { bg: sel.bg || '' } }) })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j || !j.ok) throw new Error(j && j.error || 'failed'); done(); })
      .catch(function (e) { go.disabled = false; go.textContent = 'Try again'; msg.textContent = 'Couldn’t save it' + (e && e.message && e.message !== 'failed' ? ' (' + e.message + ')' : '') + '. Please try again.'; });
  };
})();</script>
</body>""")

# new trophy: Ton-up finish (check out over 100), unlocks the Diamond card style
rep("['bullseye', 'Bullseye', 'Finish on the bull', 'dot'],", "['bullseye', 'Bullseye', 'Finish on the bull', 'dot'], ['bigco', 'Ton-up finish', 'Check out over 100', 'gem'],")
rep("if (r.bull) un('bullseye');", "if (r.bull) un('bullseye'); s.bc = Math.max(s.bc || 0, r.co || 0); if ((r.co || 0) > 100) un('bigco');")
rep("fifty: `Best average so far: ${s.ba}` };", "fifty: `Best average so far: ${s.ba}`, bigco: `Best checkout so far: ${s.bc || 0}` };")
rep("spoon: 'M14 4a4 5 0 1 1-1 9l-7 7-2-2 7-7a4 5 0 0 1 3-7z' };", "spoon: 'M14 4a4 5 0 1 1-1 9l-7 7-2-2 7-7a4 5 0 0 1 3-7z', gem: 'M7 4h10l4 5-9 11L3 9zM3 9h18M10 4l2 16 2-16' };")

# compact card buttons (photo, nickname, style) in one small row
rep("</style>", """button.ph-big.ph-big{display:inline-flex;width:auto;margin:0;padding:7px 13px 7px 10px;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.04);gap:7px;vertical-align:middle}
button.ph-big.ph-big:hover{border-color:var(--acc);background:color-mix(in srgb,var(--acc) 12%,transparent)}
button.ph-big.ph-big svg{width:15px;height:15px}button.ph-big.ph-big span{font-size:13px;font-weight:700}button.ph-big.ph-big small{display:none}
.ph-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px}
.pp-l a[data-trophy]{color:var(--acc);text-decoration:none;font-weight:700;margin-left:6px;white-space:nowrap}.pp-l a[data-trophy]:hover{text-decoration:underline}
.czm-how a[data-trophy]{color:var(--acc);font-weight:700;text-decoration:none;white-space:nowrap}
.al-r.al-hl{outline:2px solid var(--acc);outline-offset:6px;border-radius:14px;transition:outline-color .6s}
</style>""")
# Medals strip: link to the Trophy room
rep("<div class=\"pp-l\">Medals <span>${got.length} of ${ACH.length} · all seasons</span></div>", "<div class=\"pp-l\">Medals <span>${got.length} of ${ACH.length} · all seasons<a href=\"#archive\" data-trophy=\"${esc(p)}\">Trophy room →</a></span></div>")
rep('<div class="al-r"><div class="al-c">${card}', '<div class="al-r" data-trp="${esc(p)}"><div class="al-c">${card}')
rep("const v = e.target.closest('[data-av]'); if (v) { S.av = v.dataset.av; render(); } });", "const v = e.target.closest('[data-av]'); if (v) { S.av = v.dataset.av; render(); } const tr = e.target.closest('[data-trophy]'); if (tr) { e.preventDefault(); goTrophy(tr.dataset.trophy); } });\nfunction goTrophy(p) { S.av = 'trophy'; document.querySelectorAll('.phm').forEach(m => m.hidden = true); try { closeCard(); } catch (e) {} document.querySelectorAll('.pull').forEach(x => x.remove()); document.body.style.overflow = ''; if (location.hash === '#archive') render(); else location.hash = 'archive';\n  setTimeout(() => { const r = p && [...document.querySelectorAll('.al-r[data-trp]')].find(x => x.dataset.trp === p); if (r) { r.scrollIntoView({ block: 'center', behavior: 'smooth' }); r.classList.add('al-hl'); setTimeout(() => r.classList.remove('al-hl'), 2400); } else scrollTo(0, 0); }, 500); }")
# Card style window: link to the trophy needed
s = s.replace("""how.innerHTML = '<b>' + c.getAttribute('data-lbl') + '</b> is locked. To unlock it: ' + esc(c.getAttribute('data-how')).replace(/^./, function (x) { return x.toLowerCase(); }) + '.'; return;""", """how.innerHTML = '<b>' + c.getAttribute('data-lbl') + '</b> is locked. To unlock it: ' + esc(c.getAttribute('data-how')).replace(/^./, function (x) { return x.toLowerCase(); }) + '. <a href="#archive" data-trophy="' + esc(who) + '">See your trophies →</a>'; return;""")
s = s.replace("""sel[slot] = id; how.innerHTML = id ? '<b>' + c.getAttribute('data-lbl') + '</b>. Unlocked: ' + esc(c.getAttribute('data-how')).replace(/^./, function (x) { return x.toLowerCase(); }) + '.'""", """sel[slot] = id; how.innerHTML = id ? '<b>' + c.getAttribute('data-lbl') + '</b>. Unlocked: ' + esc(c.getAttribute('data-how')).replace(/^./, function (x) { return x.toLowerCase(); }) + '. <a href="#archive" data-trophy="' + esc(who) + '">See your trophies →</a>'""")

rep("</style>", """.lt-fan{position:relative;align-self:stretch;min-height:410px}
.lt-fan .fc{position:absolute;left:50%;bottom:calc(50% - 150px);transform-origin:50% 135%;transition:transform .45s cubic-bezier(.2,.9,.2,1)}
.lt-fan .fc.l{transform:translateX(-50%) translateX(-78px) rotate(-14deg);z-index:1}
.lt-fan .fc.r{transform:translateX(-50%) translateX(78px) rotate(14deg);z-index:2}
.lt-fan .fc.m{transform:translateX(-50%) translateY(-18px);z-index:3}
.lt-fan:hover .fc.l{transform:translateX(-50%) translateX(-96px) rotate(-18deg)}
.lt-fan:hover .fc.r{transform:translateX(-50%) translateX(96px) rotate(18deg)}
.lt-fan .fc:hover{z-index:4}
@media(max-width:760px){.tabbar a{letter-spacing:0!important;font-size:8.6px!important;padding-left:1px!important;padding-right:1px!important;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}}
@media(max-width:560px){.lt-fan{min-height:300px}.lt-fan .fc{bottom:18px}.lt-fan .fc.l{transform:translateX(-50%) translateX(-58px) rotate(-14deg)}.lt-fan .fc.r{transform:translateX(-50%) translateX(58px) rotate(14deg)}.lt-fan:hover .fc.l{transform:translateX(-50%) translateX(-62px) rotate(-15deg)}.lt-fan:hover .fc.r{transform:translateX(-50%) translateX(62px) rotate(15deg)}}
</style>""")

# ---- hero title: the week number as a big element, headline beside it (no widowed number) ----
_a = s.index('<h1 class="hero-t">${P.reduce('); _b = s.index('</h1>', _a) + 5
s = s[:_a] + '${heroTitle(P)}' + s[_b:]
rep("function home() {", r"""function heroTitle(P, w) { w = w || last;
  let t = esc(w.head || '').replace(new RegExp('\\s*\\b(?:in\\s+)?week\\s+' + w.n + '\\b', 'i'), '').trim();
  if (/\b(wins|win|share|shares|takes|take)$/i.test(t)) t += '<span class="hw-it"> it</span>';
  if (!t) t = 'Week ' + w.n;
  t = P.reduce((h, p) => h.replace(new RegExp(`\\b${p}\\b`), `<span class="hl">${p}</span>`), t);
  return `<div class="hero-w"><div class="hw-n" aria-hidden="true"><small>Week</small><b>${w.n}</b></div><h1 class="hero-t"><span class="sr-o">Week ${w.n}: </span>${t}</h1></div>`;
}
function home() {""")
rep("</style>", """.hero-w{display:flex;align-items:center;gap:clamp(16px,2.2vw,30px)}
.hw-n{flex:none;display:flex;flex-direction:column;align-items:center;padding-right:clamp(16px,2.2vw,30px);border-right:3px solid color-mix(in srgb,var(--acc) 45%,transparent)}
.hw-n small{font:800 14px/1 var(--bc);letter-spacing:.34em;text-transform:uppercase;color:var(--soft);margin:0 0 .1em .34em}
.hw-n b{display:block;font:italic 900 clamp(110px,12.5vw,176px)/.8 Kanit,sans-serif;letter-spacing:-.045em;padding:0 .1em 0 .02em;background:linear-gradient(100deg,color-mix(in srgb,var(--acc) 55%,#000),var(--acc) 30%,color-mix(in srgb,var(--acc) 35%,#fff) 45%,var(--acc) 60%,color-mix(in srgb,var(--acc) 70%,#fff) 80%,color-mix(in srgb,var(--acc) 55%,#000));background-size:220% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 8px 22px rgba(0,0,0,.45))}
.hero-w .hero-t{min-width:0}
.sr-o{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
@media(max-width:760px){.hw-it{display:none}.hw-n b{font-size:clamp(68px,20vw,96px)}.hw-n small{font-size:11px}.hero-w{gap:14px}.hw-n{padding-right:14px}}
</style>""")

# ---- spot UV gloss over the player on base cards: highlights move as the card tilts and flips ----
rep('<img class="pc-img" src="${esc(c.img)}" alt="">${q >= 0 && c.maskCls ?', '<img class="pc-img" src="${esc(c.img)}" alt="">${q >= 0 && c.maskCls ? `<div class="pc-spot" style="--m:url(assets/${esc(c.maskCls.slice(3))}-foil-mask.png)"></div>` : \'\'}${q >= 0 && c.maskCls ?')
rep("  el.querySelectorAll('.foil-a').forEach(x => x.style.backgroundPosition = on ? `${lx}% ${ly}%` : '');", "  el.querySelectorAll('.foil-a').forEach(x => x.style.backgroundPosition = on ? `${lx}% ${ly}%` : '');\n  el.querySelectorAll('.pc-spot').forEach(x => { x.style.backgroundPosition = `${lx}% ${ly}%, ${100 - lx}% ${100 - ly}%`; x.style.opacity = on ? 1 : .45; });")
rep("</style>", """.pc-spot{position:absolute;inset:0;pointer-events:none;z-index:3;opacity:.45;mix-blend-mode:screen;transition:opacity .3s,background-position .25s ease-out;
background-image:linear-gradient(115deg,transparent 38%,rgba(255,255,255,.34) 47%,rgba(255,255,255,.1) 52%,transparent 60%),radial-gradient(closest-side,rgba(255,255,255,.22),transparent);background-size:280% 280%,120% 90%;background-repeat:no-repeat;background-position:30% 30%,70% 70%;
-webkit-mask-image:linear-gradient(#000,#000),var(--m);mask-image:linear-gradient(#000,#000),var(--m);-webkit-mask-size:100% 100%;mask-size:100% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;-webkit-mask-composite:xor;mask-composite:exclude}
.pcard.flipping .pc-spot{opacity:1;animation:czSpot .7s ease-in-out}
@keyframes czSpot{0%{background-position:0% 0%,100% 100%}100%{background-position:100% 100%,0% 0%}}
@media (prefers-reduced-motion:reduce){.pc-spot{transition:none}.pcard.flipping .pc-spot{animation:none}}
</style>""")

# ---- Hall of champions: each case is a time capsule (photo, nickname, card style and stars as they were at the win) ----
rep("function champCard(a) { return Object.assign({ img: '', maskCls: '' }, IMAGES[a.champion] || {}, {", "function champCard(a) { const cp = a.capsule || null, ck = cp && cp.photo && ASSET_KEYS.indexOf(cp.photo) > -1 ? cp.photo : ''; return Object.assign({ img: '', maskCls: '' }, (ck ? { img: `${IMG_BASE}players/${ck}-card.jpg`, maskCls: 'pm-' + ck, lineCls: 'pl-' + ck, dk: 0 } : IMAGES[a.champion]) || {}, { czCap: cp,")

# wooden spoon: solid fallback colour, so it never shows as a lone brown dot when the shared gradient isn't available
rep('fill="url(#wsg)"', 'fill="url(#wsg) #8C5A30"')

# title stickers: short label (S2 CHAMP) so they never overflow the card
rep("map(t => ({ kind: 'title', label: t + ' CHAMP', n: 1 }))", "map(t => { const sn = (((L.cz || {}).seasons || []).find(x => x.name === t) || {}).no; return { kind: 'title', label: (sn ? 'S' + sn : t) + ' CHAMP', n: 1 }; })")
rep("</style>", ".stk .face{white-space:nowrap}\n</style>")

# narrower desktop windows: when the header and hero would wrap, centre them instead of hugging the left
rep("</style>", """@media(min-width:761px) and (max-width:1150px){
.hd{justify-content:center;row-gap:10px}.hd .brand{flex:1 0 100%;display:flex;justify-content:center}#nav{justify-content:center}
.hero{flex-direction:column!important;align-items:center!important;gap:36px!important}
.hero-x{flex:0 1 auto!important;align-items:center;text-align:center;width:100%}
.hero-x>p{margin-left:auto!important;margin-right:auto!important}
.hero-w{justify-content:center}.hero-w .hero-t{text-align:left}
.hero-x .tks{justify-content:center;justify-items:center;margin:0 auto}
.hero-x .gms{justify-content:center}
.hero .hero-c{display:flex!important;justify-content:center}
.lt{display:flex!important;flex-direction:column;align-items:stretch}.lt-fan{min-height:390px;width:100%}
}
</style>""")

# ---- weeks without stats (no board photo): left out of averages and lowest-average awards ----
rep("n.r.slice().sort((a, b) => a.avg - b.avg)[0]", "n.r.filter(r => r.avg != null).sort((a, b) => a.avg - b.avg)[0]", 3)
rep("n.r.slice().sort((x, y) => x.avg - y.avg)[0]", "n.r.filter(r => r.avg != null).sort((x, y) => x.avg - y.avg)[0]")
rep("last.r.slice().sort((a, b) => a.avg - b.avg)", "last.r.filter(r => r.avg != null).sort((a, b) => a.avg - b.avg)")
rep("all.slice().sort((a, b) => a.avg - b.avg)[0]", "all.filter(r => r.avg != null).sort((a, b) => a.avg - b.avg)[0]")
rep("avg: (sum('avg') / rs.length).toFixed(1)", "avg: (() => { const a = rs.filter(r => r.avg != null); return (a.length ? a.reduce((x, r) => x + r.avg, 0) / a.length : 0).toFixed(1); })()")
rep("t1 = L.full ? ['Highest average',", "t1 = L.full && byAvg.length ? ['Highest average',")
rep("t2 = L.full ? ['Wooden spoon',", "t2 = L.full && byAvg.length ? ['Wooden spoon',")
rep("· avg ${r.avg} ·", "· ${r.avg == null ? 'no stats' : 'avg ' + r.avg} ·")

# Results page: same big-number week title as home
rep('<h1 style="font-size:clamp(30px,4vw,44px);line-height:1.05;text-wrap:balance">${esc(cur.head)}</h1>', '<div class="rs-ttl">${heroTitle(P, cur)}</div>')
rep("</style>", """.rs-ttl .hw-n b{font-size:clamp(76px,8vw,112px)}.rs-ttl .hero-t{font-size:clamp(30px,4.2vw,54px)}.rs-ttl .hw-n small{font-size:12px}
@media(max-width:760px){.rs-ttl .hw-n b{font-size:clamp(60px,17vw,80px)}.rs-ttl .hero-t{font-size:clamp(26px,8vw,34px)}}
@media(max-width:560px){.bd-rings{display:none!important}}
@media(max-width:560px){.lt-fan{min-height:270px}.lt-fan .fc.l{transform:translateX(-50%) translateX(-46px) rotate(-12deg)!important}.lt-fan .fc.r{transform:translateX(-50%) translateX(46px) rotate(12deg)!important}.lt-fan .fc.m{transform:translateX(-50%) translateY(-10px)!important}}
</style>""")
# phone header: shorter subtitle so it stays on one line
rep("if (sb) sb.textContent = FIN && !FIN.cur ? `${FIN.key} · Final table` : FIN ? `${SEASON} · Final table` : N ? `${SEASON} · Week ${N} of ${L.total || '?'}` : `${SEASON} · starts ${L.start || 'soon'}`;", "if (sb) { const sn = innerWidth < 560 && String(SEASON).length > 10 && L.seasonNo ? 'Season ' + L.seasonNo : SEASON; sb.textContent = FIN && !FIN.cur ? `${innerWidth < 560 ? 'Archive' : FIN.key} · Final table` : FIN ? `${sn} · Final table` : N ? (innerWidth < 560 ? `${sn} · Wk ${N}/${L.total || '?'}` : `${SEASON} · Week ${N} of ${L.total || '?'}`) : `${sn} · starts ${L.start || 'soon'}`; }")

# ---- phone home hero: no repeats, use the width (title full width; card + stats side by side) ----
rep("<div class=\"m-only hero-k\">Week ${last.n}${last.date ? ' · ' + esc(last.date) : ''}${L.full && last.game ? ' · ' + last.game : ''}</div>", "<div class=\"m-only hero-k\">${[last.date ? esc(last.date) : '', L.full && last.game ? last.game : ''].filter(Boolean).join(' · ')}</div>")
rep("['Winner’s points', w.tot, w.p, 'gold', -4]", "['Gap at the top', (standings[0] ? standings[0].pts : 0) - (standings[1] ? standings[1].pts : 0), (standings[0] || {}).name + ' leads', 'gold', -4]")
rep("['Players', last.r.length, 'Week ' + last.n, 'paper', -2]", "['Players', last.r.length, 'this week', 'paper', -2]")
rep("</style>", """@media(max-width:560px){
.hero-x{display:grid!important;grid-template-columns:44% 1fr;column-gap:14px;row-gap:16px;align-items:start}
.hero-x>*{grid-column:1/-1;min-width:0}
.hero-x>.hero-k{grid-row:1}.hero-x>.hero-k:empty{display:none}
.hero-x>.hero-w{grid-row:2}
.hero-x>.hero-fc{grid-row:3;grid-column:1;float:none!important;width:auto!important;margin:0!important;display:flex;flex-direction:column;align-items:center}
.hero-x>.hero-fc .pcard{max-width:100%}
.hero-x>.tks{grid-row:3;grid-column:2;display:flex!important;flex-direction:column;gap:12px;align-self:center;margin:0!important}
.hero-x>.tks .tk{width:100%!important;max-width:none!important;margin:0!important;padding:10px 12px!important}
.hero-x>.tks .tk-v{font-size:26px}
.hl3{position:static!important;flex-direction:row!important;align-items:center;justify-content:center;margin-top:10px}
.hl3 span{display:none}
.hero-w .hero-t{font-size:clamp(34px,11vw,48px)}
.lt-fan{min-height:240px!important}
}
</style>""")

# phone: the podium fan sits inside The Table panel, under its heading, on a lit "stage"
rep("</style>", """@media(max-width:560px){
.lt{display:flex!important;flex-direction:column;align-items:stretch!important;text-align:left;background:var(--pan,#12151c);border:1px solid var(--pan-b,#232833);border-radius:var(--r1,18px);padding:22px 12px 12px!important;margin-top:-6px}
.lt>.lt-t{display:contents}
.lt>.lt-t>.pg-t{order:1;margin-left:6px;align-self:flex-start;text-align:left}.lt>.lt-t>.kick{order:2;margin-left:6px;align-self:flex-start;text-align:left}
.lt>.lt-fan{order:3;min-height:236px!important;margin:6px -12px 10px;position:relative}
.lt>.lt-fan::before{content:"";position:absolute;inset:-10px 0 0;background:radial-gradient(60% 70% at 50% 0%,color-mix(in srgb,var(--acc) 22%,transparent),transparent 70%);pointer-events:none}
.lt>.lt-fan::after{content:"";position:absolute;left:12%;right:12%;bottom:8px;height:26px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.6),transparent);pointer-events:none;z-index:0}
.lt>.lt-fan .fc{z-index:1}.lt>.lt-fan .fc.m{z-index:3}
.lt>.lt-t>.ltr{order:4}
}
</style>""")


# ---- power rating (Elo): every week, each pair of players who played counts as a match, higher finish wins ----
rep("/* ---------- card markup ---------- */", r"""/* power rating: Elo across every season. Each week every pair who played is a mini match (higher finish wins, same finish halves);
   beating someone rated above you earns more. Everyone starts at 1000; one week moves a rating by 48 at most. */
const PWR_AKA = { Will: 'Willy', Ange: 'Anj' };   /* same person under another name: keep one rating */
const PWR = (() => { const R = {}, before = {}, games = {};
  const hs = Object.values(L.history || {}).filter(h => h && Array.isArray(h.nights) && h.nights.some(n => n.r)).sort((a, b) => (a.seasonNo || 0) - (b.seasonNo || 0));
  const weeks = hs.length ? hs.flatMap(h => h.nights.slice().sort((a, b) => a.n - b.n)) : (L.nights || []);
  weeks.forEach(n => { const rs = (n.r || []).filter(r => r && r.p && r.f != null && r.f !== '').map(r => ({ p: PWR_AKA[r.p] || r.p, f: r.f })); if (rs.length < 2) return;
    const k = 48 / (rs.length - 1), d = {};
    rs.forEach(r => { if (R[r.p] == null) R[r.p] = 1000; before[r.p] = R[r.p]; d[r.p] = 0; });
    for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) { const a = rs[i], b = rs[j], e = 1 / (1 + Math.pow(10, (R[b.p] - R[a.p]) / 400)), sc = +a.f < +b.f ? 1 : +a.f === +b.f ? .5 : 0; d[a.p] += k * (sc - e); d[b.p] -= k * (sc - e); }
    rs.forEach(r => { R[r.p] += d[r.p]; games[r.p] = (games[r.p] || 0) + 1; }); });
  const out = {}; Object.keys(R).sort((a, b) => R[b] - R[a]).forEach((p, i) => { out[p] = { r: Math.round(R[p]), d: Math.round(R[p] - before[p]), rank: i + 1, n: games[p] }; });
  Object.keys(PWR_AKA).forEach(a => { if (out[PWR_AKA[a]]) out[a] = out[PWR_AKA[a]]; });
  return out; })();
const pwrTxt = x => x ? `${x.r} · ${ordn(x.rank)}${x.d ? ` (${x.d > 0 ? '+' : '−'}${Math.abs(x.d)})` : ''}` : '—';
/* ---------- card markup ---------- */""")
rep(".concat([['Rival', s.rival]])", ".concat([['Power rating', pwrTxt(PWR[p])], ['Rival', s.rival]])")
rep("['180s', tally(s.t180)], ['Rival', s.rival]];", "['180s', tally(s.t180)], ['Power rating', pwrTxt(PWR[p])], ['Rival', s.rival]];")
rep("stats, spark, shiny: p === SHINY,", "stats, spark, pwr: PWR[p], shiny: p === SHINY,")
rep("<div class=\"pc-n3\">${c.sub ? esc(c.sub) : `${ordn(c.rank)} · ${c.pts} pts`}</div>", "<div class=\"pc-n3\">${c.sub ? esc(c.sub) : `${ordn(c.rank)} · ${c.pts} pts`}</div>${!c.sub && c.pwr ? `<div class=\"pc-pr\" title=\"Power rating\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M13 2L4 14h7l-1 8 9-12h-7z\"/></svg>${c.pwr.r}</div>` : ''}")
rep("</style>", """.pc-pr{display:inline-flex;align-items:center;gap:.25em;margin-top:.35em;padding:.18em .5em .18em .38em;border-radius:99px;background:rgba(10,12,18,.72);color:#fff;font:700 .7em/1 var(--bc,'Barlow Condensed'),sans-serif;letter-spacing:.04em;white-space:nowrap;box-shadow:inset 0 0 0 1px rgba(255,255,255,.14)}
.pc-pr svg{width:1.05em;height:1.05em;fill:var(--acc,#3be08f)}
.pcard.compact .pc-pr{font-size:.62em}
</style>""")


# ---- power rating: history for the career panel, career section with ? tip, compare row, rules section ----
rep("const PWR = (() => { const R = {}, before = {}, games = {};", "const PWR = (() => { const R = {}, before = {}, games = {}, hist = {};")
rep("rs.forEach(r => { R[r.p] += d[r.p]; games[r.p] = (games[r.p] || 0) + 1; }); });", "rs.forEach(r => { R[r.p] += d[r.p]; games[r.p] = (games[r.p] || 0) + 1; (hist[r.p] || (hist[r.p] = [1000])).push(Math.round(R[r.p])); }); });")
rep("out[p] = { r: Math.round(R[p]), d: Math.round(R[p] - before[p]), rank: i + 1, n: games[p] };", "out[p] = { r: Math.round(R[p]), d: Math.round(R[p] - before[p]), rank: i + 1, n: games[p], h: hist[p] || [1000], of: Object.keys(R).length };")
rep("const pwrTxt = x =>", r"""const PWR_TIP = 'A skill rating across every season. Each week, finishing above someone counts as a win against them, below as a loss. Beating higher-rated players earns more. Everyone starts at 1000 and one week moves it 48 at most.';
function pwrSec(p) { const x = PWR[p]; if (!x) return '';
  const h = x.h, mx = Math.max(...h, 1000), mn = Math.min(...h, 1000), sp = Math.max(1, mx - mn), W = 100, Hh = 34;
  const pt = (v, i) => `${(i * W / Math.max(1, h.length - 1)).toFixed(1)},${(2 + (mx - v) / sp * (Hh - 4)).toFixed(1)}`;
  const line = h.map(pt).join(' '), base = (2 + (mx - 1000) / sp * (Hh - 4)).toFixed(1), peak = Math.max(...h);
  return `<div class="pw-sec"><button class="pw-q" type="button" aria-label="What is the power rating?">?<span class="pw-tip" role="tooltip">${PWR_TIP}</span></button>
<div class="pw-top"><div class="pw-v"><small>Power rating</small><b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>${x.r}</b></div>
<div class="pw-m"><span><i>${ordn(x.rank)}</i> of ${x.of}</span><span class="${x.d > 0 ? 'up' : x.d < 0 ? 'dn' : ''}">${x.d > 0 ? '▲ ' + x.d : x.d < 0 ? '▼ ' + Math.abs(x.d) : 'No change'}<em> last week</em></span><span>Peak <i>${peak}</i></span></div></div>
<svg class="pw-g" viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="none" aria-hidden="true"><line x1="0" x2="${W}" y1="${base}" y2="${base}" stroke="#3A404C" stroke-dasharray="2 2" vector-effect="non-scaling-stroke"/><polyline points="${line}" fill="none" stroke="var(--acc)" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>
<div class="pw-ax"><span>Start · 1000</span><span>${x.n} week${x.n === 1 ? '' : 's'} played</span><span>Now</span></div></div>`; }
const pwrTxt = x =>""")
rep("<div class=\"cr-tiles cp-tiles\">${tiles.map(t => `<div><small>${t[0]}</small><b>${t[1]}</b><span>${esc(t[2])}</span></div>`).join('')}</div>\n${medalStrip(p)}",
    "<div class=\"cr-tiles cp-tiles\">${tiles.map(t => `<div><small>${t[0]}</small><b>${t[1]}</b><span>${esc(t[2])}</span></div>`).join('')}</div>\n${pwrSec(p)}\n${medalStrip(p)}")
# compare: power rating first
rep("let rows = [['Total points', p => ST[p].pts],", "let rows = [['Power rating', p => PWR[p] ? PWR[p].r : 1000, false, true], ['Total points', p => ST[p].pts],")
rep("const cmp = rows.map(([k, f, low]) => { const va = f(a), vb = f(b), m = Math.max(va, vb) || 1,", "const cmp = rows.map(([k, f, low, rel]) => { const va = f(a), vb = f(b), m0 = rel ? Math.min(va, vb, 1000) - 40 : 0, m = (Math.max(va, vb) - m0) || 1,")
rep("<i style=\"width:${va / m * 100}%;", "<i style=\"width:${(va - m0) / m * 100}%;")
rep("<i style=\"width:${vb / m * 100}%;", "<i style=\"width:${(vb - m0) / m * 100}%;")
# rules
rep("<section><h2>Stickers</h2>", r"""<section id="power"><h2>Power rating</h2><p>The <b class="rl-pw"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>number</b> on every card. Points show who had the best season. The power rating shows who is actually the best player right now.</p>
<p>Every week, each player you finish above counts as a win against them, and each one you finish below counts as a loss. A win against someone rated higher than you earns more; a loss to someone rated lower costs more. Beating the top player is worth a lot, beating the bottom player barely moves it.</p>
<div class="rl-t">${row('Start', '1000', 'Everyone begins here')}${row('One week', '±48', 'The most it can move in a week')}${row('New season', 'Kept', 'It never resets')}${row('Missed week', '±0', 'Not playing never costs you')}</div></section>
<section><h2>Stickers</h2>""")
rep("</style>", """.pw-sec{position:relative;background:#12151B;border:1px solid #1f242e;border-radius:14px;padding:16px 16px 12px;margin-top:2px}
.pw-top{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;flex-wrap:wrap;padding-right:28px}
.pw-v small{display:block;font:700 11px/1.2 Inter,sans-serif;letter-spacing:.12em;color:var(--muted);text-transform:uppercase}
.pw-v b{display:flex;align-items:center;gap:6px;font:800 44px/1 var(--bc,'Barlow Condensed'),sans-serif;margin-top:6px;color:#fff}
.pw-v b svg{width:28px;height:28px;fill:var(--acc)}
.pw-m{display:flex;flex-direction:column;align-items:flex-end;gap:3px;font:600 13px/1.2 Inter,sans-serif;color:var(--muted)}
.pw-m i{font-style:normal;color:#fff;font-weight:700}.pw-m em{font-style:normal;color:#6c7280;font-weight:500}
.pw-m .up{color:var(--acc)}.pw-m .dn{color:#ff6b6b}
.pw-g{display:block;width:100%;height:46px;margin-top:12px}
.pw-ax{display:flex;justify-content:space-between;font:500 10px/1 Inter,sans-serif;color:#6c7280;margin-top:6px}
.pw-q{position:absolute;top:10px;right:10px;width:22px;height:22px;border-radius:50%;border:1px solid #2c323e;background:#1a1f28;color:#aab0bc;font:700 12px/1 Inter,sans-serif;cursor:help;padding:0;display:grid;place-items:center}
.pw-tip{position:absolute;right:-4px;top:30px;width:min(250px,70vw);padding:10px 12px;border-radius:10px;background:#0b0e14;border:1px solid #2c323e;box-shadow:0 12px 30px rgba(0,0,0,.5);color:#d6dae2;font:500 12px/1.45 Inter,sans-serif;text-align:left;opacity:0;visibility:hidden;transform:translateY(-4px);transition:.15s;z-index:5;pointer-events:none}
.pw-q:hover .pw-tip,.pw-q:focus .pw-tip,.pw-q:focus-visible .pw-tip{opacity:1;visibility:visible;transform:none}
.rl-pw{display:inline-flex;align-items:center;gap:2px;padding:1px 8px 1px 5px;border-radius:99px;background:rgba(10,12,18,.8);box-shadow:inset 0 0 0 1px rgba(255,255,255,.14);font-weight:700}
.rl-pw svg{width:14px;height:14px;fill:var(--acc)}
</style>""")


# ---- race chart: Points | Power tabs ----
rep("weeks.forEach(n => { const rs = (n.r || [])", "const snaps = []; weeks.forEach(n => { snaps.push(Object.assign({}, R)); const rs = (n.r || [])")
rep("rs.forEach(r => { R[r.p] += d[r.p]; games[r.p] = (games[r.p] || 0) + 1; (hist[r.p] || (hist[r.p] = [1000])).push(Math.round(R[r.p])); }); });",
    "rs.forEach(r => { R[r.p] += d[r.p]; games[r.p] = (games[r.p] || 0) + 1; (hist[r.p] || (hist[r.p] = [1000])).push(Math.round(R[r.p])); }); snaps[snaps.length - 1] = Object.assign({}, R); });\n  const NW = (L.nights || []).length; PWR_WEEKS.push(...snaps.slice(-NW)); PWR_WEEKS.pre = Object.assign({}, snaps[snaps.length - NW - 1] || {});")
rep("const PWR = (() => {", "const PWR_WEEKS = [];   /* ratings after each week of this season, for the race chart */\nconst PWR = (() => {")
rep("  const cum = {}; all.forEach(p => cum[p] = []); for (let k = 1; k <= N; k++) { const t = tableAt(k); all.forEach(p => { const r = t.find(x => x.name === p); cum[p].push(r ? r.pts : 0); }); }",
    "  const PW = S.rm === 'pwr' && PWR_WEEKS.length >= N;\n  const cum = {}; all.forEach(p => cum[p] = []); for (let k = 1; k <= N; k++) { const t = PW ? null : tableAt(k); all.forEach(p => { if (PW) { const o = PWR_WEEKS[k - 1] || {}, v = o[PWR_AKA[p] || p] ?? o[p]; cum[p].push(v == null ? 1000 : Math.round(v)); return; } const r = t.find(x => x.name === p); cum[p].push(r ? r.pts : 0); }); }")
rep("maxY = Math.max(5, Math.ceil(Math.max(0, ...shown.map(p => cum[p][N - 1] || 0)) / 10) * 10), step = (VW - 80) / Math.max(1, N - 1), X = i => 60 + i * step, Y = v => 260 - v / maxY * 200;",
    "sv = shown.flatMap(p => cum[p]), minY = PW ? Math.floor((Math.min(1000, ...sv) - 5) / 10) * 10 : 0, maxY = PW ? Math.max(minY + 20, Math.ceil((Math.max(1000, ...sv) + 5) / 10) * 10) : Math.max(5, Math.ceil(Math.max(0, ...shown.map(p => cum[p][N - 1] || 0)) / 10) * 10), step = (VW - 80) / Math.max(1, N - 1), X = i => 60 + i * step, Y = v => 260 - (v - minY) / (maxY - minY) * 200;")
rep("box.innerHTML = `<div class=\"rc-bar\"><button data-race=\"all\"", "box.innerHTML = `<div class=\"rc-bar\"><span class=\"rc-mode\" role=\"tablist\"><button data-rm=\"pts\" role=\"tab\" aria-selected=\"${!PW}\" class=\"${PW ? '' : 'on'}\">Points</button><button data-rm=\"pwr\" role=\"tab\" aria-selected=\"${PW}\" class=\"${PW ? 'on' : ''}\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M13 2L4 14h7l-1 8 9-12h-7z\"/></svg>Power</button></span><button data-race=\"all\"")
rep("role=\"img\" aria-label=\"Points by week\"", "role=\"img\" aria-label=\"${PW ? 'Power rating' : 'Points'} by week\"")
rep("<text x=\"8\" y=\"264\" fill=\"#7E8593\" font-size=\"11\">0</text><text x=\"8\" y=\"164\" fill=\"#7E8593\" font-size=\"11\">${maxY / 2}</text>",
    "<text x=\"8\" y=\"264\" fill=\"#7E8593\" font-size=\"11\">${minY}</text><text x=\"8\" y=\"164\" fill=\"#7E8593\" font-size=\"11\">${Math.round((minY + maxY) / 2)}</text>")
rep("'Tap the chart to see the points each week. Tap a name to show or hide it.' : 'Hover the chart to see the points each week. Click a name to show or hide it.'",
    "`Tap the chart to see the ${PW ? 'power ratings' : 'points'} each week. Tap a name to show or hide it.` : `Hover the chart to see the ${PW ? 'power ratings' : 'points'} each week. Click a name to show or hide it.`")
rep("const rb = e.target.closest('[data-race]');", "const rm = e.target.closest('[data-rm]'); if (rm) { S.rm = rm.dataset.rm; drawRace(); return; }\n  const rb = e.target.closest('[data-race]');")
rep("</style>", """.rc-bar{flex-wrap:wrap;align-items:center}
.rc-mode{display:inline-flex;padding:3px;border-radius:999px;background:#12151B;border:1px solid #2a303b;margin-right:8px}
.rc-bar .rc-mode button{border:0;padding:5px 12px;display:inline-flex;align-items:center;gap:4px;color:#9aa1ad}
.rc-bar .rc-mode button.on{background:#262c37;color:#fff}
.rc-mode svg{width:12px;height:12px;fill:var(--acc)}
</style>""")

rep('<div class="kick" style="margin-top:6px">Points by week</div>', '<div class="kick" style="margin-top:6px" id="rck">Points by week</div>')
rep("  const lg = document.getElementById('legend'); lg.className = 'legend rc-lg';", "  { const k = document.getElementById('rck'); if (k) k.textContent = PW ? 'Power rating by week' : 'Points by week'; }\n  const lg = document.getElementById('legend'); lg.className = 'legend rc-lg';")


# ---- Results + Archive in one place: This season | Hall of fame | Trophy room ----
rep('<a href="#archive">Archive</a>', '')
s = _re.sub(r'<a href="#archive"><svg[^`]*?</svg>Archive</a>', '', s, count=1)
assert '>Archive</a>' not in s.split('<main>')[0], 'archive tab still in header'
rep("  if (!N && key !== 'archive' && key !== 'rules') key = 'home';", "  if (!N && key === 'nights') key = 'archive';\n  if (!N && key !== 'archive' && key !== 'rules') key = 'home';")
rep("['#home', '#archive', '#rules'].indexOf(a.getAttribute('href'))", "['#home', '#nights', '#rules'].indexOf(a.getAttribute('href'))")
rep("a.classList.toggle('on', a.getAttribute('href') === '#' + key));", "a.classList.toggle('on', a.getAttribute('href') === '#' + (key === 'archive' ? 'nights' : key)));")
rep("document.getElementById('app').innerHTML = FIN ? finishedHome(FIN) : !N && key === 'home' ? preseason() : PAGES[key]();",
    "document.getElementById('app').innerHTML = FIN ? finishedHome(FIN) : !N && key === 'home' ? preseason() : (key === 'nights' || key === 'archive') ? rvSeg(key) + PAGES[key]() : PAGES[key]();\n  if (key === 'archive') { const sw = document.querySelector('#app .seg2 [data-av]'); if (sw) sw.parentElement.remove(); }")
rep("function render() {", r"""function rvSeg(key) { const on = key === 'nights' ? 'season' : S.av === 'trophy' ? 'trophy' : 'hof';
  const b = (k, t) => `<button data-rv="${k}" role="tab" aria-selected="${on === k}" class="${on === k ? 'on' : ''}">${t}</button>`;
  return `<div class="rv-w"><div class="seg2 rv-seg" role="tablist">${N ? b('season', 'This season') : ''}${b('hof', 'Hall of fame')}${b('trophy', 'Trophy room')}</div></div>`; }
document.addEventListener('click', e => { const b = e.target.closest('[data-rv]'); if (!b) return; const k = b.dataset.rv;
  if (k === 'season') { location.hash = 'nights'; return; }
  S.av = k === 'trophy' ? 'trophy' : 'champs'; if (location.hash === '#archive') { render(); scrollTo(0, 0); } else location.hash = 'archive'; });
function render() {""")
rep("</style>", """.rv-w{display:flex;justify-content:center;margin:4px 0 26px}
.rv-seg button{white-space:nowrap}
@media(max-width:560px){.rv-w{margin:0 0 18px}.rv-seg{width:100%}.rv-seg button{flex:1;padding:10px 6px;font-size:12px;letter-spacing:.06em}}
</style>""")

rep('<a class="btn" href="#archive">Archive</a>', '<a class="btn" href="#archive">Hall of fame</a>', 2)


# ---- menu order: Home, Results, Deck, Compare, Rules; the tab you're on grows 20% on phones ----
rep('<a href="#deck">The Deck</a><a href="#nights">Results</a><a href="#compare">Compare</a>', '<a href="#nights">Results</a><a href="#deck">The Deck</a><a href="#compare">Compare</a>')
_m = _re.search(r'(<a href="#deck"><svg.*?</svg>Deck</a>)(<a href="#nights"><svg.*?</svg>Results</a>)', s, _re.S)
assert _m, 'tabbar deck/results'
s = s[:_m.start()] + _m.group(2) + _m.group(1) + s[_m.end():]
rep("</style>", """@media(max-width:760px){
body .tabbar a{transition:transform .22s cubic-bezier(.2,.9,.3,1.3);transform-origin:50% 70%}
body .tabbar a.on{transform:scale(1.2)}
}
</style>""")


# ---- soft glow on the wordmark, page titles and section headings ----
rep("</style>", """.bdc-dc,.hw-n b,.hero-t,.pg-t,.hoc-t{filter:drop-shadow(0 0 3px rgba(255,255,255,.28)) drop-shadow(0 0 14px color-mix(in srgb,var(--acc) 38%,transparent))}
#app h2{text-shadow:0 0 2px rgba(255,255,255,.3),0 0 12px color-mix(in srgb,var(--acc) 34%,transparent)}
@media(max-width:760px){.bdc-dc{filter:none;text-shadow:0 0 3px rgba(255,255,255,.45),0 0 12px color-mix(in srgb,var(--acc) 45%,transparent)}}
@media(prefers-contrast:more){.bdc-dc,.hw-n b,.hero-t,.pg-t,.hoc-t{filter:none}#app h2{text-shadow:none}}
</style>""")


# ---- phone hero: bigger card, slimmer stat stickers ----
rep("<div class=\"m-only hero-fc\">${cardHTML(Object.assign(cardOf(winner), { sub: `Week ${last.n} winner` }), 148, { delay: 150, pop: true })}", "<div class=\"m-only hero-fc\">${cardHTML(Object.assign(cardOf(winner), { sub: `Week ${last.n} winner` }), Math.max(148, Math.min(240, Math.floor((Math.min(innerWidth, 560) - 42) * .59))), { delay: 150, pop: true })}")
rep("</style>", """@media(max-width:560px){
.hero-x{grid-template-columns:59% 1fr!important;column-gap:10px!important}
.hero-x>.hero-fc .pcard{max-width:none!important}
.hero-x>.tks{gap:9px!important}
.hero-x>.tks .tk{padding:7px 6px!important}
.hero-x>.tks .tk-v{font-size:21px!important}
.hero-x>.tks .tk-l{font-size:8.5px!important;letter-spacing:.06em!important}
.hero-x>.tks .tk-n{font-size:10.5px!important}
}
</style>""")


# ---- weekly write-ups: paragraphs keep their breaks; past seasons keep every week's write-up in the Hall of fame ----
rep('max-width:600px">${esc(last.report)}</p>', 'max-width:600px;white-space:pre-line">${esc(last.report)}</p>')
rep('max-width:760px">${esc(cur.report)}</p>', 'max-width:760px;white-space:pre-line">${esc(cur.report)}</p>')
rep("<div class=\"lbl\" style=\"letter-spacing:.1em;font-weight:700;margin-top:8px\">SEASON RECORDS</div><div class=\"plaques\">${h.records.map((r, i) => plaqueHTML(r, i)).join('')}</div></div>`;",
    "<div class=\"lbl\" style=\"letter-spacing:.1em;font-weight:700;margin-top:8px\">SEASON RECORDS</div><div class=\"plaques\">${h.records.map((r, i) => plaqueHTML(r, i)).join('')}</div>${writeUps(h)}</div>`;")
rep("function histHTML(h, fin) {", r"""function writeUps(h) {
  const ws = (h.nights || []).filter(n => n.report || (n.r || []).some(r => r.vd)).slice().sort((a, b) => b.n - a.n);
  if (!ws.length) return '';
  const one = n => `<details class="wu"><summary><span class="wu-n">Week ${n.n}</span><span class="wu-h">${esc(n.head || '')}</span><span class="wu-x" aria-hidden="true">+</span></summary><div class="wu-b">${n.report ? `<p class="wu-r">${esc(n.report)}</p>` : ''}${(n.r || []).filter(r => r.vd).map(r => `<div class="wu-v"><b>${esc(r.p)}<em>+${r.tot}</em></b><p>${esc(r.vd)}</p></div>`).join('')}</div></details>`;
  return `<div class="lbl" style="letter-spacing:.1em;font-weight:700;margin-top:8px">THE WRITE-UPS</div><div class="wus">${ws.map(one).join('')}</div>`; }
function histHTML(h, fin) {""")
rep("</style>", """.wus{display:flex;flex-direction:column;gap:8px}
.wu{background:#12151B;border:1px solid #1f242e;border-radius:12px;overflow:hidden}
.ps .wu summary,.wu summary{list-style:none;cursor:pointer;display:flex;flex-direction:row;flex-wrap:nowrap;align-items:center;text-align:left;gap:12px;padding:12px 14px}
.ps .wu summary::after{content:none}.wu summary::-webkit-details-marker{display:none}
.wu-n{flex:none;font:800 12px/1 var(--bc,'Barlow Condensed'),sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--sc,var(--acc))}
.wu-h{flex:1;min-width:0;font-weight:600}
.wu-x{flex:none;font:600 18px/1 Inter,sans-serif;color:var(--muted);transition:transform .2s}.wu[open] .wu-x{transform:rotate(45deg)}
.wu-b{padding:0 14px 14px;display:flex;flex-direction:column;gap:12px}
.wu-r{margin:0;white-space:pre-line;color:var(--soft);line-height:1.65}
.wu-v{border-top:1px solid #1f242e;padding-top:10px}.wu-v b{display:flex;gap:8px;align-items:baseline;font-weight:700}.wu-v em{font-style:normal;font-size:12px;color:var(--sc,var(--acc))}
.wu-v p{margin:4px 0 0;color:var(--soft);line-height:1.55;font-size:14px}
</style>""")


# ---- phone hero: the week's report sits under the card and stickers, right above its Full report / Less button ----
rep("</style>", """@media(max-width:560px){.hero-x>p{grid-row:4}.hero-x>.rmore{grid-row:5;justify-self:start}}
</style>""")


# ---- week stickers: about the week just played, random weekly mix (build/week_stickers.js/.css) ----
_a = s.index('<div class="tks">${[...(() => { const tv = last.top')
_b = s.index("</div>`).join('')}</div>", _a) + len("</div>`).join('')}</div>")
s = s[:_a] + '<div class="tks wst">${weekStickers(last)}</div>' + s[_b:]
rep("function histHTML(h, fin) {", open('build/week_stickers.js', encoding='utf-8').read() + "\nfunction histHTML(h, fin) {")
rep("</style>", open('build/week_stickers.css', encoding='utf-8').read() + "\n</style>")


# ---- Iron man: trophies for weeks in a row on the board (any points), plus a season record ----
rep("['spoon', 'Spoon survivor', 'Get the wooden spoon, then a podium next time out', 'spoon']];",
    "['spoon', 'Spoon survivor', 'Get the wooden spoon, then a podium next time out', 'spoon'], ['iron5', 'Iron man', 'Play 5 weeks in a row', 'iron'], ['iron10', 'Iron man II', 'Play 10 weeks in a row', 'iron'], ['iron15', 'Iron man III', 'Play 15 weeks in a row', 'iron']];")
rep("const AICON = { dart:", "const AICON = { iron: 'M7 3v3M17 3v3M4 7h16M5 5h14v15H5zM9 13.5l2 2 4-4', dart:")
rep("const pts = {}, run = {}, prev = {};", "const pts = {}, run = {}, prev = {}, att = {};")
rep("pts[p] = (pts[p] || 0) + (r.tot || 0); });",
    "pts[p] = (pts[p] || 0) + (r.tot || 0); att[p] = (att[p] || 0) + 1; s.iron = Math.max(s.iron || 0, att[p]); if (att[p] >= 5) un('iron5'); if (att[p] >= 10) un('iron10'); if (att[p] >= 15) un('iron15'); });\n      Object.keys(att).forEach(q => { if (!n.r.some(x => x.p === q)) att[q] = 0; });")
rep("bigco: `Best checkout so far: ${s.bc || 0}` };", "bigco: `Best checkout so far: ${s.bc || 0}`, iron5: `Best run so far: ${s.iron || 0} weeks`, iron10: `Best run so far: ${s.iron || 0} weeks`, iron15: `Best run so far: ${s.iron || 0} weeks` };")
rep("swho.map(x => x.p).joinAnd()]]; }", r"""swho.map(x => x.p).joinAnd()], (() => { const run = {}, best = {}; L.nights.forEach(n => { Object.keys(run).forEach(q => { if (!n.r.some(r => r.p === q)) run[q] = 0; }); n.r.forEach(r => { run[r.p] = (run[r.p] || 0) + 1; if (!best[r.p] || run[r.p] > best[r.p].c) best[r.p] = { c: run[r.p], end: n.n }; }); });
      const top = Object.keys(best).sort((a, b) => best[b].c - best[a].c)[0]; if (!top) return ['Iron man', '—', 'Nobody yet']; const c = best[top].c, who = Object.keys(best).filter(q => best[q].c === c);
      return ['Iron man', c, who.length === 1 ? `${top} · weeks ${best[top].end - c + 1}–${best[top].end}${run[top] === c ? ', still going' : ''}` : `${who.joinAnd()} · ${c} weeks in a row`]; })()]; }""")


# ---- power rating, round 2: peak power, power table on Home, peak records in the Hall of fame, win odds in Compare, clearer chart switch ----
rep("const PWR = (() => { const R = {}, before = {}, games = {}, hist = {};", "const PWR = (() => { const R = {}, before = {}, games = {}, hist = {}, pk = {}, SN = new Map();")
rep("const weeks = hs.length ? hs.flatMap(", "hs.forEach(h => h.nights.forEach(n => SN.set(n, h.seasonNo)));\n  const weeks = hs.length ? hs.flatMap(")
rep("(hist[r.p] || (hist[r.p] = [1000])).push(Math.round(R[r.p])); });",
    "(hist[r.p] || (hist[r.p] = [1000])).push(Math.round(R[r.p])); const v = Math.round(R[r.p]); if (!pk[r.p] || v > pk[r.p].v) pk[r.p] = { v, s: SN.get(n) || L.seasonNo || 1, w: n.n }; });")
rep("h: hist[p] || [1000], of: Object.keys(R).length };", "h: hist[p] || [1000], of: Object.keys(R).length, pk: pk[p] || { v: Math.round(R[p]), s: L.seasonNo || 1, w: 0 } };")
# career section: peak says when
rep("<span>Peak <i>${peak}</i></span>", "<span>Peak <i>${x.pk.v}</i>${x.pk.w ? `<em> · S${x.pk.s} wk ${x.pk.w}</em>` : ''}</span>")
rep("const pwrTxt = x =>", r"""/* how much a player's power moved in a week of this season (index into L.nights): +⚡12 */
function pwrChg(p, ix) { if (typeof PWR_WEEKS === 'undefined' || ix < 0 || !PWR_WEEKS[ix] || !L.nights[ix] || !L.nights[ix].r.some(r => r.p === p)) return '';
  const key = PWR_AKA[p] || p, a = (ix ? PWR_WEEKS[ix - 1] : PWR_WEEKS.pre || {})[key], b = PWR_WEEKS[ix][key], d = Math.round((b == null ? 1000 : b) - (a == null ? 1000 : a));
  if (!d) return ''; return `<span class="pdl ${d > 0 ? 'up' : 'dn'}" title="Power rating ${d > 0 ? 'up' : 'down'} ${Math.abs(d)} this week">${d > 0 ? '+' : '−'}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>${Math.abs(d)}</span>`; }
/* power table on Home: everyone in this season's table, ranked by power rating */
function pwrTable() { if (!N || typeof PWR_WEEKS === 'undefined') return '';
  const key = p => PWR_AKA[p] || p, at = (k, p) => { const o = PWR_WEEKS[k] || {}; return o[key(p)] == null ? 1000 : Math.round(o[key(p)]); };
  const win = Math.min(8, N), need = Math.ceil(win * 5 / 8), recent = L.nights.slice(-win), got = p => recent.filter(n => n.r.some(r => r.p === p)).length;
  const winP = Math.min(8, N - 1), needP = Math.ceil(winP * 5 / 8), gotP = p => L.nights.slice(Math.max(0, N - 1 - winP), N - 1).filter(n => n.r.some(r => r.p === p)).length;
  const all = standings.map(s => s.name), now = p => PWR[p] ? PWR[p].r : 1000, was = p => N > 1 ? at(N - 2, p) : 1000;
  const ps = all.filter(p => got(p) >= need), out = all.filter(p => got(p) < need).sort((a, b) => now(b) - now(a));
  const rk = ps.slice().sort((a, b) => now(b) - now(a)), rkPrev = all.filter(p => N > 1 && gotP(p) >= needP).sort((a, b) => was(b) - was(a));
  const rows = rk.map((p, i) => { const d = now(p) - was(p), pi = rkPrev.indexOf(p), mv = N > 1 && pi > -1 ? pi - i : 0, x = PWR[p];
    const ser = PWR_WEEKS.slice(0, N).map((_, k) => at(k, p)), mx = Math.max(...ser), mn = Math.min(...ser), sp = Math.max(8, mx - mn);
    const line = ser.map((v, k) => `${(k * 60 / Math.max(1, ser.length - 1)).toFixed(1)},${(2 + (mx - v) / sp * 18 + (sp - (mx - mn)) / sp * 9).toFixed(1)}`).join(' ');
    return `<div class="pwr ${i < 3 ? 'pt' + (i + 1) : ''}" data-open="${esc(p)}" role="button" tabindex="0" aria-label="${esc(p)}, power ${now(p)}, ${ordn(i + 1)}" style="--d:${120 + i * 45}ms">
<span class="p">${i + 1}</span><span class="n">${esc(p)}${mv > 0 ? `<em class="up">▲${mv}</em>` : mv < 0 ? `<em class="dn">▼${-mv}</em>` : ''}</span>
<svg class="sp" viewBox="0 0 60 22" preserveAspectRatio="none" aria-hidden="true"><polyline points="${line}" fill="none" stroke="var(--acc)" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>
<span class="d ${d > 0 ? 'up' : d < 0 ? 'dn' : ''}">${d > 0 ? '+' + d : d < 0 ? '−' + Math.abs(d) : '±0'}</span><span class="pk hsm">${x ? x.pk.v : 1000}</span><span class="r"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>${now(p)}</span></div>`; }).join('');
  const outRows = out.map((p, i) => { const k = need - got(p); return `<div class="pwr pwr-out" data-open="${esc(p)}" role="button" tabindex="0" aria-label="${esc(p)}, not ranked, needs ${k} more week${k > 1 ? 's' : ''}" style="--d:${120 + (rk.length + i) * 45}ms"><span class="p">–</span><span class="n">${esc(p)}</span><span class="pwo">Needs ${k} more week${k > 1 ? 's' : ''}</span><span class="r"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>${now(p)}</span></div>`; }).join('');
  return `<section class="pwt"><div class="pwt-h"><div><h2 class="pg-t wk-t">Power table</h2><div class="kick" style="margin-top:10px">Who's actually best right now · ${need} of the last ${win} weeks to qualify</div></div><a class="pwt-q" href="#rules" onclick="setTimeout(()=>{const e=document.getElementById('power');e&&e.scrollIntoView({behavior:'smooth'})},120)">How it works</a></div>
<div class="pwt-l"><div class="pwr pwr-h" aria-hidden="true"><span>Pos</span><span>Player</span><span class="sp">Season</span><span class="d">Week</span><span class="pk hsm">Peak</span><span class="r">Power</span></div>${rows}${outRows ? `<div class="pwo-h">Not ranked: played fewer than ${need} of the last ${win} weeks</div>${outRows}` : ''}</div></section>`; }
const pwrTxt = x =>""")
rep('<div class="num" id="readout" style="min-height:22px;margin-top:6px;font-size:13px;color:var(--soft)"></div></section>\n',
    '<div class="num" id="readout" style="min-height:22px;margin-top:6px;font-size:13px;color:var(--soft)"></div></section>\n${pwrTable()}\n')
rep("const r = e.target.closest && e.target.closest('.ltr[data-open]');", "const r = e.target.closest && e.target.closest('.ltr[data-open],.pwr[data-open]');")
# Hall of fame: highest power ever reached
rep("${champs}</section>` : ''}", r"""${champs}</section>` : ''}${S.av === 'trophy' ? '' : (() => { const seen = new Set(), pk = Object.keys(PWR).filter(p => !PWR_AKA[p]).map(p => ({ p, ...PWR[p].pk })).filter(x => x.w).sort((a, b) => b.v - a.v).slice(0, 6); if (!pk.length) return ''; const t = pk[0];
  return `<section class="pkp"><div><h2 class="pg-t wk-t">Peak power</h2><div class="kick" style="margin-top:10px">The highest power rating anyone has ever reached</div></div>
<div class="pkp-g"><div class="pkp-top" data-open="${esc(t.p)}"><small>Highest power ever</small><b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>${t.v}</b><span>${esc(t.p)} · Season ${t.s}, week ${t.w}</span></div>
<div class="pkp-l">${pk.slice(1).map((x, i) => `<div data-open="${esc(x.p)}"><i>${i + 2}</i><span>${esc(x.p)}<em>S${x.s} · wk ${x.w}</em></span><b>${x.v}</b></div>`).join('')}</div></div></section>`; })()}""")
# Compare: win odds from the two ratings
rep('<div style="display:flex;flex-direction:column;gap:14px;max-width:760px;width:100%;margin:0 auto">${cmp}</div>',
    r"""${(() => { const ra = PWR[a] ? PWR[a].r : 1000, rb = PWR[b] ? PWR[b].r : 1000, pa = Math.round(100 / (1 + Math.pow(10, (rb - ra) / 400))), pb = 100 - pa;
  return `<div class="odds"><div class="odds-k">Win odds<small>Chance of finishing above the other when both play, from their power ratings</small></div>
<div class="odds-row"><b class="${pa >= pb ? 'on' : ''}">${pa}%</b><div class="odds-bar"><i style="width:${pa}%"></i><i style="width:${pb}%"></i></div><b class="${pb > pa ? 'on' : ''}">${pb}%</b></div>
<div class="odds-n"><span>${esc(a)}</span><span>${pa === pb ? 'Coin flip' : `${esc(pa > pb ? a : b)} is the favourite`}</span><span>${esc(b)}</span></div></div>`; })()}
<div style="display:flex;flex-direction:column;gap:14px;max-width:760px;width:100%;margin:0 auto">${cmp}</div>""")
rep("</style>", """.pwt{display:flex;flex-direction:column;gap:18px}
.pwt-h{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap}
.pwt-q{font:600 13px/1 Inter,sans-serif;color:var(--muted);text-decoration:none;padding:8px 12px;border:1px solid #2a303b;border-radius:99px}
.pwt-q:hover{color:#fff;border-color:#3a414e}
.pwt-l{display:flex;flex-direction:column;gap:6px}
.pwr{display:grid;grid-template-columns:48px minmax(0,1fr) 90px 62px 62px 96px;align-items:center;min-height:48px;border-radius:var(--r2,10px);background:var(--row,#161a21);cursor:pointer;transition:background .2s;animation:ltin .45s var(--d,0ms) cubic-bezier(.2,.9,.2,1) both}
.pwr:hover{background:#1d222b}
.pwr>span{font:700 18px/1 var(--bc,'Barlow Condensed'),sans-serif;color:#cfd4dd}
.pwr .p{text-align:center;color:#8d94a1}
.pwr.pt1 .p{color:var(--acc)}
.pwr .n{font-size:20px;color:#fff;padding-left:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pwr .n em{font-style:normal;font-size:12px;margin-left:8px;vertical-align:2px}
.pwr em.up,.pwr .d.up{color:var(--acc)}.pwr em.dn,.pwr .d.dn{color:#ff6b6b}
.pwr .sp{width:72px;height:22px;justify-self:center}
.pwr .d,.pwr .pk{text-align:right;font-size:16px}
.pwr .pk{color:#8d94a1}
.pwr .r{display:flex;align-items:center;justify-content:flex-end;gap:4px;padding-right:16px;font-size:24px;color:#fff}
.pwr .r svg{width:16px;height:16px;fill:var(--acc)}
.pwr-h{min-height:28px;background:none;cursor:default;animation:none}
.pwr-h:hover{background:none}
.pwr-h>span{font:700 11px/1 Inter,sans-serif!important;letter-spacing:.1em;text-transform:uppercase;color:#6c7280!important;width:auto;height:auto}
.pwr-h .n{padding-left:6px}
.pwr-h .sp{height:auto!important;align-self:center;text-align:center;line-height:1!important}
@media(max-width:640px){.pwr{grid-template-columns:34px minmax(0,1fr) 44px 50px 82px;min-height:44px}.pwr .hsm{display:none}.pwr .sp{width:40px}.pwr .n{font-size:18px}.pwr .r{font-size:21px;padding-right:12px;gap:3px}.pwr .r svg{width:13px;height:13px}.pwr .d{font-size:15px}}
.pkp{display:flex;flex-direction:column;gap:18px}
.pkp-g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:14px}
.pkp-top{display:flex;flex-direction:column;justify-content:center;gap:8px;padding:22px;border-radius:16px;background:radial-gradient(120% 120% at 0% 0%,color-mix(in srgb,var(--acc) 22%,#12151b),#12151b 60%);border:1px solid #232833;cursor:pointer}
.pkp-top small{font:700 11px/1 Inter,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}
.pkp-top b{display:flex;align-items:center;gap:8px;font:800 64px/1 var(--bc,'Barlow Condensed'),sans-serif;color:#fff}
.pkp-top b svg{width:40px;height:40px;fill:var(--acc)}
.pkp-top span{font:600 15px/1.3 Inter,sans-serif;color:#cfd4dd}
.pkp-l{display:flex;flex-direction:column;gap:6px}
.pkp-l>div{display:grid;grid-template-columns:34px minmax(0,1fr) auto;align-items:center;gap:8px;min-height:46px;padding:0 16px 0 6px;border-radius:10px;background:var(--row,#161a21);cursor:pointer}
.pkp-l i{font:700 16px/1 var(--bc,'Barlow Condensed'),sans-serif;font-style:normal;color:#8d94a1;text-align:center}
.pkp-l span{font:700 19px/1 var(--bc,'Barlow Condensed'),sans-serif;color:#fff}
.pkp-l em{font:500 12px/1 Inter,sans-serif;font-style:normal;color:#6c7280;margin-left:8px}
.pkp-l b{font:800 22px/1 var(--bc,'Barlow Condensed'),sans-serif;color:#fff}
@media(max-width:760px){.pkp-g{grid-template-columns:1fr}.pkp-top b{font-size:54px}}
.odds{display:flex;flex-direction:column;gap:10px;max-width:760px;width:100%;margin:0 auto;padding:16px 18px;border-radius:14px;background:#12151B;border:1px solid #1f242e}
.odds-k{font:700 11px/1.3 Inter,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);text-align:center}
.odds-k small{display:block;font-weight:500;letter-spacing:0;text-transform:none;color:#6c7280;font-size:12px;margin-top:3px}
.odds-row{display:grid;grid-template-columns:64px 1fr 64px;align-items:center;gap:12px}
.odds-row b{font:800 30px/1 var(--bc,'Barlow Condensed'),sans-serif;color:#8d94a1;text-align:center}
.odds-row b.on{color:#fff}
.odds-bar{display:flex;height:12px;border-radius:99px;overflow:hidden;gap:2px;background:#12151B}
.odds-bar i:first-child{background:var(--acc)}.odds-bar i:last-child{background:#C9CED8}
.odds-n{display:flex;justify-content:space-between;font:600 13px/1.2 Inter,sans-serif;color:#aab0bc}
.odds-n span:nth-child(2){color:#6c7280;font-weight:500}
.rc-mode{padding:4px;background:#0f1217;border-color:#343b48}
.rc-bar .rc-mode button{padding:8px 18px;font:700 14px/1 Inter,sans-serif;color:#aab0bc;border-radius:99px}
.rc-bar .rc-mode button.on{background:var(--acc);color:#0b0e14}
.rc-bar .rc-mode button.on svg{fill:#0b0e14}
.rc-mode svg{width:14px;height:14px}
</style>""")


# ---- race chart: tap a name to isolate it (tap more to compare, tap the only one to go back to everyone); power change chips on results ----
rep("if (rp) { const all = standings.map(x => x.name), cur = S.race === 'all' ? all.slice() : S.race === 'top4' ? all.slice(0, 4) : S.race.slice(), p = rp.dataset.rp, i = cur.indexOf(p); if (i > -1) { if (cur.length > 1) cur.splice(i, 1); } else cur.push(p); S.race = cur.length === all.length ? 'all' : cur; drawRace(); return; }",
    "if (rp) { const all = standings.map(x => x.name), p = rp.dataset.rp; let cur = Array.isArray(S.race) ? S.race.slice() : null; if (!cur) cur = [p]; else if (cur.length === 1 && cur[0] === p) cur = null; else { const i = cur.indexOf(p); if (i > -1) cur.splice(i, 1); else cur.push(p); if (!cur.length) cur = null; } S.race = !cur || cur.length === all.length ? 'all' : cur; drawRace(); return; }")
rep("Tap a name to show or hide it.`", "Tap a name to see just them, tap more to compare.`")
rep("Click a name to show or hide it.`", "Click a name to see just them, click more to compare.`")
rep('<span class="wr-p num">+${r.tot}</span>', '${pwrChg(r.p, L.nights.indexOf(n))}<span class="wr-p num">+${r.tot}</span>')
rep('<span class="n">${esc(s.name)}${mv}</span>', '<span class="n">${esc(s.name)}${mv}${pwrChg(s.name, N - 1)}</span>')
rep("</style>", """.pdl{display:inline-flex;align-items:center;gap:1px;margin-left:8px;padding:2px 7px 2px 6px;border-radius:99px;font:700 12px/1 Inter,sans-serif;vertical-align:middle;white-space:nowrap;background:rgba(255,255,255,.06)}
.pdl svg{width:11px;height:11px;fill:currentColor}
.pdl.up{color:var(--acc)}.pdl.dn{color:#ff6b6b}
.wr-sm .pdl{margin:0 8px 0 0;flex:none}
.ltr .n .pdl{font-size:11px}
.pwo-h{margin:14px 0 4px;font:700 11px/1.3 Inter,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#6c7280}
.pwr-out{opacity:.55}
.pwr-out .pwo{grid-column:3/6;font:500 13px/1 Inter,sans-serif!important;color:#8d94a1!important;text-align:right}
@media(max-width:640px){.pwr-out .pwo{grid-column:3/5;font-size:12px!important}.wr-sm .pdl{font-size:11px;padding:2px 5px}}
</style>""")


# ---- desktop hero: the week winner's card is the headline, not a sidebar ----
rep("""<div class="hero-c d-only" style="flex:1 1 300px;display:flex;justify-content:center">${cardHTML(Object.assign(cardOf(winner), { sub: `Week ${last.n} winner` }), 300, { delay: 150, pop: true })}</div>""",
    """<div class="hero-c hero-big d-only">${cardHTML(Object.assign(cardOf(winner), { sub: `Week ${last.n} winner` }), Math.round(Math.min(384, Math.max(264, innerWidth * .248))), { delay: 150, pop: true })}<div class="hb-tag"><span>Week ${last.n} winner</span><b>+${(last.r.find(r => r.p === winner) || {}).tot || 0} pts</b></div></div>""")
rep("</style>", """.hero-big{flex:0 1 auto;display:flex;flex-direction:column;align-items:center;gap:18px;position:relative;align-self:flex-start;margin-top:8px}
.hero-big::before{content:'';position:absolute;left:50%;top:44%;width:120%;height:90%;transform:translate(-50%,-50%);background:radial-gradient(closest-side,color-mix(in srgb,var(--acc) 30%,transparent),transparent);filter:blur(30px);z-index:-1;pointer-events:none}
.hb-tag{display:flex;align-items:center;gap:12px;padding:8px 8px 8px 18px;border-radius:99px;background:#12151B;border:1px solid #262c37;font:700 13px/1 Inter,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#cfd4dd}
.hb-tag b{padding:7px 12px;border-radius:99px;background:var(--acc);color:var(--acc-ink,#0b0e14);font:800 16px/1 var(--bc,'Barlow Condensed'),sans-serif;letter-spacing:.02em}
</style>""")


# ---- Rivalries on the Compare tab (build/rivals.js/.css) ----
rep("\nfunction histHTML(h, fin) {", "\n" + open('build/rivals.js', encoding='utf-8').read() + "\nfunction histHTML(h, fin) {")
rep("</style>", open('build/rivals.css', encoding='utf-8').read() + "\n</style>")
rep("${cmp}</div></section></div>", "${cmp}</div>${rivalsHTML()}</section></div>")


# ---- phones: every pop-up clears the status bar (clock/battery) and the home bar ----
rep("</style>", """@media(max-width:760px){
.modal,.pull{padding-top:calc(env(safe-area-inset-top) + 16px)!important;padding-bottom:calc(env(safe-area-inset-bottom) + 16px)!important}
.modal::before,.pull::before{content:'';position:fixed;left:0;right:0;top:0;height:env(safe-area-inset-top);background:#05070a;z-index:5;pointer-events:none}
.pull-x{top:calc(env(safe-area-inset-top) + 10px)!important}
.phm{padding:calc(env(safe-area-inset-top) + 12px) 12px calc(env(safe-area-inset-bottom) + 12px)!important}
.phm-b{max-height:calc(100dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom) - 28px)!important}
.fp-hint,.fp-go{bottom:calc(env(safe-area-inset-bottom) + 22px)!important}
.toast{top:calc(env(safe-area-inset-top) + 72px)!important}
}
</style>""")


# ---- phones: crisp header (iOS draws text inside a backdrop-blurred bar soft, and the wordmark glow read as fuzz) ----
rep("</style>", """@media(max-width:760px){header{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background:#0e1014!important}
.bdc-dc{text-shadow:none!important;filter:none!important}
.och{text-shadow:none!important;filter:none!important;-webkit-font-smoothing:antialiased}
.phm{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background:rgba(5,7,10,.92)!important}}
</style>""")


# ---- Compare: toggle between all weeks and only the weeks both players played ----
_i = s.find('function compare() {'); _j = s.find('  const opts = (sel, ex) =>', _i); assert _i > 0 and _j > _i
_c = s[_i:_j]
_c = _c.replace("const a = S.a || names[0], b = S.b || names[1];", """const a = S.a || names[0], b = S.b || names[1];
  const MET = !!S.met, NN = MET ? L.nights.filter(n => n.r.some(r => r.p === a) && n.r.some(r => r.p === b)) : L.nights, NM = L.nights.filter(n => n.r.some(r => r.p === a) && n.r.some(r => r.p === b)).length;
  const XS = {}; [a, b].forEach(p => { if (!MET) { XS[p] = ST[p]; return; } const rs = []; NN.forEach(n => { const r = n.r.find(x => x.p === p); if (r) rs.push(Object.assign({ n: n.n }, r)); }); const sum = k => rs.reduce((q, r) => q + (r[k] || 0), 0), av = rs.filter(r => r.avg != null), mx = k => rs.length ? Math.max(...rs.map(r => r[k] || 0)) : 0;
    XS[p] = Object.assign({}, ST[p], { rs, played: rs.length, wins: rs.filter(r => r.f === 1).length, pts: sum('tot'), avg: (av.length ? av.reduce((x, r) => x + r.avg, 0) / av.length : 0).toFixed(1), t180: sum('t180'), ton: sum('ton'), best: mx('v'), co: mx('co'), ppn: rs.length ? (sum('tot') / rs.length).toFixed(2) : '0.00', bestNight: mx('tot') }); });""", 1)
assert 'const XS' in _c
_k = _c.find('const XS'); _head, _tail = _c[:_c.find('\n', _k + 600) if False else _k], _c[_k:]
_tail = _tail.replace('ST[p]', 'XS[p]').replace('L.nights.forEach', 'NN.forEach').replace('L.nights.filter', 'NN.filter').replace('L.flairCounts ? (L.flairCounts[p] || 0) :', '!MET && L.flairCounts ? (L.flairCounts[p] || 0) :')
_tail = _tail.replace("if (!MET) { XS[p] = XS[p]; return; }", "if (!MET) { XS[p] = ST[p]; return; }").replace("XS[p] = Object.assign({}, XS[p],", "XS[p] = Object.assign({}, ST[p],")
s = s[:_i] + _head + _tail + s[_j:]
rep('<div style="display:flex;flex-direction:column;gap:14px;max-width:760px;width:100%;margin:0 auto">${cmp}</div>${rivalsHTML()}',
    r"""<div class="cmpm" role="group" aria-label="Which weeks to compare"><button type="button" data-cmpm="all" aria-pressed="${!MET}">All weeks</button><button type="button" data-cmpm="met" aria-pressed="${MET}">Both played <i>${NM}</i></button></div>
${MET ? (() => { let wa2 = 0, wb2 = 0; NN.forEach(n => { const ra = n.r.find(r => r.p === a), rb = n.r.find(r => r.p === b); if (+ra.f < +rb.f) wa2++; else if (+rb.f < +ra.f) wb2++; }); return `<p class="cmpm-s">${NM ? `In their ${NM} shared week${NM > 1 ? 's' : ''}, ${esc(a)} finished higher ${wa2} time${wa2 === 1 ? '' : 's'} and ${esc(b)} ${wb2}${NM - wa2 - wb2 ? `, with ${NM - wa2 - wb2} level` : ''}.` : `${esc(a)} and ${esc(b)} haven't played the same week yet.`}</p>`; })() : ''}
<div style="display:flex;flex-direction:column;gap:14px;max-width:760px;width:100%;margin:0 auto">${cmp}</div>${rivalsHTML()}""")
rep("  let wa = 0, wb = 0;\n  const cmp = rows.map", "  if (MET) rows = rows.filter(r => r[0] !== 'Weeks played');\n  let wa = 0, wb = 0;\n  const cmp = rows.map")
rep("</style>", """.cmpm{display:flex;gap:4px;align-self:center;padding:4px;border-radius:99px;background:#0f1217;border:1px solid #2a303b;max-width:100%}
.cmpm button{all:unset;box-sizing:border-box;cursor:pointer;padding:9px 16px;border-radius:99px;font:700 13px/1.1 Inter,sans-serif;color:#aab0bc;text-align:center}
.cmpm button i{font-style:normal;display:inline-block;margin-left:6px;padding:2px 7px;border-radius:99px;background:#1f242e;color:#cfd4dd;font-size:11px}
.cmpm button[aria-pressed=true]{background:var(--acc);color:var(--acc-ink,#0b0e14)}
.cmpm button[aria-pressed=true] i{background:rgba(0,0,0,.18);color:inherit}
.cmpm-s{margin:-14px auto 0;max-width:620px;text-align:center;font:500 14px/1.5 Inter,sans-serif;color:#cfd4dd}
@media(max-width:640px){.cmpm button{padding:8px 11px;font-size:12px}}
</style>""")
rep("document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.rvl-g i[data-rv-a]'))",
    "document.addEventListener('click', e => { const m = e.target.closest('[data-cmpm]'); if (!m) return; S.met = m.dataset.cmpm === 'met'; render(); });\ndocument.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.rvl-g i[data-rv-a]'))")


# ---- Player pages + links to everything (owner request 5 Dec 2026) ----
_D = os.path.dirname(os.path.abspath(__file__))
_pjs = open(os.path.join(_D, 'player_page.js'), encoding='utf-8').read()
_pcss = open(os.path.join(_D, 'player_page.css'), encoding='utf-8').read()
rep('/* ---------- router ---------- */', _pjs + '\n/* ---------- router ---------- */')
rep('const PAGES = { home, deck, nights, compare, archive, rules };', 'const PAGES = { home, deck, nights, compare, archive, rules, player: playerPage };')
rep("let key = PAGES[location.hash.slice(1)] ? location.hash.slice(1) : 'home';",
    "const HK = decodeURIComponent(location.hash.slice(1)); let key = HK !== 'player' && PAGES[HK] ? HK : /^player\\//.test(HK) ? 'player' : /^week-\\d+$/.test(HK) ? 'nights' : /^compare\\/.+-v-.+$/.test(HK) ? 'compare' : 'home';\n  if (window.__hk !== HK) { window.__hk = HK; if (/^week-\\d+$/.test(HK)) { const wi = L.nights.findIndex(n => n.n === +HK.slice(5)); if (wi > -1) S.night = wi; }\n  if (/^compare\\//.test(HK)) { const ab = HK.slice(8).split('-v-'); if (ab.length === 2) { S.a = ab[0]; S.b = ab[1]; } } }")
rep("a.classList.toggle('on', a.getAttribute('href') === '#' + (key === 'archive' ? 'nights' : key))",
    "a.classList.toggle('on', a.getAttribute('href') === '#' + (key === 'archive' ? 'nights' : key === 'player' ? 'deck' : key))")
# pop-ups: card only, flippable, plus a Full career button
rep("""<div class="pull-h">${ghost ? 'Not played this season' : 'Tap the card to flip it'}</div></div>${careerPanel(p)}</div>`;""",
    """<div class="pull-h">${ghost ? 'Not played this season' : 'Tap the card to flip it'}</div></div></div>`;""")
rep("if (!e.target.closest('.pull-c,.ppanel')) close();", "if (!e.target.closest('.pull-c,.ppanel,.full-btn')) close();")
rep("""<button class="btn" id="mclose" style="background:#14161C">Close</button></div>${playerPanel(p)}</div></div>`;""",
    """${fullBtn(p)}<button class="btn" id="mclose" style="background:#14161C">Close</button></div></div></div>`;""")
assert s.count('</style>') == 1
s = s.replace('</style>', '\n/* player pages */\n' + _pcss + '\n</style>', 1)

_sjs = open(os.path.join(_D, 'hand.js'), encoding='utf-8').read() + '\n' + open(os.path.join(_D, 'hero_phone.js'), encoding='utf-8').read() + '\n' + open(os.path.join(_D, 'share_week.js'), encoding='utf-8').read()
_scss_hand = open(os.path.join(_D, 'hand.css'), encoding='utf-8').read()
_scss = open(os.path.join(_D, 'share_week.css'), encoding='utf-8').read()
rep('/* ---------- router ---------- */', _sjs + '\n/* ---------- router ---------- */')
rep('const PAGES = { home, deck, nights, compare, archive, rules, player: playerPage };', 'const PAGES = { home, deck, nights: () => nights() + seasonExtras(), compare, archive, rules, player: playerPage };')
rep('<meta property="og:image" content="https://baddarts.club/assets/og.jpg">', '<meta property="og:image" content="https://eddiecreates.github.io/bdc-assets/og/latest.jpg">')
# Home: one-line write-up + Read the full week + Share the week; race, power and records move to Results
_SHARE_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 13v6h14v-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
rep("""${last.report ? `<p style="margin:0;font-size:16px;line-height:1.65;color:var(--soft);max-width:600px;white-space:pre-line">${esc(last.report)}</p>` : ''}""",
    """${last.report ? `<div class="hx-lede">${esc(firstLine(last.report))}</div>` : ''}<div class="hx-act"><button type="button" class="btn share-wk" data-share-week="${last.n}">""" + _SHARE_SVG + """Share the week</button><a class="btn hx-read" href="#week-${last.n}">Read the full week</a></div>""")
_a = s.index('<section class="box" style="padding:24px"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;align-items:baseline"><div><h2 class="pg-t wk-t">The race</h2>')
_b = s.index('</section>', s.index('Season records', _a)) + len('</section>')
s = s[:_a] + s[_b:]
rep("if (key === 'home' && N && !FIN) { drawRace(); countUp(); } else if (FIN) countUp();", "if (key === 'home' && N && !FIN) { countUp(); } else if (FIN) countUp(); if (key === 'nights' && N && document.getElementById('race')) drawRace(); if (key === 'nights' && N && L.nights[S.night]) { const wh = '#week-' + L.nights[S.night].n; if (location.hash !== wh) { history.replaceState(null, '', wh); window.__hk = wh.slice(1); } } if (FIN && seasonDone() && !document.querySelector('.swr-pick')) { const ap = document.getElementById('app'), f0 = ap.firstElementChild, at = f0 && f0.classList.contains('stack') && f0.firstElementChild ? f0.firstElementChild : f0; if (at) at.insertAdjacentHTML('afterend', wrappedPicker()); } { const WH = decodeURIComponent(location.hash.slice(1)); if (/^wrapped\\//.test(WH)) setTimeout(() => openWrapped(WH.slice(8)), 60); }")
s = s.replace('</style>', '\n/* share + home */\n' + _scss + '\n' + _scss_hand + '\n</style>', 1)

_xjs = open(os.path.join(_D, 'site_extras.js'), encoding='utf-8').read()
_xcss = open(os.path.join(_D, 'site_extras.css'), encoding='utf-8').read()
rep('/* ---------- router ---------- */', _xjs + '\n/* ---------- router ---------- */')
rep('<div style="flex:999 1 640px;display:flex;flex-direction:column;gap:24px">', '<div style="flex:999 1 640px;display:flex;flex-direction:column;gap:24px">${weekPicker(sel)}')
rep('<div class="box" style="overflow-x:auto"><div style="padding:16px 18px;display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:baseline"><h2 style="font-size:20px">Table after week ${cur.n}</h2>',
    '<div class="box" style="overflow-x:auto"><div style="padding:16px 18px;display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:baseline"><h2 style="font-size:20px">Table after week ${cur.n}</h2>')
rep('<div class="lbl" style="letter-spacing:.08em;font-weight:600">GAMES</div><div class="gms">', '<div class="lbl" style="letter-spacing:.08em;font-weight:600">How the week went</div><div class="gms gms-flow">')
rep('<h1 class="pg-t pg-deck">Rules</h1>', '<h1 class="pg-t pg-deck">Rules</h1>${rulesGraphic()}${attRules()}')
rep('<div class="dk-act"><span>Pick a card to pull it out and see that player\'s whole career.</span></div>', '')
rep("const sl = src.closest('.sl'), r = src.getBoundingClientRect(), W = innerWidth < 560 ? Math.min(230, innerWidth - 120) : Math.min(320, innerWidth - 60);", "const sl = src.closest('.sl'), r = src.getBoundingClientRect(), W = Math.round(innerWidth < 560 ? Math.min(345, innerWidth - 40, (innerHeight - 170) / 1.4) : Math.min(480, innerWidth - 60, (innerHeight - 150) / 1.4));")
rep(": cardHTML(cardOf(p), W)}</div><div class=\"pull-h\">", ": cardHTML(cardOf(p), W).replace(/-card\\.webp/g, '-card.jpg')}</div><div class=\"pull-h\">")
rep('<div class="sl-tag"><span>#${i + 1}</span><b>${ST[p].pts} pts</b></div></div>`)', '<div class="sl-tag sl-tag3"><span>#${i + 1}</span><a class="sl-full" href="${playerHref(p)}">Full career</a><b>${ST[p].pts} pts</b></div></div>`)')
rep('Not played this season</b></div></div>`));', 'Not played this season</b></div><a class="sl-full" href="${playerHref(p)}">Full career</a></div>`));')
rep('function seasonRecs() {', 'function seasonRecs0() {')
rep('/* ---------- router ---------- */', SEASONRECS9 + '\n/* ---------- router ---------- */')
rep('/* ---------- router ---------- */', open(os.path.join(_D, 'fanscroll.js'), encoding='utf-8').read() + '\n/* ---------- router ---------- */')
rep('/* ---------- router ---------- */', open(os.path.join(_D, 'deck_extras.js'), encoding='utf-8').read() + '\n/* ---------- router ---------- */')
rep('/* ---------- router ---------- */', open(os.path.join(_D, 'edits.js'), encoding='utf-8').read() + '\n/* ---------- router ---------- */')
rep('<div class="tks wst">${weekStickers(last)}</div>\n</div>\n<div class="hero-c hero-', '<div class="tks wst"><div class="wst-card">${cardHTML(Object.assign(cardOf(winner), { sub: `Week ${last.n} winner` }), 140, { pop: true })}</div>${weekStickers(last)}</div>\n</div>\n<div class="hero-c hero-')
rep("cw = innerWidth < 560 ? 92 : 120;", "cw = innerWidth < 560 ? 84 : innerWidth >= 1100 ? 98 : 108;")
rep("const VW = box.clientWidth > 760 ? Math.round(290 * Math.min(4, box.clientWidth / 300)) : 620,", "const RZ = S.raceZ || 1, BOT = Math.round(60 + 200 * RZ), MID = Math.round(60 + 100 * RZ), VW = box.clientWidth > 760 ? Math.round(290 * Math.min(4, box.clientWidth / 300)) : 620,")
rep("Y = v => 260 - (v - minY) / (maxY - minY) * 200;", "Y = v => BOT - (v - minY) / (maxY - minY) * (BOT - 60);")
rep('<text x="${X(i)}" y="282" fill="#7E8593" font-size="11" text-anchor="middle">W${n.n}</text>', '<text x="${X(i)}" y="${BOT + 22}" fill="#7E8593" font-size="11" text-anchor="middle">W${n.n}</text>')
rep('x="${X(i) - step / 2}" y="30" width="${step}" height="240" fill="transparent"', 'x="${X(i) - step / 2}" y="30" width="${step}" height="${BOT - 20}" fill="transparent"')
rep('<svg viewBox="0 0 ${VW} 290" role="img"', '<svg viewBox="0 0 ${VW} ${BOT + 30}" role="img"')
rep('<line x1="40" y1="260" x2="${VW - 20}" y2="260" stroke="#262B35"/><line x1="40" y1="160" x2="${VW - 20}" y2="160" stroke="#1A1E26"/>', '<line x1="40" y1="${BOT}" x2="${VW - 20}" y2="${BOT}" stroke="#262B35"/><line x1="40" y1="${MID}" x2="${VW - 20}" y2="${MID}" stroke="#1A1E26"/>')
rep('<text x="8" y="264" fill="#7E8593" font-size="11">${minY}</text><text x="8" y="164" fill="#7E8593" font-size="11">', '<text x="8" y="${BOT + 4}" fill="#7E8593" font-size="11">${minY}</text><text x="8" y="${MID + 4}" fill="#7E8593" font-size="11">')
rep('<line id="hl" x1="0" y1="40" x2="0" y2="260"', '<line id="hl" x1="0" y1="40" x2="0" y2="${BOT}"')
# Peak power moves from Hall of fame to This season, under the power table; tabs go This season, Trophy room, Hall of fame
_pa = "${S.av === 'trophy' ? '' : (() => { const seen = new Set(), pk = Object.keys(PWR)"
_pi = s.index(_pa); _pj = s.index('(() => {', _pi); _pb = s.index('{', _pj); _dep = 0
for _q in range(_pb, len(s)):
    if s[_q] == '{': _dep += 1
    elif s[_q] == '}':
        _dep -= 1
        if _dep == 0: _pe = _q; break
assert s[_pe:_pe + 5] == '})()}'
_body = s[_pb + 1:_pe]
s = s[:_pi] + s[_pe + 5:]
rep('/* ---------- router ---------- */', 'function peakPowerHTML() {' + _body + '}\n/* ---------- router ---------- */')
rep("${N ? b('season', 'This season') : ''}${b('hof', 'Hall of fame')}${b('trophy', 'Trophy room')}", "${N ? b('season', 'This season') : ''}${b('trophy', 'Trophy room')}${b('hof', 'Hall of fame')}")

rep('<span class="n">${esc(s.name)}${mv}${pwrChg(s.name, N - 1)}</span>', '<span class="n">${esc(s.name)}${attTags(s.name)}${mv}${pwrChg(s.name, N - 1)}</span>')
rep('const list = L.nights.map((n, i) => ({ n, i })).reverse(), shown = S.all ? list : list.slice(0, 10);', 'const list = L.nights.map((n, i) => ({ n, i })).reverse(), shown = list;')
rep('<div style="display:flex;flex-wrap:wrap;gap:32px;align-items:flex-start">\n<aside class="wk-nav"', '<div style="display:flex;flex-wrap:wrap;gap:32px;align-items:stretch">\n<aside class="wk-nav"')
rep('<div class="box" style="overflow-x:auto"><div style="padding:16px 18px', '</div></div><div class="wk-full"><div class="box" style="overflow-x:auto"><div style="padding:16px 18px')
rep('Next week</button></div>\n</div></div>`;', 'Next week</button></div></div>`;')
s = s.replace('</style>', '\n/* site extras */\n' + _xcss + '\n</style>', 1)

_wjs = open(os.path.join(_D, 'wrapped.js'), encoding='utf-8').read()
_wcss = open(os.path.join(_D, 'wrapped.css'), encoding='utf-8').read()
rep('/* ---------- router ---------- */', _wjs + '\n/* ---------- router ---------- */')
s = s.replace('</style>', '\n/* wrapped */\n' + _wcss + '\n</style>', 1)


# ---- Less-AI pass + bug fixes (owner approved 5 Dec 2026) ----
import re as _re
_KEEP = ('pc-', 'pcard', 'stk', 'bdc-bad', 'ws-', '.tk', 'pq-', 'cz-', 'hof', 'plq', 'rosette')
def _calm(m):
    sel, body = m.group(1), m.group(2)
    if 'text-transform:uppercase' not in body or any(k in sel for k in _KEEP):
        return m.group(0)
    body = _re.sub(r'letter-spacing:\s*([.\d]+)em', lambda x: 'letter-spacing:.02em' if float(x.group(1)) >= .05 else x.group(0), body)
    return sel + '{' + body + '}'
s = _re.sub(r'([^{}]{1,300})\{([^{}]*)\}', _calm, s)
for _old in ['transform .3s cubic-bezier(.2,.9,.3,1.2)', 'animation:fly .45s cubic-bezier(.2,.9,.3,1.2)',
             'transform .45s cubic-bezier(.2,.9,.3,1.2)', 'transform .22s cubic-bezier(.2,.9,.3,1.3)']:
    s = s.replace(_old, _old.split('cubic-bezier')[0] + 'cubic-bezier(.16,1,.3,1)')
_e = 'cubic-bezier(.25,.8,.25,1)'
s = s.replace('.hd,.bdc-r,.bdc-bad{transition:all .65s ' + _e + '}',
  '.hd,.bdc-r,.bdc-bad{transition:' + ','.join(f'{k} .65s {_e}' for k in ['transform','opacity','font-size','padding','height','margin']) + '}')
# Results tidy (owner, 5 Dec 2026): one week picker (the number grid), no Table after week (Season stats has Pos + movement)
_a = s.index('<aside class="wk-nav"'); _b = s.index('</aside>\n', _a) + len('</aside>\n'); s = s[:_a] + s[_b:]
_a = s.index('<div class="wk-full"><div class="box" style="overflow-x:auto">'); _b = s.index('</table></div>\n', _a) + len('</table></div>\n')
assert 'Table after week' in s[_a:_b]; s = s[:_a] + '<div class="wk-full">' + s[_b:]
rep("document.getElementById('allw').onclick = ", "const _aw = document.getElementById('allw'); if (_aw) _aw.onclick = ")
# Compare (owner, 5 Dec 2026): cards ~40% bigger on desktop, a big stats scoreboard in the middle
rep("const cw = innerWidth < 420 ? 150 : 180;", "const cw = innerWidth < 420 ? 150 : innerWidth < 761 ? 180 : innerWidth < 1100 ? 220 : 252;")
rep("""<div class="sc" style="display:flex;flex-direction:column;align-items:center;gap:8px"><div style="font-family:Kanit,sans-serif;font-weight:900;font-style:italic;font-size:44px;line-height:1;color:#3A404C">VS</div><div style="padding:6px 12px;border-radius:999px;background:#1A1E26;font-size:13px;color:#CFD5DF;text-align:center">${verdict}</div></div>""",
    """<div class="sc-big"><div class="sc-k">Stats won</div><div class="sc-b"><b class="${wa >= wb ? 'on' : ''}">${wa}</b><i>–</i><b class="${wb >= wa ? 'on' : ''}">${wb}</b></div></div>""")
s = s.replace('</style>', """.sc-big{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center}
.sc-k{font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:14px;text-transform:uppercase;color:var(--muted)}
.sc-b{display:flex;align-items:center;gap:14px;font-family:Kanit,sans-serif;font-weight:900;font-style:italic;font-size:clamp(56px,7vw,96px);line-height:.9}
.sc-b b{color:#5B6270}.sc-b b.on{color:var(--acc)}.sc-b i{font-style:normal;color:#3A404C;font-size:.6em}
.sc-l{font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:20px;text-transform:uppercase;color:var(--ink);display:flex;flex-direction:column;gap:2px}.sc-l small{font-family:Inter,sans-serif;font-weight:500;font-size:13px;text-transform:none;color:var(--muted)}
@media(max-width:760px){.sc-b{font-size:56px}.sc-big{gap:6px}.riv .sc-big{grid-column:1/-1;order:-1}}
</style>""", 1)
# Results (owner, 5 Dec 2026): the week winner's card beside the write-up; week numbers centred
rep('<div style="display:flex;flex-direction:column;gap:14px"><div style="display:flex;flex-wrap:wrap;gap:8px"><span class="chip">Week ${cur.n}</span>',
    '<div class="rs-top" style="display:flex;flex-direction:column;gap:14px"><div style="display:flex;flex-wrap:wrap;gap:8px"><span class="chip">Week ${cur.n}</span>')
rep("white-space:pre-line\">${esc(cur.report)}</p>` : ''}</div>",
    "white-space:pre-line\">${esc(cur.report)}</p>` : ''}${(() => { const w = (cur.r.find(r => r.f === 1) || {}).p; return w && innerWidth > 1000 ? `<div class=\"rs-card\">${cardHTML(Object.assign(cardOf(w), { sub: `Week ${cur.n} winner` }), Math.round(Math.min(340, Math.max(250, innerWidth * .2))), { pop: true, delay: 120 })}</div>` : ''; })()}</div>")
s = s.replace('</style>', """@media(min-width:1001px){.rs-top:has(.rs-card){display:grid!important;grid-template-columns:minmax(0,1fr) auto;column-gap:48px;align-items:start}
.rs-top>*{grid-column:1}.rs-top>.rs-card{grid-column:2;grid-row:1/span 4;align-self:start;transform:rotate(2deg);margin-top:8px}}
@media(min-width:761px){.wkp{justify-content:center}}
</style>""", 1)
# Phone Home big title (owner, 5 Dec 2026): clears Safari's top bar, folds to the small header on scroll
rep('/* ---------- router ---------- */', open(os.path.join(_D, 'bigtitle.js'), encoding='utf-8').read() + '\n/* ---------- router ---------- */')
s = s.replace('</style>', """@media(max-width:760px){
body.at-home:not(.mini) .hd{padding-top:20px;padding-bottom:12px}
body.at-home:not(.mini) .bdc-bad{font-size:42px}
body.at-home:not(.mini) .bdc-dc{font-size:36px}
body.at-home:not(.mini) .bdc-sub{font-size:12px;max-width:none}
body.at-home:not(.mini) .bdc-r{max-height:120px}
/* everything centred on phones (owner, 5 Dec 2026) */
header .hd{justify-content:center!important}header .brand{flex:none!important;justify-content:center;margin:0 auto}header .bdc{justify-content:center}
.mini header .bdc-r{margin-left:0!important}
#app .hero-x .hero-k{text-align:center!important;justify-content:center}
#app .hero-x .hero-w{justify-content:center!important;margin-inline:auto}
#app .hero-x .hx-lede,#app .hero-x .hx-lede p{text-align:center!important;margin-inline:auto}
#app .hero-x .hx-lede .rmore{margin-inline:auto!important;display:flex}
#app .hero-x .hx-act{justify-content:center!important}
body.at-home #app .pg-t{text-align:center;display:block!important;width:100%;margin-inline:auto}body.at-home #app .pg-t::before{left:50%;transform:translateX(-50%)}
body.at-home #app .lt-t .kick,body.at-home #app .wk-hd,body.at-home #app .wk-hd .kick{text-align:center!important;justify-content:center!important;align-items:center}
body.at-home #app .wk-hd{flex-direction:column}body.at-home main{padding-top:6px!important}#app .hero-x>.hero-k{height:0!important;overflow:hidden!important;visibility:hidden;margin:0 0 -12px!important}#app .hero-x{row-gap:12px!important}#app .hero-x>.hero-k,#app .hero-x>.hero-w{margin-bottom:0!important}#app .hero-x>.hx-act{margin-bottom:4px!important}#app .hero-x .hx-lede p{margin-bottom:0!important}body.at-home #app .lt-t .kick,body.at-home #app .wk-hd .kick{align-self:center!important;margin-left:0!important}body.at-home #app .lt-t>.pg-t{align-self:stretch}
}
</style>""", 1)
# Trim (owner, 5 Dec 2026): drop info the page already shows
_a = s.index('<div class="hl3" aria-hidden="true">'); _b = s.index('</div>', _a) + 6; s = s[:_a] + s[_b:]
_a = s.index('<div class="hb-tag">'); _b = s.index('</div>', _a) + 6; s = s[:_a] + s[_b:]
rep('<span class="chip">Week ${cur.n}</span><span class="chip">${cur.r.length} players</span>', '')
rep("""<div class="kick">Week <b>${n.n}</b> · ${n.r.some(r => r.vd) ? 'the verdicts' : 'the points'}</div>""", """${title ? '' : `<div class="kick">Week <b>${n.n}</b> · ${n.r.some(r => r.vd) ? 'the verdicts' : 'the points'}</div>`}""")
rep("""<div class="kick" style="margin-top:10px">Arrows show movement since last week. Tap a column to sort; the top of each column is highlighted.</div>""", '')
rep("`Tap the chart to see the ${PW ? 'power ratings' : 'points'} each week. Tap a name to see just them, tap more to compare.` : `Hover the chart to see the ${PW ? 'power ratings' : 'points'} each week. Click a name to see just them, click more to compare.`", "'' : ''")
rep('<small>Chance of finishing above the other when both play, from their power ratings</small>', '')
_a = s.index('<h3>Who owns who</h3><p class="rvl-ws">') + len('<h3>Who owns who</h3>'); _b = s.index('</p>', _a) + 4; s = s[:_a] + s[_b:]
rep('<p>${say}</p><button type="button" class="rvl-go"', '<button type="button" class="rvl-go"')
rep("""${ghost ? 'Not played this season' : 'Tap the card to flip it'}""", """${ghost ? 'Not played this season' : ''}""", 2)
rep("</section>${i === 0 ? pts : ''}`).join('')", "</section>`).join('')")  # Rules: the points graphic at the top already shows the points
# Opened card (owner, 5 Dec 2026): press and drag to tilt, page behind blurred and locked
rep('/* ---------- router ---------- */', open(os.path.join(_D, 'cardgrab.js'), encoding='utf-8').read() + '\n/* ---------- router ---------- */')
s = s.replace('</style>', open(os.path.join(_D, 'cardgrab.css'), encoding='utf-8').read() + '\n</style>', 1)
_css = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lessai.css'), encoding='utf-8').read()
assert s.count('</style>') == 1
s = s.replace('</style>', '\n/* lessai */\n' + _css + '\n</style>', 1)

# ---------- trophies awarded by hand (BDC_MANUAL_TROPHIES in deck_extras.js) ----------
rep("  Object.keys(st).forEach(p => { const s = st[p], pr = {", "  if (typeof BDC_MANUAL_TROPHIES !== 'undefined') BDC_MANUAL_TROPHIES.forEach(m => { const s = gp(m.p); if (!s.got[m.id]) s.got[m.id] = m.when; });\n  Object.keys(st).forEach(p => { const s = st[p], pr = {")
# ---------- Easy trophies for the part-timers: Debut, Regular, Ten points, First podium (6 Dec) ----------
rep("['iron15', 'Iron man III', 'Play 15 weeks in a row', 'iron']];", "['iron15', 'Iron man III', 'Play 15 weeks in a row', 'iron'], ['debut', 'Debut', 'Play your first week', 'dart'], ['reg3', 'Regular', 'Play 3 weeks in a season', 'iron'], ['ten', 'Ten points', 'Score 10 points in your career', 'dart'], ['pod1', 'First podium', 'Finish top 3 for the first time', 'dart']];")
rep("if (r.f === 1) { run[p] = (run[p] || 0) + 1; un('first'); }", "un('debut'); if (r.f <= 3) un('pod1'); s.cp = (s.cp || 0) + (r.tot || 0); if (s.cp >= 10) un('ten'); (s.ws = s.ws || {})[se.label] = (s.ws[se.label] || 0) + 1; if (s.ws[se.label] >= 3) un('reg3');\n        if (r.f === 1) { run[p] = (run[p] || 0) + 1; un('first'); }")
rep("var SW = { forge:", "var SW = { slate: 'linear-gradient(180deg,#4a5057,#25292e)', mat: 'radial-gradient(circle,#c89a6c,#8a5e36)', tint: 'radial-gradient(circle,#d29a78,#6b4430)', forge:")
# ---------- Home: graph, stats and power panels replace Everyone's week (verdicts live on Results via Read the full week) (5 Dec) ----------
rep("${sinceHTML()}${leadTable()}<section>${weekBox(last, true)}</section>", "${sinceHTML()}${leadTable()}${seasonPanels()}")
rep("if (key === 'nights' && N && document.getElementById('race')) drawRace()", "if ((key === 'nights' || key === 'home') && N && document.getElementById('race')) drawRace()")
# ---------- Season records: two featured plaques with photos, the rest as small tiles; no repeated faces (6 Dec) ----------
rep("  const pics = who.map((p, j) =>", "  const feat = /^(Best points per week|Most weeks won)$/.test(r[0]);\n  const pics = !feat ? '' : who.map((p, j) =>")
rep("  const board = who.length ? '' :", "  const board = !feat || who.length ? '' :")
rep('return `<div class="pq rise" style="animation-delay:${300 + i * 70}ms">', 'return `<div class="pq rise${feat ? \' pq-f\' : \' pq-sm\'}" style="animation-delay:${300 + i * 70}ms">')
# ---------- Compare lives inside the Deck, so it leaves the header and the phone tab bar (5 Dec) ----------
rep('<a href="#compare">Compare</a>', '')
_m = _re.search(r'<a href="#compare"><svg.*?</svg>Compare</a>', s, _re.S)
assert _m, 'tabbar compare'
s = s[:_m.start()] + s[_m.end():]

# ---------- Waste: fonts trimmed to the weights the site uses (5 Dec) ----------
import re as _re
_m = _re.search(r'https://fonts\.googleapis\.com/css2\?[^"]+', s)
assert _m, 'font link missing'
s = s.replace(_m.group(0), 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Kanit:ital,wght@0,600;0,800;0,900;1,800;1,900&family=Barlow+Condensed:wght@600;700;800&display=swap')

# ---------- Results: the week's rows get mini cards (owner, 6 Dec): hover grows them, click opens the card
rep('<button class="wr-mini ${tier ? \'mt-\' + tier : \'\'}" data-open', '<button class="wr-mini wr-res ${tier ? \'mt-\' + tier : \'\'}" data-open')

# ---------- names in Season stats, the Power table and Results go straight to the player page (owner, 6 Dec)
rep("const o = e.target.closest('[data-open]'); if (o) { openCard(o.dataset.open); return; }",
    "const o = e.target.closest('[data-open]'); if (o) { if (o.closest('.sts, .pwr, .pk-under, .wkbox')) location.hash = playerHref(o.dataset.open); else openCard(o.dataset.open); return; }")
rep("const r = e.target.closest && e.target.closest('.ltr[data-open],.pwr[data-open]'); if (r) { e.preventDefault(); openCard(r.dataset.open); } });",
    "const r = e.target.closest && e.target.closest('.ltr[data-open],.pwr[data-open]'); if (r) { e.preventDefault(); if (r.classList.contains('pwr')) location.hash = playerHref(r.dataset.open); else openCard(r.dataset.open); } });")
rep('aria-label="Open ${esc(r.p)}\'s card">${IMAGES[r.p]', 'aria-label="${esc(r.p)}: full career">${IMAGES[r.p]')

# desktop winner's card a size up (owner, 6 Dec)
rep("Math.round(Math.min(384, Math.max(264, innerWidth * .248)))", "Math.round(Math.min(440, Math.max(264, innerWidth * .29)))")

# ---------- Peak power (owner, 6 Dec): the record holder's card fills the big panel, and an On the rise column sits in the middle
rep("""<div class="pkp-g"><div class="pkp-top" data-open="${esc(t.p)}"><small>Highest power ever</small><b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>${t.v}</b><span>${esc(t.p)} · Season ${t.s}, week ${t.w}</span></div>""",
    """<div class="pkp-g pkp-3"><div class="pkp-top" data-open="${esc(t.p)}"><div class="pkp-tx"><small>Highest power ever</small><b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>${t.v}</b><span>${esc(t.p)} · Season ${t.s}, week ${t.w}</span></div>${ST[t.p] || IMAGES[t.p] ? `<div class="pkp-card">${cardHTML(cardOf(t.p), 132, { compact: true })}</div>` : ''}</div>${pkRise()}""")
rep('function peakPowerHTML() {', """function pkRise() { if (typeof PWR_WEEKS === 'undefined' || N < 2 || typeof standings === 'undefined') return '';
  const k = Math.min(4, N - 1), key = p => PWR_AKA[p] || p, at = (i, p) => { const o = PWR_WEEKS[i] || {}; return o[key(p)] == null ? 1000 : o[key(p)]; };
  const played = p => L.nights.slice(N - k).some(n => n.r.some(r => r.p === p));
  const ups = standings.map(s => s.name).filter(played).map(p => ({ p, d: Math.round(at(N - 1, p) - at(N - 1 - k, p)), now: Math.round(at(N - 1, p)) })).filter(x => x.d > 0).sort((a, b) => b.d - a.d).slice(0, 3);
  if (!ups.length) return '';
  return `<div class="pkp-rise"><small>On the rise</small><em>Power gained, last ${k} week${k > 1 ? 's' : ''}</em>${ups.map((x, i) => `<div data-open="${esc(x.p)}"><i>${i + 1}</i><span>${esc(x.p)}<em>now ${x.now}</em></span><b>+${x.d}</b></div>`).join('')}</div>`; }
function peakPowerHTML() {""")

# phone Home hero "Poster" (owner, 6 Dec): the old home() becomes home0(); hero_phone.js wraps it
rep('function home() {\n  const winner = last.r.slice()', 'function home0() {\n  const winner = last.r.slice()')

# ---------- signing in, the profile icon and your summary on Home (owner, 7 Dec); styles are me.css, added by mixed.py
rep('/* ---------- router ---------- */', open(os.path.join(_D, 'me.js'), encoding='utf-8').read() + '\n/* ---------- router ---------- */')
rep('  watchCards(); afterRender(key);', "  watchCards(); afterRender(key); meChrome(); if (key === 'home') meHome();")

# ---------- stats (owner, 7 Dec): every 180 counts (two in one week = two); season averages say what they are
rep("t180 = all.filter(r => r.t180 > 0);", "t180 = all.flatMap(r => Array.from({ length: r.t180 || 0 }, () => r));")
rep("const stats = L.full ? [['Season average', s.avg],", "const stats = L.full ? [['Weekly average', s.avg],")
rep("rows = rows.concat([['Season average', p => +XS[p].avg],", "rows = rows.concat([['Average of weekly averages', p => +XS[p].avg],")
rep("return P.length && Math.random() < 1 / 50 ?", "return P.length && Math.random() < 1 / 100 ?")  # shiny: really 1 in 100 per visit; the toast still says 1 in 1000 (owner)
# ---------- ties (owner, 7 Dec): points, then wins, then weeks played (fewer is better, as before), then the higher power rating at that week
rep("return Object.keys(t).map(q => t[q]).sort((a, b) => b.pts - a.pts || b.wins - a.wins || a.played - b.played); };",
    "return Object.keys(t).map(q => t[q]).sort((a, b) => b.pts - a.pts || b.wins - a.wins || a.played - b.played || (window.__pwrAt ? window.__pwrAt(k, b.name) - window.__pwrAt(k, a.name) : 0)); };")
rep("  Object.keys(PWR_AKA).forEach(a => { if (out[PWR_AKA[a]]) out[a] = out[PWR_AKA[a]]; });\n  return out; })();",
    "  Object.keys(PWR_AKA).forEach(a => { if (out[PWR_AKA[a]]) out[a] = out[PWR_AKA[a]]; });\n  return out; })();\n"
    "window.__pwrAt = (k, p) => { const o = PWR_WEEKS[k - 1] || {}, v = o[PWR_AKA[p] || p]; return v == null ? 1000 : v; };\n"
    "{ const tb = tableAt(N), ord = new Map(tb.map((t, i) => [t.name, i])); standings.sort((a, b) => ord.get(a.name) - ord.get(b.name)); standings.forEach((x, i) => x.rank = i + 1); }  /* the table was made before the ratings existed: settle exact ties now */")

# ---------- week links carry the season: #season-2/week-8; old #week-8 links mean Season 1 (owner, 7 Dec) -- links.js
rep('/* ---------- router ---------- */', open(os.path.join(_D, 'links.js'), encoding='utf-8').read() + '\n/* ---------- router ---------- */')
rep("const HK = decodeURIComponent(location.hash.slice(1)); let key = HK !== 'player' && PAGES[HK] ? HK : /^player\\//.test(HK) ? 'player' :",
    "const HK = wkNorm(decodeURIComponent(location.hash.slice(1))); let key = HK !== 'player' && PAGES[HK] ? HK : /^player\\//.test(HK) ? 'player' : /^past\\/\\d+\\/\\d+$/.test(HK) ? 'past' :")
rep("if (!N && key !== 'archive' && key !== 'rules') key = 'home';", "if (!N && key !== 'archive' && key !== 'rules' && key !== 'past') key = 'home';")
rep("const PAGES = { home, deck, nights: () => nights() + seasonExtras(), compare, archive, rules, player: playerPage };",
    "const PAGES = { home, deck, nights: () => nights() + seasonExtras(), compare, archive, rules, player: playerPage, past: pastWeek };")
rep("a.getAttribute('href') === '#' + (key === 'archive' ? 'nights' : key === 'player' ? 'deck' : key)",
    "a.getAttribute('href') === '#' + (key === 'archive' || key === 'past' ? 'nights' : key === 'player' ? 'deck' : key)")
rep("const wh = '#week-' + L.nights[S.night].n; if (location.hash !== wh) { history.replaceState(null, '', wh); window.__hk = wh.slice(1); }",
    "const wh = wkHash(L.nights[S.night].n); if (decodeURIComponent(location.hash) !== wh) { history.replaceState(null, '', wh); window.__hk = wkNorm(wh.slice(1)); }")
rep('<a class="btn hx-read" href="#week-${last.n}">', '<a class="btn hx-read" href="${wkHash(last.n)}">')

# ---------- Club tab: Rules, Trophy room, Hall of fame; trophy list; player Trophies panel (owner, 7 Dec) -- club.js
rep('function rvSeg(key) {', 'function rvSeg0(key) {')
rep('function trophyRoom() {', 'function trophyRoom0() {')
rep('function medalStrip(p) {', 'function medalStrip0(p) {')
rep('/* ---------- router ---------- */', open(os.path.join(_D, 'club.js'), encoding='utf-8').read() + '\n/* ---------- router ---------- */')
rep('<h1 class="pg-t pg-deck">Rules</h1>${rulesGraphic()}', '${clubSeg(\'rules\')}<h1 class="pg-t pg-deck">Rules</h1>${rulesGraphic()}')
rep("a.getAttribute('href') === '#' + (key === 'archive' || key === 'past' ? 'nights'", "a.getAttribute('href') === '#' + (key === 'archive' ? 'rules' : key === 'past' ? 'nights'")
rep('<a href="#rules">Rules</a>', '<a href="#rules">Club</a>')
_m = _re.search(r'<a href="#rules"><svg.*?</svg>Rules</a>', s, _re.S)
assert _m, 'tabbar rules'
s = s[:_m.start()] + '<a href="#rules"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5v1a3 3 0 0 0 3 3M16 6h3v1a3 3 0 0 1-3 3M12 13v4M8.5 20h7M10 17h4"/></svg>Club</a>' + s[_m.end():]
rep("  if (!N) { const a = (L.archive || []).slice()", "  if (!N && !preseasonTime()) { const a = (L.archive || []).slice()")  # finished season on Home until the 1st of the new season's month
rep("""<a href="#archive" class="btn" style="margin-top:10px;background:var(--acc);color:var(--acc-ink);border:0;font-weight:600">Look back at ${esc(prev[0] || 'past seasons')}</a>""",
    """<a href="#archive" class="btn me-go" style="margin-top:10px;font-weight:600">Look back at ${esc((s => s ? (s.no === 1 ? 'GGPWDC' : s.key) : 'past seasons')(lastSeasonF()))}</a>""")  # countdown: look back at the season that just finished

# ---------- season over: the Deck puts the top 3 on a podium above the binder (2 1 3), everyone else stays inside (owner, 7 Dec)
rep("""  const pad = (3 - sleeves.length % 3) % 3;""", """  const over = !!(L.total && N >= L.total), podium = over ? [1, 0, 2].filter(i => order[i]).map(i => `<div class="dk-pc dk-p${i + 1}" data-p="${esc(order[i])}"><div class="dk-pm">${['1st', '2nd', '3rd'][i]}</div>${cardHTML(cardOf(order[i]), cw < 160 ? (i === 0 ? cw : Math.round(cw * .76)) : (i === 0 ? Math.round(cw * 1.25) : cw))}<div class="sl-tag sl-tag3"><span>#${i + 1}</span><a class="sl-full" href="${playerHref(order[i])}">Full career</a><b>${ST[order[i]].pts} pts</b></div></div>`).join('') : '';
  if (over) sleeves.splice(0, Math.min(3, order.length));
  const pad = (3 - sleeves.length % 3) % 3;""")
rep("""<h1 class="pg-t pg-deck">The Deck</h1>
<div class="binder" """, """<h1 class="pg-t pg-deck">The Deck</h1>${podium ? `<div class="dk-pod" style="--cw:${cw}px">${podium}</div>` : ''}
<div class="binder" """)

# ---------- Club opens on the Trophy room (#club); order Trophy room, Hall of fame, Rules; countdown menus: Home, Club, You (owner, 7 Dec)
rep('<a href="#rules">Club</a>', '<a href="#club">Club</a>')
rep('<a href="#rules"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4h8v5', '<a href="#club"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4h8v5')
rep("a.getAttribute('href') === '#' + (key === 'archive' ? 'rules' : key === 'past' ? 'nights'", "a.getAttribute('href') === '#' + (key === 'archive' || key === 'rules' ? 'club' : key === 'past' ? 'nights'")
rep("a.style.display = ['#home', '#nights', '#rules'].indexOf(a.getAttribute('href')) > -1 ? '' : 'none';", "a.style.display = ['#home', '#club'].indexOf(a.getAttribute('href')) > -1 || a.id === 'tb-me' ? '' : 'none';")
rep("if (!N && key !== 'archive' && key !== 'rules' && key !== 'past') key = 'home';", "if (!N && key !== 'archive' && key !== 'rules' && key !== 'past' && key !== 'player') key = 'home';")

# ---------- My page always works; between seasons it leads with your last season and what carries over (owner, 7 Dec) -- me.js plpBetween
rep("<div class=\"plp-c\">${card}</div><div class=\"pull-h\">${ghost ? 'Not played this season' : ''}</div>", "<div class=\"plp-c\">${card}</div><div class=\"pull-h\">${ghost ? (N ? 'Not played this season' : (L.start ? 'New season starts ' + esc(L.start) : '')) : ''}</div>")
rep("${!ghost && seasonDone() ? `<a class=\"btn share-wk wrap-btn\" href=\"#wrapped/${encodeURIComponent(p)}\">Season wrapped</a>` : ''}</div>${careerPanel(p)}</div>",
    "</div><div class=\"plp-r\">${plpBetween(p)}${careerPanel(p)}</div></div>")

# ---------- countdown screen: a live days / hours / mins / secs clock (owner, 7 Dec) -- links.js cdHTML/cdTick
rep("""Season starts<br><span class="wk">${esc(L.start || 'soon')}</span></h1>""", """Season starts<br><span class="wk">${esc(L.start || 'soon')}</span></h1>${cdHTML()}""")
rep("  watchCards(); afterRender(key); meChrome();", "  watchCards(); afterRender(key); meChrome(); cdTick();")

# ---------- write-ups as one drop-down (club.js writeUps); countdown player pages: "Ready for week 1" instead of Player missing
rep("function writeUps(h) {\n  const ws = (h.nights || []).filter(n => n.report || (n.r || []).some(r => r.vd)).slice().sort((a, b) => b.n - a.n);\n  if (!ws.length) return '';\n  const one = n => `<details class=\"wu\">", "function writeUps0(h) {\n  const ws = (h.nights || []).filter(n => n.report || (n.r || []).some(r => r.vd)).slice().sort((a, b) => b.n - a.n);\n  if (!ws.length) return '';\n  const one = n => `<details class=\"wu\">")
rep("const card = ghost ? `<div class=\"gh-card\" style=\"width:${W}px;height:${Math.round(W * 1.4)}px;font-size:${(W / 21).toFixed(1)}px\">${posterHTML(p)}</div>`",
    "const card = ghost ? `<div class=\"gh-card\" style=\"width:${W}px;height:${Math.round(W * 1.4)}px;font-size:${(W / 21).toFixed(1)}px\">${N ? posterHTML(p) : posterHTML(p).replace('class=\"ghc\"', 'class=\"ghc ghc-soon\"').replace('Player missing', 'Ready for week 1')}</div>`")

# ---------- 7 Dec (2): YOU won it, Look back opens that season, Deck "You" tag, the season logo on the champion's case
rep("  watchCards(); afterRender(key); meChrome(); cdTick();", "  watchCards(); afterRender(key); meChrome(); cdTick(); youWon(); psOpen();")
rep("""<a href="#archive" class="btn me-go" style="margin-top:10px;font-weight:600">Look back at ${esc((s => s ? (s.no === 1 ? 'GGPWDC' : s.key) : 'past seasons')(lastSeasonF()))}</a>""",
    """${(s => `<a href="#archive" class="btn me-go" style="margin-top:10px;font-weight:600" data-look="${esc(s ? s.key : '')}">Look back at ${esc(s ? (s.no === 1 ? 'GGPWDC' : s.key) : 'past seasons')}</a>`)(lastSeasonF())}""")
rep("""const sleeves = order.map((p, i) => `<div class="sl rise ${i < 3 ? 'sl-' + (i + 1) : ''}" data-p="${esc(p)}" style="animation-delay:${60 + i * 50}ms">""",
    """const ME_ = typeof meName === 'function' ? meName() : null, youT = p => p === ME_ ? '<span class="hd-you sl-you">You</span>' : '';
  const sleeves = order.map((p, i) => `<div class="sl rise ${i < 3 ? 'sl-' + (i + 1) : ''}" data-p="${esc(p)}" style="animation-delay:${60 + i * 50}ms">${youT(p)}""")
rep("""`<div class="dk-pc dk-p${i + 1}" data-p="${esc(order[i])}"><div class="dk-pm">""", """`<div class="dk-pc dk-p${i + 1}" data-p="${esc(order[i])}">${youT(order[i])}<div class="dk-pm">""")
rep("""<div class="slab slab-f"><div class="slab-lab"><i></i><span>${esc(F.champion)} · ${esc(F.key)}""", """<div class="slab slab-f"><div class="slab-lab"><i style="${slabLogo(champA.logo)}"></i><span>${esc(F.champion)} · ${esc(F.key)}""")
rep("""<div class="slab slab-b"><div class="slab-lab"><i></i><span>Season ${F.no} Champion</span>""", """<div class="slab slab-b"><div class="slab-lab"><i style="${slabLogo(champA.logo)}"></i><span>Season ${F.no} Champion</span>""")
rep("""const lab = (a, back) => back ? `<div class="slab-lab"><i></i>""", """const lab = (a, back) => back ? `<div class="slab-lab"><i style="${slabLogo(a.logo)}"></i>""")
rep("""` : `<div class="slab-lab"><i></i><span>${esc(a.champion)} · ${esc(a.season)}</span>""", """` : `<div class="slab-lab"><i style="${slabLogo(a.logo)}"></i><span>${esc(a.champion)} · ${esc(a.season)}</span>""")

# ---------- Every week sits straight under the season review, with its own heading (owner, 7 Dec)
rep("""<div class="plaques">${h.records.map((r, i) => plaqueHTML(r, i)).join('')}</div>${writeUps(h)}</div>`;\n}""", """<div class="plaques">${h.records.map((r, i) => plaqueHTML(r, i)).join('')}</div></div>`;\n}""")
rep("""return `<div class="hist"><div class="hist-grid">""", """return `<div class="hist">${writeUps(h)}<div class="hist-grid">""")

open(p, 'w', encoding='utf-8').write(s)
print('version B applied')
