"""rpa10b: where in the frame the rental screen's main-loop passes run around a key press, from a raw state the refusal driver saved before the press
(RPA10_STATE_DIR=DIR on a REPLAY_DRAFT_REFUSE drive writes DIR/NN-KEY-IDX.state, one per press).

  python3 tools/run-mgba-probe.py OUT.json -- python3 tools/probe/rpa10CpuTrace.py OUT.json --state FILE --key A [--delays 0,1,2,...] [--frames 4] [--profile off|on]

For each delay k: load the state, k idle advances, then the key for ONE advance, then idle advances up to --frames in total after the press; single-steps the CPU of the
frames after the press and logs, per event, [frame after press, scanline, cycles since the press advance began, name, extra]: the frame boundaries ("frame"), the main loop's
ReadKeys / the callback pieces / VBlankIntrWait / the VBlank callback, Select_Task_HandleMenu / Select_OptionRentDeselect / Select_PrintCantSelectSameMon (entries, "ret" = the return of
the one it names), and the choose / menu task states at the end of each frame (the driver's per-advance view)."""
import bisect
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


def opt(k, d=None):
    return args[args.index(k) + 1] if k in args else d


nm, funcs = {}, []
for line in subprocess.run(["nm", str(REF / "pokeemerald.elf")], check=True, capture_output=True, text=True).stdout.splitlines():
    p = line.split()
    if len(p) == 3:
        nm[p[2]] = int(p[0], 16)
        if p[1] in "tT":
            funcs.append((int(p[0], 16) & ~1, p[2]))
funcs.sort()
f_addrs = [a for a, _ in funcs]

WATCH = ["ReadKeys", "AnimateSprites", "BuildOamBuffer", "RunTextPrinters", "UpdatePaletteFade", "RunTasks", "VBlankIntrWait", "VBlankCB_SelectScreen", "CB2_SelectScreen",
         "Select_Task_HandleMenu", "Select_Task_HandleChooseMons", "Select_OptionRentDeselect", "Select_PrintCantSelectSameMon", "Select_ErasePopupMenu", "Select_PrintSelectMonString",
         "Select_UpdateBallCursorPosition", "Select_PrintMonCategory", "Select_PrintMonSpecies", "CloseMonPic", "OpenMonPic", "SoundMain", "m4aSoundVSync", "AddTextPrinterParameterized3",
         "LoadOam", "ProcessSpriteCopyRequests", "TransferPlttBuffer", "SpriteCB_Pokeball", "CopyWindowToVram", "PlaySE", "AddTextPrinter", "AddTextPrinterParameterized", "WaitForVBlank", "VBlankIntr", "MapMusicMain", "m4aSoundMain", "MPlayMain"]
watch = {nm[n] & ~1: n for n in WATCH if n in nm}

o = EmeraldOracle(REF / "pokeemerald.gba", REF / "pokeemerald.map", HARNESS / "oracle/bootstrap" / PROFILES[opt("--profile", "off")])
core = o.core
g = core._native
cpu = g.cpu
sym = o.symbols
state = Path(opt("--state")).read_bytes()
key = opt("--key", "A")
delays = [int(x) for x in opt("--delays", "0").split(",")]
nframes = int(opt("--frames", "4"))
choose, menu = nm["Select_Task_HandleChooseMons"], nm["Select_Task_HandleMenu"]
GTASKS = nm["gTasks"]


def live_tasks():
    out = {}
    for i in range(16):
        base = GTASKS + i * 0x28
        if o.read_u8(base + 4):
            out[o.read_u32(base) & ~1] = o.read_u16(base + 8)
    return out


def pc_now():
    return (cpu.gprs[15] - (4 if cpu.executionMode else 8)) & ~1


def ran(label_state):
    t = live_tasks()
    return {"choose": t.get(choose & ~1), "menu": t.get(menu & ~1)}


res = []
for k in delays:
    core.load_raw_state(state)
    o._set_buttons([])
    for _ in range(k):
        o.advance([])
    ev = []
    t0 = g.timing.masterCycles
    for f in range(nframes):
        o._set_buttons([key] if f == 0 else [])
        fstart = g.timing.masterCycles - t0
        fc0 = core.frame_counter
        last_pc = None
        steps = 0
        while core.frame_counter == fc0 and steps < 3_000_000:
            core.step()
            steps += 1
            pc = pc_now()
            if pc == last_pc:
                continue
            last_pc = pc
            n = watch.get(pc)
            if n:
                ev.append([f, g.video.vcount, g.timing.masterCycles - t0 - fstart, n])
        ev.append([f, g.video.vcount, g.timing.masterCycles - t0 - fstart, "frame-end", ran(None)])
    res.append({"delay": k, "events": ev, "frameCycles": core.frame_cycles})
    rk = [e[2] for e in ev if e[3] == "ReadKeys"]
    wv = [(e[0], e[2]) for e in ev if e[3] == "WaitForVBlank"]
    print(k, "ReadKeys", rk, "WaitForVBlank", wv, "state", [e[4]["choose"] for e in ev if e[3] == "frame-end"], flush=True)
Path(args[0]).write_text(json.dumps({"state": opt("--state"), "key": key, "variants": res}))
