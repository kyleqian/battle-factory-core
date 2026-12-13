"""etk2: compare-trace pairs around the first press the engine accepts on "Player defeated" after an end-of-turn KO win
(press frame p = k-1 is ignored, p = k starts the trainer slide and the lose text 55 frames later). Spam prefix = the lab's own
presses (period 18) up to the win print, then one 2-frame A at frame p. Writes tools/compare/traces/etk2-<lab>-p<frame>.json."""
import json
from pathlib import Path

TRACES = Path(__file__).resolve().parents[1] / "compare" / "traces"
# lab: (scene, spam presses m, first accepted press frame k). The psn / leech labs and ctl-off are left out: their engine frames sit a constant 18 / 36 frames
# before the ROM's from an earlier press phase (not this fix), so one absolute press frame cannot bracket both.
CASES = {
    "etk2-sand-off": ("off", 180, 3265),
    "etk2-sand-on": ("on", 246, 4453),
    "etk2-ctl-on": ("on", 124, 2257),
}
for lab, (scene, m, k) in CASES.items():
    for p in (k - 1, k):
        idle = p - 1 - m * 18
        segs = [{"frames": 2, "buttons": ["A"]}, {"frames": 16, "buttons": []}] * m
        segs += [{"frames": idle, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 90, "buttons": []}]
        trace = {
            "appRoute": "generated-orchestrator", "oracleProfile": f"battle-scene-{scene}",
            "appStage": {"id": "lab", "frame": 0, "romTrainer": True}, "oracleBattleLab": {"scenario": f"../../battle-lab/{lab}.json"},
            "segments": segs, "captureFrames": [p + 20, p + 60, p + 70],
        }
        (TRACES / f"{lab}-p{p}.json").write_text(json.dumps(trace, indent=1) + "\n")
        print(lab, p)
