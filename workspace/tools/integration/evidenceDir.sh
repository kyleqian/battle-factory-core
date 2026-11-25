#!/usr/bin/env bash
# Sourced helper: resolve_seeds_dir [DIR] -> prints the first absolute dir holding a *.seeds file among: DIR as given (if absolute), else DIR under cwd, this workspace/, the main tree's workspace/
# (worktree sessions have no .integration/evidence); DIR defaults to .integration/evidence/t2n. On failure prints one line naming every path tried to stderr and returns 2.
resolve_seeds_dir() {
  local rel=${1:-.integration/evidence/t2n} H M c tried="" seen=""
  H=$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)
  M=$(cd "$H" && git rev-parse --path-format=absolute --git-common-dir 2>/dev/null); M=${M%/.git}/workspace
  if [ "${rel#/}" != "$rel" ]; then set -- "$rel"; else set -- "$PWD/$rel" "$H/$rel" "$M/$rel"; fi
  for c in "$@"; do
    case " $seen " in *" $c "*) continue ;; esac; seen="$seen $c"
    if compgen -G "$c/*.seeds" >/dev/null; then echo "$c"; return 0; fi
    tried="${tried:+$tried and }$c"
  done
  echo "no seeds dir (no *.seeds file in $tried); expected on.seeds / off.seeds (the seed numbers of the <seed>-on|off.{req,setup,drive,frozen,tl,snd}.json files, whitespace separated); set the dir explicitly (absolute path, or FROM_DIR/SEEDS_DIR relative to this workspace or the main tree's)" >&2
  return 2
}

# derive_seeds [DIR] OUT_DIR: DIR (as above) has no *.seeds but holds <seed>-on|off.snd.json files: write OUT_DIR/{on,off}.seeds from those names (a seed counts when its req / setup / drive / frozen / tl / snd files are all there),
# print the dir's absolute path and one line to stderr; returns 2 when no candidate dir holds such files.
derive_seeds() {
  local rel=${1:-.integration/evidence/t2n} out=$2 H M c sc f s k n
  H=$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)
  M=$(cd "$H" && git rev-parse --path-format=absolute --git-common-dir 2>/dev/null); M=${M%/.git}/workspace
  if [ "${rel#/}" != "$rel" ]; then set -- "$rel"; else set -- "$PWD/$rel" "$H/$rel" "$M/$rel"; fi
  for c in "$@"; do
    compgen -G "$c/*-*.snd.json" >/dev/null || continue
    mkdir -p "$out"; n=""
    for sc in on off; do
      : > "$out/$sc.seeds"
      for f in "$c"/*-"$sc".snd.json; do
        [ -e "$f" ] || continue
        s=$(basename "$f"); s=${s%-"$sc".snd.json}
        for k in req setup drive frozen tl; do [ -e "$c/$s-$sc.$k.json" ] || continue 2; done
        echo "$s" >> "$out/$sc.seeds"
      done
      n="$n $sc $(wc -l < "$out/$sc.seeds")"
    done
    echo "no *.seeds in $c: derived on.seeds / off.seeds from its <seed>-<scene>.snd.json files into $out (seeds per scene:$n)" >&2
    echo "$c"; return 0
  done
  return 2
}
