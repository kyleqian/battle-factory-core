#!/usr/bin/env python3
"""etk3: labs for a win by an end-of-turn KO of the foe's last Pokemon other than etk2's (docs/etk2-end-turn-ko-win.md "etk3") -> tools/battle-lab/etk3-<case>-{on,off}.json.
Same shape as etk2Labs.py: the foe's three Pokemon are Shedinja L50 (HP 1: any end-turn tick kills it), the player presses slot 0 every 18 frames.
Cases: fsight (player Future Sight vs three Rattata L12), hail (foe Hail), burn (player Will-O-Wisp), perish (foe Perish Song; the player's Voltorb is Soundproof, so only Shedinja is counted down).  usage: etk3Labs.py [case ...]"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).parent.parent / "battle-lab"
base = json.load(open(LAB / "wtl1-rain-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}
RATTATA, SHEDINJA, VOLTORB = 19, 303, 100
SPLASH, SEISMIC, HAIL, WISP, PERISH, FUTURE, WRAP = 150, 69, 258, 261, 195, 248, 35


def mon(species, level, move, *rest):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": [move, *(rest or (move,) * 3)], "ppUps": [0] * 4, "item": 0, "abilitySlot": 0}


def spam(n):
    return [{"frames": 2, "buttons": ["A"]}, {"frames": 16, "buttons": []}] * n


PRESSES = {"hail": (230, 420), "burn": (230, 420), "perish": (400, 700), "fsight": (300, 480)}  # (off, on)
CASES = {
    "hail": ([mon(RATTATA, 50, SPLASH)] * 3, [mon(SHEDINJA, 50, HAIL)] * 3),
    "burn": ([mon(RATTATA, 50, WISP)] * 3, [mon(SHEDINJA, 50, SPLASH)] * 3),
    "fsight": ([mon(RATTATA, 50, FUTURE)] * 3, [mon(RATTATA, 12, SPLASH)] * 3),  # BattleScript_MonTookFutureAttack: the hit lands at the end of the 3rd turn from the cast
    # foe L10 Rattata x2 fall to Seismic Toss (slot 0); the last Shedinja is immune to it and has no Pokemon left to switch to at perish count 1 (the AI switches out of a count of 1)
    "perish": ([mon(VOLTORB, 50, SEISMIC, SPLASH, SPLASH, SPLASH)] * 3, [mon(RATTATA, 10, SPLASH)] * 2 + [mon(SHEDINJA, 50, PERISH)]),
}
SEEDS = {"burn": 2}  # lab seed whose ROM accuracy rolls land every Will-O-Wisp on its first cast
if __name__ == "__main__":
    for name in sys.argv[1:] or list(CASES):
        if name.startswith("wrap"):  # wrap<L>[s<seed>]: player Wrap vs three Rattata L<L>; a trap tick that kills needs the hit to leave 1..maxHP/16
            lv, _, sd = name[4:].partition("s")
            CASES[name] = ([mon(RATTATA, 50, WRAP)] * 3, [mon(RATTATA, int(lv), SPLASH)] * 3)
            PRESSES[name] = (300, 500)
            if sd: SEEDS[name] = int(sd)
        plr, foe = CASES[name]
        for scene in ("on", "off"):
            lab = json.loads(json.dumps(base))
            lab["profile"] = f"battle-scene-{scene}"
            lab["overrides"]["parties"] = {"player": plr, "opponent": foe}
            lab["trace"]["segments"] = spam(PRESSES[name][scene == "on"])
            lab["seed"] = SEEDS.get(name, lab["seed"])
            json.dump(lab, open(LAB / f"etk3-{name}-{scene}.json", "w"))
        print("etk3-" + name)
