"""Round replay, the ROM side (docs/parity-mac/round-replay.md): one whole Battle Factory round on the real ROM, closed loop with the engine.

Usage (cwd = workspace/, through tools/run-mgba-probe.py like every mGBA probe):
  python3 tools/run-mgba-probe.py OUT.json -- python3 tools/audio/romRoundDriver.py OUT.json REQ.json --seed N --profile off|on \
      --policy census|ai-v1|random-v1|power-v1 --swap never|weakest|random --dir WORKDIR [--challenge C] [--frames CAP] [--frame-budget N] [--prompt-delay K@N] [--gap 1] [--dwell K@N:goon|postwin|room|intro] [--symbols 0|1] [--rounds R] [--draft first|strongest] [--search-wins N] [--stop-on-loss] [--stage-rents N] [--heard S,G]

REQ.json is the factoryLegal request of the round's first battle (`soundCensusRomReplay.ts request --round=1`). The lab stages that battle as for a single
replay (oracle/battle_lab.py prepare). From then on nothing is staged: the ROM plays the round itself.

For every battle n of the round:
  1. at the battle's first action menu, write WORKDIR/setup-n.json (the shape of `soundEventProbe.py lab --setup-out` plus `round`: the battle number,
     streak, trainer, gFrontierTempParty, the trainer history, the six rentalMons records, and the RNG record of the frame that rolled this battle's trainer);
  2. run the engine (`soundCensusRomReplay.ts round` on setup-0..n): it replays battles 0..n on the round orchestrator and gives battle n's decisions and,
     after a win, the test player's swap decision;
  3. drive battle n with those decisions (soundEventProbe.drive_lab: the closed-loop decision driver, the ROM timeline, the wide states);
  4. after a win of battles 1..6, drive the screens between the battles by their RAM state (drive_between): the win text, the heal, GO ON, the trainer roll,
     the swap prompt (B = NO, A = YES; before an ordinary trainer or the Factory Head), the swap screen (own Pokemon, SWAP, the beaten trainer's Pokemon, YES), the walk, the next trainer's intro, up to the
     next battle's first action menu. No A is pressed once the player's controller holds the choose-action command (the lab's own rule).
The round ends at a loss, after the seventh battle, or at an error. OUT.json gets every battle's drive and between-battle record.

Two staging writes are added to the lab's. frontier.trainerIds[0] = the staged trainer: the lab writes gTrainerBattleOpponent_A only, but the game remembers
battle 1's trainer in trainerIds[0] (GenerateOpponentMons, battle_factory.c:327-329) and never rolls it again in the round (:316-325); the checkpoint's own
trainerIds[0] is the canonical draft's trainer. factoryRentsCount[0][0] = the request's rentalSwapCount: the lab writes it to the doubles count (SB2_FACTORY_RENTS).
"""
import json, os, re, subprocess, sys, time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import soundEventProbe as sep  # noqa: E402  (EmeraldOracle, BattleLab, validate_request, drive_lab, REF, HARNESS, PROFILES)
import romDecisionDriver  # noqa: E402
import romSwapVariant  # noqa: E402  (rpa4: --swap-variant)
import romGoonVariant  # noqa: E402  (rpa9: --goon-variant)
import battle_lab  # noqa: E402  (on sys.path through soundEventProbe)

WORKSPACE = Path(__file__).resolve().parents[2]
# include/global.h struct BattleFrontier offsets in SaveBlock2. factoryRentsCount[0][0] (singles, Level 50) is at 0xDF2: factoryRecordWinStreaks[2][2]
# ends there and factoryRecordRentsCount starts at 0xDFA; the header's "0xDF6" comment (copied by oracle/battle_lab.py) is [1][0], the doubles count.
SB2_BATTLE_NUM, SB2_TRAINER_IDS, SB2_FACTORY_STREAK, SB2_FACTORY_RENTS, SB2_RENTAL_MONS = 0xCB2, 0xCB4, 0xDE2, 0xDF2, 0xE70
# battledBrainFlags (global.h 0xD00): the Factory's heard-speech bits, 1 << 8 silver, 1 << 9 gold (frontier_util.c:596-605).
SB2_BATTLED_BRAIN_FLAGS, HEARD_SILVER_BIT, HEARD_GOLD_BIT = 0xD00, 1 << 8, 1 << 9
FLAG_SYS_FACTORY_GOLD = 0x8CD
# rwr1 (opt-in --lobby / --goon): the rest of the save's Frontier record, SaveBlock2 offsets (global.h struct BattleFrontier; the header's comments after
# 0xDE2 are off by 8, the sums are not: factoryWinStreaks[2][2] 0xDE2, factoryRecordWinStreaks 0xDEA, factoryRentsCount 0xDF2, factoryRecordRentsCount 0xDFA).
SB2_CHALLENGE_STATUS, SB2_LVL_MODE_BITS, SB2_WIN_STREAK_FLAGS, SB2_FACTORY_RECORD_STREAK, SB2_FACTORY_RECORD_RENTS, SB2_BATTLE_POINTS, SB2_CARD_BATTLE_POINTS = 0xCA8, 0xCA9, 0xCDC, 0xDEA, 0xDFA, 0xEB8, 0xEBA
STREAK_FACTORY_SINGLES_50 = 1 << 8  # constants/frontier_util.h
LOBBY_SCRIPT_RANGE = ("BattleFrontier_BattleFactoryLobby_EventScript_WonChallenge", "BattleFrontier_BattleFactoryLobby_EventScript_ResumeChallenge")
LOBBY_TEXTS = tuple("BattleFrontier_BattleFactoryLobby_Text_" + t for t in ("ReturnMonsSaveResults", "CongratsSevenWins", "CongratsForDefeatingHead", "AwardBattlePoints", "ExchangeMonsAndSave",
                                                                         "RecordLastMatch", "LookForwardToNextVisit")) + ("BattleFrontier_Text_ObtainedXBattlePoints",)
# the GO ON menu's scripts (PreBattleRoom scripts.inc): [start, end) label pairs of each stage of the menu
PRE = "BattleFrontier_BattleFactoryPreBattleRoom_EventScript_"
GOON_RANGES = {"menu": (PRE + "AskReadyForRegularOpponent", PRE + "AskRecordBattle"), "record": (PRE + "AskRecordBattle", PRE + "RecordBattle"),
               "rest": (PRE + "AskPauseChallenge", PRE + "AskRetireChallenge"), "retire": (PRE + "AskRetireChallenge", PRE + "AskSwapMon"),
               "headmenu": (PRE + "AskReadyForHead", PRE + "AskSwapBeforeHead")}  # fla3: the menu before the Factory Head (Noland's battle): the same items, its own script
GOON_SCRIPT_RANGE = (PRE + "AskReadyForOpponent", PRE + "AskSwapMon")
GOON_RECORDED_RANGE = ("BattleFrontier_EventScript_SaveBattle", "BattleFrontier_BattleTowerLobby_EventScript_EndSaveBattle")  # rpa9: the "recorded" message after RECORD-YES
GOON_TEXTS = tuple("BattleFrontier_BattleFactoryPreBattleRoom_Text_" + t for t in ("RecordLatestBattle", "SaveAndQuitGame", "RetireFromChallenge"))
LOBBY_TEXT_NAMES = tuple(t.split("_Text_")[-1] for t in LOBBY_TEXTS)
STATIC_OBJECT = {"sMenu": "src/menu.o", "sProcessInputDelay": "src/script_menu.o"}
GOON_ITEMS = {"record": 1, "rest": 2, "retire": 3}  # MULTI_GO_ON_RECORD_REST_RETIRE; with the record disabled (GO ON, REST, RETIRE) the index is one less
# Noland's lines in the battle room script (BattleFactoryBattleRoom scripts.inc:113-167), found by their text pointers in the script's bytecode.
BRAIN_SCRIPT_RANGE = ("BattleFrontier_BattleFactoryBattleRoom_EventScript_BattleNoland", "BattleFrontier_BattleFactoryBattleRoom_Text_NolandImFactoryHead")
BRAIN_TEXTS = ("NolandImFactoryHead", "ShakeOutKnowledgeBringItOn", "HarderLookThanLastTime", "AllRightBringItOn", "NolandLetsSeeFrontierPass",
               "ReceivedKnowledgeSymbol", "NextTimeNoHoldsBarred", "OutOfMyLeagueLetsSeePass", "KnowledgeSymbolTookGoldenShine", "LastTimeILoseToYou")
RENTAL_MON_SIZE = 12  # struct RentalMon: u16 monId, u32 personality (+4), u8 ivs (+8), u8 abilityNum (+9)
CONTROLLER_CHOOSE_ACTION, PLAYER_CONTROLLER_FLAG = 18, 1
TASK_SIZE, TASK_COUNT = 40, 16
# struct FactorySwapScreen (battle_factory_screen.c:131-159; FRONTIER_PARTY_SIZE = 3, actionsData 4-aligned at +24)
SWAP_MENU_CURSOR, SWAP_CURSOR, SWAP_PLAYER_MON, SWAP_ENEMY_MON, SWAP_IN_ENEMY, SWAP_YESNO_CURSOR, SWAP_MON_SWAPPED = 0, 3, 18, 19, 20, 22, 32
STATE_CHOOSE_MONS_HANDLE_INPUT, STATE_MENU_HANDLE_INPUT, STATE_YESNO_HANDLE_INPUT = 1, 3, 5  # battle_factory_screen.c:1120-1125
SWAP_MENU_SWAP = 1  # sSwap_MenuOptionFuncs: SUMMARY, SWAP, RECHOOSE
# struct FactorySelectScreen (battle_factory_screen.c:102-123): mons[6] at +12, each struct FactorySelectableMon 108 bytes (selectedId at +4)
SELECT_MENU_CURSOR, SELECT_CURSOR, SELECT_YESNO_CURSOR, SELECT_MONS, SELECT_MON_SIZE, SELECT_MON_SELECTED = 0, 3, 7, 12, 108, 4
SELECT_MON_PIC_ANIMATING = 666  # SELECT_MONS + 6 * SELECT_MON_SIZE + 6 (monPics[3] of 2 bytes each)
SELECT_MENU_RENT = 1  # sSelect_MenuOptionFuncs: SUMMARY, RENT / DESELECT, OTHERS
STATE_CHOOSE_MONS_INVALID = 11
DWELL_SCREENS = ("goon", "postwin", "room", "intro")  # intro (rpa3d): from the first frame on the battle room map (the walk-in and the opponent's intro text)
PULSE = 16  # one press every 16 frames (the lab / driver idiom for message waits)
BETWEEN_FRAME_CAP = 30000
STATIC_NAMES = ("sFactorySelectScreen", "Select_Task_HandleChooseMons", "Select_Task_HandleMenu", "Select_Task_HandleYesNo", "Select_Task_OpenSummaryScreen",
                "sFactorySwapScreen", "sGlobalScriptContext", "sPerformedRentalSwap", "Swap_CB2", "Swap_HandleQuitSwappingResponse", "Swap_HandleAcceptMonResponse", "Swap_Task_HandleChooseMons", "Swap_Task_HandleMenu", "Swap_Task_HandleYesNo",
                "Swap_Task_Exit", "Swap_TaskCantHaveSameMons", "Task_HandleYesNoInput", "CB2_Overworld", "BattleMainCB2", "Task_HandleMultichoiceInput", "sMenu", "sProcessInputDelay", "WaitForAorBPress")
# The swap prompt's YES/NO box: before an ordinary trainer (AskSwapMon) and before the Factory Head (AskSwapBeforeHead), as [start, end) label pairs.
SWAP_PROMPT_LABELS = (("BattleFrontier_BattleFactoryPreBattleRoom_EventScript_AskSwapMon", "BattleFrontier_BattleFactoryPreBattleRoom_EventScript_SwapMons"),
                      ("BattleFrontier_BattleFactoryPreBattleRoom_EventScript_AskSwapBeforeHead", "BattleFrontier_BattleFactoryPreBattleRoom_EventScript_WalkToBattleRoomLv50"))


class RoundError(Exception):
    pass


def lcg(x):
    return (x * 0x41C64E6D + 0x6073) & 0xFFFFFFFF


def lcg_distance(a, b, limit=200000):
    for n in range(limit + 1):
        if a == b:
            return n
        a = lcg(a)
    return None


def statics(names=None):
    """Addresses of file-static symbols (absent from the linker map) from the ELF's symbol table."""
    ref = sep.REF
    for tool in ("arm-none-eabi-nm", "nm"):
        try:
            text = subprocess.run([tool, str(ref / "pokeemerald.elf")], check=True, capture_output=True, text=True).stdout
            break
        except (FileNotFoundError, subprocess.CalledProcessError):
            continue
    else:
        raise SystemExit("romRoundDriver: no nm available to read the ELF")
    nm = romDecisionDriver.parse_nm(text)
    out = {}
    for name in (STATIC_NAMES if names is None else names):
        addrs = nm.get(name, [])
        if len(addrs) > 1 and name in STATIC_OBJECT:
            # several files hold a static of this name: the one inside the named object's EWRAM block in the linker map
            m = re.search(r"ewram_data\s+0x([0-9a-f]+)\s+0x([0-9a-f]+)\s+" + re.escape(STATIC_OBJECT[name]) + r"\s", (ref / "pokeemerald.map").read_text())
            if m:
                lo = int(m.group(1), 16)
                addrs = [a for a in addrs if lo <= (a & ~1) < lo + int(m.group(2), 16)]
        if len(addrs) != 1:
            raise SystemExit(f"romRoundDriver: cannot resolve {name}: {addrs}")
        out[name] = addrs[0] & ~1
    return out


# rwr2 (opt-in --summary N / --refuse N): the swap screen's SUMMARY view of an own Pokemon and the refusal of a same-species pick, driven by RAM state.
SCREEN_STATIC_NAMES = ("CB2_InitSummaryScreen",)  # the summary screen frees (does not NULL) sMonSummaryScreen: it is open while the main callback is its init or its own MainCB2
SUMMARY_VIEW_FRAMES = 150  # the summary stays open this long after it was first seen (well past its fade-in) before B closes it
SUMMARY_KEYS_SETTLE_FRAMES = 20  # rpa6: after the last page / mon press has settled, the view stays open this long before B
SUMMARY_CUR_MON, SUMMARY_PAGE, SUMMARY_FIRST_MOVE, SUMMARY_SECOND_MOVE = 0x40BE, 0x40C0, 0x40C6, 0x40C7  # struct PokemonSummaryScreenData (pokemon_summary_screen.c:128): curMonIndex, currPageIndex (checked at the view's first input: slot and page 0)
SUMMARY_KEY_NAMES = ("LEFT", "RIGHT", "UP", "DOWN")
# rpa24: a key that stays inside the move select (or the position switch) is read through gMain.heldKeysRaw (+0x28, the GBA key bits of the last ReadKeys): it is done when the release has been read
GMAIN_HELD_KEYS_RAW, GBA_KEYS_MASK, SELECT_STAY_KEYS, SELECT_KEY_LOST_FRAMES = 0x28, 0x3FF, ("UP", "DOWN", "LEFT", "RIGHT", "SELECT", "START"), 6


def summary_statics():
    """rpa6: the summary screen's file-static input task (three files hold a `Task_HandleInput`: the one beside Task_ChangeSummaryMon) and its screen struct pointer."""
    ref = sep.REF
    nm = romDecisionDriver.parse_nm(subprocess.run(["nm", str(ref / "pokeemerald.elf")], check=True, capture_output=True, text=True).stdout)
    anchor = nm["Task_ChangeSummaryMon"][0] & ~1
    near = [a & ~1 for a in nm["Task_HandleInput"] if abs((a & ~1) - anchor) < 0x4000]
    if len(near) != 1 or len(nm["sMonSummaryScreen"]) != 1:
        raise SystemExit(f"romRoundDriver: cannot resolve the summary screen's Task_HandleInput / sMonSummaryScreen: {near}, {nm.get('sMonSummaryScreen')}")
    msel = [a & ~1 for a in nm["Task_HandleInput_MoveSelect"] if abs((a & ~1) - anchor) < 0x4000]
    swit = [a & ~1 for a in nm["Task_HandleInput_MovePositionSwitch"] if abs((a & ~1) - anchor) < 0x4000]
    return {"Task_HandleInput": near[0], "Task_HandleInput_MoveSelect": msel[0] if len(msel) == 1 else None, "Task_HandleInput_MovePositionSwitch": swit[0] if len(swit) == 1 else None, "sMonSummaryScreen": nm["sMonSummaryScreen"][0] & ~1}
def summary_input_mode(live, statics):
    """fct2: which of the summary's input tasks is live (`live`: the set of live task functions, `statics`: summary_statics()): "summary" (Task_HandleInput), "msel" (Task_HandleInput_MoveSelect), "swit" (Task_HandleInput_MovePositionSwitch) or None. In this priority: Task_HandleInput keeps running while the screen hands over to the select (rpa16)."""
    if statics["Task_HandleInput"] in live:
        return "summary"
    task = statics["Task_HandleInput_MoveSelect"]
    if task is not None and task in live:
        return "msel"
    swit = statics["Task_HandleInput_MovePositionSwitch"]
    return "swit" if swit is not None and swit in live else None


PALETTE_FADE_ACTIVE, PALETTE_FADE_ACTIVE_BIT = 7, 0x80  # gPaletteFade `active`: bit 7 of the byte at +7 (measured: set while a fade runs; the bitfield word at +6 holds y, targetY, blendCnt, active)
PARTY_MON_SIZE = 100
TASK_CANT_HAVE_SAME_INPUT_STATE = 1  # Swap_TaskCantHaveSameMons state 1 waits for A / B (battle_factory_screen.c:4134-4142)


class SummaryKeyPump:
    """rpa6 / rpa16 / rpa20: the key presses on an open summary screen, one at a time at the first advance Task_HandleInput (or, in the move select, Task_HandleInput_MoveSelect) takes keys (exact advances).
    Shared by the rental summary (DraftSummaryScript) and the swap screen's (ScreenScript, `normal`: SUMMARY_MODE_NORMAL, where an A on a move of the select starts the move position switch, which is not driven)."""

    def __init__(self, rom, keys, flag, normal=False):
        self.rom, self.keys, self.flag, self.normal = rom, list(keys), flag, normal
        self.key_log, self.pending, self.exact, self.last_ready, self.keys_end, self.wait = [], None, False, None, None, None
        self.sum = summary_statics()

    def ready(self, live, fade_changes):
        """pokemon_summary_screen.c Task_HandleInput (mode "summary") or, rpa16, Task_HandleInput_MoveSelect (mode "msel") runs and !gPaletteFade.active: a key sent on the next advance is read (sampled between advances). Returns the mode or None."""
        fade = self.rom.u8(self.rom.sym["gPaletteFade"] + PALETTE_FADE_ACTIVE) & PALETTE_FADE_ACTIVE_BIT
        # the fade-in's own fall (the second one: the first ends the previous screen's fade) - before it the task can exist for a frame with the fade about to start, and a key then is dropped
        if fade or sum(1 for _, f in fade_changes if f == 0) < 2:
            return None
        return summary_input_mode(live, self.sum)

    def party_moves(self):
        """rpa23: the three own Pokemon's moves / PP / PP bonuses in gPlayerParty (None for a member caught half decrypted)."""
        return [sep.read_party_moves(self.rom.o, self.rom.sym["gPlayerParty"] + i * PARTY_MON_SIZE) for i in range(3)]

    def facts(self):
        ptr = self.rom.u32(self.sum["sMonSummaryScreen"])
        return (self.rom.u8(ptr + SUMMARY_PAGE), self.rom.u8(ptr + SUMMARY_CUR_MON), self.rom.u8(ptr + SUMMARY_FIRST_MOVE)) if ptr else (None, None, None)

    def pressed(self, frames):
        self.pending["pressFrame"] = frames

    def select_cursor(self, mode):
        """rpa24: the cursor the key list's UP / DOWN move in this input task: the select's (firstMoveIndex) or the position switch's second selector (secondMoveIndex)."""
        ptr = self.rom.u32(self.sum["sMonSummaryScreen"])
        return self.rom.u8(ptr + (SUMMARY_SECOND_MOVE if mode == "swit" else SUMMARY_FIRST_MOVE)) if ptr else None

    def select_key_done(self, p, ready, frames):
        """rpa24: a key that stays inside the move select is accepted when its ReadKeys has run and the cursor has changed (`cursorFrame`, `readFrame`), and done when the release has been read (the first advance after
        the read where gMain.heldKeysRaw holds no key; `readSpan` = release - read = the ReadKeys spacing L of rpa18, what the engine's `advances` counts: the engine reads a press in the tick it is sent, the ROM one advance after): the task is live on every advance, so `ready` alone returned one advance after the press, before the select had applied the key (rpa16 / rpa20 / rpa23).
        A key never read within SELECT_KEY_LOST_FRAMES advances was lost (not accepted). Returns `ready` once done, else None."""
        held = self.rom.u16(self.rom.sym["gMain"] + GMAIN_HELD_KEYS_RAW) & GBA_KEYS_MASK
        if "cursorFrame" not in p and self.select_cursor(p["modeAtPress"]) != p["cursorAtPress"]:
            p["cursorFrame"] = frames
        if "readFrame" not in p and held:
            p["readFrame"] = frames
        if ready != p["modeAtPress"]:
            return None
        return ready if ("readFrame" in p and not held) or frames - p["pressFrame"] > SELECT_KEY_LOST_FRAMES else None

    def settled_check(self, live, fade_changes):
        if self.keys and self.ready(live, fade_changes) in ("msel", "swit"):
            raise RoundError(f"{self.flag} left the move select open: end the keys with a B (or an A on CANCEL) that closes it")

    def step(self, live, frames, ev, fade_changes):
        """(buttons, what) for this frame while keys remain, else None (the view's own hold goes on)."""
        rom = self.rom
        ready = self.ready(live, fade_changes)
        if ready and self.last_ready is None:
            ev["inputFrame"], ev["rngAtInput"] = frames, rom.u32(rom.sym["gRngValue"])
            ev["pageAtOpen"], ev["monAtOpen"] = self.facts()[:2]
            if self.normal:
                ev["partyAtOpen"] = self.party_moves()
        if ready:
            self.last_ready = frames
        # rpa16: the A on a Moves page / the B in the select hand the screen to the other input task a few advances later (Task_HandleInput keeps running meanwhile and drops keys): the key is done, and the next one sent, only in the mode it switches to
        want_mode = None
        if self.pending is not None:
            # rpa23: in the swap SUMMARY an A on a move of the select starts the move position switch (Task_HandleInput_MovePositionSwitch); A / B in the switch return to the select
            want_mode = {("A", "summary"): "msel", ("A", "msel"): self.pending.get("aOnMove", "summary"), ("B", "msel"): "summary", ("A", "swit"): "msel", ("B", "swit"): "msel"}.get((self.pending["key"], self.pending["modeAtPress"]))
        if ready and want_mode is not None and ready != want_mode:
            ready = None
        if self.pending is not None and "pressFrame" in self.pending and self.pending["key"] in SELECT_STAY_KEYS and self.pending["modeAtPress"] in ("msel", "swit"):
            ready = self.select_key_done(self.pending, ready, frames)
        if self.pending is not None and ready:
            k = self.pending
            if "cursorAtPress" in k:
                k["accepted"] = "cursorFrame" in k
                if "readFrame" in k:
                    k["readSpan"] = frames - k["readFrame"]
            k["nextFrame"], k["rngAtNext"] = frames, rom.u32(rom.sym["gRngValue"])
            k["page"], k["mon"], k["move"] = self.facts()
            k["modeAfter"] = ready
            k["move2"] = self.rom.u8(self.rom.u32(self.sum["sMonSummaryScreen"]) + SUMMARY_SECOND_MOVE)
            if self.normal:
                k["party"] = self.party_moves()
            k["draws"] = lcg_distance(k["rngAtPress"], k["rngAtNext"])
            self.key_log.append(k)
            self.pending, self.keys_end = None, frames
        elif self.pending is not None and "pressFrame" in self.pending:
            self.pending.setdefault("trace", []).append([frames - self.pending["pressFrame"], {k: v for k, v in live.items()}])
        if self.pending is not None and "pressFrame" in self.pending and frames - self.pending["pressFrame"] > 200:
            raise RoundError(f"the summary screen did not take input again after a page / mon press ({self.pending['key']} in {self.pending.get('modeAtPress')}, now {ready}; presses so far: {[(k['key'], k.get('modeAfter'), k.get('move')) for k in self.key_log]}, last live {[(t[0], sorted(hex(a) for a in t[1])) for t in self.pending.get('trace', [])[-2:]]}, summary {[hex(v) for v in self.sum.values() if v]})")
        if self.pending is None and ready and len(self.key_log) < len(self.keys):
            name, _, delay = self.keys[len(self.key_log)].partition("+")
            if self.wait is None:
                self.wait = frames
            if frames - self.wait < int(delay or 0):
                return [], "dsum-open"
            self.wait = None
            page_now, _, move_now = self.facts()
            # rpa16: A on a Moves page (2 / 3) opens the move select, B in it closes it; an A on Info or a B outside the select would close the screen and end the view
            if (name == "A" and ready == "summary" and page_now not in (2, 3)) or (name == "B" and ready == "summary"):
                raise RoundError(f"{self.flag}: {name} on summary page {page_now} would close the screen (A is for a Moves page, B for the move select)")
            if name in ("A", "B") and ready == "swit" and not self.normal:
                raise RoundError(f"{self.flag}: the move position switch exists only in the swap summary")
            self.pending = {"key": name, "delay": int(delay or 0), "rngAtPress": rom.u32(rom.sym["gRngValue"]), "readyAtPress": frames - ev["aFrame"], "modeAtPress": ready}
            if self.normal and name == "A" and ready == "msel" and move_now != 4:
                self.pending["aOnMove"] = "swit"
            if name in SELECT_STAY_KEYS and ready in ("msel", "swit"):
                self.pending["cursorAtPress"] = self.select_cursor(ready)
            self.exact = True
            return [name], "dsum-key"
        if len(self.key_log) < len(self.keys):
            return [], "dsum-open"
        return None

    def record(self):
        return {"keys": [k.partition("+")[0] for k in self.keys], "keyLog": self.key_log + ([{**self.pending, "unfinished": True}] if self.pending is not None else [])}


class ScreenScript:
    """rwr2: what the player does on the swap screen besides the policy's choice.
    summary {"slot": p}: on the own list, choose slot p, A, then A on SUMMARY (the menu's first item), let the summary screen run, B, back to the menu.
    refuse {"opponentPartyIndex": r}: on the beaten trainer's list, A on Pokemon r (a species a kept own Pokemon holds) before the policy's pick, A to dismiss.
    `step` returns (buttons, what) for the frames it owns, None for the policy's own; `pressed` is told which of its presses were really sent (one frame in four)."""

    def __init__(self, rom, summary=None, refuse=None, keys=()):
        self.rom = rom
        # rpa20: page / mon / move-select presses on the open swap summary (SUMMARY_MODE_NORMAL), exact advances as the rental summary's
        self.pump = SummaryKeyPump(rom, keys, "--summary-keys", normal=True) if keys else None
        self.summary = None if summary is None else {"slot": summary["slot"], "phase": "pending", "events": {}, "fadeChanges": []}
        self.refuse = None if refuse is None else {"opponentPartyIndex": refuse["opponentPartyIndex"], "stage": refuse.get("stage", False), "phase": "pending", "events": {}}
        self._staged = None
        self._fade = None
        self._summary_cb2 = None

    @property
    def exact(self):
        return self.pump is not None and self.pump.exact

    def pressed(self, what, frames):
        s, r = self.summary, self.refuse
        if what == "dsum-key":
            self.pump.pressed(frames)
        elif what == "summary-A":
            s["phase"], s["events"]["aFrame"] = "opening", frames
        elif what == "summary-B":
            s["phase"], s["events"]["bFrame"] = "closing", frames
        elif what == "refuse-A":
            r["phase"], r["events"]["aFrame"] = "pressed", frames
        elif what == "refuse-dismiss":
            r["phase"], r["events"]["dismissFrame"] = "dismissed", frames
        elif what == "refuse-decline":
            r["phase"], r["events"]["declineFrame"] = "declined", frames

    def step(self, live, frames, cb2):
        rom, st = self.rom, self.rom.st
        ptr = rom.u32(st["sFactorySwapScreen"])
        s, r = self.summary, self.refuse
        if self.pump is not None:
            self.pump.exact = False
        if s is not None and s["phase"] != "done" and "aFrame" in s["events"] and os.environ.get("RPA23B_FRAME_DIR"):
            # rpa23b (opt-in): the raw RGB888 framebuffer the swap SUMMARY view shows before each advance, named by the advance counted from the A on SUMMARY (the A itself is advance 0)
            d = Path(os.environ["RPA23B_FRAME_DIR"]); d.mkdir(parents=True, exist_ok=True)
            (d / f"{frames - s['events']['aFrame']:04d}.rgb").write_bytes(rom.o.screen_rgb())
        if s is not None and s["phase"] != "done":
            ev = s["events"]
            init = rom.sx["CB2_InitSummaryScreen"]
            if cb2 == init:
                self._summary_cb2 = init
            elif self._summary_cb2 == init and cb2 not in (st["Swap_CB2"], 0):
                self._summary_cb2 = cb2  # the init's last step sets the summary screen's own MainCB2
            open_ = cb2 == init or (self._summary_cb2 is not None and cb2 == self._summary_cb2)
            if open_:
                fade = 1 if rom.u8(rom.sym["gPaletteFade"] + PALETTE_FADE_ACTIVE) & PALETTE_FADE_ACTIVE_BIT else 0
                if fade != self._fade:
                    self._fade = fade
                    s["fadeChanges"].append([frames, fade])
            if s["phase"] == "pending":
                if ptr and cb2 == st["Swap_CB2"] and live.get(st["Swap_Task_HandleMenu"]) == STATE_MENU_HANDLE_INPUT and not rom.u8(ptr + SWAP_IN_ENEMY):
                    ev["menuCursorAtA"] = rom.u8(ptr + SWAP_MENU_CURSOR)
                    ev["slot"] = rom.u8(ptr + SWAP_CURSOR)
                    menu = ev["menuCursorAtA"]
                    return (["UP"] if menu > 0 else ["A"]), ("summary-menu" if menu > 0 else "summary-A")
            elif s["phase"] == "opening":
                if open_:
                    s["phase"], ev["openFrame"] = "open", frames
                else:
                    return [], "summary-opening"
            if s["phase"] == "open":
                if not open_:
                    s["phase"], ev["closedFrame"] = "closing", frames
                else:
                    if self.pump is not None:
                        pumped = self.pump.step(live, frames, ev, s["fadeChanges"])
                        if pumped is not None:
                            return pumped
                    if frames - ev["openFrame"] >= SUMMARY_VIEW_FRAMES and (self.pump is None or self.pump.keys_end is None or frames - self.pump.keys_end >= SUMMARY_KEYS_SETTLE_FRAMES):
                        if self.pump is not None:
                            self.pump.settled_check(live, s["fadeChanges"])
                        return ["B"], "summary-B"
                    return [], "summary-open"
            if s["phase"] == "closing":
                if open_:
                    if frames - ev["bFrame"] > 40 and not rom.u8(rom.sym["gPaletteFade"] + PALETTE_FADE_ACTIVE) & PALETTE_FADE_ACTIVE_BIT:
                        s["phase"] = "open"  # B was not taken: press it again
                        ev["bRetries"] = ev.get("bRetries", 0) + 1
                        return ["B"], "summary-B"
                    return [], "summary-closing"
                ev.setdefault("closedFrame", frames)
                if cb2 == st["Swap_CB2"] and live.get(st["Swap_Task_HandleMenu"]) == STATE_MENU_HANDLE_INPUT:
                    ev["menuInputFrame"] = frames
                    ev["menuCursorBack"] = rom.u8(ptr + SWAP_MENU_CURSOR)
                    ev["slotBack"] = rom.u8(ptr + SWAP_CURSOR)
                    if self.pump is not None:
                        ev["partyAtMenu"] = self.pump.party_moves()
                    s["phase"] = "done"
                    return None
                return [], "summary-returning"
            if s["phase"] == "opening":
                return [], "summary-opening"
        if r is not None and r["phase"] != "done":
            ev = r["events"]
            choose_ready = live.get(st["Swap_Task_HandleChooseMons"]) == STATE_CHOOSE_MONS_HANDLE_INPUT
            if r["phase"] == "pending":
                if ptr and cb2 == st["Swap_CB2"] and choose_ready and rom.u8(ptr + SWAP_IN_ENEMY):
                    cursor, target = rom.u8(ptr + SWAP_CURSOR), r["opponentPartyIndex"]
                    if cursor != target:
                        return (["RIGHT"] if cursor < target else ["LEFT"]), "refuse-choose"
                    ev["playerMonId"] = rom.u8(ptr + SWAP_PLAYER_MON)
                    if r["stage"] and self._staged is None:
                        self.stage(ev["playerMonId"], target)
                        ev["stagedSlot"] = self._staged[0]
                    return ["A"], "refuse-A"
                return None
            if r["phase"] == "pressed":
                if st["Swap_TaskCantHaveSameMons"] in live:
                    ev.setdefault("refusedFrame", frames)
                    if live[st["Swap_TaskCantHaveSameMons"]] == TASK_CANT_HAVE_SAME_INPUT_STATE:
                        ev.setdefault("inputFrame", frames)
                        return ["A"], "refuse-dismiss"
                    return [], "refuse-refused"
                if st["Swap_Task_HandleYesNo"] in live and live[st["Swap_Task_HandleYesNo"]] == STATE_YESNO_HANDLE_INPUT:
                    # the ROM did not refuse: it asks to accept the Pokemon; NO, and the policy goes on
                    ev["notRefused"] = True
                    return ["B"], "refuse-decline"
                if frames - ev["aFrame"] > 600:
                    raise RoundError("the swap screen neither refused nor asked to accept the Pokemon chosen to be refused")
                return [], "refuse-waiting"
            if r["phase"] in ("dismissed", "declined"):
                if cb2 == st["Swap_CB2"] and choose_ready and st["Swap_TaskCantHaveSameMons"] not in live and (frames - ev.get("dismissFrame", ev.get("declineFrame", frames))) > 0:
                    ev["chooseInputFrame"] = frames
                    ev["cursorBack"] = rom.u8(ptr + SWAP_CURSOR)
                    r["phase"] = "done"
                    self.unstage()
                    return None
                return [], "refuse-returning"
        return None

    def stage(self, player_mon, target):
        """--refuse N:stage: the beaten trainer's Pokemon `target` is copied over the first kept own slot (a whole 100-byte party Pokemon, so its checksum holds) for the refused pick."""
        rom = self.rom
        slot = next(i for i in range(3) if i != player_mon)
        dst, src = rom.sym["gPlayerParty"] + slot * PARTY_MON_SIZE, rom.sym["gEnemyParty"] + target * PARTY_MON_SIZE
        self._staged = (slot, dst, bytes(rom.u8(dst + i) for i in range(PARTY_MON_SIZE)))
        for i in range(PARTY_MON_SIZE):
            rom.o.write_u8(dst + i, rom.u8(src + i))

    def unstage(self):
        if self._staged is not None:
            _, dst, saved = self._staged
            for i, b in enumerate(saved):
                self.rom.o.write_u8(dst + i, b)
            self._staged = None

    def record(self):
        out = {}
        if self.summary is not None:
            out["summary"] = {"slot": self.summary["slot"], "done": self.summary["phase"] == "done", "phase": self.summary["phase"], **self.summary["events"], "fadeChanges": self.summary["fadeChanges"][:12], **(self.pump.record() if self.pump is not None else {})}
        if self.refuse is not None:
            out["refuse"] = {"opponentPartyIndex": self.refuse["opponentPartyIndex"], "done": self.refuse["phase"] == "done", "phase": self.refuse["phase"], **self.refuse["events"]}
        return out


# rwr3 (opt-in --draft-summary R[:slot[:rents]]): the SUMMARY of one rental candidate on the rental screen of round R's draft (R >= 2: only a chained run's next draft), driven by RAM state.
DRAFT_STATIC_NAMES = ("CB2_InitSummaryScreen", "CB2_InitSelectScreen", "CB2_SelectScreen")


class DraftSummaryScript:
    """rwr3: on the rental screen, once `rents` rentals are taken (0: before the first), move the cursor to candidate `slot`, A (the menu), A on SUMMARY (its first item),
    let the summary screen run, B, wait for the menu's input again, B (close the menu): then the draft policy goes on. `step` returns (buttons, what) for the frames it owns, None
    for the policy's own; `pressed` is told which of its presses were really sent (one frame in four). The summary screen's callbacks are told from the select screen's own."""

    def __init__(self, rom, round_number, slot, rents, keys=()):
        self.rom, self.round, self.slot, self.rents = rom, round_number, slot, rents
        self.phase, self.ev, self.fade_changes = "pending", {}, []
        self._fade, self._summary_cb2, self._trace, self._trace_last, self._ftrace = None, None, [], None, []
        # rpa6: page / mon presses on the open summary, one at a time at the first advance Task_HandleInput takes keys (exact advances; the rest of the view keeps the one-in-four pulse)
        self.pump = SummaryKeyPump(rom, keys, "--draft-summary-keys") if keys else None

    @property
    def exact(self):
        return self.pump is not None and self.pump.exact

    def pressed(self, what, frames):
        ev = self.ev
        if what == "dsum-key":
            self.pump.pressed(frames)
            return
        key = {"dsum-choose-A": ("choosing", "slotAFrame"), "dsum-summary-A": ("opening", "aFrame"), "dsum-summary-B": ("closing", "bFrame"), "dsum-menu-B": ("closingMenu", "menuBFrame")}.get(what)
        if key is not None:
            self.phase = key[0]
            ev[key[1]] = frames
            if what == "dsum-summary-A":
                ev["rngAtA"] = self.rom.u32(self.rom.sym["gRngValue"])
            elif what == "dsum-choose-A":
                ev["rngAtSlotA"] = self.rom.u32(self.rom.sym["gRngValue"])

    def step(self, live, frames, cb2):
        rom, st, ev = self.rom, self.rom.st, self.ev
        sx = rom.sx
        ptr = rom.u32(st["sFactorySelectScreen"])
        select_cbs = (sx["CB2_InitSelectScreen"], sx["CB2_SelectScreen"], 0)
        if cb2 == sx["CB2_InitSummaryScreen"]:
            self._summary_cb2 = sx["CB2_InitSummaryScreen"]
        elif self._summary_cb2 == sx["CB2_InitSummaryScreen"] and cb2 not in select_cbs:
            self._summary_cb2 = cb2  # the init's last step sets the summary screen's own MainCB2
        open_ = cb2 == sx["CB2_InitSummaryScreen"] or (self._summary_cb2 is not None and self._summary_cb2 != sx["CB2_InitSummaryScreen"] and cb2 == self._summary_cb2)
        if open_ and self.phase in ("opening", "open", "closing"):
            fade = 1 if rom.u8(rom.sym["gPaletteFade"] + PALETTE_FADE_ACTIVE) & PALETTE_FADE_ACTIVE_BIT else 0
            if fade != self._fade:
                self._fade = fade
                self.fade_changes.append([frames, fade])
        if self.phase in ("choosing", "opening", "open", "closing", "menuBack", "closingMenu") and ptr:
            # what the select screen's tasks and mon pic do around the two transitions the compare times (changes only, frames as the drive's advance counter)
            now = (live.get(st["Select_Task_HandleMenu"]), live.get(st["Select_Task_HandleChooseMons"]), rom.u8(ptr + SELECT_MON_PIC_ANIMATING),
                   "init" if cb2 == sx["CB2_InitSelectScreen"] else "select" if cb2 == sx["CB2_SelectScreen"] else "summary" if open_ else "other")
            if now != self._trace_last and len(self._trace) < 60:
                self._trace.append([frames, *now])
            self._trace_last = now
        if os.environ.get("ROM_REPLAY_DSUM_TRACE") == "1" and self.phase in ("opening", "open", "closing") and len(self._ftrace) < 400:
            # rsd2 (opt-in probe): per frame while the summary is open: the fade control's words, VBlank counter, gMain.state, which callback
            g = rom.sym["gMain"]
            self._ftrace.append([frames, rom.u32(rom.sym["gPaletteFade"] + 4), rom.u32(rom.sym["gPaletteFade"] + 8), rom.u32(g + 0x24), rom.u8(g + 0x438), "i" if cb2 == sx["CB2_InitSummaryScreen"] else "m" if open_ else "o"])
        if self.pump is not None:
            self.pump.exact = False
        if self.phase == "done":
            return None
        choose_ready = live.get(st["Select_Task_HandleChooseMons"]) == STATE_CHOOSE_MONS_HANDLE_INPUT
        menu_ready = live.get(st["Select_Task_HandleMenu"]) == STATE_MENU_HANDLE_INPUT
        if self.phase == "pending":
            if not (ptr and cb2 == sx["CB2_SelectScreen"] and choose_ready):
                return None
            if sum(1 for i in range(6) if rom.u8(ptr + SELECT_MONS + i * SELECT_MON_SIZE + SELECT_MON_SELECTED)) != self.rents:
                return None
            ev["startFrame"] = frames
            ev["rngAtStart"] = rom.u32(rom.sym["gRngValue"])
            self.phase = "choose"
        if self.phase == "choose":
            cursor = rom.u8(ptr + SELECT_CURSOR)
            if not choose_ready:
                return [], "dsum-choose-wait"
            if cursor != self.slot:
                return (["RIGHT"] if cursor < self.slot else ["LEFT"]), "dsum-choose"
            return ["A"], "dsum-choose-A"
        if self.phase == "choosing":
            if menu_ready:
                ev.setdefault("menuInputFrame0", frames)
                menu = rom.u8(ptr + SELECT_MENU_CURSOR)
                ev["menuCursorAtA"] = menu
                ev["slot"] = rom.u8(ptr + SELECT_CURSOR)
                if menu == 0 and os.environ.get("ROM_REPLAY_DSUM_SAVE_STATE"):
                    from mgba._pylib import ffi
                    Path(os.environ["ROM_REPLAY_DSUM_SAVE_STATE"]).write_bytes(bytes(ffi.buffer(rom.o.core.save_raw_state())))
                return (["UP"] if menu > 0 else ["A"]), ("dsum-menu" if menu > 0 else "dsum-summary-A")
            if frames - ev["slotAFrame"] > 600:
                raise RoundError("the rental screen's menu did not open for the summary view")
            return [], "dsum-choosing"
        if self.phase == "opening":
            if open_:
                self.phase = "open"
                ev["openFrame"] = frames
            elif frames - ev["aFrame"] > 600:
                raise RoundError("the summary screen did not open from the rental screen")
            else:
                return [], "dsum-opening"
        if self.phase == "open":
            if not open_:
                self.phase = "closing"
                ev["closedFrame"] = frames
            else:
                if self.pump is not None:
                    pumped = self.pump.step(live, frames, ev, self.fade_changes)
                    if pumped is not None:
                        return pumped
                if frames - ev["openFrame"] >= SUMMARY_VIEW_FRAMES and (self.pump is None or self.pump.keys_end is None or frames - self.pump.keys_end >= SUMMARY_KEYS_SETTLE_FRAMES):
                    if self.pump is not None:
                        self.pump.settled_check(live, self.fade_changes)
                    return ["B"], "dsum-summary-B"
                return [], "dsum-open"
        if self.phase == "closing":
            if open_:
                if frames - ev["bFrame"] > 40 and not rom.u8(rom.sym["gPaletteFade"] + PALETTE_FADE_ACTIVE) & PALETTE_FADE_ACTIVE_BIT:
                    self.phase = "open"  # B was not taken: press it again
                    ev["bRetries"] = ev.get("bRetries", 0) + 1
                    return ["B"], "dsum-summary-B"
                return [], "dsum-closing"
            ev.setdefault("closedFrame", frames)
            if cb2 == sx["CB2_SelectScreen"] and menu_ready:
                ev["menuInputFrame"] = frames
                ev["rngAtMenuBack"] = rom.u32(rom.sym["gRngValue"])
                ev["menuCursorBack"] = rom.u8(ptr + SELECT_MENU_CURSOR)
                ev["slotBack"] = rom.u8(ptr + SELECT_CURSOR)
                self.phase = "menuBack"
            else:
                return [], "dsum-returning"
        if self.phase == "menuBack":
            return ["B"], "dsum-menu-B"
        if self.phase == "closingMenu":
            if cb2 == sx["CB2_SelectScreen"] and choose_ready and not menu_ready:
                ev["chooseInputFrame"] = frames
                ev["cursorBack"] = rom.u8(ptr + SELECT_CURSOR)
                self.phase = "done"
                return None
            if frames - ev["menuBFrame"] > 600:
                raise RoundError("the rental screen's menu did not close after the summary view")
            return [], "dsum-closing-menu"
        return None

    def record(self):
        ev = self.ev
        out = {"round": self.round, "slot": self.slot, "rents": self.rents, "done": self.phase == "done", "phase": self.phase, **ev, "fadeChanges": self.fade_changes[:12], "trace": self._trace, **({"frameTrace": self._ftrace} if self._ftrace else {})}
        if "rngAtA" in ev and "rngAtMenuBack" in ev:
            out["draws"] = lcg_distance(ev["rngAtA"], ev["rngAtMenuBack"])
        if self.pump is not None:
            out.update(self.pump.record())
        return out


def parse_draft_summary_keys(value):
    """rpa6: `K[+N],K[+N],...` -> ["K", "K+N"...]: 1..12 of LEFT|RIGHT|UP|DOWN (any case), the page / mon presses of the first SUMMARY view, one at a time; +N (0..13): N idle advances after the first input-ready one (a press-phase sweep).
    rpa16: also A (on a Moves page: the move select opens), B (in the move select: it closes), SELECT and START (Task_HandleInput does nothing with them); UP / DOWN in the move select move its cursor; the keys must leave the select closed."""
    keys = [x.strip().upper() for x in value.split(",")]
    if not 1 <= len(keys) <= 12 or any(re.fullmatch(r"(LEFT|RIGHT|UP|DOWN|A|B|SELECT|START)(\+(\d|1[0-3]))?", k) is None for k in keys):
        raise SystemExit(f"romRoundDriver: --draft-summary-keys LEFT|RIGHT|UP|DOWN|A|B|SELECT|START[+N][,...] (1..12 keys, N 0..13), got {value}")
    return keys


def parse_draft_summary(value):
    """`R[:slot[:rents]]` -> (round, slot, rents): the 1-based round (>= 2) whose draft shows the SUMMARY, the candidate 0..5 (default 0) and the rentals taken first (0..2, default 0)."""
    parts = value.split(":")
    if len(parts) > 3 or not all(x.isdigit() for x in parts):
        raise SystemExit(f"romRoundDriver: --draft-summary R[:slot[:rents]], got {value}")
    out = (int(parts[0]), int(parts[1]) if len(parts) > 1 else 0, int(parts[2]) if len(parts) > 2 else 0)
    if out[0] < 2 or out[1] > 5 or out[2] > 2:
        raise SystemExit(f"romRoundDriver: --draft-summary wants round >= 2, slot 0..5, rents 0..2, got {value}")
    return out


def parse_draft_summary2(value):
    """rsd2: `slot:rents` -> (slot, rents): the second view's candidate 0..5 and the rentals taken before it (1..2; above the first view's, checked by the caller)."""
    parts = value.split(":")
    if len(parts) != 2 or not all(x.isdigit() for x in parts) or int(parts[0]) > 5 or not 1 <= int(parts[1]) <= 2:
        raise SystemExit(f"romRoundDriver: --draft-summary2 slot:rents (slot 0..5, rents 1..2), got {value}")
    return (int(parts[0]), int(parts[1]))


class DraftHoldScript:
    """rpa1 (opt-in --draft-hold R:dir:frames[:early]): on the rental screen of round R's draft (R >= 2), before any rental, hold `dir` for `frames` advances (each advance carries the key,
    so the ROM's own JOY_REPEAT runs: 40 frames, then every 5), then release and keep reading for TAIL advances. `early` (a number of advances >= 0): first A (the menu), B at its first input
    (the mon pic starts closing, SELECT_MON_PIC_ANIMATING), then `early` advances of nothing, then the hold: the first presses land while the pic still animates. Every advance's buttons are exact
    (no one-in-four pulse: `exact`). Records the cursor after every advance of the hold and tail, the LCG draws over them, the advances from B to the first accepting frame."""
    exact = True
    TAIL = 40

    def __init__(self, rom, round_number, direction, frames, early, rents=0):
        self.rom, self.round, self.dir, self.hold, self.early, self.rents = rom, round_number, direction, frames, early, rents
        self.phase, self.ev, self.cursors, self._delay = "pending", {}, [], 0
        # rpa1b: `rents` rentals first (exact presses, each when the real input state holds, >= 8 advances apart): rent slot 0, then RIGHT and rent slot 1; then the hold
        self.rent_steps = [s for k in range(rents) for s in ((("move",),) if k else ()) + (("open",), ("rent", k + 1))]
        self.ri, self.last_press, self.move_from, self.trace, self._trace_prev = 0, None, None, [], None

    def _takes_right(self, ptr):
        """Would a RIGHT sent on the next advance move the cursor (probed on a saved state, put back; DraftMenuScript._takes_right)?"""
        from mgba._pylib import ffi
        o, before, frame = self.rom.o, self.rom.u8(ptr + SELECT_CURSOR), self.rom.o.frame
        snap = bytes(ffi.buffer(o.core.save_raw_state()))
        o.advance(["RIGHT"])
        moved = self.rom.u8(ptr + SELECT_CURSOR) != before
        o.core.load_raw_state(snap)
        o.frame = frame
        return moved

    def _selected(self, ptr):
        return sum(1 for i in range(6) if self.rom.u8(ptr + SELECT_MONS + i * SELECT_MON_SIZE + SELECT_MON_SELECTED))

    def _rent_step(self, ptr, choose_ready, menu_ready, frames):
        """The rentals before the hold: the buttons of this advance, or None when they are all taken."""
        rom = self.rom
        while self.ri < len(self.rent_steps):
            kind = self.rent_steps[self.ri]
            if kind[0] == "move" and self.move_from is not None and rom.u8(ptr + SELECT_CURSOR) != self.move_from:
                self.ri, self.move_from = self.ri + 1, None
            elif kind[0] == "open" and menu_ready:
                self.ri += 1
            elif kind[0] == "rent" and self._selected(ptr) >= kind[1]:
                self.ri += 1
            else:
                break
        if self.ri >= len(self.rent_steps):
            return None
        if self.last_press is not None and frames - self.last_press < 8:
            return []
        kind = self.rent_steps[self.ri]
        if frames - self.ev["startFrame"] > 3000:
            raise RoundError(f"the rental screen's rentals did not finish for the hold view (step {kind}, cursor {rom.u8(ptr + SELECT_CURSOR)}, selected {self._selected(ptr)}, choose {choose_ready}, menu {menu_ready}, menuCursor {rom.u8(ptr + SELECT_MENU_CURSOR)})")
        if kind[0] == "rent":
            if not menu_ready:
                return []
            self.last_press = frames
            return ["DOWN"] if rom.u8(ptr + SELECT_MENU_CURSOR) != SELECT_MENU_RENT else ["A"]
        if not choose_ready or not self._takes_right(ptr):
            return []
        self.last_press = frames
        if kind[0] == "move":
            self.move_from = rom.u8(ptr + SELECT_CURSOR)
            return ["RIGHT"]
        return ["A"]

    def _balls(self, ptr):
        """The rented balls' sprites, one entry per selected mon: [slot, data[0], animNum, animCmdIndex, animDelayCounter, animEnded, oam y] (struct Sprite, sprite.h)."""
        rom, out = self.rom, []
        for i in range(6):
            base = ptr + SELECT_MONS + i * SELECT_MON_SIZE
            if rom.u8(base + SELECT_MON_SELECTED):
                sp = rom.sym["gSprites"] + 0x44 * rom.u16(base + 2)
                out.append([i, rom.u16(sp + 0x2E), rom.u8(sp + 0x2A), rom.u8(sp + 0x2B), rom.u8(sp + 0x2C) & 0x3F, (rom.u8(sp + 0x3F) >> 4) & 1])
        return out

    def pressed(self, what, frames):
        pass

    def step(self, live, frames, cb2):
        rom, st, ev = self.rom, self.rom.st, self.ev
        ptr = rom.u32(st["sFactorySelectScreen"])
        if self.phase == "done" or not ptr or cb2 != rom.sx["CB2_SelectScreen"]:
            return None if self.phase in ("done", "pending") else ([], "dhold-away")
        choose_ready = live.get(st["Select_Task_HandleChooseMons"]) == STATE_CHOOSE_MONS_HANDLE_INPUT
        menu_ready = live.get(st["Select_Task_HandleMenu"]) == STATE_MENU_HANDLE_INPUT
        animating = rom.u8(ptr + SELECT_MON_PIC_ANIMATING)
        cursor = rom.u8(ptr + SELECT_CURSOR)
        if self.phase in ("delay", "hold") and "bFrame" in ev and "readyAfterB" not in ev and choose_ready and not animating:
            ev["readyAfterB"] = frames - ev["bFrame"]
        if self.phase == "pending":
            if not (choose_ready and not animating) or self._selected(ptr):
                return None
            ev["startFrame"] = frames
            self.phase = "rent" if self.rents else "A" if self.early is not None else "hold"
            if self.phase != "rent":
                ev["cursorStart"] = cursor
        if self.phase == "rent":
            pressed = self._rent_step(ptr, choose_ready, menu_ready, frames)
            if pressed is not None:
                return pressed, "dhold-rent"
            self.phase = "ready"
        if self.phase == "ready":
            if not (choose_ready and self._takes_right(ptr)):
                return [], "dhold-ready"
            ev["cursorStart"], ev["rentsDone"], self.phase = cursor, self._selected(ptr), "hold"
        if self.phase == "A":
            ev["aFrame"] = frames
            self.phase = "waitMenu"
            return ["A"], "dhold-A"
        if self.phase == "waitMenu":
            if menu_ready:
                ev["menuInputFrame0"], ev["bFrame"] = frames, frames
                self._delay, self.phase = self.early, "delay"
                return ["B"], "dhold-B"
            if frames - ev["aFrame"] > 600:
                raise RoundError("the rental screen's menu did not open for the hold view")
            return [], "dhold-wait-menu"
        if self.phase == "delay":
            if self._delay > 0:
                self._delay -= 1
                return [], "dhold-delay"
            self.phase = "hold"
        if self.phase == "hold" and "holdFrame" not in ev:
            ev["holdFrame"], ev["rngAtHold"], ev["cursorAtHold"] = frames, rom.u32(rom.sym["gRngValue"]), cursor
        i = frames - ev["holdFrame"]
        if i > 0:
            self.cursors.append(cursor)
            if self.rents or os.environ.get("ROM_REPLAY_DHOLD_TRACE") == "1":
                # rpa1b: per advance of the hold and tail: the cursor, gMain.keyRepeatCounter (ReadKeys ran), gRngValue, the rented balls' sprite state
                self.trace.append([i, cursor, rom.u16(rom.sym["gMain"] + 0x32), rom.u32(rom.sym["gRngValue"]), self._balls(ptr)])
        if len(self.cursors) >= self.hold + self.TAIL:
            ev["rngAtEnd"] = rom.u32(rom.sym["gRngValue"])
            self.phase = "done"
            return None
        if frames - ev["startFrame"] > 3000:
            raise RoundError("the rental screen's hold view did not finish")
        return ([self.dir] if i < self.hold else []), "dhold"

    def record(self):
        ev, cs = self.ev, self.cursors
        out = {"round": self.round, "dir": self.dir, "frames": self.hold, "early": self.early, "done": self.phase == "done", "phase": self.phase, **ev, "cursors": cs, "rents": self.rents,
               **({"trace": self.trace} if self.trace else {}),
               "changes": [[i + 1, c] for i, c in enumerate(cs) if c != (cs[i - 1] if i else ev.get("cursorAtHold"))]}
        if "rngAtHold" in ev and "rngAtEnd" in ev:
            out["draws"] = lcg_distance(ev["rngAtHold"], ev["rngAtEnd"])
        return out


DRAFT_HOLD_DIRS = ("LEFT", "RIGHT", "UP", "DOWN")


def parse_draft_hold(value):
    """`R:dir:frames[:early[:rents]]` -> (round, dir, frames, early|None, rents): the 1-based round (>= 2), LEFT|RIGHT|UP|DOWN (any case), the hold's advances 1..300, and the optional advances to wait after the menu's B (0..60)."""
    parts = value.split(":")
    ok = 3 <= len(parts) <= 5 and parts[0].isdigit() and parts[1].upper() in DRAFT_HOLD_DIRS and parts[2].isdigit() and all(x.isdigit() or x == "" for x in parts[3:])
    early = int(parts[3]) if len(parts) > 3 and parts[3] != "" else None
    rents = int(parts[4]) if len(parts) > 4 and parts[4] != "" else 0
    out = (int(parts[0]), parts[1].upper(), int(parts[2]), early, rents) if ok else None
    if out is None or out[0] < 2 or not 1 <= out[2] <= 300 or (out[3] is not None and out[3] > 60) or out[4] > 2 or (out[4] and out[3] is not None):
        raise SystemExit(f"romRoundDriver: --draft-hold R:dir:frames[:early[:rents]] (round >= 2, LEFT|RIGHT|UP|DOWN, frames 1..300, early 0..60, rents 0..2, not both early and rents), got {value}")
    return out


class DraftMenuScript:
    """rpa1 option 2 (opt-in --draft-menu R:variant): on the rental screen of round R's draft (R >= 2), before any rental, a menu variant the policy never plays: `close` (A, B at the menu),
    `others` (A, DOWN twice, A on OTHERS), `deselect` (rent slot 0, then A, DOWN, A on DESELECT). Every press is one exact advance sent when the task is in its input state (a dead press is retried 8 advances later).
    After the last press, records the advances to the next input state (the first at which a RIGHT sent next moves the cursor, probed on a saved state), the LCG draws
    over them, the selected ids of the six balls and the cursor."""
    exact = True
    VARIANTS = ("close", "others", "deselect")
    STEPS = {"close": [("choose", "A"), ("menu", 0, "B")], "others": [("choose", "A"), ("menu", 2, "A")],
             "deselect": [("choose", "A"), ("menu", 1, "A"), ("choose", "A"), ("menu", 1, "A")]}

    def __init__(self, rom, round_number, variant):
        self.rom, self.round, self.variant = rom, round_number, variant
        self.steps, self.i, self.phase, self.ev, self.last_press, self.sent = self.STEPS[variant], 0, "pending", {}, None, None

    def pressed(self, what, frames):
        pass

    def _takes_right(self, ptr):
        """Would a RIGHT sent on the next advance move the cursor (the real input state; the choose task's flag and the pic flag come before it)? Probed on a saved state, which is put back."""
        from mgba._pylib import ffi
        o, before, frame = self.rom.o, self.rom.u8(ptr + SELECT_CURSOR), self.rom.o.frame
        snap = bytes(ffi.buffer(o.core.save_raw_state()))
        o.advance(["RIGHT"])
        moved = self.rom.u8(ptr + SELECT_CURSOR) != before
        o.core.load_raw_state(snap)
        o.frame = frame
        return moved

    def _selected(self, ptr):
        return [self.rom.u8(ptr + SELECT_MONS + i * SELECT_MON_SIZE + SELECT_MON_SELECTED) for i in range(6)]

    def step(self, live, frames, cb2):
        rom, st, ev = self.rom, self.rom.st, self.ev
        ptr = rom.u32(st["sFactorySelectScreen"])
        if self.phase == "done" or not ptr or cb2 != rom.sx["CB2_SelectScreen"]:
            return None if self.phase in ("done", "pending") else ([], "dmenu-away")
        choose_ready = live.get(st["Select_Task_HandleChooseMons"]) == STATE_CHOOSE_MONS_HANDLE_INPUT
        menu_ready = live.get(st["Select_Task_HandleMenu"]) == STATE_MENU_HANDLE_INPUT
        animating = rom.u8(ptr + SELECT_MON_PIC_ANIMATING)
        if self.phase == "pending":
            if not (choose_ready and not animating) or any(self._selected(ptr)):
                return None
            ev["startFrame"], ev["cursorStart"], self.phase = frames, rom.u8(ptr + SELECT_CURSOR), "run"
        if frames - ev["startFrame"] > 3000:
            raise RoundError(f"the rental screen's menu view did not finish (step {self.i} of {self.variant}, {self.phase}, menu {rom.u8(ptr + SELECT_MENU_CURSOR)}, choose {choose_ready}, menu_ready {menu_ready}, selected {self._selected(ptr)}, retries {ev.get('retries')})")
        if self.phase == "run":
            mode = "menu" if menu_ready else "choose" if choose_ready else None
            step = self.steps[self.i]
            if self.sent == self.i and mode is not None and mode != step[0]:
                self.i, self.sent = self.i + 1, None  # the press took: the task moved on
                step = self.steps[self.i]
            if mode != step[0] or (self.last_press is not None and frames - self.last_press < 8):
                return [], "dmenu-wait"
            if step[0] == "menu" and rom.u8(ptr + SELECT_MENU_CURSOR) != step[1] and step[1] != 0:
                menu = rom.u8(ptr + SELECT_MENU_CURSOR)
                self.last_press = frames
                return (["DOWN"] if menu < step[1] else ["UP"]), "dmenu-menu"
            if self.sent == self.i:
                ev["retries"] = ev.get("retries", 0) + 1
            self.sent, self.last_press = self.i, frames
            btn = step[1] if step[0] == "choose" else step[2]
            if self.i == len(self.steps) - 1:
                ev["pressFrame"], ev["rngAtPress"] = frames, rom.u32(rom.sym["gRngValue"])
                self.phase = "after"
            return [btn], f"dmenu-{btn}"
        if self.phase == "after":
            n = frames - ev["pressFrame"]
            if n >= 1 and self._takes_right(ptr):
                ev["nextInput"], ev["rngAtInput"] = n, rom.u32(rom.sym["gRngValue"])
                ev["selected"], ev["cursor"] = self._selected(ptr), rom.u8(ptr + SELECT_CURSOR)
                self.phase = "done"
                return None
            if n > 600:
                raise RoundError("the rental screen did not take input after the menu view")
            return [], "dmenu-after"
        return None

    def record(self):
        ev = self.ev
        out = {"round": self.round, "variant": self.variant, "done": self.phase == "done", "phase": self.phase, **ev}
        if "rngAtPress" in ev and "rngAtInput" in ev:
            out["draws"] = lcg_distance(ev["rngAtPress"], ev["rngAtInput"])
        return out


DRAFT_NOOP_KEYS = ("UP", "DOWN", "L", "R", "SELECT", "START")


def parse_draft_menu(value):
    """`R:variant` -> (round, variant): the 1-based round (>= 2) and close|others|deselect (any case). rpa8: `R:decline[:a|b]` (rent three, then A on NO, or B, at the confirm) and
    `R:noop[:KEYS[:rents]]` (KEYS = UP+DOWN+L+R+SELECT+START or a `+` list of those, one press each at an input-ready advance; rents 0..2 first) -> (round, variant, {"via": "A"|"B"} / {"keys": [...], "rents": n})."""
    parts = value.split(":")
    variant = parts[1].lower() if len(parts) > 1 else ""
    ok = len(parts) >= 2 and parts[0].isdigit() and int(parts[0]) >= 2
    if ok and variant in DraftMenuScript.VARIANTS and len(parts) == 2:
        return (int(parts[0]), variant)
    if ok and variant == "decline" and len(parts) <= 3 and (len(parts) == 2 or parts[2].lower() in ("a", "b")):
        return (int(parts[0]), "decline", {"via": parts[2].upper() if len(parts) == 3 else "A"})
    if ok and variant == "noop" and len(parts) <= 4:
        keys = [k.upper() for k in parts[2].split("+")] if len(parts) > 2 and parts[2] != "" else list(DRAFT_NOOP_KEYS)
        rents = int(parts[3]) if len(parts) == 4 and parts[3].isdigit() else 0 if len(parts) < 4 else -1
        if all(k in DRAFT_NOOP_KEYS for k in keys) and 1 <= len(keys) <= 12 and 0 <= rents <= 2:
            return (int(parts[0]), "noop", {"keys": keys, "rents": rents})
    if ok and variant == "refuse" and len(parts) <= 4:
        rest = parts[2:]
        slots = [x for x in rest if x.isdigit() and int(x) < 6]
        if len(slots) <= 1 and all(x in slots or x.lower() == "stage" for x in rest) and sum(x.lower() == "stage" for x in rest) <= 1:
            return (int(parts[0]), "refuse", {"slot": int(slots[0]) if slots else None, "stage": any(x.lower() == "stage" for x in rest)})
    raise SystemExit(f"romRoundDriver: --draft-menu R:close|others|deselect|decline[:a|b]|noop[:KEYS[:rents]]|refuse[:slot][:stage] (round >= 2, KEYS from {'+'.join(DRAFT_NOOP_KEYS)}, rents 0..2, slot 0..5), got {value}")


class DraftActionScript:
    """rpa8 (opt-in --draft-menu R:decline[:a|b] / R:noop[:KEYS[:rents]]): on the rental screen of round R's draft (R >= 2), `decline` rents the policy's first three picks (exact presses, each when the
    real input state holds, >= 8 advances apart), then at "Are these three OK?" presses DOWN and A on NO (via A) or B, then records what follows; `noop` rents `rents` mons, then presses each of KEYS
    once, on an advance that takes a cursor key, and records after each press the advances to the next advance that takes one. Every press is logged [advance since the start, key, first advance the input state
    held]; the engine replays the same schedule (draftActionFrames.ts). Records the LCG draws, the six balls' selected flags, the cursor and the rented balls' sprite state (tile, data[0], anim) after the last press."""
    exact = True
    _takes_right = DraftMenuScript._takes_right
    _selected = DraftMenuScript._selected

    def __init__(self, rom, round_number, variant, extra):
        self.rom, self.round, self.variant, self.extra = rom, round_number, variant, extra
        self.nrents = 3 if variant == "decline" else extra["rents"]
        self.phase, self.ev, self.presses, self.last_press, self.ready_idx = "pending", {}, [], None, None
        self.positions, self.todo_keys, self.pending, self.key_rows, self.trace, self.ball_trace = None, list(extra.get("keys", [])), None, [], [], []

    def pressed(self, what, frames):
        pass

    def _balls(self, ptr):
        rom, out = self.rom, []
        for i in range(6):
            base = ptr + SELECT_MONS + i * SELECT_MON_SIZE
            if rom.u8(base + SELECT_MON_SELECTED):
                sp = rom.sym["gSprites"] + 0x44 * rom.u16(base + 2)
                out.append([i, (rom.u16(sp + 4) & 0x3FF) - rom.u16(sp + 0x40), rom.u16(sp + 0x2E), rom.u8(sp + 0x2A), rom.u8(sp + 0x2B), rom.u8(sp + 0x2C) & 0x3F])
        return out

    def _send(self, button, frames, idx):
        self.presses.append([idx, button, self.ready_idx if self.ready_idx is not None else idx])
        self.ready_idx, self.last_press = None, frames
        return [button], f"dact-{button}"

    def step(self, live, frames, cb2):
        rom, st, ev = self.rom, self.rom.st, self.ev
        ptr = rom.u32(st["sFactorySelectScreen"])
        if self.phase == "done" or not ptr or cb2 != rom.sx["CB2_SelectScreen"]:
            return None if self.phase in ("done", "pending") else ([], "dact-away")
        choose_ready = live.get(st["Select_Task_HandleChooseMons"]) == STATE_CHOOSE_MONS_HANDLE_INPUT
        menu_ready = live.get(st["Select_Task_HandleMenu"]) == STATE_MENU_HANDLE_INPUT
        yn_ready = live.get(st["Select_Task_HandleYesNo"]) == STATE_YESNO_HANDLE_INPUT
        animating = rom.u8(ptr + SELECT_MON_PIC_ANIMATING)
        selected = self._selected(ptr)
        if self.phase == "pending":
            if not (choose_ready and not animating) or any(selected):
                return None
            if not self._takes_right(ptr):
                return [], "dact-wait"
            ev["startFrame"], ev["rngStart"], ev["cursorStart"], ev["rentalMons"] = frames, rom.u32(rom.sym["gRngValue"]), rom.u8(ptr + SELECT_CURSOR), rom.rental_mon_ids()
            ev["buttonMode"] = rom.u8(rom.save2() + 0x13)
            self.positions = rom.first_selectable_positions(ev["rentalMons"])[:self.nrents]
            ev["positions"], self.phase = list(self.positions), "run"
        idx = frames - ev["startFrame"]
        if idx > 3000:
            raise RoundError(f"the rental screen's {self.variant} view did not finish ({self.phase}, selected {selected}, choose {choose_ready}, menu {menu_ready}, yesno {yn_ready}, presses {self.presses[-4:]}, key in flight {self.pending})")
        cursor = rom.u8(ptr + SELECT_CURSOR)
        takes = None
        if self.phase == "run":
            self.ball_trace.append([idx, [[b[0], b[1]] for b in self._balls(ptr)]])
        if self.phase == "after":
            n = frames - ev["pressFrame"]
            self.trace.append([n, cursor, rom.u32(rom.sym["gRngValue"]), self._balls(ptr)])
            if n >= 1 and self._takes_right(ptr):
                ev["nextInput"], ev["rngAtInput"], ev["selected"], ev["cursor"], ev["balls"] = n, rom.u32(rom.sym["gRngValue"]), selected, cursor, self._balls(ptr)
                self.phase = "done"
                return None
            if n > 600:
                raise RoundError("the rental screen did not take input after the decline")
            del self.trace[:-80]
            return [], "dact-after"
        todo = [p for p in self.positions if not selected[p]]
        want = None
        if todo:
            if menu_ready:
                menu = rom.u8(ptr + SELECT_MENU_CURSOR)
                want = "DOWN" if menu < SELECT_MENU_RENT else "UP" if menu > SELECT_MENU_RENT else "A"
            elif choose_ready:
                takes = self._takes_right(ptr)
                want = (("RIGHT" if cursor < todo[0] else "LEFT") if cursor != todo[0] else "A") if takes else None
        elif self.variant == "decline":
            if yn_ready and not animating:
                want = "B" if self.extra["via"] == "B" else ("DOWN" if rom.u8(ptr + SELECT_YESNO_CURSOR) == 0 else "A")
        else:
            if self.pending is not None and not choose_ready and "seen" not in self.pending:
                self.pending["seen"] = {"menu": menu_ready, "yesno": yn_ready, "animating": animating, "menuCursor": rom.u8(ptr + SELECT_MENU_CURSOR), "frames": frames - self.pending["frame"], "buttonMode": rom.u8(rom.save2() + 0x13)}
            if self.pending is not None and choose_ready:
                takes = self._takes_right(ptr)
                if takes:
                    k = self.pending
                    self.key_rows.append({"key": k["key"], "idx": k["idx"], "nextInput": frames - k["frame"], "draws": lcg_distance(k["rng"], rom.u32(rom.sym["gRngValue"])), "cursor": cursor, "selected": selected})
                    self.pending = None
            if self.pending is None:
                # L is A under optionsButtonMode L_EQUALS_A (ReadKeys, main.c): not a no-op key there, so it is recorded and not sent
                while self.todo_keys and self.todo_keys[0] == "L" and ev["buttonMode"] == 2:
                    self.todo_keys.pop(0)
                    self.key_rows.append({"key": "L", "skipped": "L_EQUALS_A"})
                if not self.todo_keys:
                    ev["balls"], ev["cursor"], ev["selected"] = self._balls(ptr), cursor, selected
                    self.phase = "done"
                    return None
                if choose_ready:
                    takes = self._takes_right(ptr) if takes is None else takes
                    want = self.todo_keys[0] if takes else None
        if want is None:
            self.ready_idx = None
            return [], "dact-wait"
        if self.ready_idx is None:
            self.ready_idx = idx
        if self.last_press is not None and frames - self.last_press < 8 and not (self.variant == "noop" and not todo):
            return [], "dact-gap"
        if self.variant == "noop" and not todo:
            k = self.todo_keys.pop(0)
            self.pending = {"key": k, "idx": idx, "frame": frames, "rng": rom.u32(rom.sym["gRngValue"])}
        out = self._send(want, frames, idx)
        if self.variant == "decline" and not todo and want in ("A", "B"):
            ev["pressFrame"], ev["rngAtPress"], self.phase = frames, rom.u32(rom.sym["gRngValue"]), "after"
        return out

    def record(self):
        ev = self.ev
        out = {"round": self.round, "variant": self.variant, **self.extra, "done": self.phase == "done", "phase": self.phase, **ev, "presses": self.presses, "ballTrace": self.ball_trace}
        if self.variant == "decline":
            out["trace"] = self.trace
        else:
            out["keyRows"] = self.key_rows
        if "rngAtPress" in ev and "rngAtInput" in ev:
            out["draws"] = lcg_distance(ev["rngAtPress"], ev["rngAtInput"])
        if "pressFrame" in ev:
            out["pressIdx"] = ev["pressFrame"] - ev["startFrame"]
        return out


# sInitialRentalMonRanges, Level 50 rows (battle_factory.c:170-179): the set ids GenerateInitialRentalMons can draw per challenge number
RENTAL_RANGES_LV50 = [(110, 199), (162, 266), (267, 371), (372, 467), (468, 563), (564, 659), (660, 755), (372, 849)]


class DraftRefuseScript:
    """rpa10 (opt-in --draft-menu R:refuse[:slot][:stage], from REPLAY_DRAFT_REFUSE): on the rental screen of round R's draft (R >= 2) the same-species refusal (D11,
    Select_OptionRentDeselect -> Select_AreSpeciesValid, battle_factory_screen.c:1949-1970, :2255). The policy's rentals go first until the one that holds the refused slot's species
    (one or two), then the cursor goes to the refused slot, A, RENT: the screen prints the refusal and waits in STATE_CHOOSE_MONS_INVALID; A dismisses it. Every press is one exact advance
    when the real input state holds (>= 8 advances apart); logs [advance, key, first advance the input state held], then the advances to the next input, the LCG draws, the picks and the cursor.
    A real draft holds a pair only when the generator let one through (battle_factory.c:571-577: ~3 drafts in 100); `stage` writes a legal one into the six set ids before the screen builds its Pokemon
    (CB2_InitSelectScreen state 5), a set of the first pick's species and another item over a slot the policy does not pick and that follows the first pick."""
    exact = True
    _takes_right = DraftMenuScript._takes_right
    _selected = DraftMenuScript._selected
    _balls = DraftActionScript._balls
    _send = DraftActionScript._send
    MONS = None

    def __init__(self, rom, round_number, extra):
        self.rom, self.round, self.extra = rom, round_number, extra
        self.variant = "refuse"
        self.phase, self.ev, self.presses, self.last_press, self.ready_idx = "pending", {}, [], None, None
        self.plan, self.positions, self.refusal_sent, self.trace, self.ball_trace, self.rtrace = None, [], False, [], [], []
        if DraftRefuseScript.MONS is None:
            DraftRefuseScript.MONS = json.loads((Path(__file__).resolve().parents[2] / "src/data/gen/battle-frontier-mons.json").read_text())["entries"]

    def pressed(self, what, frames):
        pass

    def make_plan(self, ids):
        """(twin position, refused slot, rents before the refusal) or None: the refused slot is not a policy pick, follows its twin (so the draft rule still picks the twin) and holds the twin's species."""
        mons = DraftRefuseScript.MONS
        pos = self.rom.first_selectable_positions(ids)
        species = [mons[i]["species"] for i in ids]
        slot = self.extra["slot"]
        for twin_rank in (0, 1):
            twin = pos[twin_rank]
            for t in ([slot] if slot is not None else range(6)):
                if t not in pos and t > twin and species[t] == species[twin]:
                    return (twin, t, twin_rank + 1)
        return None

    def stage(self, cb2):
        """Called every frame before the step: before CreateFrontierFactorySelectableMons runs (state 5 of CB2_InitSelectScreen), make the draft hold a legal pair when the option says `stage` and the real draft has none."""
        rom = self.rom
        if self.phase != "pending" or cb2 != rom.sx["CB2_InitSelectScreen"] or "staged" in self.ev:
            return
        ids = rom.rental_mon_ids()
        self.ev["staged"] = None
        if rom.u8(rom.sym["gMain"] + 0x438) > 5:
            raise RoundError("the rental screen's Pokemon were built before the draft could be staged")
        if self.make_plan(ids) is not None or not self.extra["stage"]:
            return
        mons, pos = DraftRefuseScript.MONS, rom.first_selectable_positions(ids)
        slot = self.extra["slot"]
        if rom.u8(rom.save2() + SB2_LVL_MODE_BITS) & 3 != 0:
            raise RoundError("the refusal staging knows the Level 50 rental ranges only")
        challenge = min(rom.u16(rom.save2() + SB2_FACTORY_STREAK) // 7, 7)
        ranges = [RENTAL_RANGES_LV50[challenge]] + ([RENTAL_RANGES_LV50[challenge + 1]] if challenge < 7 else [])
        in_range = lambda i: any(lo <= i <= hi for lo, hi in ranges)
        for twin in pos[:2]:
            for t in ([slot] if slot is not None else range(6)):
                if t in pos or t < twin:
                    continue
                others = [mons[i]["itemName"] for k, i in enumerate(ids) if k != t]
                cands = [c for c in mons if c["species"] == mons[ids[twin]]["species"] and c["index"] not in ids]
                # a pair the generator could draw (in range, its own item) first; else the nearest the screen can still be shown (the screen reads species only)
                for tier, ok in (("generator", lambda c: in_range(c["index"]) and c["itemName"] not in others), ("range", lambda c: in_range(c["index"])), ("any", lambda c: True)):
                    cand = next((c for c in cands if ok(c)), None)
                    if cand is not None:
                        dst = rom.save2() + SB2_RENTAL_MONS + t * RENTAL_MON_SIZE
                        rom.o.write_u8(dst, cand["index"] & 0xFF)
                        rom.o.write_u8(dst + 1, cand["index"] >> 8)
                        self.ev["staged"] = {"slot": t, "from": ids[t], "to": cand["index"], "species": cand["species"], "twinSlot": twin, "tier": tier}
                        return
        self.ev["notApplied"] = f"no slot to stage a same-species pair in {ids} (slot {slot}: not a policy pick, after the twin, a set of the twin's species to put there)"
        self.phase = "done"

    def _probe(self, ptr):
        """Diagnostic (RPA10_PROBE=1): from the saved state at the RENT press, k idle advances then A: the advances until the choose task reads STATE_CHOOSE_MONS_INVALID (put back after)."""
        from mgba._pylib import ffi
        rom, o = self.rom, self.rom.o
        frame, snap, out = o.frame, bytes(ffi.buffer(o.core.save_raw_state())), []
        for k in range(6):
            o.core.load_raw_state(snap)
            for _ in range(k):
                o.advance([])
            o.advance(["A"])
            n = 1
            while dict(rom.tasks()).get(rom.st["Select_Task_HandleChooseMons"]) != STATE_CHOOSE_MONS_INVALID and n < 12:
                o.advance([])
                n += 1
            out.append([k, n])
        o.core.load_raw_state(snap)
        o.frame = frame
        return out

    def step(self, live, frames, cb2):
        rom, st, ev = self.rom, self.rom.st, self.ev
        ptr = rom.u32(st["sFactorySelectScreen"])
        if self.phase == "done" or not ptr or cb2 != rom.sx["CB2_SelectScreen"]:
            return None if self.phase in ("done", "pending") else ([], "dref-away")
        choose_state = live.get(st["Select_Task_HandleChooseMons"])
        choose_ready, invalid = choose_state == STATE_CHOOSE_MONS_HANDLE_INPUT, choose_state == STATE_CHOOSE_MONS_INVALID
        menu_ready = live.get(st["Select_Task_HandleMenu"]) == STATE_MENU_HANDLE_INPUT
        animating = rom.u8(ptr + SELECT_MON_PIC_ANIMATING)
        selected = self._selected(ptr)
        if self.phase == "pending":
            if not (choose_ready and not animating) or any(selected):
                return None
            if not self._takes_right(ptr):
                return [], "dref-wait"
            ids = rom.rental_mon_ids()
            ev["startFrame"], ev["rngStart"], ev["cursorStart"], ev["rentalMons"] = frames, rom.u32(rom.sym["gRngValue"]), rom.u8(ptr + SELECT_CURSOR), ids
            ev["buttonMode"] = rom.u8(rom.save2() + 0x13)
            self.plan = self.make_plan(ids)
            if self.plan is None:
                ev["notApplied"] = "no same-species pair the policy's first two picks can meet (the real draft has none; `stage` writes one)"
                self.phase = "done"
                return None
            twin, ev["refusedSlot"], rents = self.plan
            self.positions = rom.first_selectable_positions(ids)[:rents]
            ev["positions"], ev["twin"], self.phase = list(self.positions), twin, "run"
        idx = frames - ev["startFrame"]
        if idx > 3000:
            raise RoundError(f"the rental screen's refusal view did not finish ({self.phase}, selected {selected}, choose {choose_state}, menu {menu_ready}, presses {self.presses[-4:]})")
        cursor = rom.u8(ptr + SELECT_CURSOR)
        if self.phase == "run":
            self.ball_trace.append([idx, [[b[0], b[1]] for b in self._balls(ptr)]])
            g = rom.sym["gMain"]
            if self.refusal_sent:
                self.rtrace.append([idx, menu_ready, choose_state, rom.u32(g + 0x20), rom.u16(g + 0x2E), rom.u16(g + 0x28), rom.u32(rom.sym["gRngValue"])])
        if self.phase == "after":
            n = frames - ev["pressFrame"]
            self.trace.append([n, cursor, rom.u32(rom.sym["gRngValue"]), self._balls(ptr)])
            if n >= 1 and self._takes_right(ptr):
                ev["nextInput"], ev["rngAtInput"], ev["selected"], ev["cursor"], ev["balls"] = n, rom.u32(rom.sym["gRngValue"]), selected, cursor, self._balls(ptr)
                self.phase = "done"
                return None
            if n > 600:
                raise RoundError("the rental screen did not take input after the refusal was dismissed")
            del self.trace[:-80]
            return [], "dref-after"
        todo = [p for p in self.positions if not selected[p]]
        target = todo[0] if todo else ev["refusedSlot"]
        want = None
        if invalid:
            if "refusedIdx" not in ev:
                ev["refusedIdx"], ev["refusedState"], ev["selectedAtRefusal"] = idx, choose_state, selected
            want = "A"
        elif menu_ready and (todo or not self.refusal_sent):
            menu = rom.u8(ptr + SELECT_MENU_CURSOR)
            want = "DOWN" if menu < SELECT_MENU_RENT else "UP" if menu > SELECT_MENU_RENT else "A"
        elif choose_ready and (todo or not self.refusal_sent):
            want = ((("RIGHT" if cursor < target else "LEFT") if cursor != target else "A") if self._takes_right(ptr) else None)
        if want is None:
            self.ready_idx = None
            return [], "dref-wait"
        if self.ready_idx is None:
            self.ready_idx = idx
        if self.last_press is not None and frames - self.last_press < 8:
            return [], "dref-gap"
        if not todo and menu_ready and want == "A" and os.environ.get("RPA10_PROBE") and "probe" not in ev:
            ev["probe"] = self._probe(ptr)
        if os.environ.get("RPA10_STATE_DIR") and "staged" in ev:
            from mgba._pylib import ffi
            d = Path(os.environ["RPA10_STATE_DIR"])
            d.mkdir(parents=True, exist_ok=True)
            (d / f"{len(self.presses):02d}-{want}-{idx}.state").write_bytes(bytes(ffi.buffer(rom.o.core.save_raw_state())))
        out = self._send(want, frames, idx)
        if not todo and menu_ready and want == "A":
            self.refusal_sent, ev["refusePressIdx"] = True, idx
        if invalid:
            ev["pressFrame"], ev["rngAtPress"], self.phase = frames, rom.u32(rom.sym["gRngValue"]), "after"
        return out

    def record(self):
        ev = self.ev
        out = {"round": self.round, "variant": "refuse", **self.extra, "done": self.phase == "done" and "notApplied" not in ev, "phase": self.phase, **ev, "presses": self.presses, "ballTrace": self.ball_trace, "trace": self.trace, "refTrace": self.rtrace}
        if "rngAtPress" in ev and "rngAtInput" in ev:
            out["draws"] = lcg_distance(ev["rngAtPress"], ev["rngAtInput"])
        if "pressFrame" in ev:
            out["pressIdx"] = ev["pressFrame"] - ev["startFrame"]
        return out


class Rom:
    def __init__(self, oracle, lab):
        self.o, self.lab, self.sym, self.st = oracle, lab, oracle.symbols, statics()
        self.text_sites = self.brain_text_sites()

    def brain_text_sites(self):
        """{text: [end of each script command that names it]}: the msgbox's loadword / the message command hold the text pointer; while the line
        shows, the script pointer (message, then waitmessage / waitfanfare: +1, +2) or the callstd's return address (msgbox: +2) sits just past it.
        A `call` right after a msgbox leaves its return address at +7 on the stack for the whole battle, so a line counts only up to +3."""
        nm = romDecisionDriver.parse_nm(subprocess.run(["nm", str(sep.REF / "pokeemerald.elf")], check=True, capture_output=True, text=True).stdout)
        lo, hi = (nm[n][0] for n in BRAIN_SCRIPT_RANGE)
        code = bytes(self.u8(a) for a in range(lo, hi))
        sites = {}
        for text in BRAIN_TEXTS:
            ptr = nm["BattleFrontier_BattleFactoryBattleRoom_Text_" + text][0].to_bytes(4, "little")
            at = [lo + i + 4 for i in range(len(code) - 3) if code[i:i + 4] == ptr]
            if not at:
                raise SystemExit(f"romRoundDriver: no script command names the text {text}")
            sites[text] = at
        return sites

    def script_positions(self):
        ctx = self.st["sGlobalScriptContext"]
        depth = min(self.u8(ctx), 20)
        return [self.u32(ctx + 8)] + [self.u32(ctx + 0x0C + 4 * i) for i in range(depth)]

    def script_text_sites(self, script_range, texts):
        """brain_text_sites for any script range: {text: [end of each command that names it]}, texts by full symbol name."""
        nm = romDecisionDriver.parse_nm(subprocess.run(["nm", str(sep.REF / "pokeemerald.elf")], check=True, capture_output=True, text=True).stdout)
        lo, hi = (nm[n][0] for n in script_range)
        code = bytes(self.u8(a) for a in range(lo, hi))
        sites = {}
        for text in texts:
            ptr = nm[text][0].to_bytes(4, "little")
            sites[text.split("_Text_")[-1]] = [lo + i + 4 for i in range(len(code) - 3) if code[i:i + 4] == ptr]
        return sites

    def frontier_facts(self):
        """The save's Frontier record the Lobby's result script writes (opt-in --lobby): Battle Points, symbols, the Factory streak slots (singles, Level 50)."""
        s2 = self.save2()
        bits = self.u8(s2 + SB2_LVL_MODE_BITS)
        return {"battlePoints": self.u16(s2 + SB2_BATTLE_POINTS), "cardBattlePoints": self.u16(s2 + SB2_CARD_BATTLE_POINTS),
                "challengeStatus": self.u8(s2 + SB2_CHALLENGE_STATUS), "lvlMode": bits & 3, "recordDisabled": (bits >> 3) & 1,
                "curChallengeBattleNum": self.u16(s2 + SB2_BATTLE_NUM), "factoryWinStreak": self.u16(s2 + SB2_FACTORY_STREAK),
                "factoryRecordWinStreak": self.u16(s2 + SB2_FACTORY_RECORD_STREAK), "factoryRentsCount": self.u16(s2 + SB2_FACTORY_RENTS),
                "factoryRecordRentsCount": self.u16(s2 + SB2_FACTORY_RECORD_RENTS),
                "winStreakActive": int(bool(self.u32(s2 + SB2_WIN_STREAK_FLAGS) & STREAK_FACTORY_SINGLES_50)),
                "symbols": self.lab._factory_symbol_count(), "heardBrainSpeech": self.heard_bits()}

    def script_idle(self):
        """No script runs (ScriptContext stackDepth 0, mode SCRIPT_MODE_STOPPED): the player has control."""
        ctx = self.st["sGlobalScriptContext"]
        return self.u8(ctx) == 0 and self.u8(ctx + 1) == 0

    def heard_bits(self):
        flags = self.u16(self.save2() + SB2_BATTLED_BRAIN_FLAGS)
        return {"silver": int(bool(flags & HEARD_SILVER_BIT)), "gold": int(bool(flags & HEARD_GOLD_BIT))}

    def u8(self, a): return self.o.read_u8(a)
    def u16(self, a): return self.o.read_u16(a)
    def u32(self, a): return self.o.read_u32(a)

    def save2(self):
        return self.u32(self.sym["gSaveBlock2Ptr"])

    def cb2(self):
        return self.u32(self.sym["gMain"] + 4) & ~1

    def tasks(self):
        base = self.sym["gTasks"]
        return [(self.u32(base + i * TASK_SIZE) & ~1, self.o.read_u16(base + i * TASK_SIZE + 8)) for i in range(TASK_COUNT) if self.u8(base + i * TASK_SIZE + 4)]

    def task_follow_up(self, func):
        """tFollowUpTaskPtrHi/Lo (data[6], data[7]) of the live task running `func`: which prompt a swap-screen YES/NO answers."""
        base = self.sym["gTasks"]
        for i in range(TASK_COUNT):
            t = base + i * TASK_SIZE
            if self.u8(t + 4) and self.u32(t) & ~1 == func:
                return ((self.o.read_u16(t + 8 + 12) << 16) | self.o.read_u16(t + 8 + 14)) & ~1
        return None

    def task_data(self, func, index):
        """data[index] of the live task running `func` (None when none is live)."""
        base = self.sym["gTasks"]
        for i in range(TASK_COUNT):
            t = base + i * TASK_SIZE
            if self.u8(t + 4) and self.u32(t) & ~1 == func:
                return self.o.read_u16(t + 8 + 2 * index)
        return None

    def watch(self):
        return (self.u16(self.sym["gTrainerBattleOpponent_A"]), *(self.u16(self.sym["gFrontierTempParty"] + 2 * i) for i in range(3)))

    def menu_issued(self):
        return self.u8(self.sym["gBattleBufferA"]) == CONTROLLER_CHOOSE_ACTION and self.u32(self.sym["gBattleControllerExecFlags"]) & PLAYER_CONTROLLER_FLAG != 0

    def action_menu_ready(self):
        return (self.cb2() == self.st["BattleMainCB2"] and self.u8(self.sym["gBattlersCount"]) == 2
                and self.u8(self.sym["gBattleBufferA"]) == CONTROLLER_CHOOSE_ACTION and self.u32(self.sym["gBattleControllerExecFlags"]) == PLAYER_CONTROLLER_FLAG)

    def script_return_address(self):
        ctx = self.st["sGlobalScriptContext"]
        depth = self.u8(ctx)
        return self.u32(ctx + 0x0C + 4 * (depth - 1)) if depth else None

    def round_facts(self, generation):
        s2 = self.save2()
        return {
            "battleNum": self.u16(s2 + SB2_BATTLE_NUM), "factoryWinStreak": self.u16(s2 + SB2_FACTORY_STREAK), "rentsCount": self.u16(s2 + SB2_FACTORY_RENTS),
            "performedRentalSwap": self.u8(self.st["sPerformedRentalSwap"]), "factorySymbols": self.lab._factory_symbol_count(),
            "heardBrainSpeech": self.heard_bits(),
            "trainerId": self.u16(self.sym["gTrainerBattleOpponent_A"]),
            "frontierTempParty": [self.u16(self.sym["gFrontierTempParty"] + 2 * i) for i in range(3)],
            "trainerIds": [self.u16(s2 + SB2_TRAINER_IDS + 2 * i) for i in range(7)],
            "rentalMons": [{"monId": self.u16(b), "personality": self.u32(b + 4), "ivs": self.u8(b + 8), "abilityNum": self.u8(b + 9)}
                           for b in (s2 + SB2_RENTAL_MONS + i * RENTAL_MON_SIZE for i in range(6))],
            "generation": generation,
        }

    def setup(self, descriptor, generation):
        """The action-menu read-back of `soundEventProbe.py lab --setup-out`, plus the round facts. A party box caught half encrypted (an AI frame can end
        inside GetMonData) is read again after an idle frame; idle frames at the action menu change nothing (no Random() in a Frontier battle's VBlank)."""
        o, sym = self.o, self.sym
        for _ in range(12):
            snap = self.lab.snapshot()
            if all(m["checksumValid"] for side in snap["parties"].values() for m in side):
                break
            o.advance([])
        else:
            raise RoundError("a party record stayed unreadable at the action menu")
        return {"descriptor": descriptor, "snapshot": snap,
                "randomTurnNumber": o.read_u16(sym["gRandomTurnNumber"]),
                "opponentReply": [o.read_u8(sym["gBattleBufferB"] + 0x200 + i) for i in range(4)],
                "opponentAiSimulatedRng": [o.read_u8(o.read_u32(o.read_u32(sym["gBattleResources"]) + 0x14) + 0x18 + i) for i in range(4)],
                "lastMoves": [o.read_u16(sym["gLastMoves"] + 2 * i) for i in range(2)],
                "round": self.round_facts(generation)}

    def rental_mon_ids(self):
        s2 = self.save2()
        return [self.u16(s2 + SB2_RENTAL_MONS + i * RENTAL_MON_SIZE) for i in range(6)]

    def first_selectable_positions(self, set_ids):
        """The round replay's draft rule (soundCensusRomReplay.ts firstSelectablePositions): the first three rentals with no species twice."""
        picked = []
        for i, set_id in enumerate(set_ids):
            species = self.lab.catalog.mon(set_id).species
            if len(picked) < 3 and all(self.lab.catalog.mon(set_ids[j]).species != species for j in picked):
                picked.append(i)
        if len(picked) != 3:
            raise RoundError(f"no three selectable rentals in {set_ids}")
        return picked

    def strongest_positions(self):
        """The unbroken run's draft rule (soundCensusRomReplay.ts strongestPositions): the three rentals with the highest stat totals (max HP + the five
        stats, read from the select screen's own Pokemon), no species twice, ties to the lower position, in that order."""
        ptr = self.u32(self.st["sFactorySelectScreen"])
        mons = []
        for i in range(6):
            base = ptr + SELECT_MONS + i * SELECT_MON_SIZE
            data = base + 8
            mons.append((self.u16(base), sum(self.u16(data + off) for off in (88, 90, 92, 94, 96, 98))))
        order = sorted(range(6), key=lambda i: (-mons[i][1], i))
        picked = []
        for i in order:
            species = self.lab.catalog.mon(mons[i][0]).species
            if len(picked) < 3 and all(self.lab.catalog.mon(mons[j][0]).species != species for j in picked):
                picked.append(i)
        return picked, [m[1] for m in mons]

    def select_buttons(self, positions):
        """One frame of the rental select screen: rent `positions` in order (cursor, A, RENT, A), then YES to "Are these three OK?"."""
        ptr = self.u32(self.st["sFactorySelectScreen"])
        if ptr == 0:
            return [], None
        live = dict(self.tasks())
        st = self.st
        if st["Select_Task_OpenSummaryScreen"] in live:
            raise RoundError("the rental screen opened a summary")
        selected = [self.u8(ptr + SELECT_MONS + i * SELECT_MON_SIZE + SELECT_MON_SELECTED) for i in range(6)]
        todo = [p for p in positions if not selected[p]]
        if st["Select_Task_HandleChooseMons"] in live:
            state = live[st["Select_Task_HandleChooseMons"]]
            if state == STATE_CHOOSE_MONS_INVALID:
                raise RoundError("the rental screen refused a rental (same species): the draft rule picked an illegal team")
            if state != STATE_CHOOSE_MONS_HANDLE_INPUT or not todo:
                return [], None
            cursor = self.u8(ptr + SELECT_CURSOR)
            if cursor != todo[0]:
                return (["RIGHT"] if cursor < todo[0] else ["LEFT"]), "choose"
            return ["A"], "choose"
        if st["Select_Task_HandleMenu"] in live and live[st["Select_Task_HandleMenu"]] == STATE_MENU_HANDLE_INPUT:
            menu = self.u8(ptr + SELECT_MENU_CURSOR)
            return (["DOWN"] if menu < SELECT_MENU_RENT else ["UP"] if menu > SELECT_MENU_RENT else ["A"]), "menu"
        if st["Select_Task_HandleYesNo"] in live and live[st["Select_Task_HandleYesNo"]] == STATE_YESNO_HANDLE_INPUT:
            if todo:
                raise RoundError(f"the rental screen asks to confirm before rentals {todo} are taken")
            return (["A"] if self.u8(ptr + SELECT_YESNO_CURSOR) == 0 else ["UP"]), "confirm"
        return [], None

    def swap_buttons(self, want):
        """One frame of the swap screen for decision `want` (accept: playerPartyIndex p, opponentPartyIndex q; cancel: at "player" (B on the own
        list) or "enemy" (own Pokemon p, SWAP, then B on the beaten trainer's list), then YES to "Quit swapping?"). Presses only at an input state."""
        ptr = self.u32(self.st["sFactorySwapScreen"])
        if ptr == 0:
            return [], None
        live = dict(self.tasks())
        enemy, cursor = self.u8(ptr + SWAP_IN_ENEMY), self.u8(ptr + SWAP_CURSOR)
        st = self.st
        cancel = want.get("type") == "cancel"
        if st["Swap_TaskCantHaveSameMons"] in live:
            raise RoundError("the swap screen refused the chosen Pokemon (same species as a kept one): the swap policy picked an illegal swap")
        if st["Swap_Task_HandleChooseMons"] in live and live[st["Swap_Task_HandleChooseMons"]] == STATE_CHOOSE_MONS_HANDLE_INPUT:
            if cancel and (want["at"] == "player" or enemy):
                return ["B"], "cancel"
            target = want["opponentPartyIndex"] if enemy else want["playerPartyIndex"]
            if cursor != target:
                return (["RIGHT"] if cursor < target else ["LEFT"]), "choose"
            return ["A"], "choose"
        if st["Swap_Task_HandleMenu"] in live and live[st["Swap_Task_HandleMenu"]] == STATE_MENU_HANDLE_INPUT:
            if enemy:
                raise RoundError("the swap screen opened its menu on the beaten trainer's list")
            menu = self.u8(ptr + SWAP_MENU_CURSOR)
            return (["DOWN"] if menu < SWAP_MENU_SWAP else ["UP"] if menu > SWAP_MENU_SWAP else ["A"]), "menu"
        if st["Swap_Task_HandleYesNo"] in live and live[st["Swap_Task_HandleYesNo"]] == STATE_YESNO_HANDLE_INPUT:
            follow = self.task_follow_up(st["Swap_Task_HandleYesNo"])
            quit_prompt = follow == st["Swap_HandleQuitSwappingResponse"]
            if follow not in (st["Swap_HandleQuitSwappingResponse"], st["Swap_HandleAcceptMonResponse"]):
                raise RoundError(f"the swap screen's YES/NO answers an unknown prompt ({follow})")
            if quit_prompt != cancel:
                raise RoundError("the swap screen asks to quit swapping, but the decision is a swap" if quit_prompt
                                 else "the swap screen asks to accept a Pokemon, but the decision is to cancel")
            yes = self.u8(ptr + SWAP_YESNO_CURSOR) == 0
            return (["A"] if yes else ["UP"]), "quit" if quit_prompt else "accept"
        if st["Swap_Task_Exit"] in live:
            return [], "exit"
        return [], None


def goon_buttons(rom, goon, frames):
    """rwr1 (opt-in --goon): one frame at the GO ON menu and its prompts for goon["item"] (record | rest | retire). Returns (buttons, handled).
    The menu (a multichoice task, the script inside AskReadyFor...Opponent) moves its cursor to the item and presses A; RECORD's and RETIRE's YES/NO
    (multichoicedefault, cursor 1 = NO) is answered NO for RECORD, YES for RETIRE; REST's YES/NO (msgbox) is answered YES."""
    st, o = rom.st, rom.o
    live = dict(rom.tasks())
    ip = rom.u32(st["sGlobalScriptContext"] + 8)
    ret = rom.script_return_address()  # a msgbox YES/NO runs the std script: the item's own script is the return address
    where = next((k for k, (a, b) in goon["ranges"].items() if a <= ip < b or (ret is not None and a <= ret < b)), None)
    goon["frames"] = frames
    if where is None:
        return [], False
    multichoice = st["Task_HandleMultichoiceInput"] in live
    cursor = o.read_u8(st["sMenu"] + 2)
    cursor = cursor - 256 if cursor > 127 else cursor
    pulse = frames % 8 == 0
    if where in ("menu", "headmenu") and multichoice:
        target = GOON_ITEMS[goon["item"]] - (1 if rom.frontier_facts()["recordDisabled"] else 0)
        goon["menuCursor"], goon["menuTarget"] = cursor, target
        if cursor != target:
            return (["DOWN"] if cursor < target else ["UP"]) if pulse else [], True
        if pulse:
            goon["selected"] = goon["item"]
            return ["A"], True
        return [], True
    if where == "record" and multichoice and goon["item"] == "record":
        goon["recordPromptCursor"] = cursor
        goon_state_path = os.environ.get("ROM_REPLAY_SAVE_GOON_STATE")
        if goon_state_path and not goon.get("stateSaved"):
            # fla3 (opt-in): the raw ROM state with the RECORD question's YES/NO box open (before the answer), a prefix for tools/probe/romKeyPoll.py --state
            from mgba._pylib import ffi
            Path(goon_state_path).write_bytes(bytes(ffi.buffer(o.core.save_raw_state())))
            goon["stateSaved"] = frames
            if os.environ.get("ROM_REPLAY_SAVE_GOON_STATE_STOP") == "1":
                raise RoundError(f"fla3: GO ON record-question state saved to {goon_state_path} (stop requested)")
        if pulse:
            goon["answered"] = "no" if cursor == 1 else f"cursor {cursor}"
            goon["done"] = True
            return ["A"], True
        return [], True
    if where == "retire" and multichoice and goon["item"] == "retire":
        if cursor != 0:
            return ["UP"] if pulse else [], True
        if pulse:
            goon["answered"] = "yes"
            goon["done"] = True
            return ["A"], True
        return [], True
    if where == "rest" and st["Task_HandleYesNoInput"] in live and goon["item"] == "rest":
        if pulse:
            goon["answered"] = "yes"
            goon["done"] = True
            return ["A"], True
        return [], True
    return [], False


def drive_between(rom, swap, cap, progress, prompt_delay=0, new_round=False, draft_rule="first", stop_at_draft=False, lobby=False, goon=None, screens=None, draft_summary=None, draft_summary2=None, draft_hold=None, draft_menu=None, gap=None, dwell=None, swap_variant=None, goon_variant=None):
    """new_round: from the end of a round (a loss, or the seventh win) through the Lobby (the result text, the save, the record prompt), the
    attendant (the player stands facing him: A talks; take the challenge, Level 50, save YES), the walk, the new draft (the rental screen,
    driven by select_buttons with the draft rule) to the next round's first action menu. Every YES/NO there is answered A."""
    """From the end of a won battle to the next battle's first action menu (see the module docstring)."""
    o, st = rom.o, rom.st
    # NO at the prompt for a kept team; YES for a swap and for a cancel (which then backs out of the swap screen).
    decline = swap is None or swap.get("type") not in ("accept", "cancel")
    frames, phase_pulse = 0, 0
    rng_prev, watch_prev = rom.u32(rom.sym["gRngValue"]), rom.watch()
    changes, seen_field, swap_screen, answered, exit_seen, last, prompt_open = [], False, False, None, None, None, 0
    draft_positions = None
    brain_texts = progress.setdefault("brainTexts", [])
    labels = [(rom.sym[a], rom.sym[b]) for a, b in SWAP_PROMPT_LABELS]
    transitions = []
    swap_trace = progress.setdefault("swapTrace", [])
    progress["transitions"] = transitions
    # rpa3, opt-in (gap: record the gap's events and presses; dwell: (screen, K) hold the presses K frames on that screen): all passive reads when unset.
    gap_rec = dwell_rec = None
    swap_log = romSwapVariant.SwapLog(rom, lcg_distance) if swap_variant is not None else None
    if gap:
        gap_rec = progress["gap"] = {"startFrame": rom.o.frame, "inBattleAtStart": (rom.u8(rom.sym["gMain"] + 0x439) >> 1) & 1, "anchor": None, "anchorRng": None,
                                     "goonMenu": None, "roll": None, "prompt": None, "swapScreen": None, "nextBattle": None, "end": None, "presses": [],
                                     # rpa3d: from the roll (or, before the Head, the prompt's answer) to the battle start: the frames whose LCG did not step once
                                     # (a script / loop draw), each change of the enemy party's three personalities, the transition task's id, gRngValue at inBattle
                                     "extraDraws": [], "enemyParty": [], "transition": None, "battleStartRng": None}
        transition_fn = statics(("Task_BattleTransition",))["Task_BattleTransition"]
        enemy_prev = [rom.u32(rom.sym["gEnemyParty"] + i * PARTY_MON_SIZE) for i in range(3)]
    if dwell:
        dwell_rec = progress["dwell"] = {"screen": dwell[0], "k": dwell[1], "start": None, "end": None}
    # rwr1, opt-in (--lobby: the Lobby's result script of a round's end; --goon: an item of the GO ON menu): passive reads, plus the menu's own buttons.
    extra_sites, lobby_rec, goon_rec = None, None, None
    if lobby or goon is not None:
        extra_sites = {"lobby": rom.script_text_sites(LOBBY_SCRIPT_RANGE, LOBBY_TEXTS), "goon": rom.script_text_sites(GOON_SCRIPT_RANGE, GOON_TEXTS)}
        progress["texts"] = []
    if lobby:
        lobby_rec = progress["lobby"] = {"before": rom.frontier_facts(), "freeControl": None}
    if goon is not None:
        goon_rec = progress["goon"] = {"item": goon, "ranges": {k: (rom.sym[a], rom.sym[b]) for k, (a, b) in GOON_RANGES.items()}, "selected": None, "answered": None, "done": False}
    gv_ranges = None
    if goon_variant is not None:
        gv_ranges = {k: (rom.sym[a], rom.sym[b]) for k, (a, b) in GOON_RANGES.items()}
        gv_ranges["recorded"] = tuple(rom.sym[n] for n in GOON_RECORDED_RANGE)
        if extra_sites is None:
            extra_sites = {}
            progress["texts"] = []
    while True:
        cb2 = rom.cb2()
        if swap_log is not None and cb2 != st["Swap_CB2"]:
            swap_log.close(frames)
        if cb2 == st["CB2_Overworld"]:
            seen_field = True
        if seen_field and rom.action_menu_ready():
            break
        lobby_state_path = os.environ.get("ROM_REPLAY_SAVE_LOBBY_STATE") if new_round and frames == 0 else None
        if lobby_state_path:
            # fla3 (opt-in): the raw ROM state at the end of a round (before the Lobby's result script), a prefix for tools/probe/romKeyPoll.py --state
            from mgba._pylib import ffi
            Path(lobby_state_path).write_bytes(bytes(ffi.buffer(o.core.save_raw_state())))
            if os.environ.get("ROM_REPLAY_SAVE_LOBBY_STATE_STOP") == "1":
                raise RoundError(f"fla3: round-end state saved to {lobby_state_path} (stop requested)")
        if extra_sites is not None:
            for v in rom.script_positions():
                for group in extra_sites.values():
                    for text, ends in group.items():
                        if any(e <= v <= e + 3 for e in ends) and (not progress["texts"] or progress["texts"][-1] != text):
                            progress["texts"].append(text)
            if lobby_rec is not None and lobby_rec["freeControl"] is None and "LookForwardToNextVisit" in progress["texts"] and seen_field and cb2 == st["CB2_Overworld"] and rom.script_idle():
                lobby_rec["freeControl"] = {"frame": frames, "facts": rom.frontier_facts()}
        for v in rom.script_positions():
            for text, ends in rom.text_sites.items():
                if any(e <= v <= e + 3 for e in ends) and (not brain_texts or brain_texts[-1] != text):
                    brain_texts.append(text)
        if frames >= cap:
            raise RoundError(f"the screens between battles did not reach the next action menu in {cap} frames (last state {last})")
        live = dict(rom.tasks())
        buttons, state = [], "other"
        goon_handled = False
        screen_step = screens.step(live, frames, cb2) if screens is not None else None
        # rsd2: the optional second view (--draft-summary2) starts once the first is done, further into the same draft
        ds_now = draft_summary2 if draft_summary is not None and draft_summary.phase == "done" else draft_summary
        if draft_hold is not None:
            ds_now = draft_hold  # rpa1 (--draft-hold, exclusive with the summary views)
        if draft_menu is not None:
            ds_now = draft_menu  # rpa1 (--draft-menu, exclusive with the others)
        if ds_now is not None and new_round and not stop_at_draft and hasattr(ds_now, "stage"):
            ds_now.stage(cb2)
        draft_step = ds_now.step(live, frames, cb2) if ds_now is not None and new_round and not stop_at_draft else None
        if os.environ.get("RPA8B_FRAME_DIR") and ds_now is not None and new_round and "startFrame" in getattr(ds_now, "ev", {}) and frames - ds_now.ev["startFrame"] < 1500:
            # rpa8b (opt-in): the raw RGB888 framebuffer the draft view shows at each advance since its start (idx 0 = the first advance that takes RIGHT), until 8 advances after the view is done
            ds_now.dump_tail = getattr(ds_now, "dump_tail", 0) + (1 if ds_now.phase == "done" else 0)
            if ds_now.dump_tail <= 8:
                d = Path(os.environ["RPA8B_FRAME_DIR"]); d.mkdir(parents=True, exist_ok=True)
                (d / f"{frames - ds_now.ev['startFrame']:04d}.rgb").write_bytes(rom.o.screen_rgb())
        if goon_rec is not None and not goon_rec["done"]:
            goon_buttons_now, goon_handled = goon_buttons(rom, goon_rec, frames)
        if goon_variant is not None and not goon_variant.done and new_round is False:
            goon_buttons_now, goon_handled = goon_variant.step(rom, live, frames, gv_ranges)
        select_live = rom.u32(st["sFactorySelectScreen"]) != 0 and any(f in live for f in (st["Select_Task_HandleChooseMons"], st["Select_Task_HandleMenu"],
                                                                                         st["Select_Task_HandleYesNo"], st["Select_Task_OpenSummaryScreen"]))
        if goon_handled and goon_variant is not None and goon_rec is None:
            state = "goon-variant"
            buttons = goon_buttons_now
        elif goon_handled:
            state = f"goon-{goon_rec['item']}"
            buttons = goon_buttons_now
        elif draft_step is not None:
            # rwr3 (opt-in): the summary view of one rental candidate, ahead of the draft policy
            phase_pulse = (phase_pulse + 1) % 4
            pressed, what = draft_step
            state = f"select-{what}"
            buttons = pressed if phase_pulse == 0 or getattr(ds_now, "exact", False) else []
            if buttons:
                ds_now.pressed(what, frames)
        elif select_live:
            if not new_round:
                raise RoundError("the rental screen opened between two battles of a round")
            if stop_at_draft:
                # the run's end (stop_at_draft): the next challenge's rental screen is open, everything of the last round's end has played
                progress["reachedDraft"] = True
                break
            choose_ready = live.get(st["Select_Task_HandleChooseMons"]) == STATE_CHOOSE_MONS_HANDLE_INPUT
            if draft_positions is None and choose_ready:
                draft = rom.rental_mon_ids()
                if draft_rule == "strongest":
                    draft_positions, totals = rom.strongest_positions()
                else:
                    draft_positions, totals = rom.first_selectable_positions(draft), None
                progress["draft"] = {"rentalMons": draft, "positions": draft_positions, "rule": draft_rule, "statTotals": totals}
            phase_pulse = (phase_pulse + 1) % 4
            pressed, what = rom.select_buttons(draft_positions) if draft_positions is not None else ([], None)
            state = f"select-{what}"
            buttons = pressed if phase_pulse == 0 else []
        elif screen_step is not None:
            # rwr2 (opt-in): the summary view / the refused pick, ahead of the policy's own choice
            swap_screen = True
            phase_pulse = (phase_pulse + 1) % 4
            pressed, what = screen_step
            state = f"swap-{what}"
            buttons = pressed if phase_pulse == 0 or screens.exact else []
            if buttons:
                screens.pressed(what, frames)
        elif cb2 == st["Swap_CB2"]:
            swap_screen, state = True, "swap"
            if decline:
                raise RoundError("the swap screen opened although the decision is to keep the team")
            phase_pulse = (phase_pulse + 1) % 4
            vstep = swap_variant.step(swap_log.fields(live), frames, phase_pulse == 0) if swap_variant is not None else None
            pressed, what = vstep if vstep is not None else rom.swap_buttons(swap)
            state = f"swap-{what}"
            ptr = rom.u32(st["sFactorySwapScreen"])
            names = {v: k for k, v in st.items()}
            swap_trace.append((frames, what, [names.get(f, hex(f)) for f in live], [live[f] for f in live],
                               *((rom.u8(ptr + SWAP_IN_ENEMY), rom.u8(ptr + SWAP_CURSOR), rom.u8(ptr + SWAP_MENU_CURSOR)) if ptr else ()), pressed if phase_pulse == 0 else []))
            del swap_trace[:-80]
            if what == "exit" and exit_seen is None:
                ptr = rom.u32(st["sFactorySwapScreen"])
                exit_seen = {"playerMonId": rom.u8(ptr + SWAP_PLAYER_MON), "cursorPos": rom.u8(ptr + SWAP_CURSOR), "monSwapped": rom.u8(ptr + SWAP_MON_SWAPPED)}
                if swap_log is not None:
                    swap_log.enemy_mon = rom.u8(ptr + SWAP_ENEMY_MON)
            buttons = pressed if phase_pulse == 0 or (vstep is not None and swap_variant.exact) else []
            if swap_log is not None:
                swap_log.observe(frames, live, buttons)
        elif st["Task_HandleYesNoInput"] in live and new_round:
            # the Lobby's "Okay to save before the challenge?" (and the save's own overwrite question): YES
            state = "yesno-lobby"
            phase_pulse = (phase_pulse + 1) % PULSE
            buttons = ["A"] if phase_pulse == 0 else []
        elif goon_rec is not None and goon_rec["item"] == "rest" and goon_rec["done"] and not (
                st["Task_HandleYesNoInput"] in live and (rom.script_return_address() or 0) and any(lo <= rom.script_return_address() < hi for lo, hi in labels)):
            state = "rest-resume"
            phase_pulse = (phase_pulse + 1) % PULSE
            buttons = ["A"] if phase_pulse == 0 else []
        elif st["Task_HandleYesNoInput"] in live:
            state = "yesno"
            ret = rom.script_return_address()
            if ret is None or not any(lo <= ret < hi for lo, hi in labels):
                raise RoundError(f"a YES/NO box other than the swap prompt is open (script return address {ret})")
            if answered is None:
                answered = "no" if decline else "yes"
                prompt_open = frames
                state_path = os.environ.get("ROM_REPLAY_SAVE_PROMPT_STATE")
                if state_path and not progress.get("promptStateSaved"):
                    # fla2 (opt-in): the raw ROM state with the swap prompt's YES/NO box open, a prefix for tools/probe/romKeyPoll.py --state
                    from mgba._pylib import ffi
                    Path(state_path).write_bytes(bytes(ffi.buffer(o.core.save_raw_state())))
                    progress["promptStateSaved"] = frames
                    if os.environ.get("ROM_REPLAY_SAVE_PROMPT_STATE_STOP") == "1":
                        raise RoundError(f"fla2: prompt state saved to {state_path} (stop requested)")
            phase_pulse = (phase_pulse + 1) % PULSE
            # --prompt-delay: the player waits at the prompt (overworld frames: one VBlank Random() each), then answers.
            waiting = frames - prompt_open < prompt_delay
            buttons = (["B"] if decline else ["A"]) if phase_pulse == 0 and not waiting else []
        elif cb2 == st["BattleMainCB2"] and seen_field and rom.menu_issued():
            state = "menu-issued"
        else:
            phase_pulse = (phase_pulse + 1) % PULSE
            buttons = ["A"] if phase_pulse == 0 else []
        if gap_rec is not None or dwell_rec is not None:
            multichoice_now = st["Task_HandleMultichoiceInput"] in live and not new_round
            if gap_rec is not None:
                if multichoice_now and gap_rec["goonMenu"] is None:
                    gap_rec["goonMenu"] = frames
                if state == "yesno" and gap_rec["prompt"] is None:
                    gap_rec["prompt"] = frames
                if cb2 == st["Swap_CB2"] and gap_rec["swapScreen"] is None:
                    gap_rec["swapScreen"] = frames
            if dwell_rec is not None and dwell_rec["end"] is None:
                screen = dwell_rec["screen"]
                if dwell_rec["start"] is None:
                    if screen == "postwin" and not multichoice_now and gap_rec is not None and gap_rec["anchor"] is not None:
                        dwell_rec["start"] = frames
                    elif screen == "goon" and multichoice_now:
                        dwell_rec["start"] = frames
                    elif screen == "intro" and gap_rec is not None and answered is not None and rom.u8(rom.u32(rom.sym["gSaveBlock1Ptr"]) + 4) == 26 \
                            and rom.u8(rom.u32(rom.sym["gSaveBlock1Ptr"]) + 5) == 33 and cb2 == st["CB2_Overworld"]:
                        dwell_rec["start"] = frames
                    elif screen == "room" and gap_rec is not None and (gap_rec["roll"] is not None or (answered is not None and gap_rec["goonMenu"] is None)) \
                            and not multichoice_now and state not in ("yesno", "menu-issued"):
                        dwell_rec["start"] = frames
                if dwell_rec["start"] is not None:
                    if frames - dwell_rec["start"] < dwell_rec["k"]:
                        buttons = []
                        phase_pulse = PULSE - 1  # the first press after the hold lands on the frame it ends
                    else:
                        dwell_rec["end"] = frames
        if state != last:
            transitions.append((frames, state))
            last = state
        if gap_rec is not None and buttons:
            gap_rec["presses"].append([frames, list(buttons)])
        o.advance(buttons)
        frames += 1
        rng, watch = rom.u32(rom.sym["gRngValue"]), rom.watch()
        if gap_rec is not None and gap_rec["anchor"] is None and not (rom.u8(rom.sym["gMain"] + 0x439) >> 1) & 1:
            gap_rec["anchor"], gap_rec["anchorRng"] = frames, rng
        if gap_rec is not None and gap_rec["anchor"] is not None and gap_rec["nextBattle"] is None and (rom.u8(rom.sym["gMain"] + 0x439) >> 1) & 1:
            gap_rec["nextBattle"], gap_rec["battleStartRng"] = frames, rng
        if gap_rec is not None and gap_rec["anchor"] is not None and gap_rec["nextBattle"] is None:
            d = lcg_distance(rng_prev, rng, 4000)
            if d != 1 and (gap_rec["roll"] is not None or answered is not None):
                gap_rec["extraDraws"].append([frames, d, rng_prev])
            enemy = [rom.u32(rom.sym["gEnemyParty"] + i * PARTY_MON_SIZE) for i in range(3)]
            if enemy != enemy_prev:
                gap_rec["enemyParty"].append({"frame": frames, "rngBefore": rng_prev, "rngAfter": rng, "personalities": enemy})
                enemy_prev = enemy
            if gap_rec["transition"] is None:
                base = rom.sym["gTasks"]
                for i in range(TASK_COUNT):
                    t = base + i * TASK_SIZE
                    if rom.u8(t + 4) and rom.u32(t) & ~1 == transition_fn:
                        gap_rec["transition"] = {"frame": frames, "id": rom.u16(t + 8 + 2), "rng": rng}
                        break
        if watch != watch_prev:
            if gap_rec is not None and gap_rec["roll"] is None and gap_rec["goonMenu"] is not None:
                gap_rec["roll"] = {"frame": frames, "rngBefore": rng_prev, "rngAfter": rng, "draws": lcg_distance(rng_prev, rng)}
            changes.append({"frame": frames, "before": list(watch_prev), "after": list(watch), "rngBefore": rng_prev, "rngAfter": rng,
                            "draws": lcg_distance(rng_prev, rng), "rentalMonsAfter": rom.rental_mon_ids()})
        rng_prev, watch_prev = rng, watch
    if gap_rec is not None:
        gap_rec["end"] = frames
        gap_rec["anchorToRollSteps"] = lcg_distance(gap_rec["anchorRng"], gap_rec["roll"]["rngBefore"]) if gap_rec["anchor"] is not None and gap_rec["roll"] else None
        gap_rec["endRng"] = rom.u32(rom.sym["gRngValue"])
    final = list(rom.watch())
    # The roll is the last change that produced the battle's final trainer and sets (the trainer alone is not enough: factory_init writes trainer 0,
    # and 0 is a trainer the next roll can pick).
    rolls = [c for c in changes if c["after"] == final]
    generation = None
    if rolls:
        c = rolls[-1]
        generation = {"frame": c["frame"], "rngBefore": c["rngBefore"], "rngAfter": c["rngAfter"], "draws": c["draws"], "rentalMonsAfter": c["rentalMonsAfter"]}
    if lobby_rec is not None:
        lobby_rec["texts"] = [t for t in progress["texts"] if t in LOBBY_TEXT_NAMES]
    if screens is not None:
        progress["screens"] = screens.record()
    if draft_summary is not None:
        progress["draftSummary"] = draft_summary.record()
    if draft_summary2 is not None:
        progress["draftSummary2"] = draft_summary2.record()
    if draft_hold is not None:
        progress["draftHold"] = draft_hold.record()
    if draft_menu is not None:
        progress["draftMenu"] = draft_menu.record()
    if swap_variant is not None:
        progress["swapVariant"] = {"variant": swap_variant.variant, "hold": swap_variant.hold, "delay": swap_variant.delay, **({"key": swap_variant.key} if swap_variant.key != "DOWN" else {}), "events": swap_variant.events, "done": swap_variant.done(), **swap_log.record(),
                                   "exit": exit_seen, "enemyMonId": swap_log.enemy_mon}
    if goon_variant is not None:
        progress["goonVariant"] = goon_variant.record()
    if goon_rec is not None:
        goon_rec.pop("ranges")
        goon_rec["texts"] = [t for t in progress["texts"] if t in ("RecordLatestBattle", "SaveAndQuitGame", "RetireFromChallenge")]
    progress.update({"frames": frames, "generation": generation, "watchChanges": changes[-6:], "swapPrompt": answered, "swapScreen": swap_screen,
                     "swap": {"decision": swap, "rom": exit_seen}, "transitions": transitions[-40:]})
    del progress["swapTrace"][:-12]
    return progress


def screen_script(rom, args, n, battle):
    """rwr2: the ScreenScript for battle n's swap screen, or None (no option for this battle, or no screen opens: the policy keeps the team or cancels).
    The summary views the own Pokemon the policy swaps out; the refused pick is the engine's (`screens.refuse`, from the species rule)."""
    want_summary, want_refuse = args["summary"] == n, args["refuse"] == n
    if not (want_summary or want_refuse):
        return None
    swap = battle.get("swapAfter") or {}
    if swap.get("type") != "accept":
        return None
    refuse = (battle.get("screens") or {}).get("refuse") or {}
    return ScreenScript(rom, {"slot": swap["playerPartyIndex"]} if want_summary else None,
                        {"opponentPartyIndex": refuse["opponentPartyIndex"], "stage": bool(refuse.get("staged"))} if want_refuse and refuse.get("applies") else None,
                        args["summaryKeys"] if want_summary else ())


def run_engine(args, setup_paths, out_path, known_k=(), variants=()):
    env = dict(os.environ, ROM_REPLAY_ROUND="1", ROM_REPLAY_SYMBOLS=str(args["symbols"]), ROM_REPLAY_DRAFT=args["draft"],
               ROM_REPLAY_HEARD="" if args["heard"] is None else ",".join(map(str, args["heard"])))
    if args["challenge"] is not None:
        env["ROM_REPLAY_CHALLENGE"] = str(args["challenge"])
    cmd = ["node", "--experimental-strip-types", "--no-warnings", "tools/integration/soundCensusRomReplay.ts", "round", f"--seed={args['seed']}",
           f"--scene={args['scene']}", "--round=1", f"--setups={','.join(map(str, setup_paths))}", f"--swap={args['swap']}", f"--policy={args['policy']}",
           f"--out={out_path}", "--events=1"]
    if args["frameBudget"]:
        cmd.append(f"--frame-budget={args['frameBudget']}")
    if args["lobby"]:
        cmd.append("--lobby=1")
    if args["goon"] is not None:
        cmd.append(f"--goon={args['goon'][0]}:{args['goon'][1]}")
    if args["summary"] is not None:
        cmd.append(f"--summary={args['summary']}")
    if args["summary"] is not None and args["summaryKeys"]:
        cmd.append("--summary-keys=" + ",".join(args["summaryKeys"]))
    if args["refuse"] is not None:
        cmd.append(f"--refuse={args['refuse']}" + (":stage" if args["refuseStage"] else ""))
    if args["moveSwitch"]:
        cmd.append(f"--move-switch={args['moveSwitch']}")
    if args["battleAction"]:
        cmd.append(f"--battle-action={args['battleAction']}")
    if known_k:
        cmd.append("--known-k=" + ",".join(str(k) for k in known_k))
    if variants:
        cmd.append("--player-variants=" + ",".join(str(v) for v in variants))
    if args["searchWins"]:
        cmd.append(f"--search-wins={args['searchWins']}")
    if out_path.exists():
        out_path.unlink()
    proc = subprocess.run(cmd, cwd=WORKSPACE, env=env, capture_output=True, text=True)
    if proc.returncode != 0 or not out_path.exists():
        raise RoundError(f"engine round replay failed (rc {proc.returncode}): {proc.stderr[-1500:]}")
    return json.loads(out_path.read_text())


def main():
    out, req_path, rest = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3:]
    if out.exists():
        raise SystemExit(f"romRoundDriver: refusing stale output path (delete it first): {out}")
    opt = lambda name, default=None: rest[rest.index(name) + 1] if name in rest else default  # noqa: E731
    args = {"seed": int(opt("--seed")), "scene": opt("--profile", "off"), "policy": opt("--policy", "census"), "swap": opt("--swap", "never"),
            "challenge": None if opt("--challenge") in (None, "") else int(opt("--challenge")), "frameBudget": opt("--frame-budget"),
            "symbols": int(opt("--symbols", "0")), "draft": opt("--draft", "first"), "searchWins": int(opt("--search-wins", "0")),
            "stopOnLoss": "--stop-on-loss" in rest, "stageRents": None if opt("--stage-rents") in (None, "") else int(opt("--stage-rents")),
            "heard": None if opt("--heard") in (None, "") else [int(x) for x in opt("--heard").split(",")],
            # rwr1, both opt-in: --lobby 1 compares the Lobby's result of every round's end; --goon N:record|rest|retire takes that GO ON menu item after battle N
            "lobby": opt("--lobby") == "1", "goon": None if opt("--goon") in (None, "") else (int(opt("--goon").split(":")[0]), opt("--goon").split(":")[1]),
            # rwr2, both opt-in: --summary N opens the SUMMARY of an own Pokemon on the swap screen after battle N; --refuse N tries a refused pick there first
            "summary": None if opt("--summary") in (None, "") else int(opt("--summary")), "refuse": None if opt("--refuse") in (None, "") else int(opt("--refuse").split(":")[0]),
            "refuseStage": (opt("--refuse") or "").endswith(":stage"),
            # rwr3, opt-in: --draft-summary R[:slot[:rents]] opens the SUMMARY of rental candidate `slot` on the rental screen of round R's draft (R >= 2) once `rents` rentals are taken
            "draftSummary": None if opt("--draft-summary") in (None, "") else parse_draft_summary(opt("--draft-summary")),
            # rsd2, opt-in with --draft-summary: --draft-summary2 slot:rents, a second view in the same draft after more rentals (rents above the first view's)
            "draftSummary2": None if opt("--draft-summary2") in (None, "") else parse_draft_summary2(opt("--draft-summary2")),
            # rpa6, opt-in with --draft-summary: --draft-summary-keys K,K,... page / mon presses on the first view's open summary screen
            "draftSummaryKeys": [] if opt("--draft-summary-keys") in (None, "") else parse_draft_summary_keys(opt("--draft-summary-keys")),
            # rpa20, opt-in with --draft-summary2: --draft-summary2-keys K,K,... the same presses on the second view's open summary screen
            "summaryKeys": [] if opt("--summary-keys") in (None, "") else parse_draft_summary_keys(opt("--summary-keys")),
            "draftSummary2Keys": [] if opt("--draft-summary2-keys") in (None, "") else parse_draft_summary_keys(opt("--draft-summary2-keys")),
            # rpa1, opt-in: --draft-hold R:dir:frames[:early], a direction held on the rental screen of round R's draft (R >= 2)
            "draftHold": None if opt("--draft-hold") in (None, "") else parse_draft_hold(opt("--draft-hold")),
            # rpa1, opt-in: --draft-menu R:close|others|deselect, a menu variant the policy never plays, on the rental screen of round R's draft (R >= 2)
            "draftMenu": None if opt("--draft-menu") in (None, "") else parse_draft_menu(opt("--draft-menu")),
            # rpa5, opt-in: --move-switch N:a:b[,N:a:b] swaps move slots a and b with SELECT at the first fight menu of battle N (0-based over the run); the engine's round mode parses it
            "moveSwitch": opt("--move-switch", ""),
            # rpa9, opt-in: --battle-action N:T:bag|run-no|run-b|run-yes, BAG / RUN at the action menu of battle N (0-based over the run), turn T (0-based); the engine's round mode parses it and adds the action decisions
            "battleAction": opt("--battle-action", ""),
            "swapVariant": None if opt("--swap-variant") in (None, "") else romSwapVariant.parse_swap_variants(opt("--swap-variant")),
            # rpa9, opt-in: --goon-variant N:wander|b|rest-no|retire-no|record-yes (GO ON menu actions after battle N, then GO ON; romGoonVariant.py)
            "goonVariant": {} if opt("--goon-variant") in (None, "") else romGoonVariant.parse_goon_variants(opt("--goon-variant"))}
    if args["swapVariant"] is not None and (args["summary"] is not None or args["refuse"] is not None):
        raise SystemExit("romRoundDriver: --swap-variant is exclusive with --summary and --refuse")
    if args["draftMenu"] is not None and (args["draftHold"] is not None or args["draftSummary"] is not None):
        raise SystemExit("romRoundDriver: --draft-menu is exclusive with --draft-hold and --draft-summary")
    if args["draftHold"] is not None and args["draftSummary"] is not None:
        raise SystemExit("romRoundDriver: --draft-hold and --draft-summary are exclusive")
    if args["draftSummaryKeys"] and args["draftSummary"] is None:
        raise SystemExit("romRoundDriver: --draft-summary-keys needs --draft-summary")
    if args["summaryKeys"] and args["summary"] is None:
        raise SystemExit("romRoundDriver: --summary-keys needs --summary")
    if args["draftSummary2Keys"] and args["draftSummary2"] is None:
        raise SystemExit("romRoundDriver: --draft-summary2-keys needs --draft-summary2")
    if args["draftSummary2"] is not None and (args["draftSummary"] is None or args["draftSummary2"][1] <= args["draftSummary"][2]):
        raise SystemExit("romRoundDriver: --draft-summary2 slot:rents needs --draft-summary, with more rents than the first view's")
    if args["goon"] is not None and args["goon"][1] not in GOON_ITEMS:
        raise SystemExit(f"romRoundDriver: --goon N:record|rest|retire, got {opt('--goon')}")
    # --prompt-delay K@N: wait K more frames at the swap prompt after battle N (0-based) before answering (genuine input timing: it moves the RNG cursor
    # of everything rolled after it, like a slower player). Battles 0..N are unchanged.
    delay_k, delay_at = (int(x) for x in opt("--prompt-delay", "0@-1").split("@"))
    # rpa3, opt-in: --gap 1 records every between-battle gap's events and presses; --dwell K@N:screen (screen goon|postwin|room|intro; rpa3d: intro = from the first battle-room frame) holds the presses K frames on that screen after battle N
    dwell = None
    if opt("--dwell"):
        head, screen = opt("--dwell").split(":")
        if screen not in DWELL_SCREENS:
            raise SystemExit(f"romRoundDriver: --dwell K@N:{'|'.join(DWELL_SCREENS)}, got {opt('--dwell')}")
        dwell = (int(head.split("@")[0]), int(head.split("@")[1]), screen)
    gap = opt("--gap") == "1" or dwell is not None
    # --rounds R: play R rounds back to back; after a round ends (lost, drawn, or won at the seventh battle) the ROM plays the Lobby and the next draft.
    rounds = int(opt("--rounds", "1"))
    work = Path(opt("--dir"))
    work.mkdir(parents=True, exist_ok=True)
    cap = int(opt("--frames", str(sep.DRIVE_FRAME_CAP)))
    profile, bootstrap = sep.PROFILES[args["scene"]]
    oracle = sep.EmeraldOracle(sep.REF / "pokeemerald.gba", sep.REF / "pokeemerald.map", sep.HARNESS / "oracle/bootstrap" / bootstrap)
    request = json.loads(req_path.read_text())
    request["profile"] = profile
    request.pop("replay", None)
    request = sep.validate_request(request, profile)
    if request["mode"] != "factoryLegal" or request["battleNum"] != 0:
        raise SystemExit("romRoundDriver: a round starts from a factoryLegal staging of battle number 0")
    t0 = time.time()
    lab = sep.BattleLab(oracle, profile)
    descriptor = {k: v for k, v in lab.prepare(request).items() if k != "preCheckpointCaptures"}
    rom = Rom(oracle, lab)
    if args["summary"] is not None or args["refuse"] is not None:
        rom.sx = statics(SCREEN_STATIC_NAMES)
    if args["draftSummary"] is not None or args["draftHold"] is not None or args["draftMenu"] is not None:
        rom.sx = statics(DRAFT_STATIC_NAMES)
    s2 = rom.save2()
    staging_fix = {"trainerIds0Before": rom.u16(s2 + SB2_TRAINER_IDS), "trainerIds0": request["trainerId"],
                   "rentsCountBefore": rom.u16(s2 + SB2_FACTORY_RENTS), "rentsCount": request["rentalSwapCount"]}
    oracle.write_u16(s2 + SB2_TRAINER_IDS, request["trainerId"])
    # The lab writes rentalSwapCount to the doubles count (see SB2_FACTORY_RENTS): stage the singles count the round goes on with.
    # --stage-rents N: start the run from rent count N instead (for a chain whose next draft wraps the count at 256, fix 46); battle 1's draft was
    # already built by the lab, so N first counts at the next round's draft.
    staging_fix["rentsCount"] = request["rentalSwapCount"] if args["stageRents"] is None else args["stageRents"]
    oracle.write_u16(s2 + SB2_FACTORY_RENTS, staging_fix["rentsCount"])
    if args["symbols"]:
        # --symbols 1|2: the Factory symbols (FLAG_SYS_FACTORY_SILVER, FLAG_SYS_FACTORY_GOLD) a save holds after beating Noland once / twice; they decide
        # Noland's battles (GetFrontierBrainStatus, frontier_util.c:1656-1693). The lab sets the silver one the same way for a factoryBrain staging.
        lab._set_factory_symbol_flag(battle_lab.FLAG_SYS_FACTORY_SILVER)
        if args["symbols"] >= 2:
            lab._set_factory_symbol_flag(FLAG_SYS_FACTORY_GOLD)
        staging_fix["silverSymbol"] = lab._factory_symbol_count()
    if args["heard"] is not None:
        # --heard S,G: the heard-speech bits (battledBrainFlags, FRONTIER_DATA_HEARD_BRAIN_SPEECH) the save starts with.
        flags = rom.u16(s2 + SB2_BATTLED_BRAIN_FLAGS) & ~(HEARD_SILVER_BIT | HEARD_GOLD_BIT)
        flags |= (HEARD_SILVER_BIT if args["heard"][0] else 0) | (HEARD_GOLD_BIT if args["heard"][1] else 0)
        oracle.write_u16(s2 + SB2_BATTLED_BRAIN_FLAGS, flags)
    staging_fix["frontier"] = {"symbols": lab._factory_symbol_count(), "heardBrainSpeech": rom.heard_bits()}
    funcs = romDecisionDriver.resolve_funcs(sep.REF)
    result = {"schema": "rom-round-drive/v1", "seed": args["seed"], "scene": args["scene"], "policy": args["policy"], "swap": args["swap"], "promptDelay": [delay_k, delay_at],
              "challenge": request["challengeNum"], "request": request, "stagingFix": staging_fix, "battles": [], "error": None}
    setup_paths, generation, prior = [], None, None
    try:
        rounds_done = 0
        for n in range(7 * rounds):
            setup = rom.setup(descriptor, generation)
            path = work / f"setup-{n}.json"
            path.write_text(json.dumps(setup, separators=(",", ":")))
            setup_paths.append(path)
            engine = run_engine(args, setup_paths, work / "engine.json", [] if prior is None else [p["engineDrawsBeforeActionMenu"] for p in prior],
                                [] if prior is None else [p.get("playerVariant", 0) for p in prior])
            battles = engine["battles"]
            if prior is not None:
                for i, (a, b) in enumerate(zip(prior, battles)):
                    if a["decisions"] != b["decisions"] or a.get("swapAfter") != b.get("swapAfter"):
                        raise RoundError(f"the engine replayed battle {i} differently on a later run (not deterministic)")
            prior = battles
            if len(battles) <= n:
                raise RoundError(f"the engine stopped before battle {n}: {engine.get('roundError')}")
            b = battles[n]
            drive = sep.drive_lab(oracle, funcs, romDecisionDriver.load_decisions(b["decisions"]), cap, lab, lcg_distance)
            entry = {"battleIndex": n, "setup": str(path), "drive": drive, "between": None}
            result["battles"].append(entry)
            if b["error"] is not None:
                raise RoundError(f"engine error in battle {n}: {b['error']}")
            if drive["stop"] != "outcome":
                raise RoundError(f"the ROM drive of battle {n} stopped: {drive['stop']}")
            goon_item = args["goon"][1] if args["goon"] is not None and args["goon"][0] == n else None
            retired = goon_item == "retire" and drive["outcome"] == 1 and setup["round"]["battleNum"] < 6
            if drive["outcome"] == 1 and setup["round"]["battleNum"] < 6 and not retired:
                entry["between"] = {}
                screens = screen_script(rom, args, n, b)
                sv = args["swapVariant"]
                swap_variant = romSwapVariant.SwapVariant(*sv[n]) if sv is not None and n in sv and (b.get("swapAfter") or {}).get("type") in ("accept", "cancel") else None
                goon_variant = romGoonVariant.GoonVariant(args["goonVariant"][n], lcg_distance) if n in args["goonVariant"] and goon_item is None else None
                drive_between(rom, b.get("swapAfter"), BETWEEN_FRAME_CAP, entry["between"], delay_k if n == delay_at else 0, goon=goon_item, screens=screens,
                              swap_variant=swap_variant, goon_variant=goon_variant, gap=gap, dwell=(dwell[2], dwell[0]) if dwell is not None and dwell[1] == n else None)
                generation = entry["between"]["generation"]
                continue
            if goon_item is not None and not retired:
                result["goonNotApplied"] = {"battle": n, "item": goon_item, "why": "the battle was not won before a GO ON menu"}
            if n in args["goonVariant"]:
                result.setdefault("goonVariantNotApplied", []).append({"battle": n, "variant": args["goonVariant"][n], "why": "the battle was not won before a GO ON menu"})
            rounds_done += 1
            lobby_args = {"lobby": True} if args["lobby"] or retired else {}
            if retired:
                lobby_args["goon"] = "retire"
            if rounds_done >= rounds or (args["stopOnLoss"] and not (drive["outcome"] == 1 and setup["round"]["battleNum"] == 6)):
                # The epilogue: the screens after the run's last battle (Noland's symbol or none, the Lobby, the next challenge's start), driven to
                # the next draft screen and recorded; then the save's symbols and heard bits.
                entry["between"] = {"epilogue": True}
                drive_between(rom, None, BETWEEN_FRAME_CAP, entry["between"], new_round=True, stop_at_draft=True, **lobby_args)
                entry["between"]["afterRound"] = {"factorySymbols": rom.lab._factory_symbol_count(), "heardBrainSpeech": rom.heard_bits()}
                break
            entry["between"] = {"newRound": True}
            ds = args["draftSummary"]
            draft_summary = DraftSummaryScript(rom, ds[0], ds[1], ds[2], args["draftSummaryKeys"]) if ds is not None and ds[0] == rounds_done + 1 else None
            ds2 = args["draftSummary2"]
            draft_summary2 = DraftSummaryScript(rom, ds[0], ds2[0], ds2[1], args["draftSummary2Keys"]) if ds2 is not None and draft_summary is not None else None
            dh = args["draftHold"]
            draft_hold = DraftHoldScript(rom, dh[0], dh[1], dh[2], dh[3], dh[4]) if dh is not None and dh[0] == rounds_done + 1 else None
            dm = args["draftMenu"]
            draft_menu = (DraftRefuseScript(rom, dm[0], dm[2]) if dm[1] == "refuse" else DraftActionScript(rom, dm[0], dm[1], dm[2]) if len(dm) > 2 else DraftMenuScript(rom, dm[0], dm[1])) if dm is not None and dm[0] == rounds_done + 1 else None
            drive_between(rom, None, BETWEEN_FRAME_CAP, entry["between"], new_round=True, draft_rule=args["draft"], draft_summary=draft_summary, draft_summary2=draft_summary2, draft_hold=draft_hold, draft_menu=draft_menu, **lobby_args)
            generation = entry["between"]["generation"]
    except RoundError as e:
        result["error"] = str(e)
    result["seconds"] = round(time.time() - t0, 1)
    out.write_text(json.dumps(result, separators=(",", ":")))


if __name__ == "__main__":
    main()
