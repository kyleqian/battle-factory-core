#!/usr/bin/env python3
"""dcf3 D1: per-frame gRngValue / sRandCount along the lbra-forfeit-off trace's lab + segments (Scene OFF), plus the three rentals' Pokerus bytes.

usage: python3 tools/run-mgba-probe.py OUT.json -- python3 tools/probe/dcf3-pokerus-exit-rom.py TRACE.json OUT.json SEED [END [RNGSET]]

SEED replaces the lab scenario's `seed` (the gRngValue written at the lab checkpoint). RNGSET, if given, is written to gRngValue after the lab is prepared
(the forfeit trace draws nothing from frame 1 to the age-43 exit frame, so it is the cursor of the exit frame's first Random()). Dev-time only; never at runtime.
"""
from __future__ import annotations
import json, sys
from pathlib import Path

TRACE, OUT, SEED = Path(sys.argv[1]).resolve(), Path(sys.argv[2]), int(sys.argv[3])
END = int(sys.argv[4]) if len(sys.argv) > 4 else 400
RNGSET = int(sys.argv[5]) if len(sys.argv) > 5 else None
ROOT = Path(__file__).resolve().parent.parent.parent


def harness_root(start: Path) -> Path:
    for c in (start, *start.parents):
        if (c / "oracle" / "emerald_core.py").is_file():
            return c
    raise SystemExit("no harness oracle")


ORACLE_DIR = harness_root(ROOT) / "oracle"
sys.path.insert(0, str(ORACLE_DIR))
from battle_lab import BattleLab, validate_request  # noqa: E402
from emerald_core import EmeraldOracle  # noqa: E402

G_RNG_VALUE = 0x3005D80
S_RAND_COUNT = 0x20249C0
G_MAIN = 0x30022C0
ORDERS = ["GAEM","GAME","GEAM","GEMA","GMAE","GMEA","AGEM","AGME","AEGM","AEMG","AMGE","AMEG",
          "EGAM","EGMA","EAGM","EAMG","EMGA","EMAG","MGAE","MGEA","MAGE","MAEG","MEGA","MEAG"]

trace = json.loads(TRACE.read_text())
scenario = (TRACE.parent / trace["oracleBattleLab"]["scenario"]).resolve()
raw = json.loads(scenario.read_text())
raw["seed"] = SEED
req = validate_request(raw, "battle-scene-off")
ref = (ROOT / "reference" / "pokeemerald").resolve()
oracle = EmeraldOracle(
    ref / "pokeemerald.gba", ref / "pokeemerald.map", ORACLE_DIR / "bootstrap" / "factory-battle-scene-off.json"
)
BattleLab(oracle, "battle-scene-off").prepare(req)
if RNGSET is not None:
    oracle.write_u32(G_RNG_VALUE, RNGSET)


def u32(a):
    return oracle.read_u32(a)


def party():
    base = oracle.symbols["gPlayerParty"]
    out = []
    for i in range(6):
        b = bytes(oracle.core.memory.u8[base + 100 * i : base + 100 * (i + 1)])
        pers = int.from_bytes(b[0:4], "little")
        ot = int.from_bytes(b[4:8], "little")
        key = pers ^ ot
        data = bytearray(b[32:80])
        for o in range(0, 48, 4):
            v = int.from_bytes(data[o : o + 4], "little") ^ key
            data[o : o + 4] = v.to_bytes(4, "little")
        order = ORDERS[pers % 24]
        misc = data[order.index("M") * 12 : order.index("M") * 12 + 12]
        growth = data[order.index("G") * 12 : order.index("G") * 12 + 12]
        species = int.from_bytes(growth[0:2], "little")
        out.append({"personality": pers, "species": species, "pokerus": misc[0]})
    return out


rows = [{"f": 0, "rng": u32(G_RNG_VALUE), "cnt": u32(S_RAND_COUNT), "cb2": u32(G_MAIN + 4)}]
frame = 0
done = False
for seg in trace["segments"]:
    for _ in range(int(seg["frames"])):
        oracle.advance(seg.get("buttons", []))
        frame += 1
        rows.append({"f": frame, "rng": u32(G_RNG_VALUE), "cnt": u32(S_RAND_COUNT), "cb2": u32(G_MAIN + 4)})
        if frame >= END:
            done = True
            break
    if done:
        break
OUT.write_text(json.dumps({"seed": SEED, "rows": rows, "party": party()}, separators=(",", ":")))
print(len(rows), "rows")
