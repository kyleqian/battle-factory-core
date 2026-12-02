#!/usr/bin/env python3
"""shn2: dense pixel compare traces for the drag-in / Baton Pass labs (mklabs.py). python3 tools/integration/shn2/mkdrag.py  (from workspace/).
captureFrames = ball-open - 10 .. ball-open + 150 (SE_BALL_OPEN of the send-in under test, from labCompare)."""
import json

BALL_OPEN = {'rpl': {'on': 561, 'off': 298}, 'rfo': {'on': 511, 'off': 253}, 'bp': {'on': 2183, 'off': 2183}}
for lab, scenes in BALL_OPEN.items():
    for kind in ('shiny', 'ctl'):
        for scene, ball in scenes.items():
            name = f'shn2-{lab}-{kind}-{scene}'
            src = json.load(open(f'tools/battle-lab/{name}.json'))
            t = {
                'appRoute': 'generated-orchestrator',
                'oracleProfile': f'battle-scene-{scene}',
                'appStage': {'id': 'lab', 'frame': 0, 'opponentTrainerId': src['trainerId']},
                'oracleBattleLab': {'scenario': f'../../battle-lab/{name}.json'},
                'segments': src['trace']['segments'],
                'captureFrames': list(range(ball - 10, ball + 151)),
            }
            json.dump(t, open(f'tools/compare/traces/{name}.json', 'w'), indent=1)
            print(name)
