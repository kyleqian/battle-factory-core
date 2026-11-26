#!/usr/bin/env python3
"""fbs1: search the ROM lab seed whose single turn leaves the target frozen / burned (the secondary effect procs).
usage: romSeek.py LAB_NAME [max_seed] [first_seed]   (reads tools/battle-lab/LAB_NAME.json; prints "SEED n TARGET_SIDE KIND HPDELTA" and rewrites the lab's seed)
Needs the shared oracle of the lab's profile (bin/oracle; ON :8012, OFF :8014)."""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
name = sys.argv[1]
mx = int(sys.argv[2]) if len(sys.argv) > 2 else 80
first = int(sys.argv[3]) if len(sys.argv) > 3 else 1
path = ROOT / "tools/battle-lab" / f"{name}.json"
lab = json.load(open(path))
profile = lab["profile"]
target = "opponent" if "-player-" in name else "player"
want = "freeze" if ("icebeam" in name or "blizzard" in name) else "burn"
for seed in range(first, mx + 1):
    lab["seed"] = seed
    with tempfile.TemporaryDirectory() as d:
        f = Path(d) / "lab.json"
        f.write_text(json.dumps(lab))
        r = subprocess.run(["bin/oracle", "--profile", profile, "lab", str(f), "-o", d + "/o"], cwd=ROOT, capture_output=True, text=True)
        if r.returncode != 0:
            print("oracle error", r.stdout[-300:], r.stderr[-300:]); sys.exit(1)
        m = json.load(open(d + "/o/manifest.json"))
    b = m["captures"][-1]["state"]["battlers"][target]
    kind = b["status"]["kind"] if isinstance(b.get("status"), dict) else b.get("status")
    if kind == want:
        lab["seed"] = seed
        path.write_text(json.dumps(lab) + "\n")
        print(f"SEED {seed} {target} {kind} hp {b['hp']}/{b['maxHp']}")
        sys.exit(0)
print("NOSEED")
sys.exit(1)
