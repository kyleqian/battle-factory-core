#!/usr/bin/env python3
"""asr2: write the PLAYER's voluntary switch-out behind a Substitute labs (tools/battle-lab/asr2-*.json) from hpf4m-substitute-{on,off}.json.
usage: python3 tools/integration/asr2/makeLabs.py   (run from workspace/)
Labs: asr2-psub-switch-{on,off}: player Golem Substitute turn 1, then switches to slot 1 on turn 2 (foe Splash x4: no damage, the doll stays up);
      asr2-pnosub-switch-{on,off}: the same, the player's turn 1 move is Splash (the control: no Substitute)."""
import json
def mon(species, moves):
    return {"species": species, "level": 50, "nature": 15, "ivs": {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")},
            "evs": {k: 0 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}, "moves": moves, "ppUps": [0, 0, 0, 0], "item": 0,
            "abilitySlot": 0, "friendship": 70, "gender": "male", "shiny": False}
def seg(f, *b): return {"frames": f, "buttons": list(b)}
for scene in ("on", "off"):
    for tag, mv in (("psub", 164), ("pnosub", 150)):
        d = json.load(open(f"tools/battle-lab/hpf4m-substitute-{scene}.json"))
        d["overrides"]["parties"]["player"] = [mon(76, [mv] * 4), mon(135, [150] * 4), mon(135, [150] * 4)]
        d["overrides"]["parties"]["opponent"] = [mon(76, [150] * 4), mon(135, [150] * 4), mon(135, [150] * 4)]
        d["trace"]["segments"] = [seg(2, "A"), seg(18), seg(2, "A"), seg(1100), seg(2, "DOWN"), seg(38), seg(2, "A"), seg(118), seg(2, "RIGHT"), seg(38), seg(2, "A"), seg(38), seg(2, "A"), seg(1300)]
        json.dump(d, open(path := f"tools/battle-lab/asr2-{tag}-switch-{scene}.json", "w"))
        print("wrote", path)

# (c) Pursuit interception on a Substitute switch: the foe's Pursuit (a level-5 Magikarp: the doll survives both hits) intercepts the player's turn-2 switch.
# asr2-psubpursuit-switch-{on,off}: player Golem Substitute turn 1, switches to slot 1 on turn 2 (measurement only, nothing landed from it).
for scene in ("on", "off"):
    for tag, mv in (("psubpursuit", 164),):
        d = json.load(open(f"tools/battle-lab/asr2-psub-switch-{scene}.json"))
        d["overrides"]["parties"]["player"] = [mon(76, [mv] * 4), mon(135, [150] * 4), mon(135, [150] * 4)]
        foe = [mon(129, [228] * 4) for _ in range(3)]
        for m in foe: m["level"] = 5
        d["overrides"]["parties"]["opponent"] = foe
        d["trace"]["segments"][3:4] = [seg(700), seg(2, "A"), seg(500)]
        d["trace"]["segments"][-1:] = [seg(480), seg(2, "A"), seg(1300)]  # each "The SUBSTITUTE took damage" print (the turn-1 hit, the interception) waits for a button
        json.dump(d, open(path := f"tools/battle-lab/asr2-{tag}-switch-{scene}.json", "w"))
        print("wrote", path)

# (d) psb1: the PLAYER's Pursuit intercepts the foe AI's switch-out behind its Substitute (asr1-sub-ai-switch-{on,off}: Golem Substitute, switches at perish count 1 on turn 5;
# the player's slot-1 mon Pidgey Lv 5 now carries Pursuit, so the doll survives). asr2-asubpursuit-switch-{on,off}.
# ON: one more A press (the interception's "The SUBSTITUTE took damage" print waits for a button) before the tail wait.
# OFF: a no-switch-window trace on ROM-measured turn times (OFF runs faster than ON; asr1's OFF trace misses the AI's switch turn): 48 A presses, then the
# move menu (A, DOWN, RIGHT, A) -> the lead Altaria (Perish Song x3 + Pursuit, Lv 5 so the doll survives) and the Pursuit target pick.
for scene in ("on", "off"):
    d = json.load(open(f"tools/battle-lab/asr1-sub-ai-switch-{scene}.json"))
    m = mon(16, [228] * 4); m["level"] = 5
    d["overrides"]["parties"]["player"][1] = m
    if scene == "on":
        d["trace"]["segments"][-1:] = [seg(330), seg(2, "A"), seg(1300)]
    else:
        d["overrides"]["parties"]["player"][0]["moves"] = [195, 195, 195, 228]
        d["overrides"]["parties"]["player"][0]["level"] = 5
        segs = []
        for _ in range(48): segs += [seg(2, "A"), seg(38)]
        segs += [seg(2, "A"), seg(38), seg(2, "DOWN"), seg(38), seg(2, "RIGHT"), seg(38), seg(2, "A"), seg(250), seg(2, "A"), seg(1200)]
        d["trace"]["segments"] = segs
        d["trace"].pop("captureFrames", None)
    json.dump(d, open(path := f"tools/battle-lab/asr2-asubpursuit-switch-{scene}.json", "w"))
    print("wrote", path)
