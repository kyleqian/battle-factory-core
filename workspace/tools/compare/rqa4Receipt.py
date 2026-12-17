#!/usr/bin/env python3
"""rqa4: stamp a receipt with its before-fix residuals. usage: rqa4Receipt.py <receipt.json> <declinedPx> <gateLiftedOnlyPx> [<exactAges>]"""
import json, sys
p = sys.argv[1]
r = json.load(open(p))
r["rqa4ResidualBeforeFix"] = {"declinedFallback": {"px": int(sys.argv[2])}, "gateLiftedOnly": {"px": int(sys.argv[3])}}
r["acceptance"] = {"status": "pending", "framebufferMatching": int(sys.argv[4]) if len(sys.argv) > 4 else r["denseWindow"]["frameCount"]}
json.dump(r, open(p, "w"), indent=1)
