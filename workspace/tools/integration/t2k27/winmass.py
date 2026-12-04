#!/usr/bin/env python3
"""t2k27: paired-SE step summary of a probe cmp.txt (SE 5 menu rows excluded; pairs per SE id by occurrence, as t2q1/sepair.py). usage: winmass.py FILE [HI_FRAME=1e9]
Prints: the number of paired non-SE5 rows with step != 0, their sum |step|, and a step histogram (first rows only up to HI_FRAME on the ROM clock)."""
import collections, re, sys
f = sys.argv[1]; hi = int(sys.argv[2]) if len(sys.argv) > 2 else 10**9
rom = collections.defaultdict(list); eng = collections.defaultdict(list)
for l in open(f):
    m = re.match(r"\s*(-?\d+) (ROM|ENG)\s+SE (\d+)", l)
    if m and m[3] != "5": (rom if m[2] == "ROM" else eng)[m[3]].append(int(m[1]))
tot = 0; n = 0; hist = collections.Counter(); rows = []
for k, r in rom.items():
    for a, b in zip(r, eng.get(k, [])):
        if a > hi: continue
        s = b - a; hist[s] += 1
        if s: tot += abs(s); n += 1; rows.append((a, k, s))
print(f"{f.split('/')[-1]}: paired {sum(hist.values())}, nonzero {n}, sum|step| {tot}, hist {dict(sorted(hist.items()))}")
