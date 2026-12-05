#!/usr/bin/env bash
# t2k28: t2l1/probes.sh run from a frozen snapshot of the scored commit (the live master moves under a scoring step).
# usage: T2K28_SNAP=ABS_SNAPSHOT_DIR T2K28_E=ABS_EVIDENCE_DIR probes.sh ABS_QUEUE_FILE ABS_LOG   (queue line: CORPUS SEED SCENE DECISION [SPAN]); at most two queues side by side.
# SNAPSHOT_DIR: git -C <repo top> archive COMMIT workspace/{src,tools,package.json,tsconfig.json} | tar -x --strip-components=1, plus node_modules / reference symlinks.
set -u
E=${T2K28_E:-$PWD/.integration/evidence/t2k28}
[ -n "${T2K28_SNAP:-}" ] && cd "$T2K28_SNAP"
while read -r c seed sc dec span; do
  [ -z "${c:-}" ] && continue; case $c in \#*) continue ;; esac
  echo "== $c s$seed $sc d$dec ${span:--40:1500} $(date -u +%H:%M:%S)"
  T2K4_DIR=$E/an-$c tools/integration/t2k4/probe.sh --force "$seed" "$sc" "$dec" "${span:--40:1500}" 2>&1 | tail -3
done < "$1" > "$2" 2>&1
echo QUEUEDONE >> "$2"
