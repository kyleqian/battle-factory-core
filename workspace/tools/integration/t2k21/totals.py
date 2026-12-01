#!/usr/bin/env python3
"""t2k21: totals table from DIR/<corpus>-{on,off}-scoreboard.txt next to the t2k20 mass numbers (ddf067cca + six recipes). usage: totals.py DIR"""
import sys
D = sys.argv[1]
SEEDS = {"t2": "25 / 24", "t2x": 12, "t2y": 12, "t2z": 12, "t2w": 12, "t2v": 12, "t2u": 12, "t2t": 12, "t2s": 12}
OLD = {("t2","on"):1417,("t2","off"):231,("t2x","on"):773,("t2x","off"):262,("t2y","on"):713,("t2y","off"):114,("t2z","on"):816,("t2z","off"):147,
 ("t2w","on"):1228,("t2w","off"):134,("t2v","on"):1326,("t2v","off"):241,("t2u","on"):482,("t2u","off"):157,("t2t","on"):432,("t2t","off"):92,("t2s","on"):1600,("t2s","off"):269}
tot = {}
print("| corpus (seeds) | scene | exact | offset | missing | extra | mass | matched | mass/matched | t2k20 mass | d mass vs t2k20 |")
print("|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|")
for c in SEEDS:
    for sc in ("on", "off"):
        t = [l for l in open(f"{D}/{c}-{sc}-scoreboard.txt") if l.startswith("TOTAL")][0].split()[1:]
        e, o, mi, ex, m = map(int, t[:5]); mt = e + o; ol = OLD[(c, sc)]
        print(f"| {c.upper()} ({SEEDS[c]}) | {sc.upper()} | {e:,} | {o:,} | {mi} | {ex} | {m:,} | {mt:,} | {m/mt:.2f} | {ol:,} | {m-ol:+d} |")
        for g in ("all", "no_t2s"):
            if g == "no_t2s" and c == "t2s": continue
            for k, v in zip(("e", "o", "mi", "ex", "m", "mt", "old"), (e, o, mi, ex, m, mt, ol)):
                tot[(g, sc, k)] = tot.get((g, sc, k), 0) + v
for g, name in (("no_t2s", "8 corpora (no T2S)"), ("all", "**9 corpora (T2S tuned)**")):
    for sc in ("on", "off"):
        gg = lambda k: tot[(g, sc, k)]
        print(f"| {name} | {sc.upper()} | {gg('e'):,} | {gg('o'):,} | {gg('mi')} | {gg('ex')} | {gg('m'):,} | {gg('mt'):,} | {gg('m')/gg('mt'):.2f} | {gg('old'):,} | {gg('m')-gg('old'):+d} |")
