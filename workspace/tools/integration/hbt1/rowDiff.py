#!/usr/bin/env python3
"""hbt1: per matched sound row, engine - ROM offset in the scoreboard's own alignment, BASE dir vs AFTER dir, for one seed; prints the rows whose offset changed.
usage: rowDiff.py BASE_DIR AFTER_DIR SEED SCENE   (dirs hold <seed>-<scene>.{engine,drive,snd,cmp}.json as tools/audio/soundScoreboard.py reads them)"""
import difflib
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent.parent / "audio"))
from soundScoreboard import KINDS, pick, segments  # noqa: E402


def rows(d, seed, scene):
    engine, drive, rom = (json.load(open(Path(d) / f"{seed}-{scene}.{k}.json")) for k in ("engine", "drive", "snd"))
    eng_a = [{"menuOpenFrame": x["menuOpenFrame"], "commitFrame": x["commitFrame"]} for x in engine["decisions"] if x["commitFrame"] is not None]
    rom_a = drive["drive"]["anchors"]
    n = min(len(eng_a), len(rom_a))
    e_rows = [tuple(r[:4]) for r in engine["sound"]]
    r_rows = [(e["frame"], e["kind"], e["id"], e["pan"]) for e in rom["events"]]
    e_end = max([r[0] for r in e_rows] + [a["commitFrame"] for a in eng_a]) + 1
    r_end = max([r[0] for r in r_rows] + [a["commitFrame"] for a in rom_a]) + 1
    out = {}
    for k, ((name, elo, ehi), (_, rlo, rhi)) in enumerate(zip(segments(eng_a[:n], e_end), segments(rom_a[:n], r_end))):
        e, r = pick(e_rows, elo, ehi), pick(r_rows, rlo, rhi)
        sm = difflib.SequenceMatcher(None, [x[1:] for x in e], [x[1:] for x in r], autojunk=False)
        for tag, i1, i2, j1, j2 in sm.get_opcodes():
            if tag == "equal":
                for i, j in zip(range(i1, i2), range(j1, j2)):
                    out[(name, e[i][1], e[i][2], i, j)] = (e[i][0] - r[j][0], e[i][0] + elo, r[j][0] + rlo)
    return out


base, after = rows(sys.argv[1], sys.argv[3], sys.argv[4]), rows(sys.argv[2], sys.argv[3], sys.argv[4])
for key in sorted(set(base) | set(after), key=lambda k: (after.get(k) or base.get(k))[2]):
    b, a = base.get(key), after.get(key)
    if b is None or a is None or b[0] != a[0]:
        print(f"{key[0]:14s} {key[1]} {key[2]:4d} ROM@{(a or b)[2]:6d} ENG@{(a or b)[1]:6d}  base {b[0] if b else '--'} -> after {a[0] if a else '--'}")
