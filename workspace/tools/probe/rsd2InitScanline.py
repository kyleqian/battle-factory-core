"""rsd2: where in the frame the summary screen's init loop (CB2_InitSummaryScreen's `while (... LoadGraphics() ...)`) ends, from the raw state of
rsd2SummaryOpenProbe (A pressed at advance 0 after DELAY idle frames).

  python3 tools/run-mgba-probe.py OUT.json -- python3 tools/probe/rsd2InitScanline.py OUT.json --state FILE [--profile off|on] [--delays 0,1,...] [--from 36]

Runs whole frames up to frame --from after the press, then single-steps the CPU and records, at every change of gMain.state or of the main callback, the scanline
(REG_VCOUNT), gMain.vblankCounter2 (VBlanks so far) and the frame number. The init callback is CPU-bound (one loop pass runs every state), so the frame in which it
ends is the CPU time of everything before, plus the VBlank handlers' (sound mixer's) cost."""
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path.cwd()
HARNESS = next(p for p in (ROOT, *ROOT.parents) if (p / "oracle/emerald_core.py").is_file())
sys.path.insert(0, str(HARNESS / "oracle"))
from emerald_core import EmeraldOracle  # noqa: E402

REF = (ROOT / "reference/pokeemerald").resolve()
PROFILES = {"on": "factory.json", "off": "factory-battle-scene-off.json"}
args = sys.argv[1:]
out = Path(args[0])


def opt(k, d=None):
    return args[args.index(k) + 1] if k in args else d


o = EmeraldOracle(REF / "pokeemerald.gba", REF / "pokeemerald.map", HARNESS / "oracle/bootstrap" / PROFILES[opt("--profile", "off")])
nm = {}
for line in subprocess.run(["nm", str(REF / "pokeemerald.elf")], check=True, capture_output=True, text=True).stdout.splitlines():
    p = line.split()
    if len(p) == 3:
        nm[p[2]] = int(p[0], 16)
G = nm["gMain"]
INIT = nm["CB2_InitSummaryScreen"] & ~1
state = Path(opt("--state")).read_bytes()
delays = [int(x) for x in opt("--delays", "0").split(",")]
start = int(opt("--from", "36"))
res = []
for d in delays:
    o.core.load_raw_state(state)
    o._set_buttons([])
    for _ in range(d):
        o.advance([])
    o.advance(["A"])
    frame = 1
    while frame < start:
        o.advance([])
        frame += 1
    log, last = [], None
    # single steps from here: frame `start` begins at the next frame boundary the core reports
    o._set_buttons([])
    steps = 0
    t0_vb = o.read_u32(G + 0x24)
    while steps < 600000:
        o.core.step()
        steps += 1
        if steps % 8:
            continue
        key = (o.read_u8(G + 0x438), o.read_u32(G + 4) & ~1)
        if key != last:
            last = key
            log.append([steps, o.read_u16(0x04000006), o.read_u32(G + 0x24) - t0_vb, key[0], "i" if key[1] == INIT else "x"])
            if key[1] != INIT and len(log) > 1:
                break
    res.append({"delay": d, "log": log})
    print(d, log[-3:])
out.write_text(json.dumps({"state": opt("--state"), "from": start, "variants": res}))
