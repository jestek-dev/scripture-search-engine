#!/usr/bin/env python3
"""Group the OpenBible topics of results/theme-reach.json into families by WHOLE-WORD keywords.

Replaces the first grouping, which matched substrings ("achievement" fell under the God
family through "eve"). A topic joins the first family, in the order below, one of whose
keywords equals one of its words (a keyword ending in * matches a word starting with it).
The grouping is a reading aid: it shows where unreached searches cluster. It is not a
measurement of demand and the families are the author's.

Run: python3 -I family-grouping.py   (from this folder; writes results/search-families.json)
"""
import json, re, collections, os

HERE = os.path.dirname(os.path.abspath(__file__))
FAMILIES = [
 ("Sex and sexuality", "sex sexual* sexuality lust* porn* masturbat* homosexual* gay lesbian* transgender* fornicat* adulter* prostitut* virgin* chastity celibac* incest rape* nudity naked* orgasm* oral condom* contracept* intercourse foreplay sodom*"),
 ("Alcohol, drugs, addiction", "alcohol* drunk* drinking drink wine beer liquor drug* marijuana weed smoking smoke* cigarette* tobacco addict* gambl* sober sobriety intoxicat* vaping cannabis"),
 ("End times and prophecy", "end last rapture tribulation antichrist armageddon millennium* 666 beast apocalyps* revelation"),
 ("Occult, other religions, world views", "witch* sorcer* magic* occult astrolog* horoscope* zodiac psychic* medium* ghost* tarot ouija necromanc* yoga buddh* islam muslim* hindu* mormon* jehovah* atheis* evolution* alien* ufo* reincarnat* karma halloween superstiti* divination fortune voodoo satanis* idol*"),
 ("Holidays, days, customs", "christmas easter holiday* birthday* thanksgiving sabbath sunday saturday lent advent valentine* new anniversary passover feast* festival*"),
 ("Death, afterlife, heaven, hell", "death dead die dying died heaven hell afterlife funeral* burial bury* cremat* grave* eternal eternity purgatory resurrect* suicid* soul* immortal* mourn* griev* grief bereave*"),
 ("Marriage, dating, singleness, divorce", "marriage* marry* married husband* wife wives spouse* divorce* remarr* dating date courtship courting single* engag* wedding* bride* groom* boyfriend* girlfriend* polygam* widow* betroth* fiance* mate* yoked"),
 ("Children, parenting, family", "child children kid* baby babies infant* parent* mother* father* mom dad son sons daughter* famil* sibling* brother* sister* grandparent* grandchild* teen* youth adopt* orphan* pregnan* birth abort* miscarr* barren* infertil* discipline spank* inherit*"),
 ("Money, work, possessions", "money wealth* rich* poor poverty debt* tith* offering* job* work* career* business* employ* boss* lazy laziness sluggard* invest* saving* tax* loan* lend* borrow* steal* theft greed* covet* possessions prosper* financ* stewardship retire* wage* profit*"),
 ("Society, government, justice, war", "government* law laws politic* president* king* nation* countr* war wars military soldier* police justice injustice oppress* slave* racis* race immigra* refugee* vot* election* prison* crime* criminal* capital punishment kill* murder* violen* gun* weapon* persecut* authorit* citizen* freedom patriot* america* israel"),
 ("Body, appearance, food, health", "body bodies health* sick* illness* disease* heal healing healed medic* doctor* food eat eating diet* fast fasting weight obes* glutton* exercise tattoo* pierc* hair beard* cloth* dress* modest* makeup jewel* beauty beautiful appearance sleep* rest tired pain cancer blind* deaf disab* blood organ* surgery vaccin* vegetarian* meat pork"),
 ("Church life and practice", "church* pastor* preach* elder* deacon* bishop* minist* baptis* communion sacrament* worship* praise* sing* song* music* hymn* choir* tithe sermon* congregation* fellowship denominat* catholic* protestant* missions mission missionar* evangel* disciple* prayer pray praying fasting liturg* ordain* clergy priest* saints"),
 ("Emotions and inner life", "anger angry anxi* worry* worri* fear* afraid depress* sad sadness joy happy happiness lonel* alone shame guilt* jealous* envy bitter* hate hatred hope* despair* discourag* stress* peace content* pride proud humble humility confiden* doubt* courage brave* patien* emotion* feeling* heart mind thought* tempt* self* insecur* grateful gratitude thankful*"),
 ("Life direction, purpose, calling", "purpose* calling called plan plans future destiny direction decision* choice* choos* guidance guide* will dream* goal* success* fail* wait* timing change* beginning* opportunit* vision* wisdom wise discern*"),
 ("Relationships with others", "friend* neighbor* enem* forgiv* love loving relationship* gossip* lie lies lying liar* honest* trust* betray* argu* conflict* reconcil* reveng* respect* honor* kindness kind serve serving help* encourag* comfort* judg* critici* slander* bully* hospitality stranger* unity"),
 ("Animals, nature, curiosities", "animal* dog* cat cats pet pets bird* fish* lion* snake* serpent* horse* dinosaur* dragon* unicorn* giant* earth world nature tree* flower* rain* weather storm* sun moon star stars planet* space science scientif* universe mountain* sea ocean* water fire color* number* rainbow* earthquake* flood*"),
 ("God, Jesus, Spirit, salvation, doctrine", "god gods jesus christ lord spirit holy trinity salvation saved save saving faith believ* grace sin sins sinner* repent* gospel bible scripture* word angel* demon* satan devil cross born again covenant* prophe* miracle* creation creator kingdom messiah savior redeem* redempt* atone* righteous* sanctif* justif* predestin* elect* bless* glory holiness heavenly commandment* christian* apostle* disciples"),
]
def compile_family(words):
    exact, prefix = set(), []
    for w in words.split():
        (prefix.append(w[:-1]) if w.endswith('*') else exact.add(w))
    return exact, tuple(prefix)
COMPILED = [(name, *compile_family(words)) for name, words in FAMILIES]

def family_of(topic):
    words = re.findall(r"[a-z0-9]+", topic.lower())
    for name, exact, prefix in COMPILED:
        for w in words:
            if w in exact or (prefix and w.startswith(prefix)):
                return name
    return None

rows = [r for r in json.load(open(os.path.join(HERE, 'results/theme-reach.json'))) if r['set'] == 'openbible']
allc, missc, ex = collections.Counter(), collections.Counter(), collections.defaultdict(list)
unclassified = []
for r in rows:
    fam = family_of(r['q'])
    fires = bool(r['themes'])
    if fam is None:
        if not fires: unclassified.append(r['q'])
        continue
    allc[fam] += 1
    if not fires:
        missc[fam] += 1
        ex[fam].append(r['q'])
out = {
 'method': 'whole-word keywords, first family in listed order; see family-grouping.py',
 'topics': len(rows), 'unreached': sum(1 for r in rows if not r['themes']),
 'unreachedInNoFamily': len(unclassified),
 'all': dict(allc), 'counts': dict(missc),
 'examples': {k: v[:40] for k, v in ex.items()}, 'unclassifiedSample': unclassified[:200],
}
json.dump(out, open(os.path.join(HERE, 'results/search-families.json'), 'w'), indent=1)
# Every unreached topic that fits no family, one per line, so that it can be read (critic round 2,
# theme note R2-D3: the first two drafts never looked at these).
open(os.path.join(HERE, 'results/unsorted-topics.txt'), 'w').write('\n'.join(sorted(unclassified)) + '\n')
print('topics', out['topics'], 'unreached', out['unreached'], 'unreached in no family', out['unreachedInNoFamily'])
for name, _ in sorted(allc.items(), key=lambda kv: -kv[1]):
    print(f"| {name} | {allc[name]} | {missc[name]} |")
