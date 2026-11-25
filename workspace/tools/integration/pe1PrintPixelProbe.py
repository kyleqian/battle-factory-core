#!/usr/bin/env python3
"""pe1: per-frame text-box pixels next to the printer / script state, to settle where a battle print's first glyph is on the ROM.

usage: python3 tools/run-mgba-probe.py OUT.json -- python3 tools/integration/pe1PrintPixelProbe.py OUT.json LAB.json --profile on|off --window A:B [--png-dir DIR]

Frame k = the k-th advance of the lab trace (same clock as hcr3mProbe.py / labCompare.py). For every frame in A:B one row:
[frame, script ptr, sTextPrinters[0].active, .state, gDisplayedStringBattle[0..3], inkPixels, boxHash]
inkPixels = pixels of the battle text box (x 0..239, y 112..159) that are not the box fill colour (the most common colour of that region on the first window frame);
the frame inkPixels first goes above 0 after being 0 is the first glyph pixel on screen."""
import sys as _sys, pathlib as _pl; _sys.path.insert(0, str(_pl.Path(__file__).resolve().parents[1]))  # noqa: E402
from venvPython import ensure_modules; ensure_modules("PIL")  # noqa: E402 (pcf1: re-run under vendor/mgba-venv when PIL is missing)
import hashlib
import json
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
HARNESS = next(p for p in (ROOT, *ROOT.parents) if (p / "oracle/emerald_core.py").is_file())
sys.path.insert(0, str(HARNESS / "oracle"))
sys.path.insert(0, str(ROOT / "tools/integration"))
from emerald_core import EmeraldOracle  # noqa: E402
from battle_lab import BattleLab, validate_request  # noqa: E402
from hcr3mProbe import PROFILES, REF, symbol_table, text_printer_address  # noqa: E402

BOX_Y0, BOX_Y1 = 112, 160


def main():
    out, req_path, rest = Path(sys.argv[1]), sys.argv[2], sys.argv[3:]
    profile, bootstrap = PROFILES[rest[rest.index("--profile") + 1] if "--profile" in rest else "on"]
    a, b = (int(x) for x in rest[rest.index("--window") + 1].split(":"))
    png_dir = Path(rest[rest.index("--png-dir") + 1]) if "--png-dir" in rest else None
    oracle = EmeraldOracle(REF / "pokeemerald.gba", REF / "pokeemerald.map", HARNESS / "oracle/bootstrap" / bootstrap)
    request = json.loads(Path(req_path).read_text())
    request["profile"] = profile
    request.pop("replay", None)
    request = validate_request(request, profile)
    BattleLab(oracle, profile).prepare(request)
    sym = oracle.symbols
    printer = text_printer_address()
    if png_dir:
        png_dir.mkdir(parents=True, exist_ok=True)
        from PIL import Image
    rows, frame, fill = [], 0, None
    for seg in request["trace"]["segments"]:
        for _ in range(seg["frames"]):
            oracle.advance(seg.get("buttons", []))
            frame += 1
            if frame < a or frame > b:
                continue
            rgb = oracle.screen_rgb()
            box = rgb[BOX_Y0 * 240 * 3:BOX_Y1 * 240 * 3]
            px = [box[i:i + 3] for i in range(0, len(box), 3)]
            if fill is None:
                fill = max(set(px), key=px.count)
            ink = sum(1 for p in px if p != fill)
            disp = [oracle.read_u8(sym["gDisplayedStringBattle"] + i) for i in range(4)]
            rows.append([frame, oracle.read_u32(sym["gBattlescriptCurrInstr"]), oracle.read_u8(printer + 0x1B), oracle.read_u8(printer + 0x1C),
                         disp, ink, hashlib.sha1(box).hexdigest()[:8]])
            if png_dir:
                Image.frombytes("RGB", (240, 160), rgb).save(png_dir / f"frame-{frame:05d}.png")
    addrs, names = symbol_table()
    import bisect
    named = {}
    for r in rows:
        p = r[1]
        if p not in named and 0x08000000 <= p < 0x0A000000:
            i = bisect.bisect_right(addrs, p) - 1
            named[p] = f"{names[i]}+{p - addrs[i]:#x}" if i >= 0 else hex(p)
    out.write_text(json.dumps({"fill": list(fill) if fill else None, "rows": rows, "names": {str(k): v for k, v in named.items()}}, separators=(",", ":")))
    if png_dir:  # PIL + libmgba die with SIGBUS in the interpreter's final GC (probe "failed; exit 135" with the output already written): leave without it
        sys.stdout.flush(); sys.stderr.flush(); os._exit(0)


if __name__ == "__main__":
    main()
