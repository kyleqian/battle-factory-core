#!/usr/bin/env python3
"""sdf1 score9 run diff: per (corpus, scene), where did the mass move between two finished score9 runs.
usage: segdiff.py RUN_A RUN_B [--corpora t2,t2d,...] [--scene on|off|both] [--top N] [--min-delta K] [--json]
RUN = a score9 run dir (absolute / relative path) or a run NAME (.integration/evidence/score9/NAME of this tree, then of the main checkout's, as `score9.sh --base`).
delta = B - A (mass of the sound-row offsets of the ROM-aligned decision segments, soundScoreboard's pick / segments): positive = B is WORSE. Windows (seed, segment menuK / resK, K = decision index)
are ranked by |delta| (a worse one first on a tie), at most N (default 10) per cell, only those with |delta| >= K (default 1). Per window: mass A -> B and the first differing ROM row (ROM frame, kind, id; engine offset
in A / in B; `miss` = no engine row matched it, `-` = no row). A cell in only one run, not `done` in either, or with no per-seed files is a message, not a failure. Seeds present in only one run are listed in the cell line and left out of its totals.
Exit 0 always for a readable diff (also an empty one); 2 for a bad argument / an unreadable run."""
import difflib, json, os, re, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
sys.path.insert(0, str(HERE.parent.parent / "audio"))
import corpora as REG  # noqa: E402
import soundScoreboard as SB  # noqa: E402
from soundSegmentDiff import segments  # noqa: E402


def evidence_roots():
    roots = []
    if os.environ.get("SCORE9_EVIDENCE"):
        roots.append(Path(os.environ["SCORE9_EVIDENCE"]))
    roots.append(Path.cwd() / ".integration/evidence")
    try:
        g = subprocess.run(["git", "rev-parse", "--path-format=absolute", "--git-common-dir"], capture_output=True, text=True, cwd=Path.cwd()).stdout.strip()
        if g:
            roots.append(Path(g[:-4] if g.endswith("/.git") else g) / "workspace/.integration/evidence")
    except OSError:
        pass
    roots.append(Path("/srv/pokebench/pokeemerald-factory-core/workspace/.integration/evidence"))
    return roots


def resolve_run(arg):
    if "/" in arg or os.sep in arg:
        p = Path(arg)
        if (p / "cells").is_dir():
            return p
        sys.exit(f"segdiff: {arg}: not a score9 run dir (no cells/)")
    for r in evidence_roots():
        p = r / "score9" / arg
        if (p / "cells").is_dir():
            return p
    sys.exit(f"segdiff: no score9 run named {arg} (looked under {', '.join(str(r / 'score9') for r in evidence_roots())})")


def run_cells(run):
    out = {}
    for f in sorted((run / "cells").glob("*.status")):
        m = re.match(r"(.+)-(on|off)\.status$", f.name)
        if m:
            out[(m.group(1), m.group(2))] = f.read_text().strip()
    return out


def seed_files(run, corpus, scene):
    for d in (run / scene / f"{corpus}-{scene}", run / scene / corpus):
        if d.is_dir():
            seeds = sorted({int(m.group(1)) for p in d.glob(f"*-{scene}.engine.json") if (m := re.match(r"(\d+)-", p.name))})
            if seeds:
                return d, seeds
    return None, []


def load_seed(d, seed, scene):
    stem = f"{seed}-{scene}"
    return tuple(json.load(open(d / f"{stem}.{k}.json")) for k in ("engine", "drive", "snd"))


def windows(engine, drive, rom):
    """{segment name: (mass, {rom-row key: state}, {extra key: state})} for one seed; the states are engine-minus-ROM offsets, or 'miss' / 'extra'."""
    eng_a = [{"menuOpenFrame": x["menuOpenFrame"], "commitFrame": x["commitFrame"]} for x in engine["decisions"] if x["commitFrame"] is not None]
    rom_a = drive["drive"]["anchors"]
    n = min(len(eng_a), len(rom_a))
    e_rows = [(r[0], r[1], r[2], r[3]) for r in engine["sound"]]
    r_rows = [(e["frame"], e["kind"], e["id"], e["pan"]) for e in rom["events"]]
    e_end = max([r[0] for r in e_rows] + [a["commitFrame"] for a in eng_a]) + 1
    r_end = max([r[0] for r in r_rows] + [a["commitFrame"] for a in rom_a]) + 1
    out = {}
    for (name, elo, ehi), (_, rlo, rhi) in zip(segments(eng_a[:n], e_end), segments(rom_a[:n], r_end)):
        e, r = SB.pick(e_rows, elo, ehi), SB.pick(r_rows, rlo, rhi)
        sm = difflib.SequenceMatcher(None, [x[1:] for x in e], [x[1:] for x in r], autojunk=False)
        mass, rr, ex, seen = 0, {}, {}, {}
        for tag, i1, i2, j1, j2 in sm.get_opcodes():
            if tag == "equal":
                for i, j in zip(range(i1, i2), range(j1, j2)):
                    mass += abs(e[i][0] - r[j][0])
                    rr[(rlo + r[j][0], r[j][1], r[j][2], r[j][3])] = e[i][0] - r[j][0]
            else:
                for j in range(j1, j2):
                    rr[(rlo + r[j][0], r[j][1], r[j][2], r[j][3])] = "miss"
                for i in range(i1, i2):
                    ex[(elo + e[i][0], e[i][1], e[i][2], e[i][3])] = "extra"
        out[name] = (mass, rr, ex)
    return out


def first_diff(a, b):
    """First ROM row (in ROM frame order) whose state differs between the two windows, else the first differing engine-extra row."""
    for k in sorted(set(a[1]) | set(b[1])):
        if a[1].get(k) != b[1].get(k):
            return {"romFrame": k[0], "kind": k[1], "id": k[2], "a": a[1].get(k, "-"), "b": b[1].get(k, "-")}
    for k in sorted(set(a[2]) | set(b[2])):
        if a[2].get(k) != b[2].get(k):
            return {"engineFrame": k[0], "kind": k[1], "id": k[2], "a": a[2].get(k, "-"), "b": b[2].get(k, "-")}
    return None


def diff_cell(ra, rb, corpus, scene, top, min_delta):
    da, sa = seed_files(ra, corpus, scene)
    db, sb = seed_files(rb, corpus, scene)
    if not sa or not sb:
        return {"corpus": corpus, "scene": scene, "message": f"no per-seed files in {'A' if not sa else ''}{' and ' if not sa and not sb else ''}{'B' if not sb else ''}"}
    both = sorted(set(sa) & set(sb))
    cell = {"corpus": corpus, "scene": scene, "seeds": len(both), "onlyA": sorted(set(sa) - set(sb)), "onlyB": sorted(set(sb) - set(sa)), "a": 0, "b": 0, "delta": 0, "windows": [], "changed": 0, "message": None}
    allw = []
    for seed in both:
        try:
            wa, wb = windows(*load_seed(da, seed, scene)), windows(*load_seed(db, seed, scene))
        except (OSError, ValueError, KeyError) as ex:
            cell["message"] = f"seed {seed}: unreadable ({type(ex).__name__}: {ex})"
            continue
        for name in sorted(set(wa) | set(wb), key=lambda s: (int(re.sub(r"\D", "", s)), s)):
            a = wa.get(name, (0, {}, {}))
            b = wb.get(name, (0, {}, {}))
            cell["a"] += a[0]
            cell["b"] += b[0]
            fd = first_diff(a, b)
            if a[0] != b[0] or fd:
                m = re.match(r"(menu|res)(\d+)$", name)
                allw.append({"seed": seed, "segment": name, "decision": int(m.group(2)) if m else None, "a": a[0], "b": b[0], "delta": b[0] - a[0], "firstDiff": fd})
    cell["delta"] = cell["b"] - cell["a"]
    cell["changed"] = sum(1 for w in allw if w["delta"])
    allw = [w for w in allw if abs(w["delta"]) >= min_delta]
    allw.sort(key=lambda w: (-abs(w["delta"]), -w["delta"], w["seed"], w["segment"]))
    cell["windows"] = allw[:top]
    cell["windowsShown"] = len(cell["windows"])
    cell["windowsMatching"] = len(allw)
    return cell


def fmt_state(s):
    return f"{s:+d}" if isinstance(s, int) else str(s)


def fmt_fd(fd):
    if not fd:
        return "-"
    if "romFrame" in fd:
        return f"ROM f{fd['romFrame']} {fd['kind']}#{fd['id']}: A {fmt_state(fd['a'])} B {fmt_state(fd['b'])}"
    return f"engine-only f{fd['engineFrame']} {fd['kind']}#{fd['id']}: A {fmt_state(fd['a'])} B {fmt_state(fd['b'])}"


def render(res):
    L = [f"segdiff A={res['a']} B={res['b']}  (delta = B - A mass; + = B worse)"]
    for m in res["messages"]:
        L.append(f"note: {m}")
    for c in res["cells"]:
        head = f"== {c['corpus'].upper()} {c['scene'].upper()}"
        if c.get("message") and "a" not in c:
            L.append(f"{head}: {c['message']}")
            continue
        verdict = "same" if c["delta"] == 0 else ("WORSE" if c["delta"] > 0 else "better")
        L.append(f"{head}: A {c['a']} -> B {c['b']}  delta {c['delta']:+d} {verdict}  ({c['seeds']} seeds, {c['changed']} windows moved)")
        if c.get("message"):
            L.append(f"   note: {c['message']}")
        if c["onlyA"] or c["onlyB"]:
            L.append(f"   seeds only in A: {c['onlyA'] or '-'}; only in B: {c['onlyB'] or '-'} (left out)")
        for w in c["windows"]:
            L.append(f"   {w['delta']:+5d} seed {w['seed']} {w['segment']} (d{w['decision']})  {w['a']} -> {w['b']}   first diff: {fmt_fd(w['firstDiff'])}")
        if c["windowsMatching"] > c["windowsShown"]:
            L.append(f"   ... {c['windowsMatching'] - c['windowsShown']} more windows (--top)")
    t = res["totals"]
    L.append(f"TOTAL over {t['cells']} cells: A {t['a']} -> B {t['b']}  delta {t['delta']:+d}")
    return "\n".join(L)


def main(argv):
    if len(argv) < 2 or argv[0] in ("-h", "--help"):
        print(__doc__)
        return 0 if argv[:1] in (["-h"], ["--help"]) else 2
    names, opts, i = [], {"scene": "both", "top": 10, "min_delta": 1, "json": False, "corpora": None}, 0
    while i < len(argv):
        a = argv[i]
        try:
            if a == "--json":
                opts["json"] = True
            elif a in ("--corpora", "--scene", "--top", "--min-delta"):
                v = argv[i + 1]
                i += 1
                opts[a[2:].replace("-", "_")] = int(v) if a in ("--top", "--min-delta") else v
            elif a.startswith("-"):
                sys.exit(f"segdiff: unknown option {a}")
            else:
                names.append(a)
        except (IndexError, ValueError):
            sys.exit(f"segdiff: bad value for {a}")
        i += 1
    if len(names) != 2 or opts["scene"] not in ("on", "off", "both"):
        sys.exit("segdiff: usage: segdiff.py RUN_A RUN_B [--corpora ...] [--scene on|off|both] [--top N] [--min-delta K] [--json]")
    ra, rb = resolve_run(names[0]), resolve_run(names[1])
    ca, cb = run_cells(ra), run_cells(rb)
    order = [r["key"] for r in REG.load()]
    keys = set(ca) | set(cb)
    if opts["corpora"]:
        want = [c for c in opts["corpora"].lower().split(",") if c]
        keys = {(c, sc) for c in want for sc in ("on", "off")}
    scenes = ("on", "off") if opts["scene"] == "both" else (opts["scene"],)
    cells = sorted((k for k in keys if k[1] in scenes), key=lambda k: (order.index(k[0]) if k[0] in order else len(order), k[0], k[1] != "on"))
    res = {"a": str(ra), "b": str(rb), "cells": [], "messages": [], "totals": {"cells": 0, "a": 0, "b": 0, "delta": 0}}
    for c, sc in cells:
        sta, stb = ca.get((c, sc)), cb.get((c, sc))
        if sta is None or stb is None:
            if opts["corpora"] and sta is None and stb is None and not (seed_files(ra, c, sc)[1] or seed_files(rb, c, sc)[1]):
                res["cells"].append({"corpus": c, "scene": sc, "message": "missing in both runs"})
            elif sta is None or stb is None:
                res["cells"].append({"corpus": c, "scene": sc, "message": f"cell missing in run {'A' if sta is None else 'B'} (only in {'B' if sta is None else 'A'})"})
            continue
        bad = [f"{n}: {s[:60]}" for n, s in (("A", sta), ("B", stb)) if not s.startswith("done")]
        if bad:
            res["cells"].append({"corpus": c, "scene": sc, "message": "cell not done (" + "; ".join(bad) + "), not compared"})
            continue
        cell = diff_cell(ra, rb, c, sc, opts["top"], opts["min_delta"])
        res["cells"].append(cell)
        if "a" in cell:
            t = res["totals"]
            t["cells"] += 1
            t["a"] += cell["a"]
            t["b"] += cell["b"]
            t["delta"] += cell["delta"]
    if opts["json"]:
        print(json.dumps(res, indent=1))
    else:
        print(render(res))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
