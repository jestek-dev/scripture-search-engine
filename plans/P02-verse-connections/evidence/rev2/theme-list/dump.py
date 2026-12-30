# Lists every verse that prints a counted form, with a short window of text.  python3 -I dump.py <repo> '<regex>' [G-regex]
import re, sqlite3, sys
c = sqlite3.connect('file:%s/pipeline/output/fixture.db?mode=ro' % sys.argv[1], uri=True)
rx = re.compile(sys.argv[2], re.I); g = re.compile(sys.argv[3], re.I) if len(sys.argv) > 3 else None
W = int(__import__('os').environ.get('W', '55'))
ab = {}
n = 0
for b, ch, v, t in c.execute("select b.name, v.chapter, v.verse, v.text from verses v join books b on b.id=v.book_id where v.translation_id=1 order by b.id, v.chapter, v.verse"):
    m = rx.search(t)
    if not m: continue
    n += 1
    s = max(0, m.start() - W); e = min(len(t), m.end() + W)
    tag = ('G ' if g.search(t) else 'H ') if g else ''
    print(f"{tag}{b} {ch}:{v} | {t[s:e]}")
print('TOTAL', n, file=sys.stderr)
