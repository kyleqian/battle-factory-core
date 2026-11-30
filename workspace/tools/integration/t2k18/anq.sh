#!/usr/bin/env bash
# t2k18: an + tables + tables2 for each corpus in turn. usage: anq.sh NAME...
for n in "$@"; do for st in an tables tables2; do tools/integration/t2k18/run.sh "$n" "$st"; done; echo ANDONE $n; done
echo QUEUE-DONE
