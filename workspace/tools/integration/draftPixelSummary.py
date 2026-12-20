#!/usr/bin/env python3
"""rpa8b: summary table over draftPixelCompare.py --json outputs: per view the rented-ball (advance, slot) pairs, how many differ in pixels, and the pairs split by how the engine's tile
relates to the ROM sprite struct's tile (equal, trails by 1/2/3 advances, leads by 1; smallest |k| with engine tile(t) == struct tile(t - k)).
Usage: draftPixelSummary.py EVIDENCE_DIR SEED:DRIVE.json ..."""
import json, sys
from pathlib import Path

def relation(et, rt, t, slot):
    e = et.get(t, {}).get(slot)
    cands = [k for k in (0, 1, -1, 2, 3, 4, -2) if rt.get(t - k, {}).get(slot) == e and e is not None]
    return cands[0] if cands else "other"

def main():
    d = Path(sys.argv[1])
    tot = {}
    for spec in sys.argv[2:]:
        seed, drive = spec.split(":")
        pix = json.load(open(d / f"{seed}.pix.json"))
        dr = json.load(open(drive))
        rec = next(b["between"]["draftMenu"] for b in dr["battles"] if b.get("between", {}).get("draftMenu", {}).get("presses") is not None)
        rt = {i: {s: t for s, t, *_ in b} for i, b in rec["ballTrace"]}
        ej = json.load(open(d / "eng" / seed / "engine.json"))
        et = {t: {s: ti for s, ti in b} for t, b in ej["ballTrace"]}
        by = {}
        pairs = 0
        for row in pix["rows"]:
            t = row["t"]
            for slot in sorted(set(et.get(t, {})) | set(rt.get(t, {}))):
                if row["picDiffers"] and slot in (2, 3):
                    continue
                pairs += 1
                k = relation(et, rt, t, slot)
                diff = row["slotDiff"][slot] > 0
                c = by.setdefault(k, [0, 0]); c[diff] += 1
        first = next((r["t"] for r in pix["rows"] if any(v != "pic" for v in r["slotShift"].values())), None)
        print(f"{seed}: {pairs} rented-ball (advance, slot) pairs, {sum(c[1] for c in by.values())} differ in pixels, first {first}; by tile relation (k: engine tile == struct tile k advances ago) [same px, diff px]: " + json.dumps({str(k): v for k, v in sorted(by.items(), key=lambda kv: str(kv[0]))}))
        for k, v in by.items():
            a = tot.setdefault(seed[:4] + ("rpa8" if seed.startswith("2999") else "rpa10b"), {}).setdefault(k, [0, 0]); a[0] += v[0]; a[1] += v[1]
    for g, by in tot.items():
        print(g, json.dumps({str(k): v for k, v in sorted(by.items(), key=lambda kv: str(kv[0]))}))

main()
