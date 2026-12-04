#!/usr/bin/env python3
"""lst1 labs: Leech Seed tick / Leftovers heal behind a Substitute, scene ON/OFF. Usage: makeLabs.py (writes tools/battle-lab/lst1-*.json)."""
import json, copy, os
BASE = os.path.join(os.path.dirname(__file__), "../../battle-lab/t2k15-seedself-on.json")
OUT = os.path.join(os.path.dirname(__file__), "../../battle-lab")
base = json.load(open(BASE))
IV = dict(hp=31, attack=31, defense=31, speed=31, spAttack=31, spDefense=31)

def mon(moves, item, speed_ev, species=19):
    return {"species": species, "level": 50, "nature": 0, "ivs": dict(IV),
            "evs": {"hp": 0, "attack": 0, "defense": 0, "speed": speed_ev, "spAttack": 0, "spDefense": 0},
            "moves": moves, "ppUps": [0, 0, 0, 0], "item": item, "abilitySlot": 0}

def seg(frames, *buttons):
    return {"frames": frames, "buttons": list(buttons)}

def lab(name, player, opponent, segments, profile):
    d = copy.deepcopy(base)
    d["profile"] = profile
    d["overrides"]["parties"]["player"] = [copy.deepcopy(player) for _ in range(3)]
    d["overrides"]["parties"]["opponent"] = [copy.deepcopy(opponent) for _ in range(3)]
    d["trace"]["segments"] = segments
    json.dump(d, open(os.path.join(OUT, name + ".json"), "w"), indent=1)

LEFTOVERS = 200
HARDEN, SUB, SEED, TACKLE = 106, 164, 73, 33
# player seeded (foe seeds), the player holds Leftovers: turn 1 Harden, turn 2 Substitute (heal + tick behind the doll), turn 3 Substitute again (fails)
turn1 = [seg(2, "A"), seg(18), seg(2, "A"), seg(1100)]
turn_sub1 = [seg(2, "A"), seg(18), seg(2, "RIGHT"), seg(6), seg(2, "A"), seg(1100)]
turn_sub = [seg(2, "A"), seg(18), seg(2, "A"), seg(1100)]
for prof, sfx in (("battle-scene-on", "on"), ("battle-scene-off", "off")):
    lab(f"lst1-sub-seedself-{sfx}", mon([HARDEN, SUB, SUB, SUB], LEFTOVERS, 252), mon([SEED] * 4, 0, 0), turn1 + turn_sub1 + turn_sub, prof)
    # the player seeds the foe (turn 1), substitutes (turn 2) and fails to (turn 3); Leftovers heals it behind the doll, the foe's drain animation plays
    lab(f"lst1-sub-seeder-{sfx}", mon([SEED, SUB, SUB, SUB], LEFTOVERS, 252), mon([HARDEN] * 4, 0, 0), turn1 + turn_sub1 + turn_sub, prof)
    # the foe seeds the player (turn 1); the player substitutes twice with Leftovers (the drain behind the doll)
    # control: a foe that substitutes after the player's seed
    lab(f"lst1-sub-seedfoe-{sfx}", mon([SEED] * 4, 0, 252), mon([SUB] * 4, LEFTOVERS, 0), turn_sub + turn_sub + turn_sub, prof)

# lst1 rain tick: Rain Dance (turn 1) then a hit / Roar as the turn's last move; the Rain tick follows a Shell Bell heal of the player / foe, a plain hit, and a Roar switch-in
RAIN, ROAR, SHELL_BELL, TOSS, SNORLAX = 240, 46, 219, 69, 143
turn_rain = [seg(2, "A"), seg(18), seg(2, "A"), seg(1400)]
turn_slot2 = [seg(2, "A"), seg(18), seg(2, "RIGHT"), seg(6), seg(2, "A"), seg(1400)]
turn_again = [seg(2, "A"), seg(18), seg(2, "A"), seg(1400)]
rain_turns = turn_rain + turn_slot2 + turn_again
for prof, sfx in (("battle-scene-on", "on"), ("battle-scene-off", "off")):
    lab(f"lst1-rain-sbell-pl-{sfx}", mon([RAIN, TOSS, TOSS, TOSS], SHELL_BELL, 0, SNORLAX), mon([TOSS] * 4, 0, 252, SNORLAX), rain_turns, prof)
    lab(f"lst1-rain-sbell-fo-{sfx}", mon([RAIN, TOSS, TOSS, TOSS], 0, 252, SNORLAX), mon([TOSS] * 4, SHELL_BELL, 0, SNORLAX), rain_turns, prof)
    lab(f"lst1-rain-hit-pl-{sfx}", mon([RAIN, TOSS, TOSS, TOSS], 0, 0, SNORLAX), mon([TOSS] * 4, 0, 252, SNORLAX), rain_turns, prof)
    lab(f"lst1-rain-roar-pl-{sfx}", mon([RAIN, ROAR, ROAR, ROAR], 0, 0, SNORLAX), mon([TOSS] * 4, 0, 252, SNORLAX), rain_turns, prof)

# the sibling weathers (Sunny Day 241, Sandstorm 201, Hail 258) with the same Shell Bell last move
for wname, wmove in (("sun", 241), ("sand", 201), ("hail", 258)):
    for prof, sfx in (("battle-scene-on", "on"), ("battle-scene-off", "off")):
        lab(f"lst1-{wname}-sbell-pl-{sfx}", mon([wmove, TOSS, TOSS, TOSS], SHELL_BELL, 0, SNORLAX), mon([TOSS] * 4, 0, 252, SNORLAX), rain_turns, prof)
