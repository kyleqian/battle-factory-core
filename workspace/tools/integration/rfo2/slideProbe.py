#!/usr/bin/env python3
"""rfo2: per frame of every battle-animation body, both battler sprites' x / x2 / y / y2 / invisible / animNum / callback, plus the
SlideOffScreen task's presence. usage: slideProbe.py <scenario.json> <output.json>   (direct mGBA process, never the shared oracles)"""
from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

SCENARIO, OUTPUT = map(Path, sys.argv[1:3])
ROOT = Path(__file__).resolve().parents[3]
HARNESS = next(path for path in (ROOT, *ROOT.parents) if (path / "oracle" / "emerald_core.py").is_file())
sys.path.insert(0, str(HARNESS / "oracle"))
from battle_lab import BattleLab, validate_request  # noqa: E402
from emerald_core import EmeraldOracle  # noqa: E402


def main() -> None:
    req = json.loads(SCENARIO.read_text())
    request = validate_request(req, req.get("profile", "battle-scene-on"))
    ref = (ROOT / "reference/pokeemerald").resolve()
    oracle = EmeraldOracle(ref / "pokeemerald.gba", ref / "pokeemerald.map", HARNESS / "oracle/bootstrap/factory.json")
    lab = BattleLab(oracle, req.get("profile", "battle-scene-on"))
    lab.prepare(request)
    nm = subprocess.run(["arm-none-eabi-nm", "-a", str(ref / "pokeemerald.elf")], check=True, capture_output=True, text=True).stdout
    pairs = [(int(p[0], 16), p[2]) for line in nm.splitlines() if len(p := line.split()) == 3 and all(c in "0123456789abcdefABCDEF" for c in p[0])]
    names = {n: a for a, n in pairs}
    by_addr = {a: n for a, n in pairs}
    sy = oracle.symbols
    u8, u16, u32 = oracle.read_u8, oracle.read_u16, oracle.read_u32
    s16 = lambda a: (lambda v: v - 0x10000 if v >= 0x8000 else v)(u16(a))
    gs = sy["gSprites"]
    tasks = names["gTasks"] if "gTasks" in names else sy["gTasks"]
    active = names["gAnimScriptActive"]
    mons = sy["gBattleMons"]
    rows: list[dict] = []
    frame = 0
    tail = 0

    def take() -> None:
        nonlocal tail
        act = bool(u8(active))
        if act:
            tail = 4
        if not act and tail <= 0:
            return
        tail -= 0 if act else 1
        sp = []
        for b in range(2):
            sid = u8(names["gBattlerSpriteIds"] + b)
            a = gs + sid * 0x44
            sp.append({"x": s16(a + 0x20), "y": s16(a + 0x22), "x2": s16(a + 0x24), "y2": s16(a + 0x26), "inv": (u8(a + 0x3E) >> 2) & 1,
                       "anim": u8(a + 0x2C), "cb": by_addr.get(u32(a + 0x1C) & ~1, hex(u32(a + 0x1C)))})
        t = [by_addr.get(u32(tasks + s * 0x28) & ~1, hex(u32(tasks + s * 0x28))) for s in range(16) if u8(tasks + s * 0x28 + 4)]
        rows.append({"f": frame, "act": int(act), "sp": sp, "slide": int(any("SlideOffScreen" in x for x in t)), "tasks": t})

    take()
    for seg in request["trace"]["segments"]:
        for _ in range(seg["frames"]):
            oracle.advance(seg.get("buttons", []))
            frame += 1
            take()
    OUTPUT.write_text(json.dumps({"scenario": SCENARIO.name, "species": [u16(mons + b * 0x58) for b in range(2)], "rows": rows}, separators=(",", ":")))


main()
