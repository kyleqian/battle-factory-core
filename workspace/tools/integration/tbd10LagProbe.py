#!/usr/bin/env python3
"""tbd10: per-frame main-loop pass counter of a battle lab (lag-frame instrument for the Scene OFF turn-start path).

usage: python3 tools/run-mgba-probe.py OUT.json -- python3 tools/integration/tbd10LagProbe.py OUT.json LAB.json [--profile off|on] [--frames N]

Sets the PlayTimeCounter running (sSaveBlock2 playTime vblanks +1 per main-loop PlayTimeCounter_Update pass; no game logic reads it), then records every frame
[frame, passes, gBattlescriptCurrInstr, gBattleControllerExecFlags, gBattleMainFunc, gBattleCommunication[0], gCurrentActionFuncId-ish bytes, text printer active|state<<8, REG_VCOUNT].
A frame whose pass delta is 0 is a lag frame (the main loop missed the VBlank). `names` maps ROM script / function addresses to ELF symbols."""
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


def nm():
    out = subprocess.run(["arm-none-eabi-nm", "-n", str(REF / "pokeemerald.elf")], capture_output=True, text=True, check=True).stdout
    return [(int(p[0], 16), p[2], p[1]) for p in (l.split() for l in out.splitlines()) if len(p) == 3]


def main():
    out, lab_path, rest = Path(sys.argv[1]), sys.argv[2], sys.argv[3:]
    profile, bootstrap = PROFILES[rest[rest.index("--profile") + 1] if "--profile" in rest else "off"]
    limit = int(rest[rest.index("--frames") + 1]) if "--frames" in rest else 10**9
    oracle = EmeraldOracle(REF / "pokeemerald.gba", REF / "pokeemerald.map", HARNESS / "oracle/bootstrap" / bootstrap)
    request = json.loads(Path(lab_path).read_text())
    request["profile"] = profile
    request = validate_request(request, profile)
    BattleLab(oracle, profile).prepare(request)
    table = nm()
    sym = {n: a for a, n, _t in table}
    u8, u16, u32 = oracle.read_u8, oracle.read_u16, oracle.read_u32
    printer = sym["sTextPrinters"]
    sb2 = u32(sym["gSaveBlock2Ptr"])
    oracle.write_u16(sb2 + 0x0E, 0)
    for k in (0x10, 0x11, 0x12):
        oracle.write_u8(sb2 + k, 0)
    oracle.write_u8(sym["sPlayTimeCounterState"], 1)

    def passes():
        s = u32(sym["gSaveBlock2Ptr"])
        return u8(s + 0x12) + 60 * (u8(s + 0x11) + 60 * u8(s + 0x10))

    rows, frame = [], 0
    for seg in request["trace"]["segments"]:
        for _ in range(seg["frames"]):
            oracle.advance(seg.get("buttons", []))
            frame += 1
            if frame > limit:
                break
            rows.append([frame, passes(), u32(sym["gBattlescriptCurrInstr"]), u32(sym["gBattleControllerExecFlags"]), u32(sym["gBattleMainFunc"]),
                         u8(sym["gBattleCommunication"]), u8(sym["gCurrentActionFuncId"]), u8(printer + 0x1B) | u8(printer + 0x1C) << 8, u16(0x04000006)])
        if frame > limit:
            break
    ranges = sorted((a, n) for a, n, t in table if t.lower() in "tdr")
    addrs = [a for a, _ in ranges]
    named = {}
    for r in rows:
        for p in (r[2], r[4]):
            if p not in named and 0x08000000 <= p < 0x0A000000:
                i = bisect.bisect_right(addrs, p & ~1) - 1
                named[p] = f"{ranges[i][1]}+{p - addrs[i]:#x}" if i >= 0 else hex(p)
    out.write_text(json.dumps({"lab": Path(lab_path).name, "cols": ["f", "passes", "instr", "exec", "main", "comm0", "actionFunc", "tp", "vcount"], "rows": rows,
                               "names": {hex(k): v for k, v in named.items()}}, separators=(",", ":")))


if __name__ == "__main__":
    main()
