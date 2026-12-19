#!/usr/bin/env bash
# slb1: two fresh probes (offset 0 / 1 of a 2-frame step) per route over the whole release body. usage: probes.sh TAG0 TAG1   (run once on the old src, once on the new)
set -e
T0=$1; T1=$2
printf '%s\n' "charge-plr 980 1210" "sun-foe 420 640" | xargs -P2 -L1 bash -c 'T0='$T0'; T1='$T1'; lab=$0; s=$1; e=$2; sh tools/integration/slb1/scan.sh $lab $s $e 2 $T0; sh tools/integration/slb1/scan.sh $lab $((s+1)) $e 2 $T1'
printf '%s\n' "charge-foe 1476 1690" "sun-plr 1364 1580" | xargs -P2 -L1 bash -c 'T0='$T0'; T1='$T1'; lab=$0; s=$1; e=$2; sh tools/integration/slb1/scan.sh $lab $s $e 2 $T0; sh tools/integration/slb1/scan.sh $lab $((s+1)) $e 2 $T1'
