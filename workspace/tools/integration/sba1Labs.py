#!/usr/bin/env python3
"""sba1: generate the Scene OFF/ON per-species player send-in ball arc labs + compare traces.
Usage: sba1Labs.py PATH SPECIES_ID [--scene off|on]   PATH = intro | switch | faint
Writes tools/battle-lab/sba1-<path>-s<id>-<scene>.json and tools/compare/traces/sba1-<path>-s<id>-<scene>.json."""
import copy, json, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
TEMPLATE = json.load(open(ROOT / "tools/battle-lab/psw1-pursuit-switch-off.json"))
RATTATA, SEISMIC_TOSS = 19, 69
SEGMENTS = {
    "intro": [{"frames": 1300, "buttons": []}],
    "switch": [{"frames": 2, "buttons": ["DOWN"]}, {"frames": 38, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 80, "buttons": []},
               {"frames": 2, "buttons": ["DOWN"]}, {"frames": 20, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 30, "buttons": []},
               {"frames": 2, "buttons": ["A"]}, {"frames": 1000, "buttons": []}],
    "faint": [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 538, "buttons": []},
              {"frames": 2, "buttons": ["A"]}, {"frames": 148, "buttons": []}, {"frames": 2, "buttons": ["DOWN"]}, {"frames": 18, "buttons": []},
              {"frames": 2, "buttons": ["A"]}, {"frames": 28, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 500, "buttons": []}],
}


def mon(base, species, level):
    m = copy.deepcopy(base)
    m["species"], m["level"] = species, level
    m["moves"] = [SEISMIC_TOSS] * 4
    return m


def build(path, species, scene):
    base = TEMPLATE["overrides"]["parties"]["player"][0]
    lab = copy.deepcopy(TEMPLATE)
    lab["profile"] = f"battle-scene-{scene}"
    lab["seed"] = 2
    if path == "intro":
        player = [mon(base, species, 50), mon(base, RATTATA, 50), mon(base, RATTATA, 50)]
    elif path == "switch":
        player = [mon(base, RATTATA, 50), mon(base, species, 50), mon(base, RATTATA, 50)]
    else:
        player = [mon(base, RATTATA, 12), mon(base, species, 50), mon(base, RATTATA, 50)]
    lab["overrides"]["parties"]["player"] = player
    lab["overrides"]["parties"]["opponent"] = [mon(base, RATTATA, 50) for _ in range(3)]
    lab["trace"] = {"segments": SEGMENTS[path]}
    name = f"sba1-{path}-s{species}-{scene}"
    trace = {
        "appRoute": "generated-orchestrator", "oracleProfile": f"battle-scene-{scene}",
        "appStage": {"id": "lab", "frame": 0, "opponentTrainerId": 110, "rngSeed": 2},
        "oracleBattleLab": {"scenario": f"../../battle-lab/{name}.json"}, "segments": SEGMENTS[path],
    }
    return name, lab, trace


if __name__ == "__main__":
    path, species = sys.argv[1], int(sys.argv[2])
    scene = sys.argv[sys.argv.index("--scene") + 1] if "--scene" in sys.argv else "off"
    name, lab, trace = build(path, species, scene)
    (ROOT / f"tools/battle-lab/{name}.json").write_text(json.dumps(lab, indent=1) + "\n")
    (ROOT / f"tools/compare/traces/{name}.json").write_text(json.dumps(trace, indent=1) + "\n")
    print(name)
