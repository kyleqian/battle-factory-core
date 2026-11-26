#!/usr/bin/env python3
"""fps1: per-decision-window sound mass of two scored dirs (t2sub.sh output), A (base) vs B (variant).
usage: winmass.py DIR_A DIR_B [SCENE=on] [--all]   (runs t2k4/attr.py's row alignment on each dir; prints windows whose mass differs, with the SE ids that moved)"""
import json, subprocess, sys, collections
a, b = sys.argv[1], sys.argv[2]; sc = sys.argv[3] if len(sys.argv) > 3 and not sys.argv[3].startswith("--") else "on"
def load(d):
    out = f"{d}/attr-{sc}.json"
    subprocess.run(["python3", "tools/integration/t2k4/attr.py", sc, d, d, out], check=True, stdout=subprocess.DEVNULL)
    m = collections.defaultdict(list)
    for r in json.load(open(out)):
        m[(r["seed"], r["si"])].append(r)
    return m
A, B = load(a), load(b)
tot = [0, 0]
for k in sorted(set(A) | set(B), key=lambda k: (int(k[0]), k[1])):
    ma = sum(abs(r["off"]) for r in A.get(k, []) if r["tag"] == "m"); mb = sum(abs(r["off"]) for r in B.get(k, []) if r["tag"] == "m")
    tot[0] += ma; tot[1] += mb
    if ma != mb or "--all" in sys.argv:
        ids = lambda m_: [(r["sid"], r["off"]) for r in m_.get(k, []) if r["tag"] == "m" and r["off"]][:8]
        print(f"s{k[0]} si{k[1]} {ma:4d} -> {mb:4d} ({mb-ma:+d}) | A {ids(A)} | B {ids(B)}")
print("TOTAL", tot)
