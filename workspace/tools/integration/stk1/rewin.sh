#!/usr/bin/env bash
# stk1: re-run the CURRENT engine against a stored t2k22 ROM probe capture and print the sound pairs. usage: rewin.sh SRC_P_DIR SEED DECISION [SPAN]   (run from workspace/; SRC_P_DIR = .../an-t2x/p/on)
set -e
SRC=$1; S=$2; DEC=$3; SPAN=${4:--40:1500}; D=.integration/evidence/stk1/re/$(basename $(dirname $(dirname $SRC)))-$S
mkdir -p $D; for k in drive snd frozen setup; do cp $SRC/$S-on.$k.json $D/; done; cp $SRC/$S-on.rom.json $D/
nice -n 10 node --experimental-strip-types --no-warnings tools/integration/soundCensusRomReplay.ts replay --seed=$S --scene=on --setup=$D/$S-on.setup.json --romdrive=$D/$S-on.drive.json --cmdtrace=1 --out=$D/$S-on.eng-cmd.json >/dev/null
python3 tools/integration/hcr3mCmp.py $D $S --decision $DEC --span $SPAN > $D/$S-d$DEC.cmp.txt
echo $D/$S-d$DEC.cmp.txt
