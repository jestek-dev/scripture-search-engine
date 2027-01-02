#!/usr/bin/env python3
"""Build the folder an outside reviewer reads for one book: docs/reviews/<set>/round-<n>/.
    python3 review_folder.py <repo> <set> <Book name> <practice chapters or -> <round> <sealed dir>
The sealed dir (outside the repository) must hold controls.json (the planted wrong links); key.json is written there.
In the repository go links.md (themes, text near each link, the numbered links), all-links.md (every link at any
grade, planted ones among them), text.md (the whole book) and README.md. The guide is docs/reviews/REVIEWER-GUIDE.md."""
import glob, json, os, re, subprocess, sys
repo, sett, book, practice, rnd, sealed = sys.argv[1:7]
here = os.path.dirname(os.path.abspath(__file__)); out = f'{repo}/docs/reviews/{sett}/round-{rnd}'; os.makedirs(out, exist_ok=True)
assert not os.path.abspath(sealed).startswith(os.path.abspath(repo)), 'the sealed folder must be outside the repository'
tmp = f'{sealed}/packet.tmp.md'
env = dict(os.environ, REVIEW_ROUND=f'round {rnd}')
print(subprocess.run([sys.executable, f'{here}/outside_packet_book.py', repo, sett, '' if practice == '-' else practice, f'{sealed}/controls.json', tmp, f'{sealed}/key.json'], env=env, capture_output=True, text=True, check=True).stdout.strip())
s = open(tmp).read(); os.remove(tmp); i = s.index('# Part 1.')
n = len(re.findall(r'^\*\*\d+\.\*\*', s, re.M))
head = f"# {book}: the links to check (round {rnd})\n\nRead `docs/reviews/REVIEWER-GUIDE.md` first; it says what to look for and how to answer. There are **{n}** numbered links. A few are known to be wrong.\n\n"
open(f'{out}/links.md', 'w').write(head + s[i:])
# every link at any grade, with the planted ones, so a reviewer can look for what is missing
rows = set()
for m in re.finditer(r'^\*\*\d+\.\*\* ' + re.escape(book) + r' (\S+) \| theme: \*\*([a-z0-9-]+)\*\* \((\w+)\)', s, re.M): rows.add((m[1], m[2], m[3]))
for f in sorted(glob.glob(f'{repo}/ontology/connections/{sett}/*.jsonl')):
    for r in map(json.loads, open(f)):
        hand = r.get('status') == 'note' and r.get('already_hand_linked')
        if not hand and (r.get('grade') not in ('central', 'direct', 'supporting') or r.get('status') == 'held'): continue
        a, b = r['passage']['from'], r['passage']['to']
        ref = f"{a['chapter']}:{a['verse']}" + ('' if a == b else f"-{b['verse']}" if a['chapter'] == b['chapter'] else f"-{b['chapter']}:{b['verse']}")
        if not any(x[0] == ref and x[1] == r['theme'] for x in rows): rows.add((ref, r['theme'], 'already in the engine' if hand else r['grade']))
key = lambda x: tuple(int(v) for v in re.findall(r'\d+', x[0])[:2]) + (x[1],)
open(f'{out}/all-links.md', 'w').write(f"# {book}: every link, at any grade\n\n`supporting` means the passage only touches the theme. `already in the engine` means the link was chosen by hand earlier and is live; it is complete as it stands, so do not report it as missing. Use this list to look for what is missing or graded too low.\n\n| Passage | Theme | Grade |\n|---|---|---|\n" + ''.join(f'| {a} | {t} | {g} |\n' for a, t, g in sorted(rows, key=key)))
data = json.load(open(f'{repo}/pipeline/fixtures/web-subset.json')); verses = data if isinstance(data, list) else data['verses']
txt, ch = [f'# {book} (World English Bible)\n'], None
for v in verses:
    if v['book_name'] != book: continue
    if v['chapter'] != ch: ch = v['chapter']; txt.append(f'\n## {book} {ch}\n')
    txt.append(f"{v['verse']} {v['text']}")
open(f'{out}/text.md', 'w').write('\n'.join(txt) + '\n')
cards = [json.loads(l) for l in open(f'{repo}/ontology/reading-list/cards.jsonl')]
INTERNAL = re.compile(r'Jesse|approved page|approved bar|hand file|\.ya?ml|held list|\bP0[12]\b|critic', re.I)
clean = lambda t: ' '.join(q for q in re.split(r'(?<=[.;])\s+', t or '') if not INTERNAL.search(q)).rstrip(';')
open(f'{repo}/docs/reviews/THEMES.md', 'w').write('# Every theme, and what it covers\n\n' + ''.join(f"- **{c['id']}**: {clean(c['covers']['text'])}\n" for c in sorted(cards, key=lambda c: c['id'])))
open(f'{out}/README.md', 'w').write(f"# {book}, round {rnd}\n\nFor a reviewer: read `docs/reviews/REVIEWER-GUIDE.md`, then `links.md` here.\n\n- `links.md`: the {n} numbered links, with the themes and the Bible text beside them.\n- `all-links.md`: every link at any grade, for your own sweep.\n- `text.md`: the whole book.\n- `../../THEMES.md`: every theme.\n- Save your review here as `review-<your name>.md`.\n")
print(f'{out}: {n} links, {len(rows)} rows in all-links')
