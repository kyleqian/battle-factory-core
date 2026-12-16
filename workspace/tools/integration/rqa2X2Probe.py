#!/usr/bin/env python3
"""rqa2: per-body battler sprite x2/y2 probe (Scene ON, direct mGBA).

usage: rqa2X2Probe.py <scenario.json> <output.json>   (scenario from rqa2Stage.py)

Per frame it samples gAnimScriptActive, sAnimMoveIndex and the x2 / y2 of both battlers' sprites (gBattlerSpriteIds) and writes,
per move body (a run of frames with the same sAnimMoveIndex while the script is active), the rows activation-1 .. end+3 for both
battlers plus the values at the end and just before the next body starts.
"""
from __future__ import annotations
import json, subprocess, sys
from pathlib import Path

if len(sys.argv) != 3:
    raise SystemExit(__doc__)
SCENARIO, OUTPUT = Path(sys.argv[1]), Path(sys.argv[2])
ROOT = Path(__file__).resolve().parents[2]
HARNESS = next(p for p in (ROOT, *ROOT.parents) if (p / "oracle" / "emerald_core.py").is_file())
sys.path.insert(0, str(HARNESS / "oracle"))
from battle_lab import BattleLab, validate_request  # noqa: E402
from emerald_core import EmeraldOracle  # noqa: E402


def main() -> None:
    req = validate_request(json.loads(SCENARIO.read_text()), "battle-scene-on")
    ref = ROOT / "reference" / "pokeemerald"
    o = EmeraldOracle(ref / "pokeemerald.gba", ref / "pokeemerald.map", HARNESS / "oracle" / "bootstrap" / "factory.json")
    lab = BattleLab(o, "battle-scene-on")
    lab.prepare(req)
    nm = subprocess.run(["arm-none-eabi-nm", "-a", str(ref / "pokeemerald.elf")], check=True, capture_output=True, text=True).stdout
    S = {p[2]: int(p[0], 16) for p in (l.split() for l in nm.splitlines()) if len(p) == 3}
    u8 = o.read_u8
    u16 = lambda a: u8(a) | u8(a + 1) << 8
    def s16(a):
        v = u16(a); return v - 0x10000 if v >= 0x8000 else v
    rows = []
    def cap(f):
        row = {"f": f, "active": u8(S["gAnimScriptActive"]), "mv": u16(S["sAnimMoveIndex"])}
        for name, battler in (("player", 0), ("opponent", 1)):
            b = S["gSprites"] + 0x44 * u8(S["gBattlerSpriteIds"] + battler)
            row[name] = [s16(b + 0x24), s16(b + 0x26)]
        rows.append(row)
    f = 0; cap(0)
    for seg in req["trace"]["segments"]:
        for _ in range(seg["frames"]):
            o.advance(seg.get("buttons", [])); f += 1; cap(f)
    bodies, i = [], 1
    while i < len(rows):
        if rows[i]["active"] and not (rows[i - 1]["active"] and rows[i - 1]["mv"] == rows[i]["mv"]):
            mv = rows[i]["mv"]; j = i
            while j < len(rows) and rows[j]["active"] and rows[j]["mv"] == mv: j += 1
            win = rows[i - 1:min(j + 3, len(rows))]
            nxt = next((k for k in range(j, len(rows)) if rows[k]["active"]), None)
            bodies.append({
                "move": mv, "activation": rows[i]["f"], "firstInactive": rows[j]["f"] if j < len(rows) else None,
                "startPlayer": rows[i - 1]["player"], "startOpponent": rows[i - 1]["opponent"],
                "endPlayer": rows[min(j, len(rows) - 1)]["player"], "endOpponent": rows[min(j, len(rows) - 1)]["opponent"],
                "beforeNextPlayer": rows[nxt - 1]["player"] if nxt else None,
                "beforeNextOpponent": rows[nxt - 1]["opponent"] if nxt else None,
                "rows": [[r["f"] - rows[i]["f"], r["player"], r["opponent"]] for r in win]})
            i = j
        else:
            i += 1
    OUTPUT.write_text(json.dumps({"scenario": str(SCENARIO), "totalFrames": f, "bodies": bodies}) + "\n")
    for b in bodies:
        print(b["move"], b["activation"], "opp", b["startOpponent"], "->", b["endOpponent"], "next", b["beforeNextOpponent"],
              "| plr", b["startPlayer"], "->", b["endPlayer"], "next", b["beforeNextPlayer"])


main()
