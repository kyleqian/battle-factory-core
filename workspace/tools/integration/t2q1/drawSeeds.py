#!/usr/bin/env python3
"""t2q1: reproducible draw of the 16 held-out T2Q candidate seeds. usage: drawSeeds.py [N=60] -> one seed per line.
random.Random(20261208).randint(1, 9999); skips Brain seeds (seed % 49 in {26, 33}), duplicates and every seed of T2 / T2X / T2Y / T2Z / T2W (incl. the spare 7441) / T2V / T2U / T2T / T2S / T2P (7640) / T2R (the 11 kept t2r1 seeds + the 12 t2r2 seeds + the 12 t2r1 originals incl. 7640)."""
import random, sys
T2 = {int(x) for x in "2 6 165 499 830 1028 1415 1914 2230 2741 3158 3738 4235 4686 5063 5569 6079 6912 7295 8108 8612 97 310 319 648 6568 7682".split()}
T2X = {7778, 7289, 520, 1328, 4774, 5321, 3686, 4827, 1706, 6687, 5654, 4037}
T2Y = {605, 9709, 4287, 4954, 8865, 2411, 2736, 4650, 6449, 3887, 4392, 1418}
T2W = {2324, 4083, 2440, 3828, 3165, 2705, 1108, 1397, 3762, 2299, 5281, 627, 7441}
T2V = {2746, 9995, 5090, 192, 2174, 8296, 3878, 8955, 3871, 140, 4941, 7770}
T2U = {2058, 733, 2865, 5084, 4441, 5069, 1403, 8905, 5959, 2142, 1532, 8788}
T2Z = {235, 932, 1564, 1571, 1877, 3815, 5877, 5897, 6395, 6454, 7552, 8986}
T2S = {237, 6683, 372, 311, 6446, 7256, 9289, 1737, 8590, 9113, 1242, 4260}
T2T = {8033, 129, 5779, 1358, 3345, 2825, 1641, 8651, 9180, 3338, 6096, 2882}
T2R = {9743, 1142, 4444, 5211, 8922, 5706, 6359, 4018, 384, 7443, 5049, 7640, 2540, 1673, 2369, 2341, 5387, 5089, 4906, 1374, 408, 1333, 9949, 9708}
SKIP = T2R | T2 | T2X | T2Y | T2Z | T2W | T2V | T2U | T2T | T2S
n = int(sys.argv[1]) if len(sys.argv) > 1 else 60
r = random.Random(20261208); out = []
while len(out) < n:
    s = r.randint(1, 9999)
    if s % 49 in (26, 33) or s in SKIP or s in out: continue
    out.append(s)
print("\n".join(map(str, out)))
