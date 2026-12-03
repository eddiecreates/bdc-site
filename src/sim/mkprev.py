import json, sys, shutil, os, subprocess
default = sys.argv[1]; out = sys.argv[2]
shutil.rmtree(out, ignore_errors=True); shutil.copytree('/home/claude/workclean', out)
S = json.load(open('/home/claude/sim/scenarios.json'))
p = out + '/index.html'; s = open(p).read()
code = ("const SNAPSHOT = (() => { const S = " + json.dumps(S, separators=(',', ':')) + "; let k = '" + default + "'; try { k = localStorage.getItem('bdc_scn') || k; } catch (e) {} "
        "globalThis.__SCN = [Object.keys(S).map(x => [x, S[x].label]), S[k] ? k : '" + default + "']; return (S[k] || S['" + default + "']).d; })();")
assert 'const SNAPSHOT = null;' in s
s = s.replace('const SNAPSHOT = null;', code, 1)
picker = """<style>.scn{position:fixed;left:14px;top:118px;z-index:9999;background:#111418f2;border:1px solid #ffffff26;border-radius:10px;padding:6px 8px;font:600 12px system-ui;color:#cfd3da;display:flex;align-items:center;gap:8px;box-shadow:0 10px 30px #0008}.scn b{font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:#8a919c}.scn select{all:revert;font:600 12px system-ui !important;text-transform:none !important;letter-spacing:0 !important;background:#1c2027;color:#fff;border:1px solid #ffffff2a;border-radius:7px;padding:5px 6px;max-width:300px}@media(max-width:760px){.scn{bottom:8px;left:8px;right:8px}.scn select{flex:1;max-width:none}}</style>
<script>(function(){var L=globalThis.__SCN;if(!L)return;var d=document.createElement('div');d.className='scn';d.innerHTML='<b>Simulation</b><select>'+L[0].map(function(x){return '<option value="'+x[0]+'"'+(x[0]===L[1]?' selected':'')+'>'+x[1]+'</option>'}).join('')+'</select>';d.querySelector('select').onchange=function(e){try{localStorage.setItem('bdc_scn',e.target.value);localStorage.setItem('darts_demo','mid');localStorage.removeItem('darts_cache')}catch(x){}location.hash='#home';location.reload()};document.body.appendChild(d)})();</script>
</body>"""
i = s.rindex('</body>'); s = s[:i] + picker + s[i + 7:]
open(p, 'w').write(s)
subprocess.run(['python3', '/home/claude/build/tv_build.py', p, out, '--site'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', '/home/claude/build/remote.py', '--tv', out + '/tv.html'], check=True, stdout=subprocess.DEVNULL)
# previews can't load outside images: use local copies of the GitHub folder
B = 'https://eddiecreates.github.io/bdc-assets/'
for sub in ('players', 'seasons'): shutil.copytree('/home/claude/bdc-assets/' + sub, out + '/assets/' + sub, dirs_exist_ok=True)
shutil.copy('/home/claude/bdc-assets/players.json', out + '/assets/players.json')
for f in ('index.html', 'tv.html'):
    t = open(out + '/' + f).read().replace(B, 'assets/'); open(out + '/' + f, 'w').write(t)
