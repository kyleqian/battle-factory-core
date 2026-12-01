#!/usr/bin/env bash
# scf2: re-run the measured labs (ROM probe + engine) into .integration/evidence/scf2/. usage: tools/integration/scf2/labs.sh a|b   (ROM jobs: one at a time, nice 10)
set -eu
OUT=.integration/evidence/scf2
case "${1:-}" in
  a) # the confusion self-hit KO labs (fcr1 ON labs + the scf2 OFF twins); engine seeds: ON labs ENGINE_RNG_SEED=3, OFF labs the first hp-matching seed (--match-damage)
    for lab in fcr1-conf-plr-s4-off fcr1-conf-plr-s5-off fcr1-conf-plr-s7-off fcr1-conf-foe-s3-off; do
      nice -n 10 bash tools/integration/labCompare.sh --scene off --rows --match-damage --out "$OUT/a-$lab" "$lab"; done
    for lab in fcr1-conf-foe-s2-on fcr1-conf-plr-s5-on; do
      ENGINE_RNG_SEED=3 nice -n 10 bash tools/integration/labCompare.sh --scene on --rows --out "$OUT/a-$lab" "$lab"; done ;;
  b) ENGINE_RNG_SEED=0 nice -n 10 bash tools/integration/labCompare.sh --scene on --rows --out "$OUT/b-toxic" sws1-jynx-toxic-confuse-player-on ;;
  *) echo "usage: $0 a|b" >&2; exit 2 ;;
esac
