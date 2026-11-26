#!/usr/bin/env bash
# sbr1: Scene OFF T2 rescore (all 24 seeds, t2n from the main checkout) + the TOTAL line. usage: tools/integration/sbr1/t2sub.sh OUTDIR   (~2.5 min; run once unedited and once with recipe.patch applied)
cd "$(dirname "$0")/../../.."
RESCORE_SCENES=off tools/audio/rescoreAll.sh "$1" /srv/pokebench/pokeemerald-factory-core/workspace/.integration/evidence/t2n >/dev/null 2>&1
python3 tools/audio/soundScoreboard.py "$1" 2>&1 | grep -E "Scene|battle-controller|TOTAL"
