#!/usr/bin/env python3
"""rqa6: mark a receipt exact. usage: finalize.py RECEIPT.json FRAMES BAD_BEFORE PX_BEFORE [note]"""
import json, sys
p, frames, bad, px = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
f = json.load(open(p))
assert len(f["romFrameSha256"]) == frames, (len(f["romFrameSha256"]), frames)
assert f["evidenceSha256"] == f["secondFreshEvidenceSha256"]
f["acceptance"] = {"status": "exact", "framebufferMatching": frames}
f["rqa2ResidualBeforeFix"] = {"framesDiff": f"{bad} / {frames}" + (f" ({sys.argv[5]})" if len(sys.argv) > 5 else ""), "px": px}
json.dump(f, open(p, "w"), indent=1)
