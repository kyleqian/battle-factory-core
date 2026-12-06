#!/usr/bin/env bash
# t2i1: one foreground chunk of the ON + OFF capture queues (runq.sh each, side by side, wait for both). usage: chunk.sh [CUTOFF_SECONDS=240]
# Pauses (starts nothing) while more than 4 other ROM / mGBA python jobs run (ps count of run-mgba-probe.py processes not working in this corpus dir).
CUT=${1:-240}
busy=$(ps -eo cmd | grep "run-mgba-probe.py" | grep -v grep | grep -vc "t2i1/corpus")
echo "other ROM jobs: $busy"; [ "$busy" -gt 4 ] && { echo "busy, pausing"; exit 0; }
export T2I_DIR=.integration/evidence/t2i1/corpus
bash tools/integration/t2i1/runq.sh on "$CUT" & bash tools/integration/t2i1/runq.sh off "$CUT" & wait
wc -l $T2I_DIR/on.seeds $T2I_DIR/off.seeds
