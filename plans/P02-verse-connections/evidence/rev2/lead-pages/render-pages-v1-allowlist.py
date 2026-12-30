"""Renders the nine lead pages whole from follow-lists.json: the lead, what may follow, and every verse left off with its
reason, each with its full text. Usage (from this folder): python3 -I render-pages.py <repo> > pages-rendered.md"""
import json, re, sqlite3, sys
db = sqlite3.connect(f'file:{sys.argv[1]}/pipeline/output/fixture.db?mode=ro', uri=True)
def text(ref):
    m = re.match(r'(.+) (\d+):(\d+)(?:-(\d+))?$', ref)
    if not m:
        m2 = re.match(r'(.+) (\d+)$', ref)
        rows = db.execute("select v.text from verses v join books k on k.id=v.book_id where v.translation_id=1 and k.name=? and v.chapter=? order by v.verse", (m2.group(1), int(m2.group(2)))).fetchall()
    else:
        rows = db.execute("select v.text from verses v join books k on k.id=v.book_id where v.translation_id=1 and k.name=? and v.chapter=? and v.verse between ? and ? order by v.verse", (m.group(1), int(m.group(2)), int(m.group(3)), int(m.group(4) or m.group(3)))).fetchall()
    return ' '.join(r[0] for r in rows)
fl = json.load(open('follow-lists.json')); cand = json.load(open('follow-candidates.json'))
print('# The nine bare-word pages, whole (proposed; not yet seen by Jesse)\n')
for pg in fl['pages']:
    c = cand[pg['q']]
    print(f"\n## `{pg['q']}`\n")
    print(f"**First, the encouraging passages** (page {c['leadFrom']}):\n")
    for i, r in enumerate(c['lead'], 1): print(f"{i}. **{r}** {text(r)}")
    may = pg['themeFollow'] + pg['follow']
    print('\n**Then:** ' + ('' if may else 'nothing. ' + pg.get('remark', '')) + '\n')
    for i, r in enumerate(may, len(c['lead']) + 1): print(f"{i}. **{r}** {text(r)}")
    if pg.get('themeLeftOff') or pg['leftOff']:
        for r, why in pg.get('themeLeftOff', {}).items(): print(f"\n**Hand-chosen passage of the theme, left off:** **{r}** {text(r)} — *{why}*")
        print('\n**Left off** (every other verse that holds the word):\n')
        for r, (cat, why) in pg['leftOff'].items(): print(f"- **{r}** {text(r)} — *[{cat}] {why}*")
    if may and pg.get('remark'): print('\n' + pg['remark'])
