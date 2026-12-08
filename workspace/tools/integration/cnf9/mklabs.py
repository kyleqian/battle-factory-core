#!/usr/bin/env python3
"""cnf9 labs (tools/battle-lab/cnf9-*-on.json): confusion heads / ThrashConfuses behind other scripts (T2E / T2M / T2J / T2F windows).
Template hds1/mklabs.py (Snorlax L50 both sides, player faster).
usage: mklabs.py NAME ...   NAME is KIND-SEED[-SCENE]  (SCENE default on)
 wth: the player casts Rain Dance (turn 1) then Thrash (turn 2): ThrashConfuses behind the end-turn weather tick
 wok: the player Spores (turn 1) and Confuse Rays (turn 2) the foe, then Splash: the foe's woke-up head then its confusion head
 snd: the FOE Thrashes a weak player party: ThrashConfuses behind the player's forced send-in"""
import json, sys, pathlib
BL = pathlib.Path(__file__).resolve().parents[2] / "battle-lab"
base = json.loads((BL / "etp1-willowisp-on.json").read_text())
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV0 = {k: 0 for k in IV}
def mon(species, level, moves, spe=0):
    return {"species": species, "level": level, "nature": 0, "ivs": dict(IV), "evs": dict(EV0, speed=spe), "moves": list(moves), "ppUps": [0] * 4, "item": 0, "abilitySlot": 0}
def seg(frames, *buttons): return {"frames": frames, "buttons": list(buttons)}
RESET = [seg(2, "UP"), seg(10), seg(2, "LEFT"), seg(10)]
def press(slot, wait=1100):
    go = {0: [], 1: [seg(2, "RIGHT"), seg(10)], 2: [seg(2, "DOWN"), seg(10)], 3: [seg(2, "DOWN"), seg(10), seg(2, "RIGHT"), seg(10)]}[slot]
    return [seg(2, "A"), seg(18)] + RESET + go + [seg(2, "A"), seg(wait)]
FIRST = [seg(2, "A"), seg(18), seg(2, "A"), seg(1100)]
LOCKED = [seg(2, "A"), seg(120)] * 5
RAIN, SUN, THRASH, SPORE, CONFUSE_RAY, SPLASH, HARDEN, SEISMIC, PETAL = 240, 241, 37, 147, 109, 150, 106, 69, 80
STUN_SPORE = 78
def make(player_moves, trace, scene, seed, foe_moves=(HARDEN,) * 4, parties=None):
    d = json.loads(json.dumps(base)); d["profile"] = f"battle-scene-{scene}"; d["seed"] = seed
    d["overrides"] = {"parties": {"player": [mon(143, 50, player_moves, 252)] * 3, "opponent": [mon(143, 50, foe_moves)] * 3}}
    if parties: parties(d["overrides"]["parties"])
    d["trace"]["segments"] = trace
    return d
def snd_parties(p):
    p["player"] = [mon(143, 30, [HARDEN] * 4), mon(143, 50, [HARDEN] * 4), mon(143, 50, [HARDEN] * 4)]
    p["opponent"] = [mon(206, 50, [THRASH] * 4)] * 3
KINDS = {
    "wth": lambda sc, sd: make([HARDEN, THRASH, HARDEN, HARDEN], FIRST + press(0) + press(1) + LOCKED + [seg(1500)], sc, sd, foe_moves=(RAIN,) * 4),
    "wso": lambda sc, sd: make([HARDEN, THRASH, HARDEN, HARDEN], FIRST + press(0) + press(1) + LOCKED + [seg(1500)], sc, sd, foe_moves=(SUN,) * 4),
    "wfo": lambda sc, sd: make([RAIN, HARDEN, HARDEN, HARDEN], FIRST + press(1) + press(1) + press(1) + [seg(1500)], sc, sd, foe_moves=(THRASH,) * 4),
    "wfs": lambda sc, sd: make([SUN, HARDEN, HARDEN, HARDEN], FIRST + press(1) + press(1) + press(1) + [seg(1500)], sc, sd, foe_moves=(THRASH,) * 4),
    "wok": lambda sc, sd: make([SPORE, CONFUSE_RAY, SPLASH, SPLASH], FIRST + press(1) + press(2) + press(2) + press(2) + press(2) + [seg(1500)], sc, sd),
    "wcn": lambda sc, sd: make([SPORE, HARDEN, SPLASH, SPLASH], FIRST + press(1) + press(1) + press(1) + [seg(1500)], sc, sd),
    "par": lambda sc, sd: make([STUN_SPORE, HARDEN, HARDEN, HARDEN], FIRST + press(0) + press(0) + press(0) + [seg(1500)], sc, sd, foe_moves=(CONFUSE_RAY,) * 4),
    "snd": lambda sc, sd: make([HARDEN] * 4, FIRST + LOCKED + [seg(250), seg(2, "DOWN"), seg(18), seg(2, "A"), seg(28), seg(2, "A"), seg(1500)], sc, sd, parties=snd_parties),
}
if __name__ == "__main__":
    for name in sys.argv[1:]:
        kind, seed, *rest = name.split("-"); scene = rest[0] if rest else "on"
        out = BL / f"cnf9-{kind}-{seed}-{scene}.json"
        out.write_text(json.dumps(KINDS[kind](scene, int(seed)))); print(out)
