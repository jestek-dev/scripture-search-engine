"""Renders the nine word pages whole from word-pages.json, every passage with its full text, in the order shown.
Usage (from this folder): python3 -I render-word-pages.py <repo> > pages-rendered.md"""
import json, re, sqlite3, sys
db = sqlite3.connect(f'file:{sys.argv[1]}/pipeline/output/fixture.db?mode=ro', uri=True)
def text(ref):
    m = re.match(r'(.+) (\d+):(\d+)(?:-(\d+))?$', ref)
    return ' '.join(r[0] for r in db.execute("select v.text from verses v join books k on k.id=v.book_id where v.translation_id=1 and k.name=? and v.chapter=? and v.verse between ? and ? order by v.verse", (m.group(1), int(m.group(2)), int(m.group(3)), int(m.group(4) or m.group(3)))))
wp = json.load(open(sys.argv[2] if len(sys.argv) > 2 else 'word-pages.json'))
print("# The nine word pages, whole, under Jesse's rule of 2026-12-29\n\nA single word shows the chosen passages first, then every verse that holds the word, at lower priority.\n")
for pg in wp['pages']:
    n = 0
    def rows(title, refs):
        global n
        if not refs: return
        print(f'\n**{title}**\n')
        for r in refs:
            n += 1; print(f'{n}. **{r}** {text(r)}')
    print(f"\n## `{pg['q']}`")
    rows(f"First, the chosen passages (page {pg['leadFrom']})", pg['lead'])
    rows('Then, more hand-chosen passages of the theme', pg['themeFollow'])
    rows('Then, verses that hold the word, read and chosen to come first', pg['first'])
    rows('Then, the other verses that hold the word: plain uses', pg['lowerPlain'])
    rows('Then, the other verses that hold the word: hard ones', pg['lowerHard'])
    rows('Last', pg['last'])
    if 'close' in pg: rows('Close (a chosen passage, moved to the last row)', [pg['close']])
    if not (pg['first'] or pg['lowerPlain'] or pg['lowerHard']): print('\nNo verse that holds the word follows.')
    if pg['off']:
        print('\n**Not shown**\n')
        for r, why in pg['off'].items(): print(f'- **{r}** {text(r)} — *{why}*')
