#!/usr/bin/env python3
"""t2c1 (t2k27/pool.py for the T2N + T2O + T2M + T2L + T2J + T2I corpora, same exclusions): residual pool from the T2N / T2O big3 tables (|step|>=3 windows): class split, exclusions, remaining candidates. usage: pool.py DIR   (DIR has big3-CORPUS.txt and CORPUS-SCENE-scoreboard.txt)"""
import collections, os, re, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "score9")); import corpora as REG  # corpus registry: score9/corpora.tsv
FRESH_DEFAULT = ",".join(REG.keys("fresh") + REG.keys("tune"))
D = sys.argv[1]
C = os.environ.get("T2C1_CORPORA", FRESH_DEFAULT).split(",")
R = re.compile(r"(on|off) s(\d+) d(\d+) (\S+) ([+-]?\d+) prev\+?(-?\d+) rows(\d+) own(\d+) tail(\d+) cls=(\S+)\s+prevc=(\S+) ecmd=(\S+)")
# (reason, predicate) in priority order; faint chain = fps2 press-phase flips (handoff do-not-fit)
EXC = [
 ("faint-chain (party-summary / switch-out / cry@faint / bgm after faint)", lambda w: w["prevc"].startswith("ctl-chain:16@faint") or w["cause"].startswith("cry:@faint") or w["cause"].startswith("ctl-chain:114") or w["cause"].startswith("ctl-chain:15@")),
 ("Ingrain gen:142", lambda w: w["cause"] == "gen:142"),
 ("Water Pulse -> Yawn chn1", lambda w: (w["c"], w["seed"]) == ("t2r", "2540")),
 ("Skill Swap", lambda w: w["cause"] == "body:SKILL_SWAP"),
 ("T2 s3738 hic4", lambda w: (w["c"], w["seed"]) == ("t2", "3738")),
 ("Sing", lambda w: w["cause"] == "body:SING"),
 ("CHARM / gen:148", lambda w: w["cause"] in ("body:CHARM", "gen:148")),
 ("Focus Band / Earthquake -30", lambda w: (w["c"], w["seed"], w["d"]) == ("t2w", "5281", "2")),
 ("Double Team after a tick (do not fit)", lambda w: w["cause"] == "body:DOUBLE_TEAM"),
 ("Ice Ball / Rollout (rsl2)", lambda w: "ICE_BALL" in w["cause"] or "ROLLOUT" in w["cause"]),
 ("faint-adjacent bgm", lambda w: w["cause"].startswith("bgm")),
]
W = []
for c in C:
    for ln in open(f"{D}/big3-{c}.txt"):
        m = R.match(ln)
        if m:
            W.append(dict(c=c, sc=m[1], seed=m[2], d=m[3], cause=m[4], step=int(m[5]), rows=int(m[7]), own=int(m[8]), tail=int(m[9]), prevc=m[11], ecmd=m[12]))
def cls(w):
    k = w["cause"]
    if k.startswith("cry"): return "cry"
    if k.startswith("body:"): return "move-animation body SE"
    if k.startswith("gen:"): return "general-animation SE (held item / weather / tick)"
    if k.startswith("stat:"): return "stat SE"
    if k.startswith("ctl") or k.startswith("bgm"): return "controller / print / bgm"
    return k
tot = {}
for c in C:
    for sc in ("on", "off"):
        tot[sc] = tot.get(sc, 0) + int([l for l in open(f"{D}/{c}-{sc}-scoreboard.txt") if l.startswith("TOTAL")][0].split()[5])
for sc in ("on", "off"):
    ws = [w for w in W if w["sc"] == sc]
    m3 = sum(w["own"] + w["tail"] for w in ws)
    print(f"== {sc.upper()}: scoreboard mass {tot[sc]} (T2N + T2O + T2M + T2L + T2J + T2I); |step|>=3 windows {len(ws)}, own+tail {m3} ({100*m3/tot[sc]:.0f}%), D4 remainder {tot[sc]-m3} ({100*(tot[sc]-m3)/tot[sc]:.0f}%)")
    byc = collections.Counter(); 
    for w in ws: byc[cls(w)] += w["own"] + w["tail"]
    for k, v in byc.most_common(): print(f"   class {k}: {v} ({100*v/m3:.0f}%)")
    ex = collections.Counter(); keep = []
    for w in ws:
        for r, p in EXC:
            if p(w): ex[r] += w["own"] + w["tail"]; break
        else: keep.append(w)
    for r, v in ex.most_common(): print(f"   excluded {r}: {v}")
    print(f"   excluded total {sum(ex.values())}; candidates {len(keep)} windows, own+tail {sum(w['own']+w['tail'] for w in keep)}")
    for w in sorted(keep, key=lambda w: -(w["own"] + w["tail"]))[:int(sys.argv[2]) if len(sys.argv) > 2 else 30]:
        print(f"   {w['own']+w['tail']:4d} {w['c']} s{w['seed']} d{w['d']} {w['cause']} {w['step']:+d} own{w['own']} tail{w['tail']} prevc={w['prevc']} ecmd={w['ecmd']}")
