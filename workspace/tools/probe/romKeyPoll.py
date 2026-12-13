"""ROM first-input key-poll: the first advance after a trigger at which a place takes a key (docs/parity-mac/fade-input-audit.md, "Method").

  python3 tools/run-mgba-probe.py OUT.json -- python3 tools/probe/romKeyPoll.py OUT.json [--profile off|on] \
      (--prefix-trace TRACE.json [--prefix-frames N] | --state FILE) \
      [--chain NAME=BASE:STEPS ...] --place NAME=SNAPSHOT:TRIGGER:PROBE ... [--kmax 260] [--window 5] \
      [--struct SYMBOL[:LO-HI] ...] [--ram textPrinters[:WINDOW,..]|menu[:FIELD,..]|saveDialog ...] [--task-data 1] [--script] [--dump] [--timeline N[:SNAPSHOT] [--timeline-mash BUTTON:PERIOD]] [--prefix-timeline FROM-TO] [--prefix-snap FRAME=NAME ...] [--save-state SNAPSHOT=FILE ...]

Prefix: `--prefix-trace` replays a trace's segments ({"segments":[{"frames":n,"buttons":[..]}]}, e.g. tools/compare/traces-groundtruth/battle1-swapyes-a.json
reaches the post-win screens at 29600 frames) from `new_session`; `--state` loads a raw mGBA state (a round replay's own snapshot, `--save-state`).
Chain: each `--chain NAME=BASE:STEPS` restores snapshot BASE ('start' = the prefix end), plays STEPS (keyPollCore.parse_steps: press:A, hold:DOWN:3, idle:160,
until:cb2=Swap_CB2:600, until:task=Select_Task_HandleMenu, mash:A:16:task=Task_HandleMultichoiceInput:3000) and keeps the result as snapshot NAME.
`--ram NAME[:ARG]` (fla4) adds a named RAM helper to the signature without symbol lookups: `textPrinters` (every window's `active` + `state`, or `textPrinters:0,2` for those windows),
`menu` (src/menu.o's sMenu: the 12 bytes, or `menu:cursorPos,maxCursorPos`) and `saveDialog` (sSaveDialogCallback, src/start_menu.o's pointer; --dump shows its function name). The names and offsets are
keyPollCore.NAMED_RAM; a static symbol is looked up by its object file (readelf FILE scope), so `menu` is not mon_markings.o's or use_pokeblock.o's sMenu.
Place: `NAME=SNAPSHOT:TRIGGER:PROBE`, TRIGGER buttons joined by '+' ('-' = none): from SNAPSHOT press the trigger (advance 0), then find the smallest k >= 1 whose
probe button, pressed alone at advance k, changes the signature against the no-press run. Signature = main callback, task list (function, first --task-data
data words), and every --struct range (a pointer symbol is dereferenced: SYMBOL:LO-HI reads *SYMBOL + LO .. HI; a non-pointer needs `@SYMBOL:LO-HI`).
Prefix: `--prefix-timeline FROM-TO` prints the callback / task-set changes of the prefix's own frames FROM..TO (to find a place inside a long recorded run),
`--prefix-snap FRAME=NAME` keeps the state after FRAME prefix frames as snapshot NAME (FRAME may exceed --prefix-frames up to the trace's end).
Timeline: `--timeline N[:SNAPSHOT]` prints every advance (up to N from SNAPSHOT, default start) where the callback or the task function set changes, to find places.
The key-poll is Battle Scene independent unless the screen has a scene branch; run it with both profiles for those. Run with `nice -n 10`, one ROM job at a time.
Variants: the spread over the dwell before the trigger is the caller's (re-run the chain with another idle), as the audit does."""
import json
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import keyPollCore as core  # noqa: E402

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
rev = {v & ~1: k for k, v in nm.items()}
TASK_DATA = int(opt("--task-data", "1"))
SCRIPT = "--script" in args  # the signature and the timeline also carry the script context's native function, mode and stack depth (field scripts: the Lobby's boxes)
SCTX = nm["sGlobalScriptContext"]
STRUCTS = []  # (address getter, lo, hi)
for spec in opts("--struct"):
    name, _, rng = spec.partition(":")
    raw = name.startswith("@")
    name = name.lstrip("@")
    lo, _, hi = (rng or "0-31").partition("-")
    STRUCTS.append((nm[name], raw, int(lo), int(hi)))


RAMS = []  # (name, base address, reads)
if opts("--ram"):
    _readelf = "arm-none-eabi-readelf" if subprocess.run(["which", "arm-none-eabi-readelf"], capture_output=True).returncode == 0 else "readelf"
    _locals = core.parse_readelf_locals(subprocess.run([_readelf, "-sW", str(REF / "pokeemerald.elf")], check=True, capture_output=True, text=True).stdout)
    for spec in opts("--ram"):
        _name, _sel = core.parse_ram(spec)
        RAMS.append((_name, core.ram_address(_name, _locals), core.ram_reads(_name, _sel)))


class Rom:
    def advance(self, buttons):
        o.advance(list(buttons))

    def snapshot(self):
        return bytes(ffi.buffer(o.core.save_raw_state()))

    def restore(self, st):
        o.core.load_raw_state(st)
        o._set_buttons([])

    def sig(self):
        cb2 = o.read_u32(sym["gMain"] + 4) & ~1
        if SCRIPT:
            cb2 = (cb2, o.read_u32(SCTX + 4) & ~1, o.read_u8(SCTX + 1), o.read_u8(SCTX))
        struct = []
        for addr, raw, lo, hi in STRUCTS:
            base = addr if raw else o.read_u32(addr)
            struct.append(tuple(o.read_u8(base + i) for i in range(lo, hi + 1)) if base else ())
        sig = (cb2, tuple(tasks()), tuple(struct))
        return sig + (tuple(core.read_ram(reads, base, o.read_u8, o.read_u32) for _n, base, reads in RAMS),) if RAMS else sig


def tasks():
    base, r = sym["gTasks"], []
    for i in range(16):
        t = base + i * 40
        if o.read_u8(t + 4):
            r.append((i, o.read_u32(t) & ~1) + tuple(o.read_u16(t + 8 + 2 * j) for j in range(TASK_DATA)))
    return r


def where():
    cb2 = o.read_u32(sym["gMain"] + 4) & ~1
    w = dict(cb2=rev.get(cb2, hex(cb2)), tasks=[(i, rev.get(f, hex(f)), *d) for i, f, *d in tasks()])
    for _n, base, reads in RAMS:
        vals = core.read_ram(reads, base, o.read_u8, o.read_u32)
        w.setdefault("ram", {}).update({label: (rev.get(v & ~1, hex(v)) if width == 4 and v else v) for (label, _off, width), v in zip(reads, vals)})
    if SCRIPT:
        native = o.read_u32(SCTX + 4) & ~1
        w["script"] = (rev.get(native, hex(native)) if native else None, o.read_u8(SCTX + 1), o.read_u8(SCTX), hex(o.read_u32(SCTX + 8)))
    return w


def holds(cond):
    """native=NAME (the script context's native function, e.g. WaitForAorBPress) | script-idle=1 | cb2=NAME | task=NAME | !task=NAME | u8:SYMBOL+OFF=VAL | u8*:SYMBOL+OFF=VAL (through the pointer in SYMBOL)."""
    lhs, _, rhs = cond.partition("=")
    if lhs == "native":
        n = o.read_u32(SCTX + 4) & ~1
        return (rev.get(n) if n else None) == (rhs or None)
    if lhs == "script-idle":
        return (o.read_u8(SCTX) == 0 and o.read_u8(SCTX + 1) == 0) == (rhs != "0")
    if lhs == "cb2":
        return rev.get(o.read_u32(sym["gMain"] + 4) & ~1) == rhs
    if lhs in ("task", "!task"):
        live = any(rev.get(f) == rhs for _, f, *_ in tasks())
        return live == (lhs == "task")
    if lhs.startswith("u8"):
        deref = lhs.startswith("u8*")
        name, _, off = lhs.split(":", 1)[1].partition("+")
        base = o.read_u32(nm[name]) if deref else nm[name]
        return base != 0 and o.read_u8(base + int(off or 0, 0)) == int(rhs, 0)
    raise ValueError(f"unknown condition {cond!r}")


def play(machine, steps):
    for step in steps:
        if step[0] == "press":
            machine.advance([step[1]])
        elif step[0] == "hold":
            for _ in range(step[2]):
                machine.advance([step[1]])
        elif step[0] == "idle":
            for _ in range(step[1]):
                machine.advance([])
        elif step[0] == "mash":
            _, button, period, cond, cap = step
            for n in range(cap):
                if cond is not None and holds(cond):
                    break
                machine.advance([button] if n % period == 0 else [])
            else:
                if cond is not None:
                    raise SystemExit(f"romKeyPoll: `mash:{cond}` not reached in {cap} advances ({where()})")
        else:
            n = 0
            while not holds(step[1]):
                if n >= step[2]:
                    raise SystemExit(f"romKeyPoll: `until:{step[1]}` not reached in {step[2]} advances ({where()})")
                machine.advance([])
                n += 1


def timeline(machine, n, mash=None):
    prev, rows = None, []
    for f in range(n + 1):
        w = where()
        key = (w["cb2"], tuple(t[1] for t in w["tasks"]), tuple(w.get("script", ())[:3]))
        if key != prev:
            rows.append(dict(advance=f, **w))
            print(json.dumps(rows[-1]), file=sys.stderr)
            prev = key
        machine.advance([mash[0]] if mash and f % mash[1] == 0 else [])
    return rows


m = Rom()
PREFIX_SNAPS = {}
if "--state" in args:
    o.new_session()
    m.restore(Path(opt("--state")).read_bytes())
else:
    o.new_session()
    trace = json.loads(Path(opt("--prefix-trace")).read_text())["segments"]
    limit, done = int(opt("--prefix-frames", "1000000000")), 0
    snap_at = {int(a.split("=")[0]): a.split("=")[1] for a in opts("--prefix-snap")}
    lo, _, hi = opt("--prefix-timeline", "0-0").partition("-")
    watch_prev = None
    last_snap = max(snap_at, default=-1)
    for s in trace:
        for _ in range(s["frames"]):
            if done >= limit and done > last_snap:
                break
            if int(lo) <= done < int(hi):
                w = where()
                key = (w["cb2"], tuple(t[1] for t in w["tasks"]), tuple(w.get("script", ())[:3]))
                if key != watch_prev:
                    print(json.dumps(dict(frame=done, **w)), file=sys.stderr)
                    watch_prev = key
            m.advance(s["buttons"])
            done += 1
            if done in snap_at:
                PREFIX_SNAPS[snap_at[done]] = m.snapshot()
            if done == limit:
                PREFIX_SNAPS["start"] = m.snapshot()
snaps = {"start": m.snapshot()}
snaps.update(PREFIX_SNAPS)
print(json.dumps(dict(at="start", **where())), file=sys.stderr)
for spec in opts("--chain"):
    name, _, rest = spec.partition("=")
    base, _, steps = rest.partition(":")
    m.restore(snaps[base])
    play(m, core.parse_steps(steps))
    snaps[name] = m.snapshot()
    if "--dump" in args:
        print(name, json.dumps(where()), file=sys.stderr)
for spec in opts("--save-state"):
    name, _, path = spec.partition("=")
    Path(path).write_bytes(snaps[name])
result = {"timeline": None, "places": []}
if "--timeline" in args:
    n, _, snap = opt("--timeline").partition(":")
    m.restore(snaps[snap or "start"])
    mash = opt("--timeline-mash")  # BUTTON:PERIOD, e.g. A:16
    result["timeline"] = timeline(m, int(n), (mash.split(":")[0], int(mash.split(":")[1])) if mash else None)
for spec in opts("--place"):
    name, snap, trigger, probe = core.parse_place(spec)
    r = dict(place=name, snapshot=snap, trigger=trigger, probe=probe, **core.poll_place(m, snaps[snap], trigger, probe, int(opt("--kmax", "260")), int(opt("--window", "5"))))
    print(json.dumps(r), file=sys.stderr)
    result["places"].append(r)
out.write_text(json.dumps(result))
