#!/usr/bin/env python3
"""t2c1: ranked leads over every fresh + tune corpus of the registry (big3 tables) with the t2c1 exclusions. usage: rank2.py DIR SCENE [N=40] [--show-excluded] [--dump]
Drops (a) every window of a decision that has a Metronome window (cause / previous command: mtr1 is landing), (b) Hyper Beam windows (rcp6a), (c) the t2k27 classes (faint chain, Ingrain gen:142, Skill Swap, Sing, CHARM / gen:148, Double Team, Ice Ball / Rollout, bgm, T2R s2540, T2 s3738, T2W s5281 d2, T2L s6005 d1 Rollout chain), (d) rcp8 (T2L s1364 d16: crit print -> Uproar secondary print, recipe landing). rcp7(a) Wish-heal has no T2I/J/L/M/N/O window.
Groups the rest by (cause, ecmd, previous-command kind) like rank.py kind; prints corpora (recurrence), windows, own + tail, steps and the top three windows."""
import collections, os, re, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "score9")); import corpora as REG  # corpus registry: score9/corpora.tsv
FRESH_DEFAULT = ",".join(REG.keys("fresh") + REG.keys("tune"))
D, SC = sys.argv[1], sys.argv[2]; N = int(sys.argv[3]) if len(sys.argv) > 3 and sys.argv[3].isdigit() else 40; SHOW = "--show-excluded" in sys.argv
CORP = os.environ.get("T2C1_CORPORA", FRESH_DEFAULT).split(",")
R = re.compile(r"(on|off) s(\d+) d(\d+) (\S+) ([+-]?\d+) prev\+?(-?\d+) rows(\d+) own(\d+) tail(\d+) cls=(\S+)\s+prevc=(\S+) ecmd=(\S+)")
W = []
for c in CORP:
    for ln in open(f"{D}/big3-{c}.txt"):
        m = R.match(ln)
        if m and m[1] == SC:
            W.append(dict(sc=m[1], c=c, seed=m[2], d=m[3], cause=m[4], step=int(m[5]), prev=int(m[6]), rows=int(m[7]), own=int(m[8]), tail=int(m[9]), prevc=m[11], ecmd=m[12]))
metro = {(w["c"], w["seed"], w["d"]) for w in W if "METRONOME" in w["cause"] or "METRONOME" in w["prevc"]}
def t2k27(w):
    k, p = w["cause"], w["prevc"]
    return (p.startswith("ctl-chain:16@faint") or k.startswith("cry:@faint") or k.startswith("ctl-chain:114") or k.startswith("ctl-chain:15@") or k == "gen:142" or k == "body:SKILL_SWAP" or k == "body:SING"
            or k in ("body:CHARM", "gen:148") or k == "body:DOUBLE_TEAM" or "ICE_BALL" in k or "ROLLOUT" in k or k.startswith("bgm")
            or (w["c"], w["seed"]) in (("t2r", "2540"), ("t2", "3738")) or (w["c"], w["seed"], w["d"]) in (("t2w", "5281", "2"), ("t2l", "6005", "1")))
LANDING = {("on", "t2j", "9065", "6"): "cnf6", ("off", "t2j", "3431", "15"): "dgo1a", ("on", "t2n", "3143", "19"): "rfo2",
           ("on", "t2f", "9241", "10"): "rcp11a", ("on", "t2f", "5404", "29"): "rcp12a", ("on", "t2m", "7921", "10"): "rcp12a", ("on", "t2f", "5669", "4"): "rcp12b1",
           ("off", "t2f", "3870", "9"): "rcp11b", ("off", "t2f", "5282", "6"): "rcp11b", ("off", "t2q", "4333", "2"): "rcp11b",
           ("on", "t2e", "7939", "5"): "rcp11a", ("on", "t2e", "7939", "9"): "rcp11a", ("on", "t2e", "7939", "17"): "rcp11a", ("off", "t2e", "559", "4"): "rcp11b"}  # t2e: the same Refresh +37 shape (7939 x3) and the Sun berry -43 (559 d4, OFF)  # rec10 shapes (rfo2 Roar, cnf6, dgo1 A) + the recipes being landed now: rcp11 a (ON Refresh cure hold), rcp11 b (OFF stat-berry Pausex20 after a Sun tick / faint replacement), rcp12 a (ON player Dig / Fly first charge behind a retained locked foe action), rcp12 b1 (Focus Punch pre-pass before a paralysed head). T2O 9300 d7 (OFF +5, stale cmp) is not covered by rcp11 b (T2O OFF +0 in rcp11b).
def reason(w):
    k = LANDING.get((w["sc"], w["c"], w["seed"], w["d"]))
    if k: return k
    if (w["c"], w["seed"], w["d"]) == ("t2l", "1364", "16"): return "rcp8"
    if (w["c"], w["seed"], w["d"]) in metro: return "metronome"
    if "HYPER_BEAM" in w["cause"] or "HYPER_BEAM" in w["prevc"]: return "hyperbeam"
    if t2k27(w): return "t2k27"
    return None
keep, ex = [], collections.Counter()
for w in W:
    r = reason(w)
    if r: ex[r] += w["own"] + w["tail"]
    else: keep.append(w)
if "--hidden" in sys.argv:  # the windows the t2k27 faint-chain / class exclusion hides, biggest first: own+tail corpus seed decision cause step prevc
    hid = [w for w in W if reason(w) == "t2k27"]
    for w in sorted(hid, key=lambda w: -(w["own"] + w["tail"]))[:N]: print(w["own"] + w["tail"], w["c"], w["seed"], w["d"], w["cause"], w["step"], w["prevc"])
    sys.exit(0)
if "--dump" in sys.argv:  # one kept window per line: own+tail corpus seed decision cause step (probe queue input)
    for w in sorted(keep, key=lambda w: -(w["own"] + w["tail"])): print(w["own"] + w["tail"], w["c"], w["seed"], w["d"], w["cause"], w["step"])
    sys.exit(0)
print(f"{SC}: {len(W)} windows, kept {len(keep)} (own+tail {sum(w['own']+w['tail'] for w in keep)}); excluded {dict(ex)}")
pk = lambda p: re.sub(r"body:\w+", "body", p)
G = collections.defaultdict(list)
for w in keep: G[(w["cause"], w["ecmd"], pk(w["prevc"]))].append(w)
for t, k, v in sorted(((sum(w["own"] + w["tail"] for w in v), k, v) for k, v in G.items()), reverse=True)[:N]:
    cs = collections.Counter(w["c"] for w in v); st = collections.Counter(w["step"] for w in v)
    top = sorted(v, key=lambda w: -(w["own"] + w["tail"]))[:4]
    print(f'{t:4d} {k[0]:24s} ecmd={k[1]:17s} prev={k[2]:30s} win={len(v):2d} corp={"+".join(sorted(cs))} own={sum(w["own"] for w in v)} tail={sum(w["tail"] for w in v)} steps={dict(sorted(st.items()))} top={[(w["c"][2:], w["seed"], w["d"], w["step"]) for w in top]}')
