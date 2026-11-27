#!/usr/bin/env python3
"""t2k15: every matched row's (scene, seed, cause, step) of one scored corpus, so a per-cause constant can be priced against the rows that are already exact (step 0).
usage: T2K4_DIR=.integration/evidence/t2k15/an-NAME dumprows.py OUT.json"""
import json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 't2k10'))
import classes as C
out = []
for sc in ('on', 'off'):
    for r in C.steps(sc):
        out.append((sc, r['seed'], C.cause(r, sc), r['step'], r['off'], r['si']))
json.dump(out, open(sys.argv[1], 'w'))
print(len(out), 'rows')
