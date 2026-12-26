p='/tmp/critic-item7/eng/createEngine.js'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
# remember fired authoritative themes
rep("    async function discover(query, correctSpelling = false) {\n","    async function discover(query, correctSpelling = false) {\n        const V = globalThis.__shelf ?? 'off'; const fired = new Map(); const fullSpan = new Map(); let shelfRows = [];\n")
rep("                const authoritativeConceptSet = new Set(authoritativeConceptIds);\n","                const authoritativeConceptSet = new Set(authoritativeConceptIds);\n                for (const id of authoritativeConceptIds) fired.set(id, matchedByConcept.get(id));\n")
rep("                if (authoritativeConceptIds.length > 0) {\n","""                if (V !== 'off' && authoritativeConceptIds.length > 0) {
                    const sql = `SELECT v.id AS id, v.verse_id AS verseId, v.translation_id AS translationId, t.code AS translationCode, v.book_id AS bookId, b.name AS bookName, v.chapter AS chapter, v.verse AS verse, v.text AS text, a.concept_id AS conceptId, c.label AS conceptLabel, a.source_id AS sourceId, a.weight AS weight, a.start_verse_id AS s, a.end_verse_id AS e FROM shelf_anchors a JOIN concepts c ON c.id=a.concept_id JOIN verses v ON v.verse_id BETWEEN a.start_verse_id AND a.end_verse_id JOIN translations t ON t.id=v.translation_id JOIN books b ON b.id=v.book_id WHERE a.concept_id IN (${authoritativeConceptIds.map(() => '?').join(',')}) ORDER BY a.concept_id, a.weight DESC, a.start_verse_id, v.verse_id`;
                    shelfRows = (await database.execute(sql, authoritativeConceptIds)).rows;
                    if (V === 'flag' || V === 'flagfree') {
                        const min = new Map(), hand = new Set();
                        for (const a of anchors) { min.set(a.conceptId, Math.min(min.get(a.conceptId) ?? 1, a.weight)); hand.add(a.conceptId + '|' + a.verseId); }
                        const has = new Set(contributions.map((c) => targetIdFor(c.verse)));
                        for (const r of shelfRows) {
                            if (hand.has(r.conceptId + '|' + r.verseId)) continue;
                            if (V === 'flagfree' && has.has(targetIdFor(r))) continue;
                            const m = matchedByConcept.get(r.conceptId);
                            verses.set(targetIdFor(r), r);
                            const ev = conceptAnchorEvidence({ ...r, weight: 0.9 * r.weight * (min.get(r.conceptId) ?? 1), locator: null }, m.matchedTokenCount, tokens.length);
                            contributions.push({ verse: r, evidence: [{ ...ev, label: 'Shelf: ' + r.conceptLabel }] });
                        }
                    }
                }
                if (authoritativeConceptIds.length > 0) {
""")
rep("        const results = (collapseRuns(","        let results = (collapseRuns(")
rep("        return { results, corrections };\n    }\n    async function relatedFor","""        if (V === 'after-theme' || V === 'end' || V === 'field') {
            const groups = new Map();
            for (const r of shelfRows) { const k = r.conceptId + ':' + r.s + '-' + r.e; (groups.get(k) ?? groups.set(k, []).get(k)).push(r); }
            const shown = new Set(); for (const r of results) for (const v of (r.verses ?? [r])) shown.add(v.targetId);
            const rows = [];
            for (const g of groups.values()) {
                if (g.some((r) => shown.has(targetIdFor(r)))) continue; // already on the page in some form
                for (const r of g) shown.add(targetIdFor(r));
                rows.push({ conceptLabel: g[0].conceptLabel, row: { targetId: targetIdFor(g[0]), reference: referenceLabel(g[0]) + (g.length > 1 ? '-' + g[g.length - 1].verse : ''), excerpt: g.map((r) => r.text).join(' '), score: 0, reasons: [{ family: 'concept_anchor', label: 'Shelf: ' + g[0].conceptLabel, points: 0 }] } });
            }
            globalThis.__field = rows.length;
            if (V === 'end') results = [...results, ...rows.map((r) => r.row)].slice(0, limit);
            if (V === 'after-theme') {
                const out = [...results];
                for (const label of new Set(rows.map((r) => r.conceptLabel))) {
                    let at = -1; out.forEach((r, i) => { if (r.reasons.some((x) => x.label === 'Theme: ' + label)) at = i; });
                    if (at < 0) continue;
                    out.splice(at + 1, 0, ...rows.filter((r) => r.conceptLabel === label).map((r) => r.row));
                }
                results = out.slice(0, limit);
            }
        }
        return { results, corrections };
    }
    async function relatedFor""")
# rule 9 for hand passages: relabel to full span
rep("        }), verses, anchorSpans, spanInfo, pericopeOf)\n            .slice(0, limit)","""        }), verses, anchorSpans, spanInfo, pericopeOf)
            .map((row) => { if (globalThis.__probe) { const spans = anchorSpans.get(row.targetId); if (spans) globalThis.__probe(row, [...spans].map((k) => spanInfo.get(k))); } return row; })
            .slice(0, limit)""")
open(p,'w').write(s)
