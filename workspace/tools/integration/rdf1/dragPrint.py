#!/usr/bin/env python3
"""rdf1: per lab table dir(s) of labCompare (--out DIR): the Roar print A (move-animation start), the ROM cry / print rows and the engine print: usage dragPrint.py DIR..."""
import re,sys,glob
rows=[]
for d in sys.argv[1:]:
  for f in sorted(glob.glob(d+'/*.table.txt')):
    t=open(f).read()
    g=lambda p: int(re.search(p,t).group(1))
    try:
      A=g(r'EffectRoar\+0x2 *\| [0-9.]+ message @\d+ -> [0-9.]+ move-animation @(\d+)')
      cry=g(r'cry\s+\d+ ROM\s+(\d+)'); pr=g(r'print\s+ROM\s+(\d+) ENG\s+\d+\s+[+-]\d+\s+\| BattleScript_TrainerBattleForceOut')
      eng=g(r'print\s+ROM\s+\d+ ENG\s+(\d+)\s+[+-]\d+\s+\| BattleScript_TrainerBattleForceOut')
    except AttributeError:
      print(f, 'no match'); continue
    name=f.split('/')[-1].replace('.off.table.txt','')
    print(f"{name:34s} A {A} cry {cry} print {pr} (A+{pr-A}, cry+{pr-cry}) eng {eng} (A+{eng-A})")
