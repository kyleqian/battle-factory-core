#!/usr/bin/env python3
"""t2k17: totals table from DIR/<corpus>-{on,off}-scoreboard.txt next to the t2t1 table (1) numbers. usage: totals.py DIR"""
import re, sys
D = sys.argv[1]
SEEDS = {"t2": "25 / 24", "t2x": 12, "t2y": 12, "t2z": 12, "t2w": 12, "t2v": 12, "t2u": 12, "t2t": 12}
OLD = {  # t2t1 table (1), dde454923: exact offset mass
 ("t2","on"):(4663,1214,1737),("t2","off"):(956,177,298),("t2x","on"):(2060,631,1048),("t2x","off"):(388,118,294),
 ("t2y","on"):(2064,510,839),("t2y","off"):(385,77,143),("t2z","on"):(2360,658,1250),("t2z","off"):(468,84,179),
 ("t2w","on"):(2947,1245,2347),("t2w","off"):(511,118,220),("t2v","on"):(1917,887,2182),("t2v","off"):(436,106,961),
 ("t2u","on"):(1407,429,929),("t2u","off"):(350,73,232),("t2t","on"):(1788,445,1510),("t2t","off"):(434,70,420)}
tot = {}
print("| corpus (seeds) | scene | exact | offset | missing | extra | mass | matched | mass/matched | t2t1 exact / offset / mass | d mass |")
print("|---|---|---:|---:|---:|---:|---:|---:|---:|---|---:|")
for c in SEEDS:
    for sc in ("on", "off"):
        t = [l for l in open(f"{D}/{c}-{sc}-scoreboard.txt") if l.startswith("TOTAL")][0].split()[1:]
        e, o, mi, ex, m = map(int, t[:5]); mt = e + o; ol = OLD[(c, sc)]
        print(f"| {c.upper()} ({SEEDS[c]}) | {sc.upper()} | {e:,} | {o:,} | {mi} | {ex} | {m:,} | {mt:,} | {m/mt:.2f} | {ol[0]:,} / {ol[1]:,} / {ol[2]:,} | {m-ol[2]:+d} |")
        for k, v in zip(("e", "o", "mi", "ex", "m", "mt", "old"), (e, o, mi, ex, m, mt, ol[2])):
            tot.setdefault((sc, c == "t2t", k), 0); tot[(sc, c == "t2t", k)] += v
for sc in ("on", "off"):
    g = lambda k, t: tot[(sc, t, k)]
    print(f"| **7 tuning corpora (no T2T)** | {sc.upper()} | {g('e',False):,} | {g('o',False):,} | {g('mi',False)} | {g('ex',False)} | {g('m',False):,} | {g('mt',False):,} | {g('m',False)/g('mt',False):.2f} | | {g('m',False)-g('old',False):+d} |")
