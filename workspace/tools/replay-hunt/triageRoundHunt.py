#!/usr/bin/env python3
"""Night triage of a round-hunt day (docs/parity-mac/round-replay.md, "Night triage tool").

Reads DAYDIR/{rows.json,rerun.txt}, sorts every DIFFER round by the shape of its first divergence (cap-shaped or early),
re-drives them under a separate triage dir and classifies the result. Use tools/replay-hunt/triageRoundHunt.sh.
The classification helpers (shape_of_row, classify_redrive, ...) are pure; tests/triageRoundHunt.test.ts imports them.
"""
import argparse, json, os, pathlib, shlex, signal, subprocess, sys, threading, time
from concurrent.futures import ThreadPoolExecutor

DEFAULT_CAP = 80000          # the day job's ROM frame cap (soundEventProbe.DRIVE_FRAME_CAP)
NEAR_CAP = 0.90              # a first divergence at or after this share of the cap is "near the cap"
STALL_TAIL_FRAMES = 0.95     # ... and, for a stall, the divergence is within this share of the raised cap
STALL_UNMATCHED_MAX = 8      # engine states past the last match (the ROM stopped mid end-of-turn at its cap)
CUT_UNMATCHED_MAX = 2        # a budget-cut round: the divergence state plus at most one more engine state, all inside the last 5 % of the cap, ROM stopped at its frame cap, a Struggle-heavy timeline (2140295: 380 of 382, still matching at 798 of 803 with the cap at 600,000)
STRUGGLE = 165
NO_MOVE = 65535              # last-move column of a side that has not moved (paralysis, flinch, a switch)
STRUGGLE_SHARE = 0.30        # Struggle-only rows over the timeline (stalls 0.39..0.90, finite long battles 0.00..0.25; 2041272 is the 0.39 one: it enters its loop late)
STRUGGLE_TAIL_SHARE = 0.70   # ... over its last quarter (stalls 0.74..1.00)
STRUGGLE_MIN_ROWS = 200
NUM_SPECIES = 412            # SPECIES_EGG (include/constants/species.h:418): a stored species is 1..411
MAX_PP = 64                  # the largest PP a move can hold: base 40 (battle_moves.h) with three PP Ups, 40 + 40 / 5 * 3
TOOL_LIMIT_ERRORS = ("no RNG cursor produces personality",)  # FIXED by rcc1 (constructionCursor.ts stand-in cursor); kept so day dirs written before it still classify: a VBlank Random() landed between a personality's two words (round-hunt-20261205.md)
MOVED_SRC_ERRORS = ("differently on a later run (not deterministic)",)  # romRoundDriver.py:504-510: the engine is re-run once per battle; src/ or tools/ edited under a multi-minute re-drive changes run N+1 (round-hunt-20261208.md)
CLASSES = ("needs-worker", "still-differ", "tool-error", "stall", "tool-limit", "reader-artifact", "cap-artifact", "now-match")


def load_json(p):
    with open(p) as f:
        return json.load(f)


def is_differ(row):
    return row.get("rc") == 0 and not row.get("matchExceptKnown")


def divergence_frame(first):
    d = ((first or {}).get("turns") or {}).get("divergence")
    return d["engine"][0] if d and d.get("engine") else None


def shape_of_row(row, cap=DEFAULT_CAP):
    """-> ("cap"|"early"|"error", reason) for one rows.json row that did not MATCH."""
    if row.get("rc") != 0:
        return "error", f"rc={row.get('rc')}"
    first = row.get("first") or {}
    text = " ".join(str(x) for x in (row.get("romError"), row.get("roundError"), first.get("engineError")) if x)
    capped = "frame budget" in text or "frame-cap" in text or "frame cap" in text
    if not capped:
        return "early", (text or "no frame-cap / frame-budget error")[:90]
    frame = divergence_frame(first)
    if frame is not None and frame < NEAR_CAP * cap:
        return "early", f"cap error but first divergence at frame {frame} (< {int(NEAR_CAP * cap)})"
    kind = "engine frame budget" if "frame budget" in text else "ROM frame-cap"
    return "cap", f"{kind}, first divergence at frame {frame}" if frame is not None else kind


def parse_rerun(text):
    """seed -> {line, env, argv} from rerun.txt (ENV=VAL ... tools/audio/romRoundReplay.sh SEED POLICY SWAP CHALLENGE)."""
    out = {}
    for line in text.splitlines():
        line = line.strip()
        if not line:
            continue
        toks = shlex.split(line)
        env, i = {}, 0
        while i < len(toks) and "=" in toks[i] and not toks[i].startswith("/"):
            k, v = toks[i].split("=", 1)
            env[k] = v
            i += 1
        if i >= len(toks):
            continue
        argv = toks[i + 1:]
        if argv:
            out[argv[0]] = {"line": line, "env": env, "script": toks[i], "argv": argv}
    return out


def struggle_stats(timeline):
    """timeline rows [frame, ?, hp0, hp1, rng, lastMove0, lastMove1] of the ROM drive. A row is Struggle-only when every side that has a last move
    has 165 and at least one does; `pair` counts the rows where both sides do."""
    n = len(timeline)
    if not n:
        return {"rows": 0, "struggle": 0, "share": 0.0, "tailShare": 0.0, "pair": 0}
    only = lambda r: r[5] in (STRUGGLE, NO_MOVE) and r[6] in (STRUGGLE, NO_MOVE) and STRUGGLE in (r[5], r[6])
    tail = timeline[n - max(1, n // 4):]
    k = sum(1 for r in timeline if only(r))
    return {"rows": n, "struggle": k, "share": k / n, "tailShare": sum(1 for r in tail if only(r)) / len(tail),
            "pair": sum(1 for r in timeline if r[5] == STRUGGLE and r[6] == STRUGGLE),
            "tailHp0": [min(r[2] for r in tail), max(r[2] for r in tail)], "tailHp1": [min(r[3] for r in tail), max(r[3] for r in tail)]}


def first_bad_battle(cmp):
    for b in cmp.get("battles") or []:
        if not b.get("matchExceptKnown", b.get("match")):
            return b
    return None


def first_diff_summary(cmp):
    b = first_bad_battle(cmp)
    if b is None:
        return cmp.get("romError") or cmp.get("roundError") or "no differing battle"
    t = b.get("turns") or {}
    parts = [f"battle {b.get('battleIndex')}"]
    if b.get("engineError"):
        parts.append(f"engine: {str(b['engineError'])[:60]}")
    if b.get("romStop"):
        parts.append(f"ROM stop: {b['romStop']}")
    if t.get("engineStates") is not None:
        parts.append(f"{t.get('matched')}/{t.get('engineStates')} states")
    d = t.get("divergence")
    if d and d.get("engine"):
        parts.append("div engine " + json.dumps(d["engine"]))
        if d.get("romAfter"):
            parts.append("ROM after " + json.dumps(d["romAfter"][0]))
    if b.get("startDiffs"):
        parts.append("startDiffs " + json.dumps(b["startDiffs"])[:120])
    wf = t.get("wideFirst")
    if wf and wf.get("diffs"):
        parts.append("wide " + json.dumps(wf["diffs"][0])[:120])
    return "; ".join(parts)


def day_first_diff(row):
    f = row.get("first") or {}
    return (f"day job: battle {f.get('battle')} {f.get('kind')}, div frame {divergence_frame(f)}, "
            f"{str(row.get('romError') or row.get('roundError') or '')[:100]}")


def impossible_rom_value(d):
    """A party-record difference whose ROM side no stored record can hold: species 0 or >= SPECIES_EGG, or a PP count above MAX_PP."""
    path, rom = str(d.get("path", "")), d.get("rom")
    if not isinstance(rom, int):
        return False
    if path.endswith(".species"):
        return not 1 <= rom < NUM_SPECIES
    if ".pp." in path:
        return rom > MAX_PP
    return False


def is_reader_artifact(battle):
    """True when the only wide evidence of a battle is a party box the ROM reader mis-decoded (docs/parity-mac/round-hunt-20261206.md, -20261207.md):
    every engine turn state matched, the ROM ended by outcome, and the first wide difference is party records only (`parties.S.I.species / pp.N / item`)
    with at least one ROM value no record can hold (a species 0 or >= SPECIES_EGG, or a PP above MAX_PP) and no species difference that is a real
    species. `tools/audio/soundEventProbe.py read_party_member` accepts a checksum that matches a box caught half decrypted (or the all-XOR reading of a
    plain one) and decodes garbage."""
    t = battle.get("turns") or {}
    diffs = (t.get("wideFirst") or {}).get("diffs") or []
    species = [d for d in diffs if str(d.get("path", "")).endswith(".species") and str(d.get("path", "")).startswith("parties.")]
    return bool(any(impossible_rom_value(d) for d in diffs) and t.get("divergence") is None and t.get("matched") == t.get("engineStates")
                and battle.get("romStop") == "outcome"
                and all(str(d.get("path", "")).startswith("parties.") for d in diffs)
                and all(impossible_rom_value(d) for d in species))


def classify_redrive(cmp, drive, shape, cap):
    """-> (class, detail dict). cmp = ID.cmp.json (or None), drive = ID.drive.json (or None), cap = the ROM frame cap of THIS re-drive."""
    if cmp is None:
        return "tool-error", {"why": "no compare file"}
    if cmp.get("matchExceptKnown", cmp.get("match")):
        return ("cap-artifact" if shape == "cap" else "now-match"), {}
    why_round = str(cmp.get("romError") or cmp.get("roundError") or "")
    driven = [x for x in cmp.get("battles") or [] if x.get("romStop")]  # the compare also lists the engine's battle the ROM never started (romStop null)
    if any(e in why_round for e in MOVED_SRC_ERRORS) and all(x.get("matchExceptKnown", x.get("match")) for x in driven):
        return "tool-error", {"why": why_round, "movedSrc": True}
    b = first_bad_battle(cmp)
    if b is None:  # round-level romError/roundError only
        why = str(cmp.get("romError") or cmp.get("roundError") or "")
        if any(e in why for e in TOOL_LIMIT_ERRORS):
            return "tool-limit", {"why": why}
        return ("still-differ" if shape == "cap" else "needs-worker"), {"why": cmp.get("romError") or cmp.get("roundError")}
    later_ok = all(x.get("matchExceptKnown", x.get("match")) for x in cmp["battles"][cmp["battles"].index(b) + 1:])
    if later_ok and is_reader_artifact(b):
        return "reader-artifact", {"battle": b.get("battleIndex"), "wideDiffPoints": (b.get("turns") or {}).get("wideDiffPoints")}
    if shape != "cap":
        return "needs-worker", {}
    t = b.get("turns") or {}
    stats = {}
    if drive:
        for e in drive.get("battles") or []:
            if e.get("battleIndex") == b.get("battleIndex") and e.get("drive"):
                stats = struggle_stats(e["drive"].get("timeline") or [])
    capped = "frame budget" in str(b.get("engineError") or "") or b.get("romStop") == "frame-cap"
    n, m = t.get("engineStates") or 0, t.get("matched") or 0
    d = t.get("divergence")
    frame = d["engine"][0] if d and d.get("engine") else None
    agree = (d is None or (frame is not None and frame >= STALL_TAIL_FRAMES * cap)) and n - m <= STALL_UNMATCHED_MAX
    prior_ok = all(x.get("matchExceptKnown", x.get("match")) for x in (cmp["battles"][:cmp["battles"].index(b)]))
    struggle_loop = stats.get("rows", 0) >= STRUGGLE_MIN_ROWS and stats.get("share", 0) >= STRUGGLE_SHARE
    struggle = struggle_loop and stats.get("tailShare", 0) >= STRUGGLE_TAIL_SHARE
    detail = {"struggle": stats, "matched": m, "engineStates": n, "divergenceFrame": frame, "cap": cap}
    if capped and agree and prior_ok and struggle:
        return "stall", detail
    later_ok_driven = all(x.get("matchExceptKnown", x.get("match")) for x in cmp["battles"][cmp["battles"].index(b) + 1:] if x.get("romStop"))
    cut_last = ("frame budget" in str(b.get("engineError") or "") and d is not None and n >= 1 and frame is not None
                and (m == n - 1 or (m == n - CUT_UNMATCHED_MAX and b.get("romStop") == "frame-cap" and struggle_loop))
                and frame >= STALL_TAIL_FRAMES * cap and prior_ok and later_ok_driven and not b.get("startDiffs") and not t.get("wideDiffPoints"))
    if cut_last:  # the only differing states are the engine's last one (trg1: 2100857, 258 of 259 matched) or last two (rhd4: 2140295, 380 of 382; the ROM stopped at its frame cap before reaching them), recorded where the frame budget cut them; the divergence moves with the budget
        return "cap-artifact", detail | {"cutAtBudget": True}
    return "still-differ", detail


def evidence_note(cls, detail):
    s = detail.get("struggle") or {}
    if cls == "stall" and s:
        return (f"Struggle (165) is the only last move on {s['struggle']} of {s['rows']} rows ({s['share']:.0%}; last quarter {s['tailShare']:.0%}; both sides on {s['pair']}), "
                f"tail HP {s.get('tailHp0')} / {s.get('tailHp1')}; {detail['matched']} of {detail['engineStates']} states match to the cap")
    if cls == "cap-artifact" and detail.get("cutAtBudget"):
        return (f"{detail['matched']} of {detail['engineStates']} engine states match; the only differing ones are the engine's last {detail['engineStates'] - detail['matched']}, the first at frame {detail['divergenceFrame']} where the "
                f"frame budget cut it (cap {detail['cap']}); the divergence moves with the budget (docs/parity-mac/round-replay.md, trg1)")
    if cls == "tool-error" and detail.get("movedSrc"):
        return (f"{detail['why']}; every battle before it MATCHes: the engine code changed under the re-drive (a sibling edit or checkout of src/ or tools/). "
                f"Redo it on a quiet tree with --redo-errors (a repeat on an unchanged tree is a real engine non-determinism)")
    return ""


def now():
    return time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())


def md_cell(s):
    return str(s).replace("|", "/").replace("\n", " ")


def write_reports(out, day, rows, args, started):
    rows = sorted(rows, key=lambda r: (r["shape"] == "cap", CLASSES.index(r["class"]) if r["class"] in CLASSES else 99, r["id"]))
    counts = {}
    for r in rows:
        counts[r["class"]] = counts.get(r["class"], 0) + 1
    (out / "triage.json").write_text(json.dumps({"day": day, "dayDir": str(args.daydir), "generated": now(), "counts": counts, "rows": rows,
                                                  "caps": {"frameBudget": args.frame_budget, "driveFrames": args.drive_frames}}, indent=1) + "\n")
    L = [f"# Round hunt triage {day}", "",
         f"Generated {now()} by tools/replay-hunt/triageRoundHunt.sh; wall time {int(time.time() - started)} s; "
         f"re-drive caps REPLAY_FRAME_BUDGET={args.frame_budget} REPLAY_DRIVE_FRAMES={args.drive_frames}; {args.jobs} parallel.", "",
         "Counts: " + (", ".join(f"{k} {counts[k]}" for k in CLASSES if k in counts) or "none"), "",
         "Early-shaped rounds are listed first and never auto-dismissed; `needs-worker` / `still-differ` are the rounds to look at; `stall` = Struggle loop, engine = ROM up to the cap; "
         "`reader-artifact` = every state matches and the only wide diff is a party box the ROM reader mis-decoded (impossible ROM species or PP; `docs/parity-mac/round-hunt-20261206.md`); "
         "`tool-limit` = every battle before the engine stopped matches and the stop is a replay-tool limit that no longer exists (`no RNG cursor produces personality`, fixed by rcc1; rounds from before it become `now-match` on the re-drive; `docs/parity-mac/round-hunt-20261205.md`); `cap-artifact` = MATCH once the caps are raised; `now-match` = early-shaped, MATCH on a re-drive with the exact line (fixed since the day job).", "",
         "| id | shape | class | first diff / evidence | evidence path |", "|---|---|---|---|---|"]
    for r in rows:
        L.append(f"| {r['id']} | {r['shape']} ({md_cell(r['shapeReason'])}) | {r['class']} | {md_cell(r.get('note') or r['firstDiff'])[:420]} | {md_cell(r.get('evidence', '').replace(str(out) + '/', ''))} |")
    (out / "triage.md").write_text("\n".join(L) + "\n")
    return counts


def default_triage_dir(daydir):
    """Sibling of the round-hunt dir (`<parent>-triage/<day>`), the place the day job reads, wherever the tool runs."""
    daydir = pathlib.Path(daydir).resolve()
    return daydir.parent.with_name(daydir.parent.name + "-triage") / daydir.name


def main(argv=None):
    ap = argparse.ArgumentParser(description="Triage the DIFFER rounds of a round-hunt day dir.")
    ap.add_argument("daydir", help="e.g. .integration/evidence/round-hunt/20261204 (read only)")
    ap.add_argument("--out", help="triage dir (default <DAYDIR parent>-triage/<day>, e.g. .integration/evidence/round-hunt-triage/<day>, absolute); never the day dir")
    ap.add_argument("--jobs", type=int, default=int(os.environ.get("TRIAGE_JOBS", "3")))
    ap.add_argument("--frame-budget", type=int, default=int(os.environ.get("REPLAY_FRAME_BUDGET") or 260000))
    ap.add_argument("--drive-frames", type=int, default=int(os.environ.get("REPLAY_DRIVE_FRAMES") or 260000))
    ap.add_argument("--timeout", type=int, default=int(os.environ.get("TRIAGE_TIMEOUT", "2400")), help="per-round seconds (default 2400)")
    ap.add_argument("--budget-min", type=float, default=0, help="start no new re-drive after this many minutes (0 = no limit)")
    ap.add_argument("--only", action="append", default=[], help="seed (or id prefix) to triage; repeatable")
    ap.add_argument("--redo-errors", action="store_true", help="re-drive rounds whose last result was a tool error")
    ap.add_argument("--reclassify", action="store_true", help="re-judge the saved re-drive files of earlier results (no drive)")
    ap.add_argument("--force", action="store_true", help="re-drive everything, ignoring earlier results")
    ap.add_argument("--dry-run", action="store_true", help="classify shapes only, no re-drive")
    args = ap.parse_args(argv)

    ws = pathlib.Path(__file__).resolve().parents[2]  # the re-drive scripts run from this tool's own checkout
    daydir = pathlib.Path(args.daydir).resolve()
    day = daydir.name
    out = pathlib.Path(args.out).resolve() if args.out else default_triage_dir(daydir)
    if out == daydir or daydir in out.parents:
        sys.exit(f"refusing: triage dir {out} is inside the day dir {daydir}")
    rows = load_json(daydir / "rows.json")
    rerun = parse_rerun((daydir / "rerun.txt").read_text()) if (daydir / "rerun.txt").exists() else {}
    started = time.time()
    out.mkdir(parents=True, exist_ok=True)
    (out / "redrive").mkdir(exist_ok=True)
    (out / "results").mkdir(exist_ok=True)

    todo = []
    for r in rows:
        if r.get("matchExceptKnown") and r.get("rc") == 0:
            continue
        seed = r["id"].split("-")[0]
        if args.only and not any(r["id"].startswith(o) for o in args.only):
            continue
        cmd = rerun.get(seed)
        cap = int((cmd or {}).get("env", {}).get("REPLAY_DRIVE_FRAMES") or DEFAULT_CAP)
        shape, why = shape_of_row(r, cap)
        todo.append({"id": r["id"], "seed": seed, "shape": shape, "shapeReason": why, "dayRc": r.get("rc"), "cmd": cmd, "cap": cap,
                     "dayFirstDiff": day_first_diff(r)})
    shapes = {s: sum(1 for t in todo if t["shape"] == s) for s in ("early", "cap", "error")}
    print(f"{now()} {day}: {len(rows)} rounds, {len(todo)} to triage: early {shapes['early']}, cap-shaped {shapes['cap']}, error {shapes['error']}; "
          f"triage dir {out}", flush=True)
    if args.dry_run:
        for t in sorted(todo, key=lambda t: (t["shape"] == "cap", t["id"])):
            print(f"  {t['shape']:5} {t['id']}  ({t['shapeReason']})")
        return 0

    results, lock = [], threading.Lock()
    deadline = time.time() + args.budget_min * 60 if args.budget_min else None
    children, stop = set(), threading.Event()

    def result_path(t):
        return out / "results" / f"{t['seed']}.json"

    def judge(t, rec, rc, cap, t0):
        rid = t['id']
        cmp_p = out / "redrive" / f"{rid}.cmp.json"
        cmp = load_json(cmp_p) if rc == 0 and cmp_p.exists() else None
        drive_p = out / "redrive" / f"{rid}.drive.json"
        drive = load_json(drive_p) if cmp is not None and drive_p.exists() else None
        if cmp is None:
            cls, detail = "tool-error", {"why": f"rc={rc}" + (" (timeout)" if rc in (124, 137) else "")}
            rec["firstDiff"] = f"re-drive rc={rc}" + (" (per-round timeout)" if rc in (124, 137) else "")
        else:
            cls, detail = classify_redrive(cmp, drive, t["shape"], cap)
            rec["firstDiff"] = first_diff_summary(cmp) if cls not in ("cap-artifact", "now-match") or detail.get("cutAtBudget") else "MATCH " + f"{sum((b.get('turns') or {}).get('engineStates') or 0 for b in cmp['battles'])} engine states, {len(cmp['battles'])} battles"
        rec.update({"class": cls, "detail": detail, "note": evidence_note(cls, detail), "seconds": round(time.time() - t0),
                    "evidence": str(out / "redrive" / rid) + ".{cmp.json,drive.json,d/}", "redriveRc": rc, "cap": cap, "line": (t["cmd"] or {}).get("line")})

    def run_one(t):
        rp = result_path(t)
        if rp.exists() and not args.force:
            old = load_json(rp)
            if args.reclassify and old.get("redriveRc") == 0:
                old = {k: old[k] for k in ("id", "shape", "shapeReason", "dayRc", "firstDiff")} | {"seconds": old.get("seconds")}
                judge(t, old, 0, t["cap"] if t["shape"] != "cap" else args.drive_frames, time.time() - (old.get("seconds") or 0))
                rp.write_text(json.dumps(old))
            if not (args.redo_errors and old["class"] == "tool-error"):
                with lock:
                    results.append(old)
                print(f"{now()} skip {t['id']} (already re-driven: {old['class']})", flush=True)
                return
        if stop.is_set() or (deadline and time.time() > deadline):
            print(f"{now()} not started (budget) {t['id']}", flush=True)
            return
        cmd = t["cmd"]
        rec = {k: t[k] for k in ("id", "shape", "shapeReason", "dayRc")}
        rec["firstDiff"] = t["dayFirstDiff"]
        if not cmd:
            rec.update({"class": "tool-error", "note": "no rerun.txt line for this seed", "firstDiff": t["dayFirstDiff"]})
            rp.write_text(json.dumps(rec))
            with lock:
                results.append(rec)
            return
        env = dict(os.environ)
        for k in ("REPLAY_FRAME_BUDGET", "REPLAY_DRIVE_FRAMES"):
            env.pop(k, None)
        env.update(cmd["env"])
        env["REPLAY_OUT"] = str(out / "redrive")
        cap = t["cap"]
        if t["shape"] == "cap":
            env["REPLAY_FRAME_BUDGET"] = str(args.frame_budget)
            env["REPLAY_DRIVE_FRAMES"] = str(args.drive_frames)
            cap = args.drive_frames
        argv_ = ["nice", "-n", "10", "timeout", "--kill-after=30", str(args.timeout), str(ws / cmd["script"]) if not os.path.isabs(cmd["script"]) else cmd["script"], *cmd["argv"]]
        print(f"{now()} start {t['id']} ({t['shape']})", flush=True)
        t0 = time.time()
        p = subprocess.Popen(argv_, cwd=ws, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)
        with lock:
            children.add(p)
        try:
            rc = p.wait(timeout=args.timeout + 120)
        except subprocess.TimeoutExpired:
            os.killpg(p.pid, signal.SIGKILL)
            rc = 124
        finally:
            with lock:
                children.discard(p)
        judge(t, rec, rc, cap, t0)
        rp.write_text(json.dumps(rec))
        with lock:
            results.append(rec)
            write_reports(out, day, results, args, started)
        print(f"{now()} done  {t['id']} -> {rec['class']} ({rec['seconds']} s)", flush=True)

    order = sorted(todo, key=lambda t: (t["shape"] == "cap", t["id"]))  # early / error rounds first
    try:
        with ThreadPoolExecutor(max_workers=max(1, args.jobs)) as ex:
            for fut in [ex.submit(run_one, t) for t in order]:
                try:
                    fut.result()
                except Exception as e:  # one broken round must not stop the rest
                    print(f"{now()} internal error: {e!r}", flush=True)
    except KeyboardInterrupt:
        stop.set()
        for p in list(children):
            try:
                os.killpg(p.pid, signal.SIGTERM)
            except ProcessLookupError:
                pass
        print("interrupted; results so far are in", out)
    counts = write_reports(out, day, results, args, started)
    print(f"{now()} {day} triage: " + (", ".join(f"{k} {counts[k]}" for k in CLASSES if k in counts) or "nothing re-driven")
          + f"; {sum(1 for t in todo if not result_path(t).exists())} not driven; wall {int(time.time() - started)} s; {out}/triage.md")
    return 0


if __name__ == "__main__":
    sys.exit(main())
