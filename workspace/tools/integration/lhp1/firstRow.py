#!/usr/bin/env python3
"""lhp1: per resolution segment, the first matched sound row's ENG - ROM delta (soundScoreboard's segments / difflib), with the ROM press shape before the commit.
usage: firstRow.py CORPUS_DIR on|off   -> one line per segment: seed res K first-row (kind id) ROM rel ENG rel delta | presses between the move menu and the commit | slot"""
import difflib, glob, json, os, sys
sys.path.insert(0, __file__.rsplit("/", 3)[0] + "/audio")
import soundScoreboard as sb

d, scene = sys.argv[1:3]
for engf in sorted(glob.glob(f"{d}/*-{scene}.engine.json")):
    seed = os.path.basename(engf).split("-")[0]
    try:
        engine = json.load(open(engf)); drive = json.load(open(f"{d}/{seed}-{scene}.drive.json")); rom = json.load(open(f"{d}/{seed}-{scene}.snd.json"))
    except Exception:
        continue
    decs = [x for x in engine["decisions"] if x["commitFrame"] is not None]
    eng_a = [{"menuOpenFrame": x["menuOpenFrame"], "commitFrame": x["commitFrame"]} for x in decs]
    rom_a = drive["drive"]["anchors"]
    n = min(len(eng_a), len(rom_a))
    segsd = drive["drive"]["segments"]
    starts, f = [], 0
    for s in segsd:
        starts.append(f); f += s["frames"]
    e_rows = [(r[0], r[1], r[2], r[3]) for r in engine["sound"]]
    r_rows = [(e["frame"], e["kind"], e["id"], e["pan"]) for e in rom["events"]]
    e_end = max([r[0] for r in e_rows] + [a["commitFrame"] for a in eng_a]) + 1
    r_end = max([r[0] for r in r_rows] + [a["commitFrame"] for a in rom_a]) + 1
    for k, ((name, elo, ehi), (_, rlo, rhi)) in enumerate(zip(sb.segments(eng_a[:n], e_end), sb.segments(rom_a[:n], r_end))):
        if not name.startswith("res"):
            continue
        idx = int(name[3:])
        e, r = sb.pick(e_rows, elo, ehi), sb.pick(r_rows, rlo, rhi)
        sm = difflib.SequenceMatcher(None, [x[1:] for x in e], [x[1:] for x in r], autojunk=False)
        first = next(((e[i], r[j]) for tag, i1, i2, j1, j2 in sm.get_opcodes() if tag == "equal" for i, j in zip(range(i1, i2), range(j1, j2))), None)
        if first is None:
            continue
        a = rom_a[idx]
        presses = [s["buttons"][0] for st, s in zip(starts, segsd) if a.get("moveMenuFrame", a["commitFrame"]) <= st < a["commitFrame"] and s["buttons"]]
        print(seed, name, first[0][1], first[0][2], "ROM", first[1][0], "ENG", first[0][0], "d", first[0][0] - first[1][0], "|", "".join(p[0] for p in presses), "| slot", decs[idx].get("slot"), "|", decs[idx].get("kind"))
