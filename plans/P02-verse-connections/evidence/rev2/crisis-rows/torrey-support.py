# Lists, for each passage named on the command line, the Torrey topics and points that cite a verse of it.
#   python3 -I torrey-support.py <torrey-miller-topics.json> "John 5:24" "Luke 15:4-7" ...
import json, re, sys
topics = json.load(open(sys.argv[1]))
for ref in sys.argv[2:]:
    m = re.match(r'^(.+?) (\d+):(\d+)(?:-(\d+))?$', ref)
    book, ch, a, b = m.group(1), int(m.group(2)), int(m.group(3)), int(m.group(4) or m.group(3))
    hits = []
    for t in topics:
        for p in t['points']:
            for r in p['refs']:
                if r['book'] == book and r['chapter'] == ch and r['verseStart'] <= b and r['verseEnd'] >= a:
                    hits.append(f"{t.get('torreyTopic') or t['millerHeading']}: {' / '.join(p['parents'] + [p['text']])} ({r['verseStart']}{'-' + str(r['verseEnd']) if r['verseEnd'] != r['verseStart'] else ''})")
    print(f"{ref}: {len(hits)} citation(s)")
    for h in hits[:8]:
        print('   ' + h[:170])
