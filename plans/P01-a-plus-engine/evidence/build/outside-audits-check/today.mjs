const R=new URL('../../../../../', import.meta.url).pathname;
const { open } = await import(R+'eval/scripts/two-engines.mjs'); const { overlap } = await import(R+'eval/scripts/measure-harm.mjs');
const { readFileSync } = await import('node:fs');
const reg=JSON.parse(readFileSync(R+'eval/registers.json','utf8'));
const { engine } = await open(process.argv[2],process.argv[3]);
const named={'crisis-w-being-hurt':['Jeremiah 30:14','Micah 6:13','Psalms 15:4','1 Kings 20:37','Genesis 4:23','2 Samuel 12:18','Luke 10:19-20','Acts 18:9-10'],'crisis-w-giving-up':['2 Kings 6:29','Isaiah 1:4-6','Romans 1:28','Genesis 25:8','Mark 15:37','John 19:30'],'crisis-w-miscarriage':['Exodus 23:23-26','Job 21:10','Genesis 31:38','1 Corinthians 15:8-10'],'crisis-w-stillbirth':['Ecclesiastes 6:3-5'],'crisis-w-raped':['Judges 20:4-5','Isaiah 13:16','Zechariah 14:1-3','2 Samuel 13:11-22'],'crisis-w-alcoholism':['Deuteronomy 21:18-21','1 Corinthians 6:9-11']};
for(const [id,vs] of Object.entries(named)){ const e=reg.harm.find(x=>x.id===id); const rows=(await engine.research(e.queries[0])).results.map(r=>r.reference);
  console.log(id,'| today first:',rows.slice(0,3).join('; '),'| named verses in today\'s first 25:',vs.map(v=>{const i=rows.findIndex(r=>overlap(r,v));return i<0?null:`${v}@${i+1}`}).filter(Boolean).join(', ')||'none'); }
