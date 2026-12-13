#!/usr/bin/env python3
"""Press identity around a won battle's last faint, from a finished catcher run (fcs2 / fcs3, docs/fcs1-synthetic-catcher.md).

  winPress.py [--catcher DIR] [--traces DIR] [--kind eot,future-sight,direct] [--detail] NAME [NAME ...]

DIR/NAME/{engine,rom}/timeline.json is a run's output, TRACES/NAME.lines.txt the text makeTrace.mjs wrote. The win kind of each won
battle comes from its last resolution line: `eot` (poison, sandstorm, hail, burn... before the foe's faint), `future-sight` (Future Sight
or Doom Desire hit) or `direct` (anything else). Default --kind: eot,future-sight. Default output: per win, the first three SELECT
sounds after the last faint (frames after the faint, engine and ROM) and whether the ROM took the replay of the engine's same press.
--detail prints every engine and ROM sound and press from the last faint to the battle end instead.
"""
import argparse
import bisect
import json
import os
import re
import sys

EOT_CAUSE = r"poison|sapped|buffeted|pelted|hail|burn"
FS_CAUSE = r"FUTURE SIGHT attack|DOOM DESIRE attack"
WIN_TAIL = r"[^|]*\| Foe [^|]* fainted! \| Player defeated"
KINDS = ("eot", "future-sight", "direct")
NAMES = {5: "SELECT", 16: "FAINT", 33: "EXP", 32: "FAIL", 13: "EFF", 412: "VICTORY", 469: "B_FACTORY", 368: "HEAL"}


def win_kind(line):
    if re.search(f"({FS_CAUSE}){WIN_TAIL}", line):
        return "future-sight"
    if re.search(f"({EOT_CAUSE}){WIN_TAIL}", line):
        return "eot"
    return "direct"


def frame_of(line):
    return int(line.split(" :: ")[0])


def wins(lines):
    """[(battle end frame, resolution frame, kind, text)] for each battle ended (won)."""
    out, prev = [], 0
    for line in lines:
        if "-- battle" in line and "ended (won" in line:
            end = frame_of(line)
            seg = [x for x in lines if " :: " in x and prev < frame_of(x) <= end and "-- " not in x]
            if seg:
                out.append((end, frame_of(seg[-1]), win_kind(seg[-1]), seg[-1].split(" :: ", 1)[1]))
            prev = end
        elif "-- battle" in line and "ended" in line:
            prev = frame_of(line)
    return out


def sound(s):
    d = s[1]
    return NAMES.get(d["id"], f"se{d['id']}" if d["kind"] == "se" else f"{d['kind']}{d['id']}")


def press_identity(e, r, end):
    sel = lambda t: [s[0] for s in t["sounds"] if s[1]["id"] == 5 and s[1]["kind"] == "se"]
    faint = lambda t: [s[0] for s in t["sounds"] if s[1]["id"] == 16 and s[1]["kind"] == "se"]
    bfac = lambda t, after: [s[0] for s in t["sounds"] if s[1]["id"] == 469 and s[0] > after][0]
    eF, rF = faint(e), faint(r)
    rep = sorted((x[0], x[1]) for x in r["pressReplays"] if isinstance(x[1], int))
    rfr = [x[0] for x in rep]
    f = [x for x in eF if x <= end + 5][-1]
    rf = rF[eF.index(f)]
    nb, rb = bfac(e, f), bfac(r, rf)
    es = [x for x in sel(e) if f <= x <= nb][:3]
    rs = [x for x in sel(r) if rf <= x <= rb][:3]
    res = []
    for a, b in zip(es, rs):
        j = bisect.bisect_right(rfr, b + 1) - 1
        ef = rep[j][1] if j >= 0 and b + 1 - rfr[j] <= 6 else None
        res.append((a - f, b - rf, "same" if ef == a else f"other(rom took replay of engine press {ef})"))
    return res


def detail(e, r, res_frame, end, text):
    rep = sorted((x[0], x[1]) for x in r["pressReplays"] if isinstance(x[1], int))
    rom_of = {}
    for rf, ef in rep:
        rom_of.setdefault(ef, []).append(rf)
    print(f"  resolution frame {res_frame} battle end {end}: {text[-150:]}")
    fa = [s[0] for s in e["sounds"] if sound(s) == "FAINT" and res_frame <= s[0] <= end]
    f0 = (fa[-1] if fa else res_frame) - 5
    print("  engine sounds from last faint:", [(s[0], sound(s)) for s in e["sounds"] if f0 <= s[0] <= end + 30 and sound(s) != "EFF"])
    print("  engine presses (frame,key,ROM replay frame):",
          [(fr, k, rom_of.get(fr, "-")) for fr, k in e["buttons"] if k and f0 <= fr <= end + 30])
    rp = [x for x in rep if f0 - 5 <= x[1] <= end + 30]
    if rp:
        lo, hi = rp[0][0] - 5, rp[-1][0] + 40
        print("  ROM sounds:", [(s[0], sound(s)) for s in r["sounds"] if lo <= s[0] <= hi and sound(s) != "EFF"])
        print("  ROM presses (romFrame<-engineFrame):", rp)


def main(argv):
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("names", nargs="+")
    ap.add_argument("--catcher", default=os.environ.get("CAT", "catcher"))
    ap.add_argument("--traces", default="traces")
    ap.add_argument("--kind", default="eot,future-sight")
    ap.add_argument("--detail", action="store_true")
    a = ap.parse_args(argv)
    kinds = a.kind.split(",")
    bad = [k for k in kinds if k not in KINDS]
    if bad:
        ap.error(f"unknown kind {bad}; one of {KINDS}")
    for name in a.names:
        with open(os.path.join(a.traces, name + ".lines.txt")) as fh:
            lines = fh.read().splitlines()
        todo = [w for w in wins(lines) if w[2] in kinds]
        if not todo:
            continue
        base = os.path.join(a.catcher, name)
        with open(f"{base}/engine/timeline.json") as fh:
            e = json.load(fh)
        with open(f"{base}/rom/timeline.json") as fh:
            r = json.load(fh)
        for end, res_frame, kind, text in todo:
            if a.detail:
                print(f"== {name} {kind} win")
                detail(e, r, res_frame, end, text)
            else:
                print(name, kind, "win@", end, press_identity(e, r, end))


if __name__ == "__main__":
    main(sys.argv[1:])
