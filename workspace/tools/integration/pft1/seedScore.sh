#!/usr/bin/env bash
# pft1: score single corpus seeds on the current engine. usage: seedScore.sh OUTDIR CORPUS_DIR SEED... ; run from workspace/ ; scene on+off ; prints the scoreboard TOTAL per scene
D=$1; C=$2; shift 2; mkdir -p "$D"
for sc in on off; do
  for s in "$@"; do nice -n 10 tools/audio/aud249Rescore.sh "$C" "$D" "$s" "$sc" >/dev/null 2>"$D/$s-$sc.err" || echo "FAIL $s $sc"; done
  mkdir -p "$D/$sc"; for s in "$@"; do for f in "$D/$s-$sc".*; do ln -sf "$(realpath "$f")" "$D/$sc/$(basename "$f")"; done; done
  python3 tools/audio/soundScoreboard.py "$D/$sc" --out "$D/$sc-scoreboard.json" > "$D/$sc-scoreboard.txt"; echo "$sc: $(grep TOTAL "$D/$sc-scoreboard.txt")"
done
