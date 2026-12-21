#!/usr/bin/env bash
# labCompare: the one lab compare tool for the sound / presentation timing loop (tools/battle-lab/README.md "Lab compare").
# For each battle lab: ROM probe (hcr3mProbe.py per-frame script rows / exec flags / gAnimScriptActive + soundEventProbe.py lab SEs) and engine (b4mEngine.ts presentation commands with timing + sounds),
# written into a fresh per-run dir, then one table per lab (labCompare.py: sounds aligned as an ordered (kind, id) list, ENG - ROM per row, the ROM script label and the engine command around each row)
# and one SUMMARY line per lab (exact / offset / missing / extra, mass).
# Usage: tools/integration/labCompare.sh [--scene auto|on|off|both] [--out DIR] [--span A:B] [--kinds se,cry] [--ignore-ids 5] [--frames N] [--rows] [--no-prints] [--reuse-rom] [--rom-from DIR]... [--engine-seed N] [--match-damage [--max-seed M]] [--resume DIR] LAB.json...
#   LAB: a path or a bare lab name in tools/battle-lab/ (the engine stage reads the lab from tools/battle-lab/<name>.json). --scene auto (default) = the lab's own profile; on / off / both run the lab file in that scene.
#   --ignore-ids 5 (default) drops the menu select SE from both sides, as soundScoreboard.py; --ignore-ids '' keeps it.
#   --out DIR: default .integration/evidence/labcmp/<timestamp>/; files are DIR/<lab>.<scene>.{rom,se,eng}.json (+ .table.txt, summary.txt). An existing file is replaced, never refused (run-mgba-probe.py refuses stale outputs).
#   --reuse-rom: skip the ROM probes (engine-only re-run) when a capture of the same lab file + ROM build + probe scripts + --frames exists: DIR's own, else the newest in an earlier run
#     (.integration/evidence/labcmp/*/, the main checkout's labcmp when run from a worktree, and every --rom-from DIR: a run dir or a dir of run dirs). The reused files are copied into DIR and the source is printed.
#   The PRINTS / SUMMARY lines are in each DIR/<lab>.<scene>.table.txt and summary.txt; the console shows them once, in the closing "-- summary" block (not again under each table).
#   NOTE line (lab2): when a lab's DAMAGE line says DIFFERS hit K, summary.txt also gets "NOTE <lab>.<scene>: damage diverged at hit K: later rows are not timing evidence (try --match-damage)".
#   DAMAGE line (pcf1; per lab, after PRINTS, in DIR/damage.txt and the closing "-- damage" block, not in summary.txt): the ROM's per-hit hp deltas vs the engine's. "DAMAGE ... DIFFERS hit K" means the engine rolled different damage, so every later print / SE row is
#     shifted by the hp bar length difference (not timing evidence). --match-damage: for such a lab, search ENGINE_RNG_SEED 0..M (--max-seed M, default 63; engine-only, early-exit per seed) for the first seed whose hp changes equal the ROM's,
#     re-run the engine with it and print the table for it (hand-written APP_STAGES labs ignore the seed: reported as NOSEED). An ENGINE_RNG_SEED already in the environment is used as the starting engine run.
#   --out DIR on an existing run dir keeps summary.txt / damage.txt (tlp4): a re-run of a lab replaces only that lab's lines, so `for L in ...; do labCompare.sh --out DIR $L; done` ends with every lab's lines.
#   summary.txt / damage.txt are appended lab by lab as each lab finishes (and each lab prints one "labCompare: K done: SUMMARY ..." line), so a caller's timeout that kills the run still leaves every finished lab's lines in DIR.
#   --resume DIR: continue an interrupted pass in DIR (implies --out DIR, which must exist; summary.txt / damage.txt are kept, not truncated): a lab whose DIR/<lab>.<scene>.table.txt already has its SUMMARY line is skipped, so a long pass
#     splits over several calls (same command + --resume DIR; the closing "-- summary" block then lists every lab done so far). A table without a SUMMARY line (killed mid-lab) is redone; add --reuse-rom to reuse its ROM capture.
#   --engine-seed N (tl1): the same as env ENGINE_RNG_SEED=N (the engine run, and the start run of --match-damage, uses seed N; the env var keeps working; the option wins when both are set). To try many seeds by hand:
#     for n in 0 1 2 3; do tools/integration/labCompare.sh --engine-seed $n --reuse-rom --out DIR$n LAB; done. When --match-damage finds no seed, the DAMAGE line says which seeds it tried and repeats this hint.
#   env LABCMP_WANT_TEXT=REGEX (frz1): with --match-damage the engine seed search also requires a message matching REGEX (a ROM freeze / secondary effect is its own roll).
#   --match-procs (tlp8; with --match-damage): a seed that matches the hp changes can still differ from the ROM in a roll that changes no hp (a contact-ability proc: Static / Effect Spore status, a missed secondary effect). The search then lists up to 8
#     matching seeds, builds the table for each and keeps the one with the fewest missing + extra print / SE rows (then the least offset mass; a tie keeps the lowest seed, the plain --match-damage answer). A NOSEED line names the closest seed and
#     the first hp change that differed (damage roll vs a tick / proc that did not happen); widen with --max-seed M.
#   --engine-stderr (tlp8) / env LABCOMPARE_ENGINE_STDERR=1: pass the engine run's stderr (console.error / a debug line in src) through to this script's stderr and keep it in DIR/<lab>.<scene>.eng.stderr; default: hidden except the first 3 "Error" lines, output unchanged.
#   --no-prints: hide the print first-glyph rows and the PRINTS line (default: shown; ROM sTextPrinters[0] vs the engine's message commands).
if [ -z "${BASH_VERSION:-}" ]; then  # `sh labCompare.sh` (dash): pipefail / arrays / ${BASH_SOURCE} need bash
  command -v bash >/dev/null 2>&1 && exec bash "$0" "$@"
  echo "labCompare: needs bash; run it as tools/integration/labCompare.sh or 'bash tools/integration/labCompare.sh'" >&2; exit 2
fi
set -uo pipefail
cd "$(dirname "$0")/../.."
SCENE=auto OUT="" RESUME="" SPAN="" KINDS=se IGNORE=5 FRAMES="" ROWS="" REUSE="" NOPRINTS="" MATCHDMG="" MATCHPROCS="" MAXSEED=63 ENGSTDERR=${LABCOMPARE_ENGINE_STDERR:+1} ROMFROM=() LABS=()
while [ $# -gt 0 ]; do
  case "$1" in
    --scene) SCENE=$2; shift 2 ;;
    --out) OUT=$2; shift 2 ;;
    --resume) RESUME=$2; shift 2 ;;
    --span) SPAN=$2; shift 2 ;;
    --kinds) KINDS=$2; shift 2 ;;
    --ignore-ids) IGNORE=$2; shift 2 ;;
    --frames) FRAMES=$2; shift 2 ;;
    --rows) ROWS=1; shift ;;
    --reuse-rom) REUSE=1; shift ;;
    --no-prints) NOPRINTS=1; shift ;;
    --match-damage) MATCHDMG=1; shift ;;
    --match-procs) MATCHPROCS=1; shift ;;
    --max-seed) MAXSEED=$2; shift 2 ;;
    --engine-stderr) ENGSTDERR=1; shift ;;
    --engine-seed) case "${2:-}" in ''|*[!0-9]*) echo "labCompare: --engine-seed needs a non-negative integer (got '${2:-}')" >&2; exit 2 ;; esac; export ENGINE_RNG_SEED=$2; shift 2 ;;
    --rom-from) ROMFROM+=("$2"); shift 2 ;;
    -h|--help) sed -n '2,20p' "$0"; exit 0 ;;
    -*) echo "labCompare: unknown option $1" >&2; exit 2 ;;
    *) LABS+=("$1"); shift ;;
  esac
done
[ ${#LABS[@]} -gt 0 ] || { echo "labCompare: no lab given (see --help)" >&2; exit 2; }
case "$SCENE" in auto|on|off|both) ;; *) echo "labCompare: --scene must be auto|on|off|both" >&2; exit 2 ;; esac
if [ -n "$RESUME" ]; then
  [ -z "$OUT" ] || [ "$OUT" = "$RESUME" ] || { echo "labCompare: --resume DIR and --out DIR2 disagree" >&2; exit 2; }
  [ -d "$RESUME" ] || { echo "labCompare: --resume $RESUME: no such run dir" >&2; exit 2; }
  OUT=${RESUME%/}
fi
[ -n "$OUT" ] || OUT=".integration/evidence/labcmp/$(date +%Y%m%d-%H%M%S)"
mkdir -p "$OUT" || exit 2
MAIN_LABCMP=""
COMMON=$(git rev-parse --git-common-dir 2>/dev/null) && [ -d "$COMMON/../workspace/.integration/evidence/labcmp" ] && MAIN_LABCMP="$(cd "$COMMON/.." && pwd)/workspace/.integration/evidence/labcmp"
echo "labCompare: run dir $OUT${RESUME:+ (resuming)}"
touch "$OUT/summary.txt" "$OUT/damage.txt"
FAIL=0
sync_lines() {  # $1 table, $2 grep pattern, $3 file: append the table's matching lines the file lacks (a run killed between the table write and the appends)
  local line
  grep "$2" "$1" | while IFS= read -r line; do grep -qxF -- "$line" "$3" || printf '%s\n' "$line" >> "$3"; done
}
drop_key() {  # $1 file, $2 lab.scene key: remove that key's PRINTS / SUMMARY / DAMAGE lines (a re-run of a lab replaces its own lines; the other labs' stay)
  awk -v p="PRINTS $2:" -v s="SUMMARY $2:" -v d="DAMAGE $2:" -v n="NOTE $2:" 'index($0, p) != 1 && index($0, s) != 1 && index($0, d) != 1 && index($0, n) != 1' "$1" > "$1.tmp" && mv "$1.tmp" "$1"
}
for L in "${LABS[@]}"; do
  [ -f "$L" ] || L="tools/battle-lab/${L%.json}.json"
  [ -f "$L" ] || { echo "labCompare: no such lab: $L" >&2; FAIL=1; continue; }
  N=$(basename "$L" .json)
  if [ "$SCENE" = auto ]; then
    SCENES=$(python3 -c "import json,sys; print('on' if json.load(open(sys.argv[1]))['profile']=='battle-scene-on' else 'off')" "$L")
  elif [ "$SCENE" = both ]; then SCENES="on off"; else SCENES=$SCENE; fi
  for S in $SCENES; do
    K="$N.$S"; F="$OUT/$K"
    if [ -n "$RESUME" ] && grep -q '^SUMMARY' "$F.table.txt" 2>/dev/null; then
      sync_lines "$F.table.txt" '^\(PRINTS\|SUMMARY\)' "$OUT/summary.txt"; sync_lines "$F.table.txt" '^DAMAGE' "$OUT/damage.txt"
      echo "labCompare: $K: skipped (--resume: $F.table.txt exists)"; continue
    fi
    drop_key "$OUT/summary.txt" "$K"; drop_key "$OUT/damage.txt" "$K"
    FP="$(python3 tools/integration/labCompare.py fingerprint "$L"):f$FRAMES"
    SRC=""
    if [ -n "$REUSE" ]; then
      if [ -s "$F.rom.json" ] && [ -s "$F.se.json" ] && [ "$(cat "$F.fp" 2>/dev/null)" = "$FP" ]; then SRC="$OUT"
      else SRC=$(python3 tools/integration/labCompare.py find-rom "$K" "$FP" ${ROMFROM[@]+"${ROMFROM[@]}"} "$(dirname "$OUT")" .integration/evidence/labcmp $MAIN_LABCMP); fi
    fi
    if [ -n "$REUSE" ] && [ -z "$SRC" ]; then
      LOOKED="$OUT"; for R in ${ROMFROM[@]+"${ROMFROM[@]}"} "$(dirname "$OUT")" .integration/evidence/labcmp $MAIN_LABCMP; do LOOKED="$LOOKED, $R$([ -d "$R" ] || echo ' (not a dir)')"; done
      echo "labCompare: $K: --reuse-rom found no ROM capture with this lab file / ROM build / probe scripts / --frames; looked in: $LOOKED${MAIN_LABCMP:-, (the main checkout has no labcmp dir)}; probing the ROM instead. Fix: --rom-from DIR, DIR = a run dir or a dir of run dirs holding $K.{rom,se,fp} (e.g. another checkout's .integration/evidence/labcmp)" >&2
    fi
    if [ -n "$SRC" ]; then
      if [ "$SRC" != "$OUT" ]; then cp "$SRC/$K.rom.json" "$SRC/$K.se.json" "$SRC/$K.fp" "$OUT/" || { echo "labCompare: cannot copy ROM files from $SRC" >&2; FAIL=1; continue; }; fi
      echo "labCompare: $K: reusing ROM files $SRC/$K.{rom,se}.json (same lab, ROM build, probe scripts, --frames)"
    else
      rm -f "$F.rom.json" "$F.rom.json.log" "$F.se.json" "$F.se.json.log" "$F.fp"
      python3 tools/run-mgba-probe.py "$F.rom.json" -- python3 tools/integration/hcr3mProbe.py "$F.rom.json" "$L" --profile "$S" >/dev/null 2>&1 &
      P1=$!
      AUDIO_PROBE_EXTRA_HOOKS=BlendPalette python3 tools/run-mgba-probe.py "$F.se.json" -- python3 tools/audio/soundEventProbe.py "$F.se.json" lab "$L" --profile "$S" --fast --compact ${FRAMES:+--frames "$FRAMES"} >/dev/null 2>&1 &
      P2=$!
      wait $P1 || { echo "labCompare: ROM script probe failed: $K (see $F.rom.json.log)" >&2; FAIL=1; wait $P2; continue; }
      wait $P2 || { echo "labCompare: ROM sound probe failed: $K (see $F.se.json.log)" >&2; FAIL=1; continue; }
      echo "$FP" > "$F.fp"
    fi
    engine_table() {  # $1 = ENGINE_RNG_SEED ("" = the environment's / the lab's own)
      rm -f "$F.eng.json"
      local seed=${1:-${ENGINE_RNG_SEED-}}
      if [ -n "$ENGSTDERR" ]; then
        env ${seed:+ENGINE_RNG_SEED=$seed} node --experimental-strip-types --no-warnings tools/integration/b4mEngine.ts "$N" "$F.eng.json" --scene "$S" 2> "$F.eng.stderr" | grep -m3 Error
        cat "$F.eng.stderr" >&2
      else
        env ${seed:+ENGINE_RNG_SEED=$seed} node --experimental-strip-types --no-warnings tools/integration/b4mEngine.ts "$N" "$F.eng.json" --scene "$S" 2>&1 | grep -m3 Error
      fi
      [ -s "$F.eng.json" ] || return 1
      python3 tools/integration/labCompare.py table "$OUT" "$K" --kinds "$KINDS" --ignore-ids "$IGNORE" ${SPAN:+--span "$SPAN"} ${ROWS:+--rows} ${NOPRINTS:+--no-prints} > "$F.table.txt"
    }
    engine_table "" || { echo "labCompare: engine run failed: $K" >&2; FAIL=1; continue; }
    if [ -n "$MATCHDMG" ] && grep -q "^DAMAGE .*: DIFFERS" "$F.table.txt"; then
      python3 tools/integration/labCompare.py rom-hps "$F.rom.json" > "$F.romhps.json"
      SEEK=$(node --experimental-strip-types --no-warnings tools/integration/b4mEngine.ts "$N" - --scene "$S" --seek-damage "$F.romhps.json" --seeds "$MAXSEED" ${MATCHPROCS:+--all-seeds} ${LABCMP_WANT_TEXT:+--want-text "$LABCMP_WANT_TEXT"} 2>&1 | grep -m1 '^\(SEED\|SEEDS\|NOSEED\)')
      case "$SEEK" in
        "SEEDS "*) BEST=""; BESTSCORE=""
          for CAND in $(echo "${SEEK#SEEDS }" | tr , ' '); do
            engine_table "$CAND" || continue
            SCORE=$(awk '/^(PRINTS|SUMMARY) / { for (i = 1; i < NF; i++) { v = $(i+1); gsub(/[^0-9]/, "", v); if ($i == "missing" || $i == "extra") m += v; if ($i == "mass") s += v } } END { print m * 100000 + s }' "$F.table.txt")
            if [ -z "$BESTSCORE" ] || [ "$SCORE" -lt "$BESTSCORE" ]; then BEST=$CAND; BESTSCORE=$SCORE; fi
          done
          [ -n "$BEST" ] || { echo "labCompare: engine re-run failed for every candidate seed (${SEEK#SEEDS }): $K" >&2; FAIL=1; continue; }
          engine_table "$BEST" || { echo "labCompare: engine re-run with ENGINE_RNG_SEED=$BEST failed: $K" >&2; FAIL=1; continue; }
          echo "DAMAGE $K: --match-damage --match-procs: ENGINE_RNG_SEED=$BEST reproduces the ROM's hp changes and has the fewest missing / extra print / SE rows of the hp-matching seeds ${SEEK#SEEDS } (score $BESTSCORE = (missing + extra) * 100000 + mass); this table is the engine run with that seed (an engine-only workaround of the ROM lab's own seed)" >> "$F.table.txt" ;;
        "SEED "*) SEED=${SEEK#SEED }
          engine_table "$SEED" || { echo "labCompare: engine re-run with ENGINE_RNG_SEED=$SEED failed: $K" >&2; FAIL=1; continue; }
          echo "DAMAGE $K: --match-damage: ENGINE_RNG_SEED=$SEED reproduces the ROM's hp changes; this table is the engine run with that seed (an engine-only workaround of the ROM lab's own seed)" >> "$F.table.txt" ;;
        "NOSEED (hand-written"*) echo "DAMAGE $K: --match-damage: $SEEK" >> "$F.table.txt" ;;
        NOSEED*) echo "DAMAGE $K: --match-damage: $SEEK; tried ENGINE_RNG_SEED 0..$MAXSEED (the table above is the start run, seed ${ENGINE_RNG_SEED:-unset, the lab own seed}); hint: widen with --max-seed M, or loop by hand: for n in ...; do tools/integration/labCompare.sh --engine-seed \$n --reuse-rom --out DIR\$n $N; done" >> "$F.table.txt" ;;
        *) echo "DAMAGE $K: --match-damage: ${SEEK:-seed search failed (no output from b4mEngine.ts --seek-damage)}" >> "$F.table.txt" ;;
      esac
    fi
    grep -v '^\(PRINTS\|SUMMARY\|DAMAGE\)' "$F.table.txt" | cut -c1-300
    grep '^\(PRINTS\|SUMMARY\)' "$F.table.txt" >> "$OUT/summary.txt"
    grep '^DAMAGE' "$F.table.txt" >> "$OUT/damage.txt"
    HIT=$(sed -n 's/^DAMAGE [^:]*: DIFFERS hit \([0-9][0-9]*\).*/\1/p' "$F.table.txt" | head -1)
    if [ -n "$HIT" ]; then
      HINT=" (try --match-damage)"; [ -z "$MATCHDMG" ] || HINT=" (--match-damage found no matching seed)"
      echo "NOTE $K: damage diverged at hit $HIT: later rows are not timing evidence$HINT" >> "$OUT/summary.txt"
    fi
    echo "labCompare: $K done: $(grep -m1 '^SUMMARY' "$F.table.txt" | cut -c1-200)"
  done
done
echo "-- summary ($OUT/summary.txt)"
cat "$OUT/summary.txt"
[ -s "$OUT/damage.txt" ] && { echo "-- damage ($OUT/damage.txt)"; cut -c1-400 "$OUT/damage.txt"; }
exit $FAIL
