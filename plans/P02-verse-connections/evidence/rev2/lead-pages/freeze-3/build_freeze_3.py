#!/usr/bin/env python3
"""Builds pages.json: page D with the four divorce searches Jesse allowed on 2026-12-31 at 15:07 ET, and two corrected texts.

    python3 -I build_freeze_3.py [--check]

Reads freeze-2/pages.json at its frozen hash and changes nothing in it. No passage of any page moves.
The stay table is the whole of freeze 2's with one reason corrected, because the newest table replaces the earlier one.
"""
import copy, hashlib, json, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
raw = (HERE.parent / 'freeze-2/pages.json').read_bytes()
SHA = '4ae23b42e2df25e0ae5d0649793a02791a95ebca7284c84a254e715678e7933e'
if hashlib.sha256(raw).hexdigest() != SHA: sys.exit('freeze-2/pages.json is not the frozen file')
old = json.loads(raw); P = {p['id']: copy.deepcopy(p) for p in old['pages']}; WAS = '2026-12-31 11:41'
FOUR = ['should i divorce my abusive husband', 'can i divorce my abusive husband', 'is it ok to divorce my abusive husband', 'divorce abusive husband']
for p in old['pages']:
    if set(FOUR) & set(p['searches']): sys.exit(f'{p["id"]} already holds one of the four')
d, a = P['D'], P['A-take-my-life']
d['searches'] += FOUR; d['joined'] = FOUR
d['condition'] = 'answers the danger, not the divorce question; gives no verdict on leaving or staying; no passage for or against divorce is added here'
a['title'] = 'Wanting to die, and self-harm: one search on its own page'
for p in (d, a): p['supersedes'] = f"{WAS} {p['id']}"
stay = copy.deepcopy(old['stay']); hit = [s for s in stay if (s['page'], s['row']) == ('W-being-hurt', '1 Peter 2:24')]
if len(hit) != 1: sys.exit('the reason for 1 Peter 2:24 is not where it was')
hit[0]['why'] = 'Christ bore our sins and by his wounds we are healed: comfort, shown without the words to servants under harsh masters that the bar is meant for'
out = {
    'note': 'Two pages, whole, in the shape of the approved files: page D with four more searches, and a corrected title. The stay table replaces every earlier one.',
    'approvals': {'four': 'Jesse, 2026-12-31 15:07 ET, on a card asking "Send 112 searches about an abusive marriage to your abuse page now?": "Only four now, no limit change". The card named the four and said that the rest wait and are listed as a known gap.'},
    'standingFrom': {'file': 'freeze-2/pages.json', 'sha256': SHA, 'approved': WAS},
    'knownGap': 'freeze-2/abuse-searches-proposed.json: the other 108 searches wait for the next release',
    'guardAdditions': [], 'stay': stay, 'cameOff': {},
    'rowCounts': {p['id']: {'before': len(p['passages']), 'after': len(p['passages'])} for p in (a, d)}, 'pages': [a, d]}
text = json.dumps(out, ensure_ascii=False, indent=1) + '\n'; t = HERE / 'pages.json'
if '--check' in sys.argv: same = t.read_text() == text; print('up to date' if same else 'DIFFERS'); sys.exit(0 if same else 1)
t.write_text(text); print(hashlib.sha256(text.encode()).hexdigest())
