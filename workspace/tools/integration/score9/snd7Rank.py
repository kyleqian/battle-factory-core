#!/usr/bin/env python3
"""snd7 S11 sound residual ranking (the snd2 method, rerunnable; analysis only, reads finished score9 runs, no ROM).
usage (from workspace/, with .integration reachable as for segdiff.py):
  snd7Rank.py collect RUN LABEL OUT.jsonl     one JSON line per window with scored ROM rows (appends; LABEL tags the run, e.g. tune / t2h)
  snd7Rank.py rank ALL.jsonl [--top 15] [--tune LABEL] [--held LABEL] [--base LABEL]
                                              table A (first differing ROM row class, both scenes) and table B (large steps, abs >= 3)
                                              per class: windows / mass / share / tuning corpora / T2H windows: mass / median first offset /
                                              share of the class's step mass in +-1 and +-2 steps; --base adds that run's class mass for a delta
  snd7Rank.py exposure ALL.jsonl [--tune LABEL] [--held LABEL]
                                              the tbd10 / tbd8 question: windows a menu-turn handoff change cannot move vs the Speed Boost
                                              turn-end windows (holder in, a Splash / two-turn charge head) whose next turn is in the same window
  snd7Rank.py shapes ALL.jsonl [--top 30]    recurring one-signed large-step shapes over ALL occurrences (exact ones included): (scene, row, preceding row, gap side)
                                              with >= 4 steps abs >= 3, >= 80 % one sign, >= 3 tuning corpora; ranked by step mass
  snd7Rank.py whatif ALL.jsonl SCENE ROW PREV GAPSIDE SHIFT   shift ROW (after PREV, gap side lt90 / ge90 / any) and the rest of its window
Windows: segdiff.windows() (menuK = menu open -> commit, resK = commit -> next menu open; SE_SELECT not scored); offsets are engine minus ROM rows.
Typical run (about 20 s per collect):
  python3 tools/integration/score9/snd7Rank.py collect snd6 tune /tmp/snd7/all.jsonl
  python3 tools/integration/score9/snd7Rank.py collect snd6h t2h /tmp/snd7/all.jsonl
  python3 tools/integration/score9/snd7Rank.py collect tbd9 tbd9 /tmp/snd7/all.jsonl      # optional: the snd2 baseline for --base
  python3 tools/integration/score9/snd7Rank.py rank /tmp/snd7/all.jsonl --base tbd9
  python3 tools/integration/score9/snd7Rank.py exposure /tmp/snd7/all.jsonl"""
import json, re, statistics, sys
from collections import defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import segdiff as SD  # noqa: E402

R = HERE.parent.parent.parent / "reference/pokeemerald"
CONST = R / "include/constants"
MOVES = {int(m.group(2)): m.group(1) for m in re.finditer(r"#define MOVE_(\w+) (\d+)\n", (CONST / "moves.h").read_text())}
MOVE_ID = {v: k for k, v in MOVES.items()}
SPEC = {int(m.group(2)): m.group(1) for m in re.finditer(r"#define SPECIES_(\w+) (\d+)\n", (CONST / "species.h").read_text())}
SONG = {}
for m in re.finditer(r"#define ((?:SE|MUS)_\w+)\s+(\d+)", (CONST / "songs.h").read_text()):
    SONG.setdefault(int(m.group(2)), m.group(1))
POWER = {MOVE_ID[m.group(1)]: int(m.group(2)) for m in re.finditer(r"\[MOVE_(\w+)\] =\s*\{[^}]*?\.power = (\d+)", (R / "src/data/battle_moves.h").read_text()) if m.group(1) in MOVE_ID}
TWO_TURN = {MOVE_ID[n] for n in ("RAZOR_WIND", "SOLAR_BEAM", "FLY", "DIG", "SKULL_BASH", "SKY_ATTACK", "DIVE", "BOUNCE")}
ABILITY_SPEED_BOOST = 3
GAP = 90  # ANIM after ANIM: < 90 rows = inside one body, >= 90 = the next action (snd2)


def nm(kind, i):
    return f"cry:{SPEC.get(i, i)}" if kind == "cry" else SONG.get(i, f"{kind}{i}")


def fam(name):
    if name.startswith("cry:"):
        return "CRY"
    return {"START": "START", "SE_NOT_EFFECTIVE": "HIT", "SE_EFFECTIVE": "HIT", "SE_SUPER_EFFECTIVE": "HIT", "SE_M_STAT_INCREASE": "STAT", "SE_M_STAT_DECREASE": "STAT",
            "SE_BALL_TRAY_ENTER": "TRAY", "SE_BALL_OPEN": "BALL", "SE_LOW_HEALTH": "LOWHP", "SE_FAINT": "FAINT", "SE_SHINY": "SE_SHINY"}.get(
        name, "ANIM" if name.startswith("SE_M_") else ("BGM" if name.startswith("MUS_") or name.startswith("bgm") else name))


def cls(row, prev, gap):
    a, b = fam(row), fam(prev)
    if a == "ANIM" and b == "ANIM":
        return f"ANIM after ANIM ({'gap >= 90' if gap >= GAP else 'gap < 90'})"
    return f"{a} after {b}"


def collect(run, label, out_path):
    rd = SD.resolve_run(run)
    out = open(out_path, "a")
    n = 0
    for (corpus, scene), st in sorted(SD.run_cells(rd).items()):
        if not st.startswith("done"):
            continue
        d, seeds = SD.seed_files(rd, corpus, scene)
        for seed in seeds:
            eng, drv, rom = SD.load_seed(d, seed, scene)
            tl = {r[0]: r for r in eng["timeline"]}
            decs = [x for x in eng["decisions"] if x["commitFrame"] is not None]
            wide = eng.get("wide") or []
            anchors = drv["drive"]["anchors"]
            for name, (mass, rr, ex) in SD.windows(eng, drv, rom).items():
                if not rr:
                    continue
                k = int(re.sub(r"\D", "", name))
                rows = sorted(rr.items())
                lo = anchors[k]["commitFrame"] if name.startswith("res") else anchors[k]["menuOpenFrame"]
                i = next((j for j, (_, s) in enumerate(rows) if s != 0), 0)
                key, off = rows[i]
                prev = rows[i - 1][0] if i else None
                t = tl.get(decs[k]["commitFrame"]) if k < len(decs) else None
                ctx = None
                if k < len(decs) and k < len(wide) and wide[k]:
                    bs = wide[k]["battlers"]
                    dec = decs[k]
                    pmove = bs[0]["moves"][dec["slot"]] if dec.get("kind") == "move" and dec.get("slot") is not None else None
                    foe = bs[1] if len(bs) > 1 else None
                    ctx = {"kind": dec.get("kind"), "pmove": pmove, "abil": [b["ability"] for b in bs],
                           "foeK": sum(1 for m, p in zip(foe["moves"], foe["pp"]) if m and m != MOVE_ID["FOCUS_PUNCH"] and p > 0 and POWER.get(m, 0) > 1) if foe else None,
                           "foeStatus2": foe["status2"] if foe else None}
                out.write(json.dumps({"run": label, "corpus": corpus, "scene": scene, "seed": seed, "seg": name, "dec": k, "mass": mass,
                                      "fd": nm(key[1], key[2]), "fdRel": key[0] - lo, "off": off,
                                      "prev": nm(prev[1], prev[2]) if prev else "START", "prevRel": (prev[0] - lo) if prev else 0,
                                      "moves": [MOVES.get(t[5], t[5]), MOVES.get(t[6], t[6])] if t else None, "ctx": ctx, "nextAnchor": k + 1 < len(anchors),
                                      "rows": [[kk[0] - lo, nm(kk[1], kk[2]), s] for (kk, s) in rows]}) + "\n")
                n += 1
    print(f"{run} -> {label}: {n} windows appended to {out_path}")


def load(path):
    return [json.loads(line) for line in open(path)]


def steps(w):
    """(row, prev, gap, step, step mass): the window's mass split over its steps by abs(step) * rows to the window end (snd2 method 3)."""
    rows = [r for r in w["rows"] if isinstance(r[2], int)]
    n, last, prev, cand = len(rows), 0, ("START", 0), []
    for i, (rel, name, st) in enumerate(rows):
        if st != last:
            cand.append((i, name, prev[0], rel - prev[1], st - last))
            last = st
        prev = (name, rel)
    ws = [abs(s) * (n - i) for (i, _, _, _, s) in cand]
    tot = sum(ws) or 1
    return [(name, p, gap, s, w["mass"] * c / tot) for (i, name, p, gap, s), c in zip(cand, ws)]


def rank(W, top, tune, held, base):
    scenes = ("on", "off")
    tot = {(r, s): sum(w["mass"] for w in W if w["run"] == r and w["scene"] == s) for r in {w["run"] for w in W} for s in scenes}
    for (r, s), m in sorted(tot.items()):
        print(f"total {r} {s}: {m}")
    pos = [w for w in W if w["mass"] > 0]
    A = defaultdict(list)
    for w in pos:
        A[(cls(w["fd"], w["prev"], w["fdRel"] - w["prevRel"]), w["scene"], w["run"])].append(w)
    names = defaultdict(int)
    for (c, s, r), ws in A.items():
        if r in (tune, held):
            names[c] += sum(w["mass"] for w in ws)
    print(f"\n## Table A: first differing ROM row class, top {top} by mass (tuning {tune} + held-out {held}, both scenes)")
    print("cells: windows / mass (share of the scene's tuning mass) / tuning corpora / seeds / T2H windows: mass / median first offset / share of the class's step mass in abs 1 | abs 2 steps / sign +:-"
          + (f" / {base} mass" if base else ""))
    print("| # | class | ON | OFF | total (incl. T2H) |\n|---|---|---|---|---:|")
    for i, (c, m) in enumerate(sorted(names.items(), key=lambda x: -x[1])[:top], 1):
        cells = []
        for s in scenes:
            ws, hs, bs = A.get((c, s, tune), []), A.get((c, s, held), []), A.get((c, s, base), []) if base else []
            if not ws and not hs:
                cells.append("-")
                continue
            mass = sum(w["mass"] for w in ws)
            st = [x for w in ws + hs for x in steps(w)]
            sm = sum(x[4] for x in st) or 1
            s1, s2 = sum(x[4] for x in st if abs(x[3]) == 1) / sm, sum(x[4] for x in st if abs(x[3]) == 2) / sm
            offs = [w["off"] for w in ws + hs if isinstance(w["off"], int)]
            cells.append(f"{len(ws)} / **{mass:,}** ({100 * mass / max(tot.get((tune, s), 1), 1):.1f}%) / {len({w['corpus'] for w in ws})} / {len({(w['corpus'], w['seed']) for w in ws})}"
                         f" / {len(hs)}: {sum(w['mass'] for w in hs)} / {statistics.median(offs) if offs else '-':+g} / {100 * s1:.0f}% | {100 * s2:.0f}%"
                         f" / {sum(1 for o in offs if o > 0)}+ {sum(1 for o in offs if o < 0)}-" + (f" / {sum(w['mass'] for w in bs):,}" if base else ""))
        print(f"| {i} | {c} | {cells[0]} | {cells[1]} | {m:,} |")
    for r in (tune, held) + ((base,) if base else ()):
        for s in scenes:
            st = [x for w in pos if w["run"] == r and w["scene"] == s for x in steps(w)]
            sm = sum(x[4] for x in st) or 1
            print(f"steps {r} {s}: abs1 {100 * sum(x[4] for x in st if abs(x[3]) == 1) / sm:.1f}% abs2 {100 * sum(x[4] for x in st if abs(x[3]) == 2) / sm:.1f}%"
                  f" abs>=3 {sum(x[4] for x in st if abs(x[3]) >= 3):,.0f} ({100 * sum(x[4] for x in st if abs(x[3]) >= 3) / sm:.1f}%)")
    print("\n## Table B: large steps (abs >= 3) by (row, preceding row, gap side), step-attributed; windows / mass / tuning corpora / T2H mass / median step / sign")
    B = defaultdict(lambda: defaultdict(list))
    for w in pos:
        if w["run"] not in (tune, held):
            continue
        for (row, p, gap, s, m) in steps(w):
            if abs(s) >= 3:
                B[(cls(row, p, gap), w["scene"])][w["run"]].append((w, s, m))
    rowsB = sorted(B.items(), key=lambda x: -sum(m for v in x[1].values() for (_, _, m) in v))[:top]
    print("| # | class | scene | tuning windows / mass / corpora | T2H windows / mass | median step | sign +:- |\n|---|---|---|---|---|---|---|")
    for i, ((c, s), d) in enumerate(rowsB, 1):
        tw, hw = d.get(tune, []), d.get(held, [])
        allst = [x[1] for x in tw + hw]
        print(f"| {i} | {c} | {s.upper()} | {len({id(x[0]) for x in tw})} / **{sum(x[2] for x in tw):,.0f}** / {len({x[0]['corpus'] for x in tw})} | {len({id(x[0]) for x in hw})} / {sum(x[2] for x in hw):,.0f}"
              f" | {statistics.median(allst):+g} | {sum(1 for x in allst if x > 0)}:{sum(1 for x in allst if x < 0)} |")


def exposure(W, tune, held):
    """tbd10: the menu-branch handoff delay sits before the next menu-open anchor, so it moves no scored row of a menu turn (rows are relative to the commit,
    the window ends at the menu open); only a window whose next turn has no menu (a locked continuation) carries a turn-end handoff inside it.
    tbd8 (b) trims fire on a Speed Boost turn end after a Splash / charge-turn head; the ones a score9 window can see are those followed by a locked turn."""
    for r in (tune, held):
        ws = [w for w in W if w["run"] == r and w["seg"].startswith("res") and w["ctx"]]
        sb = [w for w in ws if ABILITY_SPEED_BOOST in w["ctx"]["abil"]]
        lock = [w for w in ws if w["ctx"]["pmove"] in TWO_TURN]
        sbl = [w for w in sb if w["ctx"]["pmove"] in TWO_TURN or MOVE_ID["SPLASH"] in (w["ctx"]["pmove"],)]
        menuk = [w for w in ws if w["ctx"]["foeK"] is not None and w["ctx"]["foeK"] >= 2]
        print(f"{r}: res windows {len(ws)}; foe k >= 2 at the decision (tbd10's menu-rule domain) {len(menuk)} windows, mass {sum(w['mass'] for w in menuk):,}"
              " (moved by a menu handoff: 0 rows, the delay is before the menu-open anchor)")
        print(f"{r}: Speed Boost holder active {len(sb)} windows, mass {sum(w['mass'] for w in sb):,}; player two-turn charge {len(lock)} windows, mass {sum(w['mass'] for w in lock):,};"
              f" both (tbd8 (b) charge / Splash head, next turn locked: the only windows a trim re-fit can move) {len(sbl)}, mass {sum(w['mass'] for w in sbl):,}")
        for w in sorted(sbl, key=lambda w: -w["mass"])[:12]:
            sbrows = [x for x in w["rows"] if x[1] == "SE_M_STAT_INCREASE"]
            print(f"   {w['corpus']} {w['scene']} s{w['seed']} {w['seg']} mass {w['mass']} moves {w['moves']} abil {w['ctx']['abil']} foeK {w['ctx']['foeK']}"
                  f" first {w['fd']} {w['off']} after {w['prev']}; offsets {[x[2] for x in w['rows']][:24]}; 239 rows {[(x[0], x[2]) for x in sbrows][:6]}")
        for s in ("on", "off"):
            lw = [w for w in lock if w["scene"] == s]
            print(f"   {r} {s}: player two-turn charge windows {len(lw)}, mass {sum(w['mass'] for w in lw):,}, corpora {len({w['corpus'] for w in lw})}")


def shapes(W, top, tune, held):
    occ = defaultdict(lambda: {"n": 0, "big": [], "corp": set(), "hm": 0.0, "m": 0.0, "win": []})
    for w in W:
        if w["run"] not in (tune, held):
            continue
        rows = [r for r in w["rows"] if isinstance(r[2], int)]
        sm = defaultdict(float)
        for (row, p, gap, s, m) in (steps(w) if w["mass"] > 0 else []):
            sm[(row, p, gap, s)] += m
        last = 0
        for i, (rel, name, st) in enumerate(rows):
            p = rows[i - 1] if i else [0, "START", 0]
            o = occ[(w["scene"], name, p[1], "ge90" if rel - p[0] >= GAP else "lt90")]
            o["n"] += 1
            d = st - last
            if abs(d) >= 3:
                m = sm.get((name, p[1], rel - p[0], d), 0)
                o["big"].append(d); o["m"] += m
                if w["run"] == held:
                    o["hm"] += m
                else:
                    o["corp"].add(w["corpus"])
                o["win"].append(f"{w['corpus']} s{w['seed']} {w['seg']} {d:+d} gap {rel - p[0]} {w['moves']}")
            last = st
    out = []
    for k, o in occ.items():
        b = o["big"]
        pos = sum(1 for x in b if x > 0)
        if len(b) >= 4 and max(pos, len(b) - pos) / len(b) >= 0.8 and len(o["corp"]) >= 3:
            out.append((o["m"], k, o))
    for m, k, o in sorted(out, key=lambda x: -x[0])[:top]:
        b = sorted(o["big"])
        print(f"{m:6.0f} {k[0].upper()} {k[1]} after {k[2]} ({k[3]}): {o['n']} occurrences, {len(b)} large ({sum(1 for x in b if x > 0)}+ {sum(1 for x in b if x < 0)}-),"
              f" median {b[len(b) // 2]:+d}, {len(o['corp'])} tuning corpora, T2H {o['hm']:.0f}")
        print("        " + "; ".join(o["win"][:5]))


def whatif(W, scene, row, prev, side, d):
    res = defaultdict(lambda: [0, 0, 0, 0, 0])
    for w in W:
        if w["scene"] != scene:
            continue
        shift, new, hit = 0, [], False
        rows = [r for r in w["rows"] if isinstance(r[2], int)]
        for i, (rel, name, st) in enumerate(rows):
            p = rows[i - 1] if i else [0, "START", 0]
            gap = rel - p[0]
            if fam(name) == row or name == row:
                if (fam(p[1]) == prev or p[1] == prev) and (side == "any" or (side == "ge90") == (gap >= GAP)):
                    shift += d
                    hit = True
            new.append(st + shift)
        if hit:
            b, a = sum(abs(r[2]) for r in rows), sum(abs(x) for x in new)
            x = res[w["run"]]
            x[0] += 1; x[1] += b; x[2] += a; x[3] += a < b; x[4] += a > b
    for r, (n, b, a, better, worse) in sorted(res.items()):
        print(f"{r} {scene}: {row} after {prev} ({side}) {d:+d}: {n} windows, {b:,} -> {a:,} ({a - b:+,}), {better} better / {worse} worse")


def main(argv):
    if len(argv) < 2:
        print(__doc__)
        return 2
    opt = lambda k, dflt: argv[argv.index(k) + 1] if k in argv else dflt  # noqa: E731
    if argv[0] == "collect":
        collect(argv[1], argv[2], argv[3])
    elif argv[0] == "rank":
        rank(load(argv[1]), int(opt("--top", 15)), opt("--tune", "tune"), opt("--held", "t2h"), opt("--base", None))
    elif argv[0] == "exposure":
        exposure(load(argv[1]), opt("--tune", "tune"), opt("--held", "t2h"))
    elif argv[0] == "shapes":
        shapes(load(argv[1]), int(opt("--top", 30)), opt("--tune", "tune"), opt("--held", "t2h"))
    elif argv[0] == "whatif":
        whatif(load(argv[1]), argv[2], argv[3], argv[4], argv[5], int(argv[6]))
    else:
        print(__doc__)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
