#!/usr/bin/env python3
"""t2k23: step histogram by the window's previous-command class over the TUNING corpora (T2S included from t2k21). usage: prevstep.py DIR SCENE [PREVC-SUBSTR] [MINABS=0]
Per prevc: windows, mass, signed step histogram; with PREVC-SUBSTR also lists the windows (corpus seed d step mass cause mv ecmd)."""
import collections, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "score9")); import corpora as REG  # corpus registry: score9/corpora.tsv
FRESH_DEFAULT = ",".join(REG.keys("fresh") + REG.keys("tune"))
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "t2k10"))
D, SC = sys.argv[1], sys.argv[2]; PV = sys.argv[3] if len(sys.argv) > 3 else ""; MINABS = int(sys.argv[4]) if len(sys.argv) > 4 else 0
G = collections.defaultdict(lambda: [0, 0, collections.Counter(), []])
for c in os.environ.get("T2F1_CORPORA", FRESH_DEFAULT).split(","):
    os.environ["T2K4_DIR"] = f"{D}/an-{c}"
    import importlib, classes as C; importlib.reload(C)
    for w in C.windows(SC):
        if w["cls"] == "00 exact-start" or w["mass"] <= 0: continue
        k = w.get("prevc", "")
        g = G[k]; g[0] += 1; g[1] += w["mass"]; g[2][w["step"]] += 1; g[3].append((c, w))
for k, g in sorted(G.items(), key=lambda kv: -kv[1][1]):
    if PV and PV not in k: continue
    if not PV and g[1] < 40: continue
    print(f"{g[1]:5d} win {g[0]:4d} prevc={k:32s} steps {dict(sorted(g[2].items()))}")
    if PV:
        for c, w in sorted(g[3], key=lambda x: -x[1]["mass"]):
            if abs(w["step"]) >= MINABS: print(f'      {c} s{w["seed"]} d{w["d"]} step{w["step"]:+d} prev{w["prev"]:+d} rows{w["rows"]} mass{w["mass"]} {w["cause"]} {w["mv"]} ecmd={w.get("ecmd","")}')
