#!/usr/bin/env python3
"""Join the readable source in src/app/ into finished pages.
usage: assemble.py APP_DIR OUT_DIR
index.html holds the page's markup; each <!-- include: a.css b.css --> line is replaced by those files, joined in order."""
import os, re, shutil, sys
app, out = sys.argv[1], sys.argv[2]
def build(name):
    s = open(os.path.join(app, name), encoding='utf-8').read()
    return re.sub(r'\n<!-- include: ([^>]*?) -->\n', lambda m: ''.join(open(os.path.join(app, f), encoding='utf-8').read() for f in m.group(1).split()), s)
shutil.rmtree(out, ignore_errors=True); os.makedirs(out)
open(out + '/index.html', 'w', encoding='utf-8').write(build('index.html'))
for f in ['week.html', 'manifest.webmanifest']: shutil.copy(os.path.join(app, f), out)
# Safari also requests the conventional touch icon directly from the site root.
shutil.copyfile(os.path.join(app, "assets", "apple-touch-icon.png"), os.path.join(out, "apple-touch-icon.png"))
shutil.copytree(os.path.join(app, 'assets'), out + '/assets')   # icons, preview image, vendor/ (loaded on demand)
