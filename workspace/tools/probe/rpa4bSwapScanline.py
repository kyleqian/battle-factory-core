"""rpa4b: where in the frame the swap list's main-loop pass ends, for a held direction, from a raw state saved before the hold's first press
(romRoundDriver.py with ROM_REPLAY_SWAP_TRACE=1 ROM_REPLAY_SWAP_SAVE_STATE=PREFIX; the drive json's swapVariant.savedState).

  python3 tools/run-mgba-probe.py OUT.json -- python3 tools/probe/rpa4bSwapScanline.py OUT.json --state FILE [--dir DOWN] [--frames 60] [--profile off|on] [--poll 4]

Holds --dir for --frames frames while single-stepping the CPU. The main loop ends a pass in WaitForVBlank (main.c:410): it clears gMain.intrCheck bit 0 and spins until the
VBlank handler sets it. Polled every --poll steps (a scanline is ~308 steps), per frame: the scanline (REG_VCOUNT) at which that flag falls (the pass ends: `passEnd`), at which it rises
(the VBlank handler starts: `vblank`), the scanline at which gMain.keyRepeatCounter / newAndRepeatedKeys / the swap screen's cursor changed (ReadKeys ran, the move was made), and the counter after.
A pass that ends after the VBlank handler already ran (the flag rose before it fell) is a lag frame: its `passEnd` lies in the next frame's rows."""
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
G, SW = nm["gMain"], nm["sFactorySwapScreen"]
direction = opt("--dir", "DOWN")
frames = int(opt("--frames", "60"))
poll = int(opt("--poll", "4"))
o.core.load_raw_state(Path(opt("--state")).read_bytes())
o._set_buttons([direction])
step = o.core.step
rd16, rd32, rd8 = o.read_u16, o.read_u32, o.read_u8
ptr = rd32(SW)
events, k = [], 0
flag, krc, nar, cur = rd16(G + 0x1C) & 1, rd16(G + 0x32), rd16(G + 0x30), rd8(ptr + 3)
vb = rd32(G + 0x20)
n = 0
while k < frames and n < 40_000_000:
    for _ in range(poll):
        step()
    n += poll
    f = rd16(G + 0x1C) & 1
    v = rd16(0x04000006)
    if f != flag:
        events.append([k, "V" if f else "W", v])
        flag = f
    nk, nn, nc = rd16(G + 0x32), rd16(G + 0x30), rd8(ptr + 3)
    if (nk, nn, nc) != (krc, nar, cur):
        events.append([k, "K", v, nk, nn, nc])
        krc, nar, cur = nk, nn, nc
    c = rd32(G + 0x20)
    if c != vb:
        vb = c
        k += 1
out.write_text(json.dumps({"state": opt("--state"), "dir": direction, "poll": poll, "events": events}))
print(len(events), "events", k, "frames", n, "steps")
