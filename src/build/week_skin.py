"""The score entry page (week.html). site-week.html is now written in the Version B look directly
(week sheet v2), so this step just copies it. Usage: week_skin.py <in> <out>"""
import sys
src, out = sys.argv[1:3]
open(out, 'w', encoding='utf-8').write(open(src, encoding='utf-8').read())
print('week.html copied')
