#!/usr/bin/env bash
# sbr2: t2l1/probes.sh into .integration/evidence/sbr2/an-CORPUS/p/ with the score9 run's t2 dirs from the MAIN checkout.
# usage: probes.sh QUEUE_FILE LOG   (queue line: CORPUS SEED SCENE DECISION [SPAN]); run from workspace/; at most two queues side by side.
set -u
E=.integration/evidence/sbr2; MAIN=${SBR2_MAIN:-/srv/pokebench/pokeemerald-factory-core/workspace/.integration/evidence/t2l1}
S9=${SBR2_SCORE9:-/srv/pokebench/pokeemerald-factory-core/workspace/.integration/evidence/score9}
while read -r c seed sc dec span; do
  [ -z "${c:-}" ] && continue; case $c in \#*) continue ;; esac
  echo "== $c s$seed $sc d$dec ${span:--40:2500} $(date -u +%H:%M:%S)"
  T2K4_DIR=$E/an-$c T2K4_T2_DIR=$S9/$(case $c in t2l) echo t2l1-t2l;; t2m) echo t2m1-t2m;; *) echo final-e10601960;; esac)/$sc/$c tools/integration/t2k4/probe.sh --force "$seed" "$sc" "$dec" "${span:--40:2500}" 2>&1 | tail -3
done < "$1" > "$2" 2>&1
echo QUEUEDONE >> "$2"
