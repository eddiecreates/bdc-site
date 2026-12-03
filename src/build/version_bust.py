"""Version busting: stamp each release so browsers pick up a new site without a hard refresh.
usage: version_bust.py DIR
Writes DIR/version.json {"v": id} and adds a small checker to each page: on load, when the tab comes back
into view, and every 10 minutes it fetches version.json (never cached); if the site has changed since the page
was loaded, it reloads once with ?v=id, which skips every cache."""
import sys, hashlib, json, os
d = sys.argv[1]
pages = [p for p in ('index.html', 'week.html', 'tv.html') if os.path.exists(f'{d}/{p}')]
h = hashlib.sha1()
for p in pages: h.update(open(f'{d}/{p}', 'rb').read())
v = h.hexdigest()[:10]
js = ("<script>(function(){var B='%s';function chk(){fetch('version.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json()})"
      ".then(function(j){if(!j||!j.v||j.v===B)return;try{if(sessionStorage.getItem('bdc_v')===j.v)return;sessionStorage.setItem('bdc_v',j.v)}catch(e){}"
      "var u=new URL(location.href);u.searchParams.set('v',j.v);location.replace(u.toString())}).catch(function(){})}"
      "chk();document.addEventListener('visibilitychange',function(){if(!document.hidden)chk()});setInterval(chk,600000)})();</script>") % v
for p in pages:
    s = open(f'{d}/{p}', encoding='utf-8').read()
    i = s.rindex('</body>'); s = s[:i] + js + '\n' + s[i:]
    open(f'{d}/{p}', 'w', encoding='utf-8').write(s)
json.dump({'v': v}, open(f'{d}/version.json', 'w'))
print('version', v)
