#!/usr/bin/env python3
"""btn2: per-row (engine - ROM) deltas of one seed, base vs after, rows whose delta changed. usage: rowDiff.py BASE_DIR AFTER_DIR SEED SCENE"""
import difflib, json, sys
sys.path.insert(0, "tools/audio")
import soundScoreboard as S

def deltas(d, seed, sc):
    f = lambda k: json.load(open(f"{d}/{seed}-{sc}.{k}.json"))
    engine, drive, rom = f("engine"), f("drive"), f("snd")
    eng_a = [{"menuOpenFrame": x["menuOpenFrame"], "commitFrame": x["commitFrame"]} for x in engine["decisions"] if x["commitFrame"] is not None]
    rom_a = drive["drive"]["anchors"]; n = min(len(eng_a), len(rom_a))
    e_rows = [tuple(r[:4]) for r in engine["sound"]]; r_rows = [(e["frame"], e["kind"], e["id"], e["pan"]) for e in rom["events"]]
    e_end = max([r[0] for r in e_rows] + [a["commitFrame"] for a in eng_a]) + 1; r_end = max([r[0] for r in r_rows] + [a["commitFrame"] for a in rom_a]) + 1
    out = []
    for w, ((name, elo, ehi), (_, rlo, rhi)) in enumerate(zip(S.segments(eng_a[:n], e_end), S.segments(rom_a[:n], r_end))):
        e, r = S.pick(e_rows, elo, ehi), S.pick(r_rows, rlo, rhi)
        sm = difflib.SequenceMatcher(None, [x[1:] for x in e], [x[1:] for x in r], autojunk=False)
        for tag, i1, i2, j1, j2 in sm.get_opcodes():
            if tag == "equal":
                for i, j in zip(range(i1, i2), range(j1, j2)):
                    out.append((w, name, e[i][1], e[i][2], e[i][0], r[j][0], e[i][0] - r[j][0]))
    return out

b, a = deltas(sys.argv[1], *sys.argv[3:5]), deltas(sys.argv[2], *sys.argv[3:5])
for x, y in zip(b, a):
    if x[-1] != y[-1]:
        print(f"w{x[0]} {x[1]} {x[2]}:{x[3]} eng {x[4]}->{y[4]} rom {x[5]}  delta {x[-1]}->{y[-1]}")
