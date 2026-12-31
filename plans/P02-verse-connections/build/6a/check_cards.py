#!/usr/bin/env python3
"""P02 Item 6a, Done-when 2: checks the theme cards by building them again from their sources.
    python3 -I plans/P02-verse-connections/build/6a/check_cards.py <repo>
1. The six draft theme files and their judgments are what the agreed cards give (build_draft_themes.py --check).
2. cards.jsonl is, byte for byte, what the judgments, the theme files and the three lists give (build_cards.py --check),
   and the build itself reports no problem.
3. Counts no build could get wrong silently: one card for every theme on the list, shipped and not shipped; every
   remembered-phrase theme closed; every pastoral theme and every theme a guarded search fires marked crisis.
4. The checks are shown to fire: on a scratch copy, each of the faults below must be refused.
What no script here can check: whether a sentence says what the cited lines mean. The word-overlap test only shows
that a sentence is made of the lines' own words; the meaning is for the critical reader.
"""
import json, os, shutil, subprocess, sys, tempfile
sys.dont_write_bytecode = True   # python -I leaves this folder off the path; no __pycache__ in the repository
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import open
repo = os.path.abspath(sys.argv[1]); here = os.path.dirname(os.path.abspath(__file__))
problems = []
def run(script, root, *args):
    r = subprocess.run([sys.executable, '-I', os.path.join(here, script), root, *args], capture_output=True, text=True)
    return r.returncode, r.stdout
rc, out = run('build_draft_themes.py', repo, '--check')
if rc: problems.append('draft themes: ' + out.strip().replace('\n', ' | '))
rc, out = run('build_cards.py', repo, '--check')
if rc: problems.append('cards: ' + out.strip().replace('\n', ' | ')[:600])
RL = repo + '/ontology/reading-list/'
ids = json.load(open(RL + 'theme-ids.json'))['themes']
cards = {}
for l in open(RL + 'cards.jsonl', encoding='utf8'):
    c = json.loads(l)
    if c['id'] in cards: problems.append(f"{c['id']}: two cards")
    cards[c['id']] = c
fired = json.load(open(RL + 'extracts/crisis-themes.json'))['themes']
for t in ids:
    c = cards.get(t['id'])
    if c is None: problems.append(f"{t['id']}: no card"); continue
    if c['shipped'] != (t.get('status') != 'not-shipped'): problems.append(f"{t['id']}: shipped flag is wrong")
    if t['id'].startswith('remembered-') and c['accepts_connections']: problems.append(f"{t['id']}: a remembered-phrase theme is open")
    if (t['id'] in fired or (t.get('file') or '').startswith('pastoral-')) and not c['crisis']: problems.append(f"{t['id']}: should be marked crisis")
    if not c['covers'] or not c['covers']['lines']: problems.append(f"{t['id']}: covers cites no line")
    if c['crisis'] and not c['crisis_reason']: problems.append(f"{t['id']}: crisis without a reason")
    if c['crisis'] and c['crisis_reason'].startswith('by hand') and not c.get('crisis_family'): problems.append(f"{t['id']}: a hand-marked crisis card without its family")
    if c['crisis'] and not c['crisis_reason'].startswith('by hand') and 'guard table' not in c['crisis_reason']: problems.append(f"{t['id']}: a script-made crisis reason without the standing line")
    if not c['accepts_connections'] and not c['accepts_note']: problems.append(f"{t['id']}: closed without a reason")
for k in cards:
    if k not in {t['id'] for t in ids}: problems.append(f'{k}: a card for a theme not on the list')
n_ship = sum(1 for t in ids if t.get('status') != 'not-shipped')

# 4. the checks fire: copy what the builders read, break one thing at a time, and require a refusal
def scratch():
    d = tempfile.mkdtemp(prefix='cards-selftest-')
    os.makedirs(d + '/ontology/reading-list/extracts'); os.makedirs(d + '/plans/P02-verse-connections/evidence/rev2/theme-list')
    shutil.copytree(repo + '/ontology/concepts', d + '/ontology/concepts')
    for x in ('card-judgments', 'draft-themes'): shutil.copytree(RL + x, d + '/ontology/reading-list/' + x)
    for x in ('theme-ids.json', 'crisis-by-hand.json', 'disputed-by-theme.json', 'draft-theme-additions.json', 'cards.jsonl', 'extracts/crisis-themes.json'):
        shutil.copy(RL + x, d + '/ontology/reading-list/' + x)
    shutil.copy(repo + '/plans/P02-verse-connections/evidence/rev2/theme-list/theme-pages.json', d + '/plans/P02-verse-connections/evidence/rev2/theme-list/')
    return d
def edit_json(path, fn):
    j = json.load(open(path)); fn(j); json.dump(j, open(path, 'w'), ensure_ascii=False)
def f_blank_line(d):    # a sentence cites a line that holds no statement
    edit_json(d + '/ontology/reading-list/card-judgments/01.json', lambda j: j['abiding-in-christ']['covers'].__setitem__(1, [9999]))
def f_other_words(d):   # a sentence that is not made of the cited lines' words
    edit_json(d + '/ontology/reading-list/card-judgments/01.json', lambda j: j['abiding-in-christ']['covers'].__setitem__(0, 'Tax collectors, shipwrecks and genealogies of the kings.'))
def f_theme_changed(d): # the theme file changed after the card was written
    open(d + '/ontology/concepts/worship.yaml', 'a').write('# a later edit\n')
def f_missing(d):       # a theme loses its judgment
    edit_json(d + '/ontology/reading-list/card-judgments/20.json', lambda j: j.pop('worship'))
def f_narrow(d):        # a file's word "narrow" is left unread
    edit_json(d + '/ontology/reading-list/card-judgments/19.json', lambda j: j['truth'].pop('narrow'))
def f_card_edited(d):   # cards.jsonl edited by hand
    p = d + '/ontology/reading-list/cards.jsonl'; s = open(p, encoding='utf8').read()
    open(p, 'w', encoding='utf8').write(s.replace('"crisis": true', '"crisis": false', 1))
def f_crisis_unknown(d):
    edit_json(d + '/ontology/reading-list/crisis-by-hand.json', lambda j: j['themes'].__setitem__('no-such-theme', {'crisis': True, 'family': 'abuse', 'why': 'x'}))
def f_crisis_no_reason(d):
    edit_json(d + '/ontology/reading-list/crisis-by-hand.json', lambda j: j['themes']['lament'].__setitem__('why', ''))
def f_subject_unknown(d):
    edit_json(d + '/ontology/reading-list/disputed-by-theme.json', lambda j: j['themes']['hell'].append('a-subject-not-listed'))
def f_draft_reworded(d):
    p = d + '/ontology/reading-list/draft-themes/youth.yaml'; s = open(p, encoding='utf8').read()
    open(p, 'w', encoding='utf8').write(s.replace('COVERS: ', 'COVERS: everything and ', 1))
# the two checks added after the critics' first reading; each must be refused FOR ITS OWN REASON, so the message is required
def f_boundary_unread(d):   # a boundary line of the theme file that no sentence cites and no note lists
    edit_json(d + '/ontology/reading-list/card-judgments/' + where('knowing-god'), lambda j: j['knowing-god'].pop('notes_only'))
f_boundary_unread.expect = 'has boundary or caution language that no sentence cites'
def f_own_anchor_ruled_out(d):   # a rules-out sentence names the theme's own anchor and does not say it is kept
    def fn(j):
        ro = j['parenting']['rules_out']
        i = next(i for i, r in enumerate(ro) if r[0].startswith('Proverbs 22:6 (anchored here)'))
        ro[i][0] = ro[i][0].replace(' (anchored here)', '')
    edit_json(d + '/ontology/reading-list/card-judgments/' + where('parenting'), fn)
f_own_anchor_ruled_out.expect = "overlaps one of the theme's own anchors"
def f_own_anchor_not_covered(d):   # the same fault in a does-not-cover sentence
    edit_json(d + '/ontology/reading-list/card-judgments/' + where('sexual-purity'),
              lambda j: j['sexual-purity']['not'].__setitem__(0, 'Matthew 5:27-28 and 5:29-30 are not for this theme.'))
f_own_anchor_not_covered.expect = "overlaps one of the theme's own anchors"
def f_addition_unknown(d):   # a line added after approval for a theme that is not one of the six
    edit_json(d + '/ontology/reading-list/draft-theme-additions.json', lambda j: j['themes'].__setitem__('worship', ['a line']))
f_addition_unknown.expect = 'is not one of the not-shipped themes'
def f_addition_dropped(d):   # an added rules-out line taken out of the additions file but left in the draft
    edit_json(d + '/ontology/reading-list/draft-theme-additions.json', lambda j: j['themes']['youth'].pop())
f_addition_dropped.expect = 'differs from what the card gives'
# the checks added after the critics' second reading
def f_owner_unread(d):   # a line that calls an anchor a dual anchor with another theme, on no sentence of the card
    edit_json(d + '/ontology/reading-list/card-judgments/' + where('betrayal'), lambda j: j['betrayal'].pop('shared'))
f_owner_unread.expect = 'gives a passage to another theme or calls it shared'
def f_shared_not_held(d):   # "shared" said of a passage the theme does not anchor
    edit_json(d + '/ontology/reading-list/card-judgments/' + where('truth'), lambda j: j['truth']['shared'][0].__setitem__(0, j['truth']['shared'][0][0].replace('John 17:17', 'John 14:6')))
f_shared_not_held.expect = "names no passage that overlaps one of the theme's own anchors"
def f_own_anchor_after_and(d):   # the theme's own anchor named after another reference ("... and 1 Chronicles 21:1"), not said to be kept
    def fn(j):
        ro = j['satan']['rules_out']
        i = next(i for i, r in enumerate(ro) if '1 Chronicles 21:1 (anchored here)' in r[0])
        ro[i][0] = 'a harmonization of 2 Samuel 24:1 and 1 Chronicles 21:1'
    edit_json(d + '/ontology/reading-list/card-judgments/' + where('satan'), fn)
f_own_anchor_after_and.expect = "overlaps one of the theme's own anchors"
def f_crisis_history(d):   # the history of a crisis entry written into the reason a reader sees
    edit_json(d + '/ontology/reading-list/crisis-by-hand.json', lambda j: j['themes']['satan'].__setitem__('why', 'critic round 1: ' + j['themes']['satan']['why']))
f_crisis_history.expect = 'the reason holds the history of the entry'
def f_more_passages_misused(d):   # "more passages belong" claimed for a theme that already has several anchors
    edit_json(d + '/ontology/reading-list/card-judgments/' + where('truth'), lambda j: j['truth'].__setitem__('more_passages', 'John 8:32 belongs'))
f_more_passages_misused.expect = 'more_passages is only for a theme with one anchor'
# the checks added after the critics' third reading
def f_shared_other_side(d):   # "shared" said of a passage no other named theme anchors today
    edit_json(d + '/ontology/reading-list/card-judgments/' + where('empty-worship'), lambda j: j['empty-worship']['shared'].append(
        ["Isaiah 1:11-17 is kept whole here: verse 14's 'appointed feasts' belongs to this rejection context, and the appointed-feasts pack deliberately does not anchor it", [46, 47, 48]]))
f_shared_other_side.expect = 'names no other theme that anchors the passage today'
def drop_ro(theme, start):
    def fn(j):
        ro = j[theme]['rules_out']; i = next(i for i, r in enumerate(ro) if r[0].startswith(start)); del ro[i]
    return fn
def f_other_theme_and_verse_unread(d):   # a line that names another theme and a verse, with no ownership word, on no sentence
    edit_json(d + '/ontology/reading-list/card-judgments/' + where('asking-in-gods-will'), drop_ro('asking-in-gods-will', 'Luke 22:42'))
f_other_theme_and_verse_unread.expect = 'gives a passage to another theme or calls it shared'
def f_scope_caution_unread(d):   # a "SCOPE ... not a license" caution on an anchor, on no sentence
    edit_json(d + '/ontology/reading-list/card-judgments/' + where('giving-an-answer'), drop_ro('giving-an-answer', 'Colossians 2:8'))
f_scope_caution_unread.expect = 'has boundary or caution language that no sentence cites'
def f_family_list_short(d):   # the fixed list of families loses one
    edit_json(d + '/ontology/reading-list/crisis-by-hand.json', lambda j: j['families'].pop())
f_family_list_short.expect = 'the fixed list of families'
def where(theme):
    for f in sorted(os.listdir(RL + 'card-judgments')):
        if theme in json.load(open(RL + 'card-judgments/' + f)): return f
    raise SystemExit(f'self-test: no judgment for {theme}')
faults = [f_blank_line, f_other_words, f_theme_changed, f_missing, f_narrow, f_card_edited, f_crisis_unknown, f_crisis_no_reason, f_subject_unknown, f_draft_reworded,
          f_boundary_unread, f_own_anchor_ruled_out, f_own_anchor_not_covered, f_addition_unknown, f_addition_dropped,
          f_owner_unread, f_shared_not_held, f_own_anchor_after_and, f_crisis_history, f_more_passages_misused,
          f_shared_other_side, f_other_theme_and_verse_unread, f_scope_caution_unread, f_family_list_short]
caught = 0
for f in faults:
    d = scratch()
    try:
        f(d)
        a, oa = run('build_cards.py', d, '--check'); b, ob = run('build_draft_themes.py', d, '--check')
        want = getattr(f, 'expect', None)
        if not (a or b): problems.append(f'self-test: the fault {f.__name__} was not refused')
        elif want and want not in oa + ob: problems.append(f'self-test: the fault {f.__name__} was refused, but not for its own reason ("{want}")')
        else: caught += 1
    finally:
        shutil.rmtree(d)
d = scratch()
try:
    a, _ = run('build_cards.py', d, '--check'); b, _ = run('build_draft_themes.py', d, '--check')
    if a or b: problems.append('self-test: an untouched copy is refused, so the refusals above prove nothing')
finally:
    shutil.rmtree(d)
for p in problems: print(p)
print(f'{len(cards)} cards ({n_ship} shipped themes, {len(ids) - n_ship} not shipped); crisis {sum(1 for c in cards.values() if c["crisis"])}; '
      f'closed {sum(1 for c in cards.values() if not c["accepts_connections"])}; with a disputed or held subject {sum(1 for c in cards.values() if c["disputed_subjects"])}; '
      f'faults refused {caught} of {len(faults)}')
print(f'Problems: {len(problems)}')
sys.exit(1 if problems else 0)
