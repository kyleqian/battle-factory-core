#!/usr/bin/env python3
"""t2d1: the FIRST changed row (labels.py, ROM script label of the first SE row whose ENG - ROM delta moves by >= MINSTEP) of every probe capture, one line per window, so a carried offset is named by its cause row.
usage: firstrows.py DIR [MINSTEP=3]   (DIR holds an-CORPUS/p/on/SEED-dN.cmp.txt). Output: corpus seed d | start delta | first changed row (SE id, ROM label, step) | chain tail"""
import glob, os, re, subprocess, sys
D = sys.argv[1]; mn = sys.argv[2] if len(sys.argv) > 2 else "3"
here = os.path.dirname(os.path.abspath(__file__))
for f in sorted(glob.glob(f"{D}/an-*/p/on/*-d*.cmp.txt")):
    c = f.split("/an-")[1].split("/")[0]; m = re.match(r"(\d+)-d(\d+)\.cmp\.txt", os.path.basename(f))
    out = subprocess.run([sys.executable, os.path.join(here, "labels.py"), f, mn, "2"], capture_output=True, text=True).stdout.splitlines()
    chain = next((l.strip()[7:] for l in out if l.strip().startswith("chain:")), "")
    rows = [l.strip() for l in out if "SE" in l and "step" in l]
    first = rows[0] if rows else "(none)"
    print(f"{c} s{m[1]} d{m[2]} | {first} | chain: {' > '.join(chain.split(' > ')[-3:])}")
