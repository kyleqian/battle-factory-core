"""Blend probe: the ROM's per-frame blend registers and palette blends over a battle-lab trace window (bld1).

  python3 tools/run-mgba-probe.py OUT.json -- python3 tools/integration/blendProbe.py LAB.json OUT.json [--frames A:B] [--palettes bg|obj|both] [--slots N...] [--profile on|off]

Why: a live Scene ON adapter whose body blends palettes (Poison Gas's purple target cycle, Leech Life, Powder Snow, ...) needs the per-frame
blend coefficients. The ROM already knows them; this reads them instead of recovering them from framebuffer diffs.

What it does: stages LAB.json exactly like tools/audio/soundEventProbe.py `lab` (BattleLab.prepare, then the request's trace segments advanced one
frame at a time; `frame` is 1-based: the k-th advance is frame k). After every frame in A:B (inclusive, default the whole trace) it reads
  * the buffered GPU registers (sGpuRegBuffer, the static in src/gpu_regs.c, located through the map's gpu_regs.o .bss; SetGpuReg writes it, VBlank
    copies it to hardware; BLDY is write-only on hardware, so the buffer is the only place to read it): BLDCNT (mode, first / second target
    layers), BLDALPHA (EVA, EVB), BLDY, WININ, WINOUT;
  * gPlttBufferFaded (what is displayed) and gPlttBufferUnfaded (the base BlendPalette / BeginNormalPaletteFade read) for the requested slots:
    16 RGB555 colours each, BG slots 0-15 and OBJ slots 0-15.
--palettes picks the banks (default both); --slots N... picks slot numbers 0-15 within them (default: every slot whose displayed colours change
inside the window). Where a slot's displayed colours differ from its unfaded base, tools/integration/blendFit.py fits
  current = base + (((target - base) * coeff) >> 4)       (BlendPalette, coeff 0..16, per 5-bit channel)
across the window with ONE shared target colour per slot: `coeff` is the per-frame blend coefficient (None = not a uniform blend of that target,
`alt` lists other coefficients that also fit when the base colours do not pin it), `target` the blend colour (a list of values for a channel the
data does not pin down). OUT.json keeps only the frames where any register or any listed slot changes (state holds until the next entry).
A compact table of the same rows is printed to stdout (the wrapper sends that to OUT.json.log) and written to OUT.json.txt. The fit needs the unfaded base to be the source of the blend, as it is for every
BlendPalette / BlendPalettes / fade task; palette writes of any other kind show up as coeff None.

Tests: tools/test_blend_probe.py (python unittest, no emulator: synthetic colours through the fit; run `python3 -m unittest tools.test_blend_probe`).
Doc: ANIMATION_VERIFICATION.md "Blend probe".
"""
import argparse
import json
import re
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
HARNESS = next(p for p in (ROOT, *ROOT.parents) if (p / "oracle/emerald_core.py").is_file())
sys.path.insert(0, str(Path(__file__).resolve().parent))
import blendFit  # noqa: E402

REF = (ROOT / "reference/pokeemerald").resolve()
PROFILES = {"on": ("battle-scene-on", "factory.json"), "off": ("battle-scene-off", "factory-battle-scene-off.json")}
REGS = {"WININ": 0x48, "WINOUT": 0x4A, "BLDCNT": 0x50, "BLDALPHA": 0x52, "BLDY": 0x54}
LAYERS = ["BG0", "BG1", "BG2", "BG3", "OBJ", "BD"]
MODES = ["off", "alpha", "brighten", "darken"]
BANK_BASE = {"bg": 0, "obj": 256}


def gpu_reg_buffer_address(map_path):
    """sGpuRegBuffer is the first object of src/gpu_regs.o(.bss) (src/gpu_regs.c declares it before the waiting list and flags)."""
    lines = Path(map_path).read_text().splitlines()
    for i, line in enumerate(lines):
        if line.strip() == "src/gpu_regs.o(.bss)":
            for follow in lines[i + 1:i + 4]:
                m = re.match(r"\s*\.bss\s+0x([0-9a-f]+)\s+0x([0-9a-f]+)\s+src/gpu_regs\.o", follow)
                if m:
                    return int(m.group(1), 16)
    raise SystemExit("blendProbe: gpu_regs.o .bss not found in the map")


def decode_regs(raw):
    bldcnt, alpha = raw["BLDCNT"], raw["BLDALPHA"]
    layers = lambda bits: [LAYERS[i] for i in range(6) if bits >> i & 1]
    return {"BLDCNT": bldcnt, "mode": MODES[bldcnt >> 6 & 3], "first": layers(bldcnt & 0x3F), "second": layers(bldcnt >> 8 & 0x3F),
            "BLDALPHA": alpha, "EVA": alpha & 31, "EVB": alpha >> 8 & 31, "BLDY": raw["BLDY"] & 31,
            "WININ": raw["WININ"], "WINOUT": raw["WINOUT"]}


def parse_args(argv):
    ap = argparse.ArgumentParser(prog="blendProbe.py", description=__doc__.split("\n")[0])
    ap.add_argument("lab")
    ap.add_argument("out")
    ap.add_argument("--frames", default=None, help="A:B (1-based, inclusive); either side may be empty")
    ap.add_argument("--palettes", choices=["bg", "obj", "both"], default="both")
    ap.add_argument("--slots", type=int, nargs="*", default=None, help="palette slots 0-15 (default: slots whose colours change in the window)")
    ap.add_argument("--profile", choices=["on", "off"], default=None, help="default: the lab request's own profile")
    return ap.parse_args(argv)


def frame_window(spec, total):
    if spec is None:
        return 1, total
    a, _, b = spec.partition(":")
    return int(a) if a else 1, min(int(b), total) if b else total


def colors(blob, base, slot):
    o = (base + slot * 16) * 2
    return [blob[o + 2 * i] | blob[o + 2 * i + 1] << 8 for i in range(16)]


def main():
    args = parse_args(sys.argv[1:])
    out = Path(args.out)
    if out.exists():
        raise SystemExit(f"blendProbe: refusing stale output path (delete it first): {out}")
    sys.path.insert(0, str(HARNESS / "oracle"))
    from emerald_core import EmeraldOracle  # noqa: E402
    from battle_lab import BattleLab, validate_request  # noqa: E402

    t0 = time.time()
    request = json.loads(Path(args.lab).read_text())
    profile_key = args.profile or ("off" if "off" in str(request.get("profile", "")) else "on")
    profile, bootstrap = PROFILES[profile_key]
    request["profile"] = profile
    request.pop("replay", None)
    request = validate_request(request, profile)
    oracle = EmeraldOracle(REF / "pokeemerald.gba", REF / "pokeemerald.map", HARNESS / "oracle/bootstrap" / bootstrap)
    BattleLab(oracle, profile).prepare(request)
    segments = request["trace"]["segments"]
    total = sum(s["frames"] for s in segments)
    first, last = frame_window(args.frames, total)
    gpu = gpu_reg_buffer_address(REF / "pokeemerald.map")
    faded_addr, unfaded_addr = oracle.symbols["gPlttBufferFaded"], oracle.symbols["gPlttBufferUnfaded"]
    banks = ["bg", "obj"] if args.palettes == "both" else [args.palettes]
    u8 = oracle.core.memory.u8

    samples = []  # (frame, raw regs, faded bytes, unfaded bytes)
    frame = 0
    for seg in segments:
        for _ in range(seg["frames"]):
            if frame >= last:
                break
            oracle.advance(seg.get("buttons", []))
            frame += 1
            if frame >= first:
                regs = {n: u8[gpu + o] | u8[gpu + o + 1] << 8 for n, o in REGS.items()}
                samples.append((frame, regs, bytes(u8[faded_addr:faded_addr + 1024]), bytes(u8[unfaded_addr:unfaded_addr + 1024])))

    slot_ids = args.slots if args.slots else None
    watched = []
    for bank in banks:
        for slot in (slot_ids if slot_ids is not None else range(16)):
            series = [colors(f, BANK_BASE[bank], slot) for _, _, f, _ in samples]
            if slot_ids is not None or any(s != series[0] for s in series):
                watched.append((bank, slot))
    fits = {}
    for bank, slot in watched:
        pairs = [(colors(u, BANK_BASE[bank], slot), colors(f, BANK_BASE[bank], slot)) for _, _, f, u in samples]
        fits[(bank, slot)] = blendFit.fit_series(pairs)

    rows, prev = [], None
    for idx, (frame, raw, faded, unfaded) in enumerate(samples):
        row = {"frame": frame, **decode_regs(raw), "slots": {}}
        for bank, slot in watched:
            fit = fits[(bank, slot)]["frames"][idx]
            current = colors(faded, BANK_BASE[bank], slot)
            base = colors(unfaded, BANK_BASE[bank], slot)
            entry = {"colors": current}
            if current != base:
                entry.update(base=base, coeff=fit["coeff"], alt=fit["alt"])
            else:
                entry["coeff"] = 0
            row["slots"][f"{bank}{slot}"] = entry
        key = json.dumps({k: v for k, v in row.items() if k != "frame"}, sort_keys=True)
        if key != prev:
            rows.append(row)
            prev = key

    result = {
        "schema": "blend-probe/v1", "lab": Path(args.lab).name, "profile": profile, "window": [first, last], "framesSampled": len(samples),
        "gpuRegBuffer": f"0x{gpu:08x}", "slots": {f"{b}{s}": {"target": fits[(b, s)]["target"], "targetColor": fits[(b, s)]["targetColor"]} for b, s in watched},
        "rows": rows, "seconds": round(time.time() - t0, 1),
    }
    out.write_text(json.dumps(result, separators=(",", ":")) + "\n")
    table = format_table(result, watched)
    out.with_name(out.name + ".txt").write_text(table + "\n")
    print(table)


def format_table(result, watched):
    lines = [f"# {result['lab']} profile={result['profile']} frames {result['window'][0]}..{result['window'][1]} ({len(result['rows'])} change rows)"]
    for key, info in result["slots"].items():
        tc = info["targetColor"]
        if info["target"] is None:
            lines.append(f"# {key}: no blend (colours change without a coefficient: palette loads / non-uniform writes)")
        else:
            lines.append(f"# {key}: blend target RGB5 {info['target']}" + (f" = 0x{tc:04x}" if tc is not None else " (under-determined)"))
    names = [f"{b}{s}" for b, s in watched]
    lines.append("frame  mode      first->second          EVA EVB BLDY  WININ WINOUT  " + "  ".join(f"{n:>9}" for n in names))
    for r in result["rows"]:
        cells = []
        for n in names:
            e = r["slots"][n]
            cell = str(e["coeff"]) if e["coeff"] is not None else "?"
            if e.get("alt"):
                cell += "~" + ",".join(map(str, e["alt"]))
            cells.append(f"{cell:>9}")
        layers = ",".join(r["first"]) + ">" + ",".join(r["second"])
        lines.append(f"{r['frame']:5d}  {r['mode']:8s}  {layers:20s}  {r['EVA']:3d} {r['EVB']:3d} {r['BLDY']:4d}  {r['WININ']:04x}  {r['WINOUT']:04x}   " + "  ".join(cells))
    return "\n".join(lines)


if __name__ == "__main__":
    main()