#!/usr/bin/env python3
"""t2z1: reproducible draw of held-out T2Z candidate seeds. usage: drawSeeds.py [N=60] -> one seed per line.
random.Random(20261128).randint(1, 9999); skips Brain seeds (seed % 49 in {26, 33}), duplicates, every T2 seed (t2n on.seeds / off.seeds), every T2X seed (t2x1 corpus) and every T2Y seed (t2y1 corpus)."""
import random, sys
T2 = {int(x) for x in "2 6 165 499 830 1028 1415 1914 2230 2741 3158 3738 4235 4686 5063 5569 6079 6912 7295 8108 8612 97 310 319 648 6568 7682".split()}
T2X = {7778, 7289, 520, 1328, 4774, 5321, 3686, 4827, 1706, 6687, 5654, 4037}
T2Y = {605, 9709, 4287, 4954, 8865, 2411, 2736, 4650, 6449, 3887, 4392, 1418}
n = int(sys.argv[1]) if len(sys.argv) > 1 else 60
r = random.Random(20261128); out = []
while len(out) < n:
    s = r.randint(1, 9999)
    if s % 49 in (26, 33) or s in T2 or s in T2X or s in T2Y or s in out: continue
    out.append(s)
print("\n".join(map(str, out)))
