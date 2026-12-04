#!/usr/bin/env python3
"""sid2: labs for the weak (CRY_MODE_WEAK) player send-in: a GYARADOS (cry 57 normal / 64 weak frames) damaged by the foe's Seismic Toss
(level 50 = 50 HP per hit, 170 max HP) and sent in again at yellow HP, voluntarily (plr-sw) or as the faint replacement (plr-faint).

usage: sid2Labs.py <labdir>   writes sid2-<case>-<off|on>.json (mechanicLab, overrides.parties; no injected state: the damage is real foe moves)
"""
import json
import sys
from pathlib import Path

STATS = ("hp", "attack", "defense", "speed", "spAttack", "spDefense")
SEISMIC_TOSS, SPLASH = 69, 150
GYARADOS, RATTATA, PIDGEY = 130, 19, 16


def mon(species, level=50, move=SEISMIC_TOSS):
    return {"species": species, "level": level, "nature": 0, "ivs": {k: 31 for k in STATS}, "evs": {k: 0 for k in STATS},
            "moves": [move] * 4, "ppUps": [0, 0, 0, 0], "item": 0, "abilitySlot": 0}


A = {"buttons": ["A"], "frames": 2}
DOWN = {"buttons": ["DOWN"], "frames": 2}
IDLE = lambda n: {"buttons": [], "frames": n}
FIGHT = [A, IDLE(18), A]
SWITCH = [DOWN, IDLE(38), A, IDLE(80), DOWN, IDLE(20), A, IDLE(30), A]
FAINT_PICK = [A, IDLE(200), DOWN, IDLE(20), A, IDLE(40), A]


def turn(steps, wait="@TURN@"):
    return steps + [IDLE(wait)]


def switch_turn():
    return turn(SWITCH, "@SWITCH@")


CASES = {
    # T1, T2: Splash under Seismic Toss (GYARADOS 170 -> 120 -> 70, yellow); T3: switch to PIDGEY (full HP, normal cry);
    # T4: switch back to the yellow GYARADOS (weak cry)
    "plr-sw": ([mon(GYARADOS, 50, SPLASH), mon(PIDGEY, 50, SPLASH), mon(PIDGEY, 50, SPLASH)], turn(FIGHT) + turn(FIGHT) + switch_turn() + switch_turn() + [IDLE("@TURN@")]),
    # same damage, then PIDGEY (115 HP) takes three tosses: the faint opens the forced party menu, the yellow GYARADOS (slot 1) is sent in
    "plr-faint": ([mon(GYARADOS, 50, SPLASH), mon(PIDGEY, 50, SPLASH), mon(PIDGEY, 50, SPLASH)],
                  turn(FIGHT) + turn(FIGHT) + switch_turn() + turn(FIGHT) + turn(FIGHT) + [IDLE("@FAINT@")] + FAINT_PICK + [IDLE(1100)]),
}


def build(name, mode, base):
    player, segments = CASES[name]
    request = dict(base)
    request["profile"] = "battle-scene-" + mode
    request["overrides"] = {"parties": {"player": player, "opponent": [mon(RATTATA)] * 3}}
    turn_frames = {"off": 380, "on": 640}[mode]
    switch_frames = {"off": 700, "on": 1000}[mode]
    faint_wait = {"off": 430, "on": 700}[mode]
    segments = [{**seg, "frames": {"@TURN@": turn_frames, "@SWITCH@": switch_frames, "@FAINT@": faint_wait}[seg["frames"]]} if isinstance(seg["frames"], str) else seg for seg in segments]
    if mode == "on":
        segments = [IDLE(120)] + segments  # the Scene ON intro takes the first A press otherwise
    request["trace"] = {"segments": segments, "captureFrames": [0]}
    return request


if __name__ == "__main__":
    out = Path(sys.argv[1])
    root = Path(__file__).resolve().parents[2]
    base = json.loads((root / "tools/battle-lab/aud241b-player-faint-off.json").read_text())
    base.pop("overrides"), base.pop("trace")
    for name in CASES:
        for mode in ("off", "on"):
            (out / f"sid2-{name}-{mode}.json").write_text(json.dumps(build(name, mode, base), indent=1))
