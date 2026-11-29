#!/usr/bin/env python3
"""lhp1: every matched faint SE 16 -> next SE 114 (send-in) pair of a rescored corpus dir, ENG span - ROM span.   usage: spanRows.py DIR on|off   (DIR holds <seed>-<scene>.{engine,drive,snd}.json)"""
import collections, difflib, glob, json, os, sys
sys.path.insert(0, __file__.rsplit("/", 3)[0] + "/audio")
import soundScoreboard as sb

d, scene = sys.argv[1:3]
hist = collections.Counter()
for path in sorted(glob.glob(f"{d}/*-{scene}.engine.json")):
    seed = os.path.basename(path).split("-")[0]
    try:
        engine = json.load(open(path)); drive = json.load(open(f"{d}/{seed}-{scene}.drive.json")); rom = json.load(open(f"{d}/{seed}-{scene}.snd.json"))
    except FileNotFoundError:
        continue
    eng_a = [{"menuOpenFrame": x["menuOpenFrame"], "commitFrame": x["commitFrame"]} for x in engine["decisions"] if x["commitFrame"] is not None]
    rom_a = drive["drive"]["anchors"]
    n = min(len(eng_a), len(rom_a))
    e_rows = [(r[0], r[1], r[2], r[3]) for r in engine["sound"]]
    r_rows = [(e["frame"], e["kind"], e["id"], e["pan"]) for e in rom["events"]]
    e_end = max([r[0] for r in e_rows] + [a["commitFrame"] for a in eng_a]) + 1
    r_end = max([r[0] for r in r_rows] + [a["commitFrame"] for a in rom_a]) + 1
    for (name, elo, ehi), (_, rlo, rhi) in zip(sb.segments(eng_a[:n], e_end), sb.segments(rom_a[:n], r_end)):
        e, r = sb.pick(e_rows, elo, ehi), sb.pick(r_rows, rlo, rhi)
        sm = difflib.SequenceMatcher(None, [x[1:] for x in e], [x[1:] for x in r], autojunk=False)
        pairs = [(e[i], r[j]) for tag, i1, i2, j1, j2 in sm.get_opcodes() if tag == "equal" for i, j in zip(range(i1, i2), range(j1, j2))]
        for (ea, ra), (eb, rb) in zip(pairs, pairs[1:]):
            if ea[1] == "se" and ea[2] == 16 and eb[1] == "se" and eb[2] == 114:
                hist[(eb[0] - ea[0]) - (rb[0] - ra[0])] += 1
print(dict(sorted(hist.items())))
