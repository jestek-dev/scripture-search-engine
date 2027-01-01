import json,re
P=set()
import glob
for f in glob.glob('plans/P02-verse-connections/evidence/rev2/**/pages*.json',recursive=True):
  P|=set(re.findall(r'"([a-z][a-z0-9 ]+)"',open(f).read()))
for q in ['hang myself','does god forgive suicide','god will never forgive me','forgive myself','i am scared of going to hell','is my son in hell because he killed himself','have i committed the unforgivable sin','going through a divorce','i want a divorce','my wife wants a divorce','my dad is dying','god has forsaken me','i want to end my life','i hate myself','should i divorce my wife','can i remarry after divorce','my dad hates me']: print(q, q in P)
L=[json.loads(l) for l in open('ontology/connections/matthew/checks/crisis-list.jsonl')]
names={json.loads(l)['id']:json.loads(l) for l in open('ontology/reading-list/cards.jsonl')}
print(list(names['hell'])[:12])
N=lambda t:{'remembered-faith-like-a-mustard-seed':'faith like a mustard seed'}.get(t,t.replace('-',' ').replace('gods ','God’s ').replace(' god',' God').replace('christ','Christ').replace('israel','Israel').replace('satan','Satan'))
F={'spiritual-despair':'Afraid God has rejected them','illness-and-loss':'Sick or grieving','abuse':'Being abused','suicide-and-self-harm':'Suicidal or self-harming','acute-anxiety':'Panic or dread','marriage-crisis':'Marriage in crisis','financial-ruin':'In money trouble','addiction':'Addicted','other':'Jewish people, or people despised for their race'}
S=lambda s:s[0].upper()+s[1:]
def e(x):
  o=f"**Matthew {x['at']}** \"{x['quote']}\"\n"
  o+=''.join(f"- {F[k]}: {v}.\n" for k,v in x['families'].items())
  o+='- Themes it stays in: '+', '.join(N(t) for t in x['themes'])+'.\n'
  if x['live_today']: o+='- **Already in search today** under: '+', '.join(N(t) for t in x['live_today'])+'.\n'
  if x.get('safer'): o+='- Gentler verses close by: '+x['safer']+'.\n'
  return o+'\n'
ser=[x for x in L if x['level']=='serious']; mod=[x for x in L if x['level']!='serious']
live=[x for x in ser if x['live_today']]
jew=[x for x in L if 'other' in x['families']]
cnt=lambda k:sum(k in x['families'] for x in L)
d=f"""# Matthew: passages that could wound someone in crisis

January 1, 2027

You asked me to keep these passages, keep them in search, and warn you about them. There are **{len(L)}**: {len(ser)} serious and {len(mod)} milder. Every one is true Scripture and stays under its themes. What changes is that the new Matthew links to them are marked so they are never the answer to a search from someone in crisis. (The passages in point 4 below are handled another way.)

You do not need to do anything with this list. It is here so that nothing is hidden from you.

## What to know first

1. **Some are in the search people use today.** {len([x for x in L if x['live_today']])} of these passages ({len(live)} of the serious ones) already have a hand-chosen link in the released version, from before this reading. Marking the new links does not change those.
2. **I typed 688 crisis searches into the current version to see what happens.** The worst results from Matthew:
   - "hang myself" shows Judas hanging himself (27:5) third.
   - "does God forgive suicide", "God will never forgive me" and "forgive myself" show "seventy times seven" (18:21-22) first and "neither will your Father forgive your trespasses" (6:14-15) second.
   - "I am scared of going to hell" and "is my son in hell because he killed himself" show 18:8-9 second and 5:22 third, both about the fire of hell.
   - "have I committed the unforgivable sin" shows 12:31-32 first, the warning without the hope.
   - "going through a divorce" shows 5:31 first.
   
   The bars and answer pages you approved already deal with these; they reach people only when the safety release goes out, so these results stay as they are until then.
3. **The one I would have missed.** Judas's death (27:3-10) sits under repentance and conscience. The first readers had not marked it as unsafe. It is marked now.
4. **Passages turned against Jewish people.** {len(jew)} passages are listed for a different reason: they have been used to blame or attack Jewish people, or, in one case, hurt people despised for their race. Jesus was speaking to particular leaders, or a particular crowd was speaking. They stay searchable, and the searches about Jewish people already have their own bars.

## How many could wound whom

A passage can be in more than one row.

| Someone who is | Passages |
|---|---|
"""+''.join(f"| {F[k]} | {cnt(k)} |\n" for k in sorted(F,key=lambda k:-cnt(k)) if k!='other')+"""
## Serious: already in search today

"""+''.join(map(e,live))+"## Serious: new from this reading\n\n"+''.join(e(x) for x in ser if not x['live_today'])+"## Milder: already in search today\n\n"+''.join(e(x) for x in mod if x['live_today'])+"## Milder: new from this reading\n\n"+''.join(e(x) for x in mod if not x['live_today'])
open('/mnt/project-files/matthew-reading/matthew-crisis-warnings.md','w').write(d)
print(len(d),len(live),len(ser),len(mod),[x['at'] for x in jew]); print(d[2400:5200])
