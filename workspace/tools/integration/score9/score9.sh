#!/usr/bin/env bash
# tl1 score9: score the T2 corpora (t2 .. t2s, t2p, t2r, t2q, t2n, t2o, t2m, t2l, t2j, t2i) on a frozen snapshot of the tree, detached, one command.
#   score9.sh NAME [on|off|both] [--corpora t2,t2x,...] [--base-json FILE | --base NAME] [--fresh] [--tree REF | --live]   start (returns at once; both = ON and OFF queues side by side)
#   score9.sh --wait NAME [SECONDS] [--base-json FILE | --base NAME]   poll (<= 540 s): exit 0 done, 1 failed / dead, 2 still running (call it again); on done / failed prints the mass table (with a base: the delta table)
#   score9.sh --status NAME              non-blocking (returns at once, exit 0; 1 = unknown NAME): state, driver alive/dead, per-cell done / running / FAILED / DEAD / pending;  score9.sh --table NAME [--base-json FILE | --base NAME]  re-render the totals table (a cell still running under a live driver shows "running", not FAILED)
#   score9.sh --stop NAME                stop that run: SIGTERM (then SIGKILL after 10 s) to the process group of the driver pid recorded in OUT/driver.pid (the driver, its cell jobs and their children share it; no pattern kill; refused if the pid is not that run's `--drive NAME`), in-flight cells -> "stopped (was ...)", OUT/state = "stopped <time>" so --status / --wait say so; a finished run is left alone. Re-running the same NAME resumes (finished cells are kept).
#   --wait / --status also print one "cells: N of M done" line (M = the planned corpora x scenes, plus any cell with a status file) right after the cell grid; --status keeps its older "cells: N done, ... (of M); driver ..." line as well.
#   score9.sh is not the diff tool: tools/integration/score9/segdiff.py RUN_A RUN_B [--corpora t2,t2d,...] [--scene on|off|both] [--top N] [--min-delta K] [--json] diffs two FINISHED runs (a run dir or a NAME as --base) per (corpus, scene):
#     the cell's mass A -> B (delta = B - A, + = B worse) and the top-N windows (seed, segment menuK / resK, mass A -> B, delta, the first differing ROM row) ranked by |delta|; a cell missing / not done in one run is a message. Reads OUT/cells and OUT/<scene>/<corpus>-<scene>/<seed>-<scene>.{engine,drive,snd}.json only (no scoring, no ROM).
# --base NAME = .integration/evidence/score9/NAME/totals.json (this tree first, then the main checkout's); without a base flag, --wait reuses the base the run was started with.
# SNAPSHOT (sc9t): at start the scored code is frozen into OUT/snapshot/ (git archive of src/ tools/audio tools/integration tools/soak minus fixtures/ + package.json tsconfig.json, ~70 MB; node_modules and reference/ are symlinked, corpora are
#   never copied) and every cell runs there, so editing src/ or committing while the run goes cannot leak in. --tree REF picks the code: a commit-ish, a worktree PATH (its HEAD commit, via git -C PATH rev-parse HEAD; uncommitted edits there are not scored), or WORKTREE (the default: HEAD plus the uncommitted / untracked changes of those
#   paths, taken through a temporary index; the real index and HEAD are untouched). --live restores the old behaviour (score the live tree in place). The snapshot dir is deleted when the run finishes; OUT/snapshot.json (the manifest:
#   ref, mode, commit, id = hash of the snapshotted subtree ids, diffSha256 of the uncommitted part) stays, is copied into totals.json ("snapshot"), and "tree=" in OUT/args. Re-running a NAME whose finished cells were scored on a different
#   id is refused (cells would mix code states) unless --fresh.
# Output: .integration/evidence/score9/NAME/ (made if missing; ON / OFF scored in on/ and off/, so queues never share a temp name):
#   status (state line), cells/<corpus>-<scene>.status, <scene>/<corpus>-<scene>-scoreboard.{txt,json}, totals.json, totals.md, driver.log
# Corpora are read from the MAIN checkout's .integration/evidence (absolute paths into tools/integration/t2u1/score.sh). HELD-OUT SWITCH: env SCORE9_HELDOUT=t2h (DEFAULT since the t2g1 swap, 2026-12-07) | t2q | t2r (the two older modes stay so old runs and old commands still work). The held-out corpus prints totals only and stays out of the tuning sums.
#   t2h mode (default): T2H (t2h1, 40 seeds, group heldx) is THE held-out set: in no default list (score it with --corpora t2h), totals only, in no tuning sum; T2R (23) and T2Q (16, group tune) are TUNING corpora in the default list and in the tuning sums (the default list is the t2q-mode list).
#   t2r mode (older): T2R held out (since 2026-12-01; 23 seeds per scene: 11 of t2r1 + 12 of t2r2), T2Q (16 seeds, drawn 2026-12-02) RESERVED: totals only, not in the tuning sums, and NOT in the default corpus list (add it with --corpora ...,t2q);
#   t2q mode (older): T2Q held out (default list has all twelve corpora), T2R a TUNING corpus (23 seeds) inside both tuning sums.
#   The mode is stored in OUT/args, so --table / --wait re-render a run the way it was started. T2P (t2p1, seed 7640 split off T2R) is a one-seed TUNING corpus.
#   T2N (key t2n, dir t2n1/corpus, drawn 2026-12-04 by t2n1/{drawSeeds.py,runq.sh}): a TUNING corpus; its seed count is the line count of its on.seeds / off.seeds; default in t2q mode, in t2r mode only via --corpora; the tuning sums stay as they were and a third sum "incl. T2P + T2N" appears when T2N is scored.
#   T2O (key t2o, dir t2o1/corpus, drawn 2026-12-04 by t2o1/{drawSeeds.py,runq.sh}, random.Random(20261210)): a second fresh TUNING corpus, same rules as T2N (default in t2q mode; seed count = its seeds-file line count); a fourth sum "incl. T2P + T2N + T2O" appears when T2O is scored.
#   T2M (key t2m, dir t2m1/corpus, drawn 2026-12-05 by t2m1/{drawSeeds.py,runq.sh}, random.Random(20261211)): a third fresh TUNING corpus, same rules (default in t2q mode; seed count = its seeds-file line count); a fifth sum "incl. T2P + T2N + T2O + T2M" appears when T2M is scored.
#   T2L (key t2l, dir t2l1/corpus, drawn 2026-12-05 by t2l1/{drawSeeds.py,runq.sh}, random.Random(20261212)): a fourth fresh TUNING corpus, same rules (default in t2q mode; seed count = its seeds-file line count); a sixth sum "incl. T2P + T2N + T2O + T2M + T2L" appears when T2L is scored.
#   CORPUS REGISTRY (t2i1): the corpus keys, dirs, expected seed counts and groups live in tools/integration/score9/corpora.tsv (read by corpora.py); a new draw is ONE appended `fresh` line there.
#   T2I (key t2i, dir t2i1/corpus, drawn 2026-12-06 by t2i1/{drawSeeds.py,runq.sh}, random.Random(20261214)): a sixth fresh TUNING corpus, same rules; an eighth sum appears when T2I is scored.
#   T2H (key t2h, dir t2h1/corpus, drawn 2026-12-06 by t2h1/{drawSeeds.py,runq.sh}, random.Random(20261215)): a second HELD-OUT corpus (group heldx): in no default list (only via --corpora t2h), totals only, in no tuning sum, in both modes; seed count = its seeds-file line count.
#   T2J (key t2j, dir t2j1/corpus, drawn 2026-12-05 by t2j1/{drawSeeds.py,runq.sh}, random.Random(20261213)): a fifth fresh TUNING corpus, same rules (default in t2q mode; seed count = its seeds-file line count); a seventh sum "incl. T2P + T2N + T2O + T2M + T2L + T2J" appears when T2J is scored.
# A finished cell is skipped on a re-run of the same NAME (--fresh redoes everything); a cell FAILS when a seed dropped (aligned count != 25 / 24 for T2, 1 for T2P, 23 for T2R, 16 for T2Q, 12 elsewhere) or a replay failed.
set -u
SELF=$(realpath "${BASH_SOURCE[0]}"); W=$(cd "$(dirname "$SELF")/../../.." && pwd); cd "$W" || exit 2
alive() { kill -0 "$(cat "$1" 2>/dev/null || echo 999999999)" 2>/dev/null; }
HERE=tools/integration/score9
HELDOUT=${SCORE9_HELDOUT:-t2h}; HELDOUT=${HELDOUT,,}
case $HELDOUT in t2h|t2r|t2q) ;; *) echo "SCORE9_HELDOUT must be t2h (default), t2q or t2r (got $HELDOUT)" >&2; exit 2 ;; esac
# corpus registry: tools/integration/score9/corpora.tsv (pure bash here; every driver / scene / cell re-reads it, a python start per level raced the status test)
declare -A DIR EXP; ALL=""
while IFS=$'\t' read -r k d e g; do
  case $k in ""|\#*) continue ;; esac
  DIR[$k]=$d; EXP[$k]=$e
  case $g in base|one|main) ALL=${ALL:+$ALL,}$k ;; tune|fresh) [ "$HELDOUT" != t2r ] && ALL=${ALL:+$ALL,}$k ;; esac
done < "$HERE/corpora.tsv"
M=${SCORE9_EVIDENCE:-}
if [ -z "$M" ]; then M=$(git rev-parse --path-format=absolute --git-common-dir 2>/dev/null); M=${M%/.git}/workspace/.integration/evidence; fi
[ -d "$M/t2n" ] || M=/srv/pokebench/pokeemerald-factory-core/workspace/.integration/evidence
expect() { local e=${EXP[$1]}; case $e in seeds) grep -c . "$M/${DIR[$1]}/$2.seeds" 2>/dev/null || echo 28 ;; */*) [ "$2" = on ] && echo "${e%/*}" || echo "${e#*/}" ;; *) echo "$e" ;; esac; }
out() { echo ".integration/evidence/score9/$1"; }
SNAP_PATHS="src tools/audio tools/integration tools/soak package.json tsconfig.json"
resolve_base() {  # NAME -> absolute totals.json of an earlier run (this tree's evidence first, then the main checkout's)
  local d; for d in "$W/.integration/evidence/score9/$1" "$M/score9/$1"; do [ -f "$d/totals.json" ] && { echo "$d/totals.json"; return 0; }; done
  echo "score9: --base $1: no totals.json in .integration/evidence/score9/$1 (this tree) or $M/score9/$1" >&2; return 2
}
xlat_base() {  # rewrite "$@" into array XARGS, turning --base NAME into --base-json FILE
  XARGS=(); while [ $# -gt 0 ]; do
    case $1 in --base) local b; b=$(resolve_base "${2:?}") || exit 2; XARGS+=(--base-json "$b"); shift 2 ;; *) XARGS+=("$1"); shift ;; esac
  done
}
# snap_resolve REF: sets MODE-independent identity vars COMMIT, ID, SRC_TREE, DIFF and ROOT_TREE (the tree object to archive); WORKTREE = HEAD + uncommitted / untracked changes of SNAP_PATHS via a temporary index.
snap_resolve() {
  local ref=$1 idx p pp=""
  TOP=$(git rev-parse --show-toplevel) || return 2; PRE=$(git rev-parse --show-prefix)
  if [ "$ref" = WORKTREE ]; then
    for p in $SNAP_PATHS; do [ -e "$W/$p" ] && pp="$pp $PRE$p"; done
    COMMIT=$(git rev-parse HEAD); idx=$(mktemp); cp "$(git rev-parse --path-format=absolute --git-path index)" "$idx"
    GIT_INDEX_FILE=$idx git -C "$TOP" add -A -- $pp || { rm -f "$idx"; return 2; }
    ROOT_TREE=$(GIT_INDEX_FILE=$idx git -C "$TOP" write-tree); DIFF=$(GIT_INDEX_FILE=$idx git -C "$TOP" diff --cached --binary HEAD -- $pp | sha256sum | cut -c1-16); rm -f "$idx"
    [ "$DIFF" = "$(printf '' | sha256sum | cut -c1-16)" ] && DIFF=none
  else
    if [ -d "$ref" ]; then  # a worktree path: its committed HEAD (uncommitted edits there are not included)
      ref=$(git -C "$ref" rev-parse HEAD 2>/dev/null) || { echo "score9: --tree $1: a directory but not a git worktree (git -C rev-parse HEAD failed)" >&2; return 2; }
    fi
    COMMIT=$(git rev-parse --verify --quiet "$ref^{commit}") || { echo "score9: --tree $ref: not a commit-ish, worktree path or WORKTREE" >&2; return 2; }
    ROOT_TREE=$(git rev-parse "$COMMIT^{tree}"); DIFF=none
  fi
  pp=""; for p in $SNAP_PATHS; do git -C "$TOP" cat-file -e "$ROOT_TREE:$PRE$p" 2>/dev/null && pp="$pp $PRE$p"; done  # only paths the tree really holds
  SNAP_PP=$pp
  ID=$(git -C "$TOP" ls-tree "$ROOT_TREE" -- $pp | git hash-object --stdin | cut -c1-16)
  SRC_TREE=$(git -C "$TOP" rev-parse "$ROOT_TREE:${PRE}src")
}
snap_extract() {  # DIR: extract the snapshot of ROOT_TREE into DIR (fixtures excluded; node_modules / reference symlinked)
  local dir=$1 pp=$SNAP_PP n=0
  [ -z "$PRE" ] || n=$(echo "${PRE%/}" | awk -F/ '{print NF}')
  rm -rf "$dir"; mkdir -p "$dir"
  git -C "$TOP" archive --format=tar "$ROOT_TREE" -- $pp ":(exclude)${PRE}tools/integration/fixtures" | tar -x -C "$dir" --strip-components="$n" || return 2
  ln -s "$W/node_modules" "$dir/node_modules"; [ -e "$W/reference" ] && ln -s "$(readlink -f "$W/reference")" "$dir/reference"
  return 0
}
snap_drop() { rm -f "$1/node_modules" "$1/reference"; rm -rf "$1"; }

case "${1:-}" in
--wait)
  O=$(out "${2:?NAME}"); N=$2; shift 2; T=540; xlat_base "$@"; set -- "${XARGS[@]}"; WB=()
  while [ $# -gt 0 ]; do case $1 in --base-json) [ -f "${2:?}" ] || { echo "base json not found: $2" >&2; exit 2; }; WB=(--base-json "$2"); shift 2 ;; *[!0-9]*) echo "unknown arg $1" >&2; exit 2 ;; *) T=$1; shift ;; esac; done
  [ ${#WB[@]} = 0 ] && { b=$(sed -n 's/.* base=\([^ ]*\) .*/\1/p' "$O/args" 2>/dev/null); [ -n "$b" ] && [ "$b" != none ] && [ -f "$b" ] && WB=(--base-json "$b"); }
  [ "$T" -gt 540 ] && T=540
  prog() { python3 $HERE/table.py status "$O"; python3 $HERE/table.py progress "$O"; }
  show() { prog; echo; SCORE9_HELDOUT=${SCORE9_HELDOUT:-} python3 $HERE/table.py final "$O" "${WB[@]}" 2>&1 | grep -v '^$' | head -200; python3 $HERE/table.py manifest "$O"; }
  end=$((SECONDS + T))
  while :; do
    s=$(cat "$O/state" 2>/dev/null || echo none)
    case $s in
      done) show; echo "SCORE9 DONE: $O/totals.md"; exit 0 ;;
      failed*) show; echo "SCORE9 FAILED ($s): see $O/driver.log and the FAILED cells above"; exit 1 ;;
      stopped*) show; echo "SCORE9 STOPPED ($s): stopped with --stop; re-run the same command to resume (finished cells are kept)"; exit 1 ;;
      none) echo "SCORE9: no run named $N ($O/state missing)"; exit 1 ;;
    esac
    if ! alive "$O/driver.pid"; then prog; echo "SCORE9 DEAD: the driver exited without finishing (re-run the same command to resume; finished cells are kept)"; exit 1; fi
    [ $SECONDS -ge $end ] && { prog; echo "SCORE9 still running; call --wait $N again"; exit 2; }
    sleep "${SCORE9_POLL:-15}"
  done ;;
--status)  # non-blocking, exits at once: 0 for an existing run (even dead / failed: read the "driver" and "state" lines), 1 for an unknown NAME
  O=$(out "${2:?NAME}"); [ -f "$O/state" ] || { echo "SCORE9: no run named $2 ($O/state missing)"; exit 1; }
  if alive "$O/driver.pid"; then D=alive; else D=dead; fi
  echo "score9 $2: state=$(cat "$O/state") driver=$D"; python3 $HERE/table.py status "$O" --driver $D; python3 $HERE/table.py progress "$O"; python3 $HERE/table.py manifest "$O"; exit 0 ;;
--table) O=$(out "${2:?NAME}"); shift 2; xlat_base "$@"; if alive "$O/driver.pid"; then D=alive; else D=dead; fi
  SCORE9_HELDOUT=${SCORE9_HELDOUT:-} python3 $HERE/table.py final "$O" "${XARGS[@]}" --driver $D; exit $? ;;
--stop)  # stop the run's driver and everything it started, by the recorded pid / its process group
  N=${2:?NAME}; O=$(out "$N"); [ -f "$O/state" ] || { echo "SCORE9: no run named $N ($O/state missing)"; exit 1; }
  s=$(cat "$O/state"); case $s in done|failed*|stopped*) echo "score9 $N: already finished (state=$s); nothing to stop"; exit 0 ;; esac
  dp=$(cat "$O/driver.pid" 2>/dev/null || echo 0)
  if alive "$O/driver.pid"; then
    cl=$(tr '\0' ' ' < "/proc/$dp/cmdline" 2>/dev/null)
    case $cl in *"--drive $N "*) ;; *) echo "score9 $N: pid $dp is not this run's driver ('${cl:0:80}'); not touching it (stale driver.pid)" >&2; exit 1 ;; esac
    pg=$(ps -o pgid= -p "$dp" 2>/dev/null | tr -d ' ')
    if [ "$pg" = "$dp" ]; then
      grp() { ps -eo pgid=,stat= 2>/dev/null | awk -v g="$dp" '$1 == g && $2 !~ /^Z/ {n++} END {exit !n}'; }  # live (non-zombie) members of the group
      kill -TERM -- "-$dp" 2>/dev/null; for _ in $(seq 50); do grp || break; sleep 0.2; done
      grp && { kill -KILL -- "-$dp" 2>/dev/null; sleep 0.3; }
    else  # not its own group leader (started some other way): walk the driver's children
      all=$dp; new=$dp; while [ -n "$new" ]; do nx=""; for q in $new; do nx="$nx $(ps -o pid= --ppid "$q" 2>/dev/null)"; done; new=$(echo $nx); all="$all $new"; done
      kill -TERM $all 2>/dev/null; sleep 2; kill -KILL $all 2>/dev/null
    fi
    case $(ps -o stat= -p "$dp" 2>/dev/null) in ""|Z*) ;; *) echo "score9 $N: driver pid $dp survived SIGKILL" >&2; exit 1 ;; esac
    how="driver pid $dp and its process group stopped"
  else how="driver already gone (pid $dp)"; fi
  for f in "$O"/cells/*.status; do [ -f "$f" ] && grep -q '^running' "$f" && echo "stopped (was $(cat "$f"))" > "$f"; done
  echo "stopped $(date -u +%FT%TZ)" > "$O/state"; echo "$(date -u +%FT%TZ) stopped by --stop" >> "$O/driver.log"; snap_drop "$O/snapshot"
  echo "score9 $N stopped ($how)"; exit 0 ;;
--cell)  # internal: --cell NAME SCENE CORPUS FRESH
  O=$(out "$2"); sc=$3; c=$4; cs=$O/cells/$c-$sc.status; mkdir -p "$O/$sc" "$O/cells"
  if [ "$5" != 1 ] && grep -q '^done' "$cs" 2>/dev/null; then exit 0; fi
  echo "running since $(date -u +%H:%M:%SZ)" > "$cs"
  SD=$W; [ -d "$O/snapshot/src" ] && SD=$W/$O/snapshot  # a frozen snapshot of the scored code, else the live tree (--live)
  ( cd "$SD" && T2U1_OUT=$W/$O/$sc bash tools/integration/t2u1/score.sh "$c" "$sc" "$M/${DIR[$c]}" ) > "$O/$sc/$c-$sc.run.log" 2>&1
  n=$(grep -c '^FAIL ' "$O/$sc/$c-$sc.run.log"); tot=$(grep -m1 '^TOTAL' "$O/$sc/$c-$sc-scoreboard.txt" 2>/dev/null)
  al=$(grep -m1 "aligned seeds" "$O/$sc/$c-$sc-scoreboard.txt" 2>/dev/null | sed -E 's/^== Scene [A-Z]+: ([0-9]+) aligned.*/\1/'); al=${al:-0}; ex=$(expect "$c" "$sc")
  if [ -z "$tot" ]; then echo "FAILED no TOTAL line (see $c-$sc.run.log)" > "$cs"
  elif [ "$n" != 0 ]; then echo "FAILED $n seed replays failed ($(grep '^FAIL ' "$O/$sc/$c-$sc.run.log" | tr '\n' ';'))" > "$cs"
  elif [ "$al" != "$ex" ]; then echo "FAILED seeds aligned $al, expected $ex (a seed dropped); $tot" > "$cs"
  else echo "done aligned=$al/$ex $tot" > "$cs"; fi
  exit 0 ;;
--scene)  # internal: --scene NAME SCENE CORPORA FRESH
  for c in ${4//,/ }; do bash "$SELF" --cell "$2" "$3" "$c" "$5"; done; exit 0 ;;
--drive)  # internal: --drive NAME SCENES CORPORA FRESH BASEJSON
  O=$(out "$2"); pids=()
  for sc in ${3//,/ }; do bash "$SELF" --scene "$2" "$sc" "$4" "$5" > "$O/$sc.queue.log" 2>&1 & pids+=($!); done
  wait "${pids[@]}"
  if python3 $HERE/table.py final "$O" ${6:+--base-json "$6"} > "$O/final.log" 2>&1; then echo done > "$O/state"; else echo "failed: a cell FAILED or is missing" > "$O/state"; fi
  snap_drop "$O/snapshot"; cat "$O/final.log"; exit 0 ;;
-*) sed -n '2,15p' "$0"; exit 2 ;;
esac

NAME=${1:?usage: score9.sh NAME [on|off|both] [--corpora t2,t2x,...] [--base-json FILE | --base NAME] [--fresh] [--tree REF | --live]}; shift
SC=both; [ "${1:-}" ] && case $1 in on|off|both) SC=$1; shift ;; esac
CORP=$ALL; BASE=""; FRESH=0; TREE=WORKTREE; LIVE=0; TREE_SET=0
while [ $# -gt 0 ]; do case $1 in
  --corpora) CORP=${2:?}; shift 2 ;; --base-json) BASE=${2:?}; shift 2 ;; --base) BASE=$(resolve_base "${2:?}") || exit 2; shift 2 ;; --fresh) FRESH=1; shift ;;
  --tree) TREE=${2:?}; TREE_SET=1; shift 2 ;; --live) LIVE=1; shift ;; *) echo "unknown arg $1" >&2; exit 2 ;;
esac; done
[ $LIVE = 1 ] && [ $TREE_SET = 1 ] && { echo "--live and --tree are exclusive" >&2; exit 2; }
CORP=${CORP,,}; for c in ${CORP//,/ }; do [ -n "${DIR[$c]:-}" ] || { echo "unknown corpus $c (one of $ALL)" >&2; exit 2; }; [ -d "$M/${DIR[$c]}" ] || { echo "corpus dir missing: $M/${DIR[$c]}" >&2; exit 2; }; done
[ -z "$BASE" ] || { [ -f "$BASE" ] && BASE=$(realpath "$BASE") || { echo "base json not found: $BASE" >&2; exit 2; }; }
O=$(out "$NAME"); mkdir -p "$O/cells"
if alive "$O/driver.pid"; then echo "score9 $NAME is already running (pid $(cat "$O/driver.pid")); use --wait $NAME" >&2; exit 2; fi
# identity of the code to score; refuse to mix code states across a resume
MODE=snapshot; [ $LIVE = 1 ] && { MODE=live; TREE=WORKTREE; }
snap_resolve "$TREE" || exit 2
OLDID=$(python3 $HERE/table.py manifest "$O" --field id 2>/dev/null); OLDMODE=$(python3 $HERE/table.py manifest "$O" --field mode 2>/dev/null)
if [ $FRESH != 1 ] && [ -n "$OLDID" ] && [ "$OLDMODE:$OLDID" != "$MODE:$ID" ] && grep -qs '^done' "$O"/cells/*.status; then
  echo "score9 $NAME: its finished cells were scored on a different code state ($OLDMODE id $OLDID, now $MODE id $ID); re-running would mix them. Use --fresh, a new NAME, or --tree <the earlier commit>." >&2; exit 2
fi
[ $FRESH = 1 ] && rm -rf "$O/cells" "$O/on" "$O/off" "$O/state" && mkdir -p "$O/cells"
rm -f "$O/state" "$O/totals.json" "$O/totals.md"; snap_drop "$O/snapshot"
if [ $MODE = snapshot ]; then snap_extract "$O/snapshot" || { echo "score9: snapshot extraction failed" >&2; exit 2; }; fi
SCORE9_M_REF=$TREE SCORE9_M_MODE=$MODE SCORE9_M_COMMIT=$COMMIT SCORE9_M_ID=$ID SCORE9_M_SRC=$SRC_TREE SCORE9_M_DIFF=$DIFF python3 $HERE/table.py manifest "$O" --write
echo running > "$O/state"
SCENES=$SC; [ "$SC" = both ] && SCENES=on,off
echo "heldout=$HELDOUT corpora=$CORP scenes=$SCENES base=${BASE:-none} evidence=$M tree=$TREE mode=$MODE commit=$COMMIT id=$ID diff=$DIFF started=$(date -u +%FT%TZ)" > "$O/args"
nohup setsid bash "$SELF" --drive "$NAME" "$SCENES" "$CORP" "$FRESH" "$BASE" > "$O/driver.log" 2>&1 < /dev/null &
echo $! > "$O/driver.pid"
echo "score9 $NAME started (pid $!, corpora $CORP, scenes $SCENES, $MODE of $TREE: commit ${COMMIT:0:9} id $ID diff $DIFF); poll with: tools/integration/score9/score9.sh --wait $NAME"
