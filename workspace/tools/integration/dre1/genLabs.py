#!/usr/bin/env python3
"""dre1: write the Dream Eater lab matrix into tools/battle-lab/ (run from workspace/). Each lab is mechanicLab, seed 1, Rattata-class parties, written -on and -off.
Names dre1-{side}{eff}{hp}{kind}-{scene}:
  side p = the player Dream Eaters (Snorlax L50 [Spore, Dream Eater x3]), o = the foe Dream Eaters (Snorlax L50, same moves, AI-chosen).
  eff  n / s / r = the message after the hit: none (target Rattata L50) / "It's super effective!" (Koffing L50, Poison) / "It's not very effective..." (Abra L50, Psychic).
  hp   f / d = the Dream Eater user is at full hp / damaged when the heal bar runs (the target Tackles on turn 1 instead of Splashing).
  kind l / k = the target survives (L50) / is fainted (L12).
  sub: dre1-p{eff}{hp}l-sub-{scene}: [Substitute, Spore, Dream Eater x2] = the user is behind a Substitute (hp 3/4, so the heal bar is not empty) at the Dream Eater turn (turn 3).
Turn order is made by speed only (Snorlax is slower than Koffing / Abra / Rattata; the target acts first on turn 1, so a Tackle damages the user before Spore)."""
import json, copy
BASE = json.load(open("tools/battle-lab/aud242g-dreameater-sleep-player-on.json"))
IVS = dict(hp=31, attack=31, defense=31, speed=31, spAttack=31, spDefense=31)
EVS = dict(hp=0, attack=0, defense=0, speed=0, spAttack=0, spDefense=0)
def mon(species, level, moves):
    moves = (list(moves) * 4)[:4] if len(moves) < 4 else list(moves)
    return dict(species=species, level=level, nature=0, ivs=IVS, evs=EVS, moves=moves, ppUps=[0, 0, 0, 0], item=0, abilitySlot=0)
SNORLAX, RATTATA, KOFFING, ABRA = 143, 19, 109, 63
SPORE, DREAM, SUBST, TACKLE, SPLASH, SEISMIC = 147, 138, 164, 33, 150, 69
TARGET = {"n": RATTATA, "s": KOFFING, "r": ABRA}
def seg(frames, *buttons): return {"frames": frames, "buttons": list(buttons)}
def turn(slot, wait):
    pick = [seg(2, "A")] if slot == 0 else [seg(2, "RIGHT" if slot == 1 else "DOWN"), seg(10), seg(2, "A")]
    return [seg(2, "A"), seg(18)] + (pick if slot else [seg(2, "A")]) + [seg(wait)]
def trace_p(sub):
    return turn(0, 1000) + turn(1, 1000) + turn(2, 1800) if sub else turn(0, 1000) + turn(1, 1800)
def trace_o(sub): return turn(0, 1000) + turn(0, 1000) + turn(0, 1800)
def lab(side, eff, hp, kind, scene, sub=False):
    d = copy.deepcopy(BASE); d["profile"] = "battle-scene-" + scene
    lvl = 12 if kind == "k" else 50
    tmove = TACKLE if hp == "d" else SPLASH
    user_moves = [SUBST, SPORE, DREAM, DREAM] if sub else [SPORE, DREAM, DREAM, DREAM]
    user = [mon(SNORLAX, 50, user_moves)] + [mon(RATTATA, 50, [2])] * 2
    tgt = [mon(TARGET[eff], lvl, [tmove])] + [mon(RATTATA, 50, [SEISMIC])] * 2
    d["overrides"] = {"parties": {"player": user, "opponent": tgt} if side == "p" else {"player": tgt, "opponent": user}}
    d["trace"] = {"segments": (trace_p if side == "p" else trace_o)(sub)}
    return d
labs = {}
for scene in ("on", "off"):
    for side in "po":
        for eff in "nsr":
            for hp in "fd":
                labs[f"dre1-{side}{eff}{hp}l-{scene}"] = lab(side, eff, hp, "l", scene)
        labs[f"dre1-{side}sfk-{scene}"] = lab(side, "s", "f", "k", scene)
    for side in "po":
        labs[f"dre1-{side}sfl-sub-{scene}"] = lab(side, "s", "f", "l", scene, True)
for n, d in labs.items(): json.dump(d, open(f"tools/battle-lab/{n}.json", "w"), indent=1)
print("\n".join(labs))
