#!/usr/bin/env python3
"""t2k27: pre-move status heads (BattleScript_MoveUsedIsParalyzed / InLove / Frozen / Asleep / Confused) in probe cmp files: ROM print row (+0x3 first row) vs the engine message cmd before the head's status-animation cmd, and ROM +0x8 vs that cmd.
usage: headtab.py CMP...   columns: file, head, previous ROM script row before the head's EffectX, d_print (eng message - rom print), d_anim (eng status-animation - rom +0x8), print->anim ROM / ENG."""
import re, sys
HEADS = {"Paralyzed": "PRZ", "InLove": "INFATUATION", "Frozen": "FRZ", "Asleep": "SLP", "Confused": "CONFUSION"}
for f in sys.argv[1:]:
    L = [l.rstrip("\n") for l in open(f)]
    rows = []
    for l in L:
        m = re.match(r"\s*(-?\d+) (ROM|ENG)\s+(.*)", l)
        if m: rows.append((int(m[1]), m[2], m[3]))
    for i, (t, k, s) in enumerate(rows):
        m = re.match(r"BattleScript_MoveUsedIs(\w+)\+0x3 ex[12]", s)
        if k != "ROM" or not m or m[1] not in HEADS: continue
        if any(r[1] == "ROM" and r[2].startswith(f"BattleScript_MoveUsedIs{m[1]}+0x3 ex") and 0 < t - r[0] < 60 for r in rows[:i]): continue
        a8 = next((r[0] for r in rows[i:] if r[1] == "ROM" and re.match(rf"BattleScript_MoveUsedIs{m[1]}\+0x8 ex[12]", r[2])), None)
        an = next((r for r in rows if r[1] == "ENG" and "status-animation" in r[2] and f"anim={HEADS[m[1]]}" in r[2] and r[0] >= t - 20), None)
        if an is None or a8 is None: print(f"{f.split('/')[-1]} {m[1]} rom print {t} (no matching engine status-animation / +0x8)"); continue
        msg = max((r for r in rows if r[1] == "ENG" and re.match(r"cmd \S+ message", r[2]) and r[0] <= an[0]), key=lambda r: r[0], default=None)
        prev = next((r for r in reversed(rows[:i]) if r[1] == "ROM" and not r[2].startswith("SE ") and not re.match(rf"BattleScript_(MoveUsedIs{m[1]}|Effect)", r[2])), None)
        dp = (msg[0] - t) if msg else None
        ep = max((r for r in rows if r[1] == "ENG" and r[0] < (msg[0] if msg else t) and re.match(r"cmd ", r[2])), key=lambda r: (r[0], rows.index(r)), default=None)
        epn = re.sub(r"^cmd \S+ (\S+) .*?(min=\d+)?$", r"\1 \2", ep[2]) if ep else None
        print(f"{f.split('/')[-1]:20s} {m[1]:9s} rom print {t:5d} prev={prev[2].split(' ex')[0] if prev else None}@{prev[0] if prev else None} d_print={dp} d_anim={an[0]-a8:+d} rom print->+0x8 {a8-t} eng msg->anim {an[0]-msg[0] if msg else None} eprev={epn}@{ep[0] if ep else None}")
