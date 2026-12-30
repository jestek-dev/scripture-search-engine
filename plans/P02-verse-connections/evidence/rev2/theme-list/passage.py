# Prints the text of passages from the test database.  python3 -I passage.py <repo> "James 1:19-20" "Psalms 4:4" ...
import re, sqlite3, sys
c = sqlite3.connect('file:%s/pipeline/output/fixture.db?mode=ro' % sys.argv[1], uri=True)
def text(ref):
    m = re.match(r'^(.+?) (\d+):(\d+)(?:-(\d+))?$', ref)
    if not m: return None
    b, ch, a, z = m.group(1), int(m.group(2)), int(m.group(3)), int(m.group(4) or m.group(3))
    rows = c.execute("select v.verse, v.text from verses v join books b on b.id=v.book_id where v.translation_id=1 and b.name=? and v.chapter=? and v.verse between ? and ? order by v.verse", (b, ch, a, z)).fetchall()
    if len(rows) != z - a + 1: return None
    return ' '.join(t for _, t in rows)
if __name__ == '__main__':
    w = int(__import__('os').environ.get('W', '0'))
    for r in sys.argv[2:]:
        t = text(r)
        print(r, '|', (t if not w else t[:w]) if t else 'NOT FOUND')
