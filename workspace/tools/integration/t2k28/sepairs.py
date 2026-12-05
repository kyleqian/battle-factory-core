#!/usr/bin/env python3
"""t2k28: list the SE rows of one probe cmp.txt as ROM/ENG pairs with the ROM script label that precedes the ROM SE row, and the engine cmd that precedes the ENG SE row.
usage: sepairs.py CMP.TXT [MAXROWS=40] [--all]   (prints only unequal pairs unless --all; frames are cmp.txt frames from the commit)"""
import re, sys
f = sys.argv[1]; mx = int(sys.argv[2]) if len(sys.argv) > 2 and sys.argv[2].isdigit() else 40; ALL = "--all" in sys.argv
rows = []
for ln in open(f):
    m = re.match(r"\s*(-?\d+) (ROM|ENG)\s+(.*)", ln)
    if m: rows.append((int(m[1]), m[2], m[3].rstrip()))
lab = {"ROM": "", "ENG": ""}; rom, eng = [], []
for fr, w, t in rows:
    if t.startswith("SE "):
        n = int(t.split()[1]); (rom if w == "ROM" else eng).append((fr, n, lab[w]))
    elif w == "ROM":
        m = re.match(r"(\S+) ex\d", t)
        if m and m[1] != "0x0": lab["ROM"] = m[1]
    else:
        m = re.match(r"cmd (\S+) (\S+)", t)
        if m: lab["ENG"] = f"cmd{m[1]} {m[2]}"
# greedy pair by SE number order
out, j = [], 0
used = set()
for fr, n, l in rom:
    k = next((i for i, (f2, n2, _) in enumerate(eng) if i not in used and n2 == n), None)
    if k is None: out.append((fr, n, l, None, None)); continue
    used.add(k); out.append((fr, n, l, eng[k][0], eng[k][2]))
c = 0
for fr, n, l, fe, le in out:
    d = None if fe is None else fe - fr
    if ALL or d != 0:
        print(f"SE{n:4d} rom {fr:6d} {l:44s} eng {fe} {le} delta {d}"); c += 1
        if c >= mx: break
