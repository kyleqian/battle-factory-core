#!/usr/bin/env python3
"""psn2: search the ROM lab seed whose single turn leaves the OPPONENT (the tank) poisoned (Poison Point: the PLAYER attacker) and write it into psn2-KIND-on / -off.
usage: seekPsn.py KIND [max_seed] [first_seed]   (needs the Scene ON oracle :8012; bin/oracle)"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
kind = sys.argv[1]
mx = int(sys.argv[2]) if len(sys.argv) > 2 else 60
first = int(sys.argv[3]) if len(sys.argv) > 3 else 1
path = ROOT / "tools/battle-lab" / f"psn2-{kind}-on.json"
lab = json.load(open(path))
target = "player" if kind == "point" else "opponent"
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
    st = b["status"]["kind"] if isinstance(b.get("status"), dict) else b.get("status")
    print(seed, st, b["hp"], flush=True)
    if st in ("poison", "toxic", "badPoison", "PSN", "TOX"):
        for scene in ("on", "off"):
            twin = ROOT / "tools/battle-lab" / f"psn2-{kind}-{scene}.json"
            t = json.load(open(twin)); t["seed"] = seed
            twin.write_text(json.dumps(t) + "\n")
        print(f"SEED {seed} {kind} {target} {st}")
        sys.exit(0)
print("NOSEED", kind)
sys.exit(1)
