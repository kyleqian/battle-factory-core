#!/usr/bin/env python3
"""rqa6 #148 stager: player attacker (L50 IV31, friendship 255 as Factory mons, the move x4) vs opponent target (L50 IV31, Splash x4), N turns.
usage: stage148.py <player-species-id> <move-id> <opponent-species-id> <turns> <out.json>"""
import json, subprocess, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[3]
pid, mv, oid, turns, out = int(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
subprocess.check_call([sys.executable, str(ROOT / "tools/integration/rqa4Stage.py"), str(pid), str(mv), str(oid), out])
s = json.loads(Path(out).read_text())
s["overrides"]["parties"]["player"][0]["friendship"] = 255
segs = [{"frames": 2, "buttons": ["A"]}, {"frames": 30, "buttons": []}]
for _ in range(turns):
    segs += [{"frames": 2, "buttons": ["A"]}, {"frames": 30, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 700, "buttons": []}]
s["trace"] = {"segments": segs, "captureFrames": [0]}
Path(out).write_text(json.dumps(s) + "\n")
