"""BDC TV skin: reskins the built site (work/) in the broadcast style of redesign concept 1.
Run on a copy: python3 tvskin.py worktv/index.html"""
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

# fonts
rep("family=Orbitron:wght@700;900&display=swap", "family=Orbitron:wght@700;900&family=Barlow+Condensed:ital,wght@0,600;0,700;0,800;1,800&display=swap")
rep('<meta name="theme-color" content="#0E1014">', '<meta name="theme-color" content="#03060d">')

CSS = r"""
/* ================= BDC TV SKIN =================
   Broadcast look: navy studio, haze and bokeh, channel strip, lower thirds, ticker, stinger between pages.
   --tv is the graphics colour (season accent by default; .tvy switches to broadcast yellow). Gold stays for trophies. */
:root{--tv:var(--acc);--tv-ink:var(--acc-ink);--hair:rgba(140,170,230,.15);--slab:rgba(17,29,60,.62);--slab2:rgba(26,42,84,.75);--bc:'Barlow Condensed','Arial Narrow',sans-serif;--bg:#03060d;--card:rgba(10,18,38,.8);--line:var(--hair)}
body.tvy{--tv:#FFD21F;--tv-ink:#141000;--acc:#FFD21F;--acc-ink:#141000}
body{background:#03060d}
body::before{content:"";position:fixed;inset:0;z-index:-3;background:radial-gradient(70% 60% at 78% 0%,#1b2b58 0,#0b1430 42%,#03060d 82%)}
body::after{content:"";position:fixed;inset:-10%;z-index:-2;pointer-events:none;background:radial-gradient(26% 22% at 16% 24%,color-mix(in srgb,var(--tv) 10%,transparent),transparent 70%),radial-gradient(32% 28% at 88% 78%,rgba(227,18,47,.1),transparent 70%);animation:tvhaze 16s ease-in-out infinite alternate}
@keyframes tvhaze{to{transform:translate(3%,-2%) scale(1.05)}}
.tv-bokeh{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden}
.tv-bokeh i{position:absolute;border-radius:50%;background:rgba(160,190,255,.06);animation:tvfloat 20s ease-in-out infinite alternate}
@keyframes tvfloat{to{transform:translate(20px,-50px)}}
/* header = broadcast bug */
header{background:linear-gradient(180deg,rgba(3,6,13,.97),rgba(5,10,22,.9));border-bottom:0;box-shadow:0 1px 0 var(--hair),0 10px 30px rgba(0,0,0,.35)}
.hd{padding-block:12px 10px;row-gap:10px}
.och{display:none!important}
.tv-meta{display:flex;align-items:center;gap:14px;margin-right:auto;margin-left:10px}
.bt-live{display:inline-flex;align-items:center;gap:8px;padding:5px 12px 4px;border:1px solid rgba(227,18,47,.7);background:rgba(227,18,47,.16);font:800 14px/1 var(--bc);letter-spacing:.22em;color:#fff;white-space:nowrap}
.bt-live i{width:8px;height:8px;border-radius:50%;background:#E3122F;animation:tvblink 1.1s steps(2) infinite}
.bt-live.hl{border-color:var(--hair);background:rgba(255,255,255,.04);color:#cfd6e4}.bt-live.hl i{background:var(--tv);animation:none}
@keyframes tvblink{50%{opacity:.15}}
.tv-clk{text-align:right;font:800 32px/1 var(--bc);letter-spacing:.03em;font-variant-numeric:tabular-nums}
.tv-clk small{display:block;font:700 11px/1 var(--bc);letter-spacing:.26em;color:var(--muted);margin-top:5px;text-transform:uppercase}
.tv-clk small b{color:var(--tv);font-weight:800}
.bdc-sub{font-family:var(--bc);font-size:13px;letter-spacing:.22em}
@media(min-width:761px){
  nav#nav{order:5;flex:1 0 100%;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}
  nav#nav a{position:relative;display:flex;flex-direction:column;gap:3px;padding:8px 14px 11px;border-radius:0;background:rgba(13,22,46,.8);border:1px solid var(--hair);color:#e9edf5;font:800 19px/1 var(--bc);letter-spacing:.04em;text-transform:uppercase;overflow:hidden;transition:background .2s}
  nav#nav a small{font:700 11px/1 var(--bc);letter-spacing:.2em;color:var(--muted)}
  nav#nav a:hover{background:rgba(24,38,76,.9)}
  nav#nav a.on{background:linear-gradient(180deg,color-mix(in srgb,var(--tv) 22%,#0d162e),#0d162e);color:#fff;font-weight:800}
  nav#nav a.on small{color:var(--tv)}
  nav#nav a::after{content:"";position:absolute;left:0;bottom:0;height:3px;width:0;background:var(--tv)}
  nav#nav a.on::after{animation:tvprog 1.1s cubic-bezier(.2,.8,.2,1) forwards}
}
@keyframes tvprog{to{width:100%}}
@media(max-width:760px){.tv-clk{display:none}.bt-live.hl{display:none}.hero-k.m-only{font-size:13px;letter-spacing:.1em;line-height:1.2}.tvr-h>span{letter-spacing:.06em!important;font-size:10px!important}.tvt-hero{min-height:300px}.tv-meta{margin-left:auto;margin-right:6px}.bt-live{font-size:11px;padding:4px 8px 3px;letter-spacing:.16em}
  .tabbar{gap:4px;margin:2px 0 -4px}.tabbar a{border-radius:0;background:rgba(13,22,46,.8);border:1px solid var(--hair);font:800 10px/1 var(--bc);letter-spacing:.02em;text-transform:uppercase;color:#aeb7c8;position:relative;padding:7px 0 8px}
  .tabbar a.on{color:#fff;background:linear-gradient(180deg,color-mix(in srgb,var(--tv) 24%,#0d162e),#0d162e);box-shadow:inset 0 -3px 0 var(--tv)}
  .tabbar a.on svg{filter:none;color:var(--tv)}}
/* type */
.pg-t,.hero-t{font-family:Kanit,sans-serif}
.tv-kick{font:800 15px/1 var(--bc);letter-spacing:.3em;text-transform:uppercase;color:var(--tv)}
h2.pg-t,h1.pg-t{position:relative;padding-top:18px}
h2.pg-t::before,h1.pg-t::before{content:"";position:absolute;left:2px;top:0;width:64px;height:6px;background:var(--tv);transform:skewX(-24deg);transform-origin:left;animation:tvbar .6s cubic-bezier(.2,.9,.2,1) both}
h1.pg-deck::before{left:50%;margin-left:-32px}
@keyframes tvbar{from{transform:skewX(-24deg) scaleX(0)}}
h2{font-family:Kanit,sans-serif;font-style:italic;font-weight:900;text-transform:uppercase;letter-spacing:0}
.lbl{font-family:var(--bc);font-size:13px;letter-spacing:.16em;text-transform:uppercase}
.hero-k.m-only{display:block!important;font:800 16px/1 var(--bc);letter-spacing:.3em;color:var(--tv);margin-bottom:0!important}
/* panels */
.box{background:linear-gradient(180deg,rgba(17,29,60,.72),rgba(7,13,28,.8));border:1px solid var(--hair);border-radius:3px;box-shadow:inset 0 2px 0 color-mix(in srgb,var(--tv) 75%,transparent),0 24px 50px rgba(0,0,0,.35)}
.chip{border-radius:0;background:rgba(13,22,46,.85);border:1px solid var(--hair);font:700 13px/1 var(--bc);letter-spacing:.14em;text-transform:uppercase;color:#cfd6e4;padding:8px 12px 7px}
.btn{border-radius:0;background:rgba(13,22,46,.85);border-color:var(--hair);font:800 15px/1 var(--bc);letter-spacing:.14em;text-transform:uppercase;padding:12px 18px}
.btn:hover{background:rgba(24,38,76,.95)}
.tile{border-radius:0;background:var(--slab);border:1px solid var(--hair);border-top:2px solid var(--tv)}
.gm{border-radius:0;background:rgba(13,22,46,.85);border:1px solid var(--hair);border-left:3px solid var(--tv);font-family:var(--bc);font-size:15px;letter-spacing:.04em}
.gm-t{font-family:var(--bc);font-size:12px;letter-spacing:.18em}
.pos{border-radius:0;font-family:var(--bc);font-size:17px;font-weight:800;background:rgba(255,255,255,.06)}
.pos.p1{background:var(--tv);color:var(--tv-ink)}.pos.p2,.pos.p3{background:#dfe4ee;color:#0b1020}
.form span{border-radius:0;font-family:var(--bc);font-size:12px}
.form .w{background:var(--tv);color:var(--tv-ink)}.form .p{background:#dfe4ee;color:#0b1020}
.mv{border-radius:0;font-family:var(--bc);font-size:12px;letter-spacing:.06em}
.namebtn{text-decoration:none}
/* tables become stacked slabs */
table{border-collapse:separate;border-spacing:0 5px}
th{font:700 12px/1 var(--bc);letter-spacing:.22em;text-transform:uppercase;padding:10px 8px 4px}
td{border-top:0!important;background:var(--slab);padding:11px 8px}
tbody tr:hover td{background:var(--slab2)}
td:first-child{box-shadow:inset 3px 0 0 transparent}
tbody tr:first-child td:first-child{box-shadow:inset 4px 0 0 var(--tv)}
.box table{padding:0 10px 6px}
/* everyone's week */
.wkbox{padding:6px 14px 14px!important}
.wk-hd{padding:16px 4px 6px!important}
.wr{border-top:0;background:var(--slab);margin-top:5px;padding:0 12px;border-left:3px solid transparent;transition:background .2s}
.wr:first-child{border-left-color:var(--tv)}
.wr:hover{background:var(--slab2)}
.wr-n b{font:italic 900 19px/1 Kanit,sans-serif;text-transform:uppercase}
.wr-n small{font-family:var(--bc);font-size:13px;letter-spacing:.08em;text-transform:uppercase}
.wr-p{font:800 26px/1 var(--bc)!important}
.wr-t{border-radius:0!important;font-family:var(--bc)!important;letter-spacing:.12em!important}
.wr-mini{border-radius:2px!important}
/* results */
.wk-nav button[data-night]{border-radius:0!important;background:rgba(13,22,46,.75)!important;font-family:var(--bc)}
.wk-nav button[data-night][style*="var(--acc)"]{background:linear-gradient(90deg,color-mix(in srgb,var(--tv) 22%,#0d162e),#0d162e)!important;border-color:var(--tv)!important;box-shadow:inset 3px 0 0 var(--tv)}
.wk-b{border-radius:0;background:rgba(13,22,46,.85);border-color:var(--hair)}.wk-b.on{border-color:var(--tv);box-shadow:inset 0 -3px 0 var(--tv)}
.wk-b small{font-family:var(--bc);letter-spacing:.14em;text-transform:uppercase}
/* compare = tale of the tape */
.tv-tape{position:relative;overflow:hidden}
.tv-ghost{position:absolute;top:30px;height:88%;max-height:560px;opacity:.2;pointer-events:none;filter:grayscale(.3)}
.tv-tape>*:not(.tv-ghost){position:relative;z-index:1}
.tv-ghost.l{left:-4%}.tv-ghost.r{right:-4%;transform:scaleX(-1)}
.tv-vs{display:flex;align-items:baseline;justify-content:center;gap:22px;flex-wrap:wrap;font:italic 900 clamp(38px,6vw,76px)/.95 Kanit,sans-serif;text-transform:uppercase}
.tv-vs em{color:#E3122F;font-size:.6em}
.tv-tape-h{text-align:center;display:flex;flex-direction:column;gap:10px;align-items:center}
.bar{border-radius:0;height:14px;background:rgba(255,255,255,.05)}
.cmp>span:nth-child(3){font:700 13px/1.1 var(--bc)!important;letter-spacing:.18em;text-transform:uppercase}
.cmp .num{font-family:var(--bc)!important;font-size:22px!important}
select{border-radius:0!important;font-family:var(--bc)!important;font-size:17px!important;font-weight:800!important;letter-spacing:.06em;text-transform:uppercase}
/* deck */
.binder{border-radius:4px;background:linear-gradient(180deg,rgba(17,29,60,.72),rgba(7,13,28,.85));border-color:var(--hair);box-shadow:inset 0 2px 0 color-mix(in srgb,var(--tv) 75%,transparent),0 30px 60px rgba(0,0,0,.5)}
.sl-tag{font-family:var(--bc);letter-spacing:.08em;text-transform:uppercase;font-size:13px}
.sl-tag b{font-family:var(--bc);font-size:19px}
.dk-act{font-family:var(--bc);letter-spacing:.14em;text-transform:uppercase}
/* pull-out + modal panels */
.ppanel{border-radius:3px;background:linear-gradient(180deg,#111d3c,#070d1c);border-color:var(--hair);box-shadow:inset 0 2px 0 var(--tv)}
.seg2 button,.pill button{border-radius:0!important;font-family:var(--bc);letter-spacing:.12em;text-transform:uppercase;font-weight:800}
/* home: the table graphic */
.tvt{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.5fr);gap:26px;align-items:end}
.tvt-hero{position:relative;align-self:stretch;min-height:420px;cursor:pointer;overflow:hidden}
.tvt-hero::before{content:"";position:absolute;inset:auto 0 0;height:70%;background:radial-gradient(60% 70% at 50% 100%,color-mix(in srgb,var(--tv) 28%,transparent),transparent 70%)}
.tvt-hero img{position:absolute;left:50%;bottom:0;height:100%;max-height:560px;-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 16%,#000 84%,transparent 100%);mask-image:linear-gradient(90deg,transparent 0,#000 16%,#000 84%,transparent 100%);transform:translateX(-50%);filter:drop-shadow(0 20px 40px rgba(0,0,0,.6));transition:transform .5s cubic-bezier(.2,.9,.2,1)}
.tvt-hero:hover img{transform:translateX(-50%) scale(1.03)}
.l3{position:absolute;left:0;right:0;bottom:22px;display:flex;flex-direction:column;align-items:flex-start}
.l3-bar{background:var(--tv);color:var(--tv-ink);font:italic 900 22px/1 Kanit,sans-serif;text-transform:uppercase;padding:9px 16px 8px;animation:tvwipe .6s .25s cubic-bezier(.2,.9,.2,1) both}
.l3-nm{display:flex;align-items:baseline;gap:14px;flex-wrap:wrap;background:rgba(4,8,18,.92);padding:10px 18px 12px;font:italic 900 clamp(40px,5vw,62px)/.95 Kanit,sans-serif;text-transform:uppercase;animation:tvwipe .6s .4s cubic-bezier(.2,.9,.2,1) both;max-width:100%}
.l3-nm small{font:800 18px/1 var(--bc);letter-spacing:.2em;color:#cfd6e4}
@keyframes tvwipe{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 -2% 0 0)}}
.tvt-tbl{display:flex;flex-direction:column;gap:5px}
.tvt-tbl .tv-kick{margin-bottom:10px}
.tvr{display:grid;grid-template-columns:52px minmax(0,1fr) 44px 44px 128px 56px 64px;align-items:center;min-height:50px;background:var(--slab);cursor:pointer;animation:tvrow .5s var(--d,0ms) cubic-bezier(.2,.9,.2,1) both;transition:background .2s}
.tvr:hover{background:var(--slab2)}
.tvr:focus-visible{outline:2px solid var(--tv);outline-offset:2px}
@keyframes tvrow{from{opacity:0;transform:translateX(-40px)}}
.tvr>span{font:800 22px/1 var(--bc);text-align:center;color:#c4ccdb}
.tvr .tvr-p{align-self:stretch;display:grid;place-items:center;background:rgba(255,255,255,.07);color:#fff;font-size:26px}
.tvr.t1 .tvr-p{background:var(--tv);color:var(--tv-ink)}.tvr.t2 .tvr-p,.tvr.t3 .tvr-p{background:#dfe4ee;color:#0b1020}
.tvr .tvr-n{text-align:left;padding-left:16px;font:italic 900 24px/1 Kanit,sans-serif;text-transform:uppercase;color:#fff;display:flex;align-items:center;gap:10px;white-space:nowrap;overflow:hidden}
.tvr .tvr-n em{font:800 12px/1 var(--bc);font-style:normal;letter-spacing:.06em;padding:3px 6px 2px}
.tvr .tvr-n em.up{background:color-mix(in srgb,var(--tv) 18%,transparent);color:var(--tv)}.tvr .tvr-n em.dn{background:rgba(227,18,47,.18);color:#ff8a8a}.tvr .tvr-n em.nw{background:rgba(255,255,255,.08);color:#cfd6e4}
.tvr .tvr-pts{color:#fff;font-size:30px}
.tvr-f{display:flex;gap:4px;justify-content:center}
.tvr-f i{width:20px;height:20px;display:grid;place-items:center;font:800 12px/1 var(--bc);font-style:normal;background:rgba(255,255,255,.08);color:#9aa3b5}
.tvr-f i.w{background:var(--tv);color:var(--tv-ink)}.tvr-f i.p{background:#dfe4ee;color:#0b1020}.tvr-f i.x{background:transparent;border:1px solid var(--hair)}
.tvr-h{min-height:0;background:none;cursor:default;animation:none}.tvr-h:hover{background:none}
.tvr-h>span{font:700 12px/1 var(--bc);letter-spacing:.22em;text-transform:uppercase;color:var(--muted);padding-bottom:4px}
.tvr-h .tvr-n,.tvr-h>span:nth-child(2){text-align:left;padding-left:16px}
@media(max-width:900px){.tvt{grid-template-columns:1fr}.tvt-hero{min-height:340px}}
@media(max-width:640px){.tvr{grid-template-columns:42px minmax(0,1fr) 34px 116px 52px;min-height:46px}.tvr .hsm{display:none}.tvr .tvr-n{font-size:19px;padding-left:12px}.tvr>span{font-size:19px}.tvr .tvr-pts{font-size:24px}.tvr-f i{width:18px;height:18px}.tvr-h>span:nth-child(2){padding-left:12px}}
/* ticker */
.bt-tick{position:fixed;left:0;right:0;bottom:0;height:42px;z-index:45;display:flex;align-items:center;background:rgba(3,6,13,.97);border-top:2px solid var(--tv);overflow:hidden}
.bt-tick .lab{flex:none;height:100%;display:grid;place-items:center;padding:0 18px;background:var(--tv);color:var(--tv-ink);font:italic 900 17px/1 Kanit,sans-serif;letter-spacing:.06em;position:relative;z-index:1}
.bt-tick .lab::after{content:"";position:absolute;right:-14px;top:0;bottom:0;width:14px;background:var(--tv);clip-path:polygon(0 0,100% 0,0 100%)}
.bt-tick .run{display:flex;gap:46px;white-space:nowrap;padding-left:34px;font:700 17px/1 var(--bc);letter-spacing:.05em;color:#dfe5ef;animation:tvrun var(--dur,90s) linear infinite}
.bt-tick .run>span{flex:none}.bt-tick .run b{color:var(--tv);margin-right:9px;font-weight:800}
.bt-tick .run .sep{color:#3b4660}
.bt-tick:hover .run{animation-play-state:paused}
@keyframes tvrun{to{transform:translateX(-50%)}}
main{padding-bottom:110px}
.demo-bar{bottom:56px;border-radius:0;background:#0b1328;border-color:var(--hair)}
.demo-bar button{border-radius:0!important}
.toast{bottom:60px!important}
/* stinger between channels */
.tv-sting{position:fixed;inset:0;z-index:90;pointer-events:none;overflow:hidden}
.tv-sting i{position:absolute;top:-20%;bottom:-20%;left:-30%;width:160%;transform:skewX(-18deg) translateX(0)}
.tv-sting i:nth-child(1){background:var(--tv)}
.tv-sting i:nth-child(2){background:#0b1430}
.tv-sting b{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-5deg);background:#C8102E;color:#fff;font:italic 900 72px/1 Kanit,sans-serif;padding:4px 22px 10px;box-shadow:0 10px 0 rgba(0,0,0,.35)}
.tv-enter .stack>*,.tv-enter>div>*{animation:tvsec .6s cubic-bezier(.2,.9,.2,1) both}
.tv-enter .stack>*:nth-child(2){animation-delay:.08s}.tv-enter .stack>*:nth-child(3){animation-delay:.16s}.tv-enter .stack>*:nth-child(n+4){animation-delay:.24s}
@keyframes tvsec{from{opacity:0;transform:translateY(26px)}}
footer{border-top:1px solid var(--hair)}
.tvmode .bt-tick,.tvmode .tv-bokeh{display:none}

/* revisits and re-renders are instant: one entrance per channel per visit */
.tv-calm #app [style*="cardIn"],.tv-calm #app .rise,.tv-calm #app .tk,.tv-calm #app .tvr,.tv-calm #app .l3-bar,.tv-calm #app .l3-nm,.tv-calm #app .pg-t::before,.tv-calm #app .hero-l3 span,.tv-calm #app .hero-l3 b{animation:none!important}
.tv-calm #app .draw{animation:none!important;stroke-dashoffset:0!important}
.tv-calm nav#nav a.on::after{animation:none;width:100%}
/* header: the title row slides away on scroll, the channel strip stays */
header{transition:transform .3s cubic-bezier(.2,.8,.2,1);will-change:transform}
.hd-up header{transform:translateY(calc(-1 * var(--hdup,0px)))}
/* ---- phones ---- */
.hero-l3{display:none}
.rep-more{display:none}
@media(max-width:760px){
  .hd{padding-block:8px 6px;row-gap:6px}
  .bdc-bad{font-size:22px}.bdc-dc{font-size:19px}.bdc-sub{font-size:10px;letter-spacing:.14em;max-width:62vw}
  .tabbar a{min-height:38px;padding:5px 0 6px;gap:2px}.tabbar a svg{width:17px;height:17px}
  .bt-tick{height:36px;transition:transform .3s cubic-bezier(.2,.8,.2,1)}
  .bt-tick .lab{font-size:14px;padding:0 12px}.bt-tick .run{font-size:15px;gap:34px;padding-left:26px}
  .tk-hide .bt-tick{transform:translateY(110%)}
  .demo-bar{bottom:46px;transition:bottom .3s}.tk-hide .demo-bar{bottom:10px}
  main{padding-top:22px;padding-bottom:70px}
  /* winner: card with a lower third across its foot */
  .hero-fc{width:148px!important;position:relative;margin-bottom:22px!important}
  .hero-l3{display:flex;flex-direction:column;align-items:flex-start;position:absolute;left:-14px;right:-6px;bottom:-16px;z-index:30;pointer-events:none}
  .hero-l3 span{background:var(--tv);color:var(--tv-ink);font:italic 900 12px/1 Kanit,sans-serif;text-transform:uppercase;padding:5px 8px 4px;animation:tvwipe .5s .5s cubic-bezier(.2,.9,.2,1) both}
  .hero-l3 b{background:rgba(4,8,18,.94);color:#fff;font:800 15px/1 var(--bc);letter-spacing:.14em;text-transform:uppercase;padding:6px 8px 5px;animation:tvwipe .5s .62s cubic-bezier(.2,.9,.2,1) both}
  /* get to the table faster: report folds to three lines */
  .hero-x>p.rep-c{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;margin-bottom:4px!important}
  .rep-more{display:inline-flex;align-items:center;gap:6px;margin:0 0 12px!important;padding:6px 0;border:0;background:none;color:var(--tv);font:800 13px/1 var(--bc);letter-spacing:.18em;text-transform:uppercase;cursor:pointer}
  .rep-more::after{content:"";width:7px;height:7px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg) translateY(-2px);transition:transform .2s}
  .rep-more.open::after{transform:rotate(-135deg) translateY(-2px)}
  .tvt{gap:14px}.tvt-hero{min-height:280px;margin:0 -16px}.l3{bottom:14px;left:16px}
  .l3-bar{font-size:16px;padding:7px 12px 6px}.l3-nm{font-size:38px;padding:8px 14px 10px}.l3-nm small{font-size:14px}
}

.tv-tape .sc>div:first-child{display:none}
.tv-tape .sc>div{border-radius:0!important;background:rgba(13,22,46,.9)!important;border:1px solid var(--hair);font:800 15px/1.2 var(--bc)!important;letter-spacing:.14em;text-transform:uppercase;padding:10px 14px!important}
#app h1:not(.pg-t):not(.hero-t){font-family:Kanit,sans-serif;font-style:italic;font-weight:900;text-transform:uppercase;letter-spacing:0;line-height:.95!important}
.bar i{border-radius:0!important}
@media(prefers-reduced-motion:reduce){.bt-tick .run,body::after,.tv-bokeh i{animation:none!important}.tv-sting{display:none}.tvr,.l3-bar,.l3-nm{animation:none!important}}
"""
rep("</style>\n</head>", CSS + "</style>\n</head>")

# preview bar: graphics colour switch
rep('<button data-pack>Friday pack</button>`;', '<button data-pack>Friday pack</button><button data-tvy class="${document.body.classList.contains(\'tvy\') ? \'on\' : \'\'}">Yellow graphics</button>`;')

JS = r"""
/* ---------- BDC TV skin ---------- */
let TVK = null, TVTICK = '';
try { if (localStorage.getItem('bdc_tvy') === '1') document.body.classList.add('tvy'); } catch (e) {}
document.addEventListener('click', e => { const b = e.target.closest('[data-tvy]'); if (!b) return; const on = document.body.classList.toggle('tvy'); b.classList.toggle('on', on); try { localStorage.setItem('bdc_tvy', on ? '1' : '0'); } catch (x) {} });
(() => { const bk = document.createElement('div'); bk.className = 'tv-bokeh'; bk.setAttribute('aria-hidden', 'true');
  bk.innerHTML = Array.from({ length: 22 }, (_, i) => `<i style="left:${(i * 61) % 100}%;top:${(i * 37) % 85}%;width:${10 + (i * 7) % 34}px;height:${10 + (i * 7) % 34}px;animation-delay:-${i * 1.3}s"></i>`).join('');
  document.body.prepend(bk); })();
function tvChrome() {
  const hd = document.querySelector('.hd'); if (!hd) return;
  if (!document.getElementById('tvmeta')) {
    const m = document.createElement('div'); m.className = 'tv-meta'; m.id = 'tvmeta'; m.innerHTML = '<span class="bt-live" id="tvlive"></span>';
    const c = document.createElement('div'); c.className = 'tv-clk'; c.id = 'tvclk';
    const br = hd.querySelector('.brand'); br.after(m); m.after(c);
    document.querySelectorAll('#nav a').forEach((a, i) => { if (!a.querySelector('small')) a.insertAdjacentHTML('afterbegin', `<small>CH ${i + 1}</small>`); });
    setInterval(tvClock, 15000);
  }
  tvClock();
}
function tvClock() {
  const c = document.getElementById('tvclk'), lv = document.getElementById('tvlive'); if (!c) return;
  const d = new Date(), left = Math.max(0, (L.total || N) - N), fri = d.getDay() === 5 && d.getHours() >= 12, live = N > 0 && N < (L.total || 99);
  c.innerHTML = `${d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}<small>${!N ? 'Season starts soon' : left ? `<b>${left}</b> Friday${left === 1 ? '' : 's'} to go` : 'Season over'}</small>`;
  lv.className = 'bt-live' + (live && fri ? '' : ' hl');
  lv.innerHTML = `<i></i>${live && fri ? 'LIVE · OCHE OPEN' : N ? (live ? `WEEK ${N} HIGHLIGHTS` : 'FINAL TABLE') : 'COMING SOON'}`;
}
function tvTicker() {
  if (!N) { const t = document.getElementById('tvtick'); if (t) t.remove(); return; }
  const top = standings.slice(0, 5), lastW = last.r.slice().sort((a, b) => a.f - b.f);
  const items = [`<span><b>WEEK ${last.n}</b>${esc(last.head)}</span>`,
    `<span><b>THE TABLE</b>${top.map((s, i) => `${i + 1}. ${esc(s.name)} ${s.pts}`).join(' <span class="sep">/</span> ')}</span>`,
    ...lastW.filter(r => r.vd).map(r => `<span><b>${esc(r.p.toUpperCase())}</b>${esc(r.vd.split(/(?<=[.!?])\s/)[0])}</span>`),
    `<span><b>TOP SCORE</b>${last.tv || ''} · ${esc((last.by || []).joinAnd ? (last.by || []).joinAnd() : (last.by || []).join(' & '))}</span>`,
    (L.total || 0) > N ? `<span><b>COMING UP</b>${(L.total || N) - N} Fridays left. ${esc(standings[0].name)} leads by ${standings[0].pts - (standings[1] ? standings[1].pts : 0)}.</span>` : `<span><b>FULL TIME</b>${esc(standings[0].name)} finishes top.</span>`];
  const html = items.join('');
  let t = document.getElementById('tvtick');
  if (!t) { t = document.createElement('div'); t.className = 'bt-tick'; t.id = 'tvtick'; t.setAttribute('aria-label', 'Latest'); t.innerHTML = '<span class="lab">LATEST</span><div class="run"></div>'; document.body.appendChild(t); }
  if (TVTICK !== html) { TVTICK = html; const r = t.querySelector('.run'); r.innerHTML = html + html; r.style.setProperty('--dur', Math.max(50, Math.round(html.replace(/<[^>]+>/g, '').length / 9)) + 's'); }
}
function tvSting() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const s = document.createElement('div'); s.className = 'tv-sting'; s.innerHTML = '<i></i><i></i><b>BAD</b>'; document.body.appendChild(s);
  const [a, b] = s.querySelectorAll('i'), k = s.querySelector('b'), e = 'cubic-bezier(.7,0,.3,1)';
  b.animate([{ transform: 'skewX(-18deg) translateX(0)' }, { transform: 'skewX(-18deg) translateX(0)', offset: .3 }, { transform: 'skewX(-18deg) translateX(110%)' }], { duration: 640, easing: e, fill: 'forwards' });
  a.animate([{ transform: 'skewX(-18deg) translateX(0)' }, { transform: 'skewX(-18deg) translateX(0)', offset: .42 }, { transform: 'skewX(-18deg) translateX(110%)' }], { duration: 720, easing: e, fill: 'forwards' });
  k.animate([{ opacity: 1, transform: 'translate(-50%,-50%) rotate(-5deg) scale(1)' }, { opacity: 1, offset: .3 }, { opacity: 0, transform: 'translate(10%,-50%) rotate(-5deg) scale(.9)' }], { duration: 560, easing: e, fill: 'forwards' });
  setTimeout(() => s.remove(), 760);
}
(() => { let y0 = scrollY;
  addEventListener('scroll', () => { const y = scrollY, d = y - y0; if (y < 60) { document.body.classList.remove('tk-hide', 'hd-up'); y0 = y; return; } if (Math.abs(d) < 8) return; const down = d > 0 && y > 140; document.body.classList.toggle('tk-hide', down); document.body.classList.toggle('hd-up', down); y0 = y; }, { passive: true });
  const hdUp = () => { const h = document.querySelector('header'), m = [document.getElementById('tabbar'), document.getElementById('nav')].find(x => x && x.offsetParent && getComputedStyle(x).display !== 'none'); if (!h || !m) return; const off = m.getBoundingClientRect().top - h.getBoundingClientRect().top - 6; document.documentElement.style.setProperty('--hdup', Math.max(0, off) + 'px'); };
  window.__hdUp = hdUp; addEventListener('resize', hdUp); })();
function tvFold() {
  const p = document.querySelector('#app .hero-x>p'); if (!p || p.nextElementSibling && p.nextElementSibling.classList.contains('rep-more')) return;
  p.classList.add('rep-c'); const b = document.createElement('button'); b.className = 'rep-more'; b.type = 'button'; b.textContent = 'Full report'; b.setAttribute('aria-expanded', 'false');
  b.onclick = () => { const o = p.classList.toggle('rep-c'); b.classList.toggle('open', !o); b.textContent = o ? 'Full report' : 'Less'; b.setAttribute('aria-expanded', String(!o)); };
  p.after(b);
}
function tvAfter(key) {
  tvChrome(); tvTicker(); if (key === 'home') tvFold(); document.body.classList.remove('tk-hide', 'hd-up'); if (window.__hdUp) requestAnimationFrame(window.__hdUp);
  const app = document.getElementById('app'); let seen = []; try { seen = JSON.parse(sessionStorage.getItem('bdc_tvseen') || '[]'); } catch (e) {}
  const fresh = TVK !== key && seen.indexOf(key) < 0;
  document.body.classList.toggle('tv-calm', !fresh);
  if (fresh) { if (TVK !== null) { tvSting(); app.classList.remove('tv-enter'); void app.offsetWidth; app.classList.add('tv-enter'); clearTimeout(window.__tve); window.__tve = setTimeout(() => app.classList.remove('tv-enter'), 1300); }
    seen.push(key); try { sessionStorage.setItem('bdc_tvseen', JSON.stringify(seen)); } catch (e) {} }
  TVK = key;
}
document.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; const r = e.target.closest && e.target.closest('.tvr[data-open]'); if (r) { e.preventDefault(); openCard(r.dataset.open); } });
function tvTable() {
  const prev = N > 1 ? tableAt(N - 1) : [], lead = standings[0], lp = lead.name;
  const rows = standings.map((s, i) => { const pi = prev.findIndex(x => x.name === s.name), d = pi < 0 ? null : pi - i;
    const mv = d === null ? (N > 1 ? '<em class="nw">NEW</em>' : '') : d > 0 ? `<em class="up">▲${d}</em>` : d < 0 ? `<em class="dn">▼${-d}</em>` : '';
    const form = L.nights.slice(-5).map(n => { const r = n.r.find(x => x.p === s.name); return `<i class="${!r ? 'x' : r.f === 1 ? 'w' : r.f <= 3 ? 'p' : ''}">${!r ? '' : r.f === 1 ? 'W' : r.f}</i>`; }).join('');
    return `<div class="tvr ${i < 3 ? 't' + (i + 1) : ''}" data-open="${esc(s.name)}" role="button" tabindex="0" aria-label="${esc(s.name)}, ${ordn(s.rank)}, ${s.pts} points" style="--d:${150 + i * 55}ms"><span class="tvr-p">${s.rank}</span><span class="tvr-n">${esc(s.name)}${mv}</span><span class="hsm">${ST[s.name].played}</span><span>${s.wins}</span><span class="tvr-f">${form}</span><span class="hsm">${i ? '−' + (lead.pts - s.pts) : '—'}</span><span class="tvr-pts">${s.pts}</span></div>`; }).join('');
  return `<section class="tvt"><div class="tvt-hero" data-open="${esc(lp)}" role="button" aria-label="Open ${esc(lp)}'s card">${CUT[lp] ? `<img src="assets/${CUT[lp]}-cut.webp" alt="">` : ''}<div class="l3"><span class="l3-bar">Top of the table</span><span class="l3-nm">${esc(lp)}<small>${lead.pts} pts · ${lead.wins} win${lead.wins === 1 ? '' : 's'}</small></span></div></div>
<div class="tvt-tbl"><h2 class="pg-t wk-t" style="margin-bottom:6px">The table</h2><div class="tv-kick">After week ${N} of ${L.total || N}</div><div class="tvr tvr-h" aria-hidden="true"><span>Pos</span><span>Player</span><span class="hsm">P</span><span>W</span><span>Form</span><span class="hsm">Gap</span><span>Pts</span></div>${rows}</div></section>`;
}
"""
rep("let CARD_IO = null;", JS + "\nlet CARD_IO = null;")
rep("  watchCards();\n  const sb = document.getElementById('ssub');", "  watchCards(); tvAfter(key);\n  const sb = document.getElementById('ssub');")

# home: move the table up as a broadcast graphic, drop the old leaderboard band
a = s.index('<section style="display:flex;flex-direction:column;gap:20px"><h2 class="pg-t wk-t">Leaderboard</h2>')
b = s.index('<section class="box" style="padding:24px"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;align-items:baseline"><h2 style="font-size:22px">The race</h2>')
s = s[:a] + s[b:]
rep("${sinceHTML()}<section>${weekBox(last, true)}</section>", "${sinceHTML()}${tvTable()}<section>${weekBox(last, true)}</section>")
rep('<div class="m-only hero-fc">${cardHTML(Object.assign(cardOf(winner), { sub: `Week ${last.n} winner` }), 132, { delay: 150, pop: true })}</div>',
    '<div class="m-only hero-fc">${cardHTML(Object.assign(cardOf(winner), { sub: `Week ${last.n} winner` }), 148, { delay: 150, pop: true })}<div class="hero-l3" aria-hidden="true"><span>Week ${last.n} winner</span><b>+${(last.r.find(r => r.p === winner) || {}).tot || 0} pts</b></div></div>')
rep('<h2 style="font-size:22px">The race</h2>', '<h2 class="pg-t wk-t">The race</h2>')
# hero kicker: add the game format
rep("<div class=\"m-only hero-k\">Week ${last.n}${last.date ? ' · ' + esc(last.date) : ''}</div>",
    "<div class=\"m-only hero-k\">Week ${last.n}${last.date ? ' · ' + esc(last.date) : ''}${L.full && last.game ? ' · ' + last.game + ' double out' : ''}</div>")

# compare: tale of the tape header and ghost cut-outs
rep('return `<div class="stack" style="gap:32px">\n<section class="box" style="padding:28px;display:flex;flex-direction:column;gap:28px;border-radius:18px">',
    'return `<div class="stack" style="gap:32px">\n<div class="tv-tape-h"><div class="tv-kick">Tale of the tape</div><div class="tv-vs"><span>${esc(a)}</span><em>VS</em><span>${esc(b)}</span></div></div>\n<section class="box tv-tape" style="padding:28px;display:flex;flex-direction:column;gap:28px">${CUT[a] ? `<img class="tv-ghost l" src="assets/${CUT[a]}-cut.webp" alt="">` : \'\'}${CUT[b] ? `<img class="tv-ghost r" src="assets/${CUT[b]}-cut.webp" alt="">` : \'\'}')

open(p, 'w', encoding='utf-8').write(s)
print('tv skin applied')

s = open(p, encoding='utf-8').read()
old = "const t0 = performance.now(); const step = now => { const t = Math.min(1, (now - t0) / 1000)"
assert s.count(old) == 1
s = s.replace(old, "const t0 = performance.now(); const step = now => { const t = document.body.classList.contains('tv-calm') ? 1 : Math.min(1, (now - t0) / 1000)")
open(p, 'w', encoding='utf-8').write(s)
print('calm count-up')
