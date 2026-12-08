#!/usr/bin/env python3
"""hds1 labs (tools/battle-lab/hds1-*-{on,off}.json): an immobilised head (Attract / sleep) of the FOE after the player's charge turn or Focus Punch pre-pass.
Player Snorlax L50 (speed EV 252, acts first except Focus Punch); foe Snorlax L50 Harden x4. Turn 1 puts the foe in love / asleep, later turns the picks below.
usage: mklabs.py [NAME ...] (all when none); NAME is KIND-SEED-SCENE, e.g. ilc-1-on"""
import json, sys, pathlib
BATTLE_LAB = pathlib.Path(__file__).resolve().parents[2] / "battle-lab"
base = json.loads((BATTLE_LAB / "hbt1-inlove-foe-on.json").read_text())
RESET = [{"frames": 2, "buttons": ["UP"]}, {"frames": 10, "buttons": []}, {"frames": 2, "buttons": ["LEFT"]}, {"frames": 10, "buttons": []}]
def press(slot, wait=1100):
    go = {0: [], 1: [{"frames": 2, "buttons": ["RIGHT"]}, {"frames": 10, "buttons": []}], 2: [{"frames": 2, "buttons": ["DOWN"]}, {"frames": 10, "buttons": []}],
          3: [{"frames": 2, "buttons": ["DOWN"]}, {"frames": 10, "buttons": []}, {"frames": 2, "buttons": ["RIGHT"]}, {"frames": 10, "buttons": []}]}[slot]
    return [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}] + RESET + go + [{"frames": 2, "buttons": ["A"]}, {"frames": wait, "buttons": []}]
FIRST = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}]
ATTRACT, SPORE, SOLAR_BEAM, FOCUS_PUNCH, HARDEN, SPLASH = 213, 147, 76, 264, 106, 150
def make(player_moves, picks, scene, seed, foe_moves=(HARDEN,) * 4, tail=1500, foe_species=None, foe_level=None):
    d = json.loads(json.dumps(base)); d["profile"] = f"battle-scene-{scene}"; d["seed"] = seed
    for mon in d["overrides"]["parties"]["player"]: mon["moves"] = list(player_moves)
    for mon in d["overrides"]["parties"]["opponent"]:
        mon["moves"] = list(foe_moves)
        if foe_species: mon["species"] = foe_species; mon["evs"]["speed"] = 0
        if foe_level: mon["level"] = foe_level
    d["trace"]["segments"] = FIRST + sum((press(s, 1100 if i < len(picks) - 1 else tail) for i, s in enumerate(picks)), [])
    return d
# Attract / Spore turn 1, then the head's predecessor turns
KINDS = {
    "ilc": ([ATTRACT, SOLAR_BEAM, ATTRACT, ATTRACT], [1, 1, 1]),      # in love: Solar Beam charge, release, charge
    "ilf": ([ATTRACT, FOCUS_PUNCH, ATTRACT, ATTRACT], [1, 1, 1]),     # in love: Focus Punch pre-pass x3
    "slc": ([SPORE, SOLAR_BEAM, SPORE, SPORE], [1, 1, 1]),            # asleep: Solar Beam charge
    "slf": ([SPORE, FOCUS_PUNCH, SPORE, SPORE], [1, 1, 1]),           # asleep: Focus Punch pre-pass
}
TACKLE, SOLAR = 33, 76
REST, EARTHQUAKE = 156, 89
# icc: the PLAYER is infatuated by Cute Charm (a female Clefable foe, 30% per contact hit: ROM seed), the foe charges Solar Beam: the player's InLove head opens the turn behind the foe's locked release
FOE_KINDS = {"icc": ([TACKLE] * 4, [0, 0, 0], [SOLAR] * 4, 36)}
# sfq: the PLAYER rests (turn 1, after the faster foe's hit), then Focus Punch: pre-pass print, the foe's Earthquake, then the player's asleep head as the second action
CONFUSE_RAY = 109
# cfp: the foe's Confuse Ray confuses the PLAYER; the player's Tackle into a Static Pikachu paralyses it (30%, ROM seed): a confusion head then a paralysis head in one action
SFQ = {"sef": ([SPORE, FOCUS_PUNCH, FOCUS_PUNCH, FOCUS_PUNCH], [1, 1, 1], [EARTHQUAKE] * 4, None, None),
       "cfp": ([TACKLE] * 4, [0] * 5, [CONFUSE_RAY] * 4, 25, 100),
       "sfq": ([REST, FOCUS_PUNCH, FOCUS_PUNCH, FOCUS_PUNCH], [1, 1, 1], [EARTHQUAKE] * 4, 25, 40)}
if __name__ == "__main__":
    for name in sys.argv[1:] or [f"{k}-{s}-{sc}" for k in KINDS for s in (1,) for sc in ("on", "off")]:
        kind, seed, scene = name.split("-")
        out = BATTLE_LAB / f"hds1-{name}.json"
        if kind in SFQ:
            moves, picks, foe_moves, foe_species, foe_level = SFQ[kind]
            out.write_text(json.dumps(make(moves, picks, scene, int(seed), foe_moves=foe_moves, foe_species=foe_species, foe_level=foe_level)))
        elif kind in FOE_KINDS:
            moves, picks, foe_moves, foe_species = FOE_KINDS[kind]
            out.write_text(json.dumps(make(moves, picks, scene, int(seed), foe_moves=foe_moves, foe_species=foe_species)))
        else:
            moves, picks = KINDS[kind]
            out.write_text(json.dumps(make(moves, picks, scene, int(seed))))
        print(out)
