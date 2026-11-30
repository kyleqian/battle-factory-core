#!/usr/bin/env python3
"""t2k18: totals table from DIR/<corpus>-{on,off}-scoreboard.txt next to the 81d098cff mass numbers. usage: totals.py DIR"""
import sys
D = sys.argv[1]
SEEDS = {"t2": "25 / 24", "t2x": 12, "t2y": 12, "t2z": 12, "t2w": 12, "t2v": 12, "t2u": 12, "t2t": 12, "t2s": 12}
OLD = {("t2","on"):1590,("t2","off"):250,("t2x","on"):935,("t2x","off"):290,("t2y","on"):744,("t2y","off"):143,("t2z","on"):1007,("t2z","off"):168,
 ("t2w","on"):2017,("t2w","off"):157,("t2v","on"):1792,("t2v","off"):275,("t2u","on"):541,("t2u","off"):199,("t2t","on"):587,("t2t","off"):117,("t2s","on"):1815,("t2s","off"):285}
tot = {}
print("| corpus (seeds) | scene | exact | offset | missing | extra | mass | matched | mass/matched | 81d098cff mass | d mass |")
print("|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|")
for c in SEEDS:
    for sc in ("on", "off"):
        t = [l for l in open(f"{D}/{c}-{sc}-scoreboard.txt") if l.startswith("TOTAL")][0].split()[1:]
        e, o, mi, ex, m = map(int, t[:5]); mt = e + o; ol = OLD[(c, sc)]
        print(f"| {c.upper()} ({SEEDS[c]}) | {sc.upper()} | {e:,} | {o:,} | {mi} | {ex} | {m:,} | {mt:,} | {m/mt:.2f} | {ol:,} | {m-ol:+d} |")
        if c != "t2s":
            for k, v in zip(("e", "o", "mi", "ex", "m", "mt", "old"), (e, o, mi, ex, m, mt, ol)):
                tot[(sc, k)] = tot.get((sc, k), 0) + v
for sc in ("on", "off"):
    g = lambda k: tot[(sc, k)]
    print(f"| **8 tuning corpora (no T2S)** | {sc.upper()} | {g('e'):,} | {g('o'):,} | {g('mi')} | {g('ex')} | {g('m'):,} | {g('mt'):,} | {g('m')/g('mt'):.2f} | {g('old'):,} | {g('m')-g('old'):+d} |")
