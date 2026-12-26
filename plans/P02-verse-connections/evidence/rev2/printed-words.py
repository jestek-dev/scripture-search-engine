# Item 3: the printed-word definition, run over every verse of the test database.
# A printed word is a run of letters or digits that may hold an apostrophe (’ or ') or a hyphen
# between two letters or digits. An apostrophe or hyphen at the edge of a run is not part of it.
# Comparison ignores capital letters. Usage: python3 -I printed-words.py <database> [out.json]
import sqlite3, re, sys, json, collections
db = sqlite3.connect('file:' + sys.argv[1] + '?mode=ro', uri=True)
V = db.execute('select id, text from verses order by id').fetchall()
WORD = re.compile(r"[^\W_]+(?:[’'\-][^\W_]+)*")
P = collections.defaultdict(set)
for vid, text in V:
    for w in WORD.findall(text.lower().replace("'", "’")):
        P[w].add(vid)
n = lambda w: len(P.get(w, ()))
out = {'verses': len(V), 'distinctPrintedWords': len(P)}
out['counts'] = {w: n(w) for w in ['father', 'father’s', 'fathers', 'fathers’', 'god', 'god’s', 'gods', 'go', 'ox', 'og',
                                   'might', 'willing', 'others', 'will', 'love', 'loved', 'stumbling-block', 'stumbling', 'block', 'obed-edom’s']}
out['godsPossessiveWithoutGod'] = len(P['god’s'] - P['god'])
# every apostrophe form, split into ’s forms and others, so the closed list of contractions can be read
aps = sorted(((w, len(s)) for w, s in P.items() if '’' in w), key=lambda x: -x[1])
out['apostropheFormsNotS'] = [(w, c) for w, c in aps if not w.endswith('’s')]
PRON = {'it', 'he', 'she', 'that', 'let', 'who', 'what', 'there', 'where', 'here', 'how', 'when', 'why'}
out['sFormsOnPronounLikeBases'] = [(w, c) for w, c in aps if w.endswith('’s') and w[:-2] in PRON]
out['hyphenatedForms'] = sum(1 for w in P if '-' in w)
out['hyphenAndApostrophe'] = [w for w in P if '-' in w and '’' in w]
out['digits'] = [w for w in P if re.search(r'\d', w)][:10]
json.dump(out, open(sys.argv[2], 'w') if len(sys.argv) > 2 else sys.stdout, ensure_ascii=False, indent=1)
