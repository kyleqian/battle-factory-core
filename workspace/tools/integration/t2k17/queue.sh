#!/usr/bin/env bash
# t2k17: score a list of corpora in one scene sequentially. usage: queue.sh SCENE(on|off) NAME...
SC=$1; shift
for n in "$@"; do tools/integration/t2k17/run.sh "$n" "score-$SC"; done
echo QUEUE-DONE
