#!/usr/bin/env python3
"""rcp2: per lab table, the offset (ENG - ROM) of the first rampage-end confusion SE 176 and of its print relative to the hit SE (12 / 13 / 14) before it.
usage: rel.py TABLE.txt...   (labCompare tables; only the first ThrashConfuses block of each is read)"""
import re
import sys

pat = re.compile(r"^\s+(se|print)\s+(\d+)?\s*ROM\s+(\S+)\s+ENG\s+(\S+)\s+(\S+)\s*\|\s*(\S+)")
for path in sys.argv[1:]:
    rows = []
    for line in open(path):
        m = pat.match(line)
        if m:
            kind, sid, rom, eng, off, label = m.groups()
            rows.append((kind, sid, rom, eng, off, label))
    hit = None
    out = []
    for i, (kind, sid, rom, eng, off, label) in enumerate(rows):
        if kind == "se" and sid in ("12", "13", "14") and rom != "--" and eng != "--":
            hit = (int(rom), int(eng))
        if kind == "se" and sid == "176" and "ThrashConfuses" in label and hit is not None:
            e = int(eng) - int(rom)
            h = hit[1] - hit[0]
            pr = next((r for r in rows[i:] if r[0] == "print" and "ThrashConfuses" in r[5]), None)
            pe = (int(pr[3]) - int(pr[2])) if pr and pr[2] != "--" and pr[3] != "--" else None
            out.append(f"hitSE {h:+d} confSE {e:+d} (rel {e - h:+d}) print {pe:+d} (rel {pe - e:+d})" if pe is not None else f"hitSE {h:+d} confSE {e:+d} (rel {e - h:+d}) print --")
            break
    print(path.split("/")[-1].replace(".table.txt", ""), "|", out[0] if out else "no ThrashConfuses SE")
