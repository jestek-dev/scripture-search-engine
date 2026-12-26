import json
f=json.load(open('forms.json'))
for t in ['father','god','stumbling','block','say','love','go']: print(t,f.get(t),{w:c for w,c in f.items() if '-' in w and t in w.split('-')})
print({w:f.get(w) for w in ['fathers','fathered','god-breathed','father-in-law','fathers-in-law','let’s','it’s','that’s','might','willing','others','ox','og','god’s','father’s']})
