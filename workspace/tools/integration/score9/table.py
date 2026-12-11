#!/usr/bin/env python3
"""tl1 score9: status grid and totals table. usage: table.py status OUT | table.py final OUT [--base-json FILE]
final writes OUT/totals.json + OUT/totals.md (stdout too) from OUT/<scene>/<corpus>-<scene>-scoreboard.txt; exit 1 if any cell is missing or FAILED.
--base-json: a previous totals.json (or {"mass": {"t2": {"on": N, "off": N}, ...}}); adds base mass and delta columns."""
import json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import corpora as REG  # tools/integration/score9/corpora.tsv: the corpus registry

ROWS = REG.load()
ORDER = [r["key"] for r in ROWS]
HELDX = REG.keys("heldx", ROWS)  # always-held-out corpora (T2H): never in a default list, totals only, in no tuning sum
FRESH = REG.keys("fresh", ROWS)  # fresh tuning corpora in draw order: each adds a cumulative "incl. ..." sum
EXPECT = {r["key"]: {"on": REG.expect(r["key"], "on", rows=ROWS), "off": REG.expect(r["key"], "off", rows=ROWS)} for r in ROWS if r["expect"] != "seeds"}
# held-out mode: t2h (default since the t2g1 swap: T2H held out, T2R and T2Q tuning), t2q (T2Q held out, T2R tuning) or t2r (T2R held out, T2Q reserved: totals only, outside the tuning sums); from SCORE9_HELDOUT or heldout= in OUT/args (an old run dir without the field renders as t2r)
TUNE_ONE = "t2p"  # single-seed tuning corpus (seed 7640, split off T2R on 2026-12-02); kept out of the older-corpora sum
ex = lambda c, sc: EXPECT.get(c, {}).get(sc, 12)


def expected(out, c, sc):
    if c in FRESH or c in HELDX:
        m = re.search(r"aligned=\d+/(\d+)", cell_status(out, c, sc) or "")
        return int(m.group(1)) if m else 28
    return ex(c, sc)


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


def status(out, driver=None):
    cells = cells_present(out)
    if driver is None:
        for c in ORDER:
            row = [f"{sc.upper()}: {cell_status(out, c, sc)[:70]}" if (c, sc) in cells else f"{sc.upper()}: -" for sc in ("on", "off")]
            if any((c, sc) in cells for sc in ("on", "off")):
                print(f"{c:4} " + " | ".join(row))
        return
    # --status NAME: a running cell is "running" while the driver lives, "DEAD" once it is gone; planned cells with no status file are "pending"
    try:
        args = open(f"{out}/args").read()
    except OSError:
        args = ""
    pc = re.search(r"corpora=(\S+)", args)
    ps = re.search(r"scenes=(\S+)", args)
    planned = {(c, sc) for c in (pc.group(1).split(",") if pc else []) for sc in (ps.group(1).split(",") if ps else [])}
    counts = {"done": 0, "running": 0, "FAILED": 0, "DEAD": 0, "pending": 0, "stopped": 0}
    lines = []
    for c in ORDER:
        row = []
        for sc in ("on", "off"):
            if (c, sc) in cells:
                st = cell_status(out, c, sc) or ""
                kind = "done" if st.startswith("done") else "FAILED" if st.startswith("FAILED") else "stopped" if st.startswith("stopped") else ("running" if driver == "alive" else "DEAD")
                label = st[:70] if kind in ("done", "FAILED", "stopped") else (f"{kind} ({st[:50]})" if st else kind)
            elif (c, sc) in planned:
                kind, label = "pending", "pending"
            else:
                continue
            counts[kind] += 1
            row.append(f"{sc.upper()}: {label}")
        if row:
            lines.append(f"{c:4} " + " | ".join(row))
    print("cells: " + ", ".join(f"{n} {k}" for k, n in counts.items() if n or k != "stopped") + f" (of {sum(counts.values())}); driver {driver}")
    print("\n".join(lines))


def progress(out):
    """one line 'cells: N of M done': M = the planned cells (corpora x scenes in OUT/args) plus any cell that has a status file."""
    cells = cells_present(out)
    try:
        args = open(f"{out}/args").read()
    except OSError:
        args = ""
    pc = re.search(r"corpora=(\S+)", args)
    ps = re.search(r"scenes=(\S+)", args)
    planned = {(c, sc) for c in (pc.group(1).split(",") if pc else []) for sc in (ps.group(1).split(",") if ps else [])} | cells
    done = sum(1 for c, sc in cells if (cell_status(out, c, sc) or "").startswith("done"))
    print(f"cells: {done} of {len(planned)} done")


def base_mass(path):
    d = json.load(open(path))
    if "mass" in d:
        return d["mass"]
    return {c: {sc: v["mass"] for sc, v in s.items()} for c, s in d["corpora"].items()}


def heldout_mode(out):
    m = os.environ.get("SCORE9_HELDOUT", "").lower()
    if not m:
        try:
            m = re.search(r"heldout=(\w+)", open(f"{out}/args").read()).group(1)
        except (OSError, AttributeError):
            m = "t2r"
    if m not in ("t2r", "t2q", "t2h"):
        sys.exit(f"SCORE9_HELDOUT must be t2h, t2q or t2r (got {m})")
    return m


MANIFEST = "snapshot.json"


def manifest(out, argv):
    """table.py manifest OUT [--write | --field NAME]: the code-identity manifest score9.sh keeps in OUT/snapshot.json (written from SCORE9_M_* env vars)."""
    path = f"{out}/{MANIFEST}"
    if "--write" in argv:
        e = os.environ.get
        m = {"ref": e("SCORE9_M_REF"), "mode": e("SCORE9_M_MODE"), "commit": e("SCORE9_M_COMMIT"), "id": e("SCORE9_M_ID"), "srcTree": e("SCORE9_M_SRC"), "diffSha256": e("SCORE9_M_DIFF")}
        json.dump(m, open(path, "w"), indent=1)
        return 0
    try:
        m = json.load(open(path))
    except (OSError, ValueError):
        return 1
    if "--field" in argv:
        print(m.get(argv[argv.index("--field") + 1], ""))
    else:
        print("snapshot: " + " ".join(f"{k}={v}" for k, v in m.items()))
    return 0


def final(out, base_path, driver=None):
    held = heldout_mode(out)
    reserved = "t2q" if held == "t2r" else None  # in t2q mode T2R is a tuning corpus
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
        if r["seeds"] != expected(out, c, sc):
            problems.append(f"{c} {sc.upper()}: aligned {r['seeds']}, expected {expected(out, c, sc)}")
        data.setdefault(c, {})[sc] = r
    cols = "| corpus (seeds) | scene | exact | offset | missing | extra | mass |" + (" base mass | d mass |" + (" d exact |" if has_exact else "") if base else "")
    lines = [cols, "|---|---|---:|---:|---:|---:|---:|" + ("---:|---:|" + ("---:|" if has_exact else "") if base else "")]
    tot, tot_p = {}, {}
    tot_f = {k: {} for k in FRESH}  # cumulative sum per fresh corpus: everything up to and including it
    for c, sc in cells:
        r = data.get(c, {}).get(sc)
        if r is None:
            st = cell_status(out, c, sc) or ""
            label = "running" if driver == "alive" and st.startswith("running") else "stopped" if st.startswith("stopped") else "FAILED"
            lines.append(f"| {c.upper()} | {sc.upper()} | {label} | | | | |" + (" | |" + (" |" if has_exact else "") if base else ""))
            continue
        s = f"{c.upper()} ({r['seeds']}{'' if r['seeds'] == expected(out, c, sc) else ' != ' + str(expected(out, c, sc))})" + (" held out" if c == held or c in HELDX else " reserved (totals only)" if c == reserved else " tuning" if c == TUNE_ONE or c in FRESH or (c == "t2r" and held != "t2r") or (c == "t2q" and held == "t2h") else "")
        row = f"| {s} | {sc.upper()} | {r['exact']:,} | {r['offset']:,} | {r['missing']} | {r['extra']} | {r['mass']:,} |"
        if base:
            b = base.get(c, {}).get(sc)
            be = bj.get("corpora", {}).get(c, {}).get(sc, {}).get("exact")
            row += f" {b:,} | {r['mass'] - b:+d} |" if b is not None else " - | - |"
            if has_exact:
                row += f" {r['exact'] - be:+d} |" if be is not None else " - |"
        lines.append(row)
        fresh_from = [tot_f[k] for k in FRESH[FRESH.index(c):]] if c in FRESH else [tot_f[k] for k in FRESH]
        for acc in ([] if c in (held, reserved) or c in HELDX else fresh_from if c in FRESH else [tot_p] + fresh_from if c == TUNE_ONE else [tot, tot_p] + fresh_from):
            for k in ("exact", "offset", "missing", "extra", "mass"):
                acc[(sc, k)] = acc.get((sc, k), 0) + r[k]
            if base and base.get(c, {}).get(sc) is not None:
                acc[(sc, "base")] = acc.get((sc, "base"), 0) + base[c][sc]
            elif any(acc is v for v in tot_f.values()):
                acc[(sc, "nobase")] = True  # a corpus without base mass: the fresh-corpus-inclusive sums have no delta
    nm = held.upper()
    sums = ((f"tuning corpora (no T2P, no {nm})", tot), (f"tuning corpora incl. T2P (no {nm})", tot_p)) if any(c == TUNE_ONE for c, _ in cells) else ((f"tuning corpora (no {nm})", tot),)
    for i, k in enumerate(FRESH):
        if any(c == k for c, _ in cells):
            sums += ((f"tuning corpora incl. T2P + {' + '.join(x.upper() for x in FRESH[:i + 1])} (no {nm})", tot_f[k]),)
    for label, tot in sums:
        for sc in ("on", "off"):
            if (sc, "nobase") in tot:
                tot.pop((sc, "base"), None)
            if (sc, "mass") in tot:
                row = f"| **{label}** | {sc.upper()} | {tot[(sc,'exact')]:,} | {tot[(sc,'offset')]:,} | {tot[(sc,'missing')]} | {tot[(sc,'extra')]} | {tot[(sc,'mass')]:,} |"
                if base:
                    row += f" {tot[(sc,'base')]:,} | {tot[(sc,'mass')] - tot[(sc,'base')]:+d} |" + (" |" if has_exact else "") if (sc, "base") in tot else " - | - |" + (" |" if has_exact else "")
                lines.append(row)
    if problems:
        lines += ["", "PROBLEMS:"] + [f"- {p}" for p in problems]
    md = "\n".join(lines)
    open(f"{out}/totals.md", "w").write(md + "\n")
    try:
        snap = json.load(open(f"{out}/{MANIFEST}"))
    except (OSError, ValueError):
        snap = None
    doc = {"heldout": held, "corpora": data, "mass": {c: {sc: r["mass"] for sc, r in s.items()} for c, s in data.items()}, "problems": problems}
    if snap:
        doc["snapshot"] = snap
    json.dump(doc, open(f"{out}/totals.json", "w"), indent=1)
    print(md)
    return 1 if problems else 0


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[0] == "status":
        status(a[1], a[a.index("--driver") + 1] if "--driver" in a else None)
    elif a[0] == "progress":
        progress(a[1])
    elif a[0] == "manifest":
        sys.exit(manifest(a[1], a[2:]))
    else:
        bp = a[a.index("--base-json") + 1] if "--base-json" in a else None
        sys.exit(final(a[1], bp, a[a.index("--driver") + 1] if "--driver" in a else None))
