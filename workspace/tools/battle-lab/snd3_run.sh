#!/usr/bin/env bash
# usage: snd3_run.sh OUTDIR LAB...
OUT=$1; shift
for L in "$@"; do
  nice -n 10 tools/integration/labCompare.sh --scene both --out "$OUT" --ignore-ids '' --frames 2600 "$L" >> "$OUT.log" 2>&1
done
