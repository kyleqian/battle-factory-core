#!/usr/bin/env python3
"""t2k15: dump every owned window (t2k10 classes.windows) of one scored corpus as JSON, with the mass chained behind it (big3's tail).
usage: T2K4_DIR=.integration/evidence/t2k15/an-NAME dump.py OUT.json"""
import json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 't2k10'))
import classes as C
out = []
for sc in ('on', 'off'):
    W = C.windows(sc)
    for i, w in enumerate(W):
        if w['cls'] == '00 exact-start':
            continue
        tail = 0; cum = w['prev'] + w['step']; j = i + 1
        while cum != 0 and j < len(W) and W[j]['si'] == w['si'] and W[j]['seed'] == w['seed']:
            tail += W[j]['mass']; cum = W[j]['prev'] + W[j]['step']; j += 1
        out.append(dict(sc=sc, seed=w['seed'], d=w['d'], cause=w['cause'], step=w['step'], prev=w['prev'], rows=w['rows'],
                        mass=w['mass'], tail=tail, cls=w['cls'], prevc=w['prevc'], ecmd=w['ecmd'], mv=str(w['mv'])))
json.dump(out, open(sys.argv[1], 'w'))
print(len(out), 'windows')
