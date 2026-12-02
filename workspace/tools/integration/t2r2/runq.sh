#!/usr/bin/env bash
# t2r2: capture 12 more held-out T2R seeds (appended to the t2r1 corpus) for one scene. usage: runq.sh SCENE CUTOFF_SECONDS [TARGET=23]; on.seeds / off.seeds already hold the 11 kept t2r1 seeds, so 23 = 11 + 12 new   (candidates: drawSeeds.py 60, in order)
# Per seed: romDriveSeed.sh chain -> keep only a fully aligned run (stop=outcome, every engine state matched, no divergence / engine error); a rejected seed's files move to DIR/rejected/.
# Then the ROM sound pass (aud248RunSeed.sh skips the finished chain). DIR/<scene>.seeds lists the accepted seeds. Skips finished / locked seeds; stops starting new ones after CUTOFF.
SC=$1; CUT=$2; TARGET=${3:-23}
D=${T2R_DIR:-/srv/pokebench/pokeemerald-factory-core/workspace/.integration/evidence/t2r1/corpus}; mkdir -p "$D/rejected"; touch "$D/$SC.seeds"; T0=$(date +%s)
for s in $(python3 tools/integration/t2r2/drawSeeds.py 60); do
  [ "$(wc -l < "$D/$SC.seeds" 2>/dev/null || echo 0)" -ge "$TARGET" ] && { echo "target reached $SC"; exit 0; }
  [ -s "$D/$s-$SC.snd.json" ] && { grep -qx "$s" "$D/$SC.seeds" 2>/dev/null || echo "$s" >> "$D/$SC.seeds"; continue; }
  [ -e "$D/rejected/$s-$SC.chain.log" ] && continue
  [ $(( $(date +%s) - T0 )) -ge "$CUT" ] && { echo "cutoff before $s"; exit 0; }
  mkdir "$D/lock-$s-$SC" 2>/dev/null || continue
  echo "$(date -u +%T) start $s $SC"
  if [ ! -s "$D/$s-$SC.cmp.json" ]; then
    nice -n 10 tools/audio/romDriveSeed.sh "$s" "$SC" "$D" > "$D/$s-$SC.chain.log" 2>&1 || { echo "FAIL $s $SC chain"; mv "$D/$s-$SC".* "$D/rejected/" 2>/dev/null; rmdir "$D/lock-$s-$SC"; continue; }
  fi
  ok=$(tail -1 "$D/$s-$SC.chain.log" | python3 -c 'import json,sys; j=json.loads(sys.stdin.read()); print(int(j["engineError"] is None and j["drive"]["stop"]=="outcome" and j["divergence"] is None and j["matched"]==j["engineStates"] and j["frozenTimelineEqualsDrive"]))' 2>/dev/null || echo 0)
  if [ "$ok" != 1 ]; then echo "reject $s $SC: $(tail -1 "$D/$s-$SC.chain.log" | cut -c1-200)"; mv "$D/$s-$SC".* "$D/rejected/" 2>/dev/null; rmdir "$D/lock-$s-$SC"; continue; fi
  nice -n 10 tools/audio/aud248RunSeed.sh "$s" "$SC" "$D" | tail -1 | tee -a "$D/summary-$SC.txt"
  if [ -s "$D/$s-$SC.snd.json" ]; then echo "$s" >> "$D/$SC.seeds"; else mv "$D/$s-$SC".* "$D/rejected/" 2>/dev/null; fi
  rmdir "$D/lock-$s-$SC"
done
echo "queue done $SC"
