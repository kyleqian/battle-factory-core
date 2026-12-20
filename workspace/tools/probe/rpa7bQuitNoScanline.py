"""rpa7b: the swap list's return after NO at "Quit swapping?", frame by frame with the main-loop pass's scanline margin, from a raw state saved right before the A on NO
(romRoundDriver.py with ROM_REPLAY_SWAP_TRACE=1 ROM_REPLAY_SWAP_SAVE_AT=quit-no ROM_REPLAY_SWAP_SAVE_STATE=PREFIX; the drive json's swapVariant.savedState).

  python3 tools/run-mgba-probe.py OUT.json -- python3 tools/probe/rpa7bQuitNoScanline.py OUT.json --state FILE [--frames 50] [--delays 0,1,2] [--profile off|on] [--poll 4]

For each --delays value D: loads the state, idles D frames at the prompt, presses A for one frame (the driver's one-advance press), then releases and single-steps the CPU, polling every --poll steps. Per frame (the emulator's frame boundary: REG_VCOUNT reaching 160, where run_frame returns): the
scanline at which gMain.intrCheck bit 0 fell (the main-loop pass ended, `W`) and rose (the VBlank handler ran, `V`), the live Swap_* / Task_* tasks with their tState at the frame's end,
and the swap screen's cursor. A pass that ends after the VBlank flag already rose is a lag frame (no pass the next frame)."""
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
nm, by_addr = {}, {}
for line in subprocess.run(["nm", str(REF / "pokeemerald.elf")], check=True, capture_output=True, text=True).stdout.splitlines():
    p = line.split()
    if len(p) == 3:
        nm[p[2]] = int(p[0], 16)
        by_addr[int(p[0], 16) & ~1] = p[2]
G, SW, TASKS = nm["gMain"], nm["sFactorySwapScreen"], nm["gTasks"]
frames = int(opt("--frames", "50"))
poll = int(opt("--poll", "4"))
step = o.core.step
rd16, rd32, rd8 = o.read_u16, o.read_u32, o.read_u8


def live():
    r = []
    for i in range(16):
        t = TASKS + i * 40
        if rd8(t + 4):
            r.append([by_addr.get(rd32(t) & ~1, hex(rd32(t))), rd16(t + 8)])
    return r


def cursor():
    ptr = rd32(SW)
    return rd8(ptr + 3) if ptr else -1


def run(delay):
    """Load the state, idle `delay` frames, press A one frame, then single-step `frames` more; the rows of the frames from the A on (k = 1 is the A's frame)."""
    o.core.load_raw_state(Path(opt("--state")).read_bytes())
    o._set_buttons([])
    flag, pv = rd16(G + 0x1C) & 1, rd16(0x04000006)
    k, n, rows, frame_ev, idle = 0, 0, [], [], delay
    if not idle:
        o._set_buttons(["A"])
    while k < frames and n < 40_000_000:
        for _ in range(poll):
            step()
        n += poll
        f = rd16(G + 0x1C) & 1
        v = rd16(0x04000006)
        if f != flag:
            frame_ev.append(["V" if f else "W", v])
            flag = f
        crossed, pv = pv < 160 <= v, v
        if crossed:
            if idle:
                idle -= 1
                frame_ev = []
                if not idle:
                    o._set_buttons(["A"])
                continue
            k += 1
            rows.append({"k": k, "ev": frame_ev, "tasks": live(), "cursor": cursor()})
            frame_ev = []
            if k == 1:
                o._set_buttons([])
    return rows


delays = [int(x) for x in opt("--delays", "0").split(",")]
res = {str(d): run(d) for d in delays}
out.write_text(json.dumps({"state": opt("--state"), "poll": poll, "delays": res}))
print(len(res), "delays")
