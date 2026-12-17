#!/usr/bin/env python3
"""lsc1b stager: player attacker (L50 IV31, the move x4) vs opponent target (L50 IV31, Splash x4), 3 legal mons per side.
usage: lsc1bStage.py <player-species-id> <move-id> <opponent-species-id> <out.json>"""
import json, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
BASE = ROOT / "tools/integration/fixtures/species-audit-9/scenarios/onix-mach-punch-player-hitmonchan-opponent-chansey.json"
pid, mv, oid, out = int(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
stats = {x["id"]: x for x in json.loads((ROOT / "src/data/gen/species-stats.json").read_text())["species"]}
def gender(i):
    r = stats[i]["genderRatio"]
    return "genderless" if r == 255 else "female" if r == 254 else "male"
s = json.loads(BASE.read_text())
p, o = s["overrides"]["parties"]["player"][0], s["overrides"]["parties"]["opponent"][0]
p["species"] = pid; p["moves"] = [mv] * 4; p["gender"] = gender(pid)
o["species"] = oid; o["moves"] = [150] * 4; o["gender"] = gender(oid)
o["evs"] = {"hp": 0, "attack": 0, "defense": 0, "speed": 0, "spAttack": 0, "spDefense": 0}
s["trace"] = {"segments": [{"frames": 2, "buttons": ["A"]}, {"frames": 30, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 700, "buttons": []}], "captureFrames": [0]}
Path(out).write_text(json.dumps(s) + "\n")
