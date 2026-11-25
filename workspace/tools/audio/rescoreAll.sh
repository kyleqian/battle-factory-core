#!/usr/bin/env bash
# drv1: re-score T2 (aud249Rescore.sh, ROM-driven cadence) over every seed of an aud248 evidence dir. A whole run takes ~5 min, so split it by scene (RESCORE_SCENES="on" / "off")
# to keep each foreground call under the harness's 10-minute limit. Usage: tools/audio/rescoreAll.sh OUTDIR [FROM_DIR=.integration/evidence/t2n]
# FROM_DIR (default or relative) falls back to the main checkout's workspace/ copy when this worktree has none; neither found = one line naming both paths and the expected on.seeds / off.seeds, exit 2.
# A dir with <seed>-<scene>.snd.json files but no *.seeds gets them derived into OUTDIR/.seeds (one line says so).
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../integration/evidenceDir.sh"
D=$1; mkdir -p "$D"
if E=$(resolve_seeds_dir "${2:-}" 2>/dev/null); then SEEDS=$E; else  # no *.seeds: derive them from the dir's <seed>-<scene>.snd.json names, else the resolver's one-line error
  SEEDS=$D/.seeds; E=$(derive_seeds "${2:-}" "$SEEDS") || { resolve_seeds_dir "${2:-}" >/dev/null; exit 2; }
fi
for sc in ${RESCORE_SCENES:-off on}; do for s in $(cat "$SEEDS/$sc.seeds"); do tools/audio/aud249Rescore.sh "$E" "$D" "$s" "$sc" >/dev/null 2>"$D/$s-$sc.err" || echo "FAIL $s $sc"; done; done
