#!/usr/bin/env python3
"""t2x1: reproducible draw of held-out T2X candidate seeds. usage: drawSeeds.py [N=40] -> one seed per line.
random.Random(20261126).randint(1, 9999); skips Brain seeds (seed % 49 in {26, 33}), duplicates and every seed already in the T2 corpus (t2n on.seeds / off.seeds)."""
import random, sys
T2 = {int(x) for x in "2 6 165 499 830 1028 1415 1914 2230 2741 3158 3738 4235 4686 5063 5569 6079 6912 7295 8108 8612 97 310 319 648 6568 7682".split()}
n = int(sys.argv[1]) if len(sys.argv) > 1 else 40
r = random.Random(20261126); out = []
while len(out) < n:
    s = r.randint(1, 9999)
    if s % 49 in (26, 33) or s in T2 or s in out: continue
    out.append(s)
print("\n".join(map(str, out)))
