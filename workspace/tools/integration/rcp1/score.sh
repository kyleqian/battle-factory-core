#!/usr/bin/env bash
# rcp1: score one rescoreAll.sh output dir for one scene. usage: score.sh DIR SCENE(on|off)  -> prints the TOTAL line (exact / offset / missing / extra / mass); writes DIR-SCENE-scoreboard.{txt,json}
cd "$(dirname "$0")/../../.."
D=${1%/}; S=$2; L=$D-$S-link
rm -rf "$L"; mkdir -p "$L"
for f in "$D"/*-"$S".*; do ln -s "$(cd "$(dirname "$f")" && pwd)/$(basename "$f")" "$L/$(basename "$f")"; done
python3 tools/audio/soundScoreboard.py "$L" --out "$D-$S-scoreboard.json" > "$D-$S-scoreboard.txt" 2>&1
grep -E '^TOTAL|TOTAL' "$D-$S-scoreboard.txt" | tail -2
