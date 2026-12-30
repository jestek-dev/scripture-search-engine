/**
 * How the verses of each word's page are found: the forms the text prints of the
 * word and of the words P02 counts as very similar to it. P02 names those by a
 * pattern or a list of verses; the build finds verses by printed forms, so that none
 * can be forgotten. `otherSense` names each verse that prints a similar word
 * and means something else by it; the page leaves it off for that reason. `keptOff`
 * names a verse P02's critic ruled harmful there, with the reason, where P02's own list
 * cannot hold it.
 * `close` is the theme that holds the page's last row, a chosen passage kept for the end
 * so that no page ends on a hard verse.
 * freeze-crisis-pages.mjs reads this file; the frozen page holds the result.
 */

const each = (why, ...forms) => forms.map((form) => ({ form, why }));
const inSense = (groups) => Object.fromEntries(Object.entries(groups).flatMap(([why, verses]) => verses.map((verse) => [verse, `another sense: ${why}`])));
const short = (form, key) => ({ form, why: `the word itself, without the small word before it in "${key}"` });

const DIVORCE = [
  ...each('of a wife: what this text also calls divorcing her', 'put her away', 'puts away his wife', 'put away all the wives', 'put away their wives', 'her who is put away'),
  ...each('of a wife: turned away by her husband', 'she is cast off'),
];
const MOURNING = [
  ...each('the feeling itself, by its other name', 'sorrow', 'sorrows', 'sorrowful', 'sorrowing'),
  ...each('what a grieving person does', 'mourn', 'mourns', 'mourned', 'mourning', 'mourner', 'mourners', 'mournfully'),
];
const GRIEF_THEME = { 'Romans 12:15': 'grief-and-loss', 'Isaiah 25:8': 'grief-and-loss', '1 Corinthians 15:54-57': 'grief-and-loss' };
const DESPAIR = {
  synonyms: [
    ...each('this text\'s word for a soul that has lost hope', 'despair', 'despaired'),
    ...each('the spirit pressed down', 'crushed spirit', 'crushes the spirit', 'breaks the spirit'),
    ...each('the heart weighed down', 'heaviness', 'heavy heart', 'mans heart weighs it down'),
    ...each('the spirit or the heart sinking under its load', 'overwhelm', 'overwhelmed', 'overwhelming'),
    ...each('a soul bent under trouble', 'bowed down'),
  ],
  notForms: Object.fromEntries(['bow down', 'bows down'].map((form) => [form, 'an act: to bow to someone, to stoop, to bend an ear or a head; not a soul bent under trouble'])),
  otherSense: inSense({
    'fear and horror, not a spirit that sinks; the answer (Psalm 55:22) stands too far off to be shown with it': ['Psalms 55:5'],
    'Saul giving up the chase': ['1 Samuel 27:1'],
    'sins that are too many, and are atoned for': ['Psalms 65:3'],
    'bowing to honor someone': [
      'Genesis 37:7', 'Genesis 37:9', 'Genesis 43:28', '2 Samuel 9:8', '1 Kings 1:53', '1 Chronicles 29:20', '2 Chronicles 24:17', '2 Chronicles 25:14', 'Esther 3:2',
      'Numbers 25:2', 'Matthew 28:17', 'Mark 5:6',
    ],
    'kneeling to drink': ['Judges 7:6'],
    'enemies fallen in battle, or pride brought low': ['Psalms 20:8', 'Isaiah 2:11', 'Isaiah 2:17'],
    'waters, or an army like waters': ['Psalms 78:53', 'Psalms 124:4', 'Daniel 11:22'],
    'darkness that a man says could hide him from God': ['Psalms 139:11'],
    'anger, or the violence a man has done': ['Proverbs 27:4', 'Habakkuk 2:17'],
    'a prophet stunned by what God showed him': ['Ezekiel 3:15'],
  }),
};
const OWN_DEATH = {
  synonyms: each('the act the word names', 'kill himself', 'hanged himself', 'fell on his sword', 'took his sword and fell on it', 'burned the kings house over him'),
};

export const WORDS = {
  hopeless: {
    synonyms: [...each('hope gone, in plain words', 'no hope', 'without hope', 'hope is lost', 'hope was lost'), ...each('to have lost hope', 'despair', 'despaired'),
      ...each('hope gone, or the promise that it will not be', 'hope of the poor perish', 'hope of the wicked will perish', 'hope of the godless man will perish', 'hope perishes', 'destroy the hope', 'plucked my hope up', 'hope will not be cut off', 'hope of the godless when he is cut off', 'hope that we would be saved was now taken away'),
    ],
    otherSense: inSense({ 'Saul giving up the chase': ['1 Samuel 27:1'] }),
  },
  'giving up': {
    wordForms: [
      'giving up', 'give up', 'gives up', 'give them up', 'can i give you up', 'give me up', { form: 'gave up', why: 'the past form of "give up"' }, { form: 'given up', why: 'the past form of "give up"' },
      ...each('the same words, with the person between them', 'give israel up', 'gave them up', 'gave himself up', 'gave themselves up'),
    ],
    synonyms: [
      ...each('to stop because the heart fails', 'lose heart', 'faint', 'faints', 'fainted', 'fainting', 'faintness', 'faint hearted', 'discourage', 'discouraged'),
      ...each('to grow tired of going on', 'weary in doing'),
    ],
    otherSense: inSense({
      'the body failing from hunger, thirst, heat, a blow, battle or a long march': [
        'Genesis 47:13', 'Deuteronomy 25:18', 'Judges 4:21', 'Judges 8:4', 'Judges 8:5', '1 Samuel 14:28', '1 Samuel 14:31', '1 Samuel 30:10', '1 Samuel 30:21',
        '2 Samuel 16:2', '2 Samuel 21:15', 'Isaiah 29:8', 'Isaiah 44:12', 'Isaiah 51:20', 'Lamentations 2:19', 'Amos 8:13', 'Matthew 15:32', 'Mark 8:3',
      ],
      'the body failing in sickness or from wounds': ['Psalms 6:2', 'Psalms 38:8'],
      'a prophet fainting at a vision': ['Daniel 8:27'],
      'a picture (a standard bearer, trees), not a heart that gives up': ['Isaiah 10:18', 'Ezekiel 31:15'],
      'no heart, soul or spirit is named: Zion says that she faints all day; her faint heart is shown at 1:22': ['Lamentations 1:13'],
      'people collapsing in terror': ['Luke 21:26'],
      'love-sickness': ['Song of Solomon 2:5', 'Song of Solomon 5:8'],
    }),
    keptOff: { 'Jonah 4:8': "kept off by the critic (round 10), told to the maintainer: the body faint in the sun, and then 'It is better for me to die than to live', a wish for death of the kind he keeps off this page" },
  },
  worthless: {
    wordForms: ['worthless'],
    synonyms: each('of no use or worth', 'useless', 'uselessness', 'unprofitable', 'profitable for nothing', 'good for nothing', 'of no value', 'of little value', 'of little worth', 'worth nothing', 'futile'),
    otherSense: inSense({ 'grace that did not fail in its work': ['1 Corinthians 15:10'], 'of no advantage to the hearers': ['Hebrews 13:17'] }),
  },
  'not good enough': {},
  'being hurt': {
    families: ['D', 'G2', 'C'],
    wordForms: ['being hurt', short('hurt', 'being hurt'), short('hurts', 'being hurt'), short('hurting', 'being hurt')],
    synonyms: each('to be hurt by someone or something', 'bruise', 'bruises', 'bruised', 'bruising', 'harm', 'harmed', 'harming', 'unharmed', 'injures', 'injured', 'injury', 'injuries', 'wound', 'wounds', 'wounded', 'wounding'),
  },
  divorced: { wordForms: ['divorced', 'divorce', 'divorces'], synonyms: DIVORCE, close: 'hope-in-despair' },
  divorce: { wordForms: ['divorce', 'divorced', 'divorces'], synonyms: DIVORCE },
  grief: {
    wordForms: ['grief', ...each('the verb of the same word', 'grieve', 'grieves', 'grieved', 'grieving')], synonyms: MOURNING, themes: GRIEF_THEME,
  },
  grieving: { wordForms: ['grieving', 'grieve', 'grieves', 'grieved', { form: 'grief', why: 'the noun of the same word' }], synonyms: MOURNING, themes: GRIEF_THEME },
  addiction: {
    wordForms: ['addiction', { form: 'addicted', why: 'the state the word names' }],
    synonyms: each('held by drink, as this text says it', 'enslaved to much wine', 'given to wine'),
    close: 'freedom-from-bondage',
  },
  alcoholism: {
    synonyms: [
      ...each('the person held by it, in this text\'s word', 'drunkard', 'drunkards'),
      ...each('the habit the word names', 'drunkenness', 'drunken with wine', 'drunken binges'),
      ...each('the same habit, in a fuller phrase', 'stay long at the wine', 'follow strong drink', 'mighty to drink wine', 'reel with wine', 'fill ourselves with strong drink', 'drunk in the night', 'drink and to be drunken', 'led astray by them'),
      ...each('held by drink, as this text says it', 'addicted to much wine', 'given to wine', 'enslaved to much wine', 'drinker'),
    ],
    otherSense: inSense({ 'a drinker of water, and a little wine for a sick stomach': ['1 Timothy 5:23'], 'the cup of God\'s judgment, a picture': ['Jeremiah 13:13', 'Ezekiel 23:33'] }),
    close: 'freedom-from-bondage',
  },
  raped: {
    wordForms: ['raped'],
    synonyms: [
      { form: 'ravished', why: 'the same act, in the older word this text also uses' },
      ...each('the same act, named by its force', 'forces her', 'forced her', 'forced his sister'),
    ],
    otherSense: inSense({ "a lover's praise of his bride": ['Song of Solomon 4:9'] }),
    close: 'refuge-and-justice-for-the-oppressed',
  },
  miscarriage: {
    wordForms: ['miscarriage', ...each('what the word names', 'miscarry', 'miscarrying')],
    synonyms: [
      { form: 'cast their young', why: 'the same Hebrew verb as "miscarry", here of flocks' },
      ...each('the word for a birth out of time', 'untimely birth', 'born at the wrong time'),
    ],
    close: 'god-sees-my-suffering',
  },
  stillbirth: {
    wordForms: ['stillbirth', { form: 'stillborn', why: 'the form this text prints' }],
    synonyms: [
      { form: 'untimely birth', why: 'the same Hebrew word as "stillborn"' }, { form: 'born at the wrong time', why: 'the Greek counterpart of that word' },
    ],
    close: 'god-sees-my-suffering',
  },
  depression: DESPAIR,
  depressed: DESPAIR,
  suicide: OWN_DEATH,
  suicidal: OWN_DEATH,
};
