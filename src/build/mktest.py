#!/usr/bin/env python3
"""Hidden test page (owner, 7 Dec 2026): baddarts.club/test.html, not linked anywhere and hidden from search engines.
usage: mktest.py SITE_DIR SCENARIOS_JSON   (run by build.sh; writes SITE_DIR/test.html)
The page is the real site, fed dummy data (sim/test_scen.json, made by sim/testscen.js) instead of the sheet.
A bar at the bottom switches the moment (Live now, Season 1 ended, Season 2 countdown, Mid Season 2, Season 2 ended)
and who is signed in (Eddie, Darren, signed out, a new player). Nothing on it can change the real sheet: every call to the
sheet script is answered locally with "Test page: nothing is saved"."""
import sys, os, json
d, scen = sys.argv[1], sys.argv[2]
S = json.load(open(scen, encoding='utf-8'))
s = open(os.path.join(d, 'index.html'), encoding='utf-8').read()

def rep(a, b):
    global s
    assert s.count(a) == 1, ('test page: expected once', a[:80], s.count(a))
    s = s.replace(a, b)

rep("const LIVE = /(^|\\.)baddarts\\.club$|\\.github\\.io$/.test(location.hostname);", "const LIVE = false;")
rep("const SNAPSHOT = null;", "const SNAPSHOT = (() => { const S = " + json.dumps(S, separators=(',', ':')) +
    "; let k = 'live'; try { k = localStorage.getItem('bdc_test_scn') || k; } catch (e) {} if (!S[k]) k = 'live';"
    " globalThis.__TS = [Object.keys(S).map(x => [x, S[x].label]), k]; if (S[k].now) window.BDC_TEST_NOW = S[k].now; return S[k].d; })();")
rep("function demoData() {", "function demoData() { return SNAPSHOT;")
head = """<meta name="robots" content="noindex,nofollow"><script>(function () {
  var who = 'Eddie'; try { who = localStorage.getItem('bdc_test_me') || 'Eddie'; } catch (e) {}
  window.BDC_TEST_ME = who === 'out' ? null : who;
  var f0 = window.fetch;   // the real sheet script is never called from here
  window.fetch = function (u, o) { if (String(u && u.url || u).indexOf('script.google.com') > -1) return Promise.resolve(new Response(JSON.stringify({ ok: false, error: 'Test page: nothing is saved' }), { headers: { 'Content-Type': 'application/json' } })); return f0.apply(this, arguments); };
})();</script>"""
rep("<head>", "<head>" + head)
s = s.replace('<title>', '<title>TEST · ', 1)
bar = """<style>.tst{position:fixed;left:50%;transform:translateX(-50%);bottom:14px;z-index:99999;display:flex;gap:8px;align-items:center;padding:7px 9px;border-radius:14px;background:#FFE14Df2;color:#1a1600;font:700 12px/1 Inter,system-ui,sans-serif;box-shadow:0 10px 30px #0009;max-width:calc(100vw - 16px)}
.tst b{letter-spacing:.1em;text-transform:uppercase;font-size:11px}.tst select{all:revert;font:600 13px system-ui!important;padding:6px;border-radius:8px;border:1px solid #0003;background:#fff;color:#111;max-width:46vw}
@media(max-width:760px){.tst{bottom:calc(84px + env(safe-area-inset-bottom));left:8px;right:8px;transform:none;justify-content:center}.tst b{display:none}.tst select{flex:1;max-width:none;min-width:0}}
.tst button{all:revert;font:700 13px system-ui!important;padding:6px 10px;border-radius:8px;border:0;background:#1a1600;color:#FFE14D;cursor:pointer;white-space:nowrap}</style>
<script>(function () { var T = globalThis.__TS; if (!T) return; var me = 'Eddie'; try { me = localStorage.getItem('bdc_test_me') || 'Eddie'; } catch (e) {}
  var d = document.createElement('div'); d.className = 'tst'; d.setAttribute('role', 'region'); d.setAttribute('aria-label', 'Test page controls');
  d.innerHTML = '<b>Test page</b><select aria-label="Moment">' + T[0].map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === T[1] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select>'
    + '<select aria-label="Signed in as">' + [['Eddie', 'Signed in: Eddie'], ['Darren', 'Signed in: Darren'], ['out', 'Signed out'], ['Tom', 'New player (Tom)']].map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === me ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select><button type="button">Reveal</button>';
  var pk = d.querySelector('button');
  pk.onclick = function () { if (window.__fp) window.__fp(); if (!document.querySelector('.fp')) { pk.textContent = 'No week yet'; setTimeout(function () { pk.textContent = 'Reveal'; }, 1500); } };
  var ss = d.querySelectorAll('select');
  ss[0].onchange = function (e) { try { localStorage.setItem('bdc_test_scn', e.target.value); } catch (x) {} location.hash = '#home'; location.reload(); };
  ss[1].onchange = function (e) { try { localStorage.setItem('bdc_test_me', e.target.value); } catch (x) {} location.reload(); };
  document.body.appendChild(d); })();</script>
</body>"""
i = s.rindex('</body>'); s = s[:i] + bar + s[i + 7:]
open(os.path.join(d, 'test.html'), 'w', encoding='utf-8').write(s)
print('test page written (' + ', '.join(S.keys()) + ')')
