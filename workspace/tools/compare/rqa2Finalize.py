#!/usr/bin/env python3
"""rqa2: turn a rqa2Case.sh receipt (full probe window) into the final hermetic receipt.

usage: rqa2Finalize.py FX.json OFFSET DURATION OUT.json BEFORE_FRAMES BEFORE_PX NOTE
Trims romFrameSha256 to the aligned window [OFFSET, OFFSET+DURATION) (the live age 0 frame is probe frame start+OFFSET) and records
the pre-fix residual measured against the same ROM frames.
"""
import json, sys

fx, off, dur, out, bf, bpx, note = sys.argv[1:8]
off, dur = int(off), int(dur)
f = json.load(open(fx))
w = f["denseWindow"]
assert off + dur <= w["frameCount"], "window shorter than the aligned run"
f["romFrameSha256"] = f["romFrameSha256"][off:off + dur]
f["denseWindow"] = {"startFrame": w["startFrame"] + off, "endFrame": w["startFrame"] + off + dur - 1, "frameCount": dur}
f["acceptance"] = {"status": "exact", "framebufferMatching": dur}
f["rqa2ResidualBeforeFix"] = {"framesDiff": f"{bf} / {dur}", "px": int(bpx), "note": note}
json.dump(f, open(out, "w"), indent=1)
print(out, dur)
