#!/usr/bin/env bash
# usage: tools/integration/fps1/cmd.sh [ON|OFF scene=on] ; cmdtrace replay of every T2 seed into .integration/evidence/fps1/c (needs .integration/evidence/fps1/t2 -> a rescoreAll dir)
set -u
SC=${1:-on}; T=.integration/evidence/fps1; mkdir -p $T/c
for s in $(cat .integration/evidence/t2n/$SC.seeds); do
node --experimental-strip-types --no-warnings tools/integration/soundCensusRomReplay.ts replay --seed=$s --scene=$SC --setup=$T/t2/$s-$SC.setup.json --romdrive=$T/t2/$s-$SC.drive.json --cmdtrace=1 --out=$T/c/$s-$SC.engine.json >/dev/null 2>$T/c/$s-$SC.err || echo FAIL $s
done
