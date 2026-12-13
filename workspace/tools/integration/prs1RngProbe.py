#!/usr/bin/env python3
"""hcr3m: per-frame ROM battle-script trace of a frozen T2 drive request (the *.frozen.json of tools/audio/romDriveSeed.sh).

usage: python3 tools/run-mgba-probe.py OUT.json -- python3 tools/integration/hcr3mProbe.py OUT.json FROZEN.json [--profile on|off] [--from N]

One row per frame (from frame N on) where gBattlescriptCurrInstr / gBattleControllerExecFlags / gAnimScriptActive / gBattleMainFunc /
gBattleCommunication[0] / the two active HPs / gCurrentMove / the message printer changed: [frame, ptr, exec, anim, main, comm0, hp0, hp1, move, tp].
tp = sTextPrinters[0] (the battle message window's printer; a static, so its address comes from the ELF symbol table) `active | state << 8`; its rising edge is the frame the print starts (labCompare.py print rows).
Frame k = the k-th advance of the frozen trace = the sound probe's frame k (soundEventProbe lab --drive). Symbols: `names` maps each ROM script
address that occurs to the nearest preceding ELF symbol + offset (arm-none-eabi-nm), so rows read as BattleScript_X+0x2c."""
import bisect
import json
import subprocess
import sys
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
    profile, bootstrap = PROFILES[rest[rest.index("--profile") + 1] if "--profile" in rest else "on"]
    oracle = EmeraldOracle(REF / "pokeemerald.gba", REF / "pokeemerald.map", HARNESS / "oracle/bootstrap" / bootstrap)
    request = json.loads(Path(req_path).read_text())
    request["profile"] = profile
    request.pop("replay", None)
    request = validate_request(request, profile)
    BattleLab(oracle, profile).prepare(request)
    sym = oracle.symbols
    rows, frame, outcome_at = [], 0, None
    for seg in request["trace"]["segments"]:
        for _ in range(seg["frames"]):
            oracle.advance(seg.get("buttons", []))
            frame += 1
            o = oracle.read_u8(sym["gBattleOutcome"])
            if o and outcome_at is None:
                outcome_at = [frame, o]
            if frame == 1 or frame % 1000 == 0:
                rows.append([frame, oracle.read_u32(sym["gRngValue"]), o])
    rows.append([frame, oracle.read_u32(sym["gRngValue"]), oracle.read_u8(sym["gBattleOutcome"])])
    out.write_text(json.dumps({"rows": rows, "outcomeAt": outcome_at}))


if __name__ == "__main__":
    main()
