#!/usr/bin/env python3
"""Checks the chapter shortlists against the committed extracts, both ways.

  python3 -I plans/P02-verse-connections/build/6a/check_shortlists.py <repo>

Fails (exit 1) when an extract line is missing from its chapter's shortlist, when a shortlist line has no
extract line behind it, when a chapter has no shortlist, or when a shortlist names a theme not on the list.
"""
import sys, os, json, glob, collections
R = sys.argv[1]; L = os.path.join(R, 'ontology', 'reading-list')
def rows(name): return [json.loads(l) for l in open(os.path.join(L, 'extracts', name)) if l.strip()]
ids = {t['id'] for t in json.load(open(os.path.join(L, 'theme-ids.json')))['themes']}
want = collections.Counter(); have = collections.Counter()
for h in rows('hand-links.jsonl'):
    for c in range(h['chapter'], h['chapterEnd'] + 1): want[('hand', h['book'], c, h['theme'], h['ref'])] += 1
for t in rows('august-tags.jsonl'): want[('august', t['book'], t['chapter'], t['theme'] or '?' + t['tag'], t['cites'])] += 1
for x in rows('sweep-candidates.jsonl'): want[('sweep', x['book'], x['chapter'], x['theme'] or '?' + x['tag'], x['kind'], x['ref'])] += 1
for w in rows('wording-matches.jsonl'): want[('wording', w['book'], w['chapter'], w['theme'])] += 1
for r in rows('torrey-refs.jsonl'): want[('torrey', r['book'], r['chapter'], r['heading'], r['point'], r['verseStart'], r['verseEnd'])] += 1
problems = []; chapters = 0
for p in sorted(glob.glob(os.path.join(L, 'shortlists', '*.json'))):
    d = json.load(open(p)); b = d['book']
    for ch in d['chapters']:
        chapters += 1; c = ch['chapter']
        for t in ch['themes']:
            if t['theme'] not in ids: problems.append('%s %d names a theme not on the list: %s' % (b, c, t['theme']))
            f = t['from']
            if not f: problems.append('%s %d %s has no source' % (b, c, t['theme']))
            for ref in f.get('hand', []): have[('hand', b, c, t['theme'], ref)] += 1
            for cite in f.get('august', []): have[('august', b, c, t['theme'], cite)] += 1
            for s in f.get('sweep', []): have[('sweep', b, c, t['theme'], s['kind'], s['ref'])] += 1
            if 'wording' in f: have[('wording', b, c, t['theme'])] += 1
        for n in ch['tags_with_no_theme']:
            if n['source'] == 'august': have[('august', b, c, '?' + n['tag'], n['ref'])] += 1
            else: have[('sweep', b, c, '?' + n['tag'], n['source'][6:], n['ref'])] += 1
        for r in ch['torrey']: have[('torrey', b, c, r['heading'], r['point'], r['verseStart'], r['verseEnd'])] += 1
if chapters != 1189: problems.append('%d chapters have a shortlist, not 1,189' % chapters)
for k in want:
    if want[k] != have[k]: problems.append('in the extracts %d time(s), in the shortlists %d: %r' % (want[k], have[k], k))
for k in have:
    if k not in want: problems.append('in a shortlist with no extract line behind it: %r' % (k,))
by = collections.Counter(k[0] for k in have.elements())
print('chapters', chapters, 'lines by source', dict(by))
print('Problems:', len(problems))
for x in problems[:20]: print('  ', x)
sys.exit(1 if problems else 0)
