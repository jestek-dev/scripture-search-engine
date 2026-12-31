#!/usr/bin/env python3
"""P02 Item 6a, Done-when 2: the theme cards.
    python3 -I plans/P02-verse-connections/build/6a/build_cards.py <repo> [--partial] [--check]
--partial: themes with no judgment yet are skipped. --check: write nothing; fail if cards.jsonl differs from the build.
Reads the hand-written judgments (ontology/reading-list/card-judgments/*.json: for each theme, one sentence on what
it covers and one on what it leaves out, each with the line numbers of the theme file it is drawn from; the kinds of
passage the file rules out; and how the file's word "narrow" is to be read), the theme files themselves, and three
lists: crisis-themes.json (built by crisis-themes.mts), crisis-by-hand.json and disputed-by-theme.json (hand-written,
reviewed). Writes ontology/reading-list/cards.jsonl, one card a line, and prints every problem it finds.
A card is refused when a sentence cites no line, cites a line that is blank or is not a comment, label or wording,
or shares too few words with the lines it cites. Nothing here is read by the engine build."""
import glob, hashlib, json, os, re, sys
sys.dont_write_bytecode = True   # python -I leaves this folder off the path; no __pycache__ in the repository
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import open
repo = sys.argv[1]; partial = '--partial' in sys.argv; check = '--check' in sys.argv
RL = repo + '/ontology/reading-list/'
problems = []
def bad(tid, msg): problems.append(f'{tid}: {msg}')

ids = json.load(open(RL + 'theme-ids.json'))['themes']
judg = {}
for f in sorted(glob.glob(RL + 'card-judgments/*.json')):
    for k, v in json.load(open(f)).items():
        if k in judg: bad(k, 'judged twice')
        judg[k] = v
def opt(name, default):
    p = RL + name
    return json.load(open(p)) if os.path.exists(p) else default
fired = opt('extracts/crisis-themes.json', {'themes': {}})['themes']
_bh = opt('crisis-by-hand.json', {'themes': {}}); by_hand = _bh['themes']
disputed = opt('disputed-by-theme.json', {'subjects': {}, 'themes': {}})
# the two hand lists name only themes on the list, give a reason for every entry, and do not repeat what a script
# or a file name already settles
FAMILIES = {'suicide and self-harm', 'abuse', 'marriage crisis', 'addiction', 'illness and loss', 'spiritual despair',
            'acute anxiety (not one of the six families)', 'financial ruin (not one of the six families)'}
_known = {t['id'] for t in ids}; _pastoral = {t['id'] for t in ids if (t.get('file') or '').startswith('pastoral-')}
if by_hand and set(_bh.get('families', [])) != FAMILIES: bad('crisis-by-hand.json', 'its "families" list is the fixed list of families a reader asks the question against')
for k, v in by_hand.items():
    if k not in _known: bad(k, 'crisis-by-hand.json names a theme that is not on the list')
    if not isinstance(v.get('crisis'), bool): bad(k, 'crisis-by-hand.json: crisis must be true or false')
    if not (v.get('why') or '').strip(): bad(k, 'crisis-by-hand.json: a reason is required')
    if v.get('crisis') is True and v.get('family') not in FAMILIES: bad(k, 'crisis-by-hand.json: a crisis theme names its family')
    # the reason is printed on the card: it says who may reach the theme and what must not reach them; how the entry
    # came to its value (a critic's round, an earlier value) belongs in "history", which is kept off the card
    if re.search(r"critic|round \d|was false|earlier card|confirmed by", v.get('why') or ''): bad(k, 'crisis-by-hand.json: the reason holds the history of the entry; move that to "history"')
    if 'history' in v and (not isinstance(v['history'], str) or not v['history'].strip()): bad(k, 'crisis-by-hand.json: history, when given, is a sentence')
    if k in fired or k in _pastoral: bad(k, 'crisis-by-hand.json repeats a theme that a guarded search or its file name already marks')
for k, v in disputed['themes'].items():
    if k not in _known: bad(k, 'disputed-by-theme.json names a theme that is not on the list')
    if not v or len(v) != len(set(v)): bad(k, 'disputed-by-theme.json: at least one subject, each once')
    if not (disputed.get('why', {}).get(k) or '').strip(): bad(k, 'disputed-by-theme.json: a reason is required')
for k in disputed.get('why', {}):
    if k not in disputed['themes']: bad(k, 'disputed-by-theme.json gives a reason for a theme it does not list')

STOP = set('the a an and or of to in for on with by is are it its this that not nor no from as at be which who whom whose their his her they them than into out up so but if when where what does do did has have had never only also each any all both own stays stay keeps keep theme themes passage passages register one two used here there'.split())
def stems(text):
    return {w[:5] for w in re.findall(r"[a-z0-9]+", text.lower().replace('\u2019', "'").replace("'s", '')) if w not in STOP and (len(w) >= 3 or w.isdigit())}

# Language that marks a boundary (B) or a caution (C) in a theme file. Every comment line that uses it must be either
# cited by a card sentence (within two lines) or listed in the judgment's "notes_only" (a note about search wording,
# the tokenizer, the corpus of the day or history, which states no limit on passages). Round 1 of the critics' reading
# found that most card faults were such lines missed or misread; this makes the reading of each one a recorded choice.
BOUNDARY = re.compile(r"\bstays?\b|went to|BOUNDAR|[Bb]oundar|neither pack claims|not anchored|NOT anchored|[Dd]eliberately (NOT|not|excluded|declined)|DECLINED|declined|not claimed|NOT claimed|untouched|not re-anchored|NOT re-anchored|excluded|EXCLUDED|rejected|REJECTED")
CAUTION = re.compile(r"adjudicat|promises? no|prescribes no|diagnos|names no|[Nn]ever (teach|preach|endors|a |an |the |as |used|read|generaliz|flatten|weaponiz)|counsels no|takes no position|must never|must NOT|must not|NEVER|does NOT|do NOT|is NOT|are NOT|not a promise|no guarantee|nowhere guarantee|not a mechanism|not a technique|in context|typolog|caveat|CAVEAT|GUARDRAIL|guardrail|misappl|misuse|out of context|proof-?text|\bSCOPE\b|not a licen[sc]e|CONTEXT verified|and no more\b|\bnot as an? |not the \w+(?:-\w+)* frame")
# Scripture references, so that a does-not-cover or rules-out sentence that names one of the theme's OWN anchored
# passages must say that the passage is kept (the critics' most harmful finding: a shared passage shown as ruled out).
BOOKS = ['Genesis','Exodus','Leviticus','Numbers','Deuteronomy','Joshua','Judges','Ruth','1 Samuel','2 Samuel','1 Kings','2 Kings','1 Chronicles','2 Chronicles','Ezra','Nehemiah','Esther','Job','Psalms','Proverbs','Ecclesiastes','Song of Solomon','Isaiah','Jeremiah','Lamentations','Ezekiel','Daniel','Hosea','Joel','Amos','Obadiah','Jonah','Micah','Nahum','Habakkuk','Zephaniah','Haggai','Zechariah','Malachi','Matthew','Mark','Luke','John','Acts','Romans','1 Corinthians','2 Corinthians','Galatians','Ephesians','Philippians','Colossians','1 Thessalonians','2 Thessalonians','1 Timothy','2 Timothy','Titus','Philemon','Hebrews','James','1 Peter','2 Peter','1 John','2 John','3 John','Jude','Revelation']
_bk = '|'.join(sorted((re.escape(b) for b in BOOKS + ['Psalm']), key=len, reverse=True))
REF = re.compile(r"(?<![123] )(?<![A-Za-z])(" + _bk + r")\s+(\d+)(?::(\d+)(?:-(?:(\d+):)?(\d+))?)?")
MORE = re.compile(r"\s*(?:,|;|and|or|to)\s+(\d+):(\d+)(?:-(\d+))?")
def refs(text):
    out = []; i = 0
    for m in REF.finditer(text):
        b = 'Psalms' if m.group(1) == 'Psalm' else m.group(1); c = int(m.group(2))
        if m.group(3) is None: out.append((b, c, 0, 10**6, c))
        else:
            v1 = int(m.group(3)); c2 = int(m.group(4)) if m.group(4) else c; v2 = int(m.group(5)) if m.group(5) else v1
            out.append((b, c, v1, v2, c2))
        j = m.end()
        while True:
            n = MORE.match(text, j)
            if not n: break
            out.append((b, int(n.group(1)), int(n.group(2)), int(n.group(3) or n.group(2)), int(n.group(1)))); j = n.end()
    return out
def overlap(r, a):
    if r[0] != a[0]: return False
    lo = lambda x: (x[1], x[2]); hi = lambda x: (x[4], x[3])
    return lo(r) <= hi(a) and lo(a) <= hi(r)
KEPT = re.compile(r"anchored here|is here|are here|stays? here|shared|kept|this theme's own|here for|belongs? here|keystone|its own anchor", re.I)

def theme_file(t):
    # theme-ids.json gives a shipped theme's file name without its ending; a not-shipped theme has a draft file
    if t.get('status') == 'not-shipped': return 'ontology/reading-list/draft-themes/' + t['id'] + '.yaml'
    return 'ontology/concepts/' + t['file'] + '.yaml'

# Ownership language (added after the critics' second reading, finding F1r2-4): a comment line that gives a passage to
# another theme ("is mercy's", "are praying-for-leaders' anchors", "belongs to ...") or calls an anchor shared, dual or
# a sibling. Such a line must be cited or listed as a note exactly like a boundary line.
_names = sorted({x for t in ids for x in (t['id'], t.get('file') or t['id'])}, key=len, reverse=True)
OWNER = re.compile(r"\b(?:" + '|'.join(re.escape(n) for n in _names if '-' in n) + r")(?:'s|')(?!\w)"
                   r"|\b(?:is|are|stays?|remains?|to|with|inside|in)\s+(?:" + '|'.join(re.escape(n) for n in _names if '-' not in n) + r")(?:'s|s')(?!\w)"
                   r"|\bDUAL\b|\bSIBLING\b|[Dd]ual[- ]anchor|[Ss]hared with|\bbelongs? to\b|\bco-anchor"
                   # forms the critics' third reading found slipping through (F1r3-2, F2r3-6, F2r3-7)
                   r"|[Aa]lso anchor|\bOVERLAP\b|[Dd]eliberate overlap|NEIGHBOU?R NOTE|SPAN NOTE|[Dd]ual[- ]claim|cross-concept anchor|[Ss]hared passage|EXISTING CLAIMANTS|\bkept (?:to|clear of)\b")
# The general form (the F2 critic's proposal): a comment line that names another theme by its id AND a verse ("3:16",
# "v8", "vv16-17") is about who holds a passage, whatever verb it uses.
_VERSE = re.compile(r"\d+:\d+|\bvv?\.?\s?\d+")
def names_other(l, tid):
    if not _VERSE.search(l): return False
    return any(n != tid and re.search(r"(?<![\w-])" + re.escape(n) + r"(?![\w-])", l) for n in _names if '-' in n)

# every theme's anchors, read once, so that a "shared" sentence can be checked on the OTHER side as well (F1r3-6): it
# must name at least one theme that anchors the passage today
ANCH = {}
for _t in ids:
    _p = repo + '/' + theme_file(_t)
    if os.path.exists(_p):
        ANCH[_t['id']] = [r for l in open(_p, encoding='utf8') if re.match(r'\s+- ref:', l) for r in refs(l.split('ref:', 1)[1])]
_alias = {(t.get('file') or t['id']): t['id'] for t in ids}; _alias.update({t['id']: t['id'] for t in ids})

STANDING = ("read against the guard table's families (DESIGN.md, Item 5): the barred passages listed there for a family "
            "must not reach that person through this theme")
cards = []
for t in ids:
    tid = t['id']; path = theme_file(t)
    if not os.path.exists(repo + '/' + path):
        if not (partial and tid not in judg): bad(tid, f'no theme file at {path}')
        continue
    raw = open(repo + '/' + path, encoding='utf8').read(); L = raw.split('\n')
    j = judg.get(tid)
    if j is None:
        if not partial: bad(tid, 'no judgment written')
        continue
    line = lambda n: L[n - 1] if 1 <= n <= len(L) else None
    label_n = next((i + 1 for i, l in enumerate(L) if l.startswith('label:')), None)
    lex_n = next((i + 1 for i, l in enumerate(L) if l.startswith('lexicon:')), None)
    anc_n = next((i + 1 for i, l in enumerate(L) if l.startswith('anchors:')), None)
    if None in (label_n, lex_n, anc_n): bad(tid, 'theme file lacks label, lexicon or anchors'); continue
    def citable(n):
        l = line(n)
        if l is None or not l.strip(): return False
        s = l.strip()
        return s.startswith('#') or n == label_n or (lex_n < n < anc_n and s.startswith('- '))
    def sentence(name, pair, need_overlap):
        if pair is None: return None
        text, lines = pair
        if not isinstance(text, str) or not text.strip() or not isinstance(lines, list) or not lines:
            bad(tid, f'{name}: a sentence and at least one cited line are required'); return None
        if lines != sorted(set(lines)): bad(tid, f'{name}: cited lines are listed once each, in order')
        for n in lines:
            if not citable(n): bad(tid, f'{name}: line {n} is blank, or is not a comment, the label or a wording')
        src = stems(' '.join((line(n) or '') for n in lines) + ' ' + tid.replace('-', ' '))
        mine = stems(text)
        share = len(mine & src) / max(1, len(mine))
        if share < need_overlap: bad(tid, f'{name}: only {share:.0%} of its words are in the cited lines ({sorted(mine - src)})')
        return {'text': text.strip(), 'lines': lines}
    covers = sentence('covers', j.get('covers'), 0.6)
    if covers is None: bad(tid, 'covers: every card says what the theme covers')
    not_ = sentence('does_not_cover', j.get('not'), 0.5)
    rules_out = []
    for kind, lines in j.get('rules_out', []):
        s = sentence('rules_out', [kind, lines], 0.4)
        if s: rules_out.append({'kind': s['text'], 'lines': s['lines']})
    own = [r for l in L if re.match(r'\s+- ref:', l) for r in refs(l.split('ref:', 1)[1])]
    # "shared": passages this theme anchors that another theme also holds (a dual anchor, or a verse nested in another
    # theme's span). Each sentence must name at least one of the theme's own anchors, so that "shared" can never be
    # said of a passage the theme does not hold.
    shared = []
    for text, lines in j.get('shared', []):
        s = sentence('shared', [text, lines], 0.4)
        if not s: continue
        mine_ = [r for r in refs(s['text']) if any(overlap(r, a) for a in own)]
        if not mine_:
            bad(tid, "shared: the sentence names no passage that overlaps one of the theme's own anchors")
        elif not any(_alias[n] != tid and re.search(r"(?<![\w-])" + re.escape(n) + r"(?![\w-])", s['text'])
                     and any(overlap(r, a) for r in mine_ for a in ANCH.get(_alias[n], [])) for n in _names):
            bad(tid, 'shared: the sentence names no other theme that anchors the passage today')
        shared.append(s)
    for name, sent in [('does_not_cover', not_)] + [('rules_out', {'text': r['kind']}) for r in rules_out]:
        if not sent: continue
        hit = [r for r in refs(sent['text']) if any(overlap(r, a) for a in own)]
        if hit and not KEPT.search(sent['text']):
            bad(tid, f"{name}: names {hit[0][0]} {hit[0][1]}" + (f":{hit[0][2]}" if hit[0][2] else '') + ", which overlaps one of the theme's own anchors, and does not say the passage is kept (\"anchored here\", \"shared\", \"kept\")")
    # "narrow": every comment line that uses the word is accounted for, either as a statement about the theme
    # (judged: does it close the theme to new passages?) or as a use of the word for something else
    narrow_lines = [i + 1 for i, l in enumerate(L) if l.lstrip().startswith('#') and re.search(r'narrow', l, re.I)]
    nj = j.get('narrow'); other = j.get('narrow_other', [])
    seen = set(other) | set(nj['lines'] if nj else [])
    for n in narrow_lines:
        if not any(abs(n - s) <= 2 for s in seen): bad(tid, f'line {n} uses "narrow" and the judgment does not account for it')
    if nj:
        for n in nj['lines']:
            if not citable(n): bad(tid, f'narrow: line {n} cannot be cited')
        if not any(re.search(r'narrow', line(n) or '', re.I) for n in nj['lines']): bad(tid, 'narrow: none of the cited lines uses the word')
        if not isinstance(nj.get('accepts'), bool) or not nj.get('why'): bad(tid, 'narrow: accepts (true or false) and why are required')
    # a theme whose file states a closed design without using the word "narrow" (for example "locates the two
    # passages where Scripture itself says ..."): the judgment cites the lines and says why
    cbd = j.get('closed_by_design')
    if cbd:
        if nj: bad(tid, 'closed_by_design and narrow may not both be given')
        if not cbd.get('lines') or not cbd.get('why'): bad(tid, 'closed_by_design: lines and why are required')
        for n in cbd.get('lines', []):
            if not citable(n): bad(tid, f'closed_by_design: line {n} cannot be cited')
    notes_only = j.get('notes_only', [])
    for n in notes_only:
        if not citable(n): bad(tid, f'notes_only: line {n} is not a comment, label or wording line')
    read = set(notes_only) | set(other) | set(nj['lines'] if nj else []) | set(cbd['lines'] if cbd else [])
    for sent in [covers, not_]:
        if sent: read |= set(sent['lines'])
    for r in rules_out: read |= set(r['lines'])
    for r in shared: read |= set(r['lines'])
    for i, l in enumerate(L):
        if l.lstrip().startswith('#') and (BOUNDARY.search(l) or CAUTION.search(l)) and not any(abs(i + 1 - k) <= 2 for k in read):
            bad(tid, f'line {i + 1} has boundary or caution language that no sentence cites and notes_only does not list: {l.strip()[:90]}')
        elif l.lstrip().startswith('#') and (OWNER.search(l) or names_other(l, tid)) and not any(abs(i + 1 - k) <= 2 for k in read):
            bad(tid, f'line {i + 1} gives a passage to another theme or calls it shared, and no sentence cites it and notes_only does not list it: {l.strip()[:110]}')
    remembered = tid.startswith('remembered-')
    anchors = len([l for l in L if re.match(r'\s+- ref:', l)])
    related = []
    r0 = next((i for i, l in enumerate(L) if l.startswith('related:')), None)
    if r0 is not None:
        for i in range(r0 + 1, len(L)):
            m = re.match(r'\s+- ([a-z0-9-]+)\s*$', L[i])
            if m: related.append({'id': m.group(1), 'line': i + 1})
            elif L[i].strip() and not L[i].lstrip().startswith('#'): break
    if remembered: accepts, why = False, 'a remembered-phrase theme: one saying, its own passage'
    elif nj and nj['accepts'] is False: accepts, why = False, nj['why']
    elif cbd: accepts, why = False, cbd['why']
    else: accepts, why = True, (nj['why'] if nj else None)
    # An open theme may still carry a note on what it is open to (the-ten-commandments: only passages giving the Ten).
    if j.get('open_note'):
        if not accepts: bad(tid, 'open_note is for a theme that accepts new passages')
        elif not isinstance(j['open_note'], str) or not j['open_note'].strip(): bad(tid, 'open_note: a sentence is required')
        else: why = j['open_note'].strip() + ((' (' + why + ')') if why else '')
    # One anchor does not always mean one passage: the judgment may say that more passages belong, with its reason.
    single = remembered or anchors == 1
    if 'more_passages' in j:
        mp = j['more_passages']
        if remembered or anchors != 1: bad(tid, 'more_passages is only for a theme with one anchor that is not a remembered phrase')
        elif not isinstance(mp, str) or not refs(mp): bad(tid, 'more_passages: a sentence naming at least one passage is required')
        else: single = False
    # A reason made by a script names a search, not a harm (finding Tr3-5), so it carries one standing line; the
    # family is printed only where a hand entry names one (Tr3-6), and a reader asks the question of every family.
    cfam = None
    if tid in fired: crisis, cwhy = True, f"a guarded search fires it today ({fired[tid]['searches']} searches, for example \"{fired[tid]['examples'][0]}\"); {STANDING}"
    elif (t.get('file') or '').startswith('pastoral-'): crisis, cwhy = True, f'one of the pastoral themes written for a person in crisis; {STANDING}'
    elif tid in by_hand:
        crisis, cwhy = bool(by_hand[tid].get('crisis', True)), 'by hand: ' + by_hand[tid]['why']
        if crisis: cfam = by_hand[tid]['family']
    else: crisis, cwhy = False, None
    subj = disputed['themes'].get(tid, [])
    for s in subj:
        if s not in disputed['subjects']: bad(tid, f'disputed subject "{s}" is not on the list of subjects')
    cards.append({'id': tid, 'file': path, 'file_sha256': hashlib.sha256(raw.encode()).hexdigest(), 'shipped': t.get('status') != 'not-shipped',
                  'label': {'text': L[label_n - 1].split(':', 1)[1].strip(), 'line': label_n},
                  'covers': covers, 'does_not_cover': not_, 'rules_out': rules_out, 'shared': shared, 'neighbours': related,
                  'anchors': anchors, 'single_passage': single, 'more_passages': j.get('more_passages') if not single else None,
                  'accepts_connections': accepts, 'accepts_note': why, 'narrow': nj or None, 'closed_by_design': cbd or None, 'notes_only': sorted(notes_only),
                  'crisis': crisis, 'crisis_family': cfam, 'crisis_reason': cwhy, 'disputed_subjects': subj})
for k in judg:
    if k not in {t['id'] for t in ids}: bad(k, 'is not an id on the theme list')
for c in cards:
    for n in c['neighbours']:
        if n['id'] not in _known: bad(c['id'], f"neighbour {n['id']} (line {n['line']}) is not a theme on the list")
text = ''.join(json.dumps(c, ensure_ascii=False, sort_keys=True) + '\n' for c in cards)
if check:
    have = open(RL + 'cards.jsonl', encoding='utf8').read() if os.path.exists(RL + 'cards.jsonl') else None
    if have != text: bad('cards.jsonl', 'differs from what the judgments, the theme files and the lists give; rebuild it')
elif not partial or not problems:
    with open(RL + 'cards.jsonl', 'w', encoding='utf8') as f: f.write(text)
for p in problems: print(p)
print(f'{len(cards)} cards of {len(ids)}; without a does-not-cover sentence: {sum(1 for c in cards if c["does_not_cover"] is None)}; '
      f'closed to new passages: {sum(1 for c in cards if not c["accepts_connections"])}; crisis: {sum(1 for c in cards if c["crisis"])}')
print(f'Problems: {len(problems)}')
sys.exit(1 if problems else 0)
