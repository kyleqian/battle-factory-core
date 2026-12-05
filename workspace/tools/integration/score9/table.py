#!/usr/bin/env python3
"""tl1 score9: status grid and totals table. usage: table.py status OUT | table.py final OUT [--base-json FILE]
final writes OUT/totals.json + OUT/totals.md (stdout too) from OUT/<scene>/<corpus>-<scene>-scoreboard.txt; exit 1 if any cell is missing or FAILED.
--base-json: a previous totals.json (or {"mass": {"t2": {"on": N, "off": N}, ...}}); adds base mass and delta columns."""
import json, os, re, sys

ORDER = ["t2", "t2x", "t2y", "t2z", "t2w", "t2v", "t2u", "t2t", "t2s", "t2p", "t2r", "t2q", "t2n", "t2o", "t2m", "t2l", "t2j"]
EXPECT = {"t2": {"on": 25, "off": 24}, "t2p": {"on": 1, "off": 1}, "t2r": {"on": 23, "off": 23}, "t2q": {"on": 16, "off": 16}}
# held-out corpus: t2r (default, this run) or t2q (SCORE9_HELDOUT=t2q, or heldout=t2q in OUT/args: then T2R is a tuning corpus); in t2r mode T2Q is reserved: totals only, outside the tuning sums
TUNE_ONE = "t2p"  # single-seed tuning corpus (seed 7640, split off T2R on 2026-12-02); kept out of the older-corpora sum
TUNE_N = "t2n"  # T2N (t2n1, drawn 2026-12-04): tuning corpus, size set by its seed lists (the cell status "aligned=A/E" carries E); kept out of the older sums, reported in a third one
TUNE_O = "t2o"  # T2O (t2o1, drawn 2026-12-04, seed 20261210): fresh tuning corpus like T2N, size from its seed lists; adds a fourth sum "incl. T2P + T2N + T2O"
TUNE_J = "t2j"  # T2J (t2j1, drawn 2026-12-05, seed 20261213): fifth fresh tuning corpus like T2N / T2O / T2M / T2L; adds a seventh sum "incl. T2P + T2N + T2O + T2M + T2L + T2J"
TUNE_L = "t2l"  # T2L (t2l1, drawn 2026-12-05, seed 20261212): fourth fresh tuning corpus like T2N / T2O / T2M; adds a sixth sum "incl. T2P + T2N + T2O + T2M + T2L"
TUNE_M = "t2m"  # T2M (t2m1, drawn 2026-12-05, seed 20261211): third fresh tuning corpus like T2N / T2O; adds a fifth sum "incl. T2P + T2N + T2O + T2M"
ex = lambda c, sc: EXPECT.get(c, {}).get(sc, 12)


def expected(out, c, sc):
    if c in (TUNE_N, TUNE_O, TUNE_M, TUNE_L, TUNE_J):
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
    counts = {"done": 0, "running": 0, "FAILED": 0, "DEAD": 0, "pending": 0}
    lines = []
    for c in ORDER:
        row = []
        for sc in ("on", "off"):
            if (c, sc) in cells:
                st = cell_status(out, c, sc) or ""
                kind = "done" if st.startswith("done") else "FAILED" if st.startswith("FAILED") else ("running" if driver == "alive" else "DEAD")
                label = st[:70] if kind in ("done", "FAILED") else (f"{kind} ({st[:50]})" if st else kind)
            elif (c, sc) in planned:
                kind, label = "pending", "pending"
            else:
                continue
            counts[kind] += 1
            row.append(f"{sc.upper()}: {label}")
        if row:
            lines.append(f"{c:4} " + " | ".join(row))
    print("cells: " + ", ".join(f"{n} {k}" for k, n in counts.items()) + f" (of {sum(counts.values())}); driver {driver}")
    print("\n".join(lines))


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
    if m not in ("t2r", "t2q"):
        sys.exit(f"SCORE9_HELDOUT must be t2r or t2q (got {m})")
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


def final(out, base_path):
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
    tot, tot_p, tot_n, tot_o, tot_m, tot_l, tot_j = {}, {}, {}, {}, {}, {}, {}
    for c, sc in cells:
        r = data.get(c, {}).get(sc)
        if r is None:
            lines.append(f"| {c.upper()} | {sc.upper()} | FAILED | | | | |" + (" | |" + (" |" if has_exact else "") if base else ""))
            continue
        s = f"{c.upper()} ({r['seeds']}{'' if r['seeds'] == expected(out, c, sc) else ' != ' + str(expected(out, c, sc))})" + (" held out" if c == held else " reserved (totals only)" if c == reserved else " tuning" if c in (TUNE_ONE, TUNE_N, TUNE_O, TUNE_M, TUNE_L, TUNE_J) or (c == "t2r" and held == "t2q") else "")
        row = f"| {s} | {sc.upper()} | {r['exact']:,} | {r['offset']:,} | {r['missing']} | {r['extra']} | {r['mass']:,} |"
        if base:
            b = base.get(c, {}).get(sc)
            be = bj.get("corpora", {}).get(c, {}).get(sc, {}).get("exact")
            row += f" {b:,} | {r['mass'] - b:+d} |" if b is not None else " - | - |"
            if has_exact:
                row += f" {r['exact'] - be:+d} |" if be is not None else " - |"
        lines.append(row)
        for acc in ([] if c in (held, reserved) else [tot_j] if c == TUNE_J else [tot_l, tot_j] if c == TUNE_L else [tot_m, tot_l, tot_j] if c == TUNE_M else [tot_o, tot_m, tot_l, tot_j] if c == TUNE_O else [tot_n, tot_o, tot_m, tot_l, tot_j] if c == TUNE_N else [tot_p, tot_n, tot_o, tot_m, tot_l, tot_j] if c == TUNE_ONE else [tot, tot_p, tot_n, tot_o, tot_m, tot_l, tot_j]):
            for k in ("exact", "offset", "missing", "extra", "mass"):
                acc[(sc, k)] = acc.get((sc, k), 0) + r[k]
            if base and base.get(c, {}).get(sc) is not None:
                acc[(sc, "base")] = acc.get((sc, "base"), 0) + base[c][sc]
            elif acc is tot_n or acc is tot_o or acc is tot_m or acc is tot_l or acc is tot_j:
                acc[(sc, "nobase")] = True  # a corpus without base mass: the T2N / T2O / T2M / T2L / T2J-inclusive sums have no delta
    nm = "T2Q" if held == "t2q" else "T2R"
    sums = ((f"tuning corpora (no T2P, no {nm})", tot), (f"tuning corpora incl. T2P (no {nm})", tot_p)) if any(c == TUNE_ONE for c, _ in cells) else ((f"tuning corpora (no {nm})", tot),)
    if any(c == TUNE_N for c, _ in cells):
        sums += ((f"tuning corpora incl. T2P + T2N (no {nm})", tot_n),)
    if any(c == TUNE_O for c, _ in cells):
        sums += ((f"tuning corpora incl. T2P + T2N + T2O (no {nm})", tot_o),)
    if any(c == TUNE_M for c, _ in cells):
        sums += ((f"tuning corpora incl. T2P + T2N + T2O + T2M (no {nm})", tot_m),)
    if any(c == TUNE_L for c, _ in cells):
        sums += ((f"tuning corpora incl. T2P + T2N + T2O + T2M + T2L (no {nm})", tot_l),)
    if any(c == TUNE_J for c, _ in cells):
        sums += ((f"tuning corpora incl. T2P + T2N + T2O + T2M + T2L + T2J (no {nm})", tot_j),)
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
    elif a[0] == "manifest":
        sys.exit(manifest(a[1], a[2:]))
    else:
        bp = a[a.index("--base-json") + 1] if "--base-json" in a else None
        sys.exit(final(a[1], bp))
