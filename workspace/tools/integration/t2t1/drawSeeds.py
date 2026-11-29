#!/usr/bin/env python3
"""t2t1: reproducible draw of held-out T2T candidate seeds. usage: drawSeeds.py [N=60] -> one seed per line.
random.Random(20261204).randint(1, 9999); skips Brain seeds (seed % 49 in {26, 33}), duplicates, every T2 seed (t2n on.seeds / off.seeds), every T2X seed (t2x1 corpus) and every T2Y seed (t2y1 corpus) every T2Z seed (t2z1 corpus) and every T2W seed (t2w1 corpus incl. the spare 7441) and every T2V seed (t2v1 corpus) and every T2U seed (t2u1 corpus)."""
import random, sys
T2 = {int(x) for x in "2 6 165 499 830 1028 1415 1914 2230 2741 3158 3738 4235 4686 5063 5569 6079 6912 7295 8108 8612 97 310 319 648 6568 7682".split()}
T2X = {7778, 7289, 520, 1328, 4774, 5321, 3686, 4827, 1706, 6687, 5654, 4037}
T2Y = {605, 9709, 4287, 4954, 8865, 2411, 2736, 4650, 6449, 3887, 4392, 1418}
T2W = {2324, 4083, 2440, 3828, 3165, 2705, 1108, 1397, 3762, 2299, 5281, 627, 7441}
T2V = {2746, 9995, 5090, 192, 2174, 8296, 3878, 8955, 3871, 140, 4941, 7770}
T2U = {2058, 733, 2865, 5084, 4441, 5069, 1403, 8905, 5959, 2142, 1532, 8788}
T2Z = {235, 932, 1564, 1571, 1877, 3815, 5877, 5897, 6395, 6454, 7552, 8986}
n = int(sys.argv[1]) if len(sys.argv) > 1 else 60
r = random.Random(20261204); out = []
while len(out) < n:
    s = r.randint(1, 9999)
    if s % 49 in (26, 33) or s in T2 or s in T2X or s in T2Y or s in T2Z or s in T2W or s in T2V or s in T2U or s in out: continue
    out.append(s)
print("\n".join(map(str, out)))
