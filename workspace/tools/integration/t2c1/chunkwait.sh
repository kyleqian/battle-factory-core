#!/usr/bin/env bash
# t2c1: chunk.sh retried while busy (up to ~45 s), so one foreground call (timeout 590) holds a capture slot. usage: chunkwait.sh CUT SCENES   (CUT <= 260 keeps the call under 10 min)
T0=$(date +%s)
while :; do
  out=$(bash tools/integration/t2c1/chunk.sh "$@" 2>&1)
  echo "$out" | grep -q "busy, pausing" || { echo "$out" | grep -v '^{' | tail -6; exit 0; }
  [ $(( $(date +%s) - T0 )) -gt 45 ] && { echo "still busy: $(echo "$out" | head -1)"; exit 0; }
  sleep 15
done
