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
