#!/usr/bin/env python3
"""Writes a settled raise into the readers' sheets (READERS-RULES section 10).
    python3 raise_records.py <reading dir> <rows.jsonl>
Each row: {"book","chapter","at","theme", then any of "why","quotes","to","reach","sources","consulted","search","question","safe","not_for","label"}.
Only a record that stands as supporting for "not the main subject" is touched: it becomes `direct`, keeps `was:`, and gets
the row's fields. The desk refuses it unless the reviews show the two readers who agreed."""
import json, re, sys
base, rows = sys.argv[1], [json.loads(l) for l in open(sys.argv[2]) if l.strip()]
by = {}
for r in rows: by.setdefault(f"{base}/sheets/{r['book'].lower().replace(' ', '-')}/{r['chapter']}.yaml", []).append(r)
done = 0
unquote = lambda s: s.strip().strip('"\'')
for path, rs in by.items():
    lines = open(path).read().split('\n')
    starts = [i for i, l in enumerate(lines) if re.match(r'  - at:', l)]
    for r in rs:
        hit = []
        for i in starts:
            j = i + 1
            while j < len(lines) and re.match(r'    |\s*$|\s*#', lines[j]) and lines[j].strip() != '': j += 1
            block = lines[i:j]
            get = lambda k: next((unquote(l.split(':', 1)[1]) for l in block if re.match(rf'(  - |    ){k}:', l)), None)
            if get('at') == r['at'] and get('theme') == r['theme']: hit.append((i, j, block, get))
        if len(hit) != 1: sys.exit(f"{path} {r['at']} {r['theme']}: {len(hit)} records")
        i, j, block, get = hit[0]
        if get('grade') != 'supporting' or get('because') != 'not-the-main-subject': sys.exit(f"{path} {r['at']} {r['theme']}: stands as {get('grade')} for {get('because')}")
        new = {k: v for k, v in r.items() if k not in ('book', 'chapter', 'at', 'theme') and v not in (None, [], {})}
        out, skip = [], False
        for l in block:
            m = re.match(r'(  - |    )(\w+):', l)
            if m: skip = m[2] in new or m[2] == 'because'
            if skip: continue
            out.append('    grade: direct' if m and m[2] == 'grade' else l)
        out += ['    was: not-the-main-subject'] + [f'    {k}: {json.dumps(v, ensure_ascii=False)}' if k != 'safe' else f'    safe: {v}' for k, v in new.items()]
        lines[i:j] = out; done += 1
        starts = [k for k, l in enumerate(lines) if re.match(r'  - at:', l)]
    open(path, 'w').write('\n'.join(lines))
print(done, 'records raised in', len(by), 'sheets')
