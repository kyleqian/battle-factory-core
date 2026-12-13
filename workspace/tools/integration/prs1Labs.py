#!/usr/bin/env python3
"""prs1: double Perish Song faint labs (docs/prs1-double-perish-faint.md), both scenes -> tools/battle-lab/prs1-<case>-{on,off}.json.
Both active Pokemon reach Perish count 0 in the same end turn; the cases differ in which side's mon is its side's LAST one and in turn order.
  a = foe last, player non-last   b = player last, foe non-last   c = both last   d = both non-last
  suffix pf = the player's Perish mon is faster, ff = the foe's is faster.
Tools used to reach the shape with real moves only: Explosion (a mon faints itself), Seismic Toss (fixed damage = level), Ingrain (the foe AI cannot switch a
rooted mon out at perishSongTimer 0, battle_ai_switch_items.c ShouldSwitchIfPerishSong / ShouldSwitch), Splash. usage: prs1Labs.py [case ...]"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).parent.parent / "battle-lab"
base = json.load(open(LAB / "wtl1-rain-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}
RATTATA, SNORLAX, SHUCKLE, BLISSEY = 19, 143, 213, 242
SPLASH, SEISMIC, PERISH, EXPLOSION, INGRAIN = 150, 69, 195, 153, 275


def mon(species, level, move):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": [move] * 4, "ppUps": [0] * 4, "item": 0, "abilitySlot": 0}


A = lambda n=2: {"frames": n, "buttons": ["A"]}
I = lambda n: {"frames": n, "buttons": []}
DOWN = {"frames": 2, "buttons": ["DOWN"]}
TURN = [A(), I(18), A()]  # open Fight, pick slot 0 (all four slots are the same move)
WAIT = 1500
KILL = 3000  # a turn that ends in a foe faint + AI send-in
TAIL = [I(900), A(), I(600), A(), I(2000), A(), I(2000)]  # the last turn's faint text(s) wait for A


def replace(downs):
    """forced party menu after a player faint: cursor starts on the fainted slot 0; `downs` DOWN presses, A (select), A (send out)."""
    seg = [I(900), A(), I(300)]  # "X fainted!" waits for A; the party menu opens ~150 frames later
    for _ in range(downs):
        seg += [DOWN, I(18)]
    return seg + [A(), I(28), A()]


# Speeds (IV 31, EV 0): Rattata L50 92, Rattata L24 47, Snorlax L30 32, Snorlax L25 27, Shuckle 15-25. The engine's end-of-battle check (roundController
# assertSamePartyIdentity) needs every hp <= the staged real party's maxHp: foe [143, 138, 162], player [165, 251, 186], so the foe mons are small.
def case_a(pf):
    # P1 Seismic Toss (dmg = level 24) x4 slots kills the two L5 foes, then 4 more Tosses (96) on the foe's last mon, which uses Perish Song.
    player = [mon(RATTATA if pf else SHUCKLE, 24, SEISMIC), mon(RATTATA, 50, SPLASH), mon(RATTATA, 50, SPLASH)]
    foe = [mon(RATTATA, 5, SPLASH), mon(RATTATA, 5, SPLASH), mon(SNORLAX, 30, PERISH) if pf else mon(RATTATA, 50, PERISH)]
    return player, foe, (TURN + [I(KILL)]) * 2 + (TURN + [I(WAIT)]) * 3 + TURN + TAIL


def last_mon(pf):  # (player Perish mon, foe's active mon)
    return (mon(RATTATA, 50, PERISH), SNORLAX, 25) if pf else (mon(SHUCKLE, 50, PERISH), RATTATA, 50)


def case_b(pf):
    p3, fs, fl = last_mon(pf)
    player = [mon(RATTATA, 10, EXPLOSION), mon(RATTATA, 10, EXPLOSION), p3]
    foe = [mon(fs, fl, INGRAIN) for _ in range(3)]
    return player, foe, TURN + replace(1) + [I(WAIT)] + TURN + replace(2) + [I(WAIT)] + (TURN + [I(WAIT)]) * 3 + TURN + TAIL


def case_c(pf):
    p3, fs, fl = last_mon(pf)
    player = [mon(RATTATA, 10, EXPLOSION), mon(RATTATA, 10, EXPLOSION), p3]
    foe = [mon(RATTATA, 10, EXPLOSION), mon(RATTATA, 10, EXPLOSION), mon(fs, fl, SPLASH)]
    return player, foe, TURN + replace(1) + [I(WAIT)] + TURN + replace(2) + [I(WAIT)] + (TURN + [I(WAIT)]) * 3 + TURN + TAIL


def case_d(pf):
    p3, fs, fl = last_mon(pf)
    player = [p3, mon(RATTATA, 50, SPLASH), mon(RATTATA, 50, SPLASH)]
    foe = [mon(fs, fl, INGRAIN) for _ in range(3)]
    return player, foe, (TURN + [I(WAIT)]) * 3 + TURN + replace(1) + [I(2500)]


CASES = {}
for k, fn in (("a", case_a), ("b", case_b), ("c", case_c), ("d", case_d)):
    CASES[k + "-pf"] = fn(True)
    CASES[k + "-ff"] = fn(False)

want = sys.argv[1:] or list(CASES)
for name in want:
    plr, foe, seg = CASES[name]
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base))
        lab["profile"] = f"battle-scene-{scene}"
        lab["overrides"]["parties"] = {"player": plr, "opponent": foe}
        lab["trace"]["segments"] = seg
        json.dump(lab, open(LAB / f"prs1-{name}-{scene}.json", "w"))
    print("prs1-" + name)
