#!/usr/bin/env python3
"""shn2: summary-screen / party-menu traces over the par2 shiny labs. python3 tools/integration/shn2/mktraces.py  (from workspace/)."""
import json

def build(lab, scene, kind, extra, capture, extra_name):
    name = f'{lab}-{kind}-{scene}'
    src = json.load(open(f'tools/battle-lab/{name}.json'))
    segs = src['trace']['segments']
    # par2-pv: ... A (select bench mon -> action window) ends at frame 1364 - 2; keep segments up to that A + 38 wait
    keep = segs[:12]  # through the 38-frame wait after the mon-select A
    t = {
        'appRoute': 'generated-orchestrator',
        'oracleProfile': f'battle-scene-{scene}',
        'appStage': {'id': 'lab', 'frame': 0, 'opponentTrainerId': src['trainerId']},
        'oracleBattleLab': {'scenario': f'../../battle-lab/{name}.json'},
        'segments': keep + extra,
        'captureFrames': capture,
    }
    out = f'tools/compare/traces/shn2-{lab}-{kind}-{scene}-{extra_name}.json'
    json.dump(t, open(out, 'w'), indent=1)
    print(out)

import sys
for scene in ('off', 'on'):
    for kind in ('shiny', 'ctl'):
        extra = [
            {'frames': 2, 'buttons': ['DOWN']}, {'frames': 38, 'buttons': []},
            {'frames': 2, 'buttons': ['A']}, {'frames': 200, 'buttons': []},
            {'frames': 2, 'buttons': ['B']}, {'frames': 200, 'buttons': []},
        ]
        # frames: 1324 A(2) -> 1362; DOWN 2, 38 -> 1402; A 2 -> 1404; 200 -> 1604; B 2 -> 1606; 200 -> 1806
        build('par2-pv', scene, kind, extra, list(range(1360, 1400, 2)) + list(range(1400, 1500)) + list(range(1500, 1806, 3)), 'sum')
        # pages + mon switch: open (1404), settle, RIGHT (skills), DOWN (next mon), UP (back), LEFT (info), B
        extra2 = [
            {'frames': 2, 'buttons': ['DOWN']}, {'frames': 38, 'buttons': []},
            {'frames': 2, 'buttons': ['A']}, {'frames': 90, 'buttons': []},
            {'frames': 2, 'buttons': ['RIGHT']}, {'frames': 40, 'buttons': []},
            {'frames': 2, 'buttons': ['DOWN']}, {'frames': 90, 'buttons': []},
            {'frames': 2, 'buttons': ['UP']}, {'frames': 90, 'buttons': []},
            {'frames': 2, 'buttons': ['LEFT']}, {'frames': 40, 'buttons': []},
            {'frames': 2, 'buttons': ['B']}, {'frames': 100, 'buttons': []},
        ]
        build('par2-pv', scene, kind, extra2, list(range(1400, 1840)), 'pages')
