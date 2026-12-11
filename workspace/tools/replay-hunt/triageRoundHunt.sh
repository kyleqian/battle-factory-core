#!/usr/bin/env bash
# Night triage of a round-hunt day: classify every DIFFER round, re-drive them (cap-shaped ones with raised caps), write triage.md / triage.json.
# Usage (any cwd): tools/replay-hunt/triageRoundHunt.sh DAYDIR [--out DIR] [--jobs 3] [--frame-budget 260000] [--drive-frames 260000]
#                  [--timeout 2400] [--budget-min N] [--only SEED]... [--redo-errors] [--force] [--dry-run]
# DAYDIR = .integration/evidence/round-hunt/YYYYMMDD (read only). Default --out = DAYDIR's parent + "-triage"/YYYYMMDD (.integration/evidence/round-hunt-triage/YYYYMMDD
# next to the round-hunt dir, wherever this runs, so a pinned worktree's day dir keeps its triage beside it).
# Re-drives run `nice -n 10 timeout`, at most --jobs at once (never more than 3 on the shared box). Resumable: rounds with a results/SEED.json are skipped.
# docs/parity-mac/round-replay.md, "Night triage tool".
set -uo pipefail
here=$(cd "$(dirname "$0")" && pwd)
cd "$here/../.." || exit 2
exec nice -n 10 python3 "$here/triageRoundHunt.py" "$@"
