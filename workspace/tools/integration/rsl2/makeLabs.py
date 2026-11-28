#!/usr/bin/env python3
"""rsl2 labs: (1) Rock Slide (157) after a status move vs after a damaging move vs first (T2U s8905 d19, psm1 "Left" (c)); (2) damage-matchable Rollout (205) / Ice Ball (301) bodies, both sides.
usage: makeLabs.py  (run from workspace/; writes tools/battle-lab/rsl2-*-{on,off}.json)"""
import copy
import json
from pathlib import Path

LAB = Path(__file__).resolve().parent.parent.parent / "battle-lab"
base = json.load(open(LAB / "pic7-player-faint-send-in-on.json"))


def mon(species, level, move, item=0):
    m = copy.deepcopy(base["overrides"]["parties"]["player"][0])
    m.update({"species": species, "level": level, "moves": [move] * 4, "item": item})
    return m


def lab(profile, player, opponent, tr):
    d = copy.deepcopy(base)
    d["profile"] = profile
    d["overrides"]["parties"] = {"player": player, "opponent": opponent}
    d["trace"] = tr
    return d


def put(name, d):
    (LAB / f"rsl2-{name}.json").write_text(json.dumps(d) + "\n")


def one_turn(wait=700):
    return {"segments": [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": wait, "buttons": []}]}


for scene in ("on", "off"):
    prof = f"battle-scene-{scene}"
    # foe Rock Slide; the player is faster (L60) and opens with a status / damaging move, or slower (L40) so the Rock Slide is the first action
    for name, mv in (("web", 169), ("meanlook", 212), ("leer", 43), ("dragonrage", 82)):
        put(f"rs-after-{name}-{scene}", lab(prof, [mon(19, 60, mv)] * 3, [mon(19, 50, 157)] * 3, one_turn()))
    put(f"rs-first-{scene}", lab(prof, [mon(19, 40, 33)] * 3, [mon(19, 50, 157)] * 3, one_turn()))
    # the player's Rock Slide after the foe's status / damaging move (the foe is faster)
    for name, mv in (("web", 169), ("dragonrage", 82)):
        put(f"rsp-after-{name}-{scene}", lab(prof, [mon(19, 40, 157)] * 3, [mon(19, 50, mv)] * 3, one_turn()))
    put(f"rsp-first-{scene}", lab(prof, [mon(19, 60, 157)] * 3, [mon(19, 50, 33)] * 3, one_turn()))

# (2) Rollout (205) / Ice Ball (301) bodies on damage-matchable labs: a level-5 Rattata locker (damage 2 per hit on a sturdy target: the engine and the ROM agree without a roll search) against a level-100
# target that only Leers (a no-damage filler whose body the engine models; Splash has no body adapter and runs ~92 rows short per use).
# a / f: the locker is faster than the target (a Timid max-Speed Rattata against a Speed-minimum Shuckle); c / s: the locker is slower (against Snorlax). a, c: player locks; f, s: the foe locks (the player presses A every 30 frames).
# OFFSETS (env RSL2_OFFSETS, '{"ro-a-on": n}'): an optional leading idle wait per lab; offsets 3..17 did not move the ROM's rolls (same hp deltas), so the committed labs use none.
import os

IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
IV0 = {k: 0 for k in IV}
EV = {k: 0 for k in IV}
EVSPE = dict(EV, speed=252)
OFFSETS = json.loads(os.environ.get("RSL2_OFFSETS", "{}")) or {}


def lmon(species, level, move, nature=0, ivs=IV, evs=EV):
    return {"species": species, "level": level, "nature": nature, "ivs": ivs, "evs": evs, "moves": [move] * 4, "ppUps": [0] * 4, "item": 0, "abilitySlot": 0}


LEER = 43
for scene in ("on", "off"):
    prof = f"battle-scene-{scene}"
    for mname, mid in (("ro", 205), ("ib", 301)):
        fast = lmon(19, 5, mid, nature=10, evs=EVSPE)  # Timid, 252 Speed EVs
        slow = lmon(19, 5, mid)
        shuckle, snor = lmon(213, 100, LEER, nature=7, ivs=IV0), lmon(143, 100, LEER)
        for tag, locker, tgt, player_locks in (("a", fast, shuckle, True), ("c", slow, snor, True), ("f", fast, shuckle, False), ("s", slow, snor, False)):
            off = OFFSETS.get(f"{mname}-{tag}-{scene}", OFFSETS.get(f"{mname}-{tag}", 0))
            lead = [{"frames": off, "buttons": []}] if off else []
            if player_locks:
                segs = lead + [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 2200, "buttons": []}]
                parties = ([locker] * 3, [tgt] * 3)
            else:
                segs = lead + [seg for _ in range(75) for seg in ({"frames": 2, "buttons": ["A"]}, {"frames": 28, "buttons": []})]
                parties = ([tgt] * 3, [locker] * 3)
            put(f"{mname}-{tag}-{scene}", lab(prof, parties[0], parties[1], {"segments": segs}))
