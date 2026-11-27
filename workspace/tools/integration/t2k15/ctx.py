#!/usr/bin/env python3
"""t2k15: step distribution of the first row of each same-cause run per (scene, cause, ecmd, prevc), pooled over the corpus dirs given (exact rows included), to find contexts whose mode is a constant nonzero step.
usage: ctx.py [--min N] [--share P] EVIDENCE_DIR_ROOT NAME... (reads ROOT/an-NAME as T2K4_DIR; run from tools/integration/t2k10 via the wrapper below)"""
import collections, importlib, os, sys
args = sys.argv[1:]; mn = 8; share = 0.6
while args and args[0].startswith('--'):
    if args[0] == '--min': mn = int(args[1])
    if args[0] == '--share': share = float(args[1])
    args = args[2:]
root, names = args[0], args[1:]
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 't2k10'))
import classes as C
cnt = collections.defaultdict(lambda: collections.defaultdict(collections.Counter))
for n in names:
    os.environ['T2K4_DIR'] = os.path.join(root, 'an-' + n)
    importlib.reload(C)
    for sc in ('on', 'off'):
        last = {}
        for r in C.steps(sc):
            k = (r['seed'], r['si'])
            c = C.cause(r, sc)
            if last.get(k) != c:
                pk = r['prevc'].split(':')[0] if r['prevc'] else ''
                cnt[(sc, c, r['ecmd'], pk)][n][r['step']] += 1
            last[k] = c
rows = []
for key, per in cnt.items():
    tot = collections.Counter()
    for n, c in per.items(): tot.update(c)
    n_all = sum(tot.values())
    mode, mc = max(((s, v) for s, v in tot.items() if s != 0), key=lambda x: x[1], default=(0, 0))
    if mode == 0 or n_all < mn: continue
    corp = sum(1 for n, c in per.items() if c.get(mode))
    rows.append((mc * abs(mode) - (tot[0] * abs(mode)), key, n_all, tot[0], mode, mc, corp, dict(tot)))
rows.sort(reverse=True)
for gain, key, n_all, ex, mode, mc, corp, tot in rows[:60]:
    print(f"net {gain:5d} n {n_all:3d} exact {ex:3d} mode {mode:+d} x{mc:<3d} corpora {corp} {key}  {dict(sorted(tot.items()))}")
