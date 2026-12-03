"""Restyle the score entry page (week.html) to match Version B. Usage: week_skin.py <in> <out>"""
import sys
src, out = sys.argv[1:3]
s = open(src, encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, a[:70]
    s = s.replace(a, b)
rep('<title>Darts week sheet</title>', '<title>Week sheet · Bad Darts Club</title>\n<meta name="robots" content="noindex, nofollow">\n<meta name="theme-color" content="#090c13">\n<link rel="icon" href="assets/favicon.png">')
rep('family=Inter:wght@400;500;600;700&family=Kanit:ital,wght@1,800;1,900&display=swap', 'family=Inter:wght@400;500;600;700&family=Kanit:ital,wght@1,800;1,900&family=Barlow+Condensed:wght@600;700;800&display=swap')
CSS = r"""
/* ===== Version B look ===== */
:root{--bg:#090c13;--card:rgba(20,26,40,.8);--line:rgba(255,255,255,.08);--bc:'Barlow Condensed','Arial Narrow',sans-serif;--r1:16px;--r2:10px}
body{background:#090c13}
body::before{content:"";position:fixed;inset:0;z-index:-2;background:radial-gradient(80% 60% at 75% -5%,#18213a 0,#0d1220 45%,#090c13 80%)}
body::after{content:"";position:fixed;inset:-12%;z-index:-1;pointer-events:none;background:radial-gradient(26% 22% at 18% 22%,color-mix(in srgb,var(--acc) 11%,transparent),transparent 70%),radial-gradient(30% 26% at 86% 70%,color-mix(in srgb,var(--acc) 7%,transparent),transparent 70%),radial-gradient(24% 20% at 60% 100%,rgba(200,16,46,.07),transparent 70%);animation:bhaze 22s ease-in-out infinite alternate}
@keyframes bhaze{to{transform:translate(3%,-2%) scale(1.06)}}
.top{position:sticky;top:0;z-index:5;background:rgba(9,12,19,.86);backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
.top-in{max-width:640px;margin:0 auto;padding:10px 16px;display:flex;align-items:center;gap:10px}
.top a.brand{display:flex;align-items:center;gap:8px;color:var(--ink);text-decoration:none}
.top .bad{display:inline-block;padding:1px 7px 3px 6px;background:#C8102E;color:#fff;font:italic 900 20px/1 Kanit,sans-serif;transform:rotate(-6deg);clip-path:polygon(0 0,100% 0,100% calc(100% - 6px),calc(100% - 6px) 100%,0 100%)}
.top .dc{font:italic 900 18px/1 Kanit,sans-serif;text-transform:uppercase}
.top .back{margin-left:auto;font:700 13px/1 var(--bc);letter-spacing:.14em;text-transform:uppercase;color:var(--muted);text-decoration:none;padding:8px 12px;border:1px solid var(--line);border-radius:var(--r2)}
.top .back:hover{color:var(--ink);border-color:var(--acc)}
.wrap{padding-top:26px}
h1{position:relative;padding-top:16px;font-size:44px}
h1::before{content:"";position:absolute;left:1px;top:0;width:42px;height:5px;border-radius:3px;background:var(--acc)}
.kick{font:700 14px/1.1 var(--bc);letter-spacing:.24em;text-transform:uppercase;color:var(--muted);margin:2px 0 10px}
.sec{background:linear-gradient(180deg,rgba(24,30,46,.78),rgba(12,15,24,.86));border:1px solid var(--line);border-radius:var(--r1);box-shadow:inset 0 1px 0 rgba(255,255,255,.05),0 16px 36px rgba(0,0,0,.28)}
.sec h2,details.sec summary{font:800 15px/1 var(--bc);letter-spacing:.18em;color:var(--acc)}
label{font:700 13px/1.2 var(--bc);letter-spacing:.1em;text-transform:uppercase}
input,select,textarea{background:rgba(255,255,255,.04);border-color:var(--line);border-radius:var(--r2);font-family:Inter,system-ui,sans-serif;text-transform:none;letter-spacing:0}
.chip{border-radius:var(--r2);background:rgba(255,255,255,.04);border-color:var(--line);font:700 15px/1 var(--bc);letter-spacing:.08em;text-transform:uppercase}
.btn{border-radius:var(--r2);background:rgba(255,255,255,.04);border-color:var(--line);font:700 15px/1 var(--bc);letter-spacing:.12em;text-transform:uppercase}
.btn:hover{background:rgba(255,255,255,.08)}
.copy{background:var(--acc)!important;color:var(--acc-ink)!important;border:0!important}
.tb{border-color:var(--line);border-radius:var(--r2);background:rgba(255,255,255,.02)}
.stat.h{font:700 11px/1 var(--bc);letter-spacing:.1em;text-transform:uppercase}
.out{background:rgba(0,0,0,.35);border-color:var(--line);border-radius:var(--r2)}
.photo{border-color:var(--line);border-radius:var(--r2);background:rgba(255,255,255,.03)}
.bar{position:sticky;bottom:12px;padding:10px;margin:0 -10px;border-radius:var(--r1);background:rgba(9,12,19,.88);backdrop-filter:blur(8px);border:1px solid var(--line)}
.done{background:rgba(9,12,19,.94)}
@media(prefers-reduced-motion:reduce){body::after{animation:none}}
"""
rep('@media(max-width:420px){.stat{grid-template-columns:58px repeat(5,minmax(0,1fr));gap:4px}}\n</style>', '@media(max-width:420px){.stat{grid-template-columns:58px repeat(5,minmax(0,1fr));gap:4px}}\n' + CSS + '</style>')
rep('<body>\n<div class="wrap">\n<h1>Week sheet</h1>',
    '<body>\n<div class="top"><div class="top-in"><a class="brand" href="./" aria-label="Bad Darts Club home"><span class="bad">BAD</span><span class="dc">Darts Club</span></a><a class="back" href="./">Back to the site</a></div></div>\n<div class="wrap">\n<h1>Week sheet</h1><div class="kick">Scores for this Friday</div>')
open(out, 'w', encoding='utf-8').write(s)
print('week.html restyled')
