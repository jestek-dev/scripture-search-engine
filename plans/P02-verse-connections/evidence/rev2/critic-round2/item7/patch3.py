import shutil,os
if os.path.exists('eng3'): shutil.rmtree('eng3')
shutil.copytree('eng2','eng3'); p='eng3/createEngine.js'; s=open(p).read()
a="        if (V === 'after-theme' || V === 'end' || V === 'field') {"; assert s.count(a)==1
s=s.replace(a,"""        if (V === 'D') {
            const g = new Map(); for (const r of shelfRows) { const k = r.conceptId + ':' + r.s + '-' + r.e; (g.get(k) ?? g.set(k, []).get(k)).push(r); }
            const on = new Set(results.flatMap((r) => (r.verses ?? [r]).map((v) => v.targetId))); const by = new Map(); let omitted = 0;
            for (const x of g.values()) { if (x.some((r) => on.has(targetIdFor(r)))) { omitted++; continue; } (by.get(x[0].conceptId) ?? by.set(x[0].conceptId, []).get(x[0].conceptId)).push([x[0].weight, x[0].s, x[0].e]); }
            for (const l of by.values()) l.sort((p, q) => q[0] - p[0] || p[1] - q[1]);
            globalThis.__more = { fired: [...fired.keys()], groups: [...by], omitted };
        }
"""+a); open(p,'w').write(s)
