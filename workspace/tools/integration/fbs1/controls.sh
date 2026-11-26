#!/usr/bin/env bash
# fbs1: labCompare of the primary-status control labs (controls.txt). usage: controls.sh OUTDIR [--reuse-rom-from DIR]   (SUMMARY / PRINTS lines per lab)
cd "$(dirname "$0")/../../.."
O=$1; shift
tools/integration/labCompare.sh --scene auto --reuse-rom --out "$O" "$@" $(cat tools/integration/fbs1/controls.txt) 2>&1 | grep -E "^SUMMARY|^PRINTS" | cut -c1-200
