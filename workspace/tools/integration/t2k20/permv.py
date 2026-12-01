#!/usr/bin/env python3
"""t2k20: pool t2k10/classes.py windows over the TUNING corpora (never T2S) per (cause, move). usage: permv.py DIR SCENE [MINMASS=20] [MINCORP=1]
Prints mass, windows, corpora, clean-window (prev==0) step histogram, mode share, constgain (mass a constant at the mode would remove); ranked by mass."""
import collections, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "t2k10"))
D, SC = sys.argv[1], sys.argv[2]; MIN = int(sys.argv[3]) if len(sys.argv) > 3 else 20; MINC = int(sys.argv[4]) if len(sys.argv) > 4 else 1
os.environ.setdefault("T2K4_DIR", "")
G = collections.defaultdict(list)
for c in ["t2", "t2x", "t2y", "t2z", "t2w", "t2v", "t2u", "t2t"]:
    os.environ["T2K4_DIR"] = f"{D}/an-{c}"
    import importlib, classes as C; importlib.reload(C)
    for w in C.windows(SC):
        if w["cls"] != "00 exact-start" and w["mass"] > 0:
            w["c"] = c; G[(w["cause"], w["mv"])].append(w)
out = []
for (cause, mv), l in G.items():
    m = sum(w["mass"] for w in l); cs = {w["c"] for w in l}
    if m < MIN or len(cs) < MINC: continue
    cl = [w for w in l if w["prev"] == 0]; h = collections.Counter(w["step"] for w in cl)
    mode, mc = h.most_common(1)[0] if h else (0, 0)
    gain = sum(max(0, w["rows"] * (abs(w["step"]) - abs(w["step"] - mode))) for w in l) if mode else 0
    seeds = collections.Counter(f'{w["c"]}:{w["seed"]}' for w in l)
    out.append((m, cause, mv, len(l), len(cs), dict(sorted(h.items())), mode, mc, len(cl), gain, seeds.most_common(3)))
for m, cause, mv, n, nc, h, mode, mc, ncl, g, sd in sorted(out, key=lambda x: -x[0]):
    print(f"{m:5} {cause:26} mv={mv:14} win {n:3} corp {nc} clean {ncl:3} mode {mode:+d} x{mc}/{ncl} gain {g:4} steps {h} seeds {sd}")
