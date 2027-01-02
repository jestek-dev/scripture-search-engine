import { DatabaseSync } from 'node:sqlite';
export const OSIS = 'Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Prov Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal Matt Mark Luke John Acts Rom 1Cor 2Cor Gal Eph Phil Col 1Thess 2Thess 1Tim 2Tim Titus Phlm Heb Jas 1Pet 2Pet 1John 2John 3John Jude Rev'.split(' ');
export async function open(dbPath, enginePath, opts) { const { createEngine } = await import(enginePath); const db = new DatabaseSync(dbPath, { readOnly: true }); const port = { async execute(q, p = []) { return { rows: db.prepare(q).all(...p) }; }, async close() {} }; return { db, engine: await createEngine(port, opts) }; }
export const ids = (x) => new Set((x.verses?.length ? x.verses : [x]).map(v => +String(v.targetId).split(':')[1]));
export const osisId = (s) => { const [b, c, v] = s.split('.'); const i = OSIS.indexOf(b); return i < 0 ? null : (i + 1) * 1e6 + (+c) * 1e3 + (+v || 1); };
