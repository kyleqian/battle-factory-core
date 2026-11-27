#!/usr/bin/env python3
"""rcp1: search the ROM lab seed whose Fly second turn MISSES (the player is at full hp after the two turns).
usage: romSeek.py LAB_NAME [max_seed] [first_seed]   (rewrites tools/battle-lab/LAB_NAME.json's seed; prints "SEED n ..." per hit; stops at the first). Needs the shared oracle of the lab's profile."""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
name = sys.argv[1]
mx = int(sys.argv[2]) if len(sys.argv) > 2 else 120
first = int(sys.argv[3]) if len(sys.argv) > 3 else 1
path = ROOT / "tools/battle-lab" / f"{name}.json"
lab = json.load(open(path))
for seed in range(first, mx + 1):
    lab["seed"] = seed
    with tempfile.TemporaryDirectory() as d:
        f = Path(d) / "lab.json"
        f.write_text(json.dumps(lab))
        r = subprocess.run(["bin/oracle", "--profile", lab["profile"], "lab", str(f), "-o", d + "/o"], cwd=ROOT, capture_output=True, text=True)
        if r.returncode != 0:
            print("oracle error", r.stdout[-300:], r.stderr[-300:]); sys.exit(1)
        m = json.load(open(d + "/o/manifest.json"))
    s = m["captures"][-1]["state"]["battlers"]
    p, o = s["player"], s["opponent"]
    print(seed, "player", p["hp"], "/", p["maxHp"], "foe", o["hp"], "/", o["maxHp"], flush=True)
    if o["hp"] == o["maxHp"] if "flymissp" in name else p["hp"] == p["maxHp"]:
        lab["seed"] = seed
        path.write_text(json.dumps(lab) + "\n")
        print(f"SEED {seed}")
        sys.exit(0)
print("NOSEED"); sys.exit(1)
