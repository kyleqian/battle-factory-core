#!/usr/bin/env python3
"""cnf8: rampage-end confusion labs (moves: thrash, petaldance, outrage; dynamicpunch = a MoveEffectConfusion shape lab, victim species 41 Zubat) where the turn's last hit faints the victim (BattleScript_ThrashConfuses after a faint send-in).
A level-50 Dunsparce (the thrasher, player side; one move pick, then the lock plays out) uses Thrash / Petal Dance / Outrage against the foe's party of three mons of VICTIM species at LEVEL (the foe's replacement is the AI's send-in).
usage: mklab.py NAME MOVE VICTIM_SPECIES LEVEL SEED [on|off]   (template rcp2/makeLabs.py)"""
import json, sys
from pathlib import Path
LAB = Path(__file__).resolve().parents[2] / "battle-lab"
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}
MOVES = {"dynamicpunch": 223, "thrash": 37, "petaldance": 80, "outrage": 200, "crosschop": 238, "psybeam": 60, "confusion": 93, "signalbeam": 324, "waterpulse": 352}
def mon(species, level, moves):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": [moves] * 4, "ppUps": [0] * 4, "item": 0, "abilitySlot": 0}
def make(name, move, species, level, seed, scene="on", thrasher_species=206):
    lab = dict(json.load(open(LAB / "etp1-willowisp-on.json")))
    lab["profile"] = f"battle-scene-{scene}"; lab["seed"] = seed
    victim = [mon(species, level, 69)] * 3  # Seismic Toss: a fixed-damage answer that never KOs the thrasher
    thrasher = [mon(thrasher_species, 50, MOVES[move])] * 3
    lab["overrides"] = {"parties": {"player": thrasher, "opponent": victim}}
    lab["trace"] = {"segments": [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1250, "buttons": []}] + [{"frames": 2, "buttons": ["A"]}, {"frames": 120, "buttons": []}] * 6 + [{"frames": 1500, "buttons": []}]}
    (LAB / f"{name}.json").write_text(json.dumps(lab) + "\n"); print("wrote", name)
if __name__ == "__main__":
    n, mv, sp, lv, sd = sys.argv[1:6]
    make(n, mv, int(sp), int(lv), int(sd), sys.argv[6] if len(sys.argv) > 6 else "on")
