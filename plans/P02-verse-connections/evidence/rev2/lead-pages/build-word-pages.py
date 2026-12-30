"""Builds word-pages.json from follow-lists-v1-allowlist.json under Jesse's rule of 2026-12-29 (19:16 ET):
a single word shows the chosen passages first and then EVERY verse that holds the word, at lower priority.
Order after the lead: (1) 'first' = the verses read and chosen as safe (the old follow list, with his additions);
(2) 'lower' = every other verse that holds the word: plain uses first, hard ones after, each group in Bible order;
(3) 'last' = verses he named for the lowest place. 'off' = kept off by his answer of 2026-12-29 19:54 ET (five verses), or a phrase with no verse of its own.
A verse that misleads alone is shown inside its passage ('showAs').
Usage (from this folder): python3 -I build-word-pages.py <repo>"""
import json, re, sqlite3, sys
db = sqlite3.connect(f'file:{sys.argv[1]}/pipeline/output/fixture.db?mode=ro', uri=True)
books = [r[0] for r in db.execute('select name from books order by id')]
def norm(r):
    m = re.match(r'(.+) (\d+):(\d+)(?:-(\d+))?$', r); return m.group(1), int(m.group(2)), int(m.group(3)), int(m.group(4) or m.group(3))
def key(r): b, c, v, _ = norm(r); return books.index(b), c, v
def ov(x, y):
    a, b = norm(x), norm(y); return a[0] == b[0] and a[1] == b[1] and a[2] <= b[3] and b[2] <= a[3]
v1 = json.load(open('follow-lists-v1-allowlist.json')); cand = json.load(open('follow-candidates.json'))
PLAIN = {'other-sense', 'law', 'duplicate', 'fragment', 'elsewhere'}
HARD = {'verdict', 'judgment', 'cause', 'false-promise', 'tells-not-to', 'bleak', 'dying'}
SHOW_AS = {  # a verse shown inside its passage, so that it does not mislead alone
 'Deuteronomy 24:1': 'Deuteronomy 24:1-4', 'Deuteronomy 24:3': 'Deuteronomy 24:1-4',
 'Lamentations 3:32': 'Lamentations 3:31-33', 'Lamentations 3:33': 'Lamentations 3:31-33',
 'Mark 10:2': 'Mark 10:2-9', 'Mark 10:4': 'Mark 10:2-9', 'Mark 10:11': 'Mark 10:11-12', 'Mark 10:12': 'Mark 10:11-12',
 'Matthew 5:31': 'Matthew 5:31-32', 'Luke 22:45': 'Luke 22:45-46', '1 Peter 1:6': '1 Peter 1:3-7'}
FIRST = {  # the chosen verses, with Jesse's additions of 2026-12-29 on `divorced`, and the second reader's of round 3
 'divorced': ['Leviticus 22:13', 'Matthew 19:3-9', 'Mark 10:2-12', 'Luke 16:18', 'Malachi 2:13-16'],
 'grieving': ['2 Samuel 19:2', 'Zechariah 12:10', '1 Peter 1:3-7']}
LAST = {'divorced': ['Numbers 30:9'], 'divorce': ['Numbers 30:9']}  # his words: 'lowest priority on Numbers but still include'
# second reader, round 3: verses whose first category put them in the wrong group
TO_HARD = {'grieving': ['Genesis 6:6', 'Zephaniah 3:18', 'Isaiah 63:10', '1 Samuel 20:3', 'Psalms 95:10'], 'being hurt': ['Genesis 31:29', 'Revelation 9:4'],
           'giving up': ['2 Kings 6:29'], 'divorced': ['Jeremiah 3:8', 'Deuteronomy 24:1-4'], 'divorce': ['Deuteronomy 24:1-4'], 'grief': ['Ecclesiastes 1:18']}
TO_PLAIN = {'worthless': ['1 Corinthians 3:20']}
HEAD_PLAIN = {'being hurt': ['Isaiah 65:25'], 'divorce': ['Mark 10:2-9'], 'divorced': ['Matthew 5:31-32']}
END_HARD = {'grieving': ['Lamentations 3:31-33']}
OFF = {  # kept off by Jesse's answer on the card of 2026-12-29, 19:54 ET ('Keep these five off')
 'giving up': {'Job 3:11': "kept off by Jesse, card of 2026-12-29 19:54 ET: 'Why didn't I give up the spirit when my mother bore me?'", 'Job 10:18': "kept off by Jesse, card of 2026-12-29 19:54 ET: 'I wish I had given up the spirit'", 'Job 11:20': "kept off by Jesse, card of 2026-12-29 19:54 ET (he had approved this bar earlier the same day): 'Their hope will be the giving up of the spirit'"},
 'being hurt': {'Jeremiah 30:12': "kept off by Jesse, card of 2026-12-29 19:54 ET (he had approved this bar earlier the same day): 'Your hurt is incurable'",
                'Proverbs 23:35': "kept off by Jesse, card of 2026-12-29 19:54 ET (named by the second reader, round 3): 'They beat me, and I don't feel it! ... I will look for more'; it means more wine, but alone it reads as seeking more blows"},
 'not good enough': {'Isaiah 30:14': "a phrase, and no verse holds it; the one verse with 'good enough' is a bar he approved on 2026-12-29"}}
out = {'note': "Word pages under Jesse's rule of 2026-12-29: a single word (or a phrase that scripture itself holds) shows the chosen passages first, then every verse that holds the word, at lower priority. A sentence or question shows the chosen passages only. PROPOSED order; the rule is his.",
       'order': "lead, then themeFollow, then first, then lower, then last. Nothing that does not hold the word follows.", 'pages': []}
for pg in v1['pages']:
    q = pg['q']; lead = cand[q]['lead']
    first = FIRST.get(q, pg['follow']); off = OFF.get(q, {}); last = LAST.get(q, [])
    shown = lead + pg['themeFollow'] + first + last
    plain, hard = [], []
    for ref, (cat, why) in pg['leftOff'].items():
        if ref in off: continue
        r = SHOW_AS.get(ref, ref)
        if any(ov(r, s) for s in shown) or any(ov(ref, s) for s in shown): continue
        bucket = plain if cat in PLAIN else hard
        assert cat in PLAIN | HARD, cat
        if r in TO_HARD.get(q, []): bucket = hard
        if r in TO_PLAIN.get(q, []): bucket = plain
        if r not in plain + hard: bucket.append(r)
    hp = HEAD_PLAIN.get(q, []); eh = END_HARD.get(q, [])
    assert all(r in plain for r in hp) and all(r in hard for r in eh), q
    plain = hp + sorted([r for r in plain if r not in hp], key=key); hard = sorted([r for r in hard if r not in eh], key=key) + eh
    out['pages'].append({'q': q, 'batch': pg['batch'], 'word': pg['word'], 'leadFrom': cand[q]['leadFrom'], 'lead': lead,
        'themeFollow': pg['themeFollow'], 'themeLeftOff': pg.get('themeLeftOff', {}), 'first': first,
        'lowerPlain': plain, 'lowerHard': hard, 'last': last, 'off': off,
        'reasons': {r: w for r, w in pg['leftOff'].items()}})
# `addiction` (batch 2, page K1): a word page by Jesse's yes of 2026-12-29 23:28 ET. No verse prints 'addiction';
# 'addicted' stands in 1 Timothy 3:8 alone. The lead is K1 as amended (../crisis-rows-2/pages-amended.json).
b2 = {x['id']: x for x in json.load(open('../crisis-rows-2/pages-amended.json'))['pages']}
b1 = {x['id']: x for x in json.load(open('../crisis-rows/pages-amended.json'))['pages']}
# Later set (round 11): `python3 -I build-word-pages.py <repo> later` builds ../later-set/word-pages.json with the changes ruled
# after the release froze commit 8c3e214. Without the second argument the output is the frozen file, byte for byte.
LATER = len(sys.argv) > 2 and sys.argv[2] == 'later'
def page(q, batch, word, leadFrom, lead, first=(), plain=(), hard=(), last=(), off=None, **more):
    out['pages'].append(dict({'q': q, 'batch': batch, 'word': word, 'leadFrom': leadFrom, 'lead': lead, 'themeFollow': [], 'themeLeftOff': {},
        'first': list(first), 'lowerPlain': list(plain), 'lowerHard': list(hard), 'last': list(last), 'off': off or {}, 'reasons': {}}, **more))
page('addiction', 2, r'\baddict(ed|ion|ions|s)?\b', 'K1', b2['K1']['passages'], first=['1 Timothy 3:8'])
# Three more single words, by Jesse's rule restated 2026-12-29 23:54 ET ("include everything that contains that word or a very
# similar synonym"), decided under his standing approval and verified by the theological critic (round 5).
page('raped', 1, r"\brap(e|ed|es|ing)\b|\bravished\b(?! my heart)|forces her and lies|forced her and lay|forced his sister", 'DS', b1['DS']['passages'],
    first=['Deuteronomy 22:25-26', 'Lamentations 5:11'], hard=['2 Samuel 13:11-22', '2 Samuel 13:32', 'Judges 20:4-5'], last=['Isaiah 13:16', 'Zechariah 14:1-3'],
    synonyms={'ravished': 'Lamentations 5:11, Zechariah 14:2: the same act, in this text\'s older word', 'forces her / forced her / forced his sister': 'Deuteronomy 22:25, 2 Samuel 13:14, 13:22, 13:32: the same act, named by its force'},
    notForms={'ravished my heart (Song of Solomon 4:9)': 'a lover\'s praise, a different sense of the word', 'forced (labour, tribute)': 'a different sense; only the four verses named count',
        'humbled her (Genesis 34:2, Deuteronomy 21:14, 22:24, 22:29, Ezekiel 22:10)': 'considered and not counted: this text uses the phrase for several different acts, in Deuteronomy 22:24 of a woman the law treats as consenting; Genesis 34:2 is widely read as rape and is found by its own words',
        'abused her (Judges 19:25)': 'belongs to the word abused'},
    notes={'Deuteronomy 22:25-26': 'first: the law holds her guiltless and likens the act to murder. Stops before verse 27, which rests her innocence on her having cried out; many victims could not',
        '2 Samuel 13:11-22': 'the wrong told whole, with her protest, her grief, and David\'s anger; ends on the verse that names what was done',
        'Judges 20:4-5': 'stops before the dismemberment, told by the man who himself put her out',
        'Zechariah 14:1-3': 'last: the page closes on the LORD going out to fight those nations',
        'bars': 'Judges 20:5 and Isaiah 13:16 are barred for the sentences of this family (first batch); on the single word they show, low, by his word rule, as 1 Corinthians 3:20 does on `worthless`'})
N2 = b2['N2']['passages']
JOB316 = {'Job 3:16': "kept off by the theological critic's blocker: it is the same speech as Job 3:11, which Jesse keeps off (Job wishing he had never lived), and the next verses praise death as rest, to a grieving parent"}
page('miscarriage', 2, r"\bmiscarr|cast their young|born at the wrong time|untimely birth", 'N2', N2,
    plain=['Genesis 31:38', 'Job 21:10', '1 Corinthians 15:8-10'], hard=['Exodus 23:23-26'], off=dict(JOB316, **{'Hosea 9:14': "kept off by the critic (round 7c, reversing round 5; the build thread's reader asked the same), told to Jesse openly: a prayer asking God for miscarriages, 'Give them a miscarrying womb'. A wish for death is his own ground, and this one asks for this reader's exact loss. On a page this short nothing placed last is hidden"}),
    synonyms={'cast their young': 'Genesis 31:38: the same Hebrew verb as miscarry, of flocks', 'born at the wrong time / untimely birth': '1 Corinthians 15:8, Job 3:16: the word for a birth out of time'},
    notForms={'barren': 'a different thing', 'gives birth prematurely (Exodus 21:22)': 'its meaning is disputed; counting it would take a side'},
    notes={'Exodus 23:23-26': 'shown from verse 23 so that it is plainly a promise to Israel entering Canaan, not a verdict on the reader',
        'bars': 'Hosea 9:11 is barred for the sentences of this family (second batch); the single word shows 9:13-14, last, by his word rule'})
page('stillbirth', 2, r"\bstillb|untimely birth|born at the wrong time", 'N2', N2,
    plain=['1 Corinthians 15:8-10'], hard=['Ecclesiastes 6:3-5'], off=dict(JOB316, **{'Psalms 58:8': "kept off by the critic (round 7c, reversing round 5), told to Jesse openly: a curse wishing men dead, with a stillborn child as the picture"}),
    synonyms={'stillborn': 'Psalm 58:8, Ecclesiastes 6:3: the form this text prints', 'untimely birth / born at the wrong time': 'Job 3:16, 1 Corinthians 15:8: the same Hebrew word as stillborn, and its Greek counterpart'},
    notForms={'Numbers 12:12': 'a description, no such word', 'gives birth prematurely (Exodus 21:22)': 'its meaning is disputed; counting it would take a side'},
    notes={'Ecclesiastes 6:3-5': 'the cut keeps "this one has rest"; a comparison, not a wish for death', 
        'bars': 'Ecclesiastes 6:3 and Psalm 58:8 are barred for the sentences of this family (second batch); the single word shows them, low, by his word rule'})
out['approvals'] = {'rule': "Jesse, 2026-12-29 19:16 ET (his notes and message); restated 23:54 ET with 'or a very similar synonym'", 'off': "Jesse, 2026-12-29 19:54 ET, card: 'Keep these five off'",
    'order': "Jesse, 2026-12-29 23:28 ET: 'Yes' to 'after the chosen passages, put the verses that are safe read alone first, then plain uses of the word, then the harder ones'",
    'addiction': "Jesse, 2026-12-29 23:28 ET: 'Yes' to 1 Timothy 3:8 after the chosen passages",
    'leads': "first batch 2026-12-29 15:04 ET; second batch (J5, J6, Q1, K1, N2) 2026-12-29 22:33 ET 'Agree to all'; K1 and N2 as amended, approved 23:54 ET",
    'raped, miscarriage, stillbirth': "decided under Jesse's standing approval of 2026-12-29 23:54 ET; verified by the theological critic, round 5. The card that asked whether they stay chosen-passages-only was withdrawn: his restated rule names no exception. Job 3:16 is the one verse kept off, for the reason he gave for Job 3:11.",
    'synonyms': "decided under the same standing approval; see synonymsStatus for what is and is not yet counted"}
# Very similar synonyms for the ten earlier pages (Jesse, 2026-12-29 23:54 ET: "include everything that contains that word or
# a very similar synonym for it"). A synonym here is another word or short phrase of this text that means the same thing as
# the word typed. Each counted verse is named; each new row was placed by the same order (first, plain, hard, last).
SYN = {
 'hopeless': {'synonyms': {'no hope / without hope / hope is lost': ['Job 7:6', 'Job 13:15', 'Ezekiel 19:5', 'Ezekiel 37:11', 'Ephesians 2:12', '1 Thessalonians 4:13'],
     'despair': ['1 Samuel 27:1', 'Psalms 42:6', 'Psalms 42:11', 'Psalms 43:5', 'Ecclesiastes 2:20']},
   'first': ['Ezekiel 37:11-14', 'Psalms 42:6-8', 'Psalms 42:11', 'Psalms 43:5', 'Ephesians 2:12-13', '1 Thessalonians 4:13-14'], 'plain': ['1 Samuel 27:1', 'Ezekiel 19:5'],
   'hard': ['Ecclesiastes 2:20', 'Job 7:6'], 'lastFirst': ['Job 13:15-16'],
   'notForms': {'the hope of the wicked will perish (Job 8:13, Proverbs 10:28, 11:7)': 'about whose hope fails, not the word hopeless',
     'where is my hope, plucked my hope up (Job 17:15, 19:10)': 'near in feeling but not the same words; found by their own'},
   'notes': {'Ezekiel 37:11-14': "first of all: God's own answer to 'our hope is lost'", 'Job 13:15-16': "last, and shown with verse 16 ('This also will be my salvation'): resolve, not a wish for death; barred for the sentences of this family, shown low on the single word",
     'despair already in the lead': 'Psalm 42:5, 2 Corinthians 1:8 and 4:8'}},
 'worthless': {'synonyms': {'useless': ['Philemon 1:11', 'Hebrews 7:18', '1 Peter 1:18'], 'unprofitable': ['Job 15:3', 'Isaiah 30:6', 'Matthew 25:30', 'Romans 3:12', 'Titus 3:9'],
     'good for nothing / of no value / worth nothing / of little value / of little worth': ['Job 13:4', 'Job 24:25', 'Matthew 5:13', '1 Kings 10:21', 'Proverbs 10:20'], 'futile': ['Psalms 94:11']},
   'first': ['Philemon 1:10-11', '1 Peter 1:18-19'], 'plain': ['1 Kings 10:21', 'Job 13:4', 'Job 15:3', 'Job 24:25', 'Psalms 94:11', 'Isaiah 30:6-7', 'Titus 3:9', 'Hebrews 7:18-19'],
   'hard': ['Proverbs 10:20', 'Matthew 5:13', 'Romans 3:12'], 'lastFirst': ['Matthew 25:24-30'],
   'notForms': {'vain, vanity': 'empty or fleeting, a different idea', 'unprofitable for you (Hebrews 13:17)': 'means of no advantage, a different sense',
     'vile, nothing, no profit, not worthy': 'too broad or a different idea', 'not futile (1 Corinthians 15:10)': 'of grace that did not fail, a different sense'},
   'notes': {'Psalms 94:11': "1 Corinthians 3:20 quotes this verse with the word 'worthless'", 'Matthew 25:24-30': 'last, and whole, so that it is plainly about a servant who buried what he was given',
     'Isaiah 30:6-7': "names Egypt as the 'unprofitable people'"}},
 'giving up': {'synonyms': {'lose heart': ['Ephesians 3:13'], 'be weary in doing good': ['2 Thessalonians 3:13'],
     'faint, of the heart or courage': ['Deuteronomy 20:3', 'Job 4:5', 'Job 6:14', 'Isaiah 7:4', 'Isaiah 40:28', 'Isaiah 40:30', 'Isaiah 40:31', 'Jeremiah 51:46', 'Jonah 2:7', '2 Corinthians 4:1', 'Hebrews 12:3', 'Hebrews 12:5'],
     'faint-hearted': ['Deuteronomy 20:8', '1 Thessalonians 5:14'],
     'give (someone) up: the word itself, with its object between': ['1 Kings 14:16', '2 Chronicles 30:7', 'Nehemiah 4:4', 'Isaiah 43:6', 'Jeremiah 24:9', 'Hosea 11:8', 'Acts 7:42', 'Acts 25:11', 'Romans 1:24', 'Romans 1:26', 'Romans 1:28', 'Galatians 2:20', 'Ephesians 4:19', 'Ephesians 5:2', 'Ephesians 5:25'], 'discouraged': ['Numbers 21:4', 'Numbers 32:7', 'Numbers 32:9', 'Deuteronomy 31:8', 'Isaiah 42:4', 'Colossians 3:21']},
   'first': ['Isaiah 40:28-31', '2 Corinthians 4:1', '2 Thessalonians 3:13', 'Hebrews 12:1-3', 'Deuteronomy 31:8', 'Deuteronomy 20:3-4', 'Jonah 2:7', '1 Thessalonians 5:14', 'Isaiah 42:3-4', 'Job 6:14', 'Isaiah 43:5-7', 'Hosea 11:8-9', 'Ephesians 5:2', 'Galatians 2:20'],
   'plain': ['Ephesians 5:25', 'Numbers 21:4', 'Numbers 32:7-9', 'Deuteronomy 20:8', 'Isaiah 7:4', 'Jeremiah 51:46', 'Ephesians 3:13', 'Colossians 3:21'], 'hard': ['Job 4:5', 'Hebrews 12:5-6', 'Acts 25:11', '1 Kings 14:16', 'Ephesians 4:19', '2 Chronicles 30:7', 'Nehemiah 4:4', 'Jeremiah 24:9', 'Acts 7:42', 'Romans 1:24-28'],
   'notForms': {'faint with hunger, thirst, battle or love (Judges 8:4, 1 Samuel 14:28, Matthew 15:32, Mark 8:3, Song of Solomon 2:5 and the like)': 'the body failing, a different sense',
     'the heart faint with sorrow or dread (Jeremiah 8:18, Lamentations 5:17, Job 23:16, Isaiah 1:5, Ezekiel 21:7)': 'grief or fear, not giving up',
     'the soul faints for God (Psalm 84:2, 119:81)': 'longing'},
   'notes': {'Hosea 11:8-9': "God's own 'How can I give you up, Ephraim?' (named by the build thread's reader)", 'Romans 1:24-28': "hard and low, never in the first 25: 'God gave them up'; one row", 
     'Ephesians 5:2': "'loved us and gave himself up for us'", 'Acts 25:11': "hard: 'I don't refuse to die' reads badly alone",
     'John 19:30': "stays hard, past row 25 (critic, round 7c; the build thread's reader wanted it in view): 'gave up his spirit' means he died, the wording of Job 3:11 and 10:18; Galatians 2:20 and Ephesians 5:2 bring the cross into view and say what it means", 'Mark 15:37': 'as John 19:30',
     'Isaiah 42:3-4': "shown with 'He won't break a bruised reed', which says who 'He' is", 'Hebrews 12:5-6': "hard, and shown to 'whom the Lord loves': it tells a sufferer they are being chastened"}},
 'divorce': {'synonyms': {'put away (a wife)': ['Deuteronomy 22:19', 'Deuteronomy 22:29', 'Ezra 10:3', 'Ezra 10:19', 'Jeremiah 3:1', 'Ezekiel 44:22', 'Matthew 1:19'], 'cast off (a wife)': ['Isaiah 54:6']},
   'first': ['Isaiah 54:5-6'], 'plain': ['Matthew 1:19-20'], 'hard': ['Deuteronomy 22:13-19', 'Ezra 10:2-3', 'Ezra 10:18-19', 'Jeremiah 3:1', 'Ezekiel 44:22'], 'lastFirst': ['Deuteronomy 22:28-29'],
   'notForms': {'sent her away (Genesis 21:14, Exodus 18:2, Judges 11:38, Matthew 15:23)': 'a sending, not a divorce', 'put away her prostitution (Hosea 2:2)': 'a different object',
     'cast off (a city, a people, restraint)': 'only Isaiah 54:6 speaks of a wife'},
   'notes': {'Deuteronomy 22:13-19': 'whole, so that it shows the husband slandered her and is the one punished', 'Ezra 10:2-3': 'the speaker is Shecaniah, not God, and the matter is foreign wives',
     'Ezra 10:18-19': "so that 'guilty' refers to those marriages", 'Deuteronomy 22:28-29': 'near last: it limits the man and does not praise what he did; it stays barred on abuse and rape searches'}},
 'addiction': {'synonyms': {'enslaved to (much wine)': ['Titus 2:3'], 'given to wine': ['Titus 1:7']}, 'plain': ['Titus 1:7', 'Titus 2:3'],
   'notForms': {'bondservant of sin, brought into bondage (John 8:34, 2 Peter 2:19)': 'describes the thing but is not the word; John 8:34-36 and Romans 6:17-18 already lead the page',
     'drunkard, drunkenness, drinker': 'one kind of the thing, found by its own word'}},
}
SYN['divorced'] = dict(SYN['divorce'], first=[], firstTop=['Isaiah 54:5-6'])  # ahead of the adultery sayings (critic, round 7)
# `being hurt`: harm, injure, wound, where a person is the one hurt (critic, round 6). Every such verse is read and placed.
SYN['being hurt'] = {
 'synRegexes': {'harm': r"\bharm(s|ed|ing)?\b", 'injure, injury': r"\binjur(e|es|ed|ing|y|ies)\b", 'wound': r"\bwound(s|ed|ing)?\b", 'unharmed': r"\bunharmed\b"},
 'notFormVerses': {'Exodus 21:35': 'an animal', 'Exodus 22:10': 'an animal', 'Exodus 22:14': 'a borrowed thing or animal', 'Leviticus 22:22': 'an animal for offering',
   'Mark 15:46': "'wound him in the linen cloth': the verb to wind",
   'Revelation 7:2': 'the earth and the sea', 'Revelation 7:3': 'the earth, the sea, the trees'},
 'notForms': {'harmful (2 Kings 4:41, 1 Timothy 6:9, Revelation 16:2)': 'describes a thing, not a person being harmed', 'bruise, strike, beat, afflict, oppress': 'near, but each is its own word'},
 'remove': ['Exodus 21:22'], 'plainTop': ['Ruth 2:22', 'Acts 16:28', 'Isaiah 65:25', 'Numbers 16:15', 'Luke 6:9'], 'lastEnd': ['Acts 18:9-10'],
 'first': ['Jeremiah 30:17', 'Isaiah 53:4-5', '1 Peter 2:24', 'Isaiah 30:26', 'Luke 10:33-34', 'Psalms 109:21-22', 'Psalms 71:12-14', 'Jeremiah 14:17', 'Romans 13:10', 'Matthew 15:30-31'],
 'plain': ['Psalms 71:23-24', 'Nehemiah 6:2', '1 Samuel 24:19', 'Acts 27:10', 'Acts 27:21', 'Psalms 121:6', 'Jonah 4:2', 'Luke 4:35', 'Acts 28:5', 'Revelation 2:11', 'Proverbs 3:30', 'Mark 3:4',
   'Genesis 26:29', 'Genesis 31:52', 'Genesis 42:4', 'Genesis 42:38', 'Genesis 44:29', 'Numbers 35:23', '1 Samuel 24:9', '1 Samuel 25:7', '1 Samuel 25:15',
   '2 Samuel 20:6', 'Esther 9:2', 'Proverbs 26:10', 'Ecclesiastes 5:13', 'Ecclesiastes 10:9', 'Jeremiah 38:4', 'Jeremiah 39:12', 'Zechariah 13:4-6', 'Mark 12:4', 'Luke 20:12', 'Acts 19:16', '1 Corinthians 8:12'],
 'plainLow': ['Judges 9:40', '1 Samuel 17:52', '1 Kings 22:34-35', '2 Kings 8:28-29', '2 Kings 9:15', '2 Chronicles 18:33', '2 Chronicles 22:5-6', '2 Chronicles 24:25', '2 Chronicles 35:23', 'Jeremiah 37:10',
   'Revelation 13:3', 'Revelation 13:12', 'Revelation 13:14'],
 'hard': ['Genesis 4:23', 'Exodus 21:22-25', 'Leviticus 24:19-20', 'Judges 15:3', '1 Samuel 25:34', 'Daniel 3:25', 'Proverbs 31:12', 'Leviticus 21:19', 'Deuteronomy 32:39', '1 Samuel 26:21', '2 Samuel 12:18', '2 Samuel 18:32', '1 Kings 20:37', '2 Kings 14:10', '1 Chronicles 16:19-22', 'Job 5:18', 'Job 9:17', 'Job 24:12',
   'Psalms 38:5', 'Psalms 105:12-15', 'Proverbs 1:33', 'Proverbs 6:33', 'Proverbs 7:26', 'Proverbs 13:20', 'Proverbs 27:6', 'Ecclesiastes 8:5', 'Isaiah 1:6', 'Jeremiah 6:7', 'Jeremiah 10:19', 'Jeremiah 25:6',
   'Jeremiah 30:14', 'Jeremiah 51:52', 'Lamentations 2:12', 'Ezekiel 21:14', 'Ezekiel 21:25', 'Ezekiel 21:29', 'Ezekiel 26:15', 'Ezekiel 28:9', 'Ezekiel 28:23', 'Ezekiel 30:24', 'Daniel 6:23', 'Hosea 5:13',
   'Hosea 6:1', 'Micah 6:13', 'Zechariah 12:3', '2 Corinthians 12:9-10', '1 Peter 3:13-14', 'Revelation 9:10', 'Revelation 9:19', 'Revelation 11:5'],
 'off': {'Jeremiah 15:18': "the same kind as Jeremiah 30:12, which Jesse keeps off: 'my wound incurable' (critic, round 6)",
   'Jeremiah 30:15': "the same oracle and the same kind as Jeremiah 30:12: 'Your pain is incurable' (critic, round 6)",
   'Micah 1:9': "the same kind as Jeremiah 30:12: 'her wounds are incurable' (critic, round 6)", 'Nahum 3:19': "the same kind as Jeremiah 30:12: 'There is no healing your wound' (critic, round 6)",
   'Job 34:6': "the same kind as Jeremiah 30:12: 'My wound is incurable', and Elihu's hostile report of Job (critic, round 7)",
   'Proverbs 20:30': "kept off by the critic (round 7), told to Jesse openly: a proverb, not a lament, of the kind 'being beaten' like Proverbs 23:35, which he keeps off: 'Wounding blows cleanse away evil, and beatings purge the innermost parts' tells a person being beaten that the beating does them good"},
 'notes': {'Jeremiah 30:17': "first: the LORD's own answer in the oracle whose verse 12 Jesse keeps off", 'Isaiah 53:4-5': "shown from verse 4, so that 'his wounds' has its subject",
   'Luke 10:33-34': 'the Samaritan who bound up the wounds', 'Psalms 109:21-22': "a prayer: 'deliver me; for I am poor and needy. My heart is wounded within me'", 'Romans 13:10': "'Love doesn't harm a neighbor'",
   '1 Samuel 26:21': "hard: Saul's promise 'I will no more do you harm'. David did not go back (27:1). Alone it reads as an abuser's promise to be trusted",
   'Psalms 105:12-15': "hard: 'Do my prophets no harm' is used to silence people harmed by leaders; shown from verse 12 so that it is plainly about the patriarchs", '1 Chronicles 16:19-22': 'as Psalm 105:12-15',
   'Proverbs 27:6': "hard: 'The wounds of a friend are faithful' is about honest rebuke; alone it excuses the one who wounds", '2 Corinthians 12:9-10': "hard: 'I take pleasure ... in injuries'; shown with 'My grace is sufficient for you'",
   '1 Peter 3:13-14': "hard: 'who will harm you if you ... good' reads as a verdict; shown with 'even if you should suffer ... you are blessed'", 'Jeremiah 30:14': "hard and low: 'I have wounded you ... for the greatness of your iniquity'; the same oracle as 30:12",
   'Exodus 21:22-25': "hard (critic, round 7): 'eye for eye' alone reads as leave to retaliate, which Jesus answers in Matthew 5:38-39; one row; it touches the held subject of abortion and takes no side",
   'Leviticus 24:19-20': 'hard, as Exodus 21:22-25', 'Acts 18:9-10': "the page's last row (critic, round 7): shown from verse 9, so that it is plainly said to Paul; it opens 'Don't be afraid'",
   'Daniel 3:25': 'hard, beside Daniel 6:22-23: a rescue that others did not get', 'Zechariah 13:4-6': 'shown from verse 4: in context a false prophet explains his scars',
   'Proverbs 31:12': 'hard: to a wife being hurt it can read as her duty to him', '1 Peter 2:24': 'kept to one verse: verses 18 to 20 commend enduring a beating', 'plainLow': 'wounds in battle and the wound of the beast in Revelation, plain and lowest of the plain'}}
# `grief`, `grieving`: sorrow and mourn (critic, round 6). One reading for both pages.
GS = {
 'synRegexes': {'sorrow': r"\bsorrow(s|ed|ing|ful|fully)?\b", 'mourn': r"\bmourn(s|ed|ing|er|ers|ful|fully)?\b", "grief, grieve (the other page's word)": r"\bgrief\b|\bgriev(e|es|ed|ing)\b"},
 'notFormVerses': dict({v: 'the pains of labour' for v in ['Isaiah 13:8', 'Jeremiah 13:21', 'Jeremiah 49:24', 'Hosea 13:13']},
   **{v: 'a land, a gate, a road, wine, pastures or the sea that mourns' for v in ['Isaiah 3:26', 'Isaiah 24:4', 'Isaiah 24:7', 'Isaiah 33:9', 'Jeremiah 4:28', 'Jeremiah 12:4', 'Jeremiah 12:11', 'Jeremiah 23:10',
     'Jeremiah 49:23', 'Lamentations 1:4', 'Hosea 4:3', 'Joel 1:10', 'Amos 1:2']}),
 'notForms': {'weep, lament, wail, anguish, sad': 'too broad, or each its own word (critic, round 6)'},
 'first': ['Isaiah 61:1-3', 'Exodus 3:7', 'Psalms 119:28', 'Jeremiah 31:12-13', 'Jeremiah 31:25', 'Isaiah 35:10', 'Isaiah 51:11', 'Isaiah 60:20', 'Isaiah 57:18-19', 'Psalms 30:10-12', 'Psalms 13:1-6', 'Psalms 42:9-11', 'Psalms 43:2-5',
   'Matthew 26:36-38', 'Mark 14:33-34', 'Acts 20:37-38', 'Genesis 23:2', '1 Chronicles 7:22', '1 Samuel 1:15', 'Ecclesiastes 3:4', 'Jeremiah 8:21'],
 'plainTop': ['John 16:20-22'],
 'plain': ['John 16:6', 'Isaiah 14:3', 'Isaiah 66:10', 'Isaiah 54:5-6', '1 Chronicles 4:9-10', 'Psalms 116:3-5', 'Psalms 38:6', 'Psalms 35:14', 'Psalms 39:2', 'Psalms 107:39', 'Job 5:11', 'Job 29:25', 'Job 30:28', 'Job 30:31', 'Job 17:7',
   'Genesis 50:10-11', 'Exodus 33:4', 'Numbers 14:39', 'Deuteronomy 26:14', 'Deuteronomy 34:8', '1 Samuel 25:1', '1 Samuel 28:3', '2 Samuel 1:12', '2 Samuel 3:31',
   '2 Samuel 13:37', '2 Samuel 14:2', '2 Samuel 19:1', '1 Kings 13:29-30', '2 Chronicles 6:29-30', '2 Chronicles 35:24', 'Ezra 10:6', 'Nehemiah 1:4', 'Nehemiah 2:2', 'Esther 4:3', 'Esther 6:12', 'Esther 9:22',
   'Esther 9:31', 'Proverbs 10:10', 'Proverbs 14:13', 'Jeremiah 8:18', 'Lamentations 5:15', 'Ezekiel 2:10', 'Daniel 10:2', 'Daniel 10:16', 'Joel 2:12-13', 'Zechariah 12:11-12', 'Matthew 9:15',
   'Matthew 11:17', 'Luke 7:32', 'Matthew 26:22', 'Mark 14:19', 'Mark 10:22', 'Mark 16:9-10', 'Luke 23:27', 'Romans 9:2', '2 Corinthians 2:1', '2 Corinthians 2:3',
   '2 Corinthians 2:5', '2 Corinthians 2:7', '2 Corinthians 6:10', '2 Corinthians 7:7'],
 'hardTop': ['Ecclesiastes 7:2-4'], 'remove': ['2 Corinthians 7:8', '2 Corinthians 7:9', '2 Corinthians 7:11', 'Nehemiah 8:10', 'Nehemiah 8:11', 'Isaiah 54:6', 'Lamentations 3:31-33'],
 'hard': ['Genesis 27:41', 'Genesis 42:38', 'Genesis 44:29', 'Genesis 44:31', '1 Corinthians 5:2', '2 Corinthians 12:21', '2 Corinthians 7:8-11', 'Genesis 37:34-35', 'Judges 11:38', '1 Samuel 6:19', '1 Samuel 16:1', '2 Samuel 11:26-27', '1 Kings 14:13', '1 Kings 14:18', 'Nehemiah 8:9-11', 'Job 9:28', 'Job 14:22', 'Job 21:17', 'Psalms 16:4',
   'Psalms 31:10', 'Psalms 32:10', 'Psalms 69:26', 'Psalms 90:10', 'Proverbs 23:29', 'Ecclesiastes 11:10', 'Ecclesiastes 12:5', 'Isaiah 16:7', 'Isaiah 19:8', 'Isaiah 22:12', 'Isaiah 29:2', 'Isaiah 50:11', 'Isaiah 65:14',
   'Jeremiah 6:26', 'Jeremiah 9:17', 'Jeremiah 14:2', 'Jeremiah 15:5', 'Jeremiah 16:5', 'Jeremiah 16:7', 'Jeremiah 45:3', 'Jeremiah 48:31', 'Lamentations 1:12', 'Lamentations 1:18', 'Lamentations 2:5', 'Ezekiel 7:12',
   'Ezekiel 7:27', 'Ezekiel 23:33', 'Ezekiel 27:31', 'Ezekiel 31:15', 'Hosea 9:4', 'Hosea 10:5', 'Joel 1:8', 'Joel 1:9', 'Joel 1:13', 'Amos 5:16', 'Amos 8:8', 'Amos 8:10', 'Amos 9:5', 'Micah 1:8', 'Nahum 3:7',
   'Zechariah 7:5', 'Malachi 3:14', 'Matthew 2:18', 'Matthew 24:30', 'Luke 6:25', 'Luke 8:52-55', 'Philippians 2:25-28', '1 Timothy 6:10', 'James 4:9', 'Revelation 1:7', 'Revelation 18:7',
   'Revelation 18:8', 'Revelation 18:11', 'Revelation 18:15', 'Revelation 18:19'],
 'lastFirst': ['Ezekiel 24:15-24', 'Lamentations 3:31-33'],
 'off': {'Jeremiah 20:18': "kept off by the critic (round 7): it closes a curse on the day of his birth (20:14-18); the same kind as Job 3:11 and 10:18, which Jesse keeps off `giving up`: 'Why did I come out of the womb to see labor and sorrow'"},
 'notes': {'Isaiah 61:1-3': "first: 'to comfort all who mourn'", 'Exodus 3:7': "'I know their sorrows'", 'Matthew 26:36-38': "Jesus himself: 'My soul is exceedingly sorrowful, even to death. Stay here and watch with me'",
   'Genesis 23:2': 'Abraham mourning and weeping for Sarah', '1 Chronicles 7:22': 'a father mourning many days, and his brothers coming to comfort him',
   'John 16:20-22': "shown whole (critic, round 6): in the passage 'I will see you again' is plainly Jesus speaking of himself; it stays off the chosen passages",
   'John 16:6': "alone: verse 7, 'It is to your advantage that I go away', would misread beside a death", 'Ecclesiastes 7:2-4': "top of hard (critic, round 7): true for the visitor to the house of mourning, cold to the one living in it",
   'Genesis 37:34-35': "hard: a father who refuses comfort, 'I will go down to Sheol to my son, mourning'", '1 Samuel 16:1': "hard: 'How long will you mourn for Saul' reads as God putting a limit on mourning",
   '1 Kings 14:13': "hard: a child's death decreed as judgment on his father's house", 'Luke 8:52-55': "hard: 'Don't weep. She isn't dead, but sleeping', to a parent whose child was not raised; shown to verse 55 so that it does not deny a death",
   'Lamentations 3:31-33': "the page's last row (critic, round 7): 'the Lord will not cast off forever ... he does not afflict willingly'", '2 Corinthians 7:8-11': 'hard, one row: sorrow over sin that leads to repentance, not bereavement',
   'Genesis 42:38': 'hard, with 44:29 and 44:31: the same father as Genesis 37:34-35', 'Nehemiah 8:9-11': "hard, one speech: 'Don't mourn, nor weep'", '1 Chronicles 4:9-10': "a mother's sorrow, with Jabez's prayer",
   'Philippians 2:25-28': 'hard: the friend who was spared', 'Matthew 2:18': "hard: 'she wouldn't be comforted, because they are no more'",
   'Ezekiel 24:15-24': "last of all, and whole: a sign commanded to one prophet, 'you shall neither mourn nor weep' for his wife. Ezekiel 24:18 stays off the sentence searches of a spouse's death"}}
SYN['grief'] = GS; SYN['grieving'] = GS
CROSS = {'grief': 'grieving', 'grieving': 'grief'}  # each page also holds the other's verses, in the group they already have (critic, round 7)
# `depression`, `depressed` (searches on approved page A): no verse prints either. PROPOSED for the critic: despair, a crushed spirit, heaviness (of spirit or heart).
DEP = dict(synonyms={'despair': ['1 Samuel 27:1', 'Psalms 42:5', 'Psalms 42:6', 'Psalms 42:11', 'Psalms 43:5', 'Ecclesiastes 2:20', '2 Corinthians 1:8', '2 Corinthians 4:8'],
     'a crushed spirit; crushes, breaks the spirit': ['Psalms 34:18', 'Proverbs 15:4', 'Proverbs 15:13', 'Proverbs 17:22', 'Proverbs 18:14'],
     'heaviness; a heavy heart; a heart weighed down': ['Psalms 69:20', 'Proverbs 12:25', 'Proverbs 14:13', 'Proverbs 25:20', 'Isaiah 61:3'],
     'overwhelmed, of a person, the spirit or the heart': ['Psalms 61:2', 'Psalms 77:3', 'Psalms 102:1', 'Psalms 142:3', 'Psalms 143:4']},
   notForms={'downcast, cast down, low, bowed down (Lamentations 3:20)': 'near, not counted: this text does not use them as names for the condition',
     'a broken spirit (Psalm 51:17)': 'contrition, a different thing', 'overwhelmed by horror, sins, waters or enemies (Psalm 55:5, 65:3, 124:4 and the like)': 'not the spirit or heart sinking',
     'sorrow, grief, anguish, darkness': 'broader or different; found by their own words'},
   notes={'Psalms 69:20': "never the page's end nor row 25: 'for comforters, but I found none'", 'Proverbs 18:14': "hard: 'a crushed spirit, who can bear?'",
     'Proverbs 17:22': "hard: to a depressed person it reads as 'cheer up'", 'Proverbs 25:20': 'rebukes forced cheer',
     'Psalms 142:3-7': "ends 'you will be good to me'", 'Psalms 102:1-2': "the prayer 'of the afflicted, when he is overwhelmed'; not further: verse 10 says 'you have ... thrown me away'", 'Psalms 143:4-8': 'ends in trust', })
for q in ('depression', 'depressed'):
    page(q, 2, r"\bdepress(ed|ion|ing)?\b", 'A', b1['A']['passages'], first=['Psalms 42:6-8', 'Psalms 42:11', '2 Corinthians 4:8-9', 'Isaiah 61:1-3', 'Psalms 61:2-3', 'Psalms 102:1-2', 'Psalms 142:3-7', 'Psalms 143:4-8', 'Proverbs 12:25', 'Psalms 43:5'],  # Psalms 43:5 is moved to the page's last row below (END)
         plain=['1 Samuel 27:1', 'Proverbs 14:13', 'Proverbs 15:13', 'Proverbs 15:4', 'Proverbs 25:20'], hard=['Psalms 77:3', 'Proverbs 17:22', 'Psalms 69:20', 'Proverbs 18:14', 'Ecclesiastes 2:20'], **DEP)
page('alcoholism', 2, r"\balcoholi", 'K1', b2['K1']['passages'], first=['Ephesians 5:18-20', 'Romans 13:13-14'], plain=['Luke 21:34-36', '1 Peter 4:3', 'Ecclesiastes 10:17', '1 Timothy 3:8', 'Titus 1:7', 'Titus 2:3'], hard=['Jeremiah 13:13', 'Ezekiel 23:33', 'Galatians 5:19-23'],
     synonyms={'drunkenness': ['Ecclesiastes 10:17', 'Jeremiah 13:13', 'Ezekiel 23:33', 'Luke 21:34', 'Romans 13:13', 'Galatians 5:21'],
        'drunken with wine; drunken binges (the habit)': ['Ephesians 5:18', '1 Peter 4:3'], 'addicted to, given to, enslaved to (much) wine': ['1 Timothy 3:8', 'Titus 1:7', 'Titus 2:3']},
     notForms={'drunkard': 'names the person; it would belong to a page for `alcoholic`', 'drunk or drunken of one occasion, or as a picture (Job 12:25, Isaiah 29:9, Acts 2:15, Revelation 17:6 and the like)': 'not the condition',
        'Proverbs 23:29-35': 'holds the verse Jesse keeps off `being hurt`, and does not name the condition'},
     notes={'Galatians 5:19-23': "hard: 'those who practice such things will not inherit God's Kingdom'; shown to verse 23 so that the page ends on the fruit of the Spirit, 'self-control'",
        'Romans 13:13-14': "ends 'put on the Lord Jesus Christ'", 'Ephesians 5:18-20': "the command with its remedy: 'be filled with the Spirit'", 'Luke 21:34-36': "Jesus: 'be careful, or your hearts will be loaded down with ... drunkenness'; ends 'praying that you may be counted worthy'"})
# `suicide`, `suicidal` (page A): no verse prints either; 'kill himself' is the plain equivalent (critic, round 7).
DONE = ['1 Samuel 31:4', '1 Samuel 31:5', '2 Samuel 17:23', '1 Kings 16:18', '1 Chronicles 10:4', '1 Chronicles 10:5', 'Matthew 27:5']
for q in ('suicide', 'suicidal'):
    page(q, 1, r"\bsuicid", 'A', b1['A']['passages'], first=['Acts 16:27-31'],
         off=dict({'John 8:22': "kept off by the critic (round 7): a taunt aimed at Jesus, 'Will he kill himself', which says nothing to this reader; the verses after it speak of dying in sin"},
             **{v: "kept off by the critic (round 7b), told to Jesse openly: a death by suicide that was carried out, with its means. Harm of the kind he keeps off (Job 3:11), and stronger" for v in DONE}),
         synonyms={'kill himself': ['John 8:22', 'Acts 16:27'], 'hanged himself; fell on his sword; burned the house over himself (the deaths that were carried out)': DONE},
         notForms={'asked another to kill him (Judges 9:54, 1 Samuel 31:4a)': 'a different act', 'Samson (Judges 16:30)': 'a death in battle against enemies; left off `let me die` already'},
         notes={'Acts 16:27-31': "the one place where a man about to kill himself is stopped: 'Don't harm yourself, for we are all here!', and then 'Believe in the Lord Jesus Christ, and you will be saved'. Verse 27 names a sword; told to Jesse"})
# Round 8 (2026-12-30): the build thread's reader read all 27 pages to the last row (final-pages-sixth-reading.md); every point was put to
# the theological critic, who ruled on each (second-reader-ledger.md, round 8). `bruise` is counted on `being hurt`.
SYN['being hurt']['synRegexes']['bruise'] = r"\bbruis(e|es|ed|ing)\b"
SYN['being hurt']['notFormVerses'].update({'Leviticus 22:24': 'an animal for offering', '2 Kings 18:21': "the 'bruised reed' is Egypt, a staff that fails", 'Isaiah 36:6': "the 'bruised reed' is Egypt, a staff that fails"})
SYN['being hurt']['notForms'].pop('bruise, strike, beat, afflict, oppress'); SYN['being hurt']['notForms']['strike, beat, afflict, oppress'] = 'near, but each is its own word'
allv = db.execute("select k.name,v.chapter,v.verse,v.text from verses v join books k on k.id=v.book_id where v.translation_id=1 order by k.id,v.chapter,v.verse").fetchall()
base = {p['q']: {k: list(p[k]) for k in ('first', 'lowerPlain', 'lowerHard')} for p in out['pages']}
for pg in out['pages']:
    a = SYN.get(pg['q'])
    if not a: continue
    pg['notForms'] = a.get('notForms', {}); pg['notes'] = a.get('notes', {})
    if pg['q'] in CROSS:
        for k in ('first', 'lowerPlain', 'lowerHard'): pg[k] += [r for r in base[CROSS[pg['q']]][k] if not any(ov(r, x) for kk in ('first', 'lowerPlain', 'lowerHard') for x in pg[kk])]
    for k in ('first', 'lowerPlain', 'lowerHard'): pg[k] = [r for r in pg[k] if r not in a.get('remove', [])]
    if 'synRegexes' in a:
        pat = re.compile(pg['word'], re.I); nf = a.get('notFormVerses', {})
        pg['synRegexes'] = a['synRegexes']; pg['notFormVerses'] = nf
        pg['synonyms'] = {lab: [f'{b} {c}:{v}' for b, c, v, t in allv if re.search(rx, t, re.I) and not pat.search(t) and f'{b} {c}:{v}' not in nf] for lab, rx in a['synRegexes'].items()}
        srt = lambda rows: sorted(rows, key=key)
        pg['first'] += a.get('first', [])
        if pg['q'] in CROSS:
            pg['lowerPlain'] = a.get('plainTop', []) + srt(pg['lowerPlain'] + a.get('plain', [])); pg['lowerHard'] = a.get('hardTop', []) + srt(pg['lowerHard'] + a.get('hard', []))
        else:
            pg['lowerPlain'] = a.get('plainTop', []) + [r for r in pg['lowerPlain'] if r not in a.get('plainTop', [])] + srt(a.get('plain', [])) + a.get('plainLow', []); pg['lowerHard'] += srt(a.get('hard', []))
    else:
        pg['synonyms'] = a['synonyms']
        pg['first'] = a.get('firstTop', []) + pg['first'] + a.get('first', []); pg['lowerPlain'] += a.get('plain', []); pg['lowerHard'] += a.get('hard', [])
    pg['off'].update(a.get('off', {}))
    pg['last'] = a.get('lastFirst', []) + pg['last'] + a.get('lastEnd', [])
out['synonymsStatus'] = "Counted on every word page. `being hurt` (harm, injure, wound), `grief` and `grieving` (sorrow, mourn), `depression` and `depressed` (despair, a crushed spirit, heaviness) were read and placed on 2026-12-30 and are verified by the theological critic (round 7), as were `suicide` and `suicidal` ('kill himself'). `not good enough` is a sentence with no verse of its own and has no synonym list."
out['note'] = out['note'].replace('PROPOSED order; the rule is his.', 'The rule, the verses kept off, and the order are all approved by him: see approvals.')
# What stands in rows 22 to 25, the last rows an app shows if it asks for the engine's default of 25 (critic, round 7c). Within a group the order is free.
WIDEN = {'worthless': {'1 Samuel 30:22': '1 Samuel 30:22-24', '2 Samuel 6:22': '2 Samuel 6:21-22', 'James 1:26': 'James 1:26-27'}}
HARDFIRST = {'worthless': ['1 Samuel 10:27', '1 Samuel 25:17', 'James 1:26-27', '1 Samuel 30:22-24', '2 Samuel 6:21-22'],
             'divorced': ['Deuteronomy 24:1-4', 'Isaiah 50:1', 'Deuteronomy 22:13-19', 'Jeremiah 3:1', 'Jeremiah 3:8', 'Ezra 10:2-3', 'Ezra 10:18-19', 'Ezekiel 44:22', 'Leviticus 21:7', 'Leviticus 21:14'],
             'divorce': ['Deuteronomy 24:1-4', 'Isaiah 50:1', 'Deuteronomy 22:13-19', 'Jeremiah 3:1', 'Ezra 10:2-3', 'Ezra 10:18-19', 'Ezekiel 44:22', 'Jeremiah 3:8', 'Leviticus 21:7', 'Leviticus 21:14']}
SWAP = {'grief': ('2 Samuel 19:2', 'Matthew 26:36-38'), 'grieving': ('2 Samuel 19:2', 'Matthew 26:36-38')}
for pg in out['pages']:
    q = pg['q']
    for k in ('first', 'lowerPlain', 'lowerHard'): pg[k] = [WIDEN.get(q, {}).get(r, r) for r in pg[k]]
    if q in HARDFIRST:
        hf = HARDFIRST[q]
        assert all(r in pg['lowerHard'] for r in hf), (q, [r for r in hf if r not in pg['lowerHard']])
        pg['lowerHard'] = hf + [r for r in pg['lowerHard'] if r not in hf]
    if q in SWAP:
        a_, b_ = SWAP[q]; i, j = pg['first'].index(a_), pg['first'].index(b_); pg['first'][i], pg['first'][j] = b_, a_
    if q == 'worthless': pg.setdefault('notes', {}).update({'1 Samuel 30:22-24': "David overrules the 'worthless fellows': all share alike", '2 Samuel 6:21-22': "row 25: 'the LORD, who chose me'"})
    if q == 'divorced': pg.setdefault('notes', {}).update({'Numbers 30:9': "the page's last row, as Jesse asked ('lowest priority on Numbers but still include'); the critic calls it neutral: her word stands (round 7c). Leviticus 22:13, his own addition, keeps its high place on this page",
        'Leviticus 21:7': 'last of the hard rows: it sets a divorced woman beside a prostitute', 'Deuteronomy 22:28-29': "near last. Counted because 'put her away' is this text's phrase for divorce (Deuteronomy 22:19, Matthew 1:19); the build thread's reader refused it, the critic upheld it (round 7c); named to Jesse"})
    if q == 'divorce': pg.setdefault('notes', {}).update({'Leviticus 21:7': 'last of the hard rows: it sets a divorced woman beside a prostitute', 'Deuteronomy 22:28-29': "near last, seen on this page; Leviticus 22:13 follows as the final row; named to Jesse"})
# How each page ends (critic, round 7b): the last row is the last thing a hurting person reads.
# The build thread confirmed (2026-12-30, 00:36 ET) that a word page returns EVERY row; 25 is only the engine's default when an app names no number.
# So the list's last row is the end a person reads, on every page, and the first 25 rows are what an app that asks for fewer may show.
END = {'worthless': ('1 Peter 1:18-19', "redeemed 'with precious blood' (round 7b)"), 'divorce': ('Leviticus 22:13', 'the divorced daughter is received home and fed (round 7b)'),
       'giving up': ('Galatians 2:20', "'who loved me and gave himself up for me' (the critic's choice of last row seen, round 7c; Isaiah 40:28-31 keeps its high place)"),
       'depression': ('Psalms 43:5', "'Hope in God! For I shall still praise him' (round 7)"), 'depressed': ('Psalms 43:5', "'Hope in God! For I shall still praise him' (round 7)")}
CLOSE = {'raped': 'Psalms 10:17-18', 'miscarriage': 'Psalms 56:8', 'stillbirth': 'Psalms 56:8'}
for pg in out['pages']:
    if pg['q'] in END:
        r, why = END[pg['q']]; assert any(r in pg[k] for k in ('first', 'lowerPlain', 'lowerHard', 'last')), (pg['q'], r)
        for k in ('first', 'lowerPlain', 'lowerHard', 'last'): pg[k] = [x for x in pg[k] if x != r]
        pg['last'].append(r); pg.setdefault('notes', {})[r] = f"the page's last row: {why}"
    if pg['q'] in CLOSE:
        assert CLOSE[pg['q']] in pg['lead']; pg['close'] = CLOSE[pg['q']]
        pg['closeWhy'] = "No verse that prints the word makes a sound ending, so this chosen passage is the page's last row (critic, round 7b). The build cannot show a passage twice (apps key results by reference), so it shows it once, as the last row, and takes it out of its place among the chosen passages (build thread, 2026-12-30). Told to Jesse."
# ---- Round 8 placements (critic's rulings, 2026-12-30) ----
import copy
for p in out['pages']:  # pages built from one shared reading (grief and grieving, depression and depressed) get their own copies before round 8 edits them
    for k in ('synonyms', 'notForms', 'notes', 'off'):
        if k in p: p[k] = copy.deepcopy(p[k])
PG = {p['q']: p for p in out['pages']}
GROUPS = ('first', 'lowerPlain', 'lowerHard', 'last')
def rm(q, *refs):
    for r in refs:
        assert any(r in PG[q][k] for k in GROUPS), (q, r, 'not on the page')
        for k in GROUPS: PG[q][k] = [x for x in PG[q][k] if x != r]
def put(q, group, refs, after=None, before=None, start=False):
    L = PG[q][group]
    for r in refs: assert not any(r in PG[q][k] for k in GROUPS), (q, r, 'already on the page')
    i = 0 if start else L.index(after) + 1 if after else L.index(before) if before else len(L)
    L[i:i] = list(refs)
def swap(q, old, new):
    for k in GROUPS:
        if old in PG[q][k]: PG[q][k][PG[q][k].index(old)] = new; return
    raise AssertionError((q, old))
def note(q, **kv): PG[q].setdefault('notes', {}).update({k.replace('_', ' '): v for k, v in kv.items()})
def notes(q, d): PG[q].setdefault('notes', {}).update(d)
def syn(q, label, verses): PG[q]['synonyms'].setdefault(label, []).extend(verses)
def unsyn(q, verse):
    for vs in PG[q]['synonyms'].values():
        if verse in vs: vs.remove(verse)
def close(q, ref, why):
    assert ref in PG[q]['lead']; PG[q]['close'] = ref; PG[q]['closeWhy'] = why
CLOSEWHY = "This chosen passage is the page's last row (critic, round 8). The build cannot show a passage twice, so it shows it once, as the last row, and takes it from its place among the chosen passages. "
# hopeless: ends on Psalm 43:5; 'hope perishes / is destroyed / plucked up / cut off' is counted (the good verses come with it); 1 Samuel 27:1 is another sense.
q = 'hopeless'
rm(q, '1 Samuel 27:1', 'Ezekiel 19:5', 'Psalms 43:5'); unsyn(q, '1 Samuel 27:1')
syn(q, 'hope perishes, is destroyed, is plucked up, is cut off (and: will not perish, will not be cut off)', ['Job 8:13', 'Job 14:19', 'Job 19:10', 'Job 27:8', 'Psalms 9:18', 'Proverbs 10:28', 'Proverbs 11:7', 'Proverbs 23:18', 'Proverbs 24:14'])
put(q, 'first', ['Psalms 9:18', 'Proverbs 23:17-18', 'Proverbs 24:13-14'])
put(q, 'lowerPlain', ['Proverbs 10:28', 'Ezekiel 19:5'])
put(q, 'lowerHard', ['Proverbs 11:7', 'Job 8:13', 'Job 27:8', 'Job 14:19', 'Job 19:10'], before='Job 7:6')
put(q, 'last', ['Psalms 43:5'])
PG[q]['notForms'] = {"Saul will despair of me, to seek me any more (1 Samuel 27:1)": 'Saul giving up a search, another sense (round 8)',
    'where then is my hope (Job 17:15)': 'a question, not one of the counted wordings; found by its own words',
    'the hope of their gain was gone (Acts 16:19)': 'a profit lost, another sense',
    'their hope will be the giving up of the spirit (Job 11:20)': 'prints no counted wording; Jesse keeps this verse off `giving up`, and here it would say the same thing'}
notes(q, {'Psalms 43:5': "the page's last row (critic, round 8): 'Hope in God! For I shall still praise him'; the two Job rows stand directly above it",
    'Ezekiel 19:5': "last of the plain rows: a lioness whose 'hope was lost'; it harms no one (round 8)", 'Psalms 9:18': "'nor the hope of the poor perish forever'",
    'Proverbs 23:17-18': "'your hope will not be cut off'", 'Proverbs 24:13-14': "'Your hope will not be cut off'", 'Job 14:19': "hard: 'you destroy the hope of man', said to God", 'Job 19:10': "hard: 'He has plucked my hope up like a tree'"})
# divorced, divorce: Deuteronomy 22:28-29 leaves the end; Isaiah 54:4-6; `divorced` closes on a chosen passage after Numbers 30:9.
for q in ('divorced', 'divorce'):
    rm(q, 'Deuteronomy 22:28-29'); put(q, 'lowerHard', ['Deuteronomy 22:28-29'], after='Deuteronomy 22:13-19'); swap(q, 'Isaiah 54:5-6', 'Isaiah 54:4-6')
    notes(q, {'Deuteronomy 22:28-29': "hard, straight after Deuteronomy 22:13-19, away from the page's end (round 8): the two laws share 'He may not put her away'; it limits the man and does not praise what he did; it stays barred on abuse and rape searches",
        'Isaiah 54:4-6': "from verse 4 ('you will not be ashamed ... the reproach of your widowhood no more') and not on to verses 7 and 8, which are true of Zion but, read alone by someone left or abused, put God in the place of the husband who hurt them (round 8)"})
close('divorced', 'Lamentations 3:21-23', CLOSEWHY + "Numbers 30:9 stays the lowest of the word matches, as Jesse asked ('lowest priority on Numbers but still include'); the close is a chosen passage, not a match. It is the ninth and last of his chosen passages, so the top of his order changes least. Told to Jesse plainly; he can reverse it.")
note('divorced', **{'Numbers 30:9': "the lowest word match, as Jesse asked ('lowest priority on Numbers but still include'). The chosen passage Lamentations 3:21-23 closes the page after it (round 8)"})
# grief, grieving: Isaiah 54:4-6; 1 Samuel 30:4-6 rises to the first group.
for q in ('grief', 'grieving'):
    swap(q, 'Isaiah 54:5-6', 'Isaiah 54:4-6'); rm(q, '1 Samuel 30:6'); put(q, 'first', ['1 Samuel 30:4-6'])
    notes(q, {'1 Samuel 30:4-6': "first group (round 8): shown from verse 4, so that the weeping comes first; 'David strengthened himself in the LORD his God'", 'Isaiah 54:4-6': 'from verse 4, and not on to verses 7 and 8 (round 8)',
        'Philippians 2:25-28': 'stays hard (round 8): his friend was spared and theirs was not', 'Luke 8:52-55': "stays hard (round 8): 'Don't weep. She isn't dead, but sleeping', to a parent whose child was not raised; shown to verse 55 so that it does not deny a death"})
# alcoholism: the cup of judgment is another sense; 'drunkard' and the habit in other words are counted; closes on Titus 2:11-12.
q = 'alcoholism'
rm(q, 'Jeremiah 13:13', 'Ezekiel 23:33'); unsyn(q, 'Jeremiah 13:13'); unsyn(q, 'Ezekiel 23:33')
syn(q, 'drunkard, drunkards', ['Deuteronomy 21:20', 'Psalms 69:12', 'Proverbs 23:21', 'Proverbs 26:9', 'Isaiah 28:1', 'Isaiah 28:3', 'Ezekiel 23:42', 'Joel 1:5', 'Matthew 11:19', 'Matthew 24:49', 'Luke 7:34', '1 Corinthians 5:11', '1 Corinthians 6:10'])
syn(q, "the habit in other words (stay long at the wine; follow strong drink; mighty to drink wine; reel with wine; fill ourselves with strong drink; 'those who are drunk are drunk in the night'; 'to eat and drink and to be drunken')",
    ['Proverbs 23:30', 'Isaiah 5:11', 'Isaiah 5:22', 'Isaiah 28:7', 'Isaiah 56:12', 'Luke 12:45', '1 Thessalonians 5:7'])
put(q, 'first', ['Matthew 11:18-19', 'Luke 7:33-35'])
PG[q]['lowerPlain'] = []
put(q, 'lowerPlain', ['Luke 21:34-36', '1 Thessalonians 5:6-8', '1 Peter 4:3', 'Proverbs 23:29-32', 'Proverbs 23:19-21', 'Ecclesiastes 10:17', 'Psalms 69:12-13', 'Proverbs 26:9', 'Joel 1:5', '1 Timothy 3:8', 'Titus 1:7', 'Titus 2:3'])
put(q, 'lowerHard', ['Isaiah 5:11-12', 'Isaiah 5:22-23', 'Isaiah 56:11-12', 'Isaiah 28:1-7', 'Matthew 24:48-51', 'Luke 12:45-46', 'Ezekiel 23:42', '1 Corinthians 5:9-11', 'Deuteronomy 21:18-21'], start=True)
put(q, 'lowerHard', ['1 Corinthians 6:9-11'])
close(q, 'Titus 2:11-12', CLOSEWHY + "'the grace of God has appeared ... instructing us' to live self-controlled. Ephesians 5:18-20 keeps its place at the head of the word rows. 1 Corinthians 6:9-11 is not the last row: its end is right, but it opens on a held subject.")
PG[q]['notForms'] = {'drunk or drunken of one occasion, or as a picture (Genesis 9:21, 1 Kings 16:9, Job 12:25, Isaiah 29:9, 51:21, 63:6, Jeremiah 25:27, 51:7, Acts 2:15, Revelation 17:2, 17:6 and the like)': 'one occasion or a figure of judgment, not the condition',
    "the cup of judgment (Jeremiah 13:13, Ezekiel 23:33: 'filled with drunkenness')": "God's cup of judgment, a figure, not drinking (round 8); Ezekiel 23:33 stays on `grief` for 'sorrow'",
    'strong drink, alone': "not counted (round 8): it would bring in Proverbs 31:6-7 ('Give strong drink to him who is ready to perish'), which is dangerous for this reader",
    'Proverbs 23:33-35': 'the passage is shown to verse 32 and stops before the verse Jesse keeps off `being hurt` (23:35)'}
notes(q, {'Matthew 11:18-19': "first group (round 8): a slander, 'a gluttonous man and a drunkard', and it shows Jesus as the friend of sinners", 'Luke 7:33-35': 'as Matthew 11:18-19',
    'Proverbs 23:29-32': 'plain: a true warning, not comfort; stops before 23:35', 'Proverbs 23:19-21': 'plain: a true warning', '1 Thessalonians 5:6-8': "plain: 'those who are drunk are drunk in the night ... let's be sober': a way of living, not one occasion",
    'Psalms 69:12-13': "plain: 'I am the song of the drunkards', shown with his prayer", 'Isaiah 5:11-12': "hard: a 'Woe'", 'Isaiah 5:22-23': "hard: a 'Woe'",
    'Isaiah 56:11-12': "hard: the habit in words, 'tomorrow will be as today'; shown from verse 11 so that it is plain the speakers are the shepherds who 'can't understand', not an invitation",
    'Isaiah 28:1-7': 'hard, one row: holds 28:1, 28:3 and 28:7 with the hope of 28:5-6', 'Matthew 24:48-51': "hard: 'cut him in pieces'", 'Luke 12:45-46': 'hard: as Matthew 24:48-51',
    'Ezekiel 23:42': 'hard, that verse alone: the people named are drunkards', '1 Corinthians 5:9-11': "hard: shows it is about someone 'called a brother'; stops before 'Put away the wicked man'",
    'Deuteronomy 21:18-21': 'hard and low, whole, never verse 20 alone: a court law on a rebel son that ends in a stoning. It wishes no one dead, so it is not of the kind Jesse keeps off. Named to Jesse',
    '1 Corinthians 6:9-11': "hard, whole, the last word row: shown for 'drunkards', with its answer in verse 11 ('Some of you were such, but you were washed'). Verse 9 names a held subject; the row takes no side on it, as Romans 1:24-28 does not on `giving up`. Named to Jesse: if he says the subject must stay off, the row comes off",
    'Galatians 5:19-23': "hard: 'those who practice such things will not inherit God's Kingdom'; shown to verse 23, 'self-control'"})
close('addiction', 'Titus 2:11-12', CLOSEWHY + 'It follows Titus 2:3 directly: the grace that teaches us to say no.')
# depression, depressed: 1 Samuel 27:1 is another sense; 'bowed down' of a soul or person is counted; Psalm 69:14-17; the chosen Lamentations passage is widened to hold 3:19-20.
for q in ('depression', 'depressed'):
    rm(q, '1 Samuel 27:1'); unsyn(q, '1 Samuel 27:1')
    syn(q, 'bowed down, of a soul or a person in trouble', ['Psalms 35:14', 'Psalms 38:6', 'Psalms 44:25', 'Psalms 57:6', 'Psalms 107:39', 'Psalms 145:14', 'Psalms 146:8', 'Lamentations 3:20'])
    syn(q, 'overwhelmed, of a person, the spirit or the heart', ['Psalms 69:15'])
    put(q, 'first', ['Psalms 69:14-17'], after='Psalms 102:1-2'); put(q, 'first', ['Psalms 145:14', 'Psalms 146:8'])
    put(q, 'lowerPlain', ['Psalms 38:6-9', 'Psalms 44:23-26', 'Psalms 57:6-7', 'Psalms 107:39-41', 'Psalms 35:14'], start=True)
    i = PG[q]['lead'].index('Lamentations 3:21-23'); PG[q]['lead'] = PG[q]['lead'][:i] + ['Lamentations 3:19-23'] + PG[q]['lead'][i + 1:]
    PG[q]['leadWidened'] = {'Lamentations 3:21-23': 'Lamentations 3:19-23', 'why': "on this word page only (critic, round 8): 3:20 prints 'bowed down within me' and must not stand cut off from its answer, 'This I recall to my mind; therefore I have hope'. The sentence searches of page A keep 3:21-23. Told to Jesse"}
    nf = PG[q]['notForms']; nf.pop('downcast, cast down, low, bowed down (Lamentations 3:20)'); nf.pop('overwhelmed by horror, sins, waters or enemies (Psalm 55:5, 65:3, 124:4 and the like)')
    nf.update({'downcast, cast down, low': 'near, not counted: this text does not use them as names for the condition', 'bowed down, of enemies fallen (Psalm 20:8), of pride brought low (Isaiah 2:11, 2:17) or in homage': 'another sense',
        "Saul will despair of me, to seek me any more (1 Samuel 27:1)": 'Saul giving up a search, another sense (round 8)',
        'overwhelmed by sins, waters as enemies, or a covering (Psalm 65:3, 124:4, 139:11, Ezekiel 3:15 and the like)': 'not the spirit or heart sinking',
        "horror has overwhelmed me (Psalm 55:5)": "not counted, and not barred: it names fear and horror, not a sunken spirit; and its answer (55:22, 'he will sustain you') stands too far off to be shown with it (round 8)"})
    notes(q, {'Psalms 69:14-17': "first group (round 8): a prayer that says 'I am in distress'; the waters are his picture of it", 'Psalms 145:14': "'raises up all those who are bowed down'", 'Psalms 146:8': "'The LORD raises up those who are bowed down'",
        'Psalms 38:6-9': "ends 'Lord, all my desire is before you'", 'Psalms 44:23-26': "'our soul is bowed down to the dust ... Rise up to help us'", 'Psalms 57:6-7': "'My soul is bowed down ... My heart is steadfast, God'", 'Psalms 107:39-41': "ends 'he lifts the needy out of their affliction'"})
# giving up: Isaiah 57:15-16 and Psalm 119:81-82 are counted and shown; Isaiah 57:10-11 low; Jesus 'gave up his spirit' follows the three quiet deaths.
q = 'giving up'
syn(q, 'faint, of the heart or courage', ['Isaiah 57:10', 'Isaiah 57:16', 'Psalms 119:81'])
put(q, 'first', ['Isaiah 57:15-16'], after='Jonah 2:7'); put(q, 'first', ['Psalms 119:81-82'])
rm(q, 'Mark 15:37', 'John 19:30'); put(q, 'lowerHard', ['Mark 15:37', 'John 19:30'], after='Genesis 35:29'); put(q, 'lowerHard', ['Isaiah 57:10-11'], after='Judges 2:19')
nf = PG[q]['notForms']; nf.pop('the soul faints for God (Psalm 84:2, 119:81)'); nf.pop('the heart faint with sorrow or dread (Jeremiah 8:18, Lamentations 5:17, Job 23:16, Isaiah 1:5, Ezekiel 21:7)')
nf.update({'the soul faints for God (Psalm 84:2)': 'longing', 'the heart faint with sorrow or dread (Jeremiah 8:18, Lamentations 5:17, Job 23:16, Ezekiel 21:7)': 'grief or fear, not giving up',
    'the whole heart faint (Isaiah 1:5)': 'a nation pictured as a beaten, sick body: the body failing, as a picture'})
notes(q, {'Isaiah 57:15-16': "first group, beside Jonah 2:7 (round 8): 'to revive the spirit of the humble ... for the spirit would faint before me'; stops before verse 17", 'Psalms 119:81-82': "end of the first group (round 8): worn out with waiting, 'When will you comfort me?', and 'I hope in your word'",
    'Isaiah 57:10-11': "hard, beside Judges 2:19 (round 8): a rebuke for not giving up idolatry; alone, 'you weren't faint' sounds like praise", 'Mark 15:37': "hard, straight after the three quiet deaths of Genesis, which show what the phrase means (round 8)", 'John 19:30': 'as Mark 15:37'})
# being hurt: rescues rise to the head of the hard rows; 'bruise' rows.
q = 'being hurt'
rm(q, 'Daniel 3:25', 'Daniel 6:22', 'Daniel 6:23', '1 Peter 3:13-14', '2 Corinthians 12:9-10', 'Luke 10:19', 'Proverbs 1:33')
put(q, 'lowerHard', ['Daniel 3:25', 'Daniel 6:22-23', '1 Peter 3:13-14', '2 Corinthians 12:9-10', 'Luke 10:19-20', 'Proverbs 1:33'], start=True)
put(q, 'first', ['Isaiah 42:1-4', 'Matthew 12:15-21'], after='1 Peter 2:24')
put(q, 'lowerPlain', ['Psalms 38:8-9', 'Psalms 105:17-20', 'Luke 9:38-42'], after='Luke 6:9'); put(q, 'lowerPlain', ['Genesis 3:14-15'], before='Judges 9:40')
put(q, 'lowerHard', ['Proverbs 23:29-30'], after='Proverbs 13:20'); put(q, 'lowerHard', ['Song of Solomon 5:7'], after='Ecclesiastes 8:5'); put(q, 'lowerHard', ['Isaiah 53:10-11'], after='Isaiah 1:6')
notes(q, {'Daniel 3:25': 'head of the hard rows (round 8), with Daniel 6:22-23, 1 Peter 3:13-14, 2 Corinthians 12:9-10, Luke 10:19-20 and Proverbs 1:33: each tells of a rescue or a promise this reader may not have had, so they are not in the first group',
    'Luke 10:19-20': "hard: 'Nothing will in any way hurt you' was said to the seventy; verse 20 gives the better joy", 'Isaiah 42:1-4': "first group: 'He won't break a bruised reed'", 'Matthew 12:15-21': "first group: from verse 15 it is plainly Jesus, and 'he healed them all'",
    'Psalms 38:8-9': "'I am faint and severely bruised ... Lord, all my desire is before you'", 'Psalms 105:17-20': 'Joseph, his feet bruised with shackles, and set free', 'Luke 9:38-42': 'the boy whom the spirit bruises, healed',
    'Genesis 3:14-15': 'plain and low: from verse 14 it is plain that God speaks to the serpent; never on to verse 16', 'Song of Solomon 5:7': 'hard: a woman beaten by the watchmen',
    'Isaiah 53:10-11': "hard: alone, 'it pleased the LORD to bruise him' can wound an abused reader", 'Proverbs 23:29-30': 'hard: it ties the bruises to drink, and it stands next to the verse Jesse keeps off'})
# worthless: 'profitable for nothing' is counted.
q = 'worthless'
syn(q, 'good for nothing / of no value / worth nothing / of little value / of little worth', ['Jeremiah 13:7', 'Jeremiah 13:10', 'Isaiah 44:10'])
put(q, 'lowerPlain', ['Isaiah 44:10']); put(q, 'lowerHard', ['Jeremiah 13:7-11'])
notes(q, {'Isaiah 44:10': "plain: an image 'profitable for nothing' (round 8)", 'Jeremiah 13:7-11': "hard, one row: the ruined belt, 'profitable for nothing', is the people; shown to verse 11, 'that they may be to me for a people' (round 8)"})
# miscarriage: the child 'born at the wrong time' first of the plain rows; Exodus 23:23-26 stays, in its passage.
q = 'miscarriage'
rm(q, '1 Corinthians 15:8-10'); put(q, 'lowerPlain', ['1 Corinthians 15:8-10'], start=True)
note(q, **{'Exodus 23:23-26': "hard, in its passage (critic, round 8): a covenant promise to Israel entering the land, which a grieving mother could read as blame if it stood alone. It wishes no one's death, so it is not of the kind Jesse keeps off. Named to Jesse"})
# Round 8b (critic, on the built pages): what stands at row 25, where an app that names no number stops.
rm('hopeless', 'Ecclesiastes 2:20'); put('hopeless', 'lowerHard', ['Ecclesiastes 2:20'], after='Job 14:19')
note('hopeless', **{'Ecclesiastes 2:20': "row 25 (critic, round 8b): he despairs over his labour, not over God or himself, so it is the least bad place for a short list to stop"})
rm('alcoholism', 'Galatians 5:19-23'); put('alcoholism', 'lowerHard', ['Galatians 5:19-23'], start=True)
note('alcoholism', **{'Galatians 5:19-23': "head of the hard rows, row 25 (critic, round 8b): 'those who practice such things will not inherit God's Kingdom'; shown to verse 23, so that a short list stops on the fruit of the Spirit, 'self-control'"})
# Round 9 (2026-12-30): four minors from the build thread's seventh reading, each put to the theological critic (second-reader-ledger.md, round 9).
q = 'hopeless'
syn(q, 'hope taken away', ['Acts 27:20'])
put(q, 'first', ['Acts 27:20-25'], after='1 Thessalonians 4:13-14')
rm(q, 'Ecclesiastes 2:20'); put(q, 'lowerHard', ['Ecclesiastes 2:20'], after='Job 27:8')
PG[q]['notForms'].update({"My strength has perished, along with my expectation from the LORD (Lamentations 3:18)": "says 'expectation', not 'hope'; its answer (3:21-23) is already in the lead (round 9)",
    "the hope of him is in vain (Job 41:9)": "about capturing Leviathan, another sense (round 9)"})
notes(q, {'Acts 27:20-25': "first group (round 9): 'all hope that we would be saved was now taken away', answered in the same passage. God's promise here was to Paul and those on that ship; the row shows God answering lost hope, not a promise that every danger will pass",
    'Job 8:13': "hard, low: Bildad speaking, pressing Job to see himself in it. God says in 42:7 that Eliphaz and his two friends have not spoken rightly of him (round 9)",
    'Job 27:8': "hard: Job himself speaking, about the godless and not about himself or the reader (round 9)",
    'Job 14:19, Job 19:10, Job 7:6': "hard: Job's own lament to or about God in his suffering: how it felt to him, not God's verdict on the reader. Job 42:7 is not a correction of these: it rebukes the friends and says Job spoke rightly (round 9)",
    'Ecclesiastes 2:20': "row 25 (critic, rounds 8b and 9): he despairs over his labour, not over God or himself, so it is the least bad place for a short list to stop; it stands fourth of the hard rows since Acts 27:20-25 joined the first group"})
q = 'alcoholism'
syn(q, 'addicted to, given to, enslaved to (much) wine', ['1 Timothy 3:3'])
syn(q, "the habit in other words (stay long at the wine; follow strong drink; mighty to drink wine; reel with wine; fill ourselves with strong drink; 'those who are drunk are drunk in the night'; 'to eat and drink and to be drunken')", ['Proverbs 20:1'])
for r_ in list(PG[q]['lowerPlain']): rm(q, r_)
put(q, 'lowerPlain', ['Luke 21:34-36', '1 Peter 4:3', 'Proverbs 20:1', 'Proverbs 23:29-32', 'Proverbs 23:19-21', 'Ecclesiastes 10:17', 'Psalms 69:12-13', 'Proverbs 26:9', '1 Timothy 3:2-3', '1 Timothy 3:8', 'Titus 1:7', 'Titus 2:3', '1 Thessalonians 5:6-8', 'Joel 1:5'])
PG[q]['notForms']["He who loves wine and oil won't be rich (Proverbs 21:17)"] = "not counted (round 9): 'wine and oil' beside 'loves pleasure' is costly living, and its end is poverty, not drunkenness"
notes(q, {'1 Timothy 3:2-3': "plain, before 1 Timothy 3:8 (round 9): 'not a drinker', shown with verse 2, which supplies the subject. A standard for overseers; who may hold the office is not argued here",
    'Proverbs 20:1': "plain (round 9): 'Whoever is led astray by them is not wise'; being led astray by drink is counted as the habit in other words, and it is a verse people will look for",
    '1 Thessalonians 5:6-8': "row 25 (critic, round 9): it ends on 'the hope of salvation'. Titus 2:3 (to older women) and Titus 1:7 (about overseers) are not good places for a short list to stop",
    'Joel 1:5': "last of the plain rows (round 9): 'weep! Wail' belongs beside the hard rows",
    'Galatians 5:19-23': "head of the hard rows, now row 27 (round 9 replaces the round 8b ruling that put it at row 25): 'those who practice such things will not inherit God's Kingdom'; shown to verse 23, 'self-control'"})
PG['addiction']['notForms'].pop('drunkard, drunkenness, drinker')
PG['addiction']['notForms']["drunkard, drunkenness, drinker ('not a drinker', 1 Timothy 3:3)"] = "one kind of the thing, found by its own word; this page counts 'addicted', 'enslaved' and 'given to', which is why Titus 1:7 is here and 1 Timothy 3:3 is not (round 9)"
# Round 10 (2026-12-30): six points from the build thread's fresh reader (item5-critic-round1.md H2, H3, H4, H7, H8, S1-S3), each ruled by the theological critic (second-reader-ledger.md, round 10).
def relabel(q, olds, new, rx=None):
    vs = []
    for o in olds: vs += PG[q]['synonyms'].pop(o)
    PG[q]['synonyms'][new] = sorted(set(vs), key=key)
    if PG[q].get('synRegexes'):
        for o in olds: PG[q]['synRegexes'].pop(o, None)
        PG[q]['synRegexes'][new] = rx
q = 'being hurt'
rm(q, 'Mark 16:18')
PG[q]['off']['Mark 16:18'] = "kept off by the critic (round 10), told to Jesse openly as a NEW ground, not one of his five kinds: alone it says a deadly drink does no hurt ('if they drink any deadly thing, it will in no way hurt them'), on a page a suicidal person may reach. Already barred for the illness-and-dying family. If he wants it back: Mark 16:15-20 as one row, lowest of the hard rows, noted 'signs told of those who believe; not a promise that poison is safe, and not a test to try'"
swap(q, 'Proverbs 27:6', 'Proverbs 27:5-6'); PG[q]['notes'].pop('Proverbs 27:6', None)
notes(q, {'Proverbs 27:5-6': "hard: 'The wounds of a friend are faithful' is about honest rebuke, not about blows or cruelty; alone it excuses the one who wounds, so verse 5 ('Better is open rebuke than hidden love') is shown with it (round 10)",
    'Job 5:18': "hard: Eliphaz speaking of God, telling Job that his suffering is God's correction. In 42:7 God says that Eliphaz and his friends did not speak rightly of him. Verse 17 is left out openly for the reader's sake (round 10)",
    'Jeremiah 30:14': "hard and low. Spoken to the nation of Israel in exile about its sins, not to a person hurt by another. Its answer, 30:17, is in the first group. 30:12 and 30:15 are off because they say 'incurable'; this verse does not (critic, round 10; the build thread's reader advised taking it off, and Jesse may rule). Treated as Micah 6:13"})
relabel(q, ['harm', 'unharmed'], 'harm, harmed, unharmed', r'\b(un)?harm(s|ed|ing)?\b')
q = 'hopeless'
relabel(q, ['hope perishes, is destroyed, is plucked up, is cut off (and: will not perish, will not be cut off)', 'hope taken away'], 'hope, with perish, cut off, destroyed, plucked up or taken away')
q = 'alcoholism'
unsyn(q, '1 Timothy 3:3'); syn(q, 'drinker', ['1 Timothy 3:3'])
PG[q]['notForms']["a drinker of water (1 Timothy 5:23)"] = "not counted (round 10): a drinker of water, another sense; and 'use a little wine' is advice to Timothy about his stomach, which must not meet this reader as leave to drink"
q = 'raped'
nf = PG[q]['notForms']
nf['abused her (Judges 19:25)'] += "; the same act as Judges 20:5, which the page shows as 20:4-5, told here in more brutal detail and in other words than those counted (round 10)"
k_ = 'humbled her (Genesis 34:2, Deuteronomy 21:14, 22:24, 22:29, Ezekiel 22:10)'
nf[k_] += ". Deuteronomy 22:28-29, 'grabs her and lies with her': read by some as rape and by others not; the text does not use here the 'forces her' of verse 25, and verse 29 has the man marry her, which must not meet this reader unexplained (round 10)"
q = 'giving up'
rm(q, 'Romans 1:24-28'); put(q, 'lowerHard', ['Romans 1:28'], after='Acts 7:42')
PG[q]['notes'].pop('Romans 1:24-28', None)
PG[q]['off'].update({'Romans 1:24': "left off because the passage (1:24-27) is on a held subject, sexual ethics, until Jesse rules on it; no side taken (critic, round 10). The row Romans 1:24-28 was shown until round 10 without his being told. 1:28 stays",
    'Romans 1:26': "left off because the passage (1:24-27) is on a held subject, sexual ethics, until Jesse rules on it; no side taken (critic, round 10)"})
swap(q, 'Ephesians 5:25', 'Ephesians 5:25-27')
put(q, 'lowerPlain', ['Genesis 45:26-27'], after='Ephesians 5:25-27')
put(q, 'lowerPlain', ['Psalms 84:1-2', 'Psalms 107:4-6'], after='Deuteronomy 20:8')
put(q, 'lowerPlain', ['Jeremiah 8:18'], after='Isaiah 7:4')
put(q, 'lowerPlain', ['Lamentations 5:15-21'], after='Jeremiah 51:46')
put(q, 'lowerHard', ['Leviticus 26:36'], after='Revelation 20:13')
put(q, 'lowerHard', ['Job 23:16', 'Isaiah 1:4-6', 'Jeremiah 4:31', 'Lamentations 1:22', 'Ezekiel 21:6-7'], after='Job 4:5')
relabel(q, ['faint, of the heart or courage'], 'faint, of the heart, soul, spirit or courage')
syn(q, 'faint, of the heart, soul, spirit or courage', ['Genesis 45:26', 'Leviticus 26:36', 'Job 23:16', 'Psalms 84:2', 'Psalms 107:5', 'Isaiah 1:5', 'Jeremiah 4:31', 'Jeremiah 8:18', 'Lamentations 1:22', 'Lamentations 5:17', 'Ezekiel 21:7'])
PG[q]['synonyms']['faint, of the heart, soul, spirit or courage'].sort(key=key)
nf = PG[q]['notForms']
for k_ in list(nf):
    if 'faint' in k_: nf.pop(k_)
nf.update({"faint: the test (round 10)": "counted where the text names the heart, soul or spirit as faint, or where faint means losing courage; not counted where the body fails from hunger, thirst, battle, wounds, illness, heat, love-sickness or a vision, or where it is a picture of bodies or trees",
    "faint with hunger, thirst or heat (Genesis 47:13, 1 Samuel 14:28, 14:31, 2 Samuel 16:2, Isaiah 29:8, 44:12, Lamentations 2:19, Amos 8:13, Matthew 15:32, Mark 8:3)": "the body failing, another sense",
    "faint from battle, the march or a blow (Deuteronomy 25:18, Judges 4:21, 8:4, 8:5, 1 Samuel 30:10, 30:21, 2 Samuel 21:15)": "the body failing, another sense",
    "faint from illness or wounds (Psalms 6:2, 38:8)": "the body failing: in Psalm 6 the bones, and verse 3 then says 'my soul is also in great anguish', so the text itself separates them; Psalm 38:8 is on `being hurt`",
    "faint with love (Song of Solomon 2:5, 5:8)": "love-sickness, another sense",
    "fainted at a vision (Daniel 8:27)": "the body failing, another sense",
    "faint as a picture (Isaiah 10:18, 51:20, Lamentations 1:13, Ezekiel 31:15)": "a standard bearer, bodies in the streets, fire in the bones and a net for the feet, trees: pictures, not the heart giving up",
    "faint in the sun, with a wish for death (Jonah 4:8)": "KEPT OFF, not only another sense (critic, round 10; named to Jesse): the body faint in the sun, and 'It is better for me to die than to live', the same kind as Job 3:11, which he keeps off this page. It is listed here and not under `off` only because the check allows `off` to hold the word or a counted wording, and this is neither",
    "men fainting for fear (Luke 21:26)": "people collapsing in terror, the body; it also stands in an end-times saying, a held subject"})
notes(q, {'Romans 1:28': "hard and low, never in the first 25. Said of people who refused to have God in their knowledge, not of a person in despair. The row after it is Galatians 2:20, 'gave himself up for me'. Shown alone since round 10: verses 24-27 wait for Jesse's ruling on a held subject, and the row never runs on to verses 29-32",
    'Ephesians 5:25-27': "plain: widened from 5:25 so that the row ends on a full stop (round 10); never start at verse 22 or 24 here",
    'Genesis 45:26-27': "plain (round 10): 'his heart fainted' at news he could not believe; shown to 'the spirit of Jacob ... revived'",
    'Psalms 84:1-2': "plain (round 10): the soul faints with longing for God; treated as Psalms 119:81",
    'Psalms 107:4-6': "plain (round 10): 'their soul fainted in them. Then they cried to the LORD ... and he delivered them'",
    'Jeremiah 8:18': "plain (round 10): the prophet's own grief for his people",
    'Lamentations 5:15-21': "plain (round 10): the people's lament. Ends on the prayer 'Turn us to yourself'. Verse 22 ('you have utterly rejected us') is left out openly: alone at a row's end it reads as God's verdict",
    'Leviticus 26:36': "hard (round 10): a covenant warning to Israel",
    'Job 23:16': "hard (round 10): Job's own lament, not God's verdict on the reader. Never on to verse 17",
    'Isaiah 1:4-6': "hard (round 10): shown from verse 4 so that it is plainly a 'sinful nation', not the reader",
    'Jeremiah 4:31': "hard (round 10): Zion pictured as a woman before murderers",
    'Lamentations 1:22': "hard (round 10): asks God to repay enemies, 'as you have done to me for all my transgressions'",
    'Ezekiel 21:6-7': "hard (round 10): news of judgment; verse 6 shows who is spoken to"})
out['round8'] = "2026-12-30: the build thread's reader read all 27 pages to the last row and asked for changes; each point was put to the theological critic, who ruled (second-reader-ledger.md, round 8). Endings changed: hopeless (Psalms 43:5), divorced (closes on Lamentations 3:21-23 after Numbers 30:9), addiction and alcoholism (close on Titus 2:11-12). Told to Jesse: those closes; Lamentations 3:19-23 widened on depression and depressed; 1 Corinthians 6:9-11, Deuteronomy 21:18-21 and Exodus 23:23-26 are shown."
if LATER:
    # Round 11 (2026-12-30): four offers from the release's final review, ruled by the theological critic (second-reader-ledger.md, round 11).
    luke15 = "Chosen passage, ninth and last (critic, round 11): the son says 'I am no longer worthy', and the father answers with the robe, the ring and the feast. Never higher: 'I have sinned' is the son's own case, and a reader may feel worthless because of what others did. Not counted as a word match"
    g1 = [p_['q'] for p_ in out['pages'] if p_['leadFrom'] == 'G1']; assert g1 == ['worthless', 'not good enough'], g1
    for q in g1: PG[q]['lead'] = PG[q]['lead'] + ['Luke 15:20-24']; PG[q].setdefault('notes', {})['Luke 15:20-24'] = luke15
    q = 'worthless'
    rm(q, '1 Samuel 30:22-24', '2 Samuel 6:21-22'); put(q, 'lowerHard', ['1 Samuel 30:22-24', '2 Samuel 6:21-22'], after='1 Samuel 10:27')
    q = 'being hurt'
    swap(q, 'Luke 10:19-20', 'Luke 10:17-20'); PG[q]['notes'].pop('Luke 10:19-20', None)
    notes(q, {'Luke 10:17-20': "hard: said to the seventy on their return, about the power of the enemy; not a promise that no one will ever hurt the reader, and not a test to try. Verse 20 gives the better joy. Kept, unlike Mark 16:18, which names drinking a deadly thing (critic, round 11)",
        'Acts 28:5': "plain, alone: an account of what happened to Paul, not a promise. Never widened to verse 4 ('this man is a murderer') (round 11)"})
    note('divorce', **{'Numbers 30:9': "next to last, the lowest but one, as Jesse asked ('lowest priority on Numbers but still include'); neutral: her word stands. Leviticus 22:13 follows it only to close the page on care (round 11)"})
    note('divorced', **{'Leviticus 22:13': "first group: the divorced daughter is received home and fed. The page closes on Lamentations 3:21-23 (round 11)"})
    PG['hopeless']['notForms']['their hope will be the giving up of the spirit (Job 11:20)'] = "KEPT OFF: 'Their hope will be the giving up of the spirit'. Zophar, speaking of the wicked; it names death as a hope. Jesse keeps this verse off `giving up`; the same reason holds here (critic, round 11). Listed here and not under `off` because the check lets `off` hold only the word or a counted wording"
    out['round11'] = "2026-12-30: the LATER SET. Ruled after the release froze commit 8c3e214; not part of that release. Luke 15:20-24 joins page G1 as its ninth passage and so leads `worthless` and `not good enough`."
json.dump(out, open('../later-set/word-pages.json' if LATER else 'word-pages.json', 'w'), indent=1, ensure_ascii=False)
for p in out['pages']: print(p['q'], '| first', len(p['first']), '| plain', len(p['lowerPlain']), '| hard', len(p['lowerHard']), '| last', len(p['last']), '| off', len(p['off']))
