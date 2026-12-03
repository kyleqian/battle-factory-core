#!/usr/bin/env python3
"""sbc1 labs: a critical hit breaks the foe's Substitute, then the foe's Recover (T2R s5211 d15). From workspace/ (writes tools/battle-lab/sbc1-<MOVE>-s<SEED>-{on,off}.json):
  SBC1_SEEDS=1,2,3 SBC1_MOVE=slash python3 tools/integration/sbc1/mklabs.py     # Slash (+1 crit stage) with a Scope Lens (+1): 1/4 per hit
Same shape as rsb1's labs (Xatu L50 [Tackle, strong move] vs Cradily L50 [Substitute, Substitute, Recover, Recover]); the lab seed decides whether the turn-2 hit crits."""
import os

src = open('tools/integration/rsb1/mklabs.py').read().split("PRESS = ")[0]
ns = {}
exec(compile(src, 'rsb1-head', 'exec'), ns)
mon, lab = ns['mon'], ns['lab']
PRESS = [430, 620]
lab.__globals__['PRESS'] = PRESS
XATU, CRADILY = 178, 389
SUB, RECOVER, TACKLE = 164, 105, 33
MOVES = {'slash': 163, 'razorleaf': 75, 'psychic': 94}
SCOPE_LENS = 198
move = os.environ.get('SBC1_MOVE', 'slash')
for seed in [] if os.environ.get('SBC1_MIRROR') else [int(x) for x in os.environ.get('SBC1_SEEDS', '1').split(',')]:
    for sc in ('on', 'off'):
        p = mon(XATU, 50, [TACKLE, MOVES[move], 211, TACKLE])
        p['item'] = SCOPE_LENS
        lab(f'sbc1-{move}-s{seed}', sc, [p, mon(XATU, 50, [2] * 4), mon(XATU, 50, [2] * 4)],
            [mon(CRADILY, 50, [SUB, SUB, RECOVER, RECOVER], 0), mon(CRADILY, 50, [2] * 4), mon(CRADILY, 50, [2] * 4)], [0, 1], seed)

# player-side mirror (SBC1_MIRROR=1): the player's Cradily [Substitute, Recover] vs the foe Xatu's one move (four copies, so the foe AI has a single legal choice);
# turn 1 the foe's hit then the Substitute, turn 2 the foe's strong move breaks it, then the player's Recover. Writes sbc1-mirror-<move>-s<SEED>-{on,off}.json
if os.environ.get('SBC1_MIRROR'):
    for seed in [int(x) for x in os.environ.get('SBC1_SEEDS', '1').split(',')]:
        for sc in ('on', 'off'):
            foe = mon(XATU, 50, [MOVES[move]] * 4)
            foe['item'] = SCOPE_LENS
            lab(f'sbc1-mirror-{move}-s{seed}', sc, [mon(CRADILY, 50, [SUB, RECOVER, 2, 2], 0), mon(CRADILY, 50, [2] * 4), mon(CRADILY, 50, [2] * 4)],
                [foe, mon(XATU, 50, [2] * 4), mon(XATU, 50, [2] * 4)], [0, 1], seed)
