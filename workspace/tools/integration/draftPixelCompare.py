#!/usr/bin/env python3
"""rpa8b: per-advance pixel diff of the ROM's framebuffers (romRoundDriver.py, RPA8B_FRAME_DIR) against the engine's (draftPixelFrames.ts), on one rental-screen view.
Usage: draftPixelCompare.py ROMDIR ENGDIR [--offset N] [--png OUTDIR] [--drive DRIVE.json]
Engine frame t is compared with ROM frame t + offset. Prints one row per advance: whole-frame differing pixels, the differing bounding box, and with --drive the ROM sprite struct's ball tiles
(drive ballTrace) and the engine's display tiles (engine.json) at that advance. --png writes ROM | engine | diff crops (x3 upscaled) for every advance that differs."""
import argparse, json, sys
from pathlib import Path
from PIL import Image
import numpy as np

W, H = 240, 160

def load(path, rgba):
    raw = np.frombuffer(Path(path).read_bytes(), dtype=np.uint8)
    return raw.reshape(H, W, 4 if rgba else 3)[:, :, :3]

SLOT_X0, SLOT_DX, SLOT_W, BALL_Y0, BALL_Y1 = 19, 35, 26, 52, 76  # the six ball slots' pixel boxes on the rental screen (measured: slot 0 draws at x 21..41, y 54..73)

def slot_box(i):
    return SLOT_X0 + SLOT_DX * i, SLOT_X0 + SLOT_DX * i + SLOT_W

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("rom"); ap.add_argument("eng")
    ap.add_argument("--offset", type=int, default=0)
    ap.add_argument("--png"); ap.add_argument("--drive"); ap.add_argument("--json"); ap.add_argument("-v", action="store_true")
    a = ap.parse_args()
    rom, eng = Path(a.rom), Path(a.eng)
    rtiles, etiles = {}, {}
    if a.drive:
        d = json.load(open(a.drive))
        rec = next(b["between"]["draftMenu"] for b in d["battles"] if b.get("between", {}).get("draftMenu", {}).get("presses") is not None)
        rtiles = {i: [(s, t) for s, t, *_ in balls] for i, balls in rec["ballTrace"]}
        presses = {p[0]: p[1] for p in rec["presses"]}
    ej = json.load(open(eng / "engine.json"))
    etiles = {t: [tuple(x) for x in balls] for t, balls in ej["ballTrace"]}
    rows, diffs = [], 0
    idxs = sorted(int(p.stem) for p in eng.glob("[0-9]*.rgb"))
    for t in idxs:
        rp = rom / f"{t + a.offset:04d}.rgb"
        if not rp.exists():
            continue
        r, e = load(rp, False), load(eng / f"{t:04d}.rgb", True)
        m = (r != e).any(axis=2)
        n = int(m.sum())
        bb = None
        if n:
            ys, xs = np.where(m)
            bb = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]
            diffs += 1
        if any(int(m[BALL_Y0:BALL_Y1, slot_box(i)[0]:slot_box(i)[1]].sum()) for i in range(6)):
            if a.png:
                Path(a.png).mkdir(parents=True, exist_ok=True)
                dm = np.zeros((H, W, 3), np.uint8); dm[m] = (255, 0, 0)
                img = Image.fromarray(np.concatenate([r, e, dm], axis=1)).resize((W * 3 * 3, H * 3), Image.NEAREST)
                img.save(Path(a.png) / f"{t:04d}.png")
        sl, polluted = [], bool(m[32:50, 88:152].any())
        for i in range(6):
            x0, x1 = slot_box(i)
            sl.append(int(m[BALL_Y0:BALL_Y1, x0:x1].sum()))
        rows.append({"slotDiff": sl, "picDiffers": polluted, "t": t, "diff": n, "bbox": bb, "romStruct": rtiles.get(t), "engineTile": etiles.get(t), "press": presses.get(t) if a.drive else None})
    for x in rows:
        if any(x["slotDiff"]) or a.v:
            print({k: v for k, v in x.items() if k != "bbox"})
    # per differing ball slot: the smallest |s| with ROM slot crop at t == engine slot crop at t + s (None: no engine frame within +-8 draws it)
    cache = {}
    def crop(t, i, rgba):
        k = (t, i, rgba)
        if k not in cache:
            f = (eng if rgba else rom) / f"{t:04d}.rgb"
            cache[k] = None if not f.exists() else load(f, rgba)[BALL_Y0:BALL_Y1, slot_box(i)[0]:slot_box(i)[1]].tobytes()
        return cache[k]
    shifts, nopic = {}, 0
    for x in rows:
        x["slotShift"] = {}
        for i, n in enumerate(x["slotDiff"]):
            if not n or (i not in {b[0] for b in (rtiles.get(x["t"]) or [])} | {b[0] for b in (etiles.get(x["t"]) or [])}):
                continue  # only rented balls animate; a diff at any other slot is the window overlay, not a ball
            if x["picDiffers"] and i in (2, 3):
                x["slotShift"][i] = "pic"
                continue
            rc = crop(x["t"] + a.offset, i, False)
            cands = sorted((abs(sh), sh) for sh in range(-8, 9) if crop(x["t"] + sh, i, True) == rc)
            x["slotShift"][i] = cands[0][1] if cands else None
            shifts[x["slotShift"][i]] = shifts.get(x["slotShift"][i], 0) + 1
    bad = [x for x in rows if any(v != "pic" for v in x["slotShift"].values())]
    print("shift histogram of the differing (frame, ball) pairs (engine frame t+s draws the ROM's crop):", dict(sorted(shifts.items(), key=lambda kv: str(kv[0]))))
    print("differing advances:", [x["t"] for x in bad][:400])
    if a.json:
        Path(a.json).write_text(json.dumps({"offset": a.offset, "frames": len(rows), "differing": len(bad), "shifts": {str(k): v for k, v in shifts.items()}, "rows": rows}))
    print(f"offset {a.offset}: {len(rows)} advances compared, {len(bad)} with ball-slot pixel differences (pic-box frames of slots 2/3 left out), total ball-slot differing px {sum(sum(x['slotDiff']) for x in rows)}")

main()
