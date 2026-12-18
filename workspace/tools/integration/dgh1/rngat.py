#!/usr/bin/env python3
"""dgh1: the ROM's gRngValue at frame FRAME of a lab (scene ON oracle :8012). usage: rngat.py LAB [FRAME]  (appStage.rngSeed = this value, cln11)"""
import json, sys, urllib.request
lab = json.load(open(f"tools/battle-lab/{sys.argv[1]}.json")); fr = int(sys.argv[2]) if len(sys.argv) > 2 else 25
lab["trace"] = {"segments": lab["trace"]["segments"], "captureFrames": [fr]}
r = urllib.request.urlopen(urllib.request.Request("http://127.0.0.1:8012/v1/battle-lab/run", json.dumps(lab).encode(), {"content-type": "application/json"}), timeout=300)
p = json.load(r); c = p["captures"][0]
print(c["state"]["rngValue"])
