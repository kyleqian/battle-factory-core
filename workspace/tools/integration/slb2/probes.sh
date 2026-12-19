#!/usr/bin/env bash
# slb2: two fresh probes (offset 0 / 1 of a 2-frame step) per route over the body's head window (SetSolarBeamBg's fade). usage: probes.sh TAG0 TAG1   (run once on the old src, once on the new)
set -e
T0=$1; T1=$2
printf '%s\n' "charge-plr 936 1000" "charge-foe 1420 1484" "sun-plr 1320 1384" "sun-foe 380 470" | xargs -P2 -L1 bash -c 'T0='$T0'; T1='$T1'; lab=$0; s=$1; e=$2; sh tools/integration/slb2/scan.sh $lab $s $e 2 $T0; sh tools/integration/slb2/scan.sh $lab $((s+1)) $e 2 $T1'
