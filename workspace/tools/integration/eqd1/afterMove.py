#!/usr/bin/env python3
"""eqd1: matched-row deltas (engine - ROM) of the first rows after PREV-move actions, by (prev, mv). usage: afterMove.py DIR SCENE PREV_MOVE_ID [MV_ID]"""
import bisect, difflib, glob, json, sys
sys.path.insert(0, "tools/audio")
import soundScoreboard as S

def rows(d, seed, sc):
    f = lambda k: json.load(open(f"{d}/{seed}-{sc}.{k}.json"))
    engine, drive, rom, tl = f("engine"), f("drive"), f("snd"), f("tl")["rows"]
    eng_a = [{"menuOpenFrame": x["menuOpenFrame"], "commitFrame": x["commitFrame"]} for x in engine["decisions"] if x["commitFrame"] is not None]
    rom_a = drive["drive"]["anchors"]; n = min(len(eng_a), len(rom_a))
    e_rows = [tuple(r[:4]) for r in engine["sound"]]; r_rows = [(e["frame"], e["kind"], e["id"], e["pan"]) for e in rom["events"]]
    e_end = max([r[0] for r in e_rows] + [a["commitFrame"] for a in eng_a]) + 1; r_end = max([r[0] for r in r_rows] + [a["commitFrame"] for a in rom_a]) + 1
    tf = [r[0] for r in tl]
    out = []
    for w, ((name, elo, ehi), (_, rlo, rhi)) in enumerate(zip(S.segments(eng_a[:n], e_end), S.segments(rom_a[:n], r_end))):
        e, r = S.pick(e_rows, elo, ehi), S.pick(r_rows, rlo, rhi)
        sm = difflib.SequenceMatcher(None, [x[1:] for x in e], [x[1:] for x in r], autojunk=False)
        for tag, i1, i2, j1, j2 in sm.get_opcodes():
            if tag != "equal": continue
            for i, j in zip(range(i1, i2), range(j1, j2)):
                rf = r[j][0]
                k = bisect.bisect_right(tf, rf) - 1
                mv = tl[k][1] if k >= 0 else 0
                prev = 0
                for q in range(k, -1, -1):
                    if tl[q][1] not in (0, mv): prev = tl[q][1]; break
                out.append(dict(w=w, seg=name, kind=e[i][1], sid=e[i][2], ef=e[i][0], rf=rf, rel=r[j][0], mv=mv, prev=prev, d=e[i][0] - rf))
    return out

if __name__ == "__main__":
    d, sc, pv = sys.argv[1], sys.argv[2], int(sys.argv[3]); mvf = int(sys.argv[4]) if len(sys.argv) > 4 else None
    for p in sorted(glob.glob(f"{d}/*-{sc}.snd.json"), key=lambda p: int(p.rsplit('/', 1)[1].split('-')[0])):
        seed = int(p.rsplit('/', 1)[1].split('-')[0])
        try: rs = rows(d, seed, sc)
        except Exception as ex: print("ERR", seed, ex); continue
        grp = {}
        for r in rs:
            if r["prev"] == pv and (mvf is None or r["mv"] == mvf):
                grp.setdefault((r["w"], r["mv"], r["rf"] // 400), []).append(r)
        for (w, mv, _), g in sorted(grp.items()):
            print(f"s{seed} w{w} {g[0]['seg']} mv{mv} n={len(g)} deltas=" + " ".join(f"{x['kind'][:2]}{x['sid']}:{x['d']}" for x in g[:14]))
