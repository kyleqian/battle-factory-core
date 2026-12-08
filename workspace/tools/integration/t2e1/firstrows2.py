#!/usr/bin/env python3
"""t2e1: first changed row (labels.py) for every kept-window DECISION of a rank2 --dump table, scene by scene, from the newest probe cmp.txt of that (seed, scene, decision).
usage: firstrows2.py EVDIR SCENE [MINMASS=0] -> one line per decision: mass | corpus seed dN | window steps | first changed row | chain tail | cmp file. cmp files: EVDIR/an-CORPUS/p/SCENE first, then the older t2*1 probe dirs of the main checkout (an old cmp is flagged STALE when its first row step is not within 2 of any current window step of that decision)."""
import collections, glob, os, re, subprocess, sys
E, SC = sys.argv[1], sys.argv[2]; MM = int(sys.argv[3]) if len(sys.argv) > 3 else 0
M = "/srv/pokebench/pokeemerald-factory-core/workspace/.integration/evidence"
here = os.path.dirname(os.path.abspath(__file__))
dec = collections.defaultdict(lambda: [0, [], []])
for ln in open(f"{E}/dump-{SC}.txt"):
    w = ln.split(); k = (w[1], w[2], w[3]); dec[k][0] += int(w[0]); dec[k][1].append(int(w[5])); dec[k][2].append(w[4].replace('body:', ''))
for k, (m, steps, causes) in sorted(dec.items(), key=lambda kv: -kv[1][0]):
    if m < MM: continue
    c, s, d = k
    fs = sorted(glob.glob(f"{E}/an-{c}/p/{SC}/{s}-d{d}.cmp.txt"), key=os.path.getmtime)
    new = bool(fs)
    if not fs: fs = sorted(glob.glob(f"{M}/t2*1/an-*/p/{SC}/{s}-d{d}.cmp.txt"), key=os.path.getmtime)
    if not fs: print(f"{m:4d} | {c} s{s} d{d} | {steps} | NO PROBE | {",".join(causes)}"); continue
    out = subprocess.run([sys.executable, os.path.join(here, "labels.py"), fs[-1], "3", "3"], capture_output=True, text=True).stdout.splitlines()
    chain = next((l.strip()[7:] for l in out if l.strip().startswith("chain:")), "")
    rows = [l.strip() for l in out if "SE" in l and "step" in l]
    first = rows[0] if rows else "(none)"
    st = re.search(r"step ([+-]\d+)\)", first)
    stale = "" if new or not st or any(abs(int(st[1]) - x) <= 2 for x in steps) else " STALE?"
    print(f"{m:4d} | {c} s{s} d{d} | {steps} | {first}{stale} | chain: {' > '.join(chain.split(' > ')[-3:])} | causes {','.join(causes)} | {'NEW' if new else 'old'} {fs[-1].split('evidence/')[-1]}")
