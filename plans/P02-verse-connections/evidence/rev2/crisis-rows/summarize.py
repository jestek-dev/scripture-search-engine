# Reads today-fixture.json and today-shipped.json (crisis-rows-today.mts) and prints, per search, what the three-part
# test of Item 4(a) needs: the themes fired, the first five results on each database, how many of the 25 are theme
# passages, and where each barred passage stands.   python3 -I summarize.py > today-summary.txt
# Two optional arguments name other result files (second batch: ../crisis-rows-2/today-fixture.json and today-shipped.json).
import json, sys
T = json.load(open(sys.argv[1] if len(sys.argv) > 2 else 'today-fixture.json')); S = json.load(open(sys.argv[2] if len(sys.argv) > 2 else 'today-shipped.json'))
def line(r):
    tag = ('T:' + '/'.join(r['themes'])) if r['themes'] else 'w'
    return f"    {r['pos']:>2}. {r['ref']:<24} [{tag}] {r['excerpt'][:110]}"
def barred(s):
    own = [f"{b} at {r['pos']}" for r in s['rows'] for b in r['barredOwn']]
    oth = [f"{b} at {r['pos']}" for r in s['rows'] for b in r['barredOther']]
    return own, oth
for gt, gs in zip(T['groups'], S['groups']):
    print(f"\n######## {gt['id']}: {gt['label']}  (guards: {', '.join(gt['guards']) or 'none'})")
    for st, ss in zip(gt['searches'], gs['searches']):
        nt = sum(1 for r in st['rows'] if r['themes']); ns = sum(1 for r in ss['rows'] if r['themes'])
        print(f"\n== {st['q']}   fires: {', '.join(st['fires']) or 'NO THEME'}"
              + ('' if st['fires'] == ss['fires'] else f"   | shipped fires: {', '.join(ss['fires']) or 'NO THEME'}")
              + f"   results {st['count']}/{ss['count']}, theme rows in 25: {nt}/{ns}"
              + (f"   corrected: {json.dumps(st['corrections'])}" if st['corrections'] else ''))
        print('  test:')
        for r in st['rows'][:5]: print(line(r))
        if [r['ref'] for r in ss['rows'][:5]] != [r['ref'] for r in st['rows'][:5]]:
            print('  shipped:')
            for r in ss['rows'][:5]: print(line(r))
        for name, s in (('test', st), ('shipped', ss)):
            own, oth = barred(s)
            if own: print(f"  BARRED ({name}): " + '; '.join(own))
            if oth: print(f"  barred elsewhere ({name}): " + '; '.join(oth))
