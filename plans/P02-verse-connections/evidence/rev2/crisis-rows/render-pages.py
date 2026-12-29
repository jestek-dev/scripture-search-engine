# Writes pages-rendered.md: every proposed page with the full World English Bible text of each passage, in order.
#   python3 -I render-pages.py
#   python3 -I render-pages.py <folder>   renders another batch (second batch: ../crisis-rows-2)
import json, os, sys
here = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
p = json.load(open(os.path.join(here, 'pages.json'))); t = json.load(open(os.path.join(here, 'pages-text.json')))
out = ['# Proposed crisis pages (2026-12-29), full text as the World English Bible has it', '']
for pg in p['pages']:
    out += [f"## Page {pg['id']}: {pg['title']}", '', f"Taken from: {pg['from']}."]
    if pg.get('condition'): out.append(f"Condition on this page: {pg['condition']}.")
    out += ['', 'Searches it would answer (' + str(len(pg['searches'])) + '): ' + '; '.join('`' + q + '`' for q in pg['searches']), '']
    for i, ref in enumerate(pg['passages']):
        out.append(f"{i + 1}. **{ref}**{' (new: in no hand-chosen theme as this passage)' if ref in pg['new'] else ''}: {t[ref]}")
    out.append('')
out += ['## Left without a page', ''] + [f"- `{x['q']}`: {x['why']}" for x in p['leftOut']] + ['', '## Passages proposed for the guard table (they stand on today\'s pages for these searches)', '']
for a in p['guardAdditions']:
    out.append(f"**{a['family']}**")
    out += [f"- {r}: {t[r][:260]}" for r in a['passages']] + ['']
open(os.path.join(here, 'pages-rendered.md'), 'w').write('\n'.join(out))
print(len('\n'.join(out)), 'characters')
