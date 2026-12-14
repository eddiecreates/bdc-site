"""Build one private, network-free test file outside docs. Uses the same source as production."""
from pathlib import Path
import base64, re, json, sys, subprocess, tempfile, mimetypes
root=Path(__file__).resolve().parents[1]
photos=Path(sys.argv[1])
dest=Path(sys.argv[2]).resolve()
assert root.parent/'docs' not in dest.parents
def data(p):
 return 'data:'+(mimetypes.guess_type(p.name)[0] or 'application/octet-stream')+';base64,'+base64.b64encode(p.read_bytes()).decode()
with tempfile.TemporaryDirectory() as d:
 subprocess.run([sys.executable,root/'build/assemble.py',root/'app',d],check=True)
 s=(Path(d)/'index.html').read_text()
a=root/'app/assets'
files={p.name:data(p) for place in ['players','seasons'] for p in (photos/place).iterdir() if p.suffix in ('.png','.webp')}
files.update({p.name:data(p) for p in [a/'trophy.bin',a/'vendor/three.module.min.js',a/'vendor/modern-screenshot.js']})
s=re.sub(r'\$\{IMG_BASE\}players/\$\{([^}]+)\}(-[\w-]+\.(?:webp|png))',r"${practiceAsset(\1 + '\2')}",s)
s=s.replace("'https://eddiecreates.github.io/bdc-assets/seasons/' + r['Logo file'].trim()", "practiceAsset(r['Logo file'].trim())")
for name in ('./assets/trophy.bin','./assets/vendor/three.module.min.js','assets/vendor/modern-screenshot.js'):
 s=s.replace("'"+name+"'", "practiceAsset('"+name.split('/')[-1]+"')")
s=s.replace('assets/grain.png',data(a/'grain.png'))
s=re.sub(r'<link [^>]+>', '',s)
s=s.replace('assets/favicon.png',data(a/'favicon.png'))
css=(a/'fonts/fonts.css').read_text()
css=re.sub(r'url\(([^)]+)\)',lambda m:'url('+data(a/'fonts'/m[1])+')',css)
s=s.replace('</head>',"""<style id="club-fonts">"""+css+"""
.test-picker{display:flex;align-items:center;justify-content:center;gap:14px;background:#262a32;color:white;letter-spacing:1px;font:700 13px 'Barlow Condensed';padding:5px}
.test-picker select{font:600 13px Inter;padding:5px;border-radius:5px;background:#101216;color:white}
@media print{.test-picker{display:none}}
</style></head>""")
s=s.replace('<head>',"""<head><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src blob: data:; style-src 'unsafe-inline'; script-src 'unsafe-inline' blob: data:; connect-src data: blob:; font-src data:; media-src blob: data:">""")
s=re.sub(r'https://script.google.com/macros/s/[\w-]+/exec','https://script.google.com/macros/practice',s)
s=s.replace('const LIVE = true;', 'const LIVE = false;')
s=s.replace('  if (cached && cached.nights)', '  if (false)').replace("const cached = getLS(CK);","const cached = null;")
s=s.replace('localStorage','practiceStorage').replace('sessionStorage','practiceStorage')
s=s.replace('<body class="boot">','''<body class="boot"><script>
const practiceStorage = { getItem(k){return this[k]??null},setItem(k,v){this[k]=String(v)},removeItem(k){delete this[k]} };
const practiceFiles = '''+json.dumps(files)+''';
function practiceAsset(name){
 const src=practiceFiles[name];
 if (!src || src.startsWith('blob:')) return src||'';
 const [prefix,content]=src.split(',');
 const bytes=Uint8Array.from(atob(content),c=>c.charCodeAt(0));
 return practiceFiles[name]=URL.createObjectURL(new Blob([bytes],{type:prefix.slice(5,-7)}));
}
'''+(root/'test/practice.js').read_text()+'''</script>''')
s=s.replace('Your 4-digit PIN. You only type it once on this device.', 'Practice only. Use any four digits. No changes leave this file.')
dest.write_text(s)
