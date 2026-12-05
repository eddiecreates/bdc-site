#!/usr/bin/env python3
"""Adds the mixed look (flat surfaces, motion and shiny medals kept, season colour strip) as the last style on the page."""
import os, sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
css = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mixed.css'), encoding='utf-8').read()
assert 'id="mixed"' not in s and s.count('</body>') == 1
s = s.replace('</body>', '<style id="mixed">\n' + css + '\n</style>\n</body>', 1)
open(p, 'w', encoding='utf-8').write(s); print('mixed look applied')
