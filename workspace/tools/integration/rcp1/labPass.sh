#!/usr/bin/env bash
# rcp1: labCompare of every lab in relatedLabs.txt (ROM captures reused from earlier runs; --match-damage). usage: labPass.sh OUTDIR [ROMFROM_DIR]; prints one SUMMARY line per lab (grep -h SUMMARY OUTDIR/summary.txt)
cd "$(dirname "$0")/../../.."
O=$1; shift
nice -n 10 tools/integration/labCompare.sh --match-damage --reuse-rom ${1:+--rom-from "$1"} --rom-from .integration/evidence/rcp1/lab-base --out "$O" $(cat tools/integration/rcp1/relatedLabs.txt) 2>&1 | grep -E '^SUMMARY|^labCompare: (FAIL|error)' 
