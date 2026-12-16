#!/usr/bin/env python3
"""rst197 census delta: lsd194Census output of two trees that BOTH carry the lsd194 drain (no inserted commands).
Per battle: digest + error equal, same command count/types; changed commands histogrammed by (type, prev type, next type, changed fields, moveText).

usage: rst197CensusDelta.py [--digest] <base-arm> <final-arm>      (arm = a tools/integration/lsd194Census.sh arm dir holding r0..r9.jsonl)
  An arm dir is <root>/<scene>-<short sha>/ (or <scene>-wt-<short tree sha> for WORKTREE) with r<i>.jsonl = seeds i*100..i*100+99, one file per shard that was run: the default run has r0..r9 (seeds 0..999),
  `LSD194_SHARDS="0 1" sh tools/integration/lsd194Census.sh <root> <tree-ish>:<scene>...` has only r0.jsonl and r1.jsonl = seeds 0..199 (what the briefs ask for). Only the r<i>.jsonl present in BOTH arms are
  compared and a shard present in the base only is reported as MISSING (exit 1 with --digest), so run both arms with the same LSD194_SHARDS. Example:
    LSD194_SHARDS="0 1" sh tools/integration/lsd194Census.sh /tmp/cen HEAD~3:off HEAD:off && python3 tools/integration/rst197CensusDelta.py --digest /tmp/cen/off-<base sha> /tmp/cen/off-<final sha>
  --sound (sub2): also list the seeds whose recorded soundDigest differs (the "sound" field of each census row; with --digest, printed after the digest line).
  --digest (cln10): ONE line instead of the histogram: seeds compared, eventsDigest identical n/N, errors identical, commands equal / changed battles, byte-identical shards k/n
  (the comparison the lsd194 / hcr1c / fsc1 steps wrote by hand). Exits 1 when the logic verdict differs or a shard is missing.
  cdg1: the logic verdict is `flat events` (flatEventsDigest: every kernel event hashed in order, blind to how presentation segments split the list) + errors; the old per-segment eventsDigest is reported beside it as
  `segmentation` and does not fail the exit code. A census row that lacks flatEventsDigest on either side (a baseline from before cdg1) falls back to eventsDigest for that battle and the line says so
  (note: such a battle's eventsDigest also changes when a presentation segment is split or merged, with no event changed).
  Works for any two census arms of the same scene; -h / --help prints this."""
import glob, json, os, sys
from collections import Counter, defaultdict
if "-h" in sys.argv or "--help" in sys.argv:
    raise SystemExit(__doc__)
DIGEST = "--digest" in sys.argv
SOUND = "--sound" in sys.argv
b_dir, f_dir = [a for a in sys.argv[1:] if a not in ("--digest", "--sound")][:2]
load = lambda p: {r["seed"]: r for r in map(json.loads, filter(None, open(p).read().split("\n")))}
soundChanged = []
res = Counter(); segDiff = []; classes = defaultdict(lambda: {"n": 0, "frames": 0, "deltas": Counter(), "examples": []}); bad = []
missing = []
for bp in sorted(glob.glob(os.path.join(b_dir, "r[0-9].jsonl"))):
    if not os.path.exists(os.path.join(f_dir, os.path.basename(bp))):
        missing.append(os.path.basename(bp)); continue
    B, F = load(bp), load(os.path.join(f_dir, os.path.basename(bp)))
    for s in sorted(B):
        b, f = B[s], F[s]; res["battles"] += 1
        flat = b.get("flatEventsDigest") is not None and f.get("flatEventsDigest") is not None
        res["flatRows" if flat else "fallbackRows"] += 1
        if b["eventsDigest"] != f["eventsDigest"]: segDiff.append(s)
        lb, lf = (b["flatEventsDigest"], f["flatEventsDigest"]) if flat else (b["eventsDigest"], f["eventsDigest"])
        if lb != lf or b["error"] != f["error"]:
            bad.append({"seed": s, "kind": "digest/error", "b": [lb, b["error"]], "f": [lf, f["error"]]}); continue
        bc, fc = b["commands"], f["commands"]
        if [c[0] for c in bc] != [c[0] for c in fc]:
            bad.append({"seed": s, "kind": "typeSequence"}); continue
        changed = False
        for i, (x, y) in enumerate(zip(bc, fc)):
            res["commands"] += 1
            if x == y: continue
            changed = True
            fields = tuple(k for k in range(len(x)) if x[k] != y[k])
            key = (x[0], bc[i-1][0] if i else None, bc[i+1][0] if i + 1 < len(bc) else None, fields, x[10])
            c = classes[key]; c["n"] += 1; d = (y[18] or 0) - (x[18] or 0); c["frames"] += d; c["deltas"][(x[2], y[2], d)] += 1
            if len(c["examples"]) < 3: c["examples"].append(s)
        res["changedBattles" if changed else "identicalBattles"] += 1
    if SOUND:
        soundChanged.extend(s for s in sorted(B) if B[s].get("soundDigest") != F[s].get("soundDigest"))
if SOUND:
    print(f"soundDigest changed {len(soundChanged)} seeds: {soundChanged}")
if DIGEST:
    shards = sorted(glob.glob(os.path.join(b_dir, "r[0-9].jsonl")))
    same = sum(1 for bp in shards if os.path.exists(os.path.join(f_dir, os.path.basename(bp)))
               and open(bp, "rb").read() == open(os.path.join(f_dir, os.path.basename(bp)), "rb").read())
    digest_bad = sum(1 for x in bad if x["kind"] == "digest/error")
    n = res["battles"]; nf = res["flatRows"]; nb = res["fallbackRows"]
    if nb == 0:
        logic = f"flat events identical {n - digest_bad}/{n}"
    elif nf == 0:
        logic = f"flat events n/a (no flatEventsDigest in the baseline or final rows), per-segment eventsDigest+error identical {n - digest_bad}/{n}"
    else:
        logic = f"flat events on {nf}/{n} battles ({nb} fell back to per-segment eventsDigest+error), logic-identical {n - digest_bad}/{n}"
    seg = f"segmentation (per-segment eventsDigest) identical {n - len(segDiff)}/{n}" + ("" if not segDiff else f" (seeds {segDiff[:8]}{'...' if len(segDiff) > 8 else ''})")
    print(f"{logic}, {seg}, type-sequence changes {sum(1 for x in bad if x['kind'] == 'typeSequence')}, "
          f"commands: {res['identicalBattles']} battles identical / {res['changedBattles']} changed ({res['commands']} commands), byte-identical shards {same}/{len(shards)}"
          + ("" if not missing else f", MISSING shards {missing}"))
    if nb:
        print(f"note: {nb}/{n} battles lack flatEventsDigest in a baseline (made before cdg1); their logic verdict is the per-segment eventsDigest, which also changes when a presentation segment is split or merged with no event changed. Re-run that arm with the current lsd194Census.sh for the flat verdict.")
    raise SystemExit(1 if (bad or missing) else 0)
print(json.dumps(dict(res)))
if segDiff: print("segmentation-only digest differences", len(segDiff), segDiff[:10])
print("bad", len(bad), json.dumps(bad[:10]))
for k, v in sorted(classes.items(), key=lambda kv: -kv[1]["n"]):
    print(v["n"], v["frames"], k, dict(v["deltas"]), "seeds", v["examples"])
