#!/usr/bin/env bash
# dgh2: the receipt windows scanned once per tag (TAG1 starts at the window start, TAG2 two frames later). usage: receipt-scans.sh TAG1 TAG2
set -e
T1=$1; T2=$2
while read -r lab s e; do
  bash tools/integration/dgh2/scan.sh $lab $s $e 4 $T1
  bash tools/integration/dgh2/scan.sh $lab $((s+2)) $((e+2)) 4 $T2
done <<'L'
hail-foe 1000 1700
dig-foe 300 1000
fly-foe 560 900
bounce-foe 300 1000
dive-foe 300 1000
L
