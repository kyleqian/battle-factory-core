#!/usr/bin/env bash
# t2k25: run t2k4/probe.sh over a queue file (one probe per line: CORPUS SEED SCENE DECISION [SPAN]) into .integration/evidence/t2k25/an-CORPUS/p/ (own dir; --force only inside it).
# usage: probes.sh QUEUE_FILE LOG ; run from workspace/. Two queues may run side by side (2 ROM jobs at most).
set -u
E=.integration/evidence/t2k25
while read -r c seed sc dec span; do
  [ -z "${c:-}" ] && continue; case $c in \#*) continue ;; esac
  echo "== $c s$seed $sc d$dec ${span:--40:1500} $(date -u +%H:%M:%S)"
  T2K4_DIR=$E/an-$c tools/integration/t2k4/probe.sh --force "$seed" "$sc" "$dec" "${span:--40:1500}" 2>&1 | tail -3
done < "$1" > "$2" 2>&1
echo QUEUEDONE >> "$2"
