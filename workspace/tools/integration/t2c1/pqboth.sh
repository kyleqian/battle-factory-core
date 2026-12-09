#!/usr/bin/env bash
# t2c1: the two probe queues q1.txt / q2.txt (pq.sh) side by side for CUT seconds; pauses while > 5 other ROM / mGBA python jobs run. usage: pqboth.sh [CUT=420]
CUT=${1:-420}; E=.integration/evidence/t2c1
busy=$(ps -eo cmd | grep "run-mgba-probe.py" | grep -v grep | grep -vc "t2c1")
echo "other ROM jobs: $busy"; [ "$busy" -gt 5 ] && { echo busy; exit 0; }
for i in 1 2; do bash tools/integration/t2c1/pq.sh $E/q$i.txt $E/probe$i.log $CUT & sleep 3; done; wait
wc -l $E/q1.txt $E/q2.txt
