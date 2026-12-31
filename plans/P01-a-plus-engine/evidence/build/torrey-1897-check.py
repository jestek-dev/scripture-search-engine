#!/usr/bin/env python3
"""Is every Torrey reference this repository holds really in Torrey's book?

The file our Torrey data was taken from is lost. This compares the data with two
other copies of the same 1897 book, held outside the repository (their checksums
are in /mnt/project-files/sources/torrey-1897/PROVENANCE.md):

  python3 -I torrey-1897-check.py ccel-ttt.xml newtopicaltextbo00torr_djvu.txt

CCEL's text is probably what the lost file was made from: both double the same
two headings. It is a second copy, not an independent witness. The scan is one.

A reference counts as found when CCEL's copy has all its verses under the same
topic. One not found there is looked up by its own line, and then by hand in the
OCR of the 1897 scan (BY_HAND): each phrase must still be in the scan as given.
"""
import collections, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
OSIS = ('Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Prov Eccl Song Isa Jer '
        'Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal Matt Mark Luke John Acts Rom 1Cor 2Cor Gal '
        'Eph Phil Col 1Thess 2Thess 1Tim 2Tim Titus Phlm Heb Jas 1Pet 2Pet 1John 2John 3John Jude Rev').split()
# CCEL's markup points every reference to a one-chapter book at verse 1; its printed text is right.
ONE_CHAPTER = {'Obadiah': 'Ob', 'Philemon': 'Phm', '2 John': '2Jo', '3 John': '3Jo', 'Jude': 'Jude'}
# Slips in CCEL's copy, and one range it marks up wrongly.
BY_HAND = {
    ('Deceit', 'Obadiah', 1, 7): 'Use, to themselves. Jer. 37: 9. Oba.3:7.',  # verses 3 and 7
    ('Heedfulness', 'Philippians', 3, 2): 'Against false teachers. Phi. 3: 2.',
    ('Kings', '2 Samuel', 2, 4): 'David. 2 Sam. 2: 4, to 1 Kin. 2:11.',
    ('Kings', '1 Kings', 2, 11): 'David. 2 Sam. 2: 4, to 1 Kin. 2:11.',
    ('Vows', 'Leviticus', 22, 18): 'Offering sacrifices. Lev. 7: 16. Lev. 22: 18,22.',
}
# Two headings CCEL's copy lost; build_dataset.py records the same. Their lines stand under these.
UNDER = {'Compassion and Sympathy': 'Communion With God', 'Parables of Christ': 'Parables'}
letters = lambda text: re.sub(r'[^a-z]', '', text.lower())
squeeze = lambda text: re.sub(r'\s+', ' ', text)


def names():
    source = (ROOT / 'pipeline/src/books.ts').read_text()
    found = re.findall(r"""\{\s*id:\s*(\d+),\s*name:\s*["']([^"']+)["']""", source)
    ordered = [name for _, name in sorted((int(i), name) for i, name in found)]
    assert len(ordered) == len(OSIS) == 66
    return dict(zip(OSIS, ordered))


def verses(osis, book):
    start, _, end = osis.replace('Bible:', '').partition('-')
    b, *at = start.split('.')
    if len(at) < 2:
        return {(book[b], int(at[0]) if at else 1, None)}  # a whole chapter
    chapter, first = map(int, at)
    if not end:
        return {(book[b], chapter, first)}
    last_book, *end_at = end.split('.')
    last_chapter, last = map(int, end_at)
    if last_book != b:
        return {(book[b], chapter, first), (book[last_book], last_chapter, last)}  # only its two ends
    if last_chapter == chapter:
        return {(book[b], chapter, v) for v in range(first, last + 1)}
    return ({(book[b], chapter, v) for v in range(first, 177)} | {(book[b], last_chapter, v) for v in range(1, last + 1)}
            | {(book[b], c, None) for c in range(chapter + 1, last_chapter)})


def printed(lines, point, ref):
    name, want = ONE_CHAPTER[ref['book']], set(range(ref['verseStart'], ref['verseEnd'] + 1))
    for line in lines:
        if not letters(line.split('\u2014')[0]).startswith(letters(point)[:40]):
            continue
        for run in re.findall(name + r' ([\d:,\- ]+)', line):
            parts = [re.match(r'(\d+)(?:-(\d+))?$', p) for p in re.split(r'[, ]+', run.strip(' ,').replace('1:', ''))]
            if want <= {v for p in parts if p for v in range(int(p[1]), int(p[2] or p[1]) + 1)}:
                return True
    return False


def main(xml_path, scan_path):
    xml, scan, book = Path(xml_path).read_text(), squeeze(Path(scan_path).read_text()), names()
    by_topic = collections.defaultdict(set)
    for title, body in re.findall(r'<term[^>]*>(.*?)</term>(.*?)(?=<term|\Z)', xml, re.S):
        for osis in re.findall(r'osisRef="([^"]+)"', body):
            by_topic[letters(re.sub(r'<[^>]+>', '', title))] |= set().union(*(verses(o, book) for o in osis.split()))
    lines = re.sub(r'<[^>]+>', '', xml).split('\n')
    count, wrong = collections.Counter(), []
    for topic in json.loads((ROOT / 'docs/research/torrey-topical/torrey-miller-topics.json').read_text()):
        name = topic['torreyTopic']
        held = by_topic[letters(UNDER.get(name, name))]
        for point in topic['points']:
            for ref in point['refs']:
                b, c = ref['book'], ref['chapter']
                if ref.get('verseStart'):
                    found = (b, c, None) in held or all((b, c, v) in held for v in range(ref['verseStart'], ref['verseEnd'] + 1))
                else:
                    found = any(k[:2] == (b, c) for k in held)
                key = (name, b, c, ref.get('verseStart'))
                if found:
                    count['under the same topic'] += 1
                elif b in ONE_CHAPTER and printed(lines, point['text'], ref):
                    count['one-chapter book, by the printed line'] += 1
                elif key in BY_HAND and BY_HAND[key] in scan:
                    count['by the 1897 scan'] += 1
                else:
                    wrong.append((key, point['text']))
    print(f'references held: {sum(count.values()) + len(wrong)}')
    for how, n in count.items():
        print(f'  {n:6} {how}')
    print(f'  {len(wrong):6} NOT FOUND', *wrong, sep='\n    ' if wrong else '')
    sys.exit(1 if wrong else 0)


if __name__ == '__main__':
    main(*sys.argv[1:])
