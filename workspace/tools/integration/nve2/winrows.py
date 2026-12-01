#!/usr/bin/env python3
"""nve2: per-window aligned sound rows. usage: winrows.py RESCORE_DIR SEED SCENE D   (RESCORE_DIR holds SEED-SCENE.{engine,drive,snd}.json; prints res D engine vs ROM rows as 'id eng rom eng-rom', relative to the commit)"""
import difflib, json, sys
sys.path.insert(0, __file__.rsplit("/", 3)[0] + "/audio")
from soundScoreboard import pick, KINDS  # noqa: E402
from soundSegmentDiff import segments  # noqa: E402
d, seed, scene, k = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4])
L = lambda s: json.load(open(f"{d}/{seed}-{scene}.{s}.json"))
engine, drive, rom = L("engine"), L("drive"), L("snd")
ea = [{"menuOpenFrame": x["menuOpenFrame"], "commitFrame": x["commitFrame"]} for x in engine["decisions"] if x["commitFrame"] is not None]
ra = drive["drive"]["anchors"]; n = min(len(ea), len(ra))
er = [(r[0], r[1], r[2], r[3]) for r in engine["sound"]]; rr = [(e["frame"], e["kind"], e["id"], e["pan"]) for e in rom["events"]]
ee = max([r[0] for r in er] + [a["commitFrame"] for a in ea]) + 1; re_ = max([r[0] for r in rr] + [a["commitFrame"] for a in ra]) + 1
for (name, elo, ehi), (_, rlo, rhi) in zip(segments(ea[:n], ee), segments(ra[:n], re_)):
    if name != f"res{k}": continue
    e, r = pick(er, elo, ehi), pick(rr, rlo, rhi)
    sm = difflib.SequenceMatcher(None, [x[1:] for x in e], [x[1:] for x in r], autojunk=False)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            for i, j in zip(range(i1, i2), range(j1, j2)): print(f"{e[i][1]}:{e[i][2]:<4} eng {e[i][0]:5d} rom {r[j][0]:5d} {e[i][0]-r[j][0]:+d}")
        else:
            for j in range(j1, j2): print(f"MISSING {r[j][1]}:{r[j][2]} rom {r[j][0]}")
            for i in range(i1, i2): print(f"EXTRA   {e[i][1]}:{e[i][2]} eng {e[i][0]}")
