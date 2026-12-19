#!/usr/bin/env python3
"""snd10: the ROM's foe AI move-choice CPU cost in the locked Solar Beam handoff, per AI command / per script path.

usage: python3 tools/run-mgba-probe.py OUT.json -- python3 tools/integration/snd10AiCost.py OUT.json LAB.json [--profile on|off]

Pass A (frame granularity) finds F2 = the first frame whose gBattlescriptCurrInstr is BattleScript_TwoTurnMovesSecondTurn and F1 = the last frame at or before it whose
script enters BattleScript_MoveEnd from elsewhere (the end of the charge turn). Pass B re-runs the lab to frame F1 - 1 and single-steps the CPU (core.step) to F2, reading the master cycle counter:
total cycles of the gap, the frames it crosses, the inclusive cycles of BattleAI_SetupAIData / BattleAI_ChooseMoveOrAction, and per AI command (every entry of a Cmd_* function:
its gAIScriptPtr script label + offset, the moveset slot, its cycles up to the next command entry, self cycles by function). Output JSON: gap, ai, cmds, funcs.
--gap-only: pass A only (frame granularity, ~8 s): f1, f2, frames = f2 - f1, entries (every frame the script enters BattleScript_MoveEnd) and hist (gLastLandedMoves / gLastMoves / gChosenMoveByBattler / gLastHitBy of battlers 0-1 at the last MoveEnd entry);
a run with 3 entries is a foe-first release (the foe's turn-2 move sits between), not the handoff gap. Full run adds typeCalcCallers (AI_TypeCalc calls by calling function) and a snap event (the foe's move history at OpponentHandleChooseAction)."""
import bisect
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
HARNESS = next(p for p in (ROOT, *ROOT.parents) if (p / "oracle/emerald_core.py").is_file())
sys.path.insert(0, str(HARNESS / "oracle"))
from emerald_core import EmeraldOracle  # noqa: E402
from battle_lab import BattleLab, validate_request  # noqa: E402

REF = (ROOT / "reference/pokeemerald").resolve()
PROFILES = {"on": ("battle-scene-on", "factory.json"), "off": ("battle-scene-off", "factory-battle-scene-off.json")}


def symbols():
    out = subprocess.run(["arm-none-eabi-nm", "-n", str(REF / "pokeemerald.elf")], capture_output=True, text=True, check=True).stdout
    pairs = []
    for line in out.splitlines():
        parts = line.split()
        if len(parts) == 3:
            pairs.append((int(parts[0], 16) & ~1, parts[1], parts[2]))
    return pairs


def main():
    out, req_path, rest = Path(sys.argv[1]), sys.argv[2], sys.argv[3:]
    profile, bootstrap = PROFILES[rest[rest.index("--profile") + 1] if "--profile" in rest else "on"]
    syms = symbols()
    by_name = {n: a for a, _t, n in syms}
    func_syms = sorted((a, n) for a, t, n in syms if t.lower() == "t")
    f_addrs = [a for a, _ in func_syms]
    all_syms = sorted((a, n) for a, _t, n in syms)
    all_addrs = [a for a, _ in all_syms]

    def label(addr):
        i = bisect.bisect_right(all_addrs, addr & ~1) - 1
        return f"{all_syms[i][1]}+{(addr & ~1) - all_syms[i][0]:#x}" if i >= 0 else hex(addr)

    def func_of(pc):
        i = bisect.bisect_right(f_addrs, pc) - 1
        return func_syms[i][1] if i >= 0 else "?"

    move_end = by_name["BattleScript_MoveEnd"]
    second = by_name["BattleScript_TwoTurnMovesSecondTurn"]
    request = json.loads(Path(req_path).read_text())
    request["profile"] = profile
    request.pop("replay", None)
    request = validate_request(request, profile)

    def fresh():
        oracle = EmeraldOracle(REF / "pokeemerald.gba", REF / "pokeemerald.map", HARNESS / "oracle/bootstrap" / bootstrap)
        BattleLab(oracle, profile).prepare(request)
        return oracle

    # pass A
    oracle = fresh()
    sym = oracle.symbols
    f1 = f2 = None
    hist = None
    entries = []
    was_in_end = False
    frame = 0
    for seg in request["trace"]["segments"]:
        for _ in range(seg["frames"]):
            oracle.advance(seg.get("buttons", []))
            frame += 1
            ptr = oracle.read_u32(sym["gBattlescriptCurrInstr"])
            if ptr == second:
                f2 = frame
                break
            in_end = move_end <= ptr < move_end + 0x40
            if in_end and not was_in_end:
                f1 = frame
                entries.append(frame)
                hist = {n: [oracle.read_u16(sym[n] + 2 * i) for i in range(2)] for n in ("gLastLandedMoves", "gLastMoves", "gChosenMoveByBattler")}
                hist["gLastHitBy"] = [oracle.read_u8(sym["gLastHitBy"] + i) for i in range(2)]
            was_in_end = in_end
        if f2 is not None:
            break
    if f1 is None or f2 is None:
        out.write_text(json.dumps({"error": "no release", "f1": f1, "f2": f2}))
        return
    if "--gap-only" in rest:
        out.write_text(json.dumps({"f1": f1, "f2": f2, "frames": f2 - f1, "entries": entries, "hist": hist}))
        return
    # pass B
    oracle = fresh()
    sym = oracle.symbols
    frame = 0
    for seg in request["trace"]["segments"]:
        for _ in range(seg["frames"]):
            if frame == f1 - 1:
                break
            oracle.advance(seg.get("buttons", []))
            frame += 1
        if frame == f1 - 1:
            break
    core = oracle.core
    g = core._native
    cpu = g.cpu
    ai_ptr_sym = sym.get("gAIScriptPtr")
    br = sym["gBattleResources"]
    tracked = {n: by_name[n] for n in ("BattleAI_SetupAIData", "BattleAI_ChooseMoveOrAction", "BattleAI_DoAIProcessing", "RecordLastUsedMoveByTarget") if n in by_name}
    entry_stack = {}
    incl = {n: 0 for n in tracked}
    incl_calls = {n: 0 for n in tracked}
    selfc = {}
    calls = {}
    cmds = []
    start_cycles = g.timing.masterCycles
    frame0 = core.frame_counter
    last_cmd = None
    prev_pc = cpu.gprs[15] - (4 if cpu.executionMode else 8)
    prev_cyc = start_cycles
    pending_exit = {}
    steps = 0
    end_cycles = None
    pc_to_tracked = {a: n for n, a in tracked.items()}
    watch = {by_name[n]: n for n in ("HandleTurnActionSelectionState", "OpponentHandleChooseAction", "OpponentHandleChooseMove", "OpponentBufferExecCompleted", "PlayerBufferExecCompleted", "BattleMainCB1", "SetActionsAndBattlersTurnOrder", "RunTurnActionsFunctions") if n in by_name}
    events = []
    per_frame = {}
    last_frame_seen = {}
    type_calc = by_name.get("AI_TypeCalc")
    callers = {}
    cmd_prefix = {a for a, n in func_syms if n.startswith("Cmd_")}
    while steps < 20_000_000:
        core.step()
        steps += 1
        cyc = g.timing.masterCycles
        d = cyc - prev_cyc
        prev_cyc = cyc
        # cycles of the instruction just executed belong to the function it was in (prev_pc)
        fn = func_of(prev_pc)
        selfc[fn] = selfc.get(fn, 0) + d
        pf = per_frame.setdefault(core.frame_counter - frame0, {})
        pf[fn] = pf.get(fn, 0) + d
        pc = (cpu.gprs[15] - (4 if cpu.executionMode else 8)) & ~1
        if pc in watch:
            fr = core.frame_counter - frame0
            key = (watch[pc], fr)
            if key not in last_frame_seen:
                last_frame_seen[key] = 1
                events.append([watch[pc], fr, g.video.vcount, cyc - start_cycles])
                if watch[pc] == "OpponentHandleChooseAction":
                    snap = {n: [oracle.read_u16(sym[n] + 2 * i) for i in range(4)] for n in ("gLastLandedMoves", "gChosenMoveByBattler", "gLastMoves", "gLastUsedMove") if n in sym}
                    snap["gLastHitBy"] = [oracle.read_u8(sym["gLastHitBy"] + i) for i in range(4)]
                    events.append(["snap", snap])
        if pc == type_calc:
            ck = func_of(cpu.gprs[14] & ~1)
            callers[ck] = callers.get(ck, 0) + 1
        if pc in pc_to_tracked:
            n = pc_to_tracked[pc]
            if n == "BattleAI_ChooseMoveOrAction":
                events.append(["AI_in", core.frame_counter - frame0, g.video.vcount, cyc - start_cycles])
            lr = cpu.gprs[14] & ~1
            pending_exit.setdefault(lr, []).append((n, cyc))
            calls[n] = calls.get(n, 0) + 1
        if pc in pending_exit and pending_exit[pc]:
            n, c0 = pending_exit[pc].pop()
            incl[n] += cyc - c0
            incl_calls[n] += 1
            if n == "BattleAI_ChooseMoveOrAction":
                events.append(["AI_out", core.frame_counter - frame0, g.video.vcount, cyc - start_cycles])
            if n == "BattleAI_DoAIProcessing" and last_cmd is not None and "cycles" not in last_cmd:
                last_cmd["cycles"] = cyc - start_cycles - last_cmd["at"]
        if pc in cmd_prefix:
            ai_ptr = oracle.read_u32(ai_ptr_sym) if ai_ptr_sym else 0
            ai = oracle.read_u32(oracle.read_u32(br) + 5 * 4)
            if last_cmd is not None:
                last_cmd["cycles"] = cyc - start_cycles - last_cmd["at"]
            last_cmd = {"cmd": func_of(pc), "script": label(ai_ptr), "slot": oracle.read_u8(ai + 1), "at": cyc - start_cycles, "frame": core.frame_counter - frame0}
            cmds.append(last_cmd)
        prev_pc = pc
        if oracle.read_u32(sym["gBattlescriptCurrInstr"]) == second:
            end_cycles = cyc
            break
    if last_cmd is not None and "cycles" not in last_cmd:
        last_cmd["cycles"] = 0
    per = {}
    for c in cmds:
        key = f'{c["slot"]}|{c["script"].split("+")[0]}'
        row = per.setdefault(key, [0, 0])
        row[0] += 1
        row[1] += max(0, c["cycles"])
    out.write_text(json.dumps({
        "f1": f1, "f2": f2, "steps": steps, "gapCycles": (end_cycles or 0) - start_cycles, "frames": core.frame_counter - frame0, "frameCycles": core.frame_cycles,
        "incl": incl, "inclCalls": incl_calls, "events": events, "typeCalcCallers": callers, "perFrame": {str(k): dict(sorted(v.items(), key=lambda kv: -kv[1])[:8]) for k, v in per_frame.items()}, "perScript": per, "ncmds": len(cmds), "cmds": cmds if "--cmds" in rest else [], "self": dict(sorted(selfc.items(), key=lambda kv: -kv[1])[:40]),
    }, separators=(",", ":")))


if __name__ == "__main__":
    main()
