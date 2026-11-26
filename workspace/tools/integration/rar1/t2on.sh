#!/usr/bin/env bash
# rar1: Scene ON T2 rescore (all ON seeds, t2n from the main checkout) + the TOTAL line. usage: tools/integration/rar1/t2on.sh OUTDIR   (~5 min; run once unedited and once with recipe.patch applied)
cd "$(dirname "$0")/../../.."
RESCORE_SCENES=on tools/audio/rescoreAll.sh "$1" /srv/pokebench/pokeemerald-factory-core/workspace/.integration/evidence/t2n >/dev/null 2>&1
python3 tools/audio/soundScoreboard.py "$1" 2>&1 | grep -E "Scene|battle-controller|move-animation|TOTAL"
