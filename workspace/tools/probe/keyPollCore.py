"""Pure parts of the ROM first-input key-poll (tools/probe/romKeyPoll.py, docs/parity-mac/fade-input-audit.md "Method").

No emulator import here: `first_taken` and `poll_place` run against any `Machine` (advance / snapshot / restore / sig), so
tests/fla2KeyPollCore.test.ts drives them with a fake. A place is a branch point (a snapshot), a trigger (buttons pressed one frame each, the place's
"advance 0"), and one probe button. `taken k` = the smallest k >= 1 whose probe, pressed alone at advance k, leaves the machine's signature different from
the no-press run's at the same advance (looked at for up to `window` advances after the press: `shownAfter`)."""
from __future__ import annotations

BUTTONS = ("A", "B", "SELECT", "START", "RIGHT", "LEFT", "UP", "DOWN", "R", "L")


def parse_steps(text):
    """'press:A,idle:160,hold:DOWN:3,until:cb2=Swap_CB2:600' -> [('press', 'A'), ('idle', 160), ('hold', 'DOWN', 3), ('until', 'cb2=Swap_CB2', 600)].
    `press` is one advance with the button down, `hold` N of them, `idle` N advances with none, `until` runs idle advances until the predicate text holds
    (evaluated by the caller) for at most MAX advances (default 3000). `mash:A:16:N` presses A on every 16th of N advances; `mash:A:16:COND[:CAP]`
    presses A on every 16th advance until the predicate holds (checked before each advance; the press lands on the first advance of a period)."""
    out = []
    for raw in filter(None, (s.strip() for s in text.split(","))):
        kind, _, rest = raw.partition(":")
        if kind == "press":
            if rest not in BUTTONS:
                raise ValueError(f"unknown button {rest!r}")
            out.append(("press", rest))
        elif kind == "idle":
            out.append(("idle", int(rest)))
        elif kind == "hold":
            button, _, n = rest.partition(":")
            if button not in BUTTONS:
                raise ValueError(f"unknown button {button!r}")
            out.append(("hold", button, int(n)))
        elif kind == "mash":
            button, _, rest2 = rest.partition(":")
            period, _, tail = rest2.partition(":")
            if button not in BUTTONS or not period.isdigit() or not tail:
                raise ValueError(f"mash must be mash:BUTTON:PERIOD:N or mash:BUTTON:PERIOD:COND[:CAP], got {raw!r}")
            if tail.isdigit():
                out.append(("mash", button, int(period), None, int(tail)))
            else:
                cond, _, cap = tail.rpartition(":")
                if not cap.isdigit():
                    cond, cap = tail, "3000"
                out.append(("mash", button, int(period), cond, int(cap)))
        elif kind == "until":
            cond, _, cap = rest.rpartition(":")
            if not cap.isdigit():
                cond, cap = rest, "3000"
            out.append(("until", cond, int(cap)))
        else:
            raise ValueError(f"unknown step {raw!r}")
    return out


def parse_place(text):
    """'NAME=SNAPSHOT:TRIGGER:PROBE' with TRIGGER = buttons joined by '+' or '-' for none -> (name, snapshot, [buttons], probe)."""
    name, _, spec = text.partition("=")
    parts = spec.split(":")
    if not name or len(parts) != 3:
        raise ValueError(f"place must be NAME=SNAPSHOT:TRIGGER:PROBE, got {text!r}")
    snap, trig, probe = parts
    trigger = [] if trig == "-" else trig.split("+")
    for b in trigger + [probe]:
        if b not in BUTTONS:
            raise ValueError(f"unknown button {b!r}")
    return name, snap, trigger, probe


def first_taken(base, machine, snaps, probe, kmax, window=5):
    """base[k] = the no-press signature k advances after the trigger (k = 0 is the trigger's own), snaps[k] = the machine state there.
    Returns {'firstTaken': k, 'shownAfter': d} for the smallest k in 1..kmax whose probe changes the signature within `window` advances, else both None."""
    for k in range(1, kmax + 1):
        machine.restore(snaps[k - 1])
        machine.advance([probe])
        for d in range(window):
            if k + d >= len(base):
                break
            if machine.sig() != base[k + d]:
                return {"firstTaken": k, "shownAfter": d}
            machine.advance([])
    return {"firstTaken": None, "shownAfter": None}


def poll_place(machine, start, trigger, probe, kmax, window=5):
    """Branch at `start`, press the trigger (one frame per button), then run the no-press line for kmax + window advances keeping a snapshot at each,
    and `first_taken` over it. The snapshot at advance k-1 plus the probe's advance replaces fla1's replay of the dwell for every k."""
    machine.restore(start)
    for b in trigger:
        machine.advance([b])
    base, snaps = [machine.sig()], [machine.snapshot()]
    for _ in range(kmax + window):
        machine.advance([])
        base.append(machine.sig())
        snaps.append(machine.snapshot())
    return first_taken(base, machine, snaps, probe, kmax, window)


def sig_diff(cur, base):
    """Which field of a (cb2, tasks, struct) signature differs first, for the report."""
    names = ("cb2", "tasks", "struct", "ram")
    for n, a, b in zip(names, cur, base):
        if a != b:
            return n
    return None


# Named RAM helpers (`romKeyPoll.py --ram NAME[:ARG]`, fla4): the text printers, the menu cursor and the save dialog's callback by name, so a key-poll signature does not need
# raw symbol lookups. Several objects define a static `sMenu` (menu.o's is the generic one; mon_markings.o / use_pokeblock.o have their own), so a helper names the object
# file its symbol lives in, resolved from the ELF's FILE-scoped local symbols (`readelf -sW`), not from `nm`'s flat name -> address map.
# fields: label -> (byte offset, width); the signature reads every selected field.
NAMED_RAM = {
    # src/text.c `struct TextPrinter sTextPrinters[NUM_WINDOWS]` (32 windows x 0x24 bytes): `active` (0x1B) is 1 while the window prints, `state` (0x1C) the printer's phase
    "textPrinters": dict(symbol="sTextPrinters", obj="text", stride=0x24, count=32, fields={"active": (0x1B, 1), "state": (0x1C, 1)}),
    # src/menu.c `static struct Menu sMenu` (12 bytes): left, top, cursorPos, minCursorPos, maxCursorPos, windowId, fontId, optionWidth, optionHeight, columns, rows, APressMuted
    "menu": dict(symbol="sMenu", obj="menu", stride=0, count=1, fields={n: (i, 1) for i, n in enumerate(
        ("left", "top", "cursorPos", "minCursorPos", "maxCursorPos", "windowId", "fontId", "optionWidth", "optionHeight", "columns", "rows", "APressMuted"))}),
    # src/start_menu.c `static u8 (*sSaveDialogCallback)(void)`: the save dialog's current step function (the pointer, thumb bit included)
    "saveDialog": dict(symbol="sSaveDialogCallback", obj="start_menu", stride=0, count=1, fields={"callback": (0, 4)}),
}


def parse_readelf_locals(text):
    """`readelf -sW` output -> {(object stem, symbol): address} for the LOCAL symbols, each attributed to the FILE symbol before it ('menu.o' / 'menu.c' -> 'menu')."""
    out, cur = {}, None
    for line in text.splitlines():
        p = line.split()
        if len(p) < 8 or not p[0].endswith(":"):
            continue
        if p[3] == "FILE":
            cur = p[7].rsplit("/", 1)[-1].rsplit(".", 1)[0]
        elif p[4] == "LOCAL" and cur is not None and p[3] in ("OBJECT", "NOTYPE"):
            out.setdefault((cur, p[7]), int(p[1], 16))
    return out


def parse_ram(text):
    """'textPrinters' | 'textPrinters:3' (one window) | 'menu' | 'menu:cursorPos,maxCursorPos' | 'saveDialog' -> (name, selection), selection = window numbers for textPrinters,
    field names otherwise (None = all)."""
    name, _, arg = text.partition(":")
    if name not in NAMED_RAM:
        raise ValueError(f"unknown --ram helper {name!r} (one of {', '.join(sorted(NAMED_RAM))})")
    spec = NAMED_RAM[name]
    if not arg:
        return name, None
    if spec["count"] > 1:
        picked = [int(x) for x in arg.split(",")]
        bad = [w for w in picked if not 0 <= w < spec["count"]]
        if bad:
            raise ValueError(f"--ram {name}: window {bad[0]} outside 0..{spec['count'] - 1}")
        return name, picked
    picked = arg.split(",")
    bad = [f for f in picked if f not in spec["fields"]]
    if bad:
        raise ValueError(f"--ram {name}: unknown field {bad[0]!r} (one of {', '.join(spec['fields'])})")
    return name, picked


def ram_reads(name, selection=None):
    """The (label, byte offset from the symbol, width) reads one parsed --ram helper takes, in a stable order."""
    spec = NAMED_RAM[name]
    if spec["count"] > 1:
        return [(f"{name}[{w}].{f}", w * spec["stride"] + off, width)
                for w in (range(spec["count"]) if selection is None else selection) for f, (off, width) in spec["fields"].items()]
    return [(f"{name}.{f}", off, width) for f, (off, width) in spec["fields"].items() if selection is None or f in selection]


def ram_address(name, locals_):
    spec = NAMED_RAM[name]
    key = (spec["obj"], spec["symbol"])
    if key not in locals_:
        have = sorted(o for o, sy in locals_ if sy == spec["symbol"])
        raise KeyError(f"--ram {name}: no local symbol {spec['symbol']} in {spec['obj']}.o (defined in: {', '.join(have) or 'nowhere'})")
    return locals_[key]


def read_ram(reads, base, read_u8, read_u32):
    """The signature part of one helper: a tuple of the raw values at `base` + each read's offset."""
    return tuple(read_u32(base + off) if width == 4 else read_u8(base + off) for _label, off, width in reads)
