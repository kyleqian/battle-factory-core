#!/usr/bin/env python3
"""eqd1: first matched row delta of each action that follows PREV-move, tallied by delta. usage: firstRow.py SCENE PREV DIR[:name] ..."""
import glob, sys, collections
sys.path.insert(0, "tools/integration/eqd1")
import afterMove as A
sc, pv = sys.argv[1], int(sys.argv[2])
tally = collections.defaultdict(list)
for dn in sys.argv[3:]:
    for p in sorted(glob.glob(f"{dn}/*-{sc}.snd.json")):
        seed = int(p.rsplit('/', 1)[1].split('-')[0])
        try: rs = A.rows(dn, seed, sc)
        except Exception: continue
        seen = set()
        for r in rs:
            key = (r["w"], r["mv"], r["rf"] // 300)
            if r["prev"] == pv and r["mv"] and (r["w"], r["mv"]) not in seen:
                seen.add((r["w"], r["mv"]))
                tally[r["d"]].append((dn.rsplit('/', 1)[1], seed, r["w"], r["mv"], r["kind"][:2] + str(r["sid"])))
for d, l in sorted(tally.items()):
    print(d, len(l), l[:8] if d else "")
