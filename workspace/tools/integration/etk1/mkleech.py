#!/usr/bin/env python3
"""etk1 (lead A) labs (tools/battle-lab/etk1-lf*-{on,off}.json): the end-turn Leech Seed drain after the victim's Leftovers heal with a LONG bar (the corpus windows heal 11 HP = a 12-row bar; t2k15's Rattata heals 5).
Snorlax L<level> both sides; speed EV 252 on the player. lfs: the foe seeds the player (Leftovers); lfo: the player seeds the foe (Leftovers). lsr: the player seeds the foe and the SEEDER holds the Leftovers (the foe Earthquakes it, so the heal runs); lsq: the foe seeds the player and the foe (the seeder) holds them (the player Earthquakes it).
usage: mkleech.py [NAME ...] (all when none); NAME is KIND-LEVEL-SCENE, e.g. lfs-38-on"""
import json, sys
from pathlib import Path
LAB = Path(__file__).resolve().parents[2] / "battle-lab"
base = json.load(open(LAB / "wtl1-rain-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}
SNORLAX, LEFTOVERS, LEECH_SEED, HARDEN, TACKLE = 143, 200, 73, 106, 89
def mon(level, moves, item, fast):
    return {"species": SNORLAX, "level": level, "nature": 0, "ivs": IV, "evs": dict(EV, speed=252) if fast else EV, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": item, "abilitySlot": 0}
KINDS = {"lfs": ([HARDEN], LEFTOVERS, [LEECH_SEED], 0), "lfo": ([LEECH_SEED], 0, [HARDEN], LEFTOVERS),
         "lsr": ([LEECH_SEED], LEFTOVERS, [TACKLE], 0), "lsq": ([TACKLE], 0, [LEECH_SEED], LEFTOVERS)}
def make(kind, level, scene):
    pm, pi, fm, fi = KINDS[kind]
    lab = json.loads(json.dumps(base)); lab["profile"] = f"battle-scene-{scene}"
    lab["overrides"]["parties"] = {"player": [mon(level, pm, pi, True)] * 3, "opponent": [mon(level, fm, fi, False)] * 3}
    seg = []
    for _ in range(3):
        seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}]
    lab["trace"]["segments"] = seg
    return lab
# rnl / snl: weather then the victim's Leftovers heal then the drain: the fast player seeds the foe on turn 1, the slow foe repeats Rain Dance (rnl: turns 1..4 continue, 5 stops) / Sandstorm (snl) and holds Leftovers
import importlib.util
_spec = importlib.util.spec_from_file_location("hds1gen", Path(__file__).resolve().parents[1] / "hds1" / "mklabs.py"); h = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(h)
RAIN_DANCE, SANDSTORM = 240, 201
DOUBLE_EDGE = 38
# rnq / snq: the fast SEEDER holds the Leftovers and is hurt by its own Double-Edge recoil, so its heal runs first in the turn order, then the slow foe's drain
WEATHER = {"rnl": (RAIN_DANCE, False), "snl": (SANDSTORM, False), "rnq": (RAIN_DANCE, True), "snq": (SANDSTORM, True)}
def make_mirror(level, scene, turns=5):
    lab = json.loads(json.dumps(base)); lab["profile"] = f"battle-scene-{scene}"
    lab["overrides"]["parties"] = {"player": [mon(level, [RAIN_DANCE, 89, 89, 89], 0, False)] * 3, "opponent": [mon(50, [LEECH_SEED], LEFTOVERS, False)] * 3}
    picks = [1] * (turns - 1)
    lab["trace"]["segments"] = h.FIRST + sum((h.press(sl, 1100) for sl in picks), [])
    return lab
def make_weather(kind, level, scene, turns=5):
    lab = json.loads(json.dumps(base)); lab["profile"] = f"battle-scene-{scene}"
    move, seeder_heals = WEATHER[kind]
    player = mon(level, [LEECH_SEED, DOUBLE_EDGE, DOUBLE_EDGE, DOUBLE_EDGE] if seeder_heals else [LEECH_SEED, HARDEN, HARDEN, HARDEN], LEFTOVERS if seeder_heals else 0, True)
    lab["overrides"]["parties"] = {"player": [player] * 3, "opponent": [mon(level, [move], 0 if seeder_heals else LEFTOVERS, False)] * 3}
    picks = [0] + [1] * (turns - 1)
    lab["trace"]["segments"] = h.FIRST + sum((h.press(sl, 1100 if i < len(picks) - 1 else 1500) for i, sl in enumerate(picks[1:])), [])
    lab["trace"]["segments"] = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}] + lab["trace"]["segments"][4:]
    return lab
# wsd: the seeded player (Wish, then Reflect / Double Team) vs a Leech Seed foe whose other moves are stat-ups: Wish heal then the drain
WISH, REFLECT, DOUBLE_TEAM = 273, 115, 104
def make_wish(kind, level, scene, turns=4):
    lab = json.loads(json.dumps(base)); lab["profile"] = f"battle-scene-{scene}"
    foe = {"wsd": [LEECH_SEED, DOUBLE_TEAM, DOUBLE_TEAM, DOUBLE_TEAM], "wse": [LEECH_SEED, HARDEN, HARDEN, HARDEN], "wsf": [LEECH_SEED] * 4}[kind]
    lab["overrides"]["parties"] = {"player": [mon(level, [WISH, REFLECT, REFLECT, REFLECT], 0, False)] * 3, "opponent": [mon(level, foe, 0, True)] * 3}
    picks = [0] + [1] * (turns - 1)
    lab["trace"]["segments"] = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}] + sum((h.press(sl, 1100) for sl in picks[1:]), [])
    return lab
# apl: the faster Leftovers Snorlax (Harden) is hit by the slower Togetic's Ancient Power (Serene Grace, 20%): when the all-stats secondary fires the turn's last move is followed by the Leftovers heal (T2E s6774 d15 / d24 / d25)
TOGETIC, ANCIENT_POWER = 176, 246
def make_ap(seed, scene, turns=4):
    lab = json.loads(json.dumps(base)); lab["profile"] = f"battle-scene-{scene}"; lab["seed"] = seed
    foe = dict(mon(50, [ANCIENT_POWER], 0, False), species=TOGETIC, abilitySlot=1)
    lab["overrides"]["parties"] = {"player": [mon(50, [HARDEN], LEFTOVERS, True)] * 3, "opponent": [foe] * 3}
    seg = []
    for _ in range(turns):
        seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}]
    seg[-1]["frames"] = 1800
    lab["trace"]["segments"] = seg
    return lab
if __name__ == "__main__":
    for name in [n for n in sys.argv[1:] if n.startswith("apl-")]:
        _, seed, scene = name.split("-")
        (LAB / f"etk1-{name}.json").write_text(json.dumps(make_ap(int(seed), scene))); print(name)
    for name in [n for n in sys.argv[1:] if not n.startswith("apl-")] or ([] if sys.argv[1:] else None) or [f"{k}-38-{s}" for k in KINDS for s in ("on", "off")]:
        kind, level, scene = name.split("-")
        (LAB / f"etk1-{name}.json").write_text(json.dumps(make_wish(kind, int(level), scene) if kind in ("wsd", "wse", "wsf") else make_mirror(int(level), scene) if kind == "rnm" else make_weather(kind, int(level), scene) if kind in WEATHER else make(kind, int(level), scene)))
        print(name)
