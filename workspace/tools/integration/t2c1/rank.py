#!/usr/bin/env python3
"""t2c1 (t2k23 with the corpus list from T2C1_CORPORA, default t2n,t2o,t2m,t2l): rank |step|>=3 windows over the TUNING corpora (here: T2N + T2O + T2M + T2L + T2J + T2I). usage: rank.py DIR SCENE [kind|top] [N]
kind: per (cause, ecmd, previous-command kind) group: corpora, windows, own, tail, steps (seed:decision of the top 3). top: the N largest single windows (own + tail)."""
import collections, glob, os, re, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "score9")); import corpora as REG  # corpus registry: score9/corpora.tsv
FRESH_DEFAULT = ",".join(REG.keys("fresh") + REG.keys("tune"))
D, SC = sys.argv[1], sys.argv[2]; MODE = sys.argv[3] if len(sys.argv) > 3 else "kind"; N = int(sys.argv[4]) if len(sys.argv) > 4 else 40
TUNING = os.environ.get("T2C1_CORPORA", FRESH_DEFAULT).split(",")
R = re.compile(r"(on|off) s(\d+) d(\d+) (\S+) ([+-]?\d+) prev\+?(-?\d+) rows(\d+) own(\d+) tail(\d+) cls=(\S+)\s+prevc=(\S+) ecmd=(\S+)")
W = []
for c in TUNING:
    for ln in open(f"{D}/big3-{c}.txt"):
        m = R.match(ln)
        if m and m[1] == SC:
            W.append(dict(c=c, seed=m[2], d=m[3], cause=m[4], step=int(m[5]), prev=int(m[6]), rows=int(m[7]), own=int(m[8]), tail=int(m[9]), cls=m[10], prevc=m[11], ecmd=m[12]))
def pk(p):  # previous-command kind, drop the move name
    return re.sub(r"body:\w+", "body", p)
if MODE == "top":
    for w in sorted(W, key=lambda w: -(w["own"] + w["tail"]))[:N]:
        print(f'{w["own"]+w["tail"]:4d} {w["c"]:4s} s{w["seed"]} d{w["d"]} {w["cause"]:28s} {w["step"]:+d} rows{w["rows"]} own{w["own"]} tail{w["tail"]} prev+{w["prev"]} prevc={w["prevc"]} ecmd={w["ecmd"]}')
else:
    G = collections.defaultdict(list)
    for w in W: G[(w["cause"], w["ecmd"], pk(w["prevc"]))].append(w)
    rows = []
    for k, v in G.items():
        rows.append((sum(w["own"] + w["tail"] for w in v), k, v))
    for t, k, v in sorted(rows, reverse=True)[:N]:
        cs = collections.Counter(w["c"] for w in v)
        st = collections.Counter(w["step"] for w in v)
        top = sorted(v, key=lambda w: -(w["own"] + w["tail"]))[:3]
        print(f'{t:4d} {k[0]:26s} ecmd={k[1]:18s} prev={k[2]:34s} win={len(v):2d} corp={len(cs)} own={sum(w["own"] for w in v)} tail={sum(w["tail"] for w in v)} steps={dict(sorted(st.items()))} top={[(w["c"], w["seed"], w["d"], w["step"]) for w in top]}')
