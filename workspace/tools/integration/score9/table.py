#!/usr/bin/env python3
"""tl1 score9: status grid and totals table. usage: table.py status OUT | table.py final OUT [--base-json FILE]
final writes OUT/totals.json + OUT/totals.md (stdout too) from OUT/<scene>/<corpus>-<scene>-scoreboard.txt; exit 1 if any cell is missing or FAILED.
--base-json: a previous totals.json (or {"mass": {"t2": {"on": N, "off": N}, ...}}); adds base mass and delta columns."""
import json, os, re, sys

ORDER = ["t2", "t2x", "t2y", "t2z", "t2w", "t2v", "t2u", "t2t", "t2s", "t2p", "t2r"]
EXPECT = {"t2": {"on": 25, "off": 24}, "t2p": {"on": 1, "off": 1}, "t2r": {"on": 23, "off": 23}}
HELD_OUT = "t2r"
TUNE_ONE = "t2p"  # single-seed tuning corpus (seed 7640, split off T2R on 2026-12-02); kept out of the older-corpora sum
ex = lambda c, sc: EXPECT.get(c, {}).get(sc, 12)


def cell_status(out, c, sc):
    try:
        return open(f"{out}/cells/{c}-{sc}.status").read().strip()
    except OSError:
        return None


def read_cell(out, c, sc):
    p = f"{out}/{sc}/{c}-{sc}-scoreboard.txt"
    if not os.path.exists(p):
        return None
    txt = open(p).read()
    t = next((l for l in txt.splitlines() if l.startswith("TOTAL")), None)
    m = re.search(r"Scene (ON|OFF): (\d+) aligned seeds", txt)
    if t is None:
        return None
    e, o, mi, x, mass = map(int, t.split()[1:6])
    return {"exact": e, "offset": o, "missing": mi, "extra": x, "mass": mass, "seeds": int(m.group(2)) if m else 0}


def cells_present(out):
    seen = set()
    for f in os.listdir(f"{out}/cells") if os.path.isdir(f"{out}/cells") else []:
        m = re.match(r"(t2[a-z]*)-(on|off)\.status$", f)
        if m:
            seen.add((m.group(1), m.group(2)))
    return seen


def status(out):
    cells = cells_present(out)
    for c in ORDER:
        row = [f"{sc.upper()}: {cell_status(out, c, sc)[:70]}" if (c, sc) in cells else f"{sc.upper()}: -" for sc in ("on", "off")]
        if any((c, sc) in cells for sc in ("on", "off")):
            print(f"{c:4} " + " | ".join(row))


def base_mass(path):
    d = json.load(open(path))
    if "mass" in d:
        return d["mass"]
    return {c: {sc: v["mass"] for sc, v in s.items()} for c, s in d["corpora"].items()}


def final(out, base_path):
    cells = sorted(cells_present(out), key=lambda k: (ORDER.index(k[0]), k[1] != "on"))
    base = base_mass(base_path) if base_path else None
    bj = json.load(open(base_path)) if base_path else {}
    has_exact = "corpora" in bj
    problems, data = [], {}
    for c, sc in cells:
        st = cell_status(out, c, sc) or ""
        r = read_cell(out, c, sc)
        if not st.startswith("done") or r is None:
            problems.append(f"{c} {sc.upper()}: {st or 'no status'}")
            continue
        if r["seeds"] != ex(c, sc):
            problems.append(f"{c} {sc.upper()}: aligned {r['seeds']}, expected {ex(c, sc)}")
        data.setdefault(c, {})[sc] = r
    cols = "| corpus (seeds) | scene | exact | offset | missing | extra | mass |" + (" base mass | d mass |" + (" d exact |" if has_exact else "") if base else "")
    lines = [cols, "|---|---|---:|---:|---:|---:|---:|" + ("---:|---:|" + ("---:|" if has_exact else "") if base else "")]
    tot, tot_p = {}, {}
    for c, sc in cells:
        r = data.get(c, {}).get(sc)
        if r is None:
            lines.append(f"| {c.upper()} | {sc.upper()} | FAILED | | | | |" + (" | |" + (" |" if has_exact else "") if base else ""))
            continue
        s = f"{c.upper()} ({r['seeds']}{'' if r['seeds'] == ex(c, sc) else ' != ' + str(ex(c, sc))})" + (" held out" if c == HELD_OUT else " tuning" if c == TUNE_ONE else "")
        row = f"| {s} | {sc.upper()} | {r['exact']:,} | {r['offset']:,} | {r['missing']} | {r['extra']} | {r['mass']:,} |"
        if base:
            b = base.get(c, {}).get(sc)
            be = bj.get("corpora", {}).get(c, {}).get(sc, {}).get("exact")
            row += f" {b:,} | {r['mass'] - b:+d} |" if b is not None else " - | - |"
            if has_exact:
                row += f" {r['exact'] - be:+d} |" if be is not None else " - |"
        lines.append(row)
        for acc in ([] if c == HELD_OUT else [tot_p] if c == TUNE_ONE else [tot, tot_p]):
            for k in ("exact", "offset", "missing", "extra", "mass"):
                acc[(sc, k)] = acc.get((sc, k), 0) + r[k]
            if base and base.get(c, {}).get(sc) is not None:
                acc[(sc, "base")] = acc.get((sc, "base"), 0) + base[c][sc]
    for label, tot in (("tuning corpora (no T2P, no T2R)", tot), ("tuning corpora incl. T2P (no T2R)", tot_p)) if any(c == TUNE_ONE for c, _ in cells) else (("tuning corpora (no T2R)", tot),):
        for sc in ("on", "off"):
            if (sc, "mass") in tot:
                row = f"| **{label}** | {sc.upper()} | {tot[(sc,'exact')]:,} | {tot[(sc,'offset')]:,} | {tot[(sc,'missing')]} | {tot[(sc,'extra')]} | {tot[(sc,'mass')]:,} |"
                if base:
                    row += f" {tot[(sc,'base')]:,} | {tot[(sc,'mass')] - tot[(sc,'base')]:+d} |" + (" |" if has_exact else "") if (sc, "base") in tot else " - | - |" + (" |" if has_exact else "")
                lines.append(row)
    if problems:
        lines += ["", "PROBLEMS:"] + [f"- {p}" for p in problems]
    md = "\n".join(lines)
    open(f"{out}/totals.md", "w").write(md + "\n")
    json.dump({"corpora": data, "mass": {c: {sc: r["mass"] for sc, r in s.items()} for c, s in data.items()}, "problems": problems}, open(f"{out}/totals.json", "w"), indent=1)
    print(md)
    return 1 if problems else 0


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[0] == "status":
        status(a[1])
    else:
        bp = a[a.index("--base-json") + 1] if "--base-json" in a else None
        sys.exit(final(a[1], bp))
