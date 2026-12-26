# Makes two scratch copies of the built engine for the rev 2 simulations. Changes nothing in the repository.
# Usage: python3 make-scratch-engines.py <repo>/engine/dist <outDir>
#   <outDir>/hooked      : the quotation step calls globalThis.__fragHook / __matchFilter when set
#   <outDir>/all-matches : word search scores every match instead of the first 200
import shutil, sys, os
src, out = sys.argv[1], sys.argv[2]
hooked = os.path.join(out, 'hooked'); allm = os.path.join(out, 'all-matches')
for d in (hooked, allm):
    if os.path.exists(d): shutil.rmtree(d)
    shutil.copytree(src, d)
p = os.path.join(hooked, 'createEngine.js'); s = open(p).read()
old = "phraseEvidence(fragment.fragment, useSignificant ? fragmentSignificant : fragment.fragmentWords, useSignificant ? querySignificant : fragment.queryWords),"
assert s.count(old) == 1
s = s.replace(old, "(globalThis.__fragHook ? globalThis.__fragHook({fragment: fragment.fragment, fragSig: fragmentSignificant, querySig: querySignificant, fragRaw: fragment.fragmentWords, queryRaw: fragment.queryWords, useSignificant, phraseEvidence, query}) : " + old[:-1] + "),")
a = "                for (const match of whole) {\n"; assert s.count(a) == 1
s = s.replace(a, a + "                    if (globalThis.__matchFilter && !globalThis.__matchFilter(query.trim(), match.text, 'whole')) continue;\n")
b = "                        for (const match of fragment.matches) {\n"; assert s.count(b) == 1
s = s.replace(b, b + "                            if (globalThis.__matchFilter && !globalThis.__matchFilter(fragment.fragment, match.text, 'fragment')) continue;\n")
open(p, 'w').write(s)
p = os.path.join(allm, 'corpus', 'repository.js'); s = open(p).read()
i = s.index('async searchTokens('); seg = s[i:i + 200]; assert 'limit = MAX_CANDIDATES' in seg
open(p, 'w').write(s[:i] + seg.replace('limit = MAX_CANDIDATES', 'limit = 1000000', 1) + s[i + 200:])
print('hooked engine:', os.path.join(hooked, 'index.js')); print('all-matches engine:', os.path.join(allm, 'index.js'))
