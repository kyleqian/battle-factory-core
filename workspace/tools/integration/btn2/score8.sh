#!/usr/bin/env bash
# btn2: score the eight corpora (T2 T2X T2Y T2Z T2W T2V T2U + held-out T2T) in one scene. usage: score8.sh ROOT(workspace dir to score) OUTDIR SCENE(on|off)
# ROOT is cd'd into (a base copy or this worktree); corpora are the main checkout's evidence (absolute).
ROOT=$1; OUT=$2; SC=$3; M=/srv/pokebench/pokeemerald-factory-core/workspace/.integration/evidence
cd "$ROOT" || exit 2; mkdir -p "$OUT"
for n in t2:$M/t2n t2x:$M/t2x1/corpus t2y:$M/t2y1/corpus t2z:$M/t2z1/corpus t2w:$M/t2w1/corpus t2v:$M/t2v1/corpus t2u:$M/t2u1/corpus t2t:$M/t2t1/corpus; do
  T2U1_OUT=$OUT tools/integration/t2u1/score.sh "${n%%:*}" "$SC" "${n#*:}" 2>&1 | sed "s/^/${n%%:*} $SC /"
done
