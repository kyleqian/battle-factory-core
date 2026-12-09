#!/usr/bin/env python3
"""dig5: per window, the ENG - ROM offset of each SE row (ordered pairing per SE id) in the old cmp.txt and the new dN.txt; prints the first changed rows and the sum of |offset|.
usage: winSummary.py OLD.cmp.txt NEW.txt"""
import re
import sys
from collections import defaultdict


def offs(path):
    rom, eng = defaultdict(list), defaultdict(list)
    for line in open(path):
        m = re.match(r"\s*(-?\d+) (ROM|ENG)\s+SE (\d+)", line)
        if m:
            (rom if m.group(2) == "ROM" else eng)[int(m.group(3))].append(int(m.group(1)))
    out = []
    for i, r in rom.items():
        e = eng.get(i, [])
        for a, b in zip(r, e):
            out.append((a, i, b - a))
    return sorted(out)


old, new = offs(sys.argv[1]), offs(sys.argv[2])
f = lambda xs: " ".join(f"{a}:{i}:{d:+d}" for a, i, d in xs if abs(d) >= 3)[:400]
print(f"old sum|d|={sum(abs(d) for *_, d in old)} n={len(old)}  new sum|d|={sum(abs(d) for *_, d in new)} n={len(new)}")
print("  old>=3:", f(old))
print("  new>=3:", f(new))
