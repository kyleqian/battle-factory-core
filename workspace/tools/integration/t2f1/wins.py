#!/usr/bin/env python3
"""t2k23: list the windows (seed, decision, step, prev, rows, mass, prevc) of one (cause, mv) key over the TUNING corpora (T2S included from t2k21). usage: wins.py DIR SCENE CAUSE-SUBSTR [MV-SUBSTR]"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "score9")); import corpora as REG  # corpus registry: score9/corpora.tsv
FRESH_DEFAULT = ",".join(REG.keys("fresh") + REG.keys("tune"))
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "t2k10"))
D, SC, CA = sys.argv[1], sys.argv[2], sys.argv[3]; MV = sys.argv[4] if len(sys.argv) > 4 else ""
for c in os.environ.get("T2F1_CORPORA", FRESH_DEFAULT).split(","):
    os.environ["T2K4_DIR"] = f"{D}/an-{c}"
    import importlib, classes as C; importlib.reload(C)
    for w in C.windows(SC):
        if w["cls"] != "00 exact-start" and w["mass"] > 0 and CA in w["cause"] and MV in str(w["mv"]):
            print(c, SC, f's{w["seed"]} d{w["d"]}', f'step{w["step"]:+d} prev{w["prev"]:+d} rows{w["rows"]} mass{w["mass"]}', w["cause"], w["mv"], w.get("prevc", ""))
