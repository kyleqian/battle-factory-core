#!/usr/bin/env bash
# t2u1: the t2k4 chain for one scored corpus. usage: an.sh NAME(t2|t2x|t2y|t2z|t2w|t2v|t2u) SEEDS_DIR  -> .integration/evidence/t2u1/an-NAME/{t2 (symlink to the rescore dir), c, attr-on.json, attr-off.json}; then run t2k10 / t2k11 / t2k12 / t2k14 with T2K4_DIR=that dir
N=$1; E=${T2U1_OUT:-.integration/evidence/t2u1}; A=$E/an-$N; mkdir -p "$A"; ln -sfn "../$N" "$A/t2"
T2K4_DIR=$A SEEDS_DIR=$2 tools/integration/t2k4/cmd.sh 2>&1 | tail -1
for sc in on off; do nice -n 10 python3 tools/integration/t2k4/attr.py $sc $A/t2 $A/c $A/attr-$sc.json | tail -1; done
