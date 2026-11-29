#!/usr/bin/env python3
"""lhp1: confusion-head + one-hit-kill labs tools/battle-lab/lhp1-<kind>-s<seed>-{on,off}.json (hpb1 "Left" 1 / 2: T2T s8651 d4 starts with the foe's confusion check, not a low-HP loop: SE 176 is ConfusionEffect's loopsewithpan).
Foe Rattata L10 (fast, Tackle only; 2 foe mons so the replacement SE 114 is reached), player Dunsparce L5 (slow): turn 1 player Flatter (260, confuses the foe); turn 2 player slot 2 (DOWN) = Dragon Rage (82) / slot 1 (RIGHT) = Double Kick (24).
kinds (ro = the foe's move is Rollout (T2T s8651 d4's foe move); a trailing m = the replay driver's A-mash trace: drm / hdm): dr (turn 2 Dragon Rage), dk (turn 2 Double Kick), hd (turn 2 Dragon Rage, foe with 2nd mon of a different species).
usage: makeLabs.py KIND SEED...   (existing files are replaced)"""
import json, sys
from pathlib import Path

LAB = Path(__file__).resolve().parents[2] / "battle-lab"
base = json.load(open(LAB / "etp1-willowisp-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}


def mon(species, level, moves, hpev=0):
    ev = {k: 0 for k in IV}
    ev["hp"] = hpev
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": ev, "moves": moves, "ppUps": [0] * 4, "item": 0, "abilitySlot": 0}


RAT, DUN, MUD = 19, 206, 283
FLATTER, DK, DR, TACKLE, ROLLOUT = 260, 24, 82, 33, 205


def turn(wait, slot=0):
    move = {1: ["RIGHT"], 2: ["DOWN"]}.get(slot)
    pick = ([{"frames": 2, "buttons": move}, {"frames": 2, "buttons": []}] if move else []) + [{"frames": 2, "buttons": ["A"]}]
    return [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}] + pick + [{"frames": wait, "buttons": []}]


def mash(slot, frames, idle):
    """the replay driver's turn: A A with short gaps, the move pick, 11 idle frames, then A every 17 frames (T2T s8651 d4's drive trace)."""
    move = {1: ["RIGHT"], 2: ["DOWN"]}.get(slot)
    seg = [{"frames": 1, "buttons": ["A"]}, {"frames": 3, "buttons": []}, {"frames": 1, "buttons": ["A"]}, {"frames": 4, "buttons": []}]
    if move:
        seg += [{"frames": 1, "buttons": move}, {"frames": 1, "buttons": []}]
    seg += [{"frames": 1, "buttons": ["A"]}, {"frames": 11, "buttons": []}]
    while frames > 0:
        seg += [{"frames": 1, "buttons": ["A"]}, {"frames": 16, "buttons": []}]
        frames -= 17
    return seg + [{"frames": idle, "buttons": []}]


SEND_IN = [{"frames": 2, "buttons": ["A"]}, {"frames": 40, "buttons": []}] * 20 + [{"frames": 600, "buttons": []}]  # the exp / faint prints and the replacement's send-in
kind, *seeds = sys.argv[1:]
for seed in seeds:
    for scene in ("on", "off"):
        name = f"lhp1-{kind}-s{seed}-{scene}"
        lab = dict(base)
        lab["profile"] = f"battle-scene-{scene}"
        lab["seed"] = int(seed)
        player = mon(DUN, 5, [FLATTER, DK, DR, TACKLE])
        foe_move = ROLLOUT if kind.startswith("ro") else TACKLE
        foe1 = mon(RAT, 10, [foe_move] * 4)
        foe2 = mon(MUD if kind == "hd" else RAT, 10, [foe_move] * 4)
        lab["overrides"] = {"parties": {"player": [player] * 3, "opponent": [foe1, foe2, foe2]}}
        t2 = turn(1500, 1) if kind == "dk" else turn(1500, 2)
        if kind.endswith("m"):
            lab["trace"] = {"segments": mash(0, 500, 700) + mash(2, 1300, 800)}
        else:
            lab["trace"] = {"segments": turn(1200) + t2 + SEND_IN * (1 if kind in ("hd", "dk") else 0)}
        (LAB / f"{name}.json").write_text(json.dumps(lab) + "\n")
        print(name)
