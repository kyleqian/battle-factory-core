"""rsd2: the rental screen's summary screen, A on SUMMARY to the summary's first input, replayed from a raw state saved at the A press
(romRoundDriver.py with ROM_REPLAY_DSUM_SAVE_STATE=FILE).

  python3 tools/run-mgba-probe.py OUT.json -- python3 tools/probe/rsd2SummaryOpenProbe.py OUT.json --state FILE [--profile off|on]
      [--delays 0,1,2,...]   idle frames before the A press (default 0: the press the state was saved for)
      [--frames 90]          frames to follow after the press
      [--poke ADDR=VAL:W ...] (hex address, value, width 1|2|4) written right before the press (a sound / VBlank load experiment)

For every variant it presses A (advance 0), follows --frames frames and reports: the frame the summary's init callback was first the main callback, the frame its own
MainCB2 took over, the frame gPaletteFade.active went 1 and back to 0, and the first advance at which pressing A (a probe from the same state) is taken as the summary's input
is left to the driver's input measure; here the fade's end is the proxy (`fadeEnd`). Per-frame rows: [k, fade word@4, fade word@8, vblankCounter2, gMain.state, gSoundInfo.pcmDmaCounter,
sPlttBufferTransferPending, callback letter (i init, m summary, s select, o other)]."""
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path.cwd()
HARNESS = next(p for p in (ROOT, *ROOT.parents) if (p / "oracle/emerald_core.py").is_file())
sys.path.insert(0, str(HARNESS / "oracle"))
from emerald_core import EmeraldOracle  # noqa: E402
from mgba._pylib import ffi  # noqa: E402

REF = (ROOT / "reference/pokeemerald").resolve()
PROFILES = {"on": "factory.json", "off": "factory-battle-scene-off.json"}
args = sys.argv[1:]
out = Path(args[0])


def opt(k, d=None):
    return args[args.index(k) + 1] if k in args else d


def opts(k):
    return [args[i + 1] for i, a in enumerate(args) if a == k]


o = EmeraldOracle(REF / "pokeemerald.gba", REF / "pokeemerald.map", HARNESS / "oracle/bootstrap" / PROFILES[opt("--profile", "off")])
nm = {}
for line in subprocess.run(["nm", str(REF / "pokeemerald.elf")], check=True, capture_output=True, text=True).stdout.splitlines():
    p = line.split()
    if len(p) == 3:
        nm[p[2]] = int(p[0], 16)
sym = o.symbols
INIT, SELECT, SELECT_INIT = nm["CB2_InitSummaryScreen"] & ~1, nm["CB2_SelectScreen"] & ~1, nm["CB2_InitSelectScreen"] & ~1
state = Path(opt("--state")).read_bytes()
frames = int(opt("--frames", "90"))
delays = [int(x) for x in opt("--delays", "0").split(",")]
pokes = []
for spec in opts("--poke"):
    left, _, w = spec.partition(":")
    a, _, v = left.partition("=")
    pokes.append((int(a, 16), int(v, 0), int(w or "1")))
G = nm["gMain"]
cur_snapshot = None


def letter(cb2):
    return "i" if cb2 == INIT else "s" if cb2 == SELECT else "S" if cb2 == SELECT_INIT else "m"


def run(delay):
    o.core.load_raw_state(state)
    o._set_buttons([])
    for _ in range(delay):
        o.advance([])
    for a, v, w in pokes:
        {1: o.write_u8, 2: o.write_u16, 4: o.write_u32}[w](a, v)
    rows = []
    for k in range(frames):
        o.advance(["A"] if k == 0 else [])
        cb2 = o.read_u32(G + 4) & ~1
        rows.append([k, o.read_u32(nm["gPaletteFade"] + 4), o.read_u32(nm["gPaletteFade"] + 8), o.read_u32(G + 0x24), o.read_u8(G + 0x438), o.read_u8(nm["gSoundInfo"] + 4),
                     o.read_u32(nm["sPlttBufferTransferPending"]), letter(cb2)])
    return rows


def summarize(rows):
    fade = [(r[0], (r[1] >> 16 >> 7) & 1 if False else (o_u8(r) >> 7) & 1) for r in rows]
    first_init = next((r[0] for r in rows if r[7] == "i"), None)
    own = next((r[0] for r in rows if r[7] == "m"), None)
    on = next((k for k, f in fade if f), None)
    off = next((k for k, f in fade if not f and on is not None and k > on), None)
    return {"initFrame": first_init, "ownCb2Frame": own, "fadeOn": on, "fadeOff": off, "fadeLen": None if on is None or off is None else off - on}


def o_u8(r):
    # gPaletteFade `active` is bit 15 of the halfword at +6: bit 31 of the word at +4
    return (r[1] >> 24) & 0xFF


result = {"state": opt("--state"), "profile": opt("--profile", "off"), "variants": []}
for d in delays:
    rows = run(d)
    result["variants"].append({"delay": d, "pokes": [list(p) for p in pokes], "summary": summarize(rows), "rows": rows})
out.write_text(json.dumps(result))
for v in result["variants"]:
    print(v["delay"], v["summary"])
