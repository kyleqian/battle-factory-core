#!/usr/bin/env bash
# rar1: the Roar / Whirlwind drag labs (ON, plus the OFF etp1 / subp1m ones with a ROM capture), ROM captures reused. usage: tools/integration/rar1/labs.sh OUTDIR
cd "$(dirname "$0")/../../.."
M=.integration/evidence
LABS="cry1-roar-jynx-player-on cry1-roar-pidgey-opp-on cry1-roar-pidgey-player-on etp1-roar-on etp1-whirlwind-on etp1-roar-off etp1-whirlwind-off subp1m-roar-on subp1m-roar-off mechanic-roar-opponent-houndour-player-onix mechanic-roar-player-houndour-opponent-onix mechanic-whirlwind-opponent-butterfree-player-onix mechanic-whirlwind-player-butterfree-opponent-onix prep11-roar-alt-vaporeon prep11-whirlwind-alt-beautifly issue84-whirlwind-opponent-recall-off"
RF=(); for d in $M/snr1/lab-base $M/etp1/a $M/etp1/i $M/etp1/j $M/etp1/k $M/lpa1/labs-base; do RF+=(--rom-from $d); done
timeout 550 tools/integration/labCompare.sh --scene auto --match-damage --reuse-rom --out "$1" $LABS "${RF[@]}" 2>&1 | grep -E "^SUMMARY|rror|missing rom" | cut -c1-220
