#!/usr/bin/env python3
"""t2d1: name probe windows by the ROM script label of the rows where the ROM / ENG offset CHANGES (a carried offset is not a step).
usage: labels.py CMP.TXT [MINSTEP=3] [MAXROWS=6]  -> one line per SE row whose delta (ENG - ROM frame) differs from the previous paired row's delta by >= MINSTEP (rows at frame < 0 are the previous text print, skipped).
Pairing as t2k28/sepairs.py (greedy by SE id); the label is the ROM script label (NAME+0xN) that precedes the ROM SE row; 'start delta' = the first paired row's delta."""
import re, sys
f = sys.argv[1]; mn = int(sys.argv[2]) if len(sys.argv) > 2 else 3; mx = int(sys.argv[3]) if len(sys.argv) > 3 else 6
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
used = set(); prev = 0; out = []
for fr, n, l in rom:
    if fr < 0: continue
    k = next((i for i, (f2, n2, _) in enumerate(eng) if i not in used and n2 == n and f2 >= 0), None)
    if k is None: continue
    used.add(k); d = eng[k][0] - fr
    if abs(d - prev) >= mn:
        out.append(f"SE{n} rom{fr} {l} | {eng[k][2]} delta {prev:+d}->{d:+d} (step {d-prev:+d})")
    prev = d
chain = []  # ROM script labels (deduped consecutive, frame >= 0) before the first changed row
first_fr = None
if out:
    first_fr = int(re.search(r" rom(-?\d+) ", out[0])[1])
    for fr, w, t in rows:
        if w != "ROM" or fr < 0 or fr > first_fr: continue
        m = re.match(r"(\S+) ex\d", t)
        if m and m[1] != "0x0" and (not chain or chain[-1] != m[1].split("+")[0]): chain.append(m[1].split("+")[0])
if chain: print("   chain: " + " > ".join(chain[-6:]))
for o in out[:mx]: print("   " + o)
if not out: print("   (no row changes the offset by >= %d)" % mn)
