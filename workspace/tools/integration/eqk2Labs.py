#!/usr/bin/env python3
"""eqk2: labs for a later (or own) Earthquake body after a head whose first action prints no used move (confusion pass / confusion self-hit / asleep / Dig strike after a missed turn).
Writes tools/battle-lab/eqk2-<shape>-sK-on.json. `conf` / `slp`: the Lv100 foe Rattata (faster) uses Earthquake every turn; the Lv50 player Shuckle's turn-1 move 1 is Supersonic / Spore
(foe confused / asleep), turn 2 picks move 2 (Earthquake, RIGHT). `conf` seeds give a confused foe that passes (own body after the head) or hits itself (the player's Earthquake after it).
`dig`: the Lv100 foe Dig, the Lv50 player Shuckle's turn-1 Tackle misses the digger, turn 2 picks Earthquake after the foe's Dig strike."""
import json, os, sys
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
tpl = json.load(open(os.path.join(root, "tools/battle-lab/liv2-earthquake-player-on.json")))
def mon(species, level, moves):
    m = json.loads(json.dumps(tpl["overrides"]["parties"]["player"][0]))
    m.update(species=species, level=level, moves=moves)
    return m
def trace():
    return {"segments": [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 900, "buttons": []},
                         {"frames": 2, "buttons": ["A"]}, {"frames": 30, "buttons": []}, {"frames": 2, "buttons": ["RIGHT"]}, {"frames": 30, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 900, "buttons": []}]}
def build(shape, seed):
    lab = json.loads(json.dumps(tpl))
    lab["profile"] = "battle-scene-on"
    lab["seed"] = seed
    if shape == "conf":
        plr, foe = mon(213, 50, [109, 89, 109, 109]), mon(19, 100, [89] * 4)
    elif shape == "confsb":  # conf with a short (L 5) Thunderbolt (L 5) body as the player's move 2: the confusion self-hit head must stay excluded (tests/eqk2BodyClockHeads.test.ts)
        plr, foe = mon(213, 50, [109, 85, 109, 109]), mon(19, 100, [89] * 4)
    elif shape == "slp":
        plr, foe = mon(213, 50, [147, 89, 147, 147]), mon(19, 100, [89] * 4)
    elif shape == "digsb":  # dig with a short (L 5) Thunderbolt as the player's move 2: the post-strike gate must stay closed (tests/eqk2BodyClockHeads.test.ts)
        plr, foe = mon(213, 50, [33, 85, 33, 33]), mon(19, 100, [91] * 4)
    elif shape == "dig":
        plr, foe = mon(213, 50, [33, 89, 33, 33]), mon(19, 100, [91] * 4)
    lab["overrides"]["parties"]["player"][0] = plr
    lab["overrides"]["parties"]["opponent"][0] = foe
    lab["trace"] = trace()
    name = f"eqk2-{shape}-s{seed}-on"
    json.dump(lab, open(os.path.join(root, f"tools/battle-lab/{name}.json"), "w"))
    print(name)
if __name__ == "__main__":
    for shape in sys.argv[1].split(","):
        for seed in range(int(sys.argv[2]), int(sys.argv[3]) + 1):
            build(shape, seed)
