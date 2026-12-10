#!/usr/bin/env python3
"""Frame catcher, gameplay check (fcl1, widened in fcl2): sets the engine's battle state at each action menu (engineStates.mjs) beside the
ROM's (rom/timeline.json "actionMenuStates", romRun.py battle_state()) and reports every menu where the two differ.

  python3 tools/frame-catcher/gameplayCompare.py ENGINE_STATES.json RUNDIR [--json OUT.json] [--report-md REPORT.md]

A state is {frame, battle, rng, turnNumber, battlers: [two active], party: {player: [...], opponent: [...]}} on both sides (ROM states also
carry turnStart: gRngValue on the frame the turn's action selection starts). Compared at each menu: the battle and turn number; each active
battler's species, HP, speed, stat stages, status1, four moves, PP and held item (gBattleMons); each side's whole party in order, with the
bench: personality, species, HP, status1, held item, moves and PP; the RNG (the ROM's value at the turn's start against the engine's at its
menu; a battle's first turn is forced equal by the driver and not counted). A ROM party record that fails its checksum (the frame ended
inside EncryptBoxMon) is a reader artifact: its species, item, moves and PP are not compared and it is counted.
Exit status 1 when a state differs, 0 when identical; --json writes the verdict, --report-md puts it at the top of report.md."""
import json, sys
from pathlib import Path

BATTLER_FIELDS = ("species", "hp", "speed", "stages", "status1", "moves", "pp", "item")
MON_FIELDS = ("species", "hp", "status1", "item", "moves", "pp")
ENCRYPTED = ("species", "item", "moves", "pp")
MARK_BEGIN, MARK_END = "<!-- gameplay:begin -->", "<!-- gameplay:end -->"


def diff_state(e, r):
    """[(path, ours, ROM)] for one menu, plus the count of ROM party records skipped as unreadable."""
    out, unreadable = [], 0
    for key in ("battle", "turnNumber"):
        if e[key] != r[key]:
            out.append((key, e[key], r[key]))
    for b, name in ((0, "player"), (1, "foe")):
        for field in BATTLER_FIELDS:
            if e["battlers"][b][field] != r["battlers"][b][field]:
                out.append((f"{name} active {field}", e["battlers"][b][field], r["battlers"][b][field]))
    for side in ("player", "opponent"):
        ep, rp = e["party"][side], r["party"][side]
        if len(ep) != len(rp):
            out.append((f"{side} party size", len(ep), len(rp)))
        epers, rpers = [m["personality"] for m in ep], [m["personality"] for m in rp]
        if epers != rpers:
            out.append((f"{side} party order (personalities)", epers, rpers))
        # the mons are paired by personality when both sides hold the same set (an order difference alone does not hide an HP / PP difference)
        by = {m["personality"]: m for m in rp} if sorted(epers) == sorted(rpers) else None
        for i, em in enumerate(ep):
            rm = by[em["personality"]] if by is not None else (rp[i] if i < len(rp) else None)
            if rm is None:
                continue
            if not rm.get("readable", True):
                unreadable += 1
            for field in MON_FIELDS:
                if field in ENCRYPTED and not rm.get("readable", True):
                    continue
                if em[field] != rm[field]:
                    out.append((f"{side} party[{i}] {field}", em[field], rm[field]))
    ts = r.get("turnStart")
    if ts is not None and not ts["forced"] and ts["rng"] != e["rng"]:
        out.append(("rng at the turn's action selection", e["rng"], ts["rng"]))
    return out, unreadable


def compare(eng, rom, stop=None):
    """`stop`: why the ROM run ended (rom/timeline.json "stop"). A ROM that shows fewer menus than the engine is "partial" (its run stopped,
    a driver limit: the menus it did show are compared); more menus than the engine, a menu the engine never shows, is "different"."""
    n = min(len(eng), len(rom))
    res = {"engineMenus": len(eng), "romMenus": len(rom), "compared": n, "differingMenus": 0, "unreadableRecords": 0, "rngCompared": 0,
           "rngForced": 0, "battles": [], "menuCountsDiffer": len(eng) != len(rom), "romStop": stop}
    seen = {}
    for i in range(n):
        e, r = eng[i], rom[i]
        ts = r.get("turnStart")
        if ts is not None:
            res["rngForced" if ts["forced"] else "rngCompared"] += 1
        diffs, unreadable = diff_state(e, r)
        res["unreadableRecords"] += unreadable
        if not diffs:
            continue
        res["differingMenus"] += 1
        if e["battle"] not in seen:
            seen[e["battle"]] = {"menu": i, "battle": e["battle"], "oursFrame": e["frame"], "romFrame": r["frame"],
                                 "differences": [{"path": p, "ours": a, "rom": b} for p, a, b in diffs]}
            res["battles"].append(seen[e["battle"]])
    res["verdict"] = ("different" if res["differingMenus"] or len(rom) > len(eng) else "partial" if len(rom) < len(eng) else "identical" if n else "nothing compared")
    return res


def headline(res):
    if res["verdict"] == "nothing compared":
        return "nothing compared (no battle action menu on either side)"
    if res["verdict"] == "identical":
        extra = f" ({res['unreadableRecords']} ROM party records unreadable at a menu, their species / item / moves / PP skipped)" if res["unreadableRecords"] else ""
        return f"identical at all {res['compared']} action menus{extra}"
    if res["verdict"] == "partial":
        return (f"identical at the {res['compared']} menus the ROM run reached, but it stopped before the engine's {res['engineMenus']} "
                f"(driver stop: {res['romStop']}); the rest is not compared")
    if res["battles"]:
        f = res["battles"][0]
        d = f["differences"][0]
        return (f"DIFFERENT: first at menu #{f['menu']} (battle {f['battle']}, ours frame {f['oursFrame']} / ROM frame {f['romFrame']}): "
                f"{d['path']} ours {d['ours']} / ROM {d['rom']}"
                + (f" (+{len(f['differences']) - 1} more fields)" if len(f["differences"]) > 1 else "")
                + f"; {res['differingMenus']} of {res['compared']} menus differ")
    return f"DIFFERENT: the ROM shows a menu the engine does not (ours {res['engineMenus']} / ROM {res['romMenus']} menus)"


def block(res, text_line=None):
    L = [MARK_BEGIN, "## Gameplay", "", f"**Gameplay: {headline(res)}.**", ""]
    if res["verdict"] == "nothing compared":
        return "\n".join(L + [MARK_END, ""])
    if text_line:
        L += [f"Messages: {text_line}", ""]
    L += [f"Compared at every battle action menu ({res['compared']} of ours {res['engineMenus']} / ROM {res['romMenus']}): both active battlers' species, HP, speed, "
          "stat stages, status1, four moves, PP, held item; both whole parties (bench included) in order: personality, species, HP, status1, held item, moves, PP; "
          f"the RNG at the turn's start ({res['rngCompared']} menus compared; {res['rngForced']} menus in a battle's first turn are not, the driver sets that RNG).", ""]
    for f in res["battles"]:
        L.append(f"- battle {f['battle']}, menu #{f['menu']} (ours frame {f['oursFrame']} / ROM frame {f['romFrame']}): "
                 + "; ".join(f"{d['path']} ours {d['ours']} / ROM {d['rom']}" for d in f["differences"][:12]))
    L += ["", MARK_END, ""]
    return "\n".join(L)


def put_in_report(path, text):
    """The block right under the report's title line, replacing a block put there before."""
    old = Path(path).read_text()
    if MARK_BEGIN in old:
        a, b = old.index(MARK_BEGIN), old.index(MARK_END) + len(MARK_END)
        old = old[:a] + old[b:].lstrip("\n")
    lines = old.split("\n", 1)
    new = (lines[0] + "\n\n" + text + "\n" + (lines[1] if len(lines) > 1 else "")) if lines[0].startswith("#") else text + "\n" + old
    Path(path).write_text(new)


def main():
    args = sys.argv[1:]
    opt = lambda name: args[args.index(name) + 1] if name in args else None
    eng = json.loads(Path(args[0]).read_text())
    timeline = json.loads((Path(args[1]) / "rom" / "timeline.json").read_text())
    rom = timeline["actionMenuStates"]
    res = compare(eng, rom, timeline.get("stop"))
    print(f"{len(eng)} engine / {len(rom)} ROM action menus")
    print(f"gameplay: {headline(res)}")
    for f in res["battles"]:
        print(f"battle {f['battle']}, menu #{f['menu']} ours frame {f['oursFrame']} / ROM frame {f['romFrame']}:")
        for d in f["differences"]:
            print(f"  {d['path']}: ours {d['ours']} / ROM {d['rom']}")
    if opt("--json"):
        Path(opt("--json")).write_text(json.dumps(res))
    if opt("--report-md"):
        text_line = Path(opt("--text-line")).read_text().strip() if opt("--text-line") and Path(opt("--text-line")).exists() else None
        put_in_report(opt("--report-md"), block(res, text_line))
    sys.exit(1 if res["verdict"] == "different" else 0)


if __name__ == "__main__":
    main()
