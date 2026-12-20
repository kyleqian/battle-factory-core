"""rpa9 (opt-in --goon-variant N:variant): GO ON menu actions no round replay drove, played by RAM state (never a frame count). After the won battle N (0-based over the run) the player
does the variant on the GO ON menu (and its YES/NO prompts), then takes GO ON as the policy always does. Variants (the GO ON scripts: PreBattleRoom scripts.inc AskReadyFor...Opponent):
  wander      DOWN, DOWN, UP, UP, UP, DOWN on the menu (wraps with four entries, stops at the ends with three), back to GO ON.
  b           B on the menu (ignoreBPress TRUE: silent), then RETIRE, A, B on its question (MULTI_B_PRESSED -> AskReadyForOpponent, as NO), GO ON.
  rest-no     REST, A, DOWN and A on NO of the msgbox YES/NO (cursor starts on YES), back to the menu, GO ON.
  retire-no   RETIRE, A, A on the question's default NO, back to the menu, GO ON.
  record-yes  RECORD, A, UP to YES, A (frontier_savebattle), A on the "recorded" message, the menu again without RECORD, GO ON.
Every press goes in (after a released frame) at the first frame the screen it is for takes input (the menu / question: the multichoice task is live and sProcessInputDelay is 0; the msgbox YES/NO: its task is live; the
recorded message: the script waits in WaitForAorBPress), after the previous press has had its effect. The log records, per press, the frame (from the first input-ready menu frame), the frames to the
next press's input-ready frame and the LCG steps over them; tools/integration/actionReplay.ts compares it with the engine's own (goonVariantEngine.ts), which runs the same plan."""

GOON_VARIANTS = ("wander", "b", "rest-no", "retire-no", "record-yes")
# ("key", stage, button) | ("goto", item): cursor presses on the menu | ("continue",): cursor presses to GO ON (index 0), then A
PLANS = {
    "wander": [("key", "menu", "DOWN"), ("key", "menu", "DOWN"), ("key", "menu", "UP"), ("key", "menu", "UP"), ("key", "menu", "UP"), ("key", "menu", "DOWN"), ("continue",)],
    "b": [("key", "menu", "B"), ("goto", "retire"), ("key", "menu", "A"), ("key", "question", "B"), ("continue",)],
    "rest-no": [("goto", "rest"), ("key", "menu", "A"), ("key", "yesno", "DOWN"), ("key", "yesno", "A"), ("continue",)],
    "retire-no": [("goto", "retire"), ("key", "menu", "A"), ("key", "question", "A"), ("continue",)],
    "record-yes": [("goto", "record"), ("key", "menu", "A"), ("key", "question", "UP"), ("key", "question", "A"), ("key", "message", "A"), ("continue",)],
}
ITEM_INDEX = {"record": 1, "rest": 2, "retire": 3}  # MULTI_GO_ON_RECORD_REST_RETIRE; one less when the record is disabled
YESNO_INPUT_DELAY = 5
IGNORED_WAIT = 2  # frames after a press with no change of the screen before it counts as ignored (B on the menu, a cursor at the end of a non-wrapping list)
CAP = 4000


def parse_goon_variants(text):
    """`N:variant[,N:variant...]` -> {N: variant}."""
    out = {}
    for part in text.split(","):
        n, _, v = part.partition(":")
        if not n.isdigit() or v not in GOON_VARIANTS or int(n) in out:
            raise ValueError(f"--goon-variant N:{'|'.join(GOON_VARIANTS)}[,N:variant], got {text}")
        out[int(n)] = v
    return out


def plan_applies(variant, record_disabled):
    return not (variant == "record-yes" and record_disabled)


def goto_keys(cursor, target):
    """Cursor presses from `cursor` to `target` without wrapping (shared with the engine side)."""
    return ["DOWN"] * (target - cursor) if target > cursor else ["UP"] * (cursor - target)


class GoonVariant:
    def __init__(self, variant, lcg_distance):
        self.variant, self.lcg_distance = variant, lcg_distance
        self.queue = list(PLANS[variant])
        self.presses, self.origin = [], None
        self.waiting = None  # the press in flight: {"frame","stage","key","cursor","sig","rng","stable"}
        self.done = False
        self.record_disabled = None
        self.applies = True

    def observe(self, rom, live, frames, ranges):
        """-> (stage, ready, cursor): the GO ON screen on this frame, or (None, False, 0)."""
        st, o = rom.st, rom.o
        ip = rom.u32(st["sGlobalScriptContext"] + 8)
        ret = rom.script_return_address()
        where = next((k for k, (a, b) in ranges.items() if a <= ip < b or (ret is not None and a <= ret < b)), None)
        cursor = o.read_u8(st["sMenu"] + 2)
        cursor = cursor - 256 if cursor > 127 else cursor
        if where == "recorded":
            ctx = st["sGlobalScriptContext"]
            return "message", rom.u8(ctx + 1) == 2 and rom.u32(ctx + 4) & ~1 == st["WaitForAorBPress"], 0
        if where is None:
            return None, False, cursor
        multichoice = st["Task_HandleMultichoiceInput"] in live
        if multichoice and where in ("menu", "headmenu", "record", "retire"):
            stage = "menu" if where in ("menu", "headmenu") else "question"
            return stage, rom.u8(st["sProcessInputDelay"]) == 0, cursor
        if where == "rest" and st["Task_HandleYesNoInput"] in live:
            return "yesno", (rom.task_data(st["Task_HandleYesNoInput"], 2) or 0) >= YESNO_INPUT_DELAY, cursor  # Task_HandleYesNoInput ignores keys until tRight (data[2]) counted 5
        return None, False, cursor

    def step(self, rom, live, frames, ranges):
        """-> (buttons, handled) for this frame."""
        if self.done:
            return [], False
        stage, ready, cursor = self.observe(rom, live, frames, ranges)
        rng = rom.u32(rom.sym["gRngValue"])
        sig = (stage, cursor)
        if self.origin is None:
            if stage != "menu" or not ready:
                return [], False
            self.origin = frames
            self.record_disabled = bool(rom.frontier_facts()["recordDisabled"])
            if not plan_applies(self.variant, self.record_disabled):
                self.done, self.applies = True, False
                return [], False
        if frames - self.origin > CAP:
            raise RuntimeError(f"goon variant {self.variant}: no end in {CAP} frames (plan left {self.queue[:2]}; presses {self.presses}; stage {stage} ready {ready} cursor {cursor})")
        w = self.waiting
        if w is not None:
            changed = sig != w["sig"]
            w["seen"] = w.get("seen", 0) + 1
            if not changed and w["seen"] < IGNORED_WAIT:
                return [], True
            # the press has had its effect (or was ignored): the next step waits for its own screen to take input
            w["taken"] = changed
            if frames - w["frame"] < 2:
                return [], True  # a key held across two frames is one JOY_NEW edge: the next press follows a released frame
        if not self.queue:
            # the last A took effect once the menu is gone
            if w is not None and w["sig"] != sig and stage != "menu":
                self.done = True
                self._close(w, None, frames, rng)
                self.waiting = None
                return [], True
            return [], True
        nxt = self._peek(cursor)
        if nxt is None:
            return [], True
        want_stage = nxt[1]
        if stage != want_stage or not ready:
            return [], True
        if w is not None:
            self._close(w, frames, frames, rng)
            self.waiting = None
        key = self._take(cursor, nxt)
        self.waiting = {"frame": frames, "stage": want_stage, "key": key, "cursor": cursor, "sig": sig, "rng": rng, "seen": 0}
        return [key], True

    def _peek(self, cursor):
        """The next concrete press (expanding goto / continue from the cursor) without consuming it: ("key", stage, button) or None."""
        while self.queue:
            head = self.queue[0]
            if head[0] == "key":
                return head
            target = 0 if head[0] == "continue" else ITEM_INDEX[head[1]] - (1 if self.record_disabled else 0)
            keys = goto_keys(cursor, target)
            if keys:
                return ("key", "menu", keys[0])
            if head[0] == "continue":
                self.queue[0:1] = [("key", "menu", "A")]
                continue
            self.queue.pop(0)
        return None

    def _take(self, cursor, nxt):
        head = self.queue[0]
        if head[0] == "key":
            self.queue.pop(0)
        return nxt[2]

    def _close(self, w, ready_frame, frames, rng):
        self.presses.append({"stage": w["stage"], "key": w["key"], "frame": w["frame"] - self.origin, "cursorBefore": w["cursor"], "taken": w.get("taken", False),
                             "toNextInput": ready_frame - w["frame"] if ready_frame is not None and w.get("taken") else None,
                             "draws": self.lcg_distance(w["rng"], rng, 4000) if ready_frame is not None and w.get("taken") else None})

    def record(self):
        return {"variant": self.variant, "applies": self.applies, "done": self.done, "recordDisabled": self.record_disabled, "presses": self.presses}
