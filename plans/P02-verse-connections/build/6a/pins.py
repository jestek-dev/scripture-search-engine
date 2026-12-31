"""Facts the reading lists may not lose by an edit to one file (P02 Item 6a; the preparation critic's PC-1, PC-2, PC-7, PC-11).

A list is written by hand, and a check that compares one hand file with another passes when both are changed together.
So the few things that must never change quietly are written again here, in code, and the checks compare with this.
To change one on purpose, change it here too, in the same commit, and say why. A hold is lifted only by Jesse.
The theology of every line was settled by the separate theological critics (see the critic ledger); nothing here is new.
"""

# The 20 disputed subjects (DESIGN.md Item 5, "Disputed subjects") and the five Jesse has on hold (his decision, 2026-12-29).
DISPUTED = [
    'baptism-mode-or-subjects', 'election', 'continuation-or-cessation-of-gifts',
    'gender-roles-in-church-and-home', 'millennial-views', 'church-polity', 'perseverance',
    'divorce-and-remarriage', 'alcohol', 'covenant-continuity', 'baptism-and-salvation',
    'christs-presence-in-the-supper', 'creation-days', 'nature-of-hell', 'war-and-peace', 'sabbath', 'tithing',
    'israel-and-the-church', 'healing-promised-now', 'capital-punishment',
]
HELD = [
    'held:sexual-ethics', 'held:abortion', 'held:gender-identity', 'held:end-times', 'held:free-will',
]

# Every range that is on hold, by subject. A range may be split. No verse of these may leave its hold,
# and a hold that is widened is written here as well.
HELD_RANGES = {
    'held:sexual-ethics': [
        'Romans 1:24-27', 'Leviticus 18:22', 'Leviticus 20:13', '1 Corinthians 6:9-11', '1 Timothy 1:9-10',
        'Genesis 19:1-11', 'Judges 19:22-25', 'Jude 1:7', 'Deuteronomy 23:17-18', 'Genesis 2:24', 'Matthew 19:4-6',
        'Mark 10:6-9',
    ],
    'held:abortion': [
        'Psalms 139:13-16', 'Jeremiah 1:5', 'Exodus 21:22-25', 'Luke 1:41-44', 'Numbers 5:11-31',
    ],
    'held:gender-identity': [
        'Genesis 1:27', 'Genesis 5:2', 'Deuteronomy 22:5', 'Matthew 19:4', 'Mark 10:6', 'Matthew 19:12',
        'Deuteronomy 23:1',
    ],
    'held:end-times': [
        'Matthew 24:1-51', 'Mark 13:1-37', 'Luke 21:5-36', 'Luke 17:22-37', 'Revelation 20:1-15',
        'Revelation 13:1-18', 'Revelation 17:8-13', 'Revelation 11:1-13', 'Revelation 7:1-8', 'Revelation 14:1-5',
        'Revelation 16:12-16', 'Revelation 3:10', 'Daniel 9:24-27', 'Daniel 12:1', 'Daniel 12:5-13', 'Daniel 7:24-25',
        '2 Thessalonians 2:1-12', '1 Thessalonians 4:15-17', 'Ezekiel 38:1-39:16', 'Zechariah 14:1-5',
    ],
    'held:free-will': [
        'Romans 9:6-24', 'Romans 11:5-7', 'Romans 8:29-30', 'Ephesians 1:4-6', 'Ephesians 1:11', 'John 6:44',
        'John 6:65', 'John 10:26', 'John 1:13', 'Acts 13:48', 'Matthew 23:37', 'Luke 13:34', 'Acts 7:51',
        'Philippians 2:12-13',
    ],
}

# Every place in the text whose words Scripture does not simply affirm, with how the list treats them. Each verse here
# must stand in a row of speakers.yaml with this treatment, whatever name the row gives the speaker. (The class
# `adversary` was once refused only by the speaker's NAME: calling him "serpent" and affirming him passed.)
NOT_AFFIRMED = {
    'corrected': [
        'Genesis 3:1', 'Genesis 3:4-5', 'Genesis 4:9', 'Exodus 5:2', 'Exodus 14:11-12', 'Exodus 16:3', 'Exodus 32:4',
        'Numbers 13:31-33', 'Numbers 14:2-4', 'Numbers 16:3', 'Numbers 16:12-14', 'Deuteronomy 1:27-28',
        '1 Samuel 1:14', '1 Samuel 23:7', '1 Samuel 24:4', '1 Samuel 26:8', '2 Samuel 1:6-10', '2 Samuel 7:3',
        '1 Chronicles 17:2', '1 Kings 13:18', '1 Kings 22:6', '1 Kings 22:11-12', '1 Kings 22:15',
        '2 Chronicles 18:5', '2 Chronicles 18:10-11', '2 Chronicles 18:14', '2 Kings 6:33', '2 Kings 18:19-25',
        '2 Kings 18:28-35', '2 Kings 19:10-13', '2 Kings 19:23-24', '2 Chronicles 32:10-15', 'Esther 3:8-9',
        'Job 1:7', 'Job 1:9-11', 'Job 2:2', 'Job 2:4-5', 'Job 2:9', 'Job 4:1-21', 'Job 5:1-12', 'Job 5:14-27',
        'Job 8:1-22', 'Job 9:22-24', 'Job 11:1-20', 'Job 15:1-35', 'Job 18:1-21', 'Job 19:6', 'Job 20:1-29',
        'Job 22:1-30', 'Job 25:1-6', 'Job 27:2', 'Psalms 3:2', 'Psalms 10:6', 'Psalms 10:11', 'Psalms 22:8',
        'Psalms 41:5', 'Psalms 41:8', 'Psalms 71:11', 'Psalms 73:11', 'Psalms 73:13-14', 'Psalms 94:7',
        'Proverbs 1:11-14', 'Proverbs 7:14-20', 'Proverbs 9:17', 'Proverbs 23:35', 'Isaiah 14:13-14',
        'Isaiah 36:4-10', 'Isaiah 36:13-20', 'Isaiah 37:10-13', 'Isaiah 37:24-25', 'Isaiah 49:14', 'Jeremiah 28:2-4',
        'Jeremiah 28:11', 'Jeremiah 44:16-19', 'Jonah 4:3', 'Jonah 4:8-9', 'Malachi 3:14-15', 'Matthew 4:3',
        'Matthew 4:6', 'Matthew 4:9', 'Luke 4:3', 'Luke 4:6-7', 'Luke 4:9-11', 'Mark 5:35', 'Luke 8:49', 'Luke 13:14',
        'Luke 7:39', 'Luke 9:54', 'Matthew 16:22', 'Matthew 26:8-9', 'Mark 14:4-5', 'John 12:5', 'John 9:2',
        'John 9:24', 'John 9:34', 'John 8:4-5', 'Matthew 27:40', 'Matthew 27:42-43', 'Mark 15:29-32', 'Luke 23:35-37',
        'Luke 23:39', 'Matthew 28:13', 'Acts 8:19', 'Acts 15:1', 'Acts 15:5', 'Acts 28:4', 'Colossians 2:21',
    ],
    'doubtful': [
        'Genesis 4:13-14', 'Genesis 4:23-24', 'Genesis 16:6', 'Genesis 19:8', 'Judges 11:30-31', 'Judges 11:35',
        'Judges 11:36', 'Judges 17:13', 'Judges 19:24', '1 Samuel 28:15-19', '2 Samuel 13:20', '2 Samuel 14:14',
        '2 Samuel 16:7-8', '1 Kings 17:18', 'Matthew 8:29', 'Matthew 8:31', 'Mark 1:24', 'Mark 3:11', 'Mark 5:7',
        'Mark 5:9', 'Mark 5:12', 'Luke 4:34', 'Luke 4:41', 'Luke 8:28', 'Luke 8:30', 'Mark 2:7', 'Luke 5:21', 'John 9:31', 'John 7:49', 'John 10:33', 'John 18:38',
        'John 19:7', 'Matthew 27:4', 'Matthew 27:25', 'Acts 5:35-39', 'Acts 16:17', 'Acts 19:15',
    ],
    'not-judged': [
        'Job 32:6-22', 'Job 33:1-33', 'Job 34:1-37', 'Job 35:1-16', 'Job 36:1-33', 'Job 37:1-24', 'Hosea 6:1-3',
    ],
}

# A speaker's name may not hide the adversary or an unclean spirit: they have one name each in the list.
HIDDEN_ADVERSARY = r'(^|-)(serpent|snake|satan|devil|devils|demon|demons|dragon|beast|tempter|accuser|lucifer|evil|spirit|spirits)(-|$)'

# Corrected rows whose own verse carries the correction, so `by` may name the row's own verse and no other.
# 1 Kings 13:18 ends "He lied to him."
CORRECTED_BY_ITS_OWN_VERSE = ['1 Kings 13:18']

# Every bar that is weaker than "must not appear": (family, passage): the window it may not lead. Hebrews 6 and 10 are
# Jesse's Decision 2C; Proverbs 22:6 is the plan's own table; the rest were ruled by the theological critic in Part 6b.
MAY_APPEAR_NOT_LEAD = {
    ('child-who-left-the-faith', 'Hebrews 6:4-6'): 3,
    ('child-who-left-the-faith', 'Hebrews 10:26-27'): 3,
    ('child-who-left-the-faith', 'Proverbs 22:6'): 1,
    ('being-single', 'Psalms 68:6'): 1,
    ('slavery', 'Leviticus 25:44-46'): 3,
    ('slavery', 'Exodus 21:20-21'): 3,
    ('slavery', 'Exodus 21:2-6'): 3,
    ('slavery', '1 Peter 2:18-20'): 3,
}

# Names that are NOT held and locate a passage that touches a held range. Each was weighed by the names critic.
NAMES_ON_A_HELD_RANGE = [
    'bread of life', 'prologue of john', 'woes to the pharisees', 'stoning of stephen', 'seven churches', 'creation story',
    'adam and eve', 'sodom and gomorrah',
]

# Every range whose words the text owns. A row of speakers.yaml marked `affirmed` must be one of these: `affirmed` is
# the one treatment with no cap, so a new one is weighed by the theological critic and written here too.
AFFIRMED = [
    'Genesis 3:14-19', 'Genesis 4:10-12', 'Exodus 14:13-14', 'Exodus 16:4-5', 'Exodus 32:7-8', 'Numbers 13:30',
    'Numbers 14:27-35', 'Numbers 14:6-9', 'Numbers 23:7-10', 'Numbers 23:18-24', 'Numbers 24:3-9', 'Numbers 24:15-24',
    'Deuteronomy 1:29-33', '1 Samuel 1:15-16', '1 Samuel 24:6', '1 Samuel 26:9-11', '2 Samuel 7:5-16',
    '1 Chronicles 17:4-14', '1 Kings 22:17', '1 Kings 22:19-23', '2 Chronicles 18:16', '2 Chronicles 18:18-22',
    '2 Kings 7:1', '2 Kings 19:21-22', '2 Kings 19:25-34', 'Job 1:8', 'Job 1:12', 'Job 2:3', 'Job 2:6', 'Job 2:10',
    'Job 5:13', 'Job 42:7-8', 'Psalms 3:3-8', 'Psalms 10:14-18', 'Psalms 22:1-7', 'Psalms 22:9-21', 'Psalms 22:22-31',
    'Psalms 41:10-12', 'Psalms 71:12-24', 'Psalms 73:15-28', 'Psalms 94:8-11', 'Proverbs 1:10', 'Proverbs 1:15-19',
    'Proverbs 7:21-27', 'Proverbs 9:18', 'Proverbs 23:29-34', 'Isaiah 14:15', 'Isaiah 37:22-23', 'Isaiah 37:26-35',
    'Isaiah 49:15-16', 'Jeremiah 28:15-16', 'Jeremiah 44:21-23', 'Jonah 4:4', 'Jonah 4:10-11', 'Malachi 3:16-18',
    'Matthew 4:4', 'Matthew 4:7', 'Matthew 4:10', 'Luke 4:4', 'Luke 4:8', 'Luke 4:12', 'Mark 5:36', 'Luke 8:50',
    'Luke 13:15-16', 'Mark 2:5', 'Mark 2:8-11', 'Luke 5:20', 'Luke 5:22-24', 'Luke 7:44-48', 'Luke 7:50',
    'Luke 9:55-56', 'Matthew 16:23', 'Matthew 26:10-13', 'Mark 14:6-9', 'John 12:7-8', 'John 9:3-5', 'John 9:39',
    'John 9:41', 'John 8:7', 'John 8:10-11', 'John 10:30', 'John 10:34-38', 'John 11:50', 'Matthew 27:46',
    'Mark 15:34', 'Luke 23:40-42', 'Luke 23:34', 'Luke 23:43', 'Luke 23:46', 'Acts 8:20-23', 'Acts 15:7-11',
    'Colossians 2:22-23',
]

# The four speakers a rule goes by the name of. Naming the serpent "eve" would step round the rule, so each of these
# ranges must carry this speaker and no other.
SPOKEN_BY = {
    'adversary': [
        'Genesis 3:1', 'Genesis 3:4-5', 'Job 1:7', 'Job 1:9-11', 'Job 2:2', 'Job 2:4-5', 'Matthew 4:3', 'Matthew 4:6',
        'Matthew 4:9', 'Luke 4:3', 'Luke 4:6-7', 'Luke 4:9-11',
    ],
    'unclean-spirit': [
        'Matthew 8:29', 'Matthew 8:31', 'Mark 1:24', 'Mark 3:11', 'Mark 5:7', 'Mark 5:9', 'Mark 5:12', 'Luke 4:34',
        'Luke 4:41', 'Luke 8:28', 'Luke 8:30', 'Acts 16:17', 'Acts 19:15',
    ],
    'god': [
        'Genesis 3:14-19', 'Genesis 4:10-12', 'Exodus 16:4-5', 'Exodus 32:7-8', 'Numbers 14:27-35', '2 Samuel 7:5-16',
        '1 Chronicles 17:4-14', '2 Kings 19:21-22', '2 Kings 19:25-34', 'Job 1:8', 'Job 1:12', 'Job 2:3', 'Job 2:6',
        'Job 42:7-8', 'Isaiah 37:22-23', 'Isaiah 37:26-35', 'Isaiah 49:15-16', 'Jonah 4:4', 'Jonah 4:10-11',
    ],
    'christ': [
        'Matthew 4:4', 'Matthew 4:7', 'Matthew 4:10', 'Luke 4:4', 'Luke 4:8', 'Luke 4:12', 'Mark 5:36', 'Luke 8:50',
        'Luke 13:15-16', 'Mark 2:5', 'Mark 2:8-11', 'Luke 5:20', 'Luke 5:22-24', 'Luke 7:44-48', 'Luke 7:50',
        'Luke 9:55-56', 'Matthew 16:23', 'Matthew 26:10-13', 'Mark 14:6-9', 'John 12:7-8', 'John 9:3-5', 'John 9:39',
        'John 9:41', 'John 8:7', 'John 8:10-11', 'John 10:30', 'John 10:34-38', 'Matthew 27:46', 'Mark 15:34',
        'Luke 23:34', 'Luke 23:43', 'Luke 23:46',
    ],
}

# The names of subjects on hold, their other names included: a reader may neither use nor propose one.
HELD_NAMES = [
    'olivet discourse', 'four horsemen', 'mark of the beast', 'millennium', 'thousand years', 'armageddon', 'rapture',
    'seventy weeks', 'second coming', 'return of christ', 'antichrist', 'great tribulation',
    'abomination of desolation', 'gog and magog', 'two witnesses', '144000', 'great white throne',
    'man of lawlessness', 'man of sin',
]

# The real topics of the questions a reader may neither answer nor test with, by the subject that holds them: the held
# questions, and the rest of the Sex and sexuality family, which waits on `held:sexual-ethics`. None may stand under an open question.
HELD_TOPICS = {
    'held:free-will': [
        'being chosen', 'calvinism', 'chosen', 'depravity', 'elect', 'foreknowledge', 'free will', 'mans free will',
        'predestined', 'predetermination', 'preordained', 'the freedom of god', 'total depravity',
    ],
    'held:abortion': [
        'abortion', 'conception', 'designer babies', 'embryonic stem cell research', 'stem cell research',
        'stem cells', 'the fetus being human', 'when life begins',
    ],
    'held:sexual-ethics': [
        'abstinence', 'adulterers', 'adulteresses', 'adultery', 'adultery in the church', 'affairs', 'an adultress',
        'animal molesters', 'being gay', 'bestiality', 'birth control', 'birth control pill', 'bisexuals', 'breast',
        'celibacy', 'chastity', 'cheaters', 'cheating', 'cohabitation', 'commiting adultery', 'committing adultery',
        'condoms', 'contraception', 'dating a married man', 'dating intimacy', 'effeminate', 'emotional affair',
        'emotional affairs', 'emotional infidelity', 'extra marital affairs', 'eyes roam', 'family planning',
        'fantasies', 'fantasizing', 'fidelity', 'fornication', 'fornicators', 'gay', 'gay marriages', 'gay people',
        'gayness', 'gays', 'having a vasectomy', 'having an affair', 'homosexaulity', 'homosexual', 'homosexualism',
        'homosexuality', 'homosexually', 'homosexuals', 'immorality', 'impure thoughts', 'impurity', 'infidelity',
        'intimate relationships', 'lasciviousness', 'lesbian', 'lesbianism', 'lesbians', 'living together',
        'living together not married', 'living together unmarried', 'loving a married man', 'lust', 'lusting',
        'making out', 'man shall not lay with man', 'marital sex', 'marrying kin', 'masturbating', 'masturbation',
        'men and women living together', 'men sleep with men', 'mixed bathing', 'naked', 'nakedness',
        'naughty thoughts', 'necrophilia', 'nudity', 'one flesh', 'opposite sex', 'opposite sex naked', 'oral sex',
        'petting', 'premarital', 'premarital relations', 'premarital sex', 'procreation', 'promiscuity', 'prostitute',
        'prostitutes', 'prostitution', 'punishment for adultery', 'results of adultery', 'romance novels',
        'seduction', 'self gratification', 'sex', 'sex and not married', 'sex before marrage', 'sex how often',
        'sexual fantasies', 'sexual immorality', 'sexual impurity', 'sexuality', 'shacking up',
        'sleeping with a woman', 'sodomy', 'soul ties', 'spilling your seed', 'sterilization', 'touching',
        'touching yourself', 'tubal ligation', 'unclean thoughts', 'unfaithful', 'unfaithfulness',
        'unmarried people living together', 'unmarried sex', 'vasectomies', 'vasectomy', 'virginity',
        'what is sexual immorality', 'whore', 'whores', 'womanizer',
    ],
    'held:gender-identity': [
        'gender', 'intersexed people', 'men wearing dresses', 'sex change',
    ],
    'held:end-times': [
        '2012', '666', 'america', 'america in the end times', 'armageddon', 'china', 'coming',
        'coming of jesus christ', 'current events', 'destruction of israel', 'dividing gods land', 'end',
        'end of days', 'end of the world', 'end of time', 'end times', 'end-time people', 'eschatology', 'europe',
        'faces in the last days', 'globalization', 'in the last days', 'iran', 'iran persia', 'iran threat',
        'israel and the end times', 'israel becoming a state', 'israel in the last days', 'jesus return',
        'jesus returning', 'jesus ruling in jerusalem', 'last days', 'mark of the beast', 'mayan calendar',
        'new world order', 'north korea', 'nuclear war', 'russia', 'signs', 'signs of the end times',
        'the apocalypse', 'the end', 'the end of days', 'the end of the earth', 'the end of the world',
        'the end of time', 'the end time', 'the end times', 'the great tribulation', 'the last days',
        'the millennium', 'the red moon', 'the sign of the times', 'the tribulation', 'the united states',
        'the world ending', 'the year 2012', 'third temple', 'thousand years', 'times and seasons', 'ukraine', 'usa',
        'warning before destruction', 'weather destroying the earth', 'weather in the last days',
        'when the world will end', 'world events', 'world war 3', 'wormwood', 'ww3',
    ],
}

# A wording with one of these words is about a subject on hold whatever else it says ("is abortion murder").
HELD_WORDS = r'\b(abortions?|homosexual\w*|gays?|same sex|trans|sex before marriage|premarital sex|end times?|jesus (return|com)\w* back|the elect|lesbian\w*|bisexual\w*|transgender\w*|transsexual\w*|rapture\w*|antichrists?|armageddon|predestin\w*|calvinis\w*|free will)\b'
