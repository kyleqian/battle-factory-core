"""rpa4 (opt-in --swap-variant N:variant[:hold[:frames]]): swap-screen player actions no replay drove, and the log of every swap screen frame that makes them comparable.

The swap screen runs between two battles on the overworld clock (one VBlank Random() a frame), so its frame count moves every later roll. Variants, after battle N (0-based over the run),
played on top of the swap policy's own decision (the policy goes on once the variant is done):
  no-accept   at "Accept this Pokemon?" (Swap_AskAcceptMon): DOWN, A on NO (Swap_HandleAcceptMonResponse, tSaidYes FALSE) -> back to the beaten trainer's list; the policy picks again.
  no-quit     on the own list: B ("Quit swapping?", Swap_AskQuitSwapping), DOWN, A on NO (Swap_HandleQuitSwappingResponse) -> back to the own list.
  rechoose    on the own list, slot 0: A (the option popup), DOWN twice to RECHOOSE, A (Swap_RunMenuOptionFunc) -> back to the own list.
  menu-b      on the own list, slot 0: A (the option popup), B (Swap_Task_HandleMenu's B branch) -> back to the own list.
  updown      on the own list: UP, UP, DOWN, DOWN (Swap_UpdateActionCursorPosition: the balls and CANCEL); `:hold[:F[:D[:up]]]`: DOWN (UP with the last token `up`) held F advances (default 80, JOY_REPEAT 40 then 5) instead, after D idle advances at input.
`SwapLog` records the screen as rows [t, kind, ready, cursor, menuCursor, yesNoCursor, inEnemy, draws, buttons] (t = advances since Swap_CB2 first ran, draws = LCG steps since then),
a row for every change of the first six state fields, for every advance that carries a button and for the advance after one. tools/integration/swapVariantReplay.ts compares it with the engine's own screen."""

import os

SWAP_VARIANTS = ("no-accept", "no-quit", "rechoose", "menu-b", "updown", "enemy-updown", "leftright", "enemy-leftright", "cancel", "enemy-cancel", "enemy-back")
HOLD_VARIANTS = ("updown", "enemy-updown", "leftright", "enemy-leftright")
KEY_TOKENS = {"up": "UP", "down": "DOWN", "left": "LEFT", "right": "RIGHT"}
CANCEL_CURSOR = {"cancel": 3, "enemy-cancel": 4}  # the action list's last position: the own list has three balls + CANCEL, the beaten trainer's list three balls + PKMN FOR SWAP + CANCEL (sSwap_*ScreenActions)
BACK_CURSOR = 3  # enemy-back: PKMN FOR SWAP (SWAPACTION_PKMN_FOR_SWAP), A -> Swap_ActionPkmnForSwap -> Swap_Task_SwitchPartyScreen -> the own list
HOLD_DEFAULT = 80
MENU_RECHOOSE = 2  # sSwap_MenuOptionFuncs: SUMMARY, SWAP, RECHOOSE
SWAP_MON_PIC_ANIMATING = 44  # sFactorySwapScreen->monPicAnimating (struct FactorySwapScreen, battle_factory_screen.c:131-159)


def parse_swap_variant(text):
    """`N:variant[:hold[:frames[:delay[:up|down|left|right]]]]` -> (N, variant, hold frames or 0, delay, key). `key` is the held button, DOWN (RIGHT for the leftright variants) unless the last token names one. Raises ValueError on a malformed value."""
    parts = text.split(":")
    key = None
    if len(parts) == 6 and parts[5] in KEY_TOKENS:
        key, parts = KEY_TOKENS[parts[5]], parts[:5]
    if len(parts) < 2 or len(parts) > 5 or not parts[0].isdigit() or parts[1] not in SWAP_VARIANTS:
        raise ValueError(f"--swap-variant N:{'|'.join(SWAP_VARIANTS)}[:hold[:frames]], got {text}")
    key = key or ("RIGHT" if parts[1].endswith("leftright") else "DOWN")
    hold = 0
    if len(parts) > 2:
        if parts[1] not in HOLD_VARIANTS or parts[2] != "hold" or (len(parts) >= 4 and not parts[3].isdigit()) or (len(parts) == 5 and not parts[4].isdigit()):
            raise ValueError(f"--swap-variant: only the updown / leftright variants take :hold[:frames[:delay[:key]]], got {text}")
        hold = int(parts[3]) if len(parts) >= 4 else HOLD_DEFAULT
    delay = int(parts[4]) if len(parts) == 5 else 0
    return int(parts[0]), parts[1], hold, delay, key


def parse_swap_variants(text):
    """`N:variant[:hold[:frames]][,N:variant...]` -> {N: (variant, hold)}: several views in one run, at different battles."""
    out = {}
    for item in text.split(","):
        n, variant, hold, delay, key = parse_swap_variant(item)
        if n in out:
            raise ValueError(f"--swap-variant: battle {n} twice in {text}")
        out[n] = (variant, hold, delay, key)
    return out


class SwapLog:
    """The swap screen frame by frame (see the module docstring); `exact` the advances the variant sends one per frame."""

    saves = 0

    def __init__(self, rom, lcg_distance):
        self.rom, self.lcg_distance = rom, lcg_distance
        self.rows, self.open_frame, self.exit_t, self._last, self._rng, self.draws, self.enemy_mon, self._sent = [], None, None, None, None, 0, None, False
        self.saved = None  # rpa4b: ROM_REPLAY_SWAP_SAVE_STATE=PREFIX: the raw state before the first press of the variant (tools/probe/rpa4bSwapScanline.py replays the hold from it)
        self.trace, self.mons = [], None  # rpa4b, opt-in ROM_REPLAY_SWAP_TRACE=1: per advance [t, cursor, keyRepeatCounter, newAndRepeated, gRngValue, buttons]; the six species ids

    def kind(self, live):
        """(kind, ready) of the screen's own task: picker-own / picker-enemy / menu / yesno-accept / yesno-quit / cant / exit / transition."""
        rom, st = self.rom, self.rom.st
        ptr = rom.u32(st["sFactorySwapScreen"])
        if ptr == 0:
            return "transition", 0
        animating = rom.u8(ptr + SWAP_MON_PIC_ANIMATING) == 1
        if st["Swap_TaskCantHaveSameMons"] in live:
            return "cant", int(live[st["Swap_TaskCantHaveSameMons"]] == 1)
        if st["Swap_Task_HandleYesNo"] in live:
            follow = rom.task_follow_up(st["Swap_Task_HandleYesNo"])
            kind = "yesno-quit" if follow == st["Swap_HandleQuitSwappingResponse"] else "yesno-accept" if follow == st["Swap_HandleAcceptMonResponse"] else "yesno-other"
            return kind, int(live[st["Swap_Task_HandleYesNo"]] == 5 and not animating)
        if st["Swap_Task_HandleMenu"] in live:
            return "menu", int(live[st["Swap_Task_HandleMenu"]] == 3 and not animating)
        if st["Swap_Task_HandleChooseMons"] in live:
            return ("picker-enemy" if rom.u8(ptr + 20) else "picker-own"), int(live[st["Swap_Task_HandleChooseMons"]] == 1)
        if st["Swap_Task_Exit"] in live:
            return "exit", 0
        return "transition", 0

    def fields(self, live):
        rom = self.rom
        ptr = rom.u32(rom.st["sFactorySwapScreen"])
        kind, ready = self.kind(live)
        if ptr == 0:
            return kind, ready, 0, 0, 0, 0
        return kind, ready, rom.u8(ptr + 3), rom.u8(ptr), rom.u8(ptr + 22), rom.u8(ptr + 20)

    def observe(self, frames, live, buttons):
        """Call once per advance while Swap_CB2 runs, before the advance, with the buttons about to be sent."""
        rom = self.rom
        rng = rom.u32(rom.sym["gRngValue"])
        if self.open_frame is None:
            self.open_frame, self._rng = frames, rng
        else:
            self.draws += self.lcg_distance(self._rng, rng) or 0
            self._rng = rng
        f = self.fields(live)
        if self.mons is None:
            import soundEventProbe as sep  # noqa: E402
            self.mons = [sep.read_party_member(rom.o, rom.sym[sym] + i * 100)["species"] for sym in ("gPlayerParty", "gEnemyParty") for i in range(3)]
        if os.environ.get("ROM_REPLAY_SWAP_TRACE") == "1":
            g = rom.sym["gMain"]
            at_no = os.environ.get("ROM_REPLAY_SWAP_SAVE_AT") != "quit-no" or (list(buttons) == ["A"] and f[0] == "yesno-quit" and f[4] == 1)  # rpa7b: save right before the A on NO at "Quit swapping?"
            if buttons and at_no and not self.saved and os.environ.get("ROM_REPLAY_SWAP_SAVE_STATE"):
                from mgba._pylib import ffi  # noqa: E402
                SwapLog.saves += 1
                path = f"{os.environ['ROM_REPLAY_SWAP_SAVE_STATE']}-{SwapLog.saves}.state"
                open(path, "wb").write(bytes(ffi.buffer(rom.o.core.save_raw_state())))
                self.saved = path
            self.trace.append([frames - self.open_frame, f[0], f[2], rom.u16(g + 0x32), rom.u16(g + 0x30), rng, list(buttons)])
        if f != self._last or buttons or self._sent:
            self.rows.append([frames - self.open_frame, f[0], f[1], f[2], f[3], f[4], f[5], self.draws, list(buttons)])
            self._last = f
        self._sent = bool(buttons)

    def close(self, frames):
        """The first advance that no longer runs Swap_CB2: the exit row (the LCG distance to the last observed value is this advance's draws)."""
        if self.open_frame is not None and self.exit_t is None:
            rng = self.rom.u32(self.rom.sym["gRngValue"])
            self.draws += self.lcg_distance(self._rng, rng) or 0
            self.exit_t = frames - self.open_frame

    def record(self):
        return {"rows": self.rows[:6000], "exitT": self.exit_t, "draws": self.draws, "mons": self.mons, **({"trace": self.trace[:6000], "savedState": self.saved} if self.trace else {})}


class SwapVariant:
    """The variant's presses. `step(f, frames, pulse)` is called each Swap_CB2 advance (f = (kind, ready, cursor, menu, yesno, inEnemy), pulse: the driver's one-in-four
    gate allows a press this advance): None = the policy's turn, else (buttons, what). `exact`: this advance's buttons go out as they are (a hold), not on the pulse."""

    def __init__(self, variant, hold, delay=0, key="DOWN"):
        self.variant, self.hold, self.delay, self.key, self.waited = variant, hold, delay, key, 0
        self.phase, self.script, self.exact, self.events = "pending", [], False, {}

    def done(self):
        return self.phase == "done"

    def step(self, f, frames, pulse):
        kind, ready, cursor, menu, yesno, in_enemy = f
        v, self.exact = self.variant, False
        wait = ([], "variant-wait")

        def press(button, what, phase=None, event=None):
            if not pulse:
                return wait
            if event:
                self.events[event] = frames
            if phase:
                self.phase = phase
            return [button], what

        if self.phase == "done":
            return None
        if v == "no-accept":
            if self.phase == "pending":
                if kind != "yesno-accept":
                    return None
                self.phase = "answering"
                self.events["promptFrame"] = frames
            if self.phase == "answering":
                if kind == "yesno-accept" and ready:
                    return press("DOWN", "variant-no-down") if yesno == 0 else press("A", "variant-no-A", "answered", "aFrame")
                return wait
            if self.phase == "answered":
                if kind == "picker-enemy" and ready:
                    self.events["backFrame"], self.phase = frames, "done"
                    return None
                return wait
        if v == "no-quit":
            if self.phase == "pending":
                if kind == "picker-own" and ready:
                    return press("B", "variant-B", "asked", "bFrame")
                return None
            if self.phase == "asked":
                if kind == "yesno-quit" and ready:
                    return press("DOWN", "variant-no-down") if yesno == 0 else press("A", "variant-no-A", "answered", "aFrame")
                return wait
            if self.phase == "answered":
                if kind == "picker-own" and ready:
                    self.events["backFrame"], self.phase = frames, "done"
                    return None
                return wait
        if v in ("rechoose", "menu-b"):
            if self.phase == "pending":
                if kind == "picker-own" and ready:
                    return press("A", "variant-A", "opened", "aFrame")
                return None
            if self.phase == "opened":
                if kind == "menu" and ready:
                    if v == "menu-b":
                        return press("B", "variant-B", "closed", "bFrame")
                    return press("DOWN", "variant-menu-down") if menu < MENU_RECHOOSE else press("A", "variant-A2", "closed", "aFrame2")
                return wait
            if self.phase == "closed":
                if kind == "picker-own" and ready:
                    self.events["backFrame"], self.phase = frames, "done"
                    return None
                return wait
        enemy = v.startswith("enemy-")
        list_kind = "picker-enemy" if enemy else "picker-own"
        if v in HOLD_VARIANTS:
            if self.phase == "pending":
                if not (kind == list_kind and ready):
                    return None
                if self.waited < self.delay:
                    self.waited += 1
                    return wait
                self.phase, self.events["startFrame"] = "running", frames
                taps = ["RIGHT", "RIGHT", "LEFT", "LEFT"] if v.endswith("leftright") else ["UP", "UP", "DOWN", "DOWN"]
                self.script = [self.key] * self.hold if self.hold else taps
            if self.phase == "running":
                if not self.script:
                    self.phase = "done"
                    return None
                if self.hold:
                    self.exact = True
                    return [self.script.pop()], "variant-hold"
                if kind == list_kind and ready and pulse:
                    return [self.script.pop(0)], "variant-updown"
                return wait
        if v in ("cancel", "enemy-cancel", "enemy-back"):
            # DOWN to the action (CANCEL; PKMN FOR SWAP for enemy-back), A on it; the quit prompts answer NO (DOWN, A) and the list is back
            target = BACK_CURSOR if v == "enemy-back" else CANCEL_CURSOR[v]
            if self.phase == "pending":
                if not (kind == list_kind and ready):
                    return None
                self.phase, self.events["startFrame"] = "walking", frames
            if self.phase == "walking":
                if kind == list_kind and ready:
                    if cursor != target:
                        return press("DOWN", "variant-down")
                    return press("A", "variant-A", "asked", "aFrame")
                return wait
            if self.phase == "asked":
                if v == "enemy-back":
                    if kind == "picker-own" and ready:
                        self.events["backFrame"], self.phase = frames, "done"
                        return None
                    return wait
                if kind == "yesno-quit" and ready:
                    return press("DOWN", "variant-no-down") if yesno == 0 else press("A", "variant-no-A", "answered", "aFrame2")
                return wait
            if self.phase == "answered":
                if kind == list_kind and ready:
                    self.events["backFrame"], self.phase = frames, "done"
                    return None
                return wait
        return None
