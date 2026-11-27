#!/usr/bin/env python3
"""t2k15: price a per-cause constant over the pooled corpora. usage: price.py DIR [TOP=30]
For each (scene, cause): rows, rows at step 0 (already exact, a constant would break them), modal nonzero step k, and the step-mass change if every row of the
cause moved by k: net = sum(|s| - |s - k|) over ALL rows of the cause (negative = the constant loses). Only the first row of a run of the same cause counts (a lead moves the run's later rows with it, their step stays 0)."""
import collections, json, sys
D = sys.argv[1]; TOP = int(sys.argv[2]) if len(sys.argv) > 2 else 30
NAMES = ['t2', 't2x', 't2y', 't2z', 't2w']
R = {n: json.load(open(f'{D}/rows-{n}.json')) for n in NAMES}
for sc in ('on', 'off'):
    G = collections.defaultdict(list)
    for n in NAMES:
        last = {}
        for s, seed, c, st, off, si in R[n]:
            if s != sc: continue
            if last.get((seed, si)) != c: G[c].append((n, st))
            last[(seed, si)] = c
    out = []
    for c, l in G.items():
        nz = collections.Counter(st for _, st in l if st)
        if not nz: continue
        k, kc = nz.most_common(1)[0]
        gain = sum(abs(st) - abs(st - k) for _, st in l)
        out.append((gain, c, len(l), sum(1 for _, st in l if st == 0), sum(abs(st) for _, st in l), k, kc, len({n for n, st in l if st == k})))
    out.sort(reverse=True)
    print(sc)
    for gain, c, n, z, sm, k, kc, nc in out[:TOP]:
        print(f"  net {gain:5} stepmass {sm:5} {c:32} rows {n:4} exact {z:4} mode {k:+d} x{kc} corpora-at-mode {nc}")
