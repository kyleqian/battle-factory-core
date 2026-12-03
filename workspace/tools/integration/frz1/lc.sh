#!/usr/bin/env bash
# frz1: engine-only labCompare of one lab with a fixed engine seed, reusing the ROM capture of an earlier run (usage: lc.sh OUTNAME ENGINE_SEED SCENE LAB...; ROM captures are looked up in .integration/evidence/frz1/*/)
cd "$(dirname "$0")/../../.." || exit 2
out=$1; seed=$2; scene=$3; shift 3
ENGINE_RNG_SEED=$seed nice -n 10 tools/integration/labCompare.sh --scene "$scene" --out ".integration/evidence/frz1/$out" --reuse-rom --rom-from .integration/evidence/frz1 --rows "$@"
