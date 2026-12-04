#!/usr/bin/env python3
"""sub2: animations the ROM skips behind a Substitute (TryHandleLaunchBattleTableAnimation). Run from workspace/ -> tools/battle-lab/sub2-*.json.
The player Rattata (or a named carrier) makes a Substitute on turn 1, then one move per later turn (the move cursor persists: idx0 A, idx1 RIGHT A, idx2 LEFT DOWN A, idx3 RIGHT A); the foe never damages it (Growl ON / Splash OFF, as bsr1)."""
import json, copy
BASE = json.load(open("tools/battle-lab/wsh1-wish-on.json"))
IVS = dict(hp=31, attack=31, defense=31, speed=31, spAttack=31, spDefense=31)
EVS = dict(hp=0, attack=0, defense=0, speed=0, spAttack=0, spDefense=0)
def mon(species, level, moves, item=0, slot=0):
    moves = (list(moves) * 4)[:4] if len(moves) < 4 else list(moves)
    return dict(species=species, level=level, nature=0, ivs=IVS, evs=EVS, moves=moves, ppUps=[0, 0, 0, 0], item=item, abilitySlot=slot)
RATTATA, SNORLAX, NINJASK = 19, 143, 302
SUBSTITUTE, SPLASH, GROWL = 164, 150, 45
def seg(frames, *buttons): return {"frames": frames, "buttons": list(buttons)}
NAV = {0: [], 1: ["RIGHT"], 2: ["LEFT", "DOWN"], 3: ["RIGHT"]}
def turns(n_moves, wait=900, last_extra=0):
    out = []
    for i in range(n_moves):
        out += [seg(2, "A"), seg(18)]
        for b in NAV[i]: out += [seg(2, b), seg(10)]
        out += [seg(2, "A"), seg(wait + (last_extra if i == n_moves - 1 else 0))]
    return out
def finish(scene, player, opp, segments):
    d = copy.deepcopy(BASE); d["profile"] = "battle-scene-" + scene
    d["overrides"] = {"parties": {"player": player, "opponent": opp}}; d["trace"] = {"segments": segments}
    return d
fill = lambda sp, lv, mv, item=0, slot=0: [mon(sp, lv, [mv], item, slot)] * 2
labs = {}
def add(name, player_species, level, moves, item=0, slot=0, foe_species=RATTATA, foe_level=40, foe_move=None, nturns=None, wait=900):
    for scene in ("off", "on"):
        fm = foe_move if foe_move is not None else (GROWL if scene == "on" else SPLASH)
        labs[f"sub2-{name}-{scene}"] = finish(scene, [mon(player_species, level, moves, item, slot)] + fill(player_species, level, moves[0]),
            [mon(foe_species, foe_level, [fm])] + fill(foe_species, foe_level, fm), turns(nturns or len([m for m in moves]), wait))
add("sb1", RATTATA, 50, [SUBSTITUTE, 14, 347, 97])          # Swords Dance, Calm Mind (two stats), Agility (+2)
add("sb2", RATTATA, 50, [SUBSTITUTE, 133, 334, 174])        # Amnesia, Iron Defense, Curse (non-Ghost, mixed up/down)
add("sb3", RATTATA, 50, [SUBSTITUTE, 111, 107, 106])        # Defense Curl, Minimize, Harden
add("sb4", RATTATA, 50, [SUBSTITUTE, 104, 74, 110])         # Double Team, Growth, Withdraw
add("sb5", RATTATA, 50, [SUBSTITUTE, 315, 276, 349], foe_species=SNORLAX)  # Overheat / Superpower self-drops, Dragon Dance
add("bds", RATTATA, 56, [SUBSTITUTE, 187], item=170, nturns=2)    # Belly Drum -> 25% hp -> Salac (HELD_ITEM_EFFECT + STATS_CHANGE behind the doll)
add("bdt", RATTATA, 56, [SUBSTITUTE, 187], item=142, nturns=2)    # Belly Drum -> Sitrus (HELD_ITEM_EFFECT behind the doll)
add("lo", RATTATA, 50, [SUBSTITUTE, SUBSTITUTE], item=200, nturns=3)
add("loc", RATTATA, 50, [GROWL, SUBSTITUTE], item=200, foe_move=69, nturns=3)  # control: Leftovers after Seismic Toss, no Substitute  # Leftovers heal behind the doll
add("ing", RATTATA, 50, [SUBSTITUTE, 275], nturns=3)              # Ingrain heal behind the doll
add("wish", RATTATA, 50, [273, SUBSTITUTE, SUBSTITUTE], nturns=3)     # Wish heals the Substitute holder
add("seed", RATTATA, 50, [104, SUBSTITUTE], foe_move=73, nturns=3, wait=1300)  # Leech Seed drain, then behind the doll
# the WRAPPED battler's doll matters: ENDTURN_WRAP runs with gBattlerAttacker = the wrapped mon (battle_util.c), TURN_TRAP plays BS_ATTACKER.
# Wrap lasts 2-5 ticks (MOVE_EFFECT_WRAP: (Random() & 3) + 3 turns); the foe's later Wraps hit the Substitute (no new trap).
add("seedr", RATTATA, 50, [240, SUBSTITUTE, SUBSTITUTE], foe_move=73, nturns=3, wait=1500)  # Leech Seed drain after a Rain tick, behind the doll
add("seedh", RATTATA, 50, [104, SUBSTITUTE, SUBSTITUTE], foe_move=73, nturns=3, wait=1300, item=200)  # ... after a Leftovers heal
add("wrap", RATTATA, 50, [104, SUBSTITUTE, SUBSTITUTE], foe_move=35, nturns=3, wait=1800)
# Future Sight / Doom Desire land at the end of turn 3 with BS_ATTACKER = the user, which made its Substitute on turn 2
add("fut", RATTATA, 50, [248, SUBSTITUTE, SUBSTITUTE], nturns=3, wait=1500)
add("doom", RATTATA, 50, [353, SUBSTITUTE, SUBSTITUTE], nturns=3, wait=1500)
add("futc", RATTATA, 50, [248, 104, 104], nturns=3, wait=1500)   # control: no Substitute
add("spb", NINJASK, 50, [SUBSTITUTE, SUBSTITUTE], nturns=3)           # Speed Boost behind the doll
for n, d in labs.items():
    json.dump(d, open(f"tools/battle-lab/{n}.json", "w"), indent=1)
print(" ".join(labs))
