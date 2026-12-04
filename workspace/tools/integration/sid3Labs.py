#!/usr/bin/env python3
"""sid3: labs for a Roar drag-in that follows an opponent Baton Pass send-in with a Trace ability (T2O s8960 d26).

usage: sid3Labs.py <labdir>   writes sid3-<case>-<on|off>.json (mechanicLab, overrides.parties; no injected state)
"""
import json
import sys
from pathlib import Path

STATS = ("hp", "attack", "defense", "speed", "spAttack", "spDefense")
BATON_PASS, ROAR, SEISMIC, SCREECH, SPIKES, LEFTOVERS = 226, 46, 69, 103, 191, 200
SNORLAX, JOLTEON, PORYGON, UMBREON, RATTATA, ARBOK = 143, 135, 137, 197, 19, 24


def mon(species, moves, level=50, slot=0, item=0):
    return {"species": species, "level": level, "nature": 0, "ivs": {k: 31 for k in STATS}, "evs": {k: 0 for k in STATS},
            "moves": [moves] * 4, "ppUps": [0, 0, 0, 0], "item": item, "abilitySlot": slot}


A = {"buttons": ["A"], "frames": 2}
IDLE = lambda n: {"buttons": [], "frames": n}
FIGHT = [A, IDLE(18), A]

CASES = {
    # opp JOLTEON (fast) Baton Passes into PORYGON (Trace); the slow SNORLAX Roars; one turn
    "bp-roar": ([mon(SNORLAX, ROAR)] * 3, [mon(JOLTEON, BATON_PASS), mon(PORYGON, SEISMIC), mon(UMBREON, SEISMIC)], 1400),
    # control: the same Roar with no Baton Pass before it (the foe uses Seismic Toss)
    "roar": ([mon(SNORLAX, ROAR)] * 3, [mon(JOLTEON, SEISMIC), mon(PORYGON, SEISMIC), mon(UMBREON, SEISMIC)], 1400),
    # control: the Baton Pass into the Trace mon, Seismic Toss from the player
    "bp": ([mon(SNORLAX, SEISMIC)] * 3, [mon(JOLTEON, BATON_PASS), mon(PORYGON, SEISMIC), mon(UMBREON, SEISMIC)], 1100),
    # opponent Baton Pass into ARBOK (Intimidate): the entry script is Intimidate, not Trace
    "bp-intim": ([mon(SNORLAX, SEISMIC)] * 3, [mon(JOLTEON, BATON_PASS), mon(ARBOK, SEISMIC), mon(UMBREON, SEISMIC)], 1100),
    # the player's Baton Pass into PORYGON (Trace), the foe attacks
    "plr-bp": ([mon(JOLTEON, BATON_PASS), mon(PORYGON, SEISMIC), mon(UMBREON, SEISMIC)], [mon(RATTATA, SEISMIC)] * 3, 1100),
    # T2O s8960 d17: the slow foe Baton Passes into a Trace mon that Spikes hurt, and the end-turn Leftovers follow the Trace print
    "bp-lefto": ([mon(JOLTEON, SPIKES)] * 3, [mon(SNORLAX, BATON_PASS), mon(PORYGON, SEISMIC, item=LEFTOVERS), mon(UMBREON, SEISMIC)], 1400),
}

PLAYER_PASS = FIGHT + [IDLE(300), {"buttons": ["DOWN"], "frames": 2}, IDLE(20), A, IDLE(40), A]


def build(name, mode, base):
    player, opponent, wait = CASES[name]
    request = dict(base)
    request["profile"] = "battle-scene-" + mode
    request["overrides"] = {"parties": {"player": player, "opponent": opponent}}
    segments = (PLAYER_PASS if name.startswith("plr-") else FIGHT) + [IDLE(wait)]
    if mode == "on":
        segments = [IDLE(120)] + segments
    request["trace"] = {"segments": segments, "captureFrames": [0]}
    return request


if __name__ == "__main__":
    out = Path(sys.argv[1])
    root = Path(__file__).resolve().parents[2]
    base = json.loads((root / "tools/battle-lab/snd3-batonpass-opp-on.json").read_text())
    base.pop("overrides"), base.pop("trace")
    for name in CASES:
        for mode in ("on", "off"):
            (out / f"sid3-{name}-{mode}.json").write_text(json.dumps(build(name, mode, base), indent=1))
