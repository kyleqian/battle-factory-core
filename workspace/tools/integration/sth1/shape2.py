#!/usr/bin/env python3
"""sth1: per-window split of the second-turn release head (t2g1 lead 1).
usage: shape2.py NAME=CMP.TXT ...
One line per window: name | side | move | d(print) d(anim) d(first SE) (ENG - ROM frames; print = the used-print command vs the ROM printstring row, anim = the move-animation command vs HitFromAtkAnimation+0x1, SE = first SE after the release's animation) | gap print->anim ROM/ENG | ROM labels before the release effect script (last 6, deduped)."""
import re, sys

REL = re.compile(r"BattleScript_(TwoTurnMovesSecondTurn|SecondTurnSemiInvulnerable)")


def parse(f):
    rows = []
    for ln in open(f):
        m = re.match(r"\s*(-?\d+) (ROM|ENG)\s+(.*)", ln)
        if m:
            rows.append((int(m[1]), m[2], m[3].rstrip()))
    return rows


def one(name, f):
    rows = parse(f)
    rom = [r for r in rows if r[1] == "ROM" and not r[2].startswith("SE ")]
    ri = next((i for i, (fr, w, t) in enumerate(rom) if fr >= 0 and REL.match(t)), None)
    if ri is None:
        return f"{name} | no release in ROM"
    rs = rom[ri][0]
    chain = []
    for fr, w, t in rom[:ri]:
        n = t.split()[0].split("+")[0].replace("BattleScript_", "")
        if fr >= -60 and (not chain or chain[-1] != n):
            chain.append(n)
    rp = next((fr for fr, w, t in rom if fr >= rs and t.startswith("BattleScript_HitFromAtkString+0x1 ex")), None)
    ra = next((fr for fr, w, t in rom if fr >= rs and t.startswith("BattleScript_HitFromAtkAnimation+0x1 ex")), None)
    rse = next((fr for fr, w, t in rows if w == "ROM" and t.startswith("SE ") and ra is not None and fr > ra), None)
    ea = None
    mv = side = "?"
    for i, (fr, w, t) in enumerate(rows):
        if w == "ENG" and "move-animation" in t and "'turn': 1" in t and fr >= rs - 60:
            ea = (i, fr)
            mm = re.search(r"'moveId': (\d+), 'attacker': (\d)", t)
            mv, side = mm[1], mm[2]
            break
    if ea is None:
        return f"{name} | no ENG turn-1 animation"
    ep = None
    for fr, w, t in reversed(rows[: ea[0]]):
        if w == "ENG" and t.startswith("cmd") and " message " in t:
            ep = fr
            break
    ese = next((fr for fr, w, t in rows if w == "ENG" and t.startswith("SE ") and fr >= ea[1] and rse is not None), None)
    d = lambda e, r: "None" if e is None or r is None else f"{e - r:+d}"
    gap = f"{(ra - rp) if rp is not None and ra is not None else None}/{(ea[1] - ep) if ep is not None else None}"
    return f"{name} | att{side} mv{mv} | print {d(ep, rp)} anim {d(ea[1], ra)} SE {d(ese, rse)} | gap {gap} | " + " > ".join(chain[-6:])


if __name__ == "__main__":
    for a in sys.argv[1:]:
        n, f = a.split("=")
        print(one(n, f))
