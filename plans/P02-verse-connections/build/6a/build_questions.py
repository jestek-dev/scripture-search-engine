#!/usr/bin/env python3
"""Build ontology/reading-list/questions.yaml: the questions people ask, by family, with their real wordings,
and the ruling on every real topic that fires no theme today (P02 DESIGN.md Item 6a, Done-when 7).

Sources, all committed:
  plans/P02-verse-connections/evidence/rev2/results/theme-reach.json   the 6,712 topics of the topical site and
      the themes each fires on engine 0.14.0; the 5,231 that fire none are the topics ruled on here
  ontology/reading-list/questions-by-hand.yaml   the families, the questions, and the rules and rulings (hand-written)
  ontology/reading-list/disputed-passages.yaml   the subjects a question may be marked with
  ontology/reading-list/guards.yaml              the guard families a question may point to

Every topic gets exactly one ruling: a question (and so a family), "a name", or "none". A topic named outright
in the hand file (`topics:`, `placed_by_hand` or `placed_at_second_reading`) goes where it is named. Any other topic goes to the first question, in file order,
one of whose `words` it holds (a whole word, a word beginning where the entry ends in *, or a run of words).
A topic nothing claims is a problem: the build fails rather than guess.

  python3 -I build_questions.py REPO            write questions.yaml
  python3 -I build_questions.py REPO --check    rebuild, compare with the committed file, plant faults
  python3 -I build_questions.py REPO --report   the count Done-when 7 asks for, and each question with its topics
  python3 -I build_questions.py REPO --left     the topics nothing claims yet (while the hand file is being written)
"""
import copy, json, os, re, sys

import yaml
sys.dont_write_bytecode = True   # python -I leaves this folder off the path; no __pycache__ in the repository
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import duplicate_key_problems, load_yaml, open, plant as common_plant
import pins

REL_OUT = 'ontology/reading-list/questions.yaml'
REL_HAND = 'ontology/reading-list/questions-by-hand.yaml'
REL_REACH = 'plans/P02-verse-connections/evidence/rev2/results/theme-reach.json'
REL_DISPUTED = 'ontology/reading-list/disputed-passages.yaml'
REL_GUARDS = 'ontology/reading-list/guards.yaml'
EXPECT_TOPICS = 5231          # DESIGN.md Item 6a, Done-when 7
ID_RE = re.compile(r'^[a-z][a-z-]*\.[a-z][a-z-]*$')   # the loader's own rule (load.ts, readQuestions)


def words_of(t):
    return re.findall(r"[a-z0-9]+", t.lower())


def compile_words(entries):
    exact, prefix, runs = set(), [], []
    for e in entries or []:
        e = str(e).lower().strip()
        if ' ' in e:
            runs.append(tuple(words_of(e)))
        elif e.endswith('*'):
            prefix.append(e[:-1])
        else:
            exact.add(e)
    return exact, tuple(prefix), runs


def holds(ws, comp):
    exact, prefix, runs = comp
    for w in ws:
        if w in exact or (prefix and w.startswith(prefix)):
            return True
    for run in runs:
        n = len(run)
        for i in range(len(ws) - n + 1):
            if tuple(ws[i:i + n]) == run:
                return True
    return False


def load(repo):
    reach = json.load(open(os.path.join(repo, REL_REACH), encoding='utf-8'))
    topics = sorted({r['q'] for r in reach if r['set'] == 'openbible' and not r['themes']})
    hand = load_yaml(os.path.join(repo, REL_HAND))
    disputed = load_yaml(os.path.join(repo, REL_DISPUTED))
    subjects = {s['id'] for s in disputed['subjects']}
    on_hold = {s['id'] for s in disputed['subjects'] if s['on_hold'] is True}
    guards = load_yaml(os.path.join(repo, REL_GUARDS))
    return {'topics': topics, 'hand': hand, 'subjects': subjects, 'on_hold': on_hold,
            'guard_families': {f['id'] for f in guards['families']}}


def build(S):
    """Return (doc, problems, left)."""
    hand, topics, problems = S['hand'], S['topics'], []
    tset = set(topics)
    if len(topics) != EXPECT_TOPICS:
        problems.append(f'Q0 the source holds {len(topics)} topics that fire no theme, not {EXPECT_TOPICS}')

    fams = hand.get('families') or []
    fam_ids = [f.get('id') for f in fams]
    if len(set(fam_ids)) != len(fam_ids):
        problems.append('Q1 a family id is used twice')

    # the claimants, in file order: names first where named outright, then each question
    explicit = {}          # topic -> where
    second_seen = {}

    def claim(t, where):
        t = str(t).lower().strip()
        if t in explicit and explicit[t] != where:
            problems.append(f'Q2 "{t}" is named outright in two places: {explicit[t]} and {where}')
        explicit[t] = where
        return t

    names = hand.get('names') or {}
    none = hand.get('none') or {}
    for t in names.get('topics') or []:
        claim(t, 'name')
    for t in none.get('topics') or []:
        claim(t, 'none')
    name_words = {str(w).lower() for w in names.get('made_only_of') or []}
    name_fill = {str(w).lower() for w in names.get('fillers') or []}

    questions, qids = [], set()
    for f in fams:
        fid = f.get('id')
        for key in ('held', 'waits_on'):
            if f.get(key) and f[key] not in S['on_hold']:
                problems.append(f'Q3 family {fid}: {key} names no held subject of disputed-passages.yaml: {f[key]}')
        if f.get('held') and f.get('waits_on'):
            problems.append(f'Q3 family {fid}: a family is held or waits, not both')
        for q in f.get('questions') or []:
            # a held family is held question by question (each says so itself); a waiting family is waiting whole
            if f.get('held') and q.get('held') != f['held']:
                problems.append(f'Q3 {q.get("id")}: its family is held under {f["held"]}, the question must say the same')
            if q.get('waits_on'):
                problems.append(f'Q3 {q.get("id")}: waits_on is written on the family, never on a question')
        for q in f.get('questions') or []:
            qid = q.get('id', '')
            if not ID_RE.match(qid) or qid.split('.')[0] != fid:
                problems.append(f'Q4 question id "{qid}" is not {fid}.<name>')
            if qid in qids:
                problems.append(f'Q4 question id "{qid}" is used twice')
            qids.add(qid)
            if not str(q.get('asks', '')).strip():
                problems.append(f'Q5 {qid}: no `asks` line')
            # `disputed` may name one subject or several; `held` names one
            dis = q.get('disputed') or []
            dis = dis if isinstance(dis, list) else [dis]
            for key, vals in (('held', [q['held']] if q.get('held') else []), ('disputed', dis)):
                for v in vals:
                    if v not in S['subjects']:
                        problems.append(f'Q3 {qid}: {key} names no subject of disputed-passages.yaml: {v}')
            if len(set(dis)) != len(dis):
                problems.append(f'Q3 {qid}: a disputed subject is named twice')
            for g in q.get('guards') or []:
                if g not in S['guard_families']:
                    problems.append(f'Q13 {qid}: guards names no family of guards.yaml: {g}')
            if q.get('crisis') not in (None, True):
                problems.append(f'Q13 {qid}: crisis is true or absent')
            if q.get('held') and q['held'] not in S['on_hold']:
                problems.append(f'Q3 {qid}: held must name a held subject')
            if any(v in S['on_hold'] for v in dis):
                problems.append(f'Q3 {qid}: a held subject goes under `held`, not `disputed`')
            for t in q.get('topics') or []:
                claim(t, qid)
            questions.append({'family': fid, 'q': q, 'comp': compile_words(q.get('words')), 'samples': [],
                              'waits_on': f.get('waits_on')})
    # placements made outright after the reading (the first reader's and the second reader's corrections)
    placed = [(w, ts) for key in ('placed_by_hand', 'placed_at_second_reading') for w, ts in (hand.get(key) or {}).items()]
    for where, ts in placed:
        if where not in qids and where not in ('name', 'none'):
            problems.append(f'Q4 placed_by_hand names no question: {where}')
        for t in ts or []:
            claim(t, where)
    # The second reader's corrections win over every earlier naming (so each stays visible as a correction);
    # one that changes nothing is refused, so the list cannot fill with rows that only look like work.
    moved = 0
    for where, ts in (hand.get('placed_by_second_reader') or {}).items():
        if where not in qids and where not in ('name', 'none'):
            problems.append(f'Q4 placed_by_second_reader names no question: {where}')
        for t in ts or []:
            t = str(t).lower().strip()
            if t in second_seen:
                problems.append(f'Q2 "{t}" is placed twice by the second reader: {second_seen[t]} and {where}')
            second_seen[t] = where
    explicit_before = dict(explicit)
    for t, where in second_seen.items():
        explicit[t] = where
    for t, where in explicit.items():
        if t not in tset:
            problems.append(f'Q6 "{t}" ({where}) is named outright but is not one of the topics')

    by_id = {x['q']['id']: x for x in questions}
    name_list, none_list, left = [], [], []
    def by_rule(t, named):
        where = named.get(t)
        if where is None:
            ws = words_of(t)
            core = [w for w in ws if w not in name_fill]
            if core and all(w in name_words for w in core):
                where = 'name'
            else:
                for x in questions:
                    if holds(ws, x['comp']):
                        where = x['q']['id']
                        break
        return where
    for t, where in second_seen.items():
        if t in tset and by_rule(t, explicit_before) == where:
            problems.append(f'Q15 the second reader places "{t}" under {where}, where it already stood')
    for t in topics:
        where = by_rule(t, explicit)
        if where is None:
            left.append(t)
        elif where == 'name':
            name_list.append(t)
        elif where == 'none':
            none_list.append(t)
        elif where not in by_id:
            left.append(t)                      # placed under a question that does not exist (Q4 says so)
        else:
            by_id[where]['samples'].append(t)
    if left:
        problems.append(f'Q7 {len(left)} topics have no ruling (first: {", ".join(left[:8])})')

    # wordings added from elsewhere (the plan's own cases, the audit batteries): never one of the topics
    seen_also = {}
    for x in questions:
        for a in x['q'].get('also') or []:
            w = str(a.get('wording', '')).lower().strip()
            if not w or not str(a.get('from', '')).strip():
                problems.append(f'Q8 {x["q"]["id"]}: an `also` entry needs a wording and where it is from')
            if w in tset:
                problems.append(f'Q8 {x["q"]["id"]}: "{w}" is one of the topics; it is ruled like the rest, not added')
            if w in seen_also:
                problems.append(f'Q8 "{w}" is added under two questions')
            seen_also[w] = x['q']['id']
        if not x['samples'] and not x['q'].get('also'):
            problems.append(f'Q9 {x["q"]["id"]}: no wording at all')

    # Q17: a wording of a subject on hold may not slip under an open question, where a record could answer it or test with it
    pinned = {t: s for s, ts in pins.HELD_TOPICS.items() for t in ts}
    for x in questions:
        under = x['q'].get('held') or x.get('waits_on')
        for t in x['samples']:
            if t in pinned and pinned[t] != under:
                problems.append(f'Q17 "{t}" stands under {x["q"]["id"]}; pins.py holds it under {pinned[t]}, and only Jesse lifts a hold')
            if under and t not in pinned:
                problems.append(f'Q17 "{t}" is under {x["q"]["id"]}, which is held or waits, and is not written in pins.py')
        if not under:
            for w in x['samples'] + [str(a.get('wording', '')).lower().strip() for a in x['q'].get('also') or []]:
                if w not in pinned and re.search(pins.HELD_WORDS, w):
                    problems.append(f'Q17 "{w}" is about a subject on hold and stands under {x["q"]["id"]}, which is open')
    for t in name_list + none_list:
        if t in pinned or re.search(pins.HELD_WORDS, t):
            problems.append(f'Q17 "{t}" is about a subject on hold and is ruled a name or none')

    readers = hand.get('readers') or {}
    first, second = readers.get('first') or {}, readers.get('second') or {}
    if not first.get('who'):
        problems.append('Q10 the first reader is not recorded')
    confirmed = bool(second.get('who')) and second.get('confirmed') is True
    for role, r in (('first', first), ('second', second if confirmed else None)):
        if r is not None and len(str(r.get('who') or '').split()) < 3:
            problems.append(f'Q10 the {role} reader is not named so that a person could tell who it was')
    if confirmed and (type(second.get('rows_confirmed')) is not int or second['rows_confirmed'] != len(topics)):
        problems.append(f'Q10 the second reader confirmed {second.get("rows_confirmed")} rows, not {len(topics)}')

    # the hand file lists families in the order they claim topics (narrow before broad);
    # `family_order` is the order they are shown in, which is the order the plan gives the reading
    order = hand.get('family_order') or []
    if sorted(order) != sorted(fam_ids):
        problems.append('Q1 family_order does not name each family once')
        order = fam_ids
    rank = {f: i for i, f in enumerate(order)}
    fams = sorted(fams, key=lambda f: rank[f['id']])
    questions.sort(key=lambda x: rank[x['family']])      # stable: questions keep their order within a family
    fam_counts = {}
    out_q = []
    for x in questions:
        q = x['q']
        fam_counts[x['family']] = fam_counts.get(x['family'], 0) + len(x['samples'])
        row = {'id': q['id'], 'family': x['family'], 'asks': q['asks']}
        for key in ('held', 'disputed', 'crisis', 'guards', 'note'):
            if q.get(key):
                row[key] = q[key]
        if x.get('waits_on') and not q.get('held'):
            row['waits_on'] = x['waits_on']
        row['samples'] = x['samples']
        if q.get('also'):
            row['also'] = [{'wording': str(a.get('wording', '')).lower().strip(), 'from': a.get('from', '')} for a in q['also']]
        out_q.append(row)
    in_family = sum(fam_counts.values())
    doc = {
        'counts': {
            'topics_ruled': in_family + len(name_list) + len(none_list),
            'in_a_question_family': in_family,
            'a_name': len(name_list),
            'none': len(none_list),
            'families': len(fams),
            'questions': len(out_q),
            'questions_on_hold': sum(1 for r in out_q if r.get('held')),
            'questions_waiting': sum(1 for r in out_q if r.get('waits_on')),
            'wordings_added_from_elsewhere': len(seen_also),
            'moved_by_the_second_reader': len(second_seen),
        },
        'families': [dict({'id': f['id'], 'label': f['label'], 'topics': fam_counts.get(f['id'], 0)},
                          **({'held': f['held']} if f.get('held') else {}),
                          **({'waits_on': f['waits_on']} if f.get('waits_on') else {}),
                          **({'note': f['note']} if f.get('note') else {})) for f in fams],
        'questions': out_q,
        'build_notes': {
            'source': REL_REACH + ' (set openbible, no theme fired on engine 0.14.0)',
            'first_reader': first,
            'second_reader': second if second else {'confirmed': False, 'why': 'not read yet'},
            'done_when_7': ('met' if confirmed and not left else
                            'not met: ' + ('topics without a ruling' if left else 'the second reader has not confirmed the rows')),
            'ruled_by_family': {f['id']: fam_counts.get(f['id'], 0) for f in fams},
            'a_name': name_list,
            'name_cautions': names.get('cautions') or [],
            'none': none_list,
        },
    }
    return doc, problems, left


HEADER = """# GENERATED by plans/P02-verse-connections/build/6a/build_questions.py from questions-by-hand.yaml and
# plans/P02-verse-connections/evidence/rev2/results/theme-reach.json. Do not edit by hand.
#
# The questions people ask, by family, each with the real wordings sorted under it. A question is not a theme
# and adds nothing to any search (the engine build does not read this file). A reader's record may name a
# question it answers (`answers_question`) and may take its `test_search` from these wordings. A question
# marked `held` belongs to a subject Jesse has on hold: a reader may neither answer it nor test with it.
# A question marked `waits_on` stands in a family the plan says waits on a held subject: the same rule holds
# for it until Jesse releases it, though its own subject is not on hold.
# `build_notes` holds the ruling on every real topic that fires no theme today: a question family, a name, or
# none (DESIGN.md Item 6a, Done-when 7).
"""


def render(doc):
    return HEADER + yaml.safe_dump(doc, sort_keys=False, allow_unicode=True, width=118, default_flow_style=None)


def faults(S):
    """Each planted fault must raise a problem."""
    out = []
    def trial(name, mutate, code):
        T = {'topics': list(S['topics']), 'hand': copy.deepcopy(S['hand']), 'subjects': set(S['subjects']), 'on_hold': set(S['on_hold']),
             'guard_families': set(S['guard_families'])}
        failed = []
        if not common_plant(failed, name, mutate, T):
            out.append((failed[0], False)); return
        _, probs, _ = build(T)
        out.append((name, any(p.startswith(code) for p in probs)))
    q0 = lambda T: T['hand']['families'][0]['questions'][0]
    trial('a topic is missing from the source', lambda T: T['topics'].pop(), 'Q0')
    trial('a family id twice', lambda T: T['hand']['families'].append(copy.deepcopy(T['hand']['families'][0])), 'Q1')
    def two_places(T):
        t = next(iter(T['hand']['names']['topics']))
        q0(T).setdefault('topics', []).append(t)
    trial('a family missing from family_order', lambda T: T['hand']['family_order'].pop(), 'Q1')
    trial('a topic named outright in two places', two_places, 'Q2')
    trial('a held mark that names no subject', lambda T: q0(T).update(held='held:nothing'), 'Q3')
    trial('a disputed subject under held', lambda T: q0(T).update(held='election'), 'Q3')
    trial('a held subject under disputed', lambda T: q0(T).update(disputed='held:end-times'), 'Q3')
    def fam_of(T, key):
        return next(f for f in T['hand']['families'] if f.get(key))
    trial('a waiting family that names no held subject', lambda T: fam_of(T, 'waits_on').update(waits_on='alcohol'), 'Q3')
    trial('a held family with a question that is not held', lambda T: fam_of(T, 'held')['questions'][0].pop('held'), 'Q3')
    trial('waits_on written on a question', lambda T: q0(T).update(waits_on='held:end-times'), 'Q3')
    trial('a guard family that does not exist', lambda T: q0(T).update(guards=['no-such-family']), 'Q13')
    trial('a crisis mark that is not true', lambda T: q0(T).update(crisis='abuse'), 'Q13')
    trial('a question id outside its family', lambda T: q0(T).update(id='zz.' + q0(T)['id'].split('.')[1]), 'Q4')
    def dup_id(T):
        T['hand']['families'][0]['questions'].append(copy.deepcopy(q0(T)))
    trial('a question id twice', dup_id, 'Q4')
    trial('a question with no asks line', lambda T: q0(T).update(asks=''), 'Q5')
    trial('a named topic that is not a topic', lambda T: q0(T).setdefault('topics', []).append('zzz not a topic'), 'Q6')
    def unruled(T):
        T['topics'].append('zzzz qqqq')
    trial('a topic nothing claims', unruled, 'Q7')
    trial('a placement under a question that does not exist',
          lambda T: T['hand'].setdefault('placed_by_hand', {}).update({'zz.nothing': [T['topics'][0]]}), 'Q4')
    def second(T, where, t):
        T['hand'].setdefault('placed_by_second_reader', {}).setdefault(where, []).append(t)
    def same_place(T):
        d, _, _ = build(T)
        q = d['questions'][0]
        second(T, q['id'], q['samples'][0])
    trial('a second-reader placement that changes nothing', same_place, 'Q15')
    def twice(T):
        second(T, 'name', T['topics'][0]); second(T, 'none', T['topics'][0])
    trial('a topic the second reader places twice', twice, 'Q2')
    trial('a second-reader placement under a question that does not exist', lambda T: second(T, 'zz.nothing', T['topics'][0]), 'Q4')
    trial('a second-reader placement of something that is not a topic', lambda T: second(T, 'none', 'zzz not a topic'), 'Q6')
    trial('a disputed list that names no subject', lambda T: q0(T).update(disputed=['alcohol', 'no-such-subject']), 'Q3')
    trial('a disputed subject named twice', lambda T: q0(T).update(disputed=['alcohol', 'alcohol']), 'Q3')
    trial('an added wording with no source', lambda T: q0(T).setdefault('also', []).append({'wording': 'zz yy'}), 'Q8')
    def also_topic(T):
        q0(T).setdefault('also', []).append({'wording': T['topics'][0], 'from': 'x'})
    trial('an added wording that is one of the topics', also_topic, 'Q8')
    def empty_q(T):
        T['hand']['families'][0]['questions'].append({'id': T['hand']['families'][0]['id'] + '.zz-empty', 'asks': 'x'})
    trial('a question with no wording', empty_q, 'Q9')
    trial('no first reader', lambda T: T['hand']['readers'].update(first={}), 'Q10')
    def short_confirm(T):
        T['hand']['readers']['second'] = {'who': 'x', 'confirmed': True, 'rows_confirmed': 12}
    trial('a second reader who confirmed too few rows', short_confirm, 'Q10 the second reader confirmed')
    trial('a count of rows written as words', lambda T: T['hand']['readers']['second'].update(rows_confirmed=str(EXPECT_TOPICS)), 'Q10 the second reader confirmed')
    trial('a second reader with no name', lambda T: T['hand']['readers']['second'].update(who='x'), 'Q10 the second reader is not named')
    trial('a question held under a subject that is no longer on hold', lambda T: T['on_hold'].discard('held:end-times'), 'Q3')
    trial('a held topic moved under an open question', lambda T: T['hand']['placed_by_second_reader'].setdefault('family.losing-a-child', []).append('abortion'), 'Q17 "abortion" stands under family.losing-a-child')
    trial('a held wording added under an open question', lambda T: next(q for f in T['hand']['families'] for q in f['questions'] if q['id'] == 'family.losing-a-child').setdefault('also', []).append({'wording': 'is abortion murder', 'from': 'planted'}), 'Q17 "is abortion murder" is about a subject on hold')
    trial('an open topic moved under a held question', lambda T: T['hand']['placed_by_second_reader'].setdefault('family.abortion', []).append('intercede'), 'Q17 "intercede" is under family.abortion')
    trial('a held topic ruled a name', lambda T: T['hand']['placed_by_second_reader'].setdefault('name', []).append('armageddon'), 'Q17 "armageddon" is about a subject on hold')
    trial('a question id with a digit, which the loader refuses', lambda T: q0(T).update(id=q0(T)['id'] + '-2'), 'Q4')
    return out


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    flags = {a for a in sys.argv[1:] if a.startswith('--')}
    repo = os.path.abspath(args[0] if args else '.')
    S = load(repo)
    doc, problems, left = build(S)
    if '--left' in flags:
        print(len(left), 'topics nothing claims')
        print(' | '.join(left))
        return 0
    text = render(doc)
    out = os.path.join(repo, REL_OUT)
    if '--report' in flags:
        c = doc['counts']
        print(f"Done-when 7: {c['topics_ruled']} of {len(S['topics'])} topics ruled: "
              f"{c['in_a_question_family']} in a question family, {c['a_name']} a name, {c['none']} none.")
        print('First reader:', doc['build_notes']['first_reader'])
        print('Second reader:', doc['build_notes']['second_reader'])
        print('Done-when 7:', doc['build_notes']['done_when_7'])
        if '--all' in flags:
            for r in doc['questions']:
                marks = ''.join(f' [{k} {r[k]}]' for k in ('held', 'waits_on', 'disputed', 'crisis', 'guards') if r.get(k))
                print(f"\n{r['id']}{marks}: {r['asks']}\n  " + ' | '.join(r['samples']))
            print('\nA NAME:\n  ' + ' | '.join(doc['build_notes']['a_name']))
            print('\nNONE:\n  ' + ' | '.join(doc['build_notes']['none']))
    elif '--check' in flags:
        try:
            same = open(out, encoding='utf-8').read() == text
        except FileNotFoundError:
            same = False
        if not same:
            problems.append('Q11 the committed questions.yaml is not what the sources build')
        res = faults(S)
        bad = [n for n, ok in res if not ok]
        print(f'faults refused: {len(res) - len(bad)} of {len(res)}')
        for n in bad:
            problems.append('Q12 a planted fault was not refused: ' + n)
        problems.extend('Q14 ' + p for p in duplicate_key_problems(load_yaml, os.path.join(repo, REL_HAND)))
        # Done-when 7 was met on 2026-12-31; a check that finds it no longer met has failed, whatever else holds
        if doc['build_notes']['done_when_7'] != 'met':
            problems.append('Q16 Done-when 7 is ' + doc['build_notes']['done_when_7'])
        c = doc['counts']
        print(f"topics ruled {c['topics_ruled']} of {len(S['topics'])}; families {c['families']}; "
              f"questions {c['questions']}; Done-when 7 {doc['build_notes']['done_when_7']}")
    else:
        if not problems:
            open(out, 'w', encoding='utf-8').write(text)
            print('wrote', REL_OUT, doc['counts'])
    print('Problems:', len(problems))
    for p in problems[:40]:
        print('  ' + p)
    return 1 if problems else 0


if __name__ == '__main__':
    sys.exit(main())
