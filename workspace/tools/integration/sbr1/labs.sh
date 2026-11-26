#!/usr/bin/env bash
# sbr1: the 8 Scene OFF labs around the Shell Bell KO / loss recall, ROM captures reused from the main checkout. usage: tools/integration/sbr1/labs.sh OUTDIR
cd "$(dirname "$0")/../../.."
M=/srv/pokebench/pokeemerald-factory-core/workspace/.integration/evidence
LABS="fnt2-shellbell-ko-off issue129-shellbell-ko-heal-off issue129-shellbell-ko-control-off lrm1-loss-targetfaint-off aud241c-loss-off loss-terminal-explosion-dusclops-off etp1-shellbell-off hie1-shellbell-off"
RF=(); for d in $(ls $M); do for l in $LABS; do [ -f $M/$d/$l.off.rom.json ] && RF+=(--rom-from $M/$d) && break; done; done
timeout 500 tools/integration/labCompare.sh --scene off --reuse-rom --out "$1" $LABS $(printf '%s\n' "${RF[@]}" | paste -sd' ') 2>&1 | grep -E "^SUMMARY" | cut -c1-200
