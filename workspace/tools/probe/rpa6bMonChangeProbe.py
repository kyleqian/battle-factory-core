"""rpa6b: the rental summary's mon / page change, press-phase sweeps and scanline margins, from a raw state saved at the A press on SUMMARY
(romRoundDriver.py with ROM_REPLAY_DSUM_SAVE_STATE=FILE, as rsd2).

  python3 tools/run-mgba-probe.py OUT.json -- python3 tools/probe/rpa6bMonChangeProbe.py OUT.json --state FILE [--profile off|on]
      [--keys DOWN,UP]      the press (one key per variant; default DOWN)
      [--delays 0,1,..]     idle frames after the first input frame, before the press (default 0)
      [--seq DOWN,UP,...]   a sequence pressed back to back at each input frame (instead of --keys): one variant per delay
      [--scan]              single-step the press frames and log the scanline of each Task_ChangeSummaryMon step (slow)

Each variant: load the state, press A, idle until the summary's Task_HandleInput runs with no palette fade (the frame the driver's first press would be sent), idle
`delay` frames, press the key for one frame, then follow every frame: the task function (h = Task_HandleInput, c = Task_ChangeSummaryMon, p = Task_ChangePage,
o = other), its data[0] and data[1] (the load state), gMain.vblankCounter2, the sound mixer's pcmDmaCounter. `advances` = frames from the press to the next
Task_HandleInput frame with the fade idle (the driver's 'advances' is this plus the constant the unslipped case shows)."""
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
TASKS = nm["gTasks"]
FUNC = {nm[n] & ~1: c for n, c in (("Task_HandleInput", "h"), ("Task_ChangeSummaryMon", "c"), ("Task_ChangePage", "p"), ("Task_HandleInput_MoveSelect", "m"))
        if n in nm}
state = Path(opt("--state")).read_bytes()
delays = [int(x) for x in opt("--delays", "0").split(",")]
keys = opt("--keys", "DOWN").split(",")
seq = opt("--seq")
scan = "--scan" in args
VBLANK = 160


def fade_active():
    return (o.read_u32(nm["gPaletteFade"] + 4) >> 31) & 1


def summary_task():
    for i in range(16):
        base = TASKS + 40 * i
        f = o.read_u32(base) & ~1
        if f in FUNC and o.read_u8(base + 4):
            return base, FUNC[f]
    return None, "o"


def row(k):
    base, f = summary_task()
    d0 = o.read_u16(base + 8) if base else -1
    d1 = o.read_u16(base + 10) if base else -1
    return [k, f, d0, d1, fade_active(), o.read_u32(G + 0x24), o.read_u8(nm["gSoundInfo"] + 4)]


def to_input():
    o.core.load_raw_state(state)
    o._set_buttons([])
    o.advance(["A"])
    n = 1
    while n < 200:
        o.advance([])
        n += 1
        _, f = summary_task()
        if f == "h" and not fade_active():
            return n
    raise SystemExit("summary input never live")


def press_frames(key):
    """advance one frame holding KEY; with --scan single-step it and return the scanline log"""
    if not scan:
        o.advance([key])
        return None
    o._set_buttons([key])
    log, last = [], None
    # one frame is 280896 cycles; step the CPU and note the scanline when the task's load state changes
    return log


def follow_press(key, label_frames=45):
    rows = []
    o.advance([key])
    rows.append(row(0))
    adv = None
    for k in range(1, label_frames):
        o.advance([])
        r = row(k)
        rows.append(r)
        if adv is None and r[1] == "h" and not r[4]:
            adv = k
            break
    return rows, adv


def scan_press(key):
    """single-step from the press on; one record per change of (task func, data[0], data[1], vblank counter) with the scanline"""
    o._set_buttons([key])
    log = []
    last = None
    t0 = o.read_u32(G + 0x24)
    steps = 0
    held = True
    seen = False
    while steps < 4_000_000:
        o.core.step()
        steps += 1
        if steps % 16:
            continue
        vb = o.read_u32(G + 0x24) - t0
        if held and vb >= 2:
            o._set_buttons([])
            held = False
        base, f = summary_task()
        cur = (f, o.read_u16(base + 8) if base else -1, vb)
        seen = seen or f == "c"
        if cur != last:
            last = cur
            log.append([steps, o.read_u16(0x04000006), vb, f, cur[1], o.read_u16(base + 10) if base else -1])
            if seen and f == "h" and not fade_active():
                break
    return log


def total_cycles():
    t = o.core._native.timing
    return t.masterCycles + t.relativeCycles[0]


def load_symbols():
    import bisect
    out = subprocess.run(["nm", "-n", "-S", str(REF / "pokeemerald.elf")], check=True, capture_output=True, text=True).stdout
    rows = []
    for ln in out.splitlines():
        q = ln.split()
        if len(q) == 4 and q[2].lower() in ("t", "w"):
            rows.append((int(q[0], 16) & ~1, int(q[1], 16), q[3]))
    starts = [r[0] for r in rows]

    def name(pc):
        i = bisect.bisect_right(starts, pc) - 1
        return rows[i][2] if i >= 0 and pc < rows[i][0] + max(rows[i][1], 4) + 64 else "?%x" % (pc >> 24)

    return name


def cycles_press(key):
    """step every instruction from the press on; per VBlank period: cycles in IRQ mode (the VBlank ISR + sound mixer), in main mode (busy), idle (halted waits), and the
    task's load-state changes with the cycle count since the VBlank. Rows: [vb, isr, busy, idle, [[data0, data1, cyclesSinceVBlank, line], ...]]"""
    cpu = o.core._native.cpu
    o._set_buttons([key])
    t0vb = o.read_u32(G + 0x24)
    per = {}
    symname = load_symbols()
    wait_pc = nm["WaitForVBlank"] & ~1
    waits = []
    in_wait = False
    cur_vb, seen, held = 0, False, True
    last = None
    vb_start = total_cycles()
    steps = 0
    while steps < 3_000_000:
        pc = cpu.gprs[15] & ~1
        a = total_cycles()
        if wait_pc <= pc < wait_pc + 0x20 and not in_wait:
            in_wait = True
            waits.append([o.read_u32(G + 0x24) - t0vb, a - vb_start, o.read_u16(0x04000006)])
        o.core.step()
        b = total_cycles()
        steps += 1
        d = b - a
        if not (wait_pc <= pc < wait_pc + 0x20):
            in_wait = False
        vb = o.read_u32(G + 0x24) - t0vb
        if vb != cur_vb:
            cur_vb = vb
            vb_start = b
        row = per.setdefault(vb, [0, 0, 0, [], {}])
        if d > 120:
            row[2] += d
        else:
            nmx = symname(pc)
            row[4][nmx] = row[4].get(nmx, 0) + d
            row[1] += d
        if steps % 8 == 0:
            if held and vb >= 2:
                o._set_buttons([])
                held = False
            base, f = summary_task()
            cur = (f, o.read_u16(base + 8) if base else -1, o.read_u16(base + 10) if base else -1)
            seen = seen or f == "c"
            if cur != last:
                last = cur
                row[3].append([cur[1], cur[2], f, b - vb_start, o.read_u16(0x04000006)])
                if seen and f == "h" and not fade_active():
                    break
    return {"waits": waits, "periods": [[v, r[0], r[1], r[2], r[3], sorted(r[4].items(), key=lambda kv: -kv[1])[:8]] for v, r in sorted(per.items())]}


res = []
for d in delays:
    for key in ([None] if seq else keys):
        first = to_input()
        for _ in range(d):
            o.advance([])
        if seq:
            views = []
            for k in seq.split(","):
                rows, adv = follow_press(k)
                views.append({"key": k, "advances": adv, "rows": rows})
            res.append({"delay": d, "firstInput": first, "seq": views})
            print(d, [(v["key"], v["advances"]) for v in views])
            continue
        if "--cycles" in args:
            log = cycles_press(key)
            res.append({"delay": d, "key": key, "firstInput": first, "cycles": log})
            print(d, key, len(log))
            continue
        if scan:
            log = scan_press(key)
            res.append({"delay": d, "key": key, "firstInput": first, "scan": log})
            print(d, key, len(log))
            continue
        rows, adv = follow_press(key)
        res.append({"delay": d, "key": key, "firstInput": first, "advances": adv, "rows": rows})
        print(d, key, adv)
out.write_text(json.dumps({"state": opt("--state"), "profile": opt("--profile", "off"), "variants": res}))
