#!/usr/bin/env python3
"""rcp2: search the ROM lab seed whose single turn leaves the target with the status in the lab name (rcp2tri-<burn|paralysis|freeze>-...) and write it into the lab (and its other-scene twin).
usage: seekTri.py LAB_NAME [max_seed] [first_seed]   (needs the shared oracle of the lab's profile, bin/oracle; fbs1/romSeek.py with the wanted kind taken from the name)"""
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
target = "opponent" if "-player-" in name else "player"
want = name.split("-")[1]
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
    kind = b["status"]["kind"] if isinstance(b.get("status"), dict) else b.get("status")
    if kind == want:
        for scene in ("on", "off"):
            twin = ROOT / "tools/battle-lab" / (name.rsplit("-", 1)[0] + f"-{scene}.json")
            t = json.load(open(twin)); t["seed"] = seed
            twin.write_text(json.dumps(t) + "\n")
        print(f"SEED {seed} {name} {target} {kind} hp {b['hp']}/{b['maxHp']}")
        sys.exit(0)
print("NOSEED", name)
sys.exit(1)
