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

# Every range that is on hold, by subject. A range may be widened or split; no verse of these may leave its hold.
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
        '2 Samuel 16:7-8', '1 Kings 17:18', 'Matthew 8:29', 'Mark 1:24', 'Mark 3:11', 'Mark 5:7', 'Luke 4:34',
        'Luke 4:41', 'Luke 8:28', 'Mark 2:7', 'Luke 5:21', 'John 9:31', 'John 7:49', 'John 10:33', 'John 18:38',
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
