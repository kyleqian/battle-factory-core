#!/usr/bin/env bash
# t2c1: t2k25/probes.sh into .integration/evidence/t2c1/an-CORPUS/p/ (own dir; --force only inside it); the an-CORPUS/t2 symlinks point at the score9 run dir.
# usage: probes.sh QUEUE_FILE LOG   (queue line: CORPUS SEED SCENE DECISION [SPAN]); run from workspace/; at most two queues side by side.
set -u
E=.integration/evidence/t2c1
while read -r c seed sc dec span; do
  [ -z "${c:-}" ] && continue; case $c in \#*) continue ;; esac
  echo "== $c s$seed $sc d$dec ${span:--40:1500} $(date -u +%H:%M:%S)"
  T2K4_DIR=$E/an-$c tools/integration/t2k4/probe.sh --force "$seed" "$sc" "$dec" "${span:--40:1500}" 2>&1 | tail -3
done < "$1" > "$2" 2>&1
echo QUEUEDONE >> "$2"
