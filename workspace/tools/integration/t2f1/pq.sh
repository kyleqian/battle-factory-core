#!/usr/bin/env bash
# t2f1: resumable probe queue. usage: pq.sh QUEUE_FILE LOG CUTOFF_SECONDS   (queue line: CORPUS SEED SCENE DECISION [SPAN], as probes.sh)
# Pops the first line, runs probes.sh on it (appending to LOG), repeats until the queue is empty or CUTOFF_SECONDS have passed (no new probe after that), so a foreground call never outlives the 10-minute limit.
Q=$1; L=$2; CUT=$3; T0=$(date +%s)
while [ -s "$Q" ] && [ $(( $(date +%s) - T0 )) -lt "$CUT" ]; do
  head -1 "$Q" > "$Q.cur"; tail -n +2 "$Q" > "$Q.rest"; mv "$Q.rest" "$Q"
  bash tools/integration/t2f1/probes.sh "$Q.cur" "$L.one" ; cat "$L.one" >> "$L"
done
[ -s "$Q" ] && echo "queue not empty: $(wc -l < "$Q") left" || echo "queue empty"
