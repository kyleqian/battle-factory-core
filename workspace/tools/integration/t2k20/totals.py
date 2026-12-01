#!/usr/bin/env python3
"""t2k20: totals table from DIR/<corpus>-{on,off}-scoreboard.txt next to the ddf067cca mass numbers. usage: totals.py DIR"""
import sys
D = sys.argv[1]
SEEDS = {"t2": "25 / 24", "t2x": 12, "t2y": 12, "t2z": 12, "t2w": 12, "t2v": 12, "t2u": 12, "t2t": 12, "t2s": 12}
OLD = {("t2","on"):1489,("t2","off"):235,("t2x","on"):803,("t2x","off"):262,("t2y","on"):718,("t2y","off"):116,("t2z","on"):891,("t2z","off"):149,
 ("t2w","on"):1286,("t2w","off"):140,("t2v","on"):1371,("t2v","off"):243,("t2u","on"):489,("t2u","off"):161,("t2t","on"):535,("t2t","off"):92,("t2s","on"):1724,("t2s","off"):271}
tot = {}
print("| corpus (seeds) | scene | exact | offset | missing | extra | mass | matched | mass/matched | ddf067cca mass | d mass vs ddf067cca |")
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
