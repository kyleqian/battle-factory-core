#!/usr/bin/env python3
"""hpb1: short-drain hp bar labs tools/battle-lab/hpb1-<kind>-<p|f>-{on,off}.json (mhf1 "Left" 1: T2T s8651 d4 ON, a 16-HP kill drain, ROM ~17 rows vs the engine's 28).
kN (N = 1 4 8 16 32 ...): a Rattata L50 (fast) uses Dragon Rage (40) on a Dunsparce whose max HP is 80 + N: turns 1 and 2 hit 40 each, turn 3 KILLS with an N-HP drain on a partial bar
  (the defender uses Tackle; the Dunsparce L10-L30 is slower). nN: kdN / knN: the same kill with Double Kick (slot 4: a one-hit multi-hit loop, mhf1's shape; p only; kd = Dunsparce, super effective, kn = Mudkip, neutral = T2T s8651 d4's shape); a Rattata L=N uses Seismic Toss (N fixed damage, a non-kill N-HP drain) on a full-HP Dunsparce L10 (49 HP) for one turn.
  p = the player's Rattata attacks (the foe's Dunsparce takes the drain), f = the foe's Rattata attacks (the player's Dunsparce takes it and, on a kill, picks a replacement).
usage: makeLabs.py   (existing files are replaced)"""
import json
from pathlib import Path

LAB = Path(__file__).resolve().parents[2] / "battle-lab"
base = json.load(open(LAB / "etp1-willowisp-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}


def mon(species, level, move, hpev=0, moves=None):
    ev = {k: 0 for k in IV}
    ev["hp"] = hpev
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": ev, "moves": moves or [move] * 4, "ppUps": [0] * 4, "item": 0, "abilitySlot": 0}


def hp(base_hp, level, ev):
    return (2 * base_hp + 31 + ev // 4) * level // 100 + level + 10


RAT, DUN, MUD = 19, 206, 283
DR, ST, TACKLE, DK = 82, 69, 33, 24


def dunsparce(target_hp, base_hp=100):
    for level in range(10, 40):
        for ev in range(0, 253, 4):
            if hp(base_hp, level, ev) == target_hp:
                return level, ev
    raise SystemExit(f"no species with {target_hp} hp")


def turn(wait):
    return [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": wait, "buttons": []}]


LABS = {}
for n in (1, 4, 8, 16, 32):
    level, ev = dunsparce(80 + n)
    LABS[f"k{n}"] = (mon(RAT, 50, DR), mon(DUN, level, TACKLE, ev), 3)
for n in (4, 16, 32):
    level, ev = dunsparce(80 + n)
    LABS[f"kd{n}"] = (mon(RAT, 50, DR, moves=[DR, DR, DR, DK]), mon(DUN, level, TACKLE, ev), 3)
for n in (4, 16, 32):
    level, ev = dunsparce(80 + n, 50)
    LABS[f"kn{n}"] = (mon(RAT, 50, DR, moves=[DR, DR, DR, DK]), mon(MUD, level, TACKLE, ev), 3)
for n in (4, 8, 16, 32):
    LABS[f"n{n}"] = (mon(RAT, n, ST), mon(DUN, 10, TACKLE, 252), 1)
for kind, (att, tgt, turns) in LABS.items():
    for side in ("p" if kind[:2] in ("kd", "kn") else "pf"):
        for scene in ("on", "off"):
            name = f"hpb1-{kind}-{side}-{scene}"
            lab = dict(base)
            lab["profile"] = f"battle-scene-{scene}"
            lab["seed"] = 1
            sides = ("player", "opponent") if side == "p" else ("opponent", "player")
            lab["overrides"] = {"parties": {sides[0]: [att] * 3, sides[1]: [tgt] * 3}}
            segs = []
            for _ in range(turns - 1):
                segs += turn(1500)
            last = turn(1500 if side == "p" else 1000)
            if kind[:2] in ("kd", "kn"):
                last[1:2] = [{"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["RIGHT"]}, {"frames": 2, "buttons": ["DOWN"]}, {"frames": 10, "buttons": []}]
            segs += last
            if side == "f" and kind.startswith("k"):
                segs += [{"frames": 2, "buttons": ["A"]}, {"frames": 60, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1000, "buttons": []}]
            lab["trace"] = {"segments": segs}
            (LAB / f"{name}.json").write_text(json.dumps(lab) + "\n")
            print(name)
