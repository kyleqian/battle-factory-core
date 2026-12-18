#!/usr/bin/env python3
"""snd3: per lab and scene, the faint SE (16), the first SE 5 after it (the `\\p` accept of "X fainted!") and the SE 5 rows after the send-in, ROM vs engine.
usage: snd3_accept.py DIR [GLOB]   (DIR = labCompare --out dir)"""
import glob, os, re, sys

ROW = re.compile(r"^\s*se\s+(\d+)\s+ROM\s+(\S+)\s+ENG\s+(\S+)")
PRINT = re.compile(r"^\s*print\s+ROM\s+(\S+)\s+ENG\s+(\S+)")


def rows(path):
    se, prints = [], []
    for line in open(path):
        m = ROW.match(line)
        if m:
            se.append((int(m.group(1)), None if m.group(2) == "--" else int(m.group(2)), None if m.group(3) == "--" else int(m.group(3))))
            continue
        m = PRINT.match(line)
        if m:
            prints.append((None if m.group(1) == "--" else int(m.group(1)), None if m.group(2) == "--" else int(m.group(2))))
    return se, prints


def main():
    d = sys.argv[1]
    pat = sys.argv[2] if len(sys.argv) > 2 else "*"
    out = []
    for path in sorted(glob.glob(os.path.join(d, pat + ".table.txt")), key=lambda p: [int(x) if x.isdigit() else x for x in re.split(r"(\d+)", os.path.basename(p))]):
        name = os.path.basename(path)[: -len(".table.txt")]
        se, prints = rows(path)
        faint = next((r for r in se if r[0] == 16), None)
        if not faint:
            out.append((name, "no SE_FAINT"))
            continue
        i = se.index(faint)
        after = [r for r in se[i + 1:] if r[0] == 5]
        a = after[0] if after else None
        nxt = after[1] if len(after) > 1 else None
        fp = next(((r, e) for r, e in prints if r is not None and faint[1] is not None and r > faint[1]), None)
        out.append((name, f"faint ROM {faint[1]} ENG {faint[2]} | print ROM {fp[0] if fp else None} ENG {fp[1] if fp else None} | accept ROM {a[1] if a else None} ENG {a[2] if a else None} d {(a[2] - a[1]) if a and a[1] is not None and a[2] is not None else None} | 2nd SE5 ROM {nxt[1] if nxt else None} ENG {nxt[2] if nxt else None} d {(nxt[2] - nxt[1]) if nxt and nxt[1] is not None and nxt[2] is not None else None}"))
    for n, s in out:
        print(n, s)


main()
