p='/tmp/critic-item7/eng2/createEngine.js'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a); s=s.replace(a,b)
rep("""        if (group.length === 1) {
            output.push(result);
            continue;
        }""","""        if (group.length === 1) {
            output.push(globalThis.__r9 ? { ...result, __span: span } : result);
            continue;
        }""")
i=s.index("        const info = spanInfo.get(span);\n        output.push("); tail=s[i:]; j=tail.index("            : null));")
tail=tail[:j]+"            : null));\n        if (globalThis.__r9) output[output.length-1] = { ...output[output.length-1], __span: span };"+tail[j+len("            : null));"):]
s=s[:i]+tail
rep("        }), verses, anchorSpans, spanInfo, pericopeOf)\n","        }), verses, anchorSpans, spanInfo, pericopeOf)\n            .reduce((acc, row) => { acc.push(row); return acc; }, [])\n            .r9(verses, anchorSpans, spanInfo, limit)\n")
s+="""
Object.defineProperty(Array.prototype, 'r9', { value: function (verses, anchorSpans, spanInfo, limit) {
  if (!globalThis.__r9) return this;
  const L = globalThis.__r9log = { filled: [], droppedBelow: [], dupAbove: [], partial: [], n: this.length };
  const idsOf = (r) => (r.verses ?? [r]).map((v) => Number(v.targetId.split(':')[1]));
  const rows = this.map((r) => ({ r, ids: idsOf(r), own: idsOf(r) }));
  const kind = (r) => r.reasons.some((x) => x.label.startsWith('Theme: ')) ? 'hand' : r.reasons.some((x) => x.family === 'exact_phrase') ? 'quote' : 'other';
  const dead = new Set();
  rows.forEach((x, i) => { if (!x.r.__span || dead.has(i)) return; const info = spanInfo.get(x.r.__span);
    const full = [...verses.values()].map((v) => v.verseId).filter((v) => v >= info.startVerseId && v <= info.endVerseId).sort((a, b) => a - b);
    if (full.length <= x.ids.length) return; const extra = new Set(full.filter((v) => !x.ids.includes(v))); if (i < limit) L.filled.push([i + 1, x.r.reference, x.ids.length, full.length]); x.ids = full; x.full = info;
    rows.forEach((y, j) => { if (j === i || dead.has(j)) return; const hit = y.own.filter((v) => extra.has(v)); if (!hit.length) return;
      const tag = [i + 1, x.r.reference, j + 1, y.r.reference, kind(y.r), hit.length + '/' + y.own.length];
      if (j < i) { if (i < limit) L.dupAbove.push(tag); return; }
      if (hit.length < y.own.length) { if (i < limit && j < limit) L.partial.push(tag); return; }
      dead.add(j); if (i < limit && j < limit) L.droppedBelow.push(tag); }); });
  return rows.map((x, i) => ({ x, i })).filter(({ i }) => !dead.has(i)).map(({ x }) => { const { __span, ...r } = x.r; return x.full ? { ...r, reference: r.reference.replace(/:\\d+(-\\d+)?$/, ':' + (x.full.startVerseId % 1000) + '-' + (x.full.endVerseId % 1000)), __ids: x.ids } : r; });
}, enumerable: false });
"""
open(p,'w').write(s)
