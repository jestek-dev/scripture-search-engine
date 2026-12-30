# Checks names.txt: every passage exists in the test database, no name is given twice, and writes names-proposed.yaml.
# python3 -I check-names.py <repo>
import re, sqlite3, sys, collections
c = sqlite3.connect('file:%s/pipeline/output/fixture.db?mode=ro' % sys.argv[1], uri=True)
def has(b, ch, v):
    return c.execute("select 1 from verses v join books b on b.id=v.book_id where v.translation_id=1 and b.name=? and v.chapter=? and v.verse=?", (b, ch, v)).fetchone() is not None
def ok(ref):
    m = re.match(r'^(.+?) (\d+):(\d+)(?:-(?:(\d+):)?(\d+))?$', ref)
    if not m: return False
    b, c1, v1 = m.group(1), int(m.group(2)), int(m.group(3))
    c2 = int(m.group(4) or c1); v2 = int(m.group(5) or v1)
    return has(b, c1, v1) and has(b, c2, v2) and (c2, v2) >= (c1, v1)
problems = []; rows = []; seen = collections.Counter(); section = None; held = False
for n, line in enumerate(open('names.txt'), 1):
    line = line.rstrip('\n')
    if line.startswith('## '): section = line[3:]; held = section == 'HELD'; continue
    if not line.strip() or line.startswith('#'): continue
    parts = [p.strip() for p in line.split('|')]
    if len(parts) != 5: problems.append('line %d: %d fields' % (n, len(parts))); continue
    name, also, passage, par, note = parts
    also = [a.strip() for a in also.split(';') if a.strip()]; par = [p.strip() for p in par.split(';') if p.strip()]
    for r in [passage] + par:
        if not ok(r): problems.append('line %d: passage not found: %s' % (n, r))
    for x in [name] + also:
        seen[x] += 1
        if not re.match(r"^[a-z0-9 ]+$", x): problems.append('line %d: name not in plain lower case: %s' % (n, x))
    rows.append(dict(section=section, name=name, also=also, passage=passage, parallels=par, note=note, held=held))
for x, k in seen.items():
    if k > 1: problems.append('name given %d times: %s' % (k, x))
with open('names-proposed.yaml', 'w') as f:
    f.write("# PROPOSED names for names.yaml (P02 DESIGN.md Item 9, change 4). Written by check-names.py from names.txt; do not edit by hand.\n# status: proposed, for P01's alias layer. A name is a locator only. `held` rows are not proposed.\n")
    for r in rows:
        f.write("- name: %s\n  status: %s\n  section: %s\n" % (r['name'], 'held' if r['held'] else 'proposed', r['section']))
        if r['also']: f.write("  also: [%s]\n" % ', '.join(r['also']))
        f.write("  passage: %s\n" % r['passage'])
        if r['parallels']: f.write("  parallels: [%s]\n" % ', '.join(r['parallels']))
        if r['note']: f.write('  note: "%s"\n' % r['note'].replace('"', "'"))
prop = [r for r in rows if not r['held']]
print('names proposed %d | other names %d | passages named %d | held %d' % (len(prop), sum(len(r['also']) for r in prop), sum(1 + len(r['parallels']) for r in prop), len(rows) - len(prop)))
for p in problems: print('PROBLEM', p)
print('Problems: %d' % len(problems))
