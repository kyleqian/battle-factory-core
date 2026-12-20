#!/usr/bin/env python3
"""aic1: report on the ROM AI-pass traces (aiPassTracer.py output, one ai-<seed>.json per drive under RUNS/<scene>/ beside <seed>-<scene>.req.json).
  aiPassModel.py RUNS [PXRUNS]   measurements (frames blocked, bounce freeze, cycle table) and the model fits (docs/aic1-ai-pass-input-block.md). stdlib only.
Split for the fits: every other turn (train = even index), and, as a harder check, every other seed."""
import collections
import glob
import json
import os
import re
import struct
import sys

F = 280896
REF = os.environ.get("POKEEMERALD_REF", os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "reference", "pokeemerald"))


def move_table():
    ids = {}
    for line in open(REF + "/include/constants/moves.h"):
        m = re.match(r"#define (MOVE_\w+)\s+(\d+)", line)
        if m:
            ids[m.group(1)] = int(m.group(2))
    txt = open(REF + "/src/data/battle_moves.h").read()
    return {ids[m.group(1)]: int(re.search(r"\.power = (\d+)", m.group(2)).group(1)) for m in re.finditer(r"\[(MOVE_\w+)\] =\s*\{(.*?)\n    \}", txt, re.S)}


def load(runs, scene, powers):
    rows = []
    for f in sorted(glob.glob(f"{runs}/{scene}/ai-*.json")):
        seed = int(os.path.basename(f)[3:-5])
        req = json.load(open(f"{runs}/{scene}/{seed}-{scene}.req.json"))
        for i, t in enumerate(json.load(open(f))["traces"]):
            ev = t["events"]
            vb = [e for e in ev if e[0] == "VBlankIntr"]
            menu = next((e for e in vb if e[5] == "choose"), None)
            rk = [e for e in ev if e[0] == "ReadKeys"]
            if not t["complete"] or menu is None or t["aiIn"] is None:
                continue
            ain, aout = t["aiIn"], t["aiOut"]
            rs = [e for e in rk if e[4] < ain][-1]
            cm, cy = collections.Counter(), collections.defaultdict(int)
            for c in t["cmds"]:
                cm[c["cmd"]] += 1
                cy[c["cmd"]] += c["cycles"]
            mv = []
            if t.get("board"):
                d = bytes.fromhex(t["board"])[0x58:0x58 * 2]
                mv = [(m, p) for m, p in zip(struct.unpack_from("<4H", d, 0xC), d[0x24:0x28]) if m]
            B = rk[-1][1] - menu[1]
            anim = len({e[1] for e in ev if e[0] == "AnimateSprites" and menu[1] <= e[1] < rk[-1][1]})
            rows.append(dict(seed=seed, ch=req["challengeNum"], i=i, scene=scene, B=B, aiCyc=aout - ain, pre=ain - rs[4], rsLine=rs[2], rsCyc=rs[3], cm=dict(cm), cy=dict(cy), counts=t["counts"],
                             flags=t.get("aiFlags"), mv=[(m, p, powers.get(m, 0)) for m, p in mv], anim=anim))
    return rows


def lstsq(X, y, ridge=1e-6):
    n = len(X[0])
    A = [[sum(x[i] * x[j] for x in X) + (ridge if i == j else 0) for j in range(n)] for i in range(n)]
    b = [sum(x[i] * yy for x, yy in zip(X, y)) for i in range(n)]
    for i in range(n):
        p = max(range(i, n), key=lambda k: abs(A[k][i]))
        A[i], A[p], b[i], b[p] = A[p], A[i], b[p], b[i]
        for k in range(i + 1, n):
            f = A[k][i] / A[i][i]
            for j in range(i, n):
                A[k][j] -= f * A[i][j]
            b[k] -= f * b[i]
    w = [0.0] * n
    for i in reversed(range(n)):
        w[i] = (b[i] - sum(A[i][j] * w[j] for j in range(i + 1, n))) / A[i][i]
    return w


def evaluate(name, tr, te, pred):
    best = max(((sum(1 for r in tr if int((K + pred(r)) // F) == r["B"]), K) for K in range(0, 400000, 1000)))
    K = best[1]
    d = [int((K + pred(r)) // F) - r["B"] for r in te]
    err = [pred(r) - r["aiCyc"] for r in te]
    print(f"  {name:46s} K={K:6d} train exact {best[0] / len(tr):5.1%}  held-out exact {sum(1 for x in d if x == 0) / len(te):5.1%}  within 1 {sum(1 for x in d if abs(x) <= 1) / len(te):5.1%}  rmse {round((sum(e * e for e in err) / len(err)) ** .5)} cycles  (n={len(te)})")


def main(runs):
    powers = move_table()
    allrows = []
    for scene in ("off", "on"):
        R = load(runs, scene, powers)
        allrows += R
        ai = [r for r in R if r["ch"] >= 2]
        print(f"== Scene {scene.upper()}: {len(R)} turns, {len(set(r['seed'] for r in R))} seeds; challengeNum >= 2: {len(ai)} turns, {len(set(r['seed'] for r in ai))} seeds")
        print("  challengeNum of the seeds:", sorted(set((r["seed"], r["ch"]) for r in R)))
        print("  frames input blocked (B), challengeNum < 2:", dict(collections.Counter(r["B"] for r in R if r["ch"] < 2)))
        h = collections.Counter(r["B"] for r in ai)
        print("  B histogram, challengeNum >= 2:", sorted(h.items()))
        Bs = sorted(r["B"] for r in ai)
        if Bs:
            print(f"  B mean {sum(Bs) / len(Bs):.2f} median {Bs[len(Bs) // 2]} max {Bs[-1]}; B>=1 in {sum(1 for b in Bs if b) / len(Bs):.0%}, B>=3 in {sum(1 for b in Bs if b >= 3) / len(Bs):.0%}")
        frozen = [(r["B"], r["anim"]) for r in ai if r["B"] > 0]
        if frozen:
            print(f"  sprite animation (AnimateSprites runs once per main-loop pass), turns with B>=1: {sum(a for _b, a in frozen)} of {sum(b for b, _a in frozen)} blocked frames saw an AnimateSprites entry, {sum(b - a for b, a in frozen)} did not (frozen); turns whose window holds exactly one AnimateSprites entry (the pass's own, after its end): {sum(1 for _b, a in frozen if a == 1)} of {len(frozen)}")
        for fl in sorted(set(r["flags"] for r in ai if r["flags"] is not None)):
            S = [r["B"] for r in ai if r["flags"] == fl]
            print(f"  aiFlags {fl}: {len(S)} turns, B mean {sum(S) / len(S):.2f} max {max(S)}")
    A = [r for r in allrows if r["ch"] >= 2]
    tot, n = collections.Counter(), collections.Counter()
    for r in A:
        for c, v in r["cy"].items():
            tot[c] += v
        for c, v in r["cm"].items():
            n[c] += v
    ai_total = sum(r["aiCyc"] for r in A)
    print(f"== cycle table, {len(A)} AI turns (cycles from a Cmd_* entry to the next entry; pass total {ai_total / len(A):.0f} cycles = {ai_total / len(A) / F:.2f} frames per turn on average)")
    print("  command                              calls/turn  mean cycles/call  share of AI cycles")
    for c in sorted(n, key=lambda c: -tot[c])[:14]:
        print(f"  {c:36s} {n[c] / len(A):9.1f} {tot[c] / n[c]:17.0f} {tot[c] / ai_total:19.1%}")
    print(f"  AI_CalcDmg calls/turn {sum(r['counts'].get('AI_CalcDmg', 0) for r in A) / len(A):.1f}; pre-AI work in the pass (pass start to BattleAI_ChooseMoveOrAction) mean {sum(r['pre'] for r in A) / len(A):.0f} cycles")
    print("== model fits (AI turns of both scenes; B_pred = floor((K + predicted AI cycles) / 280896), K fitted on the training half)")
    cmds = ["Cmd_get_how_powerful_move_is", "Cmd_if_effect", "Cmd_if_type_effectiveness", "Cmd_if_can_faint", "Cmd_if_user_goes", "Cmd_count_usable_party_mons"]
    cx = lambda r: [1] + [r["cm"].get(c, 0) for c in cmds] + [r["counts"].get("AI_CalcDmg", 0), r["counts"].get("TypeCalc", 0) + r["counts"].get("AI_TypeCalc", 0)]
    def bx(r):
        mv = r["mv"]
        return [1, sum(1 for m, p, w in mv if w > 1), sum(1 for m, p, w in mv if w > 1 and p > 0), sum(1 for m, p, w in mv if w == 1)]
    seeds = sorted(set(r["seed"] for r in A))
    splits = {"turn parity": ([r for i, r in enumerate(A) if i % 2 == 0], [r for i, r in enumerate(A) if i % 2 == 1]),
              "seed parity": ([r for r in A if r["seed"] in set(seeds[::2])], [r for r in A if r["seed"] not in set(seeds[::2])])}
    for sname, (tr, te) in splits.items():
        print(f" split by {sname}: train {len(tr)}, held-out {len(te)}")
        evaluate("ceiling: the ROM's own AI cycles (perfect)", tr, te, lambda r: r["aiCyc"])
        tt, nn = collections.Counter(), collections.Counter()
        for r in tr:
            for c, v in r["cy"].items():
                tt[c] += v
            for c, v in r["cm"].items():
                nn[c] += v
        tab = {c: tt[c] / nn[c] for c in nn}
        evaluate("exact ROM command counts x mean cycle table", tr, te, lambda r: sum(tab.get(c, 0) * v for c, v in r["cm"].items()))
        w = lstsq([cx(r) for r in tr], [r["aiCyc"] for r in tr])
        evaluate("exact ROM command + calc counts, least squares", tr, te, lambda r: sum(a * b for a, b in zip(w, cx(r))))
        bw = {}
        for fl in (1, 7):
            S = [r for r in tr if r["flags"] == fl]
            if len(S) > 4:
                bw[fl] = lstsq([bx(r) for r in S], [r["aiCyc"] for r in S])
        evaluate("board only (foe moves: power, PP), per aiFlags", tr, te, lambda r: sum(a * b for a, b in zip(bw.get(r["flags"], [0] * 4), bx(r))))


def pixels(runs):
    """traces with a `px` list (a screen hash per frame boundary): of the frame transitions from the menu's draw to the first key read, how many left the whole screen unchanged"""
    turns = blocked = same = lone = 0
    for f in sorted(glob.glob(f"{runs}/*/ai-*.json")):
        for t in json.load(open(f))["traces"]:
            ev = t["events"]
            menu = next((e for e in ev if e[0] == "VBlankIntr" and len(e) > 5 and e[5] == "choose"), None)
            rk = [e for e in ev if e[0] == "ReadKeys"]
            if not t["complete"] or t["aiIn"] is None or menu is None or not t.get("px") or rk[-1][1] - menu[1] < 2:
                continue
            px = dict(t["px"])
            pairs = [(r - 1, r) for r in range(menu[1] + 1, rk[-1][1] + 1) if r in px and r - 1 in px]
            s_ = sum(1 for a, b in pairs if px[a] == px[b])
            turns, blocked, same, lone = turns + 1, blocked + len(pairs), same + s_, lone + (1 if len(pairs) - s_ == 1 else 0)
    print(f"== pixels ({runs}): {turns} turns with B >= 2; {same} of {blocked} frame transitions in the blocked window left the whole screen unchanged; turns with exactly one changing transition (the pass's last frame): {lone}")


if __name__ == "__main__":
    main(sys.argv[1])
    if len(sys.argv) > 2:
        pixels(sys.argv[2])
