#!/usr/bin/env python3
"""pin1b: per-seed rows of the Intimidate send-in (SE 15, cry, SE 245 pan +64 = the stat-down on the opponent, i.e. the PLAYER's Intimidate) engine vs ROM, from a rescored dir.
usage: intimRows.py DIR SCENE SEED... ; DIR holds <seed>-<scene>.{engine,drive,snd,cmp}.json (aud249Rescore.sh output). Prints, per decision segment holding a matched SE 245 pan 64: the ENG - ROM offset of the
nearest preceding SE 15, cry and the SE 245 (frames relative to the segment start), the segment name, and the ROM SE15 -> SE245 gap."""
import json, os, sys, difflib
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "audio"))
from soundSegmentDiff import segments
D, SC, SEEDS = sys.argv[1], sys.argv[2], sys.argv[3:]
KINDS = {"se", "cry"}
def pick(rows, lo, hi): return [(r[0] - lo, r[1], r[2], r[3]) for r in rows if lo <= r[0] < hi and r[1] in KINDS and not (r[1] == "se" and r[2] == 5)]
for seed in SEEDS:
    st = f"{D}/{seed}-{SC}"
    try: engine, drive, rom = (json.load(open(f"{st}.{k}.json")) for k in ("engine", "drive", "snd"))
    except FileNotFoundError: print(seed, "missing files"); continue
    eng_a = [{"menuOpenFrame": d["menuOpenFrame"], "commitFrame": d["commitFrame"]} for d in engine["decisions"] if d["commitFrame"] is not None]
    rom_a = drive["drive"]["anchors"]; n = min(len(eng_a), len(rom_a))
    e_rows = [(r[0], r[1], r[2], r[3]) for r in engine["sound"]]; r_rows = [(e["frame"], e["kind"], e["id"], e["pan"]) for e in rom["events"]]
    e_end = max([r[0] for r in e_rows] + [a["commitFrame"] for a in eng_a]) + 1; r_end = max([r[0] for r in r_rows] + [a["commitFrame"] for a in rom_a]) + 1
    for k, ((name, elo, ehi), (_, rlo, rhi)) in enumerate(zip(segments(eng_a[:n], e_end), segments(rom_a[:n], r_end))):
        e, r = pick(e_rows, elo, ehi), pick(r_rows, rlo, rhi)
        sm = difflib.SequenceMatcher(None, [x[1:] for x in e], [x[1:] for x in r], autojunk=False)
        pairs = {}; 
        for tag, i1, i2, j1, j2 in sm.get_opcodes():
            if tag == "equal":
                for i, j in zip(range(i1, i2), range(j1, j2)): pairs[j] = i
        for j, x in enumerate(r):
            if x[1] == "se" and x[2] == 245 and x[3] == 64:
                prev15 = [q for q in range(j) if r[q][1] == "se" and r[q][2] == 15]
                if not prev15 or x[0] - r[prev15[-1]][0] > 200: continue
                out = []
                for q in range(max(prev15[-1], 0), j + 1):
                    if q in pairs: out.append(f"{r[q][1]}{r[q][2]}:{e[pairs[q]][0]-r[q][0]:+d}(ROM{r[q][0]})")
                    else: out.append(f"{r[q][1]}{r[q][2]}:MISSING(ROM{r[q][0]})")
                print(seed, SC, name, f"gap15->245 {x[0]-r[prev15[-1]][0]}", " ".join(out))
