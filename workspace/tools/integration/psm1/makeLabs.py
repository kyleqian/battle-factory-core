#!/usr/bin/env python3
"""psm1: both-sides-faint labs (t2u1 Next 3 / 6): an Explosion carrier that KOs a low-level target, the player then picks a replacement and the foe AI sends in.
usage: makeLabs.py  (run from workspace/; writes tools/battle-lab/psm1-*-{on,off}.json)"""
import copy
import json
from pathlib import Path

LAB = Path(__file__).resolve().parent.parent.parent / "battle-lab"
base = json.load(open(LAB / "pic7-player-faint-send-in-on.json"))


def mon(species, level, move, item=0):
    m = copy.deepcopy(base["overrides"]["parties"]["player"][0])
    m.update({"species": species, "level": level, "moves": [move] * 4, "item": item})
    return m


def trace(wait1=538, wait2=148, wait3=200):
    return {"segments": [
        {"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]},
        {"frames": wait1, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": wait2, "buttons": []},
        {"frames": 2, "buttons": ["A"]}, {"frames": wait3, "buttons": []}, {"frames": 2, "buttons": ["DOWN"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]},
        {"frames": 28, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 700, "buttons": []}]}


def lab(profile, player, opponent, tr):
    d = copy.deepcopy(base)
    d["profile"] = profile
    d["overrides"]["parties"] = {"player": player, "opponent": opponent}
    d["trace"] = tr
    return d


def put(name, d):
    (LAB / f"psm1-{name}.json").write_text(json.dumps(d) + "\n")


for scene in ("on", "off"):
    prof = f"battle-scene-{scene}"
    # player Explosion KOs a level-5 foe: both faint, player replaces first then the foe
    put(f"bothko-player-{scene}", lab(prof, [mon(19, 50, 153), mon(19, 50, 33), mon(19, 50, 33)], [mon(19, 5, 33), mon(19, 50, 33), mon(19, 50, 33)], trace()))
    # foe Explosion KOs a level-5 player lead: both faint
    put(f"bothko-foe-{scene}", lab(prof, [mon(19, 5, 33), mon(19, 50, 33), mon(19, 50, 33)], [mon(19, 50, 153), mon(19, 50, 33), mon(19, 50, 33)], trace()))

# item 6: the target faints to a contact hit and Rough Skin hurts the attacker before the summary (T2U s5084 d0)
for scene in ("on", "off"):
    prof = f"battle-scene-{scene}"
    sharp = mon(331, 5, 33)
    put(f"roughskin-foe-{scene}", lab(prof, [mon(19, 50, 10)] * 3, [sharp, mon(19, 50, 33), mon(19, 50, 33)], {"segments": [
        {"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 360, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 900, "buttons": []}]}))

# item 5: Mean Look (212) / Spider Web (169) body timing, both sides
for scene in ("on", "off"):
    prof = f"battle-scene-{scene}"
    tr = {"segments": [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 700, "buttons": []}]}
    for name, mv in (("meanlook", 212), ("spiderweb", 169)):
        put(f"{name}-player-{scene}", lab(prof, [mon(19, 50, mv)] * 3, [mon(19, 50, 33)] * 3, tr))
        put(f"{name}-foe-{scene}", lab(prof, [mon(19, 50, 10)] * 3, [mon(19, 50, mv)] * 3, tr))
