#!/usr/bin/env python3
"""Live-game delivery through the frame catcher (lvb1): the helper of liveBatch.sh, no emulator in here.

  liveBatch.py plan DELIVERY_DIR OUT_DIR [--only ID...]       TSV of the games still to run: commit, id, trace path (done games are not listed)
  liveBatch.py exports OUT_DIR EXPORTS_DIR REPO COMMIT...     make or reuse one export per core commit (git archive + node_modules link)
  liveBatch.py summary DELIVERY_DIR OUT_DIR [--only ID...]    OUT_DIR/live-summary.md

Layout: DELIVERY_DIR/manifest.json (challenges[]: id, file, engine, coreCommit, frames; buildToCoreCommit), the runs at
OUT_DIR/runs/<core commit>/<id>/ (tools/frame-catcher/run.sh's own layout), the exports at OUT_DIR/exports/<core commit>/workspace/.
A game is done when its run has skipped.txt (the draft never finished) or report.md and gameplay.json (the gameplay verdict)."""
import json, os, shutil, subprocess, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

DRAFT_NOTE = "never finished the draft; skipped (skipped.txt)"


def load_games(delivery, only=()):
    delivery = Path(delivery)
    mf = delivery / "manifest.json"
    if not mf.exists():
        sys.exit(f"liveBatch: {mf} not found (a delivery directory holds manifest.json beside the traces)")
    m = json.loads(mf.read_text())
    builds = m.get("buildToCoreCommit", {})
    games = []
    for c in m.get("challenges", []):
        commit = c.get("coreCommit") or builds.get(c.get("engine"))
        if not commit:
            sys.exit(f"liveBatch: game {c.get('id')} has no core commit (build {c.get('engine')} is not in buildToCoreCommit)")
        trace = delivery / (c.get("file") or f"{c['id']}.json")
        if not trace.exists():
            sys.exit(f"liveBatch: game {c['id']}: trace {trace} not found")
        games.append({"id": c["id"], "build": c.get("engine") or "?", "commit": commit, "frames": c.get("frames"), "trace": str(trace)})
    if only:
        picked = []
        for want in only:
            hit = [g for g in games if g["id"].startswith(want)]
            if not hit:
                sys.exit(f"liveBatch: --only {want}: no game of the manifest starts with it")
            picked += [g for g in hit if g not in picked]
        games = [g for g in games if g in picked]
    return games


def run_dir(out, g):
    return Path(out) / "runs" / g["commit"] / g["id"]


def state(d):
    """'skipped' (draft never finished), 'done' (report.md and the gameplay verdict), else 'pending'."""
    if (d / "skipped.txt").exists():
        return "skipped"
    if (d / "report.md").exists() and (d / "gameplay.json").exists():
        return "done"
    return "pending"


def short(s):
    return s.removeprefix("eb-")[:8]


def cmd_plan(a):
    only = a[a.index("--only") + 1:] if "--only" in a else []
    pos = a[:a.index("--only")] if "--only" in a else a
    games = load_games(pos[0], only)
    for g in sorted(games, key=lambda g: g["commit"]):
        s = state(run_dir(pos[1], g))
        if s == "pending":
            print(f"{g['commit']}\t{g['id']}\t{g['trace']}")
        else:
            print(f"{g['id'][:8]}: {s}, kept", file=sys.stderr)


def export_ready(ws):
    return (ws / "src").is_dir() and (ws / "package.json").is_file() and (ws / "node_modules").exists()


def make_export(commit, dest, repo, node_modules):
    ws = dest / "workspace"
    tmp = dest.parent / f".{commit}.tmp"
    shutil.rmtree(tmp, ignore_errors=True)
    tmp.mkdir(parents=True)
    arch = subprocess.run(["git", "-C", repo, "archive", commit, "workspace/src", "workspace/package.json"], capture_output=True)
    if arch.returncode:
        sys.exit(f"liveBatch: git archive {commit} failed: {arch.stderr.decode().strip()}")
    tar = subprocess.run(["tar", "-x", "-C", str(tmp)], input=arch.stdout, capture_output=True)
    if tar.returncode:
        sys.exit(f"liveBatch: tar of {commit} failed: {tar.stderr.decode().strip()}")
    os.symlink(node_modules, tmp / "workspace" / "node_modules")
    (tmp / ".complete").write_text(commit + "\n")
    shutil.rmtree(dest, ignore_errors=True)
    tmp.rename(dest)
    return ws


def cmd_exports(a):
    out, exports, repo, commits = a[0], Path(a[1]), a[2], a[3:]
    node_modules = os.path.realpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "node_modules"))
    todo = []
    for c in commits:
        ws = exports / c / "workspace"
        if export_ready(ws):
            print(f"export {c}: reused ({ws})", file=sys.stderr)
        else:
            todo.append(c)
    missing = [c for c in todo if subprocess.run(["git", "-C", repo, "rev-parse", "--verify", "-q", f"{c}^{{commit}}"], capture_output=True).returncode]
    if missing:
        sys.exit(f"liveBatch: core commit(s) not in git ({repo}): {', '.join(missing)}; fetch them or run those games another way")
    if todo and not os.path.isdir(node_modules):
        sys.exit(f"liveBatch: {node_modules} not found: run npm ci in workspace/ first (the exports link it)")
    for c in todo:
        make_export(c, exports / c, repo, node_modules)
        print(f"export {c}: made ({exports / c / 'workspace'})", file=sys.stderr)


def row_for(g, out):
    d = run_dir(out, g)
    st = state(d)
    head = {"id": g["id"][:8], "build": short(g["build"]), "commit": g["commit"], "frames": g["frames"] if g["frames"] is not None else "?"}
    if st == "skipped":
        return {**head, "rank": 5, "battles": "0", "gameplay": "nothing to compare", "pres": "none", "notes": DRAFT_NOTE, "kind": "skipped"}
    if st == "pending":
        return {**head, "rank": 1, "battles": "?", "gameplay": "NOT RUN (no report.md / gameplay verdict)", "pres": "-",
                "notes": "run failed or not finished: see logs/ and the run directory", "kind": "pending"}
    from gameplayCompare import headline
    gp = json.loads((d / "gameplay.json").read_text())
    verdict = gp["verdict"]
    menus = gp.get("engineMenus", 0)
    battles = "?"
    if (d / "states.json").exists():
        battles = len({s["battle"] for s in json.loads((d / "states.json").read_text())})
    f = json.loads((d / "findings.json").read_text()) if (d / "findings.json").exists() else None
    notes = []
    if verdict == "partial":
        notes.append(f"ROM run stopped early ({gp.get('romStop')})")
    if verdict == "nothing compared":
        notes.append("no battle action menu reached")
    if gp.get("unreadableRecords"):
        notes.append(f"{gp['unreadableRecords']} ROM party records unreadable at a menu")
    if (d / "text-line.txt").exists():
        notes.append((d / "text-line.txt").read_text().strip().split("\n")[0])
    if f is None:
        pres = "no findings.json"
        notes.append("picture compare missing")
    else:
        st_ = f.get("soundTiming")
        gaps = f"{round(100 * st_['all']['within1'] / st_['gaps'])}% of {st_['gaps']}" if st_ and st_.get("gaps") else "-"
        pres = f"{f['content']}/{f['timing']}; {len(f['pictureDifferences'])} / {len(f['soundDifferences'])}; {gaps}"
        stop = f["driver"]["stop"]
        if stop not in ("engine-trace-end", None) and verdict != "partial":
            notes.append(f"ROM driver stop: {stop}")
    rank = {"different": 0, "partial": 2, "nothing compared": 3, "identical": 4}.get(verdict, 1)
    return {**head, "rank": rank, "battles": f"{battles} ({menus})", "gameplay": headline(gp), "pres": pres,
            "notes": "; ".join(notes), "kind": verdict}


def cmd_summary(a):
    only = a[a.index("--only") + 1:] if "--only" in a else []
    pos = a[:a.index("--only")] if "--only" in a else a
    delivery, out = pos[0], Path(pos[1])
    games = load_games(delivery, only)
    rows = [row_for(g, out) for g in games]
    rows = [r for _, r in sorted(enumerate(rows), key=lambda t: (t[1]["rank"], t[0]))]
    count = lambda k: sum(1 for r in rows if r["kind"] == k)
    compared = [r for r in rows if r["kind"] not in ("skipped", "pending")]
    commits = sorted({g["commit"] for g in games})
    builds = sorted({g["build"] for g in games})
    L = [f"# Live games of {Path(delivery).name} through the frame catcher (liveBatch.sh)", "",
         f"{len(games)} challenge traces of `{delivery}` ({len(builds)} builds, {len(commits)} core commits), each played on its own core commit's "
         "engine and on the ROM. Run directories: `runs/<core commit>/<id>/report.md`.", ""]
    bad = [r for r in rows if r["kind"] == "different"]
    L.append(f"**Verdict: {len(games)} traces; {len(compared)} compared, {count('skipped')} skipped (never finished the draft, nothing for the ROM to play)"
             + (f", {count('pending')} NOT RUN" if count("pending") else "") + ". Gameplay: "
             + ", ".join(f"{count(k)} {k}" for k in ("different", "partial", "nothing compared", "identical") if count(k))
             + (f". DIFFERENT: {', '.join(r['id'] for r in bad)}" if bad else ". No gameplay difference.")
             + "**" if compared else f"**Verdict: {len(games)} traces; none compared ({count('skipped')} never finished the draft"
             + (f", {count('pending')} NOT RUN" if count("pending") else "") + ").**")
    L += ["", "Gameplay differences first, then partial runs, then identical, then the games that never finished the draft.", "",
          "| id | build | core | frames | battles reached (action menus) | gameplay | presentation (stretches content/timing; picture / sound diffs; sound gaps within 1 frame) | tool notes |",
          "|---|---|---|---|---|---|---|---|"]
    esc = lambda s: str(s).replace("|", "\\|")
    for r in rows:
        L.append(f"| {r['id']} | {r['build']} | {r['commit']} | {r['frames']} | {r['battles']} | {esc(r['gameplay'])} | {esc(r['pres'])} | {esc(r['notes'])} |")
    (out / "live-summary.md").write_text("\n".join(L) + "\n")
    print(f"summary: {out / 'live-summary.md'}")


if __name__ == "__main__":
    cmds = {"plan": cmd_plan, "exports": cmd_exports, "summary": cmd_summary}
    if len(sys.argv) < 3 or sys.argv[1] not in cmds:
        sys.exit(__doc__)
    cmds[sys.argv[1]](sys.argv[2:])
