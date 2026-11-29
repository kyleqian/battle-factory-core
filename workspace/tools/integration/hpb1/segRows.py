#!/usr/bin/env python3
"""hpb1: per-segment ROM vs engine sound rows of one scored seed (soundScoreboard's segments / matching), for the decisions given.
usage: segRows.py DIR SEED on|off K [K...]   (DIR holds <seed>-<scene>.{engine,drive,snd}.json; prints segment res K, the same segment frame base as the scoreboard)"""
import difflib, json, sys
sys.path.insert(0, __file__.rsplit("/", 3)[0] + "/audio")
import soundScoreboard as sb

d, seed, scene, *ks = sys.argv[1:]
engine = json.load(open(f"{d}/{seed}-{scene}.engine.json")); drive = json.load(open(f"{d}/{seed}-{scene}.drive.json")); rom = json.load(open(f"{d}/{seed}-{scene}.snd.json"))
eng_a = [{"menuOpenFrame": x["menuOpenFrame"], "commitFrame": x["commitFrame"]} for x in engine["decisions"] if x["commitFrame"] is not None]
rom_a = drive["drive"]["anchors"]
n = min(len(eng_a), len(rom_a))
e_rows = [(r[0], r[1], r[2], r[3]) for r in engine["sound"]]
r_rows = [(e["frame"], e["kind"], e["id"], e["pan"]) for e in rom["events"]]
e_end = max([r[0] for r in e_rows] + [a["commitFrame"] for a in eng_a]) + 1
r_end = max([r[0] for r in r_rows] + [a["commitFrame"] for a in rom_a]) + 1
segs = list(zip(sb.segments(eng_a[:n], e_end), sb.segments(rom_a[:n], r_end)))
for (name, elo, ehi), (_, rlo, rhi) in segs:
    if not any(name == f"res{k}" or name.endswith(f"{k}") and name.startswith("res") for k in ks):
        continue
    e, r = sb.pick(e_rows, elo, ehi), sb.pick(r_rows, rlo, rhi)
    sm = difflib.SequenceMatcher(None, [x[1:] for x in e], [x[1:] for x in r], autojunk=False)
    print(f"== {name} eng {elo}..{ehi} rom {rlo}..{rhi}")
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            for i, j in zip(range(i1, i2), range(j1, j2)):
                print(f"  {e[i][1]} {e[i][2]:>4}  ROM {r[j][0]:>5} ENG {e[i][0]:>5}  {e[i][0]-r[j][0]:+d}")
        else:
            print("  DIFF", tag, e[i1:i2], r[j1:j2])
