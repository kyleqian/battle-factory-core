#!/usr/bin/env python3
"""sth1: shape of one probe window of the two-turn / semi-invulnerable release lead (t2g1 lead 1).
usage: shape.py NAME=CMP.TXT ...   one line per window: name | release start frame | ENG-ROM delta of the first release SE | ROM script chain up to the release | ENG commands before the release move-animation."""
import re, sys

REL = re.compile(r"BattleScript_(TwoTurnMovesSecondTurn|SecondTurnSemiInvulnerable|SolarBeamDecideTurn)")


def parse(f):
    rows = []
    for ln in open(f):
        m = re.match(r"\s*(-?\d+) (ROM|ENG)\s+(.*)", ln)
        if m:
            rows.append((int(m[1]), m[2], m[3].rstrip()))
    return rows


def shape(name, f):
    rows = parse(f)
    rom = [r for r in rows if r[1] == "ROM" and not r[2].startswith("SE ")]
    rel = next((i for i, (fr, w, t) in enumerate(rom) if fr >= 0 and REL.match(t)), None)
    chain = []
    if rel is not None:
        for fr, w, t in rom[: rel + 1]:
            n = t.split()[0].split("+")[0].replace("BattleScript_", "")
            if fr >= -1 and (not chain or chain[-1] != n):
                chain.append(n)
    rs = rom[rel][0] if rel is not None else 0
    ser = [(fr, t.split()[1]) for fr, w, t in rows if w == "ROM" and t.startswith("SE ") and fr > rs]
    see = [(fr, t.split()[1]) for fr, w, t in rows if w == "ENG" and t.startswith("SE ") and fr >= 0]
    d = None
    if ser:
        e = next((s for s in see if s[1] == ser[0][1] and s[0] > rs - 40), None)
        if e:
            d = e[0] - ser[0][0]
    return name, rs, d, " > ".join(chain[-8:])


if __name__ == "__main__":
    for a in sys.argv[1:]:
        n, f = a.split("=")
        print(*shape(n, f), sep=" | ")
