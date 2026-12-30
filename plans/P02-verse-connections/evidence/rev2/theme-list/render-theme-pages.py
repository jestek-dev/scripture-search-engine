# Renders theme-pages.json for reading: theme cards, pages with the text of every chosen passage, word pages by group.
#   python3 -I render-theme-pages.py <repo> > pages-rendered.md      (FULL=1 prints the text of every row)
import json, os, re, sqlite3, sys
c = sqlite3.connect('file:%s/pipeline/output/fixture.db?mode=ro' % sys.argv[1], uri=True)
FULL = os.environ.get('FULL') == '1'
def text(ref, n=400):
    m = re.match(r'^(.+?) (\d+):(\d+)(?:-(\d+))?$', ref)
    b, ch, a, z = m.group(1), int(m.group(2)), int(m.group(3)), int(m.group(4) or m.group(3))
    t = ' '.join(r[0] for r in c.execute("select v.text from verses v join books b on b.id=v.book_id where v.translation_id=1 and b.name=? and v.chapter=? and v.verse between ? and ? order by v.verse", (b, ch, a, z)))
    return t if len(t) <= n else t[:n] + ' …'
d = json.load(open('theme-pages.json'))
print('# New themes and their pages (not built)\n')
print('## Themes\n')
for t in d['themes']:
    print('### %s (`%s`)\n' % (t['label'], t['id']))
    for k in ('covers', 'doesNotCover', 'rulesOut'): print('- **%s:** %s' % (k, t[k]))
    print('- **neighbours:** %s\n- **crisis:** %s\n- **pages:** %s\n- **status:** %s\n' % (', '.join(t['neighbours']), t['crisis'], ', '.join(t['pages']), t['status']))
print('## Pages (a listed search shows these passages)\n')
for p in d['pages']:
    print('### %s. %s\n\nTheme: %s\n\nSearches: %s\n' % (p['id'], p['title'], p['theme'], '; '.join('`%s`' % s for s in p['searches'])))
    for i, r in enumerate(p['passages'], 1): print('%d. **%s** (%s) %s' % (i, r, p['why'].get(r, ''), text(r)))
    print()
print('## Single-word pages (chosen passages, then every verse that prints the word)\n')
done = set()
for w in d['wordPages']:
    key = (w['leadFrom'], w['word'])
    if key in done: continue
    done.add(key)
    qs = [x['q'] for x in d['wordPages'] if (x['leadFrom'], x['word']) == key]
    print('### %s\n\nChosen passages: page %s%s. Counted: %s. Rows: %d.\n' % (', '.join('`%s`' % q for q in qs), w['leadFrom'], (' (with %s moved to the last row)' % w['close']) if w['close'] else '', w['counts'], w['rows']))
    for n in w['notes']: print('- ' + n)
    if w['closeWhy']: print('- ' + w['closeWhy'])
    for g, label in (('first', 'First (sound when read alone)'), ('lowerPlain', 'Plain uses'), ('lowerHard', 'Hard (lowest)'), ('last', 'Last row')):
        rows = w[g]
        if not rows: continue
        print('\n**%s, %d:**\n' % (label, len(rows)))
        if FULL or g in ('first', 'last') or len(rows) <= 30:
            for r in rows: print('- %s: %s' % (r, text(r, 260)))
        else:
            print('; '.join(rows))
    if w['close']: print('\n**Last row (a chosen passage moved here):** %s: %s' % (w['close'], text(w['close'])))
    if w['notFormVerses']: print('\n**Set aside (the word in another sense):** ' + '; '.join('%s (%s)' % kv for kv in w['notFormVerses'].items()))
    if w['off']: print('\n**Left off:** ' + '; '.join('%s (%s)' % kv for kv in w['off'].items()))
    print()
print('## Searches joined to a page Jesse already approved\n')
for j in d['joins']: print('- `%s` joins page %s: %s' % (j['search'], j['page'], j['why']))
print('\n## Left alone\n')
for j in d['leftAlone']: print('- `%s`: %s. %s' % (j['search'], j['state'], j['why']))
