#!/usr/bin/env python3
"""t2u1: shared |step| >= 3 windows across corpora. usage: cross.py EVIDENCE_DIR [MIN_CORPORA=2] -> per (scene, cause): corpora, windows, own mass, steps, from the big3-<corpus>.txt files (t2k14/big3.py)."""
import re, sys, glob, os, collections
E = sys.argv[1]; MINC = int(sys.argv[2]) if len(sys.argv) > 2 else 2
G = collections.defaultdict(lambda: collections.defaultdict(list))
for f in sorted(glob.glob(f"{E}/big3-*.txt")):
    c = os.path.basename(f)[5:-4]
    for ln in open(f):
        m = re.match(r"(on|off) s(\d+) d(\d+) (\S+) ([+-]?\d+) prev\S+ rows(\d+) own(\d+) tail(\d+)", ln)
        if m: G[(m[1], m[4])][c].append((int(m[5]), int(m[7]), int(m[8]), m[2]))
rows = []
for (sc, cause), per in G.items():
    if len(per) < MINC: continue
    w = [x for v in per.values() for x in v]
    rows.append((sum(x[1] + x[2] for x in w), sc, cause, sorted(per), len(w), sum(x[1] for x in w), sorted(collections.Counter(x[0] for x in w).items())))
for r in sorted(rows, reverse=True): print(f"{r[0]:5d} {r[1]:3s} {r[2]:32s} corpora={','.join(r[3])} win={r[4]} own={r[5]} steps={r[6]}")
