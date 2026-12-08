#!/usr/bin/env bash
# t2e1: one foreground chunk of the ON + OFF capture queues (runq.sh each, side by side, wait for both). usage: chunk.sh [CUTOFF_SECONDS=240] [SCENES="on off"]  (two scene words = two queues; "on on" runs two ON queues on different seeds, the per-seed lock dir keeps them apart, to catch ON up when OFF is ahead)
# Pauses (starts nothing) while more than 5 other ROM / mGBA python jobs run (ps count of run-mgba-probe.py processes not working in this corpus dir).
CUT=${1:-240}; SCS=${2:-"on off"}
busy=$(ps -eo cmd | grep "run-mgba-probe.py" | grep -v grep | grep -vc "t2e1/corpus")
echo "other ROM jobs: $busy"; [ "$busy" -gt 5 ] && { echo "busy, pausing"; exit 0; }
export T2E_DIR=.integration/evidence/t2e1/corpus
for sc in $SCS; do bash tools/integration/t2e1/runq.sh "$sc" "$CUT" & sleep 2; done; wait
wc -l $T2E_DIR/on.seeds $T2E_DIR/off.seeds
