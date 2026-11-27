#!/usr/bin/env python3
"""rzw1: per-frame entry counts of AnimateSprites / RunAnimScriptCommand / CreateSpriteAndAnimate / RunTasks over the first AGES of a move body (fresh direct mGBA, Scene ON).
usage: ddProbe.py <scenario.json> <out.json> <moveIndex> [maxAge]   (run via tools/run-mgba-probe.py)"""
import bisect, json, subprocess, sys
from pathlib import Path
SCEN, OUT = map(Path, sys.argv[1:3]); MOVE = int(sys.argv[3]); MAXAGE = int(sys.argv[4]) if len(sys.argv) > 4 else 24
ROOT = Path(__file__).resolve().parents[3]
HARNESS = next(p for p in (ROOT, *ROOT.parents) if (p / "oracle" / "emerald_core.py").is_file())
sys.path.insert(0, str(HARNESS / "oracle"))
from battle_lab import BattleLab, validate_request  # noqa: E402
from emerald_core import EmeraldOracle  # noqa: E402
ref = ROOT / "reference" / "pokeemerald"
d = json.loads(SCEN.read_text()); d["profile"] = "battle-scene-on"
req = validate_request(d, "battle-scene-on")
o = EmeraldOracle(ref / "pokeemerald.gba", ref / "pokeemerald.map", HARNESS / "oracle" / "bootstrap" / "factory.json")
lab = BattleLab(o, "battle-scene-on"); lab.prepare(req)
nm = subprocess.run(["arm-none-eabi-nm", "-n", str(ref / "pokeemerald.elf")], check=True, capture_output=True, text=True).stdout
sym = {p[2]: int(p[0], 16) for p in (l.split() for l in nm.splitlines()) if len(p) == 3}
u8, u16 = o.read_u8, o.read_u16
WATCH = {sym[n] & ~1: n for n in ("AnimateSprites", "RunAnimScriptCommand", "CreateSpriteAndAnimate", "RunTasks", "BuildOamBuffer") if n in sym}
cpu = o.core.cpu
def trace_frame():
    counts = {n: 0 for n in WATCH.values()}; fc0 = o.core.frame_counter; last = None; n_instr = 0
    while o.core.frame_counter == fc0:
        pc = cpu.gprs[15]; thumb = (cpu._native.cpsr.packed >> 5) & 1
        ex = pc - (4 if thumb else 8)
        if ex in WATCH and ex != last: counts[WATCH[ex]] += 1
        last = ex; o.core.step(); n_instr += 1
    counts["instr"] = n_instr
    return counts
rows = []; f = 0; start = None
for seg in req["trace"]["segments"]:
    for _ in range(seg["frames"]):
        if start is not None and f - start > MAXAGE: break
        o.core.clear_keys(*o._key_ids.values())
        if seg.get("buttons"): o.core.set_keys(*[o._key_ids[b] for b in seg["buttons"]])
        if start is None:
            o.core.run_frame(); f += 1
            if u8(sym["gAnimScriptActive"]) and u16(sym["sAnimMoveIndex"]) == MOVE: start = f
            continue
        c = trace_frame(); f += 1
        rows.append({"f": f, "age": f - start, **c})
OUT.write_text(json.dumps({"scenario": SCEN.name, "move": MOVE, "start": start, "rows": rows}, separators=(",", ":")))
print(OUT, start, len(rows))
