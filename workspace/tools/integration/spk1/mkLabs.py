#!/usr/bin/env python3
"""spk1: generate the Spikes-faint-replacement-Intimidate and Endure-hit labs (tools/battle-lab/spk1-*.json) from the pau5 lab shape."""
import copy, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
LABS = os.path.join(HERE, "..", "..", "battle-lab")
BASE = json.load(open(os.path.join(LABS, "pau5-opp-intimidate-on.json")))

SPIKES, SEISMIC_TOSS, HARDEN, ENDURE, AERIAL_ACE = 191, 69, 106, 203, 332
RATTATA, DIGLETT, MIGHTYENA, NINJASK, PIDGEOT, LEDIAN = 19, 50, 287, 302, 18, 166

def mon(species, level, moves, ev=None, item=0, nature=0, personality=None, ability=0):
    z = dict(hp=0, attack=0, defense=0, speed=0, spAttack=0, spDefense=0)
    z.update(ev or {})
    return dict(species=species, level=level, nature=nature, personality=nature if personality is None else personality,
                ivs=dict(hp=31, attack=31, defense=31, speed=31, spAttack=31, spDefense=31), evs=z,
                moves=moves, ppUps=[0, 0, 0, 0], item=item, abilitySlot=ability)

def seg(buttons, frames):
    return {"buttons": buttons, "frames": frames}

def lab(name, scene, player, opponent, trace, seed=1):
    d = copy.deepcopy(BASE)
    d["profile"] = "battle-scene-" + scene
    d["seed"] = seed
    d["overrides"]["parties"] = {"player": player, "opponent": opponent}
    d["trace"] = {"segments": trace, "captureFrames": [0]}
    path = os.path.join(LABS, f"{name}-{scene}.json")
    json.dump(d, open(path, "w"), indent=1)
    print(path)

def waitA(buttons, n):
    return [seg(buttons, 2), seg([], n)]

def build(scene):
    # foe-side: the player sets Spikes, then Seismic Toss KOs the foe's L5 lead; the foe's replacement is Mightyena (Intimidate).
    t_foe = waitA(["A"], 30) + waitA(["A"], 700) + waitA(["A"], 30) + waitA(["RIGHT"], 18) + waitA(["A"], 700) + waitA(["A"], 1100)
    lab("spk1-foe-spikes-intimidate", scene,
        [mon(RATTATA, 50, [SPIKES, SEISMIC_TOSS, SEISMIC_TOSS, SEISMIC_TOSS]) for _ in range(3)],
        [mon(RATTATA, 5, [HARDEN] * 4), mon(MIGHTYENA, 50, [HARDEN] * 4), mon(RATTATA, 50, [HARDEN] * 4)],
        t_foe)

def build_player(scene):
    # player-side: the foe's L5 lead sets Spikes (4 x Spikes, no random choice), Seismic Toss KOs it, the foe's L50 replacement KOs the L50 Diglett with
    # Seismic Toss over two turns; the player's replacement is Mightyena (Intimidate) and lands on the Spikes.
    w = 700
    t = (waitA(["A"], 30) + waitA(["A"], w) + waitA(["A"], 30) + waitA(["RIGHT"], 18) + waitA(["A"], w + 100)
         + waitA(["A"], 30) + waitA(["A"], w) + waitA(["A"], 30) + waitA(["A"], w) + waitA(["A"], 30) + waitA(["A"], w)
         + (waitA(["A"], 2000) + waitA(["A"], 300) if scene == "on" else waitA(["A"], 200)) + waitA(["DOWN"], 20) + waitA(["A"], 40) + waitA(["A"], 1200))
    lab("spk1-plr-spikes-intimidate", scene,
        [mon(DIGLETT, 50, [HARDEN, SEISMIC_TOSS, HARDEN, HARDEN]), mon(MIGHTYENA, 50, [HARDEN] * 4), mon(RATTATA, 50, [HARDEN] * 4)],
        [mon(RATTATA, 5, [SPIKES] * 4), mon(RATTATA, 50, [SEISMIC_TOSS] * 4), mon(RATTATA, 50, [SEISMIC_TOSS] * 4)], t)

def build_endure(scene):
    # a Bug/Flying (Ninjask: Speed Boost) or Bug/Flying (Ledian: Swarm) Endure user hit by a super effective Aerial Ace that would KO.
    t = waitA(["A"], 30) + waitA(["A"], 1500)
    big = dict(attack=255, speed=255)
    for tag, sp in (("ninjask", NINJASK), ("ledian", LEDIAN)):
        lab(f"spk1-endure-plr-{tag}", scene,
            [mon(sp, 50, [ENDURE] * 4), mon(RATTATA, 50, [HARDEN] * 4), mon(RATTATA, 50, [HARDEN] * 4)],
            [mon(PIDGEOT, 50, [AERIAL_ACE] * 4, ev=big, nature=3) for _ in range(3)], t)
        lab(f"spk1-endure-opp-{tag}", scene,
            [mon(PIDGEOT, 50, [AERIAL_ACE] * 4, ev=big, nature=3) for _ in range(3)],
            [mon(sp, 50, [ENDURE] * 4), mon(RATTATA, 50, [HARDEN] * 4), mon(RATTATA, 50, [HARDEN] * 4)], t)

def build_se_survive(scene):
    # control: the same super effective Aerial Ace on a Speed Boost Ninjask that survives (no Endure), to split the Endure print from the effectiveness print -> Speed Boost chain.
    t = waitA(["A"], 30) + waitA(["A"], 1500)
    lab("spk1-se-plr-ninjask", scene,
        [mon(NINJASK, 50, [HARDEN] * 4), mon(RATTATA, 50, [HARDEN] * 4), mon(RATTATA, 50, [HARDEN] * 4)],
        [mon(PIDGEOT, 5, [AERIAL_ACE] * 4, nature=3) for _ in range(3)], t)

if __name__ == "__main__":
    for s in ("on", "off"):
        build(s)
        build_player(s)
        build_endure(s)
        build_se_survive(s)
