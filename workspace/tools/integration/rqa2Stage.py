#!/usr/bin/env python3
"""rqa2 stager. usage: rqa2Stage.py <species-id> <move,move,move,move> <turns> <out.json> [player-species-id]

mechanicLab overrides.parties, 3 complete legal mons per side: opponent = <species> L50 IV31 with the four moves (repeat one id to
constrain the Factory AI), player = ONIX (or the given species) L50 IV31, speed IV 0, Splash x4; <turns> turns of A, 30 idle, A, 700 idle.
"""
import json, os, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BASE = ROOT / "tools/integration/fixtures/qak247/mechanic-quick-attack-opponent-raikou-player-onix.json"


def build(SPECIES: int, MOVES: list, TURNS: int, PLAYER: int = 95) -> dict:
    r = json.loads(BASE.read_text())
    stats = {x["id"]: x for x in json.loads((ROOT / "src/data/gen/species-stats.json").read_text())["species"]}
    ratio = stats[SPECIES]["genderRatio"]
    gender = "genderless" if ratio == 255 else "female" if ratio == 254 else "male"
    for m in r["overrides"]["parties"]["opponent"]:
        m["species"] = SPECIES; m["gender"] = gender; m["moves"] = MOVES
    for m in r["overrides"]["parties"]["player"]:
        m["species"] = PLAYER
        pg = stats[PLAYER]["genderRatio"]
        m["gender"] = os.environ.get("PLAYER_GENDER") or ("genderless" if pg == 255 else "female" if pg == 254 else "male")
        if TURNS > 1:
            m["evs"] = {"hp": 252, "attack": 0, "defense": 252, "speed": 0, "spAttack": 0, "spDefense": 6}
    segs = [{"frames": 2, "buttons": ["A"]}, {"frames": 30, "buttons": []}]
    for _ in range(TURNS):
        segs += [{"frames": 2, "buttons": ["A"]}, {"frames": 30, "buttons": []},
                 {"frames": 2, "buttons": ["A"]}, {"frames": 700, "buttons": []}]
    r["trace"] = {"segments": segs, "captureFrames": [0]}
    return r



if __name__ == "__main__":
    if len(sys.argv) not in (5, 6):
        raise SystemExit(__doc__)
    sc = build(int(sys.argv[1]), [int(x) for x in sys.argv[2].split(",")], int(sys.argv[3]), int(sys.argv[5]) if len(sys.argv) == 6 else 95)
    Path(sys.argv[4]).write_text(json.dumps(sc) + "\n")
