#!/usr/bin/env python3
"""pin1b: ENG - ROM offset of every matched SE 15 (send-in / faint SE) per decision segment of rescored seeds, grouped by pan (pan is None for SE 15).
usage: se15Offsets.py DIR SCENE SEED... ; DIR as for intimRows.py. Prints one line per SE 15 plus a pan histogram."""
import json, os, sys, difflib, collections
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "audio"))
from soundSegmentDiff import segments
D, SC, SEEDS = sys.argv[1], sys.argv[2], sys.argv[3:]
hist = collections.Counter()
for seed in SEEDS:
    st = f"{D}/{seed}-{SC}"
    try: engine, drive, rom = (json.load(open(f"{st}.{k}.json")) for k in ("engine", "drive", "snd"))
    except FileNotFoundError: print(seed, "missing files"); continue
    eng_a = [{"menuOpenFrame": d["menuOpenFrame"], "commitFrame": d["commitFrame"]} for d in engine["decisions"] if d["commitFrame"] is not None]
    rom_a = drive["drive"]["anchors"]; n = min(len(eng_a), len(rom_a))
    e_rows = [tuple(r[:4]) for r in engine["sound"]]; r_rows = [(e["frame"], e["kind"], e["id"], e["pan"]) for e in rom["events"]]
    e_end = max([r[0] for r in e_rows] + [a["commitFrame"] for a in eng_a]) + 1; r_end = max([r[0] for r in r_rows] + [a["commitFrame"] for a in rom_a]) + 1
    def pick(rows, lo, hi): return [(r[0] - lo, r[1], r[2], r[3]) for r in rows if lo <= r[0] < hi and r[1] in {"se", "cry"} and not (r[1] == "se" and r[2] == 5)]
    for (name, elo, ehi), (_, rlo, rhi) in zip(segments(eng_a[:n], e_end), segments(rom_a[:n], r_end)):
        e, r = pick(e_rows, elo, ehi), pick(r_rows, rlo, rhi)
        sm = difflib.SequenceMatcher(None, [x[1:] for x in e], [x[1:] for x in r], autojunk=False)
        for tag, i1, i2, j1, j2 in sm.get_opcodes():
            if tag != "equal": continue
            for i, j in zip(range(i1, i2), range(j1, j2)):
                if r[j][1] == "se" and r[j][2] == 15:
                    off = e[i][0] - r[j][0]; hist[(r[j][3], off)] += 1
                    print(seed, SC, name, f"pan {r[j][3]} ROM {r[j][0]} off {off:+d}")
print("HIST", sorted(hist.items()))
