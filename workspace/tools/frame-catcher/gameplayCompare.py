#!/usr/bin/env python3
"""Frame catcher, gameplay check (fcl1): sets the engine's battle state at each action menu (engineStates.mjs) beside the ROM's
(rom/timeline.json "actionMenuStates") and prints the first menu per battle where the two differ.

  python3 tools/frame-catcher/gameplayCompare.py ENGINE_STATES.json RUNDIR

A state is [frame, battle, gRngValue, gRandomTurnNumber, mon0, mon1]; a mon [species, HP, speed, stat stages, status1]. Species, HP, stat
stages, status and the turn number are compared; the RNG is shown but only noted (the ROM's menu is read a few frames from the engine's, and
draws such as an idle animation's can sit between them). Exit status 1 when a state differs."""
import json, sys
from pathlib import Path

eng = json.loads(Path(sys.argv[1]).read_text())
rom = json.loads((Path(sys.argv[2]) / "rom" / "timeline.json").read_text())["actionMenuStates"]
n = min(len(eng), len(rom))
print(f"{len(eng)} engine / {len(rom)} ROM action menus")
bad = 0
seen_battles = set()
for i in range(n):
    e, r = eng[i], rom[i]
    why = []
    if e[1] != r[1]: why.append(f"battle {e[1]} vs {r[1]}")
    if e[3] != r[3]: why.append(f"turn number {e[3]} vs {r[3]}")
    for side, name in ((4, "player"), (5, "foe")):
        for k, field in enumerate(("species", "HP", "speed", "stages", "status1")):
            if e[side][k] != r[side][k]: why.append(f"{name} {field} ours {e[side][k]} / ROM {r[side][k]}")
    rng = "" if e[2] == r[2] else f" (RNG ours {e[2]} / ROM {r[2]})"
    if why and e[1] not in seen_battles:
        bad += 1
        print(f"menu #{i} battle {e[1]} ours frame {e[0]} / ROM frame {r[0]}: " + "; ".join(why) + rng)
        seen_battles.add(e[1])
        print(f"  ours: player {e[4]} foe {e[5]}\n  ROM:  player {r[4]} foe {r[5]}")
    elif not why:
        pass
if len(eng) != len(rom): print(f"menu counts differ: ours {len(eng)}, ROM {len(rom)}")
if not bad: print("every compared action menu has the same species, HP, stages, status and turn number")
sys.exit(1 if bad else 0)
