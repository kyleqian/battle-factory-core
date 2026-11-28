#!/usr/bin/env python3
"""dre1: for each labCompare run dir RUN (RUN/<lab>.on|off.{rom,eng}.json) print the Dream Eater chain rows: ROM first row of BattleScript_DreamEaterWorked +0x15 (target bar), +0x1c (result message), +0x2b (the user's heal bar), +0x3b (the "dreams were eaten" print) with exec flag, and the engine hp / message commands of the same chain (the commands after the move-animation mv138).
usage: deRows.py RUN LAB..."""
import json, sys
run = sys.argv[1]
for lab in sys.argv[2:]:
    scene = lab.rsplit("-", 1)[1]
    rom = json.load(open(f"{run}/{lab}.{scene}.rom.json")); names = rom["names"]
    first = {}
    for f, ptr, ex, *_ in rom["rows"]:
        n = names.get(hex(ptr), hex(ptr))
        if n.startswith("BattleScript_DreamEaterWorked+0x"): first.setdefault((n.split("+0x")[1], ex), f)
    eng = json.load(open(f"{run}/{lab}.{scene}.eng.json"))["cmds"]
    at = next((i for i, c in enumerate(eng) if c[3] == "move-animation" and c[5] == 138), None)
    chain = [f"{c[3]}{'' if c[4] is None else ' b' + str(c[4])}@{c[0]} {json.dumps(c[6])}" for c in (eng[at:at + 9] if at is not None else [])]
    print(lab, "ROM", {f"+{k[0]} ex{k[1]}": v for k, v in sorted(first.items(), key=lambda kv: kv[1]) if k[0] in ("15", "1c", "2b", "3b", "18", "17", "1f")})
    print("   ENG", " | ".join(chain))
