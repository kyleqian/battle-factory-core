#!/usr/bin/env bash
# ibl1: engine-only re-run of a t2k4 probe (ROM capture reused): engCmp.sh DIR SEED SCENE DECISION [SPAN]  (DIR holds SEED-on.{drive,setup,frozen,rom}.json; writes DIR/SEED-d<dec>.cmp.txt)
set -e
D=$1; S=$2; SC=$3; DEC=$4; SPAN=${5:--40:6000}
nice -n 10 node --experimental-strip-types --no-warnings tools/integration/soundCensusRomReplay.ts replay --seed=$S --scene=$SC --setup=$D/$S-on.setup.json --romdrive=$D/$S-on.drive.json --cmdtrace=1 --out=$D/$S-on.eng-cmd.json >/dev/null
python3 tools/integration/hcr3mCmp.py $D $S --decision $DEC --span $SPAN > $D/$S-d$DEC.cmp.txt
wc -l $D/$S-d$DEC.cmp.txt
