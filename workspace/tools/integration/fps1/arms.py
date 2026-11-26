#!/usr/bin/env python3
"""fps1: per Focus Punch pre-pass window of a T2 seed (ROM capture + engine cmdtrace in DIR = p/on), the first N print glyph frames, ROM (sTextPrinters[0] rising edge + 1) vs engine (message command start + leadFrames),
relative to each side's own decision commit (the A press), plus the ROM script label before the commit and the engine's previous command kinds.
usage: arms.py DIR SEED [N=4]"""
import json, sys
from pathlib import Path
d, seed = Path(sys.argv[1]), sys.argv[2]; N = int(sys.argv[3]) if len(sys.argv) > 3 else 4
eng = json.load(open(d / f"{seed}-on.eng-cmd.json")); rom = json.load(open(d / f"{seed}-on.rom.json"))
drv = json.load(open(d / f"{seed}-on.drive.json"))["drive"]["anchors"]
names = rom["names"]; rows = rom["rows"]
lo, hi = rows[0][0], rows[-1][0]
decs = [x for x in eng["decisions"] if x.get("commitFrame") is not None]
cm = eng["cmds"]
def label(r): return names.get(hex(r[1]), hex(r[1]))
for k, dec in enumerate(decs):
    if k >= len(drv): break
    ec, rc = dec["commitFrame"], drv[k]["commitFrame"]
    ne = decs[k + 1]["commitFrame"] if k + 1 < len(decs) else 10**9
    ecs = [c for c in cm if ec <= c[0] < ne]
    if not any(c[3] == "general-animation" and c[9] == "FOCUS_PUNCH_SETUP" for c in ecs[:6]): continue
    if not (lo <= rc <= hi): print(f"d{k}: ROM capture does not cover"); continue
    # ROM
    rn = drv[k + 1]["commitFrame"] if k + 1 < len(drv) else rows[-1][0]
    rr = [r for r in rows if rc - 60 <= r[0] < rn]
    glyph = []; prev = 0
    for r in rows:
        if r[0] >= rn: break
        if r[9] and not prev and r[0] >= rc: glyph.append(r[0] + 1 - rc)
        prev = r[9]
    pre = [label(r) for r in rows if rc - 60 <= r[0] < rc]
    pre = [x for i, x in enumerate(pre) if i == 0 or x != pre[i - 1]]
    eg = [c[0] + (c[7] or 0) - ec for c in ecs if c[3] == "message"]
    prevk = [f"{c[3]}@{c[0]-ec}" for c in cm if ec - 700 < c[0] < ec][-4:]
    n = min(N, len(glyph), len(eg))
    print(f"s{seed} d{k} ROM {glyph[:N]} ENG {eg[:N]} diff {[eg[i]-glyph[i] for i in range(n)]}  | before: ROM {pre[-2:]} ENG {prevk}")
