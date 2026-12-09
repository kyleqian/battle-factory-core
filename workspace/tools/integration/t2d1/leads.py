#!/usr/bin/env python3
"""t2d1: group firstrows2.py output into leads by the ROM script label (offset dropped) of the FIRST changed row.
usage: leads.py FIRSTROWS.txt [N=14] [--by-cause]  -> mass, decisions, corpora (recurrence), ROM rows (SE rom@label), first-row steps, causes; NO PROBE decisions are summed as unlabelled.
--by-cause also splits a label by the first window cause (the move) of the decision (HitFromAtkAnimation is the head of every damaging move)."""
import collections, re, sys
G = collections.defaultdict(lambda: dict(m=0, d=[], c=set(), rows=[], steps=[], cz=[])); nop = [0, 0]; tot = 0; BC = "--by-cause" in sys.argv
for ln in open(sys.argv[1]):
    p = [x.strip() for x in ln.rstrip("\n").split(" | ")]
    m = int(p[0]); tot += m
    if p[3].startswith("NO PROBE"): nop[0] += m; nop[1] += 1; continue
    c, s, d = p[1].split(); first = p[3] + " | " + p[4]; cz = p[6].replace("causes ", "")
    r = re.match(r"SE(\d+) rom(-?\d+)\s*(\S*)", first)
    if not r: nop[0] += m; nop[1] += 1; continue
    lab = r[3].split("+")[0] or "(no label)"
    if BC and lab == "BattleScript_HitFromAtkAnimation": lab += " / " + cz.split(",")[0]
    g = G[lab]; st = re.search(r"step ([+-]\d+)\)", first)
    g["m"] += m; g["d"].append(f"{c[2:]}:{s[1:]}d{d[1:]}({m})"); g["c"].add(c); g["rows"].append(f"SE{r[1]} rom{r[2]}@{r[3]}"); g["steps"].append(int(st[1]) if st else 0); g["cz"].append(cz.split(",")[0])
N = int(sys.argv[2]) if len(sys.argv) > 2 and sys.argv[2].isdigit() else 14
print(f"total {tot}; unlabelled (no probe) {nop[0]} in {nop[1]} decisions")
for lab, g in sorted(G.items(), key=lambda kv: -kv[1]["m"])[:N]:
    print(f"{g['m']:5d} {lab:48s} dec={len(g['d']):2d} corp={len(g['c'])} {'+'.join(sorted(x[2:] for x in g['c']))} steps={sorted(g['steps'])}\n        rows: {'; '.join(g['rows'][:5])}\n        dec: {' '.join(g['d'][:12])}\n        causes: {' '.join(g['cz'][:12])}")
