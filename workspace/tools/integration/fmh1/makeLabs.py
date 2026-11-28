#!/usr/bin/env python3
"""fmh1 labs (S11, ISSUES #219; T2U s5069 d10 held-item heal then a White Herb faint-kill Overheat; T2U s2058 d2 failed Leech Seed then the end-turn drain).
usage: makeLabs.py [heal|pulse|seed] (default both)  (run from workspace/; writes tools/battle-lab/fmh1-*-{on,off}.json)
heal: pl = the player's Charizard opens with Ember (the foe's Leftovers / Sitrus heals at the end of turn 1), then Overheats the foe to death on turn 2 with a White Herb; fo = the foe's Charizard (AI, Overheat only, no herb: its first-turn Overheat would fire the herb at MoveEnd, a separate head) hits the player's
      bulky Chansey (Leftovers) on turn 1 and KOs it on turn 2. noheal = the same with no held heal item (control)."""
import copy
import json
import sys
from pathlib import Path

LAB = Path(__file__).resolve().parent.parent.parent / "battle-lab"
base = json.load(open(LAB / "pic7-player-faint-send-in-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, level, moves, item=0):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": moves, "ppUps": [0] * 4, "item": item, "abilitySlot": 0}


def lab(profile, player, opponent, tr):
    d = copy.deepcopy(base)
    d["profile"] = profile
    d["overrides"]["parties"] = {"player": player, "opponent": opponent}
    d["trace"] = {"segments": tr}
    return d


def put(name, d):
    (LAB / f"fmh1-{name}.json").write_text(json.dumps(d) + "\n")


def press(b, f=2):
    return {"frames": f, "buttons": [b]}


def idle(f):
    return {"frames": f, "buttons": []}


TURN = [press("A"), idle(18), press("A")]
TURN2R = [press("A"), idle(18), press("RIGHT"), idle(18), press("A")]
TAIL = [x for _ in range(7) for x in (idle(120), press("A"))] + [idle(300)]
LEFT, SITRUS, HERB, CHARIZARD, GLALIE, CHANSEY = 200, 139, 180, 6, 347, 113

PULSE = [x for _ in range(70) for x in (press("A", 1), idle(16))]  # romDecisionDriver.py: one A pulse every 17 frames

what = sys.argv[1] if len(sys.argv) > 1 else "all"
for scene in ("on", "off"):
    prof = f"battle-scene-{scene}"
    if what in ("pulse", "all"):
        for ph in (0, 4, 8, 12):
            put(f"pl-lefko-p{ph}-{scene}", lab(prof, [mon(CHARIZARD, 50, [52, 315, 315, 315], HERB)] * 3, [mon(GLALIE, 50, [315] * 4, LEFT)] * 3, TURN + [idle(1500)] + TURN2R + [idle(ph + 1)] + PULSE))
        put(f"pl-noheal-p0-{scene}", lab(prof, [mon(CHARIZARD, 50, [52, 315, 315, 315], HERB)] * 3, [mon(GLALIE, 50, [315] * 4)] * 3, TURN + [idle(1500)] + TURN2R + [idle(1)] + PULSE))
    if what in ("heal", "all"):
        for tag, item in (("lefko", LEFT), ("noheal", 0)):
            put(f"pl-{tag}-{scene}", lab(prof, [mon(CHARIZARD, 50, [52, 315, 315, 315], HERB)] * 3, [mon(GLALIE, 50, [315] * 4, item)] * 3, TURN + [idle(1500)] + TURN2R + TAIL))
            put(f"fo-{tag}-{scene}", lab(prof, [mon(CHANSEY, 50, [2] * 4, item)] * 3, [mon(CHARIZARD, 85, [315] * 4)] * 3, TURN + [idle(1500)] + TURN + TAIL))
    if what in ("seed", "all"):
        EMBER, LEECHSEED, SNORLAX = 52, 73, 143  # Splash has no body adapter (-92 noise)
        # fo-seed: the foe's Chansey (AI, Leech Seed only) seeds the player's Snorlax on turn 1; its turn-2 Leech Seed FAILS (already seeded) and the end-turn drain follows. pl-seed: the player does the same to a foe Snorlax.
        put(f"fo-seed-{scene}", lab(prof, [mon(SNORLAX, 50, [EMBER] * 4)] * 3, [mon(CHANSEY, 50, [LEECHSEED] * 4)] * 3, TURN + [idle(1500)] + TURN + TAIL))
        put(f"pl-seed-{scene}", lab(prof, [mon(CHANSEY, 50, [LEECHSEED] * 4)] * 3, [mon(SNORLAX, 50, [EMBER] * 4)] * 3, TURN + [idle(1500)] + TURN + TAIL))
