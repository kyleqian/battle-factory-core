#!/usr/bin/env python3
"""shn1: dense pixel compare traces for the shiny send-in windows (msp1 foe, par2 player labs). python3 tools/integration/shn1/mktraces.py  (from workspace/).
Each trace replays the lab's own nested trace; captureFrames = ball-open - 10 .. ball-open + 150 (ball-open from labCompare / b4mEngine rows)."""
import json

BALL_OPEN = {  # lab -> {scene: SE_BALL_OPEN frame of the send-in under test}
    'msp1-rat': {'on': 855, 'off': 1105},
    'par2-pv': {'on': 1585, 'off': 1585},
    'par2-pf': {'on': 906, 'off': 906},
}
for lab, scenes in BALL_OPEN.items():
    kinds = ('shiny', 'ctl') if lab != 'msp1-rat' else ('shiny', 'ctl')
    for kind in kinds:
        for scene, ball in scenes.items():
            name = f'{lab}-{kind}-{scene}'
            src = json.load(open(f'tools/battle-lab/{name}.json'))
            t = {
                'appRoute': 'generated-orchestrator',
                'oracleProfile': f'battle-scene-{scene}',
                'appStage': {'id': 'lab', 'frame': 0, 'opponentTrainerId': src['trainerId']},
                'oracleBattleLab': {'scenario': f'../../battle-lab/{name}.json'},
                'segments': src['trace']['segments'],
                'captureFrames': list(range(ball - 10, ball + 151)),
            }
            json.dump(t, open(f'tools/compare/traces/shn1-{name}.json', 'w'), indent=1)
            print(name)
