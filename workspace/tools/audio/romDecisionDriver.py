"""aud243d: closed-loop ROM input driver for the census replay (docs/aud243d-rom-driver.md).

Drives the ROM's player controller by MENU STATE with the engine's DECISION list (soundCensusRomReplay.ts `decisions`) instead of replaying frame-timed engine
inputs. `RomDriver.step(obs)` maps one observation of ROM state to the buttons of the next frame; the lab process (soundEventProbe.py lab --drive) records the
executed run-length segments, which are then frozen as an ordinary open-loop trace. The module needs no emulator: tests feed `obs` dicts.

State detection is by controller-function address (gBattlerControllerFuncs[0], Thumb bit stripped). `HandleInputChooseAction` exists twice in the ELF (player
controller and Pokedude), so the player's copy is the one inside battle_controller_player.o's .text range of the linker map.
"""
import os, re, subprocess
from pathlib import Path

FUNC_NAMES = ("HandleInputChooseAction", "HandleInputChooseMove", "WaitForMonSelection", "Task_HandleChooseMonInput")
END_FUNC_NAMES = ("HandleEndTurn_BattleWon", "HandleEndTurn_BattleLost")
# rpa9: a forfeit (RUN, YES) ends the battle as B_OUTCOME_FORFEITED through this one (sEndTurnFuncsTable); only decisions with an `action` add it to the end functions.
FORFEIT_END_FUNC_NAME = "HandleEndTurn_FinishBattle"
# rpa9: the forfeit question (forfeityesnobox) is answered by this controller function.
YESNO_FUNC_NAME = "PlayerHandleYesNoInput"
# bal1: CursorCb_SendMon (the SEND OUT / SHIFT confirm) accepts the switch and starts the party menu's close fade as this task; the engine commits a real switch at that confirm.
PARTY_CLOSE_TASK_NAME = "Task_ClosePartyMenuAndSetCB2"
# rpa5: SELECT in the move menu hands the controller to HandleMoveSwitching (battle_controller_player.c:599-612, :668-840) until A / SELECT confirms the swap.
MOVE_SWITCHING_FUNC_NAME = "HandleMoveSwitching"
MOVE_SWITCH_SELECT_FRAMES = 4  # frames SELECT may take to show HandleMoveSwitching before the ROM is said to have ignored it
# parity-mac fourth pass: gBattleMainFunc is this function while the ROM collects the turn's actions (battle_main.c HandleTurnActionSelectionState) and another one
# while a turn runs. A decision the ROM took makes gBattleMainFunc leave it before the next menu; a decision the ROM REFUSED shows a menu again without leaving
# it: a move that cannot be selected (TrySetCantSelectMoveBattleScript) plays its message and re-opens the MOVE menu (stateIdAfterSelScript =
# STATE_WAIT_ACTION_CHOSEN with B_ACTION_USE_MOVE, battle_main.c:4380-4389); a switch under a trap (party_menu.c TrySwitchInPokemon) keeps the party menu open.
SELECTION_FUNC_NAME = "HandleTurnActionSelectionState"
# Frames a committed switch may keep the party menu open (the close fade is about 70 frames); longer means the ROM refused it and the menu waits for input.
PARTY_COMMIT_FRAME_CAP = 600
# A refusal probe in the party menu: A is pulsed this long (SHIFT, then the refusal message), then B backs out to the action menu.
PARTY_PROBE_A_FRAMES = 150
DECISION_KINDS = ("move", "switch", "switch-refused", "move-refused")
# rpa9: a decision {kind: "action", action} is a BAG / RUN visit of the action menu (REPLAY_BATTLE_ACTION); it comes before the turn's own decisions.
BATTLE_ACTIONS = ("bag", "run-no", "run-b", "run-yes", "party-b", "party-cancel", "party-wander", "party-sub-b", "party-summary", "summary-pages", "summary-move", "summary-mon", "menu-wander", "menu-b-start", "move-b", "text-hold-a", "text-stray", "forced-summary", "forced-b")
ACTION_CURSOR = {"bag": 1, "run-no": 3, "run-b": 3, "run-yes": 3, "party-b": 2, "party-cancel": 2, "party-wander": 2, "party-sub-b": 2, "party-summary": 2, "summary-pages": 2, "summary-move": 2, "summary-mon": 2, "forced-summary": 2, "forced-b": 2}  # gActionSelectionCursor: bit 0 right column, bit 1 lower row
ACTION_CAP = 1500  # frames an action may take before the ROM is said to be stuck in it
# rpa11: the party-menu visits of the action menu (REPLAY_BATTLE_ACTION=N:T:party-*, inventory rows B8 / B9 / B10): POKEMON (cursor 2), then the plan's presses, each sent only when its screen takes input.
# A step is (screen, key): screen party | sub (the row's SUMMARY / CANCEL window) | summary; a key "@N" is the party cursor to slot N by UP / DOWN presses (no press when it is there), "@cancel" to CANCEL (7).
PARTY_ACTIONS = ("party-b", "party-cancel", "party-wander", "party-sub-b", "party-summary", "summary-pages", "summary-move", "summary-mon")
PARTY_PLANS = {
    "party-b": [("party", "B")],
    "party-cancel": [("party", "@cancel"), ("party", "A")],
    "party-wander": [("party", "DOWN"), ("party", "DOWN"), ("party", "DOWN"), ("party", "UP"), ("party", "UP"), ("party", "B")],
    "party-sub-b": [("party", "@1"), ("party", "A"), ("sub", "B"), ("party", "B")],
    "party-summary": [("party", "@1"), ("party", "A"), ("sub", "DOWN"), ("sub", "A"), ("summary", "RIGHT"), ("summary", "RIGHT"), ("summary", "DOWN"), ("summary", "B"), ("sub", "B"), ("party", "B")],  # the party menu comes back from the summary with the row's window open (engine: menuAfterSummaryReturn)
}
# rpa14: the summary's other pages (A on slot 1's row, SUMMARY, then the keys; the visit leaves by B, B, B). msel: the move-select mode of a moves page (A there; Task_HandleInput_MoveSelect; cursor = firstMoveIndex, CANCEL 4).
SUMMARY_OPEN = [("party", "@1"), ("party", "A"), ("sub", "DOWN"), ("sub", "A")]
SUMMARY_CLOSE = [("summary", "B"), ("sub", "B"), ("party", "B")]
PARTY_PLANS["summary-pages"] = SUMMARY_OPEN + [("summary", k) for k in ("RIGHT", "RIGHT", "RIGHT", "RIGHT", "LEFT", "LEFT", "LEFT", "LEFT")] + SUMMARY_CLOSE
PARTY_PLANS["summary-move"] = SUMMARY_OPEN + [("summary", "RIGHT"), ("summary", "RIGHT"), ("summary", "A"), ("msel", "DOWN"), ("msel", "DOWN"), ("msel", "UP"), ("msel", "DOWN"), ("msel", "DOWN"), ("msel", "DOWN"), ("msel", "DOWN"), ("msel", "B"),
    ("summary", "A"), ("msel", "A"), ("summary", "RIGHT"), ("summary", "A"), ("msel", "B")] + SUMMARY_CLOSE
PARTY_PLANS["summary-mon"] = SUMMARY_OPEN + [("summary", k) for k in ("DOWN", "DOWN", "UP", "UP", "UP", "RIGHT", "DOWN", "DOWN", "DOWN", "UP", "UP", "UP", "RIGHT", "DOWN", "UP", "DOWN", "UP", "RIGHT", "DOWN", "UP")] + SUMMARY_CLOSE
PARTY_CANCEL_SLOT = 7  # gPartyMenu.slotId of the CANCEL button
# rpa14: the forced-replacement menu (PARTY_ACTION_SEND_OUT: B and A on CANCEL only play SE_FAILURE, party_menu.c:1378-1384). The plan runs at the first forced menu of the entry's turn, then the planned switch is made as before.
FORCED_ACTIONS = ("forced-summary", "forced-b")
FORCED_PLANS = {
    "forced-summary": [("party", "@1"), ("party", "A"), ("sub", "DOWN"), ("sub", "A"), ("summary", "RIGHT"), ("summary", "B"), ("sub", "B"), ("party", "B")],
    "forced-b": [("party", "B"), ("party", "@cancel"), ("party", "A"), ("party", "@1"), ("party", "B")],
}
# rpa12: presses no replay drove at the battle menus (inventory rows B1, B2, B5, B11, B12). menu-*: the keys go to the action menu one at a time, each when HandleInputChooseAction is installed again (edges
# included: UP on the top row, LEFT in the left column), the visit ends at the next input-ready frame; move-b: FIGHT (A), B in the move menu, the visit ends when the action menu is back (the normal decision then
# presses FIGHT again and picks the move); text-*: a modifier of the turn's own move decision: its final A is held down every frame until the next action menu takes input (text-hold-a), or SELECT, LEFT, B
# go in on three alternate frames from the frame the first message starts printing (text-stray); the normal A pulse (every 16th frame) is the only other key of the turn.
MENU_ACTIONS = ("menu-wander", "menu-b-start")
MENU_PLANS = {"menu-wander": ["RIGHT", "DOWN", "LEFT", "UP", "UP", "LEFT", "DOWN", "DOWN", "RIGHT", "UP"], "menu-b-start": ["B", "START", "B", "START"]}
MOVE_B_ACTION = "move-b"
TEXT_ACTIONS = ("text-hold-a", "text-stray")
TEXT_STRAY_KEYS = ("SELECT", "LEFT", "B")
TEXT_STRAY_SPACING = 2  # frames from one stray press to the next (one released frame between)
PROBE_READ_FRAMES = 3  # frames after a sweep key the action menu's cursor is read (the game reads a key one frame after it is set; the cursor shows 2 frames after the press)
TEXT_HOLD_STALL_FRAMES = 120  # a held A that moved nothing for this long is released for one frame (a message that waits for a new A edge), recorded as a stall
ROM_ADDRESS_FLOOR = 0x08000000
TEXT_MENU_PROMPT_WINDOW = 24  # rpa12c: the menu's own "What will X do?" edge comes <= 24 frames before the menu is ready (7 on seed 2179800); an earlier last start is a turn message (seed 2179990: 104 frames before, dropped wrongly before)
TEXT_PAGE_SCREEN_LAG = 1  # rpa12b: a page is the frame its first glyph is on screen: the printer goes active in the main-loop pass, the glyph tiles reach VRAM in the next VBlank (DMA3), so one frame after the RAM edge
PROBE_HOLD = bool(os.environ.get("ROM_REPLAY_PROBE_HOLD"))
TEXT_TRACE = os.environ.get("ROM_REPLAY_TEXT_TRACE") == "1"  # diagnostics: per frame of a text visit [frame from the A, printer active, state, currentChar, sped up, controller func, buttons held by the game]
PRINTER_ACTIVE_OFFSET, PRINTER_STATE_OFFSET, PRINTER_WAIT_STATE = 0x1B, 0x1C, 1  # struct TextPrinter (include/text.h): `active`, `state`; RENDER_STATE_WAIT
PARTY_KEY_BITS = {"A": 1, "B": 2, "SELECT": 4, "START": 8, "RIGHT": 0x10, "LEFT": 0x20, "UP": 0x40, "DOWN": 0x80}  # gMain.heldKeysRaw bits (the GBA key register)
_PT = os.environ.get("ROM_REPLAY_PARTY_TRACE", "")
PARTY_TRACE = _PT == "1" or ":" in _PT
# pty1: ROM_REPLAY_PARTY_TRACE=FROM:TO traces the visit's frames FROM..TO (default 1: the first 140 rows)
PARTY_TRACE_FROM, PARTY_TRACE_TO = (int(_PT.split(":")[0]), int(_PT.split(":")[1])) if ":" in _PT else (0, 139)
PARTY_WRONG_SCREEN_FRAMES = 30  # frames another screen than the plan's may take input before the visit is said to be off its plan
PROBE_KEY = os.environ.get("ROM_REPLAY_OPEN_PROBE_KEY", "DOWN")  # rpa14b sweep: the key the open probe presses (default DOWN)
SUMMARY_KEY_DELAY = int(os.environ.get("ROM_REPLAY_SUMMARY_KEY_DELAY", "0"))  # rpa16 sweep: every key on the summary screen goes this many frames after the screen first takes input for that step (a press-phase against the sound mixer's cycle)
MSEL_GAP = int(os.environ.get("ROM_REPLAY_MSEL_GAP", "0"))  # rpa14 sweep: the move select's presses go exactly this many frames after the previous press (no release guard)
PARTY_NAV_CAP = 8  # cursor presses a "@N" step may take
PARTY_FUNC_NAMES = ("Task_HandleSelectionMenuInput", "CB2_InitSummaryScreen", "CB2_UpdatePartyMenu", "Task_HandleInput_MoveSelect")
SUMMARY_NEAR_TASK = "Task_ChangeSummaryMon"  # the summary screen's file-static Task_HandleInput is the one beside it (three files hold that name)
# parity-mac: gBattleOutcome is set inside the script that decides the battle (checkteamslost), but the turn is not over: the rest of
# that script and BattleTurnPassed's HandleFaintedMonActions / HandleWishPerishSongOnTurnEnd still run (a pending Future Sight still
# rolls accuracy, ROM seed 1181) before gBattleMainFunc becomes sEndTurnFuncsTable[outcome]. The drive goes on until then.
POST_OUTCOME_FRAME_CAP = 3000
PLAYER_OBJ = "src/battle_controller_player.o"
WATCHDOG_FRAMES = 600
PULSE_PERIOD = 16  # the lab / engine idiom for message waits: A for one frame every 16 frames


def player_text_range(map_text):
    m = re.search(r"^ \.text\s+0x([0-9a-f]+)\s+0x([0-9a-f]+) %s$" % re.escape(PLAYER_OBJ), map_text, re.M)
    if not m:
        raise SystemExit(f"romDecisionDriver: no .text range for {PLAYER_OBJ} in the linker map")
    base, size = int(m.group(1), 16), int(m.group(2), 16)
    return base, base + size


def parse_nm(nm_text):
    """{name: [addresses]} from `nm` output (local symbols may repeat)."""
    out = {}
    for line in nm_text.splitlines():
        parts = line.split()
        if len(parts) == 3 and re.fullmatch(r"[0-9a-fA-F]{8}", parts[0]) and parts[1] in "tTdDbB":
            out.setdefault(parts[2], []).append(int(parts[0], 16))
    return out


def pick_funcs(nm, text_range):
    """name -> address. The player-controller copy wins when a name repeats; a name with several copies and none in range is an error."""
    lo, hi = text_range
    funcs = {}
    for name in FUNC_NAMES:
        addrs = nm.get(name, [])
        inside = [a for a in addrs if lo <= a < hi]
        if len(addrs) == 1:
            funcs[name] = addrs[0]
        elif len(inside) == 1:
            funcs[name] = inside[0]
        else:
            raise SystemExit(f"romDecisionDriver: cannot resolve {name}: {[hex(a) for a in addrs]} (player range {hex(lo)}-{hex(hi)})")
    for name in (*END_FUNC_NAMES, FORFEIT_END_FUNC_NAME, YESNO_FUNC_NAME, SELECTION_FUNC_NAME, PARTY_CLOSE_TASK_NAME, MOVE_SWITCHING_FUNC_NAME, "sTextPrinters", "sDma3Requests", "sDma3RequestCursor"):  # optional: without them the drive stops at the outcome / cannot tell a refused decision, as before
        addrs = nm.get(name, [])
        if len(addrs) == 1:
            funcs[name] = addrs[0]
    funcs.update(party_funcs(nm))
    return funcs


def party_funcs(nm):
    """rpa11: the party menu / summary screen's own functions (only the names the nm text holds once): the sub-menu's input task, the summary's init callback and its file-static input task."""
    out = {}
    for name in PARTY_FUNC_NAMES:
        if len(nm.get(name, [])) == 1:
            out[name] = nm[name][0] & ~1
    anchor = nm.get(SUMMARY_NEAR_TASK, [])
    near = [a & ~1 for a in nm.get("Task_HandleInput", []) if len(anchor) == 1 and abs((a & ~1) - (anchor[0] & ~1)) < 0x4000]
    if len(near) == 1:
        out["Summary_Task_HandleInput"] = near[0]
    if len(nm.get("sMonSummaryScreen", [])) == 1:
        out["sMonSummaryScreen"] = nm["sMonSummaryScreen"][0] & ~1
    return out


def menu_static(nm, map_text):
    """rpa11: `sMenu` (three files hold a static of that name) inside src/menu.o's EWRAM block of the linker map; None when it cannot be told."""
    m = re.search(r"ewram_data\s+0x([0-9a-f]+)\s+0x([0-9a-f]+)\s+src/menu\.o\s", map_text)
    if not m:
        return None
    lo, size = int(m.group(1), 16), int(m.group(2), 16)
    inside = [a & ~1 for a in nm.get("sMenu", []) if lo <= (a & ~1) < lo + size]
    return inside[0] if len(inside) == 1 else None


def resolve_funcs(ref):
    ref = Path(ref)
    for tool in ("arm-none-eabi-nm", "nm"):
        try:
            text = subprocess.run([tool, str(ref / "pokeemerald.elf")], check=True, capture_output=True, text=True).stdout
            break
        except (FileNotFoundError, subprocess.CalledProcessError):
            continue
    else:
        raise SystemExit("romDecisionDriver: no nm available to read the ELF")
    nm, map_text = parse_nm(text), (ref / "pokeemerald.map").read_text()
    funcs = pick_funcs(nm, player_text_range(map_text))
    menu = menu_static(nm, map_text)
    if menu is not None:
        funcs["sMenu"] = menu
    return funcs


def load_decisions(path_or_obj):
    """`decisions` of a soundCensusRomReplay engine JSON (or a bare list), validated."""
    import json
    raw = path_or_obj if isinstance(path_or_obj, (list, dict)) else json.loads(Path(path_or_obj).read_text())
    decisions = raw["decisions"] if isinstance(raw, dict) else raw
    for i, d in enumerate(decisions):
        if d.get("kind") == "action":
            if d.get("action") not in BATTLE_ACTIONS:
                raise SystemExit(f"romDecisionDriver: decision {i} has an unknown action: {d}")
            continue
        if d.get("moveSwitch") is not None and d.get("kind") != "move":
            raise SystemExit(f"romDecisionDriver: decision {i} has a moveSwitch but is not a move decision: {d}")
        if d.get("kind") in ("move", "move-refused") and d.get("slot") in (0, 1, 2, 3):
            sw = d.get("moveSwitch")
            if sw is not None and not (d["kind"] == "move" and sw.get("source") in (0, 1, 2, 3) and sw.get("target") in (0, 1, 2, 3) and sw["source"] != sw["target"]):
                raise SystemExit(f"romDecisionDriver: decision {i} has a malformed moveSwitch: {d}")
            continue
        if d.get("kind") in ("switch", "switch-refused") and isinstance(d.get("partyIndex"), int) and 0 <= d["partyIndex"] < 6:
            continue
        raise SystemExit(f"romDecisionDriver: decision {i} is malformed: {d}")
    return decisions


def menu_slot_for_party_id(order, party_index):
    """Party-menu slot showing battle party id `party_index` (party_menu.c GetPartyIdFromBattlePartyId): `order` is gBattlePartyCurrentOrder, three bytes of two
    nibbles (high = even slot). Roar / forced switches permute it (SwitchPartyOrder, battle_main.c:4086) while gameplay stays in party-id space. No order -> identity."""
    if not order:
        return party_index
    nibbles = [n for b in order for n in (b >> 4, b & 0xF)]
    return nibbles.index(party_index) if party_index in nibbles else party_index


class DriverError(Exception):
    def __init__(self, reason, dump):
        super().__init__(reason)
        self.reason, self.dump = reason, dump


class RomDriver:
    """obs: {func, actionCursor, moveCursor, slotId, [partyOrder: gBattlePartyCurrentOrder bytes], partyTasks: [task func addresses of live tasks], outcome, sig}; `frame` = advances done so far."""

    def __init__(self, decisions, funcs, watchdog=WATCHDOG_FRAMES, lcg_distance=None):
        self.decisions, self.funcs, self.watchdog = list(decisions), dict(funcs), watchdog
        self.has_actions = any(d.get("kind") == "action" for d in self.decisions)  # rpa9: BAG / RUN visits of the action menu (obs then carries `rng`)
        self.has_party = any(d.get("kind") == "action" and d.get("action") in (*PARTY_ACTIONS, *FORCED_ACTIONS) for d in self.decisions)  # rpa11: obs then carries the party menu / summary facts
        self.has_text = any(d.get("kind") == "action" and d.get("action") in TEXT_ACTIONS for d in self.decisions)  # rpa12: obs then carries the text printer 0's facts
        self.has_menu = any(d.get("kind") == "action" and d.get("action") in (*MENU_ACTIONS, MOVE_B_ACTION, *TEXT_ACTIONS) for d in self.decisions)  # rpa12: obs then carries the key words
        self.forced_armed = None  # rpa14: a forced-* action armed at its turn's action menu: {action, rec, left}; consumed by the first forced menu (forced_menu)
        self.forced_act = None
        self.text = None  # rpa12: the text-hold-a / text-stray visit under way: {mode, rec, phase: armed | running, press, pages, prev, stray, ...}
        self.lcg_distance = lcg_distance
        self.party_trace = []  # rpa11 diagnostics (ROM_REPLAY_PARTY_TRACE=1): [frame, fade, cb2, func, slot, sub cursor, tasks, summary page / mon] per frame of a party visit
        self.act = None  # the BAG / RUN visit under way: {action, first, stage, left, presses, pending}
        self.action_log = []
        self.index = 0
        self.frame = 0
        self.anchors = []  # one per consumed decision: {index, kind, menuOpenFrame, [moveMenuFrame,] commitFrame}
        self.current = None  # anchor under construction
        self.hold = False  # the previous frame pressed a button: release for one frame
        self.block = None  # menu kind whose exit must be seen before it can be entered again (the commit frame still shows the old handler)
        self.last_sig, self.last_progress = None, 0
        self.last_state = "other"
        self.trace = []  # (frame, state) transitions, for the dump
        self.pulse_phase = 0
        self.outcome_frame = None  # first frame gBattleOutcome was seen non-zero
        # parity-mac fourth pass (voluntary switches, refusal probes, legality):
        self.opened = 0  # anchors opened so far (the lab captures the wide state when this grows)
        self.pending = None  # "real" / "probe": the last decision closed at a menu the player chose at; checked when the next action menu opens
        self.left_selection = False  # gBattleMainFunc left HandleTurnActionSelectionState since that decision closed
        self.party_commit = None  # (frame, "real" | "probe") of the A that picked a party slot
        self.party_pick = None
        self.fact_requests = []  # rpa5: "before" / "after" tags the lab reads the move-switch facts for, on the frame they are raised
        self.switch_state = None  # rpa5: the move switch under way: {source, target, selectFrame, entered, entryTarget, cursorAfter, confirmFrame, done}
        self.switch_open = False  # a real switch's anchor stays open from the first party A until the SEND OUT / SHIFT confirm is seen (bal1)

    def classify(self, obs):
        f = obs["func"] & ~1
        if f == self.funcs["HandleInputChooseAction"]:
            return "action"
        if f == self.funcs["HandleInputChooseMove"]:
            return "move"
        if f == self.funcs.get(MOVE_SWITCHING_FUNC_NAME):
            return "switching"
        if f == self.funcs["WaitForMonSelection"]:
            return "party-choose" if self.funcs["Task_HandleChooseMonInput"] in obs["partyTasks"] else "party-other"
        if self.has_actions and f == self.funcs.get(YESNO_FUNC_NAME):
            return "yesno"
        return "other"

    def dump(self, obs, reason):
        return {"reason": reason, "frame": self.frame, "decisionIndex": self.index, **({"partyTrace": self.party_trace} if self.party_trace else {}), "nextDecision": self.decisions[self.index] if self.index < len(self.decisions) else None,
                "state": self.last_state, "obs": obs, "transitions": self.trace[-24:], "anchors": self.anchors[-4:]}

    def press(self, *buttons):
        self.hold = True
        return list(buttons)

    def done(self):
        return self.index >= len(self.decisions)

    def take_fact_requests(self):
        out, self.fact_requests = self.fact_requests, []
        return out

    def step(self, obs):
        """Buttons for the next frame, or None when the battle outcome is set. Raises DriverError on a no-progress stall or an unplanned menu."""
        if obs["outcome"]:
            if self.outcome_frame is None:
                self.outcome_frame = self.frame
            if self.text is not None and self.text["phase"] == "running":
                self.text_end(obs, None)
            end_funcs = {self.funcs[n] for n in (*END_FUNC_NAMES, *((FORFEIT_END_FUNC_NAME,) if self.has_actions else ())) if n in self.funcs}
            main = obs.get("mainFunc")
            if (main is None or not end_funcs or (main & ~1) in end_funcs
                    or self.frame - self.outcome_frame > POST_OUTCOME_FRAME_CAP):
                return None
            if self.hold:
                self.hold = False
                return []
            return self.pulse()  # the deciding turn is still running: its messages need A
        state = self.classify(obs)
        kind = state.split("-")[0]
        selection = self.funcs.get(SELECTION_FUNC_NAME)
        if selection is not None and obs.get("mainFunc") is not None and (obs["mainFunc"] & ~1) != selection:
            self.left_selection = True
        if self.block and kind != self.block:
            self.block = None
        if kind != "party":
            self.party_commit = None
        if self.switch_open:
            # bal1: the ROM's commit of a real switch is the SEND OUT / SHIFT confirm (the close task appears the frame after that A), not the first A that only
            # opens the submenu; the engine commits at the same event. A menu that closed without the task being seen closes the anchor here too.
            close_task = self.funcs.get(PARTY_CLOSE_TASK_NAME)
            if (close_task is not None and close_task in obs["partyTasks"]) or kind != "party":
                self.switch_open = False
                self.current["pickFrame"] = self.party_pick  # the first A (the pre-bal1 commit), kept for before / after scoring
                self.close_anchor(self.frame)
        if state != self.last_state:
            self.trace.append((self.frame, state))
            self.last_state = state
        if obs["sig"] != self.last_sig:
            self.last_sig, self.last_progress = obs["sig"], self.frame
        elif self.frame - self.last_progress > self.watchdog:
            raise DriverError(f"no progress for {self.watchdog} frames", self.dump(obs, "watchdog"))
        fa = self.forced_armed
        if fa is not None and self.forced_act is None:
            if state not in ("action", "move"):
                fa["left"] = True
            elif fa["left"] and state == "action":
                self.forced_armed = None  # the turn passed without a forced menu: the next action menu is another turn
        if self.text is not None and self.text["phase"] == "running":
            out = self.text_step(obs, state)
            if out is not None:
                return out
        if self.hold:
            self.hold = False
            if self.act is not None and self.act["action"] == MOVE_B_ACTION:
                self.move_trace(self.act, obs)
            if PARTY_TRACE and self.act is not None and self.act["action"] in PARTY_ACTIONS and PARTY_TRACE_FROM <= self.frame - self.act["first"] <= PARTY_TRACE_TO:
                self.party_trace.append([self.frame - self.act["first"], int(obs["fade"]), obs["cb2"], obs["func"] & ~1, obs["slotId"], obs["subCursor"], obs["partyTasks"], obs["sumPage"], obs["sumMon"], "hold", None, None, obs.get("keys"), obs.get("krc"), obs.get("sumMove"), None])
            return []
        want = None if self.done() else self.decisions[self.index]
        if self.block and kind == self.block and kind != "party":
            return self.pulse()
        if state in ("action", "move") and self.current is None and self.pending is not None:
            # A menu the player chooses at is back. A decision the ROM took has run a turn in between; a probe must not have.
            if selection is not None:
                if self.pending == "real" and not self.left_selection:
                    raise DriverError("the ROM refused the decision before this menu (no turn ran)", self.dump(obs, "rom-refused-decision"))
                if self.pending == "probe" and self.left_selection:
                    raise DriverError("the ROM took a decision the engine says is not allowed (a turn ran)", self.dump(obs, "rom-accepted-refused-decision"))
            self.pending = None
        if want is not None and want["kind"] == "action":
            out = self.battle_action(obs, state, want)
            if out is not None:
                return out
            want = None if self.done() else self.decisions[self.index]
        voluntary = want is not None and (want["kind"] == "switch-refused" or (want["kind"] == "switch" and want.get("voluntary")))
        if state == "action":
            if want is None or not (want["kind"] in ("move", "move-refused") or voluntary):
                raise DriverError("action menu without a move decision", self.dump(obs, "unplanned-action-menu"))
            self.open_anchor(want, "menuOpenFrame")
            cursor = obs["actionCursor"]
            if cursor & 1:
                return self.press("LEFT")
            if voluntary:
                # POKEMON is the lower left entry (cursor 2).
                if not cursor & 2:
                    return self.press("DOWN")
                self.block = "action"
                return self.press("A")
            if cursor & 2:
                return self.press("UP")
            self.block = "action"
            if want.get("forced"):
                # Forced Struggle / Encore (battle_main.c:4184-4197): FIGHT commits the turn, no move menu follows.
                self.close_anchor()
            return self.press("A")
        if state == "move":
            if voluntary and self.current is None:
                # The move menu re-opened after a refused move probe and the next decision is made at the action menu: B goes back there.
                return self.press("B")
            if want is None or want["kind"] not in ("move", "move-refused"):
                raise DriverError("move menu without a move decision", self.dump(obs, "unplanned-move-menu"))
            self.open_anchor(want, "menuOpenFrame")
            self.current.setdefault("moveMenuFrame", self.frame)
            plan = want.get("moveSwitch")
            if plan is not None and (self.switch_state is None or not self.switch_state["done"]):
                step = self.move_switch_from_menu(obs, plan)
                if step is not None:
                    return step
            cursor, slot = obs["moveCursor"], want["slot"]
            if cursor != slot:
                if (cursor & 1) != (slot & 1):
                    return self.press("RIGHT" if slot & 1 else "LEFT")
                return self.press("DOWN" if slot & 2 else "UP")
            self.close_anchor()
            self.block = "move"
            if self.text is not None and self.text["phase"] == "armed":
                self.text_start(obs)
            return self.press("A")
        if kind == "party" and self.block == "party":
            since, what = self.party_commit if self.party_commit else (self.frame, "real")
            if what == "probe":
                # A for a while (SHIFT, then the refusal message), then B out of the party menu; the next action menu checks that no turn ran.
                if self.frame - since < PARTY_PROBE_A_FRAMES:
                    return self.pulse()
                self.pulse_phase = (self.pulse_phase + 1) % PULSE_PERIOD
                return self.press("B") if self.pulse_phase == 0 else []
            if self.frame - since > PARTY_COMMIT_FRAME_CAP:
                raise DriverError("the ROM refused the switch (the party menu stays open)", self.dump(obs, "rom-refused-switch"))
            return self.pulse()
        if self.forced_armed is not None and (state == "party-choose" or (self.forced_act is not None and state == "party-other")) and want is not None and want["kind"] == "switch" and not want.get("voluntary"):
            out = self.forced_menu(obs, state, want)
            if out is not None:
                return out
        if state == "party-choose":
            if want is None or want["kind"] not in ("switch", "switch-refused"):
                raise DriverError("party menu without a switch decision", self.dump(obs, "unplanned-party-menu"))
            self.open_anchor(want, "menuOpenFrame")
            slot, target = obs["slotId"], menu_slot_for_party_id(obs.get("partyOrder"), want["partyIndex"])
            if slot != target:
                return self.press("DOWN" if slot < target else "UP")
            probe = want["kind"] == "switch-refused"
            self.party_commit = (self.frame, "probe" if probe else "real")
            if probe:
                self.close_anchor()
            else:
                self.switch_open, self.party_pick = True, self.frame + 1
            self.block = "party"
            return self.press("A")
        if state == "party-other":
            return self.pulse()
        if state == "switching":
            return self.move_switching(obs, want)
        return self.pulse()

    def action_press(self, act, key, stage, cursor, obs):
        """One press of a BAG / RUN visit: closes the previous press's measurement (frames and LCG draws to this press's input-ready frame) and opens this one's."""
        self.close_press(act, obs)
        act["pending"] = {"stage": stage, "key": key, "frame": self.frame - act["first"], "cursorBefore": cursor, "rng": obs.get("rng")}
        act["lastPress"] = self.frame
        return self.press(key)

    def close_press(self, act, obs, final=False):
        p = act.pop("pending", None)
        if p is None:
            return
        row = {k: p[k] for k in ("stage", "key", "frame", "cursorBefore")}
        row["toNextInput"] = None if final else self.frame - act["first"] - p["frame"]
        row["draws"] = None if final or self.lcg_distance is None else self.lcg_distance(p["rng"], obs["rng"], 4000)
        if "tag" in act:
            row["after"] = act["tag"]  # rpa11: the screen and cursor the next input-ready frame shows
        act["presses"].append(row)

    def finish_action(self, act, want, obs, final):
        self.close_press(act, obs, final)
        rec = {"index": self.index, "turn": want.get("turn"), "action": act["action"], "firstFrame": act["first"], "presses": act["presses"], "end": "forfeit" if final else "return"}
        if act.get("mtrace"):
            rec["mtrace"] = act["mtrace"]
        if act.get("openProbed") is not None:
            rec["openProbe"] = {"n": want["openProbe"][0], "step": want["openProbe"][1], "frame": act["openProbed"], "accepted": act.get("openAccepted", False)}
        if act.get("moveProbeAccepted") is not None:
            rec["probe"] = {"n": want["probe"], "frame": act["probed"] - act["first"], "accepted": act["moveProbeAccepted"]}
        elif act.get("probed") is not None and act["action"] != MOVE_B_ACTION:
            rec["probe"] = {"n": want["probe"], "frame": act["probed"] - act["first"], "accepted": (obs["actionCursor"] & 1) != (ACTION_CURSOR[act["action"]] & 1)}
        if PARTY_TRACE and self.party_trace:
            rec["partyTrace"] = self.party_trace
        self.current["action"] = rec
        self.action_log.append(rec)
        self.act = None
        self.close_anchor(self.frame if final else None)

    def battle_action(self, obs, state, want):
        """A decision {kind: "action", action: bag|run-no|run-b|run-yes} at the action menu, played by ROM state: the cursor to BAG (1) / RUN (3), A; BAG prints its message and
        the action menu returns by itself; RUN opens the forfeit question (PlayerHandleYesNoInput, input from its first frame, cursor on NO): NO is A, B is B, YES is UP then A.
        No key goes in while a message plays. -> buttons, or None when the visit is over (or has not started: the action menu is not up) and the next decision is to be handled."""
        act = self.act
        if act is None:
            if state != "action":
                return None
            act = self.act = {"action": want["action"], "first": self.frame, "stage": "nav", "left": False, "presses": []}
            self.open_anchor(want, "menuOpenFrame")
            if act["action"] in TEXT_ACTIONS:
                return self.text_arm(act, want, obs)
            if act["action"] in FORCED_ACTIONS:
                self.finish_action(act, want, obs, False)
                self.forced_armed = {"action": act["action"], "rec": self.action_log[-1], "left": False, "openProbe": want.get("openProbe")}
                return None
        if self.frame - act["first"] > ACTION_CAP:
            raise DriverError(f"the {act['action']} action did not finish in {ACTION_CAP} frames", self.dump(obs, "action-stuck"))
        if act["action"] in PARTY_ACTIONS:
            if PARTY_TRACE and PARTY_TRACE_FROM <= self.frame - act["first"] <= PARTY_TRACE_TO:
                row = [self.frame - act["first"], int(obs["fade"]), obs["cb2"], obs["func"] & ~1, obs["slotId"], obs["subCursor"], obs["partyTasks"], obs["sumPage"], obs["sumMon"], act["stage"], act.get("step"), act.get("wrong"), obs.get("keys"), obs.get("krc"), obs.get("sumMove")]
                self.party_trace.append(row)
            out = self.party_action(act, obs, state, want)
            if PARTY_TRACE and self.party_trace and self.party_trace[-1][0] == self.frame - act["first"]:
                self.party_trace[-1].append(out)
            return out
        if act["action"] in MENU_ACTIONS:
            return self.menu_action(act, obs, state, want)
        if act["action"] == MOVE_B_ACTION:
            return self.move_b_action(act, obs, state, want)
        target = ACTION_CURSOR[act["action"]]
        # press-phase sweep (decision `probe`: ROM_REPLAY_ACTION_PROBE on the engine run): one LEFT exactly `probe` frames after the visit's last press, whatever the screen shows; it is
        # accepted when the action menu takes it (the cursor leaves the right column), ignored while a message plays
        probe = want.get("probe")
        if probe is not None and act.get("probed") is None and (act["stage"] == "answered" or (act["stage"] == "sent" and act["action"] == "bag")) and self.frame - act["lastPress"] == probe:
            act["probed"] = self.frame
            return self.press("LEFT")
        if state == "action":
            if act["stage"] == "nav":
                # bfx1 (ROM_REPLAY_ACTION_FIRST_DELAY, opt-in): wait this many frames after the menu is first seen before the first key
                if not act["presses"] and "pending" not in act and self.frame - act["first"] < want.get("firstDelay", 0):
                    return []
                cursor = obs["actionCursor"]
                if cursor == target:
                    act["stage"] = "sent"
                    return self.action_press(act, "A", "menu", cursor, obs)
                if (cursor & 1) != (target & 1):
                    return self.action_press(act, "RIGHT" if target & 1 else "LEFT", "menu", cursor, obs)
                return self.action_press(act, "DOWN" if target & 2 else "UP", "menu", cursor, obs)
            if act["left"] and (probe is None or (act.get("probed") is not None and self.frame - act["probed"] >= 3)):
                self.finish_action(act, want, obs, False)
                return None
            return []
        if act["stage"] == "sent" and state == "yesno":
            cursor = obs["multiCursor"]
            if act["action"] == "run-b":
                act["stage"], act["left"] = "answered", False
                return self.action_press(act, "B", "question", cursor, obs)
            wanted = 0 if act["action"] == "run-yes" else 1
            if cursor != wanted:
                return self.action_press(act, "UP" if wanted == 0 else "DOWN", "question", cursor, obs)
            act["stage"], act["left"] = "answered", False
            if act["action"] == "run-yes":
                self.action_press(act, "A", "question", cursor, obs)
                self.finish_action(act, want, obs, True)
                return ["A"]
            return self.action_press(act, "A", "question", cursor, obs)
        if act["stage"] in ("sent", "answered"):
            act["left"] = True
        return []

    def menu_action(self, act, obs, state, want):
        """rpa12 menu-wander / menu-b-start: the plan's keys go to the action menu one at a time, each on a frame HandleInputChooseAction is installed and the previous key's release has been read;
        rows: stage "menu", `after` = the action menu's cursor at the next input-ready frame. The visit ends at the first input-ready frame after the last key."""
        if state != "action":
            return []
        act["tag"] = f"action:{obs['actionCursor']}"
        plan = MENU_PLANS[act["action"]]
        step = act.setdefault("step", 0)
        if step >= len(plan):
            self.finish_action(act, want, obs, False)
            return None
        key = plan[step]
        if self.key_held(obs, key):
            return []
        act["step"] = step + 1
        return self.action_press(act, key, "menu", obs["actionCursor"], obs)

    def move_trace(self, act, obs):
        """rpa12b diagnostics (ROM_REPLAY_TEXT_TRACE=1): per frame of a move-b visit [frame from the A, vblank counter, controller func, DMA3 requests pending, the manager's cursor, held-key word]."""
        if TEXT_TRACE and "dma" in obs:
            act.setdefault("mtrace", []).append([self.frame - act["first"], obs.get("vbc"), obs["func"] & ~1, obs["dma"], obs["dmaCursor"], obs.get("keys"), obs.get("pc"), (obs.get("stk") or [])[:6]])

    def move_b_action(self, act, obs, state, want):
        """rpa12 move-b: the cursor to FIGHT and A, then B at the first input-ready frame of the move menu; the visit ends when the action menu takes input again (the turn's own decision then
        presses FIGHT and the move). Rows: menu (A), move (B), `after` = screen:cursor of the next input-ready frame."""
        self.move_trace(act, obs)
        if state == "action":
            act["tag"] = f"action:{obs['actionCursor']}"
            if act["stage"] == "nav":
                cursor = obs["actionCursor"]
                if cursor == 0:
                    act["stage"] = "sent"
                    return self.action_press(act, "A", "menu", cursor, obs)
                if cursor & 1:
                    return self.action_press(act, "LEFT", "menu", cursor, obs)
                return self.action_press(act, "UP", "menu", cursor, obs)
            if act["stage"] == "back" and act["left"]:
                self.finish_action(act, want, obs, False)
                return None
            return []
        probe = want.get("probe")
        # rpa12b press-phase sweep (ROM_REPLAY_ACTION_PROBE=n): one RIGHT exactly n frames after the A on FIGHT, whatever the game shows; accepted when the move cursor has left slot 0 by the time B goes in
        if probe is not None and act["stage"] == "sent" and act.get("probed") is None and self.frame - act["lastPress"] == probe:
            act["probed"] = self.frame
            return self.press("RIGHT")
        if act["stage"] in ("sent", "back"):
            act["left"] = True
        if state == "move" and act["stage"] == "sent":
            act["tag"] = f"move:{obs['moveCursor']}"
            if self.key_held(obs, "B") or (probe is not None and (act.get("probed") is None or self.frame - act["probed"] < 3)):
                return []
            if probe is not None:
                act["moveProbeAccepted"] = obs["moveCursor"] != 0
            act["stage"], act["left"] = "back", False
            return self.action_press(act, "B", "move", obs["moveCursor"], obs)
        return []

    def text_arm(self, act, want, obs):
        """rpa12 text-hold-a / text-stray: no press at the action menu; the turn's own move decision runs, and its final A starts the measured visit (text_start)."""
        self.finish_action(act, want, obs, False)
        nxt = self.decisions[self.index] if self.index < len(self.decisions) else None
        if nxt is not None and nxt["kind"] == "move" and not nxt.get("forced"):  # a probe, a switch or a forced move before the real one: no visit (the engine arms by the same rule)
            self.text = {"mode": act["action"], "phase": "armed", "act": act, "want": want, "rec": self.action_log[-1]}
        return None

    def text_start(self, obs):
        t = self.text
        t.update({"phase": "running", "first": self.frame, "pages": [], "prev": None, "wasActive": False, "idle": 0, "stalls": [], "presses": t["act"]["presses"], "stray": 0, "left": False,
                  "pending": None, "rng": None})
        t["rec"]["firstFrame"] = self.frame
        if t["mode"] == "text-hold-a":
            t["pending"] = {"stage": "text", "key": "A", "frame": 0, "rng": obs.get("rng")}

    def text_row(self, t, key, stage, obs, final=False):
        """One text-visit row: the previous row closes here (frames to this press / to the next action menu's input-ready frame, LCG draws between)."""
        self.text_close_row(t, obs, final)
        if not final:
            t["pending"] = {"stage": stage, "key": key, "frame": self.frame - t["first"], "rng": obs.get("rng")}

    def text_close_row(self, t, obs, final=False):
        self.text_close_row_at(t, obs, self.frame - t["first"], final)

    def text_close_row_at(self, t, obs, rel, final=True, after=None):
        p = t.pop("pending", None)
        if p is None:
            return
        t["presses"].append({"stage": p["stage"], "key": p["key"], "frame": p["frame"], "cursorBefore": 0, "toNextInput": rel - p["frame"],
                             "draws": None if self.lcg_distance is None or p["rng"] is None else self.lcg_distance(p["rng"], obs["rng"], 4000), "after": after if after is not None else f"action:{obs['actionCursor']}" if final else "text"})

    def text_end(self, obs, menu_ready_obs, party=False):
        t = self.text
        rec = t["rec"]
        if party:
            # rpa13: the turn knocked out the player's Pokemon: its forced switch menu is the turn's end, the planned switch decision plays it
            self.text_close_row_at(t, obs, self.frame - t["first"], after="party")
            rec["menuReady"] = None
            rec["pages"], rec["stalls"], rec["end"] = [p for p in t["pages"] if p not in t.get("romPages", ())], t["stalls"], "party"
            self.text = None
            return
        if menu_ready_obs is not None:
            ready_rel, ready_obs = t["ready"]
            self.text_close_row_at(t, ready_obs, ready_rel)
            rec["menuReady"] = ready_rel
        else:
            t.pop("pending", None)
            rec["menuReady"] = None
        # the printer's last start, when it falls within TEXT_MENU_PROMPT_WINDOW of the menu being ready, is the next menu's own "What will X do?" (PlayerHandleChooseAction's BattlePutTextOnWindow): not a turn message, the engine has no page for it
        prompt_edge = menu_ready_obs is not None and bool(t["pages"]) and t["ready"][0] - t["pages"][-1] <= TEXT_MENU_PROMPT_WINDOW
        pages = t["pages"][:-1] if prompt_edge else t["pages"]
        # txp4: BattleTurnPassed prints gText_EmptyString3 straight from ROM; a charge / locked turn has no menu after it, so it falls mid-text. The engine has no message for it
        pages = [p for p in pages if p not in t.get("romPages", ())]
        rec["pages"], rec["stalls"], rec["end"] = pages, t["stalls"], "return" if menu_ready_obs is not None else "outcome"
        self.text = None

    def text_step(self, obs, state):
        """rpa12: runs from the frame after the move's A until the next action menu takes input. Pages: the frames (from that A) a message starts printing (text printer 0 turns active, or its
        currentChar pointer moves back, active or not: an empty string never shows as active at a sample). text-hold-a keeps A down every frame; a held key makes no new edge, so a turn that waits for one is released for one frame after TEXT_HOLD_STALL_FRAMES
        without a page (recorded in `stalls`). text-stray presses SELECT, LEFT, B on alternate frames from the first message's first frame; the usual A pulse runs in between."""
        t = self.text
        rel = self.frame - t["first"]
        pr = t["rec"].get("probe")
        if TEXT_TRACE and t["want"].get("probe") is not None and rel >= t["want"]["probe"] - 6:
            t["rec"].setdefault("ptrace", []).append([rel, obs["actionCursor"], obs.get("keys"), state, obs["func"] & ~1, obs.get("tpActive"), obs.get("vbc")])
        if pr is not None and pr["accepted"] is None and rel == pr["frame"] + PROBE_READ_FRAMES:
            pr["accepted"] = bool(obs["actionCursor"] & 1)
        if state == "other":
            t["left"] = True
        if state == "party-choose" and t["left"] and "ready" not in t:
            self.text_end(obs, None, party=True)
            self.hold = False
            return None
        if state == "action" and t["left"]:
            if "ready" not in t:
                t["ready"] = (rel, dict(obs))
            n = t["want"].get("probe")
            if PROBE_HOLD and n is not None and rel < n + 40 and not obs["actionCursor"] & 1:
                self.hold = False
                t["rec"].setdefault("ptrace", []).append([rel, obs["actionCursor"], obs.get("keys"), state, obs.get("vbc"), obs.get("pc"), obs.get("stk")])
                return ["RIGHT"] if rel >= n else []
            if n is None or rel > n + PROBE_READ_FRAMES or (pr is not None and pr["accepted"] is not None):
                self.text_end(obs, obs)
                self.hold = False
                return None
            # the sweep's RIGHT comes after the menu is ready: nothing else is pressed meanwhile
            self.hold = False
            if rel == n and pr is None:
                t["rec"]["probe"] = {"n": n, "frame": rel, "accepted": None}
                if TEXT_TRACE:
                    t["rec"]["ptrace"][-1].append("SENT")
                return ["RIGHT"]
            return []
        active, ptr = obs.get("tpActive", 0), obs.get("tpChar", 0)
        if TEXT_TRACE:
            t["rec"].setdefault("trace", []).append([rel, active, obs.get("tpState"), ptr, obs.get("tpSped"), obs["func"] & ~1, obs.get("keys"), obs.get("rng"), obs.get("dma"), obs.get("vramSum"), obs.get("bsc"), obs.get("bmf"), obs.get("bef")])
        # an empty string (STRINGID_EMPTYSTRING3: Earthquake / Magnitude, every multi-hit hit, a two-turn charge, Focus Punch) starts and finishes between two samples: only the pointer reset shows it, with the printer inactive
        edge = (bool(active) and not t["wasActive"]) or (t["prev"] is not None and ptr < t["prev"])
        # txp3: a second empty print right after one (a multi-hit move: one per hit) leaves the pointer where it is; its only RAM trace is the two pending DMA3 requests of the box blank (an ordinary print queues 3) with the pointer still at the page's start address
        again = not edge and not active and obs.get("dma") == 2 and t["prev"] is not None and ptr == t["prev"] and ptr == t.get("base")
        if edge:
            t["base"] = ptr
        started = edge or again
        t["wasActive"], t["prev"] = bool(active), ptr
        if started:
            t["pages"].append(rel + TEXT_PAGE_SCREEN_LAG)
            if edge and ptr >= ROM_ADDRESS_FLOOR:
                t.setdefault("romPages", set()).add(rel + TEXT_PAGE_SCREEN_LAG)
            t["idle"] = -TEXT_PAGE_SCREEN_LAG
        else:
            t["idle"] += 1
        probe = t["want"].get("probe")
        sweep = probe is not None and "probe" not in t["rec"] and rel == probe
        if sweep:
            # press-phase sweep (ROM_REPLAY_ACTION_PROBE=n): one RIGHT exactly n frames after the move's A, whatever the game shows; accepted when the action menu's cursor moved to the right column on the next frame
            t["rec"]["probe"] = {"n": probe, "frame": rel, "accepted": None}
        if t["mode"] == "text-hold-a":
            if t["idle"] > TEXT_HOLD_STALL_FRAMES:
                t["idle"] = 0
                t["stalls"].append(rel)
                self.hold = False
                return ["RIGHT"] if sweep else []
            self.hold = False
            return ["A", "RIGHT"] if sweep else ["A"]
        if t["pages"] and t["stray"] < len(TEXT_STRAY_KEYS) and rel - t["pages"][0] >= TEXT_STRAY_SPACING * t["stray"] and not self.key_held(obs, TEXT_STRAY_KEYS[t["stray"]]):
            key = TEXT_STRAY_KEYS[t["stray"]]
            t["stray"] += 1
            self.text_row(t, key, "text", obs)
            self.hold = False
            return [key, "RIGHT"] if sweep else [key]
        if sweep:
            self.hold = False
            return ["RIGHT"]
        return None

    @staticmethod
    def key_held(obs, key):
        """rpa11: the game's last ReadKeys still holds this key (gMain.heldKeysRaw): the release has not been read (a lag frame skips ReadKeys), so a press now would be no new edge."""
        return bool((obs.get("keys") or 0) & PARTY_KEY_BITS[key])

    @staticmethod
    def any_key_held(obs):
        """rpa14: the game's last ReadKeys holds some key (the move select's presses wait for it): a press now could be released before the next ReadKeys reads it (lag frames skip ReadKeys; seed 2180102 summary-move: the UP after a DOWN and the B after the last DOWN were lost)."""
        return bool((obs.get("keys") or 0) & sum(PARTY_KEY_BITS.values()))

    def party_screen(self, obs, act):
        """rpa11: (screen, cursor) of the party-menu screen that takes input on this frame, else (None, None). party: WaitForMonSelection with the row task live and no fade
        (Task_HandleChooseMonInput runs under !gPaletteFade.active); sub: the row's window task (Task_HandleSelectionMenuInput, same condition); summary: its Task_HandleInput live, no fade,
        and a fade seen since its init callback ran (the task exists a frame before the fade starts, pokemon_summary_screen.c:1280-1296)."""
        f, tasks, fade, cb2 = obs["func"] & ~1, obs["partyTasks"], obs["fade"], obs["cb2"]
        summary = act.setdefault("summary", {"init": False, "fade": False})
        if cb2 == self.funcs.get("CB2_InitSummaryScreen"):
            summary["init"] = True
        if summary["init"] and fade:
            summary["fade"] = True
        if f != self.funcs["WaitForMonSelection"] or fade:
            return None, None
        if self.funcs.get("Task_HandleInput_MoveSelect") in tasks and summary["fade"] and cb2 != self.funcs.get("CB2_InitSummaryScreen"):
            return "msel", obs["sumMove"]
        if self.funcs["Summary_Task_HandleInput"] in tasks and summary["fade"] and cb2 != self.funcs.get("CB2_InitSummaryScreen"):
            return "summary", obs["sumPage"] * 8 + obs["sumMon"]
        # the row task is created by CB2_InitPartyMenu a few frames before its own fade starts (init callback still the main one): input is read under CB2_UpdatePartyMenu once the fade is over
        if cb2 != self.funcs.get("CB2_UpdatePartyMenu"):
            return None, None
        if self.funcs["Task_HandleChooseMonInput"] in tasks:
            summary["init"] = summary["fade"] = False
            return "party", obs["slotId"]
        if self.funcs["Task_HandleSelectionMenuInput"] in tasks:
            return "sub", obs["subCursor"]
        return None, None

    def party_action(self, act, obs, state, want):
        """A party-menu visit (PARTY_PLANS): at the action menu the cursor to POKEMON (2) and A; then each step's press when its screen takes input; the visit is over when the action menu is back.
        Rows: stage = the screen (menu / party / sub / summary), `after` = screen:cursor at the next press's input-ready frame. The press-phase sweep (decision `probe`): one RIGHT exactly
        `probe` frames after the last step's press (accepted: the action menu's cursor leaves the left column)."""
        probe = want.get("probe")
        if probe is not None and act.get("probed") is None and act["stage"] == "done" and self.frame - act["lastPress"] == probe:
            act["probed"] = self.frame
            return self.press("RIGHT")
        if state == "action":
            act["tag"] = f"action:{obs['actionCursor']}"
            if act["stage"] == "nav":
                cursor = obs["actionCursor"]
                if cursor == ACTION_CURSOR[act["action"]]:
                    act["stage"], act["step"] = "keys", 0
                    return self.action_press(act, "A", "menu", cursor, obs)
                if cursor & 1:
                    return self.action_press(act, "LEFT", "menu", cursor, obs)
                return self.action_press(act, "DOWN" if not cursor & 2 else "UP", "menu", cursor, obs)
            if act["left"] and act["stage"] == "keys":
                raise DriverError("the action menu is back before the plan's last press", self.dump(obs, "party-plan-cut"))
            if act["left"] and act["stage"] == "done" and (probe is None or (act.get("probed") is not None and self.frame - act["probed"] >= 3)):
                self.finish_action(act, want, obs, False)
                return None
            return []
        if act["stage"] != "nav":
            act["left"] = True
        screen, cursor = self.party_screen(obs, act)
        # rpa11 sweep (decision `openProbe` = [n, step]): one DOWN n frames after the press that ended plan step `step` (-1: the A on POKEMON), whether or not the screen takes input; the plan waits for it
        open_probe, open_step = (want["openProbe"] if want.get("openProbe") is not None else (None, None))
        probing = open_probe is not None and act["stage"] == "keys" and act["step"] == open_step + 1 and "openProbed" not in act
        if probing and self.frame - act["lastPress"] == open_probe:
            act["openProbed"] = self.frame - act["first"]
            return self.press(PROBE_KEY)
        if screen is None:
            return []
        act["tag"] = f"{screen}:{cursor}"
        if screen in ("party", "sub") and "openProbed" in act and "openAccepted" not in act:
            act["openAccepted"] = cursor != 0
        if screen == "summary" and "openProbed" in act and "openAccepted" not in act:
            act["openAccepted"] = cursor != 1  # rpa14: a DOWN on the summary opened by plan step 3's A is taken when it moves to the next mon
        if act["stage"] != "keys" or probing:
            return []
        plan = act.get("plan") or PARTY_PLANS[act["action"]]
        if act["step"] < len(plan) and plan[act["step"]][0] != screen:
            act["wrong"] = act.get("wrong", 0) + 1
            if act["wrong"] < PARTY_WRONG_SCREEN_FRAMES:
                return []
            raise DriverError(f"the {screen} screen takes input but step {act['step']} of the {act['action']} plan is on the {plan[act['step']][0]} screen", self.dump(obs, "party-unexpected-screen"))
        act["wrong"] = 0
        while act["step"] < len(plan) and plan[act["step"]][0] == screen:
            key = plan[act["step"]][1]
            if key.startswith("@"):
                target = PARTY_CANCEL_SLOT if key == "@cancel" else int(key[1:])
                if cursor == target:
                    act["step"] += 1
                    continue
                if act.get("navs", 0) >= PARTY_NAV_CAP:
                    raise DriverError(f"the party cursor did not reach {key}", self.dump(obs, "party-cursor"))
                nav_key = "DOWN" if target > cursor or target == PARTY_CANCEL_SLOT else "UP"
                if self.key_held(obs, nav_key):
                    return []
                act["navs"] = act.get("navs", 0) + 1
                return self.action_press(act, nav_key, screen, cursor, obs)
            if screen in ("summary", "msel") and SUMMARY_KEY_DELAY:
                if act.get("delayFor") != act["step"]:
                    act["delayFor"], act["delayFrom"] = act["step"], self.frame
                if self.frame - act["delayFrom"] < SUMMARY_KEY_DELAY:
                    return []
            if screen == "msel" and MSEL_GAP:
                if self.frame - act["lastPress"] < MSEL_GAP:
                    return []
            elif self.any_key_held(obs) if screen == "msel" else self.key_held(obs, key):
                return []
            act["step"] += 1
            if act["step"] == len(plan):
                act["stage"] = "done"
            return self.action_press(act, key, screen, cursor, obs)
        return []

    def forced_menu(self, obs, state, want):
        """rpa14: the armed forced-* plan at the forced replacement menu (party_action's key logic, FORCED_PLANS). The visit starts on the first frame a party-menu screen takes input and is over on the first
        input-ready frame of the list after the last press (the key released): the recorded rows are the action's `presses`, `end` "party". -> buttons, or None when the plan is over."""
        arm = self.forced_armed
        act = self.forced_act
        if act is None:
            screen, _ = self.party_screen(obs, {})
            if screen is None:
                return []
            act = self.forced_act = {"action": arm["action"], "plan": FORCED_PLANS[arm["action"]], "first": self.frame, "stage": "keys", "step": 0, "left": True, "presses": []}
        if self.frame - act["first"] > ACTION_CAP:
            raise DriverError(f"the {act['action']} action did not finish in {ACTION_CAP} frames", self.dump(obs, "action-stuck"))
        if act["stage"] == "done" and not self.hold:
            screen, cursor = self.party_screen(obs, act)
            last = act["pending"]["key"] if act.get("pending") else None
            if screen == "party" and not (last is not None and self.key_held(obs, last)):
                act["tag"] = f"party:{cursor}"
                self.close_press(act, obs)
                rec = arm["rec"]
                rec.update({"firstFrame": act["first"], "presses": act["presses"], "end": "party"})
                if act.get("openProbed") is not None:
                    rec["openProbe"] = {"n": arm["openProbe"][0], "step": arm["openProbe"][1], "frame": act["openProbed"], "accepted": act.get("openAccepted", False)}
                self.forced_armed = self.forced_act = None
                return None
        return self.party_action(act, obs, state, {**want, "openProbe": arm["openProbe"]} if arm is not None and arm.get("openProbe") is not None else want)

    def move_switch_from_menu(self, obs, plan):
        """The move menu while a SELECT swap is planned: cursor to the source slot, SELECT; back at the menu (the ROM left HandleMoveSwitching) the swap is done."""
        st = self.switch_state
        if st is None:
            cursor, source = obs["moveCursor"], plan["source"]
            if cursor != source:
                if (cursor & 1) != (source & 1):
                    return self.press("RIGHT" if source & 1 else "LEFT")
                return self.press("DOWN" if source & 2 else "UP")
            self.switch_state = {"source": source, "target": plan["target"], "selectFrame": self.frame + 1, "entered": False, "done": False}
            self.fact_requests.append("before")
            return self.press("SELECT")
        if not st["entered"]:
            if self.frame - st["selectFrame"] > MOVE_SWITCH_SELECT_FRAMES:
                raise DriverError("the ROM ignored SELECT in the move menu (no HandleMoveSwitching)", self.dump(obs, "rom-ignored-select"))
            return []
        st["done"], st["cursorAfter"], st["confirmFrame"] = True, obs["moveCursor"], self.frame
        self.current["moveSwitch"] = {k: st[k] for k in ("source", "target", "selectFrame", "entryTarget", "cursorAfter", "confirmFrame")}
        self.fact_requests.append("after")
        return None

    def move_switching(self, obs, want):
        """HandleMoveSwitching: gMultiUsePlayerCursor to the planned target (LEFT / RIGHT = bit 0, UP / DOWN = bit 1), then A confirms."""
        st = self.switch_state
        if st is None or want is None or want.get("moveSwitch") is None:
            raise DriverError("move switching prompt without a planned move switch", self.dump(obs, "unplanned-move-switching"))
        if not st["entered"]:
            st["entered"], st["entryTarget"] = True, obs["multiCursor"]
        cursor, target = obs["multiCursor"], st["target"]
        if cursor != target:
            if (cursor & 1) != (target & 1):
                return self.press("RIGHT" if target & 1 else "LEFT")
            return self.press("DOWN" if target & 2 else "UP")
        return self.press("A")

    def pulse(self):
        self.pulse_phase = (self.pulse_phase + 1) % PULSE_PERIOD
        return self.press("A") if self.pulse_phase == 0 else []

    def open_anchor(self, want, key):
        if self.current is None:
            self.current = {"index": self.index, "kind": want["kind"], key: self.frame}
            self.opened += 1

    def close_anchor(self, commit_frame=None):
        want = self.decisions[self.index]
        self.current["commitFrame"] = self.frame + 1 if commit_frame is None else commit_frame  # default: the advance that carries the press
        self.anchors.append(self.current)
        self.current = None
        self.index += 1
        # A forced replacement is answered inside a running turn: nothing to check at the next action menu.
        if want["kind"] in ("switch-refused", "move-refused"):
            self.pending = "probe"
        elif want["kind"] == "move" or want.get("voluntary"):
            self.pending = "real"
        else:
            self.pending = None
        self.left_selection = False

    def advanced(self):
        self.frame += 1


def rle(frames):
    """[(buttons list), ...] per frame -> trace segments {frames, buttons}."""
    segments = []
    for buttons in frames:
        if segments and segments[-1]["buttons"] == buttons:
            segments[-1]["frames"] += 1
        else:
            segments.append({"frames": 1, "buttons": list(buttons)})
    return segments
