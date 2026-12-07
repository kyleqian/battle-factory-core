#!/usr/bin/env python3
"""rfo2: every change of both battler sprites' x / x2 / y2 / anim / callback over the whole trace. usage: changeProbe.py <scenario.json> <output.json>"""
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

req = json.loads(SCENARIO.read_text())
profile = req.get("profile", "battle-scene-on")
request = validate_request(req, profile)
ref = (ROOT / "reference/pokeemerald").resolve()
oracle = EmeraldOracle(ref / "pokeemerald.gba", ref / "pokeemerald.map", HARNESS / "oracle/bootstrap/factory.json")
lab = BattleLab(oracle, profile)
lab.prepare(request)
nm = subprocess.run(["arm-none-eabi-nm", "-a", str(ref / "pokeemerald.elf")], check=True, capture_output=True, text=True).stdout
pairs = [(int(p[0], 16), p[2]) for line in nm.splitlines() if len(p := line.split()) == 3 and all(c in "0123456789abcdefABCDEF" for c in p[0])]
names = {n: a for a, n in pairs}
by_addr = {a: n for a, n in pairs}
sy = oracle.symbols
u8, u16, u32 = oracle.read_u8, oracle.read_u16, oracle.read_u32
s16 = lambda a: (lambda v: v - 0x10000 if v >= 0x8000 else v)(u16(a))
gs = sy["gSprites"]
last: list = [None, None]
out: list[dict] = []
frame = 0


def take() -> None:
    for b in range(2):
        sid = u8(names["gBattlerSpriteIds"] + b)
        a = gs + sid * 0x44
        cur = (sid, s16(a + 0x20), s16(a + 0x24), s16(a + 0x26), u8(a + 0x2C), by_addr.get(u32(a + 0x1C) & ~1, hex(u32(a + 0x1C))), (u8(a + 0x3E) >> 2) & 1)
        if cur != last[b]:
            out.append({"f": frame, "b": b, "sid": cur[0], "x": cur[1], "x2": cur[2], "y2": cur[3], "anim": cur[4], "cb": cur[5], "inv": cur[6]})
            last[b] = cur


take()
for seg in request["trace"]["segments"]:
    for _ in range(seg["frames"]):
        oracle.advance(seg.get("buttons", []))
        frame += 1
        take()
OUTPUT.write_text(json.dumps(out, separators=(",", ":")))
