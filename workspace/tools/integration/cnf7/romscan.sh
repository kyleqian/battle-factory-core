#!/usr/bin/env bash
# usage: romscan.sh KIND LABPREFIX MOVE_ID SCENE SEED... -- make lab LABPREFIX-s<SEED>-<scene> per ROM seed (KIND: p1 / p2 = the confused PLAYER acts first / second in the turn, mklab.py; f1 / f2 = the confused FOE acts first / second, mkfoe.py), run the ROM + engine (seed 1), print the ROM's confusion-head sequence per seed
KIND=$1; PFX=$2; MOVE=$3; SC=$4; shift 4
for s in "$@"; do
  NAME=$PFX-s$s-$SC
  case $KIND in
    p1) python3 tools/integration/cnf7/mklab.py $NAME $MOVE $s $SC >/dev/null ;;
    p2) python3 tools/integration/cnf7/mklab.py $NAME $MOVE $s $SC first >/dev/null ;;
    f1) python3 tools/integration/cnf7/mkfoe.py $NAME $MOVE $s $SC >/dev/null ;;
    f2) python3 tools/integration/cnf7/mkfoe.py $NAME $MOVE $s $SC second >/dev/null ;;
  esac
  nice -n 10 tools/integration/labCompare.sh --scene $SC --engine-seed 1 --out .integration/evidence/cnf7/scan/$NAME $NAME >/dev/null 2>&1
  echo "$NAME: $(grep -h '^  print' .integration/evidence/cnf7/scan/$NAME/*.table.txt | grep -o 'ROM *[0-9-]* ENG.*| BattleScript_[A-Za-z]*+' | grep 'IsConfused+\|NoMore+\|SelfConfusionDmg+\|HitFromAtkString+\|ChargingTurn+\|PrintMoveMissed+' | sed 's/ENG.*| BattleScript_/ /; s/ROM *//; s/_*+$//' | tr '\n' ',')"
done
