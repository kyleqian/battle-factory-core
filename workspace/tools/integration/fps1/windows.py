#!/usr/bin/env python3
"""fps1: every engine Focus Punch pre-pass (FOCUS_PUNCH_SETUP general-animation) of a cmdtrace T2 dir (cmd.sh output) with its decision, commit-relative frame, side, predecessor command kinds and the next command.
usage: windows.py DIR(c/) SCENE"""
import json, sys, glob, re
d, sc = sys.argv[1], sys.argv[2]
for f in sorted(glob.glob(f"{d}/*-{sc}.engine.json"), key=lambda p: int(re.search(r"/(\d+)-", p).group(1))):
    seed = re.search(r"/(\d+)-", f).group(1)
    e = json.load(open(f)); cm = e.get("cmds") or []
    dec = [x for x in e["decisions"] if x.get("commitFrame") is not None]
    for i, c in enumerate(cm):
        if c[3] != "general-animation" or c[9] != "FOCUS_PUNCH_SETUP": continue
        k = max(j for j, x in enumerate(dec) if x["commitFrame"] <= c[0] + 10) if any(x["commitFrame"] <= c[0] + 10 for x in dec) else -1
        cf = dec[k]["commitFrame"] if k >= 0 else None
        prev = [f"{x[3]}@{x[0]-(cf or 0)}" for x in cm[max(0, i-4):i-1]]
        nxt = [f"{x[3]}@{x[0]-(cf or 0)}" for x in cm[i+1:i+4]]
        print(seed, "d%d" % k, dec[k]["kind"] if k >= 0 else "-", "empty@%d" % (cm[i-1][0] - cf) if cf is not None else "", "gen@%d" % (c[0] - cf), "side b%s" % c[4], "|", ",".join(prev), "||", ",".join(nxt))
