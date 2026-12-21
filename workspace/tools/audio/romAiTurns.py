"""ai249: the ROM's foe AI scores at every turn of a lab (docs/ai249-magic-coat-first-turn.md).
Like romAiDecision.py, but after the first action menu keeps pulsing A (1 frame on, 1 off) and logs every frame where the foe's
AI score[4] / gDisableStructs[1].isFirstTurn / gRngValue-at-menu change. Each record: frame, isFirstTurn (battler 1), score[4], rng; `draws` = every [frame, rng before, rng after] change.
  python3 tools/run-mgba-probe.py OUT.json -- python3 tools/audio/romAiTurns.py OUT.json REQUEST.json [--profile on|off] [--frames N]"""
import json, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
HARNESS = next(p for p in (ROOT, *ROOT.parents) if (p / "oracle/emerald_core.py").is_file())
sys.path.insert(0, str(HARNESS / "oracle"))
from emerald_core import EmeraldOracle  # noqa: E402
from battle_lab import BattleLab, validate_request  # noqa: E402

REF = (ROOT / "reference/pokeemerald").resolve()
PROFILES = {"on": ("battle-scene-on", "factory.json"), "off": ("battle-scene-off", "factory-battle-scene-off.json")}


def main():
    out, req_path, rest = Path(sys.argv[1]), sys.argv[2], sys.argv[3:]
    profile, bootstrap = PROFILES[rest[rest.index("--profile") + 1] if "--profile" in rest else "off"]
    frames = int(rest[rest.index("--frames") + 1]) if "--frames" in rest else 6000
    oracle = EmeraldOracle(REF / "pokeemerald.gba", REF / "pokeemerald.map", HARNESS / "oracle/bootstrap" / bootstrap)
    request = validate_request(dict(json.loads(Path(req_path).read_text()), profile=profile), profile)
    sym = oracle.symbols
    lab = BattleLab(oracle, profile)
    lab.prepare(request)

    def state():
        ai = oracle.read_u32(oracle.read_u32(sym["gBattleResources"]) + 5 * 4)
        return (oracle.read_u8(sym["gDisableStructs"] + 0x1C + 0x16),
                [((oracle.read_u8(ai + 4 + i) + 128) & 0xFF) - 128 for i in range(4)],
                oracle.read_u8(ai + 16))

    log, last, lastrng, draws = [], None, oracle.read_u32(sym["gRngValue"]), []
    for n in range(frames):
        rng = oracle.read_u32(sym["gRngValue"])
        if rng != lastrng:
            draws.append([n, lastrng, rng])
            lastrng = rng
        cur = state()
        if cur != last:
            log.append({"frame": n, "isFirstTurn": cur[0], "score": cur[1], "aiAction": cur[2], "rng": oracle.read_u32(sym["gRngValue"])})
            last = cur
        oracle.advance(["A"] if n % 2 == 0 else [])
    out.write_text(json.dumps({"log": log, "draws": draws}))


if __name__ == "__main__":
    main()
