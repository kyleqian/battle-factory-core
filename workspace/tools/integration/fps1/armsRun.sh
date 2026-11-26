#!/usr/bin/env bash
# usage: tools/integration/fps1/armsRun.sh OUTDIR   cmdtrace replay of T2 ON s1415 + s310 with the CURRENT engine, next to the ROM captures (fpi1/p/on, ROM files do not depend on the engine), then arms.py per seed
set -u
O=$1; mkdir -p $O; T=.integration/evidence/fps1; R=.integration/evidence/fpi1/p/on
for s in 1415 310; do
  for k in drive snd frozen setup rom; do cp $R/$s-on.$k.json $O/; done
  node --experimental-strip-types --no-warnings tools/integration/soundCensusRomReplay.ts replay --seed=$s --scene=on --setup=$T/t2/$s-on.setup.json --romdrive=$O/$s-on.drive.json --cmdtrace=1 --out=$O/$s-on.eng-cmd.json >/dev/null 2>$O/$s.err || echo FAIL $s
  python3 tools/integration/fps1/arms.py $O $s ${2:-5}
done
