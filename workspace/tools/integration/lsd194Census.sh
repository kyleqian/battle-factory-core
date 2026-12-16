#!/bin/sh
# lsd194 census (docs/lsd194-scene-on-tails.md; recipe of sub183Census.sh): lsd194Census.ts over seeds 0..999 in 100-seed shards on a git-archive copy of each <tree-ish>, several (tree-ish, scene) arms through one job pool capped at
# LSD194_CENSUS_JOBS (default 4; the task caps it at 6). The same lsd194Census.ts is copied into every tree.
#   sh tools/integration/lsd194Census.sh <fresh-root> <tree-ish>:<on|off>...    # arm dirs <root>/<scene>-<short sha>/r<i>.jsonl
# SEEDS: the default is ALL ten 100-seed shards = seeds 0..999; LSD194_SHARDS="0 1" = shards 0 and 1 = seeds 0..199 (what the briefs mean by "seeds 0..199"; shard i = seeds i*100..i*100+99).
#   LSD194_SHARDS="0 1" sh tools/integration/lsd194Census.sh /tmp/cen HEAD:off HEAD~3:off     # -> /tmp/cen/off-<sha>/{r0,r1}.jsonl (+ commit, src, scene; tree/ is removed when done), /tmp/cen/off-<sha2>/{r0,r1}.jsonl
# ARM DIR LAYOUT: <root>/<scene>-<short sha>/ (WORKTREE: <scene>-wt-<short tree sha>) holds r<i>.jsonl per requested shard i (r<i>.p<j>.jsonl / .log while LSD194_SPLIT parts run), commit, src, scene; rst197CensusDelta.py reads two such dirs.
# Compare two arms of the same scene with `python3 tools/integration/rst197CensusDelta.py --digest <base-arm> <final-arm>` (one line: flat events (flatEventsDigest, segmentation-blind = the logic verdict) / error / command identity, the per-segment eventsDigest as "segmentation", byte-identical shards; exit 1 on a flat / error / type-sequence difference; cdg1)
# or, without --digest, the changed-command histogram. (There is no lsd194CensusDelta.py.)
# The tree-ish `WORKTREE` (cln10) measures the UNCOMMITTED working tree: src/ tools/ package.json tsconfig.json (tracked and untracked-not-ignored) are snapshotted into a throwaway tree object through a temporary index
# (the real index and HEAD are not touched), arm dir <root>/<scene>-wt-<short tree sha>. The tree sha is kept in <root>/worktree.tree so a resume re-uses it; rm that file to re-snapshot after further edits.
#   sh tools/integration/lsd194Census.sh /tmp/cen WORKTREE:off HEAD:off
# --budget SECONDS (or env LSD194_BUDGET; tlp4; the option wins), like tools/test/importers.sh run --budget: start no new job once that much wall time has passed since the job pool started (a running job is never cut; the first job of a call
# always runs, so every call makes progress). Jobs left over: the call prints "BUDGET: ..." and exits 3 (not 1) = resume with the SAME command / root / LSD194_SPLIT / LSD194_SHARD_SEEDS; a finished part is never re-run, so several budgeted calls
# give the same r<i>.jsonl as one uninterrupted call. A job that really failed (a "FAIL" line) still ends in exit 1. Usable from a 600 s tool call:
#   until sh tools/integration/lsd194Census.sh --budget 480 /tmp/cen HEAD:off; [ $? -ne 3 ]; do :; done     (one call per loop turn; each call's output is its own)
set -eu
BUDGET=${LSD194_BUDGET:-}
if [ "${1:-}" = --budget ]; then BUDGET=${2:-}; shift 2 || { echo "lsd194Census: --budget needs SECONDS" >&2; exit 2; }; fi
case "$BUDGET" in ''|0) BUDGET="" ;; *[!0-9]*) echo "lsd194Census: --budget / LSD194_BUDGET must be a positive whole number of seconds (got '$BUDGET')" >&2; exit 2 ;; esac
T=tools/integration
ROOT=$1; shift
# Final merge (always reached, including a pure-resume call with no jobs left): after the job pool drains, each shard whose parts p0..p(SPLIT-1) all exist is concatenated into r<i>.jsonl; if any shard in LSD194_SHARDS is still unmerged (a "FAIL" line above, or the call was killed before this point -- e.g. a tool timeout during xargs)
# the script prints "INCOMPLETE", exits 1 and keeps the trees even with LSD194_FINAL=1; re-invoke with the same root, the same LSD194_SPLIT and LSD194_SHARD_SEEDS to resume (a finished shard is never re-run, the merge always re-runs).
# LSD194_SHARD_SEEDS=2 (default 100, must be divisible by LSD194_SPLIT) shrinks a shard for smoke runs: LSD194_SHARDS=0 LSD194_SHARD_SEEDS=2 covers seeds 0..1.
# LSD194_SHARDS="0 1 2" runs only those 100-seed shards (default all ten); re-invoke with the same root to resume. Once every requested shard is merged the git-archive
# trees (~0.9 GB per arm) are removed (default since 2026-12-13: leftover trees filled the disk; LSD194_FINAL=0 keeps them, e.g. to add shards later without re-archiving).
SHARDS=${LSD194_SHARDS:-0 1 2 3 4 5 6 7 8 9}
# The default (no LSD194_SHARDS) is ALL ten shards = seeds 0..999 (~10+ min per arm); the briefs want seeds 0..199, i.e. LSD194_SHARDS="0 1" (shard i = seeds i*100..i*100+99). The call prints one stderr line at start with the seed range and shard count.
#   LSD194_SHARDS="0 1" sh tools/integration/lsd194Census.sh /tmp/cen HEAD:off     # seeds 0..199
RANGE=""; NSH=0; LO=""; HI=""; W=${LSD194_SHARD_SEEDS:-100}
for i in $SHARDS; do
  NSH=$((NSH + 1))
  if [ -n "$HI" ] && [ $((i * W)) = $((HI + 1)) ]; then HI=$(((i + 1) * W - 1)); else [ -z "$HI" ] || RANGE="$RANGE $LO..$HI"; LO=$((i * W)); HI=$(((i + 1) * W - 1)); fi
done
[ -z "$HI" ] || RANGE="$RANGE $LO..$HI"
echo "lsd194Census: $NSH shard(s) of $W seeds, seeds$RANGE per arm$([ -n "${LSD194_SHARDS:-}" ] || echo " (the default: all ten shards; to restrict, set LSD194_SHARDS, e.g. LSD194_SHARDS=\"0 1\" for seeds 0..199)")" >&2
mkdir -p "$ROOT"; ROOT=$(cd "$ROOT" && pwd); WS=$PWD
# resolve <tree-ish>: WORKTREE becomes a tree object of the working tree (cached in $ROOT/worktree.tree); anything else is returned unchanged.
resolve() {
  [ "$1" = WORKTREE ] || { echo "$1"; return; }
  if [ ! -s "$ROOT/worktree.tree" ]; then
    TOP=$(git rev-parse --show-toplevel); IDX=$(mktemp)
    cp "$(git rev-parse --git-path index)" "$IDX"
    GIT_INDEX_FILE=$IDX git -C "$TOP" add -A -- workspace/src workspace/tools workspace/package.json workspace/tsconfig.json
    GIT_INDEX_FILE=$IDX git -C "$TOP" write-tree > "$ROOT/worktree.tree"; rm -f "$IDX"
  fi
  cat "$ROOT/worktree.tree"
}
# outdir <arm>: <root>/<scene>-<short sha>, or <scene>-wt-<short tree sha> for WORKTREE.
outdir() {
  R=$(resolve "${1%:*}"); S=${1##*:}
  if [ "${1%:*}" = WORKTREE ]; then echo "$ROOT/$S-wt-$(git rev-parse --short "$R")"; else echo "$ROOT/$S-$(git rev-parse --short "$R")"; fi
}
: > "$ROOT/jobs"; rm -f "$ROOT/budget.skipped" "$ROOT/budget.ran" "$ROOT/fails"
for arm in "$@"; do
  REV=$(resolve "${arm%:*}"); SCENE=${arm##*:}; OUT=$(outdir "$arm")
  if [ ! -d "$OUT/tree" ]; then
    mkdir -p "$OUT/tree"
    git -C "$(git rev-parse --show-toplevel)" archive --format=tar "$REV" workspace/src workspace/tools workspace/package.json \
      workspace/tsconfig.json | tar -x -C "$OUT/tree" --strip-components=1
    cp "$WS/$T/lsd194Census.ts" "$OUT/tree/$T/lsd194Census.ts"
    ln -s "$WS/node_modules" "$OUT/tree/node_modules"
    git rev-parse "$REV" > "$OUT/commit"; git rev-parse "$REV:workspace/src" > "$OUT/src"; echo "$SCENE" > "$OUT/scene"
  fi
  for i in $SHARDS; do
    [ -s "$OUT/r$i.jsonl" ] && continue
    # LSD194_SPLIT=4 cuts a shard into 25-seed parts r<i>.p<j>.jsonl (each resumable inside one tool call), concatenated into r<i>.jsonl when complete.
    for j in $(seq 0 $((${LSD194_SPLIT:-1} - 1))); do [ -s "$OUT/r$i.p$j.jsonl" ] || echo "$OUT $i $SCENE $j" >> "$ROOT/jobs"; done
  done
done
SPLIT=${LSD194_SPLIT:-1}
SEEDS=${LSD194_SHARD_SEEDS:-100}
[ $((SEEDS % SPLIT)) = 0 ] || { echo "lsd194Census: LSD194_SHARD_SEEDS=$SEEDS is not divisible by LSD194_SPLIT=$SPLIT" >&2; exit 2; }
DEADLINE=""; [ -z "$BUDGET" ] || DEADLINE=$(($(date +%s) + BUDGET))
export SPLIT SEEDS DEADLINE ROOT
# An empty job list must skip xargs: GNU xargs still runs the command once with no arguments, exits 123, and set -e then aborted the script before the merge/cleanup below (the "final merge did not run" papercut).
[ ! -s "$ROOT/jobs" ] || xargs -P "${LSD194_CENSUS_JOBS:-4}" -L 1 sh -c 'if [ -n "$DEADLINE" ] && [ "$(date +%s)" -ge "$DEADLINE" ] && [ -e "$ROOT/budget.ran" ]; then echo "$0 r$1 p$3" >> "$ROOT/budget.skipped"; exit 0; fi; : > "$ROOT/budget.ran"; w=$((SEEDS / SPLIT)); a=$(($1 * SEEDS + $3 * w)); b=$((a + w - 1)); cd "$0/tree" && node --max-old-space-size=4096 \
  --experimental-strip-types --no-warnings tools/integration/lsd194Census.ts --seeds=$a..$b --scene="$2" \
  --out="$0/r$1.p$3.jsonl" > "$0/r$1.p$3.log" 2>&1 || { echo "FAIL $0 r$1 p$3"; echo "$0 r$1 p$3" >> "$ROOT/fails"; }' < "$ROOT/jobs"
MISSING=0
for arm in "$@"; do
  SCENE=${arm##*:}; OUT=$(outdir "$arm")
  for i in $SHARDS; do
    [ -s "$OUT/r$i.jsonl" ] && continue
    ok=1; for j in $(seq 0 $((SPLIT - 1))); do [ -s "$OUT/r$i.p$j.jsonl" ] || ok=0; done
    if [ $ok = 1 ]; then
      for j in $(seq 0 $((SPLIT - 1))); do cat "$OUT/r$i.p$j.jsonl"; done > "$OUT/r$i.jsonl.tmp" && mv "$OUT/r$i.jsonl.tmp" "$OUT/r$i.jsonl"
    else
      MISSING=$((MISSING + 1)); echo "lsd194Census: $OUT shard $i has missing parts (see $OUT/r$i.p*.log)" >&2
    fi
  done
done
if [ "$MISSING" != 0 ] && [ -s "$ROOT/budget.skipped" ] && [ ! -s "$ROOT/fails" ]; then
  echo "BUDGET: $MISSING shard(s) unmerged, $(wc -l < "$ROOT/budget.skipped" | tr -d ' ') job(s) not started; rerun the same command (same root / LSD194_SPLIT / LSD194_SHARD_SEEDS) to resume" >&2; exit 3
fi
if [ "$MISSING" != 0 ]; then echo "INCOMPLETE: $MISSING shard(s) unmerged; trees kept; re-invoke with the same root/LSD194_SPLIT/LSD194_SHARD_SEEDS to resume" >&2; exit 1; fi
if [ "${LSD194_FINAL:-1}" = 1 ]; then
  for arm in "$@"; do
    OUT=$(outdir "$arm")
    rm "$OUT/tree/node_modules"; rm -rf "$OUT/tree"
  done
  echo done > "$ROOT/DONE"
fi
