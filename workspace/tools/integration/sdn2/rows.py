#!/usr/bin/env python3
"""sdn2: one line per labCompare table: the secondary stat-drop rows. usage: rows.py TABLE.txt ... -> name | SE245 rom/eng | print rom/eng (StatDown+0xc glyph) | StatDown+0xc label row | MoveEnd+0 rom / turn-end eng (after the drop)"""
import re
import sys

for path in sys.argv[1:]:
    rom_se = eng_se = rom_pr = eng_pr = rom_lab = rom_me = eng_te = None
    after = False
    for line in open(path):
        m = re.match(r"\s+se\s+245 ROM\s+(\d+) ENG\s+(\d+|--)", line)
        if m and rom_se is None:
            rom_se, eng_se = m.group(1), m.group(2)
        m = re.match(r"\s+print\s+ROM\s+(\d+) ENG\s+(\d+|--)\s.*\|\s*BattleScript_StatDown\+0xc", line)
        if m:
            rom_pr, eng_pr = m.group(1), m.group(2)
        m = re.match(r"\s+(\d+) ROM\s+BattleScript_StatDown\+0xc ex\d", line)
        if m and rom_lab is None:
            rom_lab = m.group(1)
            after = True
        m = re.match(r"\s+(\d+) ROM\s+BattleScript_MoveEnd\+0x0", line)
        if m and after and rom_me is None:
            rom_me = m.group(1)
        m = re.match(r"\s+(\d+) ENG\s+cmd \S+ turn-end", line)
        if m and rom_se is not None and int(m.group(1)) > int(rom_se):
            if eng_te is None:
                eng_te = m.group(1)
    name = path.split("/")[-1].replace(".table.txt", "")
    print(f"{name:42s} SE {rom_se}/{eng_se}  print {rom_pr}/{eng_pr}  +0xc {rom_lab}  MoveEnd {rom_me} / turn-end {eng_te}")
