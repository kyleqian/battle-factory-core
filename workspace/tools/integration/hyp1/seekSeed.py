#!/usr/bin/env python3
"""hyp1: search the ROM lab seed whose single turn consumes the tank's cure berry (the status landed and the berry cured it), then write it into hyp1-LABNAME-on / -off.
usage: seekSeed.py LABNAME [max_seed] [first_seed]   (LABNAME e.g. bslam-cheri-f; needs the Scene ON oracle :8012)"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
kind = sys.argv[1]
mx = int(sys.argv[2]) if len(sys.argv) > 2 else 40
first = int(sys.argv[3]) if len(sys.argv) > 3 else 1
lab = json.load(open(ROOT / "tools/battle-lab" / f"hyp1-{kind}-on.json"))
target = "player" if kind.endswith("-f") else "opponent"
for seed in range(first, mx + 1):
    lab["seed"] = seed
    with tempfile.TemporaryDirectory() as d:
        f = Path(d) / "lab.json"
        f.write_text(json.dumps(lab))
        r = subprocess.run(["bin/oracle", "--profile", lab["profile"], "lab", str(f), "-o", d + "/o"], cwd=ROOT, capture_output=True, text=True)
        if r.returncode != 0:
            print("oracle error", r.stdout[-300:], r.stderr[-300:]); sys.exit(1)
        m = json.load(open(d + "/o/manifest.json"))
    b = m["captures"][-1]["state"]["battlers"][target]
    print(seed, b["item"], b["status"], b["hp"], flush=True)
    if (b["item"] == 0 and not kind.startswith("hyp-none")) or (kind.startswith("hyp-none") and b["status"]):
        for scene in ("on", "off"):
            twin = ROOT / "tools/battle-lab" / f"hyp1-{kind}-{scene}.json"
            t = json.load(open(twin)); t["seed"] = seed
            twin.write_text(json.dumps(t) + "\n")
        print(f"SEED {seed} {kind}")
        sys.exit(0)
print("NOSEED", kind)
sys.exit(1)
