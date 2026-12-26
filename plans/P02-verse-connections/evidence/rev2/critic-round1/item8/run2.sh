cd /home/user/scripture-search-engine
python3 plans/P02-verse-connections/evidence/rev2/make-scratch-engines.py engine/dist /tmp/critic-item8/scratch
ls /tmp/critic-item8/scratch; grep -rn "ZS\|globalThis\|process.env" /tmp/critic-item8/scratch/hooked --include=*.js | head
