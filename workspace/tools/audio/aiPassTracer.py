"""aic1: per-turn trace of the ROM's foe AI scoring pass (docs/aic1-ai-pass-input-block.md).

Hooked into soundEventProbe.drive_lab by ROM_AI_PASS_OUT=path (additive; unset = no tracer, no change to the drive). After every executed frame the tracer keeps a ring of the last three save
states. When gBattleMainFunc becomes HandleTurnActionSelectionState (the start of an action-selection round) it restores the state two frames back, single-steps the CPU through the same two
frames (the driver's own buttons) and on with no key, logging until the first ReadKeys after BattleAI_ChooseMoveOrAction returned (cap CAP_FRAMES), then restores the live state.
Per trace: every ReadKeys entry (a main-loop pass starts: frame, scanline, cycle in frame, master cycle, the player's controller), every Cmd_* entry of the AI (cycles to the next entry,
moveset slot, aiLogicId, script pointer), call counts (AI_CalcDmg, TypeCalc ...), AnimateSprites entries (the sprite bounce), BattleAI_ChooseMoveOrAction in / out, and a hash of the screen at every frame boundary (px: [frame, sha1[:12]]).
"""
import hashlib
import json
import subprocess
from pathlib import Path

from mgba import ffi

CAP_FRAMES = 90
RING = 3
FRAME_CYCLES = 280896
WATCHED = ("ReadKeys", "BattleAI_SetupAIData", "BattleAI_ChooseMoveOrAction", "OpponentHandleChooseAction", "OpponentHandleChooseMove", "AI_CalcDmg", "TypeCalc",
           "AI_TypeCalc", "AnimateSprites", "BattleMainCB2", "VBlankIntr")
LOGGED = ("ReadKeys", "BattleAI_SetupAIData", "BattleAI_ChooseMoveOrAction", "OpponentHandleChooseAction", "OpponentHandleChooseMove", "AnimateSprites", "BattleMainCB2", "VBlankIntr")


def all_symbols(ref):
    out = subprocess.run(["arm-none-eabi-nm", "-n", str(ref / "pokeemerald.elf")], capture_output=True, text=True, check=True).stdout
    return [(int(p[0], 16) & ~1, p[1], p[2]) for p in (line.split() for line in out.splitlines()) if len(p) == 3]


class AiPassTracer:
    def __init__(self, oracle, funcs, ref, out_path):
        self.oracle = oracle
        self.out_path = Path(out_path)
        self.sym = oracle.symbols
        syms = all_symbols(ref)
        self.cmd_addrs = {a: n for a, t, n in syms if t.lower() == "t" and n.startswith("Cmd_")}
        first = {}
        for a, t, n in syms:
            if t.lower() == "t":
                first.setdefault(n, a)
        self.watch = {first[n]: n for n in WATCHED if n in first}
        self.read_keys = first["ReadKeys"]
        self.choose_action = funcs.get("HandleInputChooseAction")
        self.select_func = first["HandleTurnActionSelectionState"]
        self.ring = []
        self.last_main = None
        self.traces = []

    def after_frame(self, buttons, frame_index):
        """call after oracle.advance(buttons); frame_index = executed frames so far"""
        core = self.oracle.core
        self.ring.append((frame_index, bytes(ffi.buffer(core.save_raw_state())), list(buttons)))
        if len(self.ring) > RING:
            self.ring.pop(0)
        main = self.oracle.read_u32(self.sym["gBattleMainFunc"]) & ~1
        rising = main == self.select_func and self.last_main is not None and self.last_main != self.select_func
        self.last_main = main
        if rising and len(self.ring) == RING:
            self.trace(frame_index)

    def trace(self, frame_index):
        oracle, core = self.oracle, self.oracle.core
        g = core._native
        cpu = g.cpu
        sym = self.sym
        live = self.ring[-1][1]
        start_idx, start_state, _ = self.ring[0]
        keys = [b for _i, _s, b in self.ring[1:]]
        core.load_raw_state(start_state)
        oracle._set_buttons([])
        fc0 = core.frame_counter
        cyc0 = g.timing.masterCycles
        frame_cycles0 = core.frame_cycles
        events, cmds, counts = [], [], {}
        board = ai_flags = None
        last_cmd = None
        ai_in = ai_out = ret = None
        complete = False
        steps = 0
        set_idx = -1
        px = []
        last_fc = fc0
        screen = oracle.screen
        px_len = screen.stride * oracle.height * 4
        gbs, resources, ai_ptr = sym["gBattlerControllerFuncs"], sym["gBattleResources"], sym.get("gAIScriptPtr")
        watch, cmd_addrs = self.watch, self.cmd_addrs
        while True:
            if set_idx < len(keys):  # buttons follow the driver's own frames, exactly
                rel = core.frame_counter - fc0
                if rel != set_idx:
                    set_idx = rel
                    oracle._set_buttons(keys[rel] if rel < len(keys) else [])
            elif steps & 0xFFF == 0 and core.frame_counter - fc0 > CAP_FRAMES:
                break
            core.step()
            steps += 1
            if core.frame_counter != last_fc:
                last_fc = core.frame_counter
                px.append([last_fc - fc0, hashlib.sha1(ffi.buffer(screen.buffer, px_len)[:]).hexdigest()[:12]])
            pc = (cpu.gprs[15] - (4 if cpu.executionMode else 8)) & ~1
            name = watch.get(pc)
            cmd = cmd_addrs.get(pc)
            is_ret = pc == ret
            if name is None and cmd is None and not is_ret:
                continue
            cyc = g.timing.masterCycles - cyc0
            fr = core.frame_counter - fc0
            if is_ret and ai_out is None:
                ai_out = cyc
                events.append(["AI_out", fr, g.video.vcount, core.frame_cycles, cyc])
                if last_cmd is not None and "cycles" not in last_cmd:
                    last_cmd["cycles"] = cyc - last_cmd["at"]
            if name is not None:
                counts[name] = counts.get(name, 0) + 1
                if name == "ReadKeys":
                    func = oracle.read_u32(gbs) & ~1
                    events.append([name, fr, g.video.vcount, core.frame_cycles, cyc, "choose" if func == self.choose_action else hex(func)])
                    if ai_out is not None:
                        complete = True
                        break
                elif name == "BattleAI_ChooseMoveOrAction":
                    events.append([name, fr, g.video.vcount, core.frame_cycles, cyc])
                    if ai_in is None:
                        ai_in, ret = cyc, cpu.gprs[14] & ~1
                        mons = sym["gBattleMons"]
                        board = bytes(oracle.read_u8(mons + i) for i in range(2 * 0x58)).hex()
                        ai_flags = oracle.read_u32(oracle.read_u32(oracle.read_u32(resources) + 5 * 4) + 12)
                elif name == "VBlankIntr":
                    func = oracle.read_u32(gbs) & ~1
                    events.append([name, fr, g.video.vcount, core.frame_cycles, cyc, "choose" if func == self.choose_action else hex(func)])
                elif name in LOGGED:
                    events.append([name, fr, g.video.vcount, core.frame_cycles, cyc])
            if cmd is not None:
                if last_cmd is not None and "cycles" not in last_cmd:
                    last_cmd["cycles"] = cyc - last_cmd["at"]
                ai = oracle.read_u32(oracle.read_u32(resources) + 5 * 4)
                last_cmd = {"cmd": cmd, "at": cyc, "frame": fr, "slot": oracle.read_u8(ai + 1), "logic": oracle.read_u8(ai + 0x11), "script": oracle.read_u32(ai_ptr) if ai_ptr else 0}
                cmds.append(last_cmd)
        if last_cmd is not None and "cycles" not in last_cmd:
            last_cmd["cycles"] = 0
        self.traces.append({"endFrame": frame_index, "startFrame": start_idx, "startCycleInFrame": frame_cycles0, "steps": steps, "events": events, "counts": counts, "cmds": cmds,
                            "aiIn": ai_in, "aiOut": ai_out, "complete": complete, "board": board, "aiFlags": ai_flags, "px": px})
        core.load_raw_state(live)
        oracle._set_buttons([])

    def write(self):
        self.out_path.write_text(json.dumps({"traces": self.traces, "frameCycles": FRAME_CYCLES}, separators=(",", ":")))
