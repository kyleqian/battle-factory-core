#!/usr/bin/env python3
"""pft1: labs for t2k19 leads 6 and 7 (Scene ON first, OFF twins).

usage: makeLabs.py [labdir]   writes tools/battle-lab/pft1-<case>-<on|off>.json (mechanicLab, overrides.parties; every move slot is one move)
  endeavor-p      player Rattata L12 Endeavor (283, faster) vs Shuckle L50 Screech: the player's Endeavor, then the opponent's Screech
  endeavor-o      opponent Rattata L15 Endeavor vs player Shuckle L50 Screech (103): Endeavor (opponent, faster) then Screech (T2Z s1564 d1 shape)
  screech-p       control: Screech x2 (player Rattata L50, opponent Shuckle L50), no Endeavor
  synfaint-pp<N>  player Nidorina L5 (Poison Point) leads, benched Rattata L50 x2; opponent Rattata L50 Quick Attack (adapter exists; Tackle has none) KOs the lead, the forced party menu sends
                  slot 1, the poisoned (Poison Point roll, lab seed N) attacker takes the end-turn tick (T2T s8651 d8 shape: faint, send-in, poison tick)
  synfaint-pp<N>w<F>  the same with the first press F frames after the FIGHT (ON; default 700): the press lands F-22 frames after the faint-SE
  synfaint-ex<N> / synfaint-vo<N>  the same with the opponent attacker Exeggcute (102) / Voltorb (100) (T2T s8651 d8's opponent species)
"""
import json
import sys
from pathlib import Path

STATS = ("hp", "attack", "defense", "speed", "spAttack", "spDefense")
RATTATA, NIDORINA, SHUCKLE = 19, 30, 213
TACKLE, SPLASH, SCREECH, ENDEAVOR, QUICK_ATTACK = 33, 150, 103, 283, 98


def mon(species, level, move, slot=0):
    return {"species": species, "level": level, "nature": 0, "ivs": {k: 31 for k in STATS}, "evs": {k: 0 for k in STATS},
            "moves": [move] * 4, "ppUps": [0, 0, 0, 0], "item": 0, "abilitySlot": slot}


A = {"buttons": ["A"], "frames": 2}
IDLE = lambda n: {"buttons": [], "frames": n}
DOWN = {"buttons": ["DOWN"], "frames": 2}
FIGHT = [A, IDLE(18), A]
FAINT_PICK = [IDLE("@WAIT@"), A, IDLE(450), DOWN, IDLE(20), A, IDLE(40), A, IDLE(1400)]

CASES = {
    "endeavor-p": ([mon(RATTATA, 12, ENDEAVOR)] * 3, [mon(SHUCKLE, 50, SCREECH)] * 3, FIGHT + [IDLE(1000)], 1),
    "endeavor-o": ([mon(SHUCKLE, 50, SCREECH)] * 3, [mon(RATTATA, 15, ENDEAVOR)] * 3, FIGHT + [IDLE(1000)], 1),
    "screech-p": ([mon(RATTATA, 50, SCREECH)] * 3, [mon(SHUCKLE, 50, SCREECH)] * 3, FIGHT + [IDLE(1000)], 1),
}
for seed in range(1, 25):
    CASES[f"synfaint-pp{seed}"] = ([mon(NIDORINA, 5, SPLASH), mon(RATTATA, 50, SPLASH), mon(RATTATA, 50, SPLASH)],
                                   [mon(RATTATA, 50, QUICK_ATTACK)] * 3, FIGHT + FAINT_PICK, seed)
for seed in (1,):
    for wait in (280, 300, 320, 340, 400, 500):
        CASES[f"synfaint-pp{seed}w{wait}"] = CASES[f"synfaint-pp{seed}"]
for seed in range(1, 5):
    for tag, species in (("ex", 102), ("vo", 100)):
        CASES[f"synfaint-{tag}{seed}"] = ([mon(NIDORINA, 5, SPLASH), mon(RATTATA, 50, SPLASH), mon(RATTATA, 50, SPLASH)],
                                          [mon(species, 50, QUICK_ATTACK)] * 3, FIGHT + FAINT_PICK, seed)


def build(name, mode, base):
    player, opponent, segments, seed = CASES[name]
    request = dict(base)
    request["profile"] = "battle-scene-" + mode
    request["seed"] = seed
    request["overrides"] = {"parties": {"player": player, "opponent": opponent}}
    wait = {"off": 430, "on": 700}[mode]
    if "w" in name.rsplit("pp", 1)[-1]:
        wait = int(name.rsplit("w", 1)[1])
    segments = [{**seg, "frames": wait} if isinstance(seg["frames"], str) else seg for seg in segments]
    request["trace"] = {"segments": segments, "captureFrames": [0]}
    return request


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[3]
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else root / "tools/battle-lab"
    base = json.loads((root / "tools/battle-lab/aud241b-player-faint-off.json").read_text())
    base.pop("overrides"), base.pop("trace")
    only = sys.argv[2:]
    for name in CASES:
        if only and name not in only:
            continue
        for mode in ("on", "off"):
            (out / f"pft1-{name}-{mode}.json").write_text(json.dumps(build(name, mode, base), indent=1))
