# Compact view of today-fixture.json / today-shipped.json: one line per search per database (first five, theme rows
# marked *), barred passages with positions, then each distinct word-match passage that stands in a first five, once,
# with its text.   python3 -I compact.py <group-id>...
import json, sys
T = json.load(open('today-fixture.json')); S = json.load(open('today-shipped.json'))
want = sys.argv[1:]
for gt, gs in zip(T['groups'], S['groups']):
    if want and gt['id'] not in want: continue
    print(f"\n######## {gt['id']}: {gt['label']}")
    seen = {}
    for st, ss in zip(gt['searches'], gs['searches']):
        print(f"\n== {st['q']} | fires: {', '.join(x.split('<')[0] for x in st['fires']) or 'none'}" + ('' if st['fires']==ss['fires'] else f" | shipped: {', '.join(x.split('<')[0] for x in ss['fires']) or 'none'}") + (f" | corrected {st['corrections'][0]['typed']}->{st['corrections'][0]['corrected']}" if st['corrections'] else '') + (f" | n={st['count']}/{ss['count']}" if min(st['count'],ss['count'])<25 else ''))
        for name, s in (('T', st), ('S', ss)):
            five = '; '.join(('*' if r['themes'] else '') + r['ref'] for r in s['rows'][:5])
            own = '; '.join(f"{b}@{r['pos']}" for r in s['rows'] for b in r['barredOwn'])
            oth = '; '.join(f"{b}@{r['pos']}" for r in s['rows'] for b in r['barredOther'])
            if name == 'S' and [r['ref'] for r in ss['rows'][:5]] == [r['ref'] for r in st['rows'][:5]]: five = '(same five)'
            print(f"  {name}: {five}" + (f"  ||BARRED {own}" if own else '') + (f"  ||other-family {oth}" if oth else ''))
            for r in s['rows'][:5]:
                if not r['themes']: seen.setdefault(r['ref'], r['excerpt'])
    print(f"\n-- word-match passages standing in a first five ({len(seen)}):")
    for k, v in seen.items(): print(f"  {k}: {v[:170]}")
