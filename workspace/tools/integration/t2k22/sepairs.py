#!/usr/bin/env python3
"""t2k22: pair ROM / ENG sound rows of a probe .cmp.txt by (id, occurrence) and print the engine-minus-ROM delta, plus the ROM script labels. usage: sepairs.py CMP [LO HI] [--labels]"""
import re, sys, collections
a = [x for x in sys.argv[1:] if not x.startswith("--")]; lo = int(a[1]) if len(a) > 1 else -10**9; hi = int(a[2]) if len(a) > 2 else 10**9
R, E = collections.defaultdict(list), collections.defaultdict(list)
for ln in open(a[0]):
    m = re.match(r"\s*(-?\d+) (ROM|ENG)\s+SE (\d+)", ln)
    if m and lo <= int(m[1]) <= hi and m[3] != "5": (R if m[2] == "ROM" else E)[m[3]].append(int(m[1]))
out = []
for k in set(R) | set(E):
    for i in range(max(len(R[k]), len(E[k]))):
        r = R[k][i] if i < len(R[k]) else None; e = E[k][i] if i < len(E[k]) else None
        out.append((r if r is not None else e, k, r, e, (e - r) if r is not None and e is not None else None))
for t, k, r, e, d in sorted(out, key=lambda x: (x[0], x[1])): print(f"SE{k:>4} rom {r} eng {e} d {d}")
if "--labels" in sys.argv:
    for ln in open(a[0]):
        m = re.match(r"\s*(-?\d+) ROM\s+(BattleScript_\S+) ex[01]", ln)
        if m and lo <= int(m[1]) <= hi: print(m[1], m[2])
