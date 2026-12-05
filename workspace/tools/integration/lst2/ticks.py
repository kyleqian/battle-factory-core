#!/usr/bin/env python3
"""lst2: every Leech Seed tick (ROM BattleScript_LeechSeedTurnDrain+0x7 ex2 .. SE 180) in the hcr3mCmp windows of a probe capture dir.
usage: ticks.py PDIR SEED [FIRST_DEC LAST_DEC]   prints: dN romExec romSE180 engSE180 delta | ROM labels before the tick (last 5 distinct) | ENG cmds before."""
import json, re, subprocess, sys, os
D, S = sys.argv[1], sys.argv[2]
lo = int(sys.argv[3]) if len(sys.argv) > 3 else 0
hi = int(sys.argv[4]) if len(sys.argv) > 4 else None
anch = json.load(open(f"{D}/{S}-on.drive.json"))["drive"]["anchors"]
hi = len(anch) - 1 if hi is None else hi
here = os.path.dirname(os.path.abspath(__file__))
seen = set()
for d in range(hi, lo - 1, -1):
    out = subprocess.run(["python3", f"{here}/../hcr3mCmp.py", D, S, "--decision", str(d), "--span", "-40:2400"], capture_output=True, text=True).stdout.splitlines()
    rows = []
    hm = re.search(r"rom commit (\d+)", out[0]) if out else None
    if not hm: continue
    romc = int(hm.group(1))
    for ln in out[1:]:
        m = re.match(r"\s*(-?\d+) (ROM|ENG)\s+(.*)", ln)
        if m: rows.append((int(m.group(1)), m.group(2), m.group(3)))
    for i, (t, w, x) in enumerate(rows):
        if w == "ROM" and re.match(r"BattleScript_LeechSeedTurnDrain\+0x7 ex[12]", x) and not any(r[1] == "ROM" and r[2].startswith("BattleScript_LeechSeedTurnDrain+0x7 ex") for r in rows[max(0, i - 3):i]):
            rom180 = next((r[0] for r in rows[i:] if r[1] == "ROM" and r[2].startswith("SE 180")), None)
            eng180 = next((r[0] for r in rows[i - 30 if i > 30 else 0:] if r[1] == "ENG" and r[2] == "SE 180" and (rom180 is None or r[0] >= rom180 - 60)), None)
            labs = []
            for r in reversed(rows[:i]):
                if r[1] == "ROM":
                    l = r[2].split()[0]
                    if not labs or labs[-1] != l: labs.append(l)
                    if len(labs) >= 5: break
            ecmd = [f"{r[0]}:{r[2].split()[1]}:{r[2].split()[2]}" for r in rows[:i + 40] if r[1] == "ENG" and r[2].startswith("cmd") and r[0] <= t + 2][-4:]
            # key to avoid duplicate listing of a tick found from two decisions
            key = t + romc
            if key in seen: continue
            seen.add(key)
            delta = None if rom180 is None or eng180 is None else eng180 - rom180
            print(f"d{d} exec{t} rom180={rom180} eng180={eng180} delta={delta} | {' < '.join(l.replace('BattleScript_','') for l in labs)} | {' '.join(ecmd)}")
