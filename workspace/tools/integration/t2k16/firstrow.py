#!/usr/bin/env python3
"""t2k16: step distribution of the FIRST row of every run of a given SE id (all matched rows, exact ones included), per corpus and context, to price a constant for a candidate mechanism.
usage: firstrow.py SCENE SID ROOT CORPUS...   (ROOT/an-CORPUS = T2K4_DIR). A run = consecutive rows (same seed / segment) with that sid; key = (mv != 0, ecmd, previous-command kind, previous cause) -> {step: n}, plus the corpora / windows."""
import collections, importlib, os, sys
sc, sid, root, names = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4:]
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 't2k10'))
import classes as C
G = collections.defaultdict(lambda: collections.defaultdict(list))
for n in names:
    os.environ['T2K4_DIR'] = os.path.join(root, 'an-' + n); importlib.reload(C)
    last = {}
    dmap = {(w['seed'], w['si']): w['d'] for w in C.windows(sc)}
    for r in C.steps(sc):
        k = (r['seed'], r['si'])
        if r['sid'] == sid and last.get(k) != sid:
            pk = r['prevc'].split(':')[0] if r['prevc'] else ''
            G[(r['mv'] != 0, r['ecmd'], pk)][r['step']].append(f"{n}:s{r['seed']}d{dmap.get(k, '?')}")
        last[k] = r['sid']
for key, d in sorted(G.items(), key=lambda kv: -sum(len(v) for v in kv[1].values())):
    tot = sum(len(v) for v in d.values())
    print(f"{key} n={tot} " + ' '.join(f"{s:+d}x{len(v)}" for s, v in sorted(d.items())))
    for s, v in sorted(d.items()):
        if abs(s) >= 3: print(f"     {s:+d}: {' '.join(v)}")
