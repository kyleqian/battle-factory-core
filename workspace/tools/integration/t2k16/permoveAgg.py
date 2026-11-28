#!/usr/bin/env python3
"""t2k16: pool t2k11/permove.py outputs across corpora. usage: permoveAgg.py DIR SCENE [MINCORPORA=2] [TOP=30]  (reads DIR/permove-<corpus>-SCENE.txt)
Per (class, cause): own mass, windows, constgain summed, and per-corpus 'mode xN/M' (the clean windows' modal step); ranked by constgain among causes seen in >= MINCORPORA corpora."""
import collections, glob, re, sys
D, SC = sys.argv[1], sys.argv[2]; MINC = int(sys.argv[3]) if len(sys.argv) > 3 else 2; TOP = int(sys.argv[4]) if len(sys.argv) > 4 else 30
G = collections.defaultdict(lambda: {'mass': 0, 'win': 0, 'gain': 0, 'per': {}})
for f in sorted(glob.glob(f'{D}/permove-*-{SC}.txt')):
    n = re.search(r'permove-(\w+)-', f).group(1)
    for ln in open(f):
        m = re.match(r'\s*(\d+) (\d\d\w?) (\S+)\s+win\s+(\d+) clean\s+(\d+) mode ([+-]\d+) x(\d+)/(\d+) constgain\s+(\d+)', ln)
        if not m: continue
        g = G[(m.group(2), m.group(3))]
        g['mass'] += int(m.group(1)); g['win'] += int(m.group(4)); g['gain'] += int(m.group(9))
        g['per'][n] = f"{m.group(6)} x{m.group(7)}/{m.group(8)} g{m.group(9)}"
for k, g in sorted(G.items(), key=lambda kv: -kv[1]['gain']):
    if len(g['per']) < MINC: continue
    TOP -= 1
    if TOP < 0: break
    print(f"gain {g['gain']:4d} mass {g['mass']:4d} win {g['win']:3d} {k[0]} {k[1]:34s} " + '  '.join(f'{n}:{v}' for n, v in g['per'].items()))
