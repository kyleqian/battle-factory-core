#!/usr/bin/env python3
"""t2k16: print the matched rows (t2k4 steps) of one decision's segment. usage: rows.py CORPUS SCENE SEED DECISION  (reads .integration/evidence/t2k16/an-CORPUS)"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 't2k10'))
n, sc, seed, dec = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
os.environ['T2K4_DIR'] = f'.integration/evidence/t2k16/an-{n}'
import classes as C
si = {w['si'] for w in C.windows(sc) if w['seed'] == seed and w['d'] == dec}
for r in C.steps(sc):
    if r['seed'] == seed and r['si'] in si:
        print(f"rf{r['rf']} ef{r['ef']} rel{r['rel']} {r['kind']}{r['sid']} {r['fam']} mv{r['mv']} off{r['off']:+d} step{r['step']:+d} prev{r['prev']:+d} {r['prevc']} -> {r['ecmd']}")
