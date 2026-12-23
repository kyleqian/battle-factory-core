"""Frame catcher: the engine run as anchors and presses (Plan) and the ROM driver's per-frame decisions (Driver), with no emulator
(tools/frame-catcher/README.md; romRun.py runs them on mGBA, tools/test_frame_catcher.py tests them)."""


# Kinds whose cursor value means the same on both sides (checked before each replayed press; a mismatch is logged, never fixed).
SIG_CHECKED = {"battle.action", "battle.fight", "draft.cursor", "draft.menu", "draft.yesno", "swap.menu", "swap.yesno", "swap.pick", "battle.partySub", "battle.party"}
ENGINE_SIG_TO_ROM = {("battle.party", "cancel"): "7"}  # the party menu's CANCEL is slot PARTY_SIZE + 1 (party_menu.c)
PARTY_ORDER = ["0", "1", "2", "7"]
STEER_MAX = 10  # cursor presses at most to bring the ROM's cursor to the engine's before one replayed press
MENU_PRESS_SES = {5, 32}  # SE_SELECT, SE_FAILURE (include/constants/songs.h)
# Menus the ROM opens before the engine's menu is ready (the draft summary is a menu on the ROM from its fade-in, on the engine only once its
# page switch is over): while a free press the engine accepted (menu sound on its frame) is still to be made before such an anchor, the ROM's
# menu is not bound yet and the press is made as a free one inside it.
KEEP_FREE_PRESS_KINDS = {"summary"}


# fct2: the summary's input tasks (tools/audio/romRoundDriver.py summary_input_mode: the ROM's sig of a "summary" menu is the live task's mode).
# Task_HandleInput drops keys while the screen hands over to the move select and back (rpa16), so a press waits for its own task.
SUMMARY_MODE_WAIT = 150  # ROM frames a press waits for its input task before it is made anyway (the pump's own cap is 200)


def summary_mode_of(engine_sig):
    """The summary input task the engine's sig `page:slot:move[:sw]` stands for: "summary" (move "-"), "msel" (a select, `m` or 0-4), "swit" (`:sw`)."""
    parts = str(engine_sig).split(":")
    if len(parts) < 3:
        return None
    return "swit" if len(parts) > 3 and parts[3] == "sw" else "summary" if parts[2] == "-" else "msel"


def rom_sig(kind, engine_sig):
    return ENGINE_SIG_TO_ROM.get((kind, engine_sig), engine_sig)


def steer_button(kind, cur, target):
    """The direction that moves the ROM's cursor of menu `kind` from `cur` toward `target`, or None when there is no model for it."""
    try:
        c, t = int(cur), int(target)
    except (TypeError, ValueError):
        return None
    if kind in ("battle.action", "battle.fight"):  # 2x2: bit 0 the column, bit 1 the row
        if (c & 1) != (t & 1):
            return "RIGHT" if t & 1 else "LEFT"
        return ("DOWN" if t & 2 else "UP") if (c & 2) != (t & 2) else None
    if kind == "draft.cursor":  # six balls in a ring
        return None if c == t else ("RIGHT" if (t - c) % 6 <= 3 else "LEFT")
    if kind == "battle.party":
        if str(c) not in PARTY_ORDER or str(t) not in PARTY_ORDER:
            return None
        ci, ti = PARTY_ORDER.index(str(c)), PARTY_ORDER.index(str(t))
        return None if ci == ti else ("DOWN" if ti > ci else "UP")
    if kind in ("draft.menu", "draft.yesno", "field.multichoice", "field.yesno", "swap.menu", "swap.yesno", "battle.partySub"):
        return None if c == t else ("DOWN" if t > c else "UP")
    return None


def lcg(x):
    return (x * 0x41C64E6D + 0x6073) & 0xFFFFFFFF


def lcg_back(x):
    return ((x - 0x6073) * 0xEEB9EB65) & 0xFFFFFFFF  # 0xEEB9EB65 = inverse of 0x41C64E6D mod 2^32


def m4a_restarted(pre, post, players, info_size=0x40, track_size=0x50):
    """True when a song was started again on this frame though the m4a RAM looks unchanged: a sound restarted on every frame
    (AnimTask_Rollout_Step's PlaySE12WithPanning(SE_M_HEADBUTT) on 10 frames in a row, battle_anim_rock.c:638-651) ends each frame in
    the same just-started state, which the hybrid stepping's signature cannot tell from a frame without sound calls, so the ROM side
    logged one SE_M_HEADBUTT where the ROM plays ten. A live track of an unpaused player always moves something in a frame (the clock
    and the track's wait / cmdPtr on a tick, tempoC between ticks); a player whose clock, tempo counters and tracks did not change at
    all while a track still EXISTs was restarted. `pre` / `post`: (address, length) -> bytes readers of the frame's start and end
    (soundEventProbe.py restarted_every_frame is the same test)."""
    for addr in players:
        info0, info1 = pre(addr, info_size), post(addr, info_size)
        # clock (0x0C), tempoD / tempoU / tempoI / tempoC (0x1C-0x23); MUSICPLAYER_STATUS_PAUSE in status (0x04)
        if info0[0xC:0x10] != info1[0xC:0x10] or info0[0x1C:0x24] != info1[0x1C:0x24] or int.from_bytes(info1[4:8], "little") & 0x80000000:
            continue
        tracks = int.from_bytes(info1[0x2C:0x30], "little")
        if not 0x3000000 <= tracks < 0x3008000 - track_size * 16:
            continue
        n = min(info1[8], 16) * track_size
        t0, t1 = pre(tracks, n), post(tracks, n)
        if t0 == t1 and any(t1[i] & 0x80 for i in range(0, n, track_size)):  # MPT_FLG_EXIST
            return True
    return False


# fcs14: a D-pad direction the engine's move menu was held on for more than HOLD_MIN frames is replayed as the same hold (btn1: more than
# 59 ticks backs out like B), not as a 3-frame tap; HOLD_MAX caps a hold. Only a single direction.
# fcs15: the rental screen's choose-mons cursor ("draft.cursor") and the swap lists ("swap.pick", the player's own and the trainer's) are hold
# kinds too (a held LEFT / RIGHT / UP / DOWN repeats at 40 then 5 on the ROM and the engine, with rpa1b / rpa4b's lag frames): their hold effect
# records the engine's cursor steps (`steps`: [frames from the press, cursor]) and the driver logs the ROM's, so the repeat frames are compared.
# `L` may be held with the direction (btn1: a held L breaks the repeat): the press is `lCarry` when L was already held before the direction
# (a new L is an A press, which these lists act on at once), and the earlier press that started that L is `stickyL` (the driver keeps L down
# from it until the carried hold is over, whatever menus open in between).
HOLD_KINDS, HOLD_BUTTONS, HOLD_MIN, HOLD_MAX = {"battle.fight", "draft.cursor", "swap.pick"}, {"UP", "DOWN", "LEFT", "RIGHT"}, 8, 150
LIST_KINDS = {"draft.cursor", "swap.pick"}
STICKY_L_MIN, STICKY_L_SLACK = 12, 45  # an L run longer than this past its press is carried; the ROM's sticky L ends this many frames after the engine's would


def hold_dir(b):
    """The single D-pad direction of a button set string (alone, or with L), else None."""
    parts = [x for x in (b or "").split("+") if x]
    dirs = [x for x in parts if x in HOLD_BUTTONS]
    return dirs[0] if len(dirs) == 1 and all(x in HOLD_BUTTONS or x == "L" for x in parts) else None


def new_buttons(before, now):
    """The buttons that start being pressed at `now` (the game reads JOY_NEW): a chord like LEFT+DOWN after LEFT is a DOWN press."""
    b = set(before.split("+")) if before else set()
    fresh = [x for x in now.split("+") if x and x not in b] if now else []
    return "+".join(fresh) if fresh else now


def l_run(held, onset, n, b):
    """fcs15: how many frames L stays held from `onset` when the press `b` (a set string with L) starts a carried L (the L runs on well past
    the press, into a later hold: `lCarry`), else 0."""
    if "L" not in b.split("+"):
        return 0
    run = 1
    while onset + run <= n and "L" in held[onset + run].split("+"):
        run += 1
    same = 1
    while onset + same <= n and held[onset + same] == b:
        same += 1
    return run if run > STICKY_L_MIN and run > same + 1 else 0


class Plan:
    """The engine run as menus ("anchors") and the presses between them.

    anchor: a run of frames in which the engine waits at one menu kind. Its `effects` are the frames whose (kind, cursor) differ from the
    frame before, with the buttons held then (the press that moved the cursor or left the menu); `offset` counts from the anchor's first frame.
    An effect with `still` is a press that changed nothing but played a sound on its frame (B in the forced party menu: SE_FAILURE,
    party_menu.c:1382-1384): the ROM gets it once, with no effect to wait for.
    free presses: the press starts outside every menu, with `offset` counted from the end of the anchor before them (or from frame 0)."""

    def __init__(self, eng):
        n = eng["frames"]
        kind, sig, held = [None] * (n + 2), [None] * (n + 2), [""] * (n + 2)
        changes = eng["menus"]
        for j, (f, k, g) in enumerate(changes):
            end = changes[j + 1][0] if j + 1 < len(changes) else n + 1
            for x in range(f, min(end, n + 1)):
                kind[x], sig[x] = k, g
        bch = eng["buttons"]
        for j, (f, b) in enumerate(bch):
            end = bch[j + 1][0] if j + 1 < len(bch) else n + 1
            for x in range(f, min(end, n + 1)):
                held[x] = b
        self.n = n
        # menu sounds of a press (SE_SELECT, SE_FAILURE): another sound that happens to start on a press frame is no reason to press
        sound_frames = {f for f, ev in eng.get("sounds", []) if ev.get("kind") in ("se", "direct") and ev.get("id") in MENU_PRESS_SES}
        self.anchors, self.free = [], {}  # free[k] = presses after anchor k-1 (k = 0: from frame 0)
        # from frame 0, the mount's picture: a draft cursor there whose A is on frame 1 (the test player can press at once) is the
        # round's first anchor; started at frame 1, the plan dropped it, the ROM never rented that Pokemon and stopped in the draft
        # (seed 15, Scene OFF: "anchors-skipped draft.menu", then stuck at the third rental)
        f = 0
        gap_start, gap_index, frees = 0, 0, []
        while f <= n:
            if kind[f] is None:
                if held[f] and (f == 0 or held[f] != held[f - 1]):
                    length = 1
                    while f + length <= n and held[f + length] == held[f]:
                        length += 1
                    free = {"offset": f - gap_start, "buttons": new_buttons(held[f - 1], held[f]), "frames": min(length, 30), "engineFrame": f,
                            "accepted": f in sound_frames or f + 1 in sound_frames}
                    sticky = l_run(held, f, n, held[f])
                    if sticky:
                        free["stickyL"] = sticky
                    frees.append(free)
                f += 1
                continue
            self.free[gap_index] = frees
            start, k = f, kind[f]
            effects = []
            while f <= n and kind[f] == k:
                f += 1
            end = f - 1
            for x in range(start + 1, min(end + 2, n + 1)):
                if (kind[x], sig[x]) != (kind[x - 1], sig[x - 1]):
                    b = held[x]
                    back = x
                    while not b and back > start and x - back < 4:
                        back -= 1
                        b = held[back]
                    # the onset of that press: the first frame of the run of `b` that ends at or after back
                    onset = back
                    while onset > start and held[onset - 1] == b:
                        onset -= 1
                    eff = {"offset": onset - start, "engineFrame": x, "buttons": new_buttons(held[onset - 1], b), "from": sig[x - 1], "to": [kind[x], sig[x]], "leaves": kind[x] != k}
                    run = 1
                    while onset + run <= n and held[onset + run] == b:
                        run += 1
                    if k in HOLD_KINDS and hold_dir(b) and run > HOLD_MIN:
                        eff["frames"] = min(run, HOLD_MAX)
                        eff["steps"] = [] if eff["leaves"] else [[x - onset, sig[x]]]
                        if "L" in held[onset - 1].split("+"):
                            eff["lCarry"] = True
                        prev = effects[-1] if effects else None
                        if prev is not None and prev.get("frames") and prev["offset"] == eff["offset"] and prev["buttons"] == eff["buttons"]:
                            if eff["leaves"]:
                                prev["then"] = {"to": eff["to"], "leaves": eff["leaves"], "engineFrame": x}  # the same hold's later effect (the B-close at tick 60)
                            else:
                                prev["steps"].append([x - onset, sig[x]])  # a later cursor step of the same held key (the repeat)
                            continue
                    sticky = 0 if eff.get("frames") else l_run(held, onset, n, b)
                    if sticky:
                        eff["stickyL"] = sticky
                    effects.append(eff)
                elif x <= end and x in sound_frames and set(held[x].split("+")) - set(held[x - 1].split("+")) - {""}:
                    effects.append({"offset": x - start, "engineFrame": x, "buttons": new_buttons(held[x - 1], held[x]), "from": sig[x], "to": [kind[x], sig[x]], "leaves": False, "still": True})
            # a press whose effect shows a frame or more after its sound is that effect, not a sound-only press as well
            onsets = {e["offset"] for e in effects if not e.get("still")}
            effects = sorted((e for e in effects if not (e.get("still") and e["offset"] in onsets)), key=lambda e: e["offset"])
            self.anchors.append({"kind": k, "start": start, "end": end, "sig": sig[start], "effects": effects})
            gap_index = len(self.anchors)
            gap_start, frees = end + 1, []
        self.free[gap_index] = frees
        self.tail = n - (self.anchors[-1]["end"] if self.anchors else 0)


class Driver:
    TAP = 3          # frames a replayed menu press is held
    RETRY = 8        # frames to wait for a replayed menu press to show its effect before pressing again
    RETRIES = 6
    RESCUE_AFTER = 240  # frames past the engine's own gap length before an unplanned A at a ROM text wait

    def __init__(self, plan, note):
        self.p, self.note = plan, note
        self.ai = 0                 # next engine anchor to bind
        self.bound = None           # {anchor, start, next effect index, pressed frame, tries}
        self.gap_start = 0          # ROM frame the current gap started (end of the last ROM menu)
        self.gap_index = 0
        self.free_i = 0
        self.hold = []              # (buttons, frames left)
        self.prev_menu = None
        self.binds = []
        self.stop_reason = None
        self.just_answered = None
        self.rescues = 0
        self.last_press = 0
        self.done_frame = None
        self._unplanned = None
        self.steer_frames = []
        self.hold_free = False
        self.peeking = False
        # [ROM frame, engine frame of the press replayed | "steer" | "rescue"] for every press the driver starts (tdr1: the timing report
        # tells a text box press the ROM took from the same press of ours from a later or an earlier one)
        self.replays = []
        self.sticky = None          # fcs15: {"until": ROM frame, "from": ROM frame}: L is held with every press until then (a carried L, see HOLD_KINDS)
        self.track = None           # fcs15: the list hold being watched (the ROM's cursor steps during it)
        self.holds = []             # fcs15: one record per finished list hold: the engine's cursor steps and the ROM's, and whether they agree

    def press(self, buttons, frames, f, free=False, src=None):
        self.hold = [buttons.split("+") if buttons else [], frames]
        self.hold_free = free
        self.last_press = f
        if src is not None:
            self.replays.append([f, src])

    def step(self, f, menu, rom):
        """The buttons held on ROM frame `f` (None: the engine's trace is over)."""
        self.track_hold(f, menu)
        b = self._step(f, menu, rom)
        if b is None or self.sticky is None:
            return b
        if f > self.sticky["until"]:
            self.note("sticky-l-expired", since=self.sticky["from"])
            self.sticky = None
            return b
        return b if "L" in b else list(b) + ["L"]

    def start_press(self, f, menu, a, e, index):
        """fcs15: what a replayed press starts besides its keys: a carried L (kept down until the carried hold is over) and the watch of a list hold."""
        if e.get("stickyL"):
            self.sticky = {"until": f + e["stickyL"] + STICKY_L_SLACK, "from": f}
        if e.get("frames") and a["kind"] in LIST_KINDS and e.get("steps") is not None:
            lag = self.sticky is not None
            if e.get("lCarry"):
                if lag:
                    self.sticky["until"] = min(self.sticky["until"], f + e["frames"] - 1)
                else:
                    self.note("hold-l-carry-missing", anchor=index, kind=a["kind"], engineFrame=e["engineFrame"])
            self.track = {"index": index, "kind": a["kind"], "start": f, "frames": e["frames"], "engine": e["steps"], "rom": [], "last": menu[1],
                          "buttons": e["buttons"], "lCarry": bool(e.get("lCarry")), "lOnRom": lag, "engineFrame": e["engineFrame"]}

    def track_hold(self, f, menu):
        t = self.track
        if t is None or f <= t["start"]:
            return
        other = menu is not None and menu[0] != t["kind"]
        if not other and f - t["start"] <= t["frames"] + 2:
            if menu is not None and menu[1] != t["last"]:
                t["rom"].append([f - t["start"], menu[1]])
                t["last"] = menu[1]
            return
        self.track = None
        eng, rom = t["engine"], t["rom"]
        shape = lambda steps: ([x[1] for x in steps], [steps[i][0] - steps[i - 1][0] for i in range(1, len(steps))])
        same = shape(eng) == shape(rom)
        rec = {"anchor": t["index"], "kind": t["kind"], "buttons": t["buttons"], "lCarry": t["lCarry"], "lOnRom": t["lOnRom"], "frames": t["frames"],
               "engineFrame": t["engineFrame"], "romFrame": t["start"], "engine": eng, "rom": rom, "same": same, "ended": "kind" if other else "frames"}
        self.holds.append(rec)
        if not same:
            self.note("hold-steps-differ", anchor=t["index"], kind=t["kind"], buttons=t["buttons"], lCarry=t["lCarry"], lOnRom=t["lOnRom"], frames=t["frames"],
                      engineFrame=t["engineFrame"], engine=eng, rom=rom)

    def _step(self, f, menu, rom):
        if menu is not None and self.summary_peek(f, menu[0]):
            if not self.peeking:
                self.note("summary-peek", anchor=self.ai, kind=menu[0], pending=[e["engineFrame"] for e in self.p.free.get(self.gap_index, [])[self.free_i:] if e.get("accepted")])
            self.peeking, menu = True, None
        else:
            self.peeking = False
        kind = None if menu is None else menu[0]
        prev_kind = None if self.prev_menu is None else self.prev_menu[0]
        if kind != prev_kind:
            if self.bound is not None:
                left = self.bound["anchor"]["effects"][self.bound["i"]:]
                if left and not (len(left) == 1 and (left[0]["leaves"] or (left[0].get("then") or {}).get("leaves")) and self.bound.get("pressed") is not None):
                    self.note("anchor-left-early", anchor=self.bound["index"], kind=self.bound["anchor"]["kind"], unplayed=len(left))
                self.bound = None
                self.gap_start, self.gap_index, self.free_i = f, self.ai, 0
            if kind is not None:
                # a press still held from between the menus must not reach the menu that just opened (the ROM got here sooner)
                if self.hold and self.hold_free:
                    self.hold = [[], 1]  # release now, one empty frame
                self.bind(f, kind, menu[1])
        self.prev_menu = menu
        if self.hold and self.hold[1] > 0:
            self.hold[1] -= 1
            return self.hold[0]
        if self.hold:
            self.hold = []
            return []  # one released frame between presses
        if self.ai >= len(self.p.anchors) and self.bound is None:
            if self.done_frame is None:
                self.done_frame = f
            if f - self.done_frame >= self.p.tail:
                self.stop_reason = "engine-trace-end"
                return None
        if kind is not None and self.bound is not None:
            return self.menu_step(f, menu, rom)
        if kind is not None:
            # an unplanned ROM menu waits (logged at bind); the rescue below never presses at a menu
            if f - self.last_press > 1500 and f - self.unplanned_since(f) > 1500:
                self.stop_reason = "stuck-at-unplanned-menu"
                return None
            return []
        return self.free_step(f)

    def unplanned_since(self, f):
        if self._unplanned is None:
            self._unplanned = f
        return self._unplanned

    def bind(self, f, kind, sig):
        self._unplanned = None
        for j in range(self.ai, min(self.ai + 4, len(self.p.anchors))):
            if self.p.anchors[j]["kind"] == kind:
                if j > self.ai:
                    self.note("anchors-skipped", skipped=[a["kind"] for a in self.p.anchors[self.ai:j]], engineStart=self.p.anchors[self.ai]["start"])
                a = self.p.anchors[j]
                self.bound = {"anchor": a, "index": j, "start": f, "i": 0, "pressed": None, "tries": 0}
                self.binds.append([j, f, a["start"]])
                self.ai = j + 1
                return
        self.note("unplanned-rom-menu", kind=kind, sig=sig, nextEngine=None if self.ai >= len(self.p.anchors) else [self.p.anchors[self.ai]["kind"], self.p.anchors[self.ai]["start"]])

    def summary_peek(self, f, kind):
        """True while the ROM's `kind` menu is not yet the engine's anchor: the next anchor is of that kind and free presses of the gap before it that
        the engine accepted are still to be made (t8312, fcs1 finding 3). They are made as free presses, at their offsets from the gap start."""
        if self.bound is not None or kind not in KEEP_FREE_PRESS_KINDS or self.ai >= len(self.p.anchors) or self.p.anchors[self.ai]["kind"] != kind:
            return False
        frees = self.p.free.get(self.gap_index, [])[self.free_i:]
        return any(e.get("accepted") and e["offset"] >= f - self.gap_start - 60 for e in frees)

    def menu_step(self, f, menu, rom):
        b = self.bound
        a = b["anchor"]
        if b["i"] >= len(a["effects"]):
            if b["index"] == len(self.p.anchors) - 1 and f - b["start"] >= self.p.n - a["start"]:
                self.stop_reason = "engine-trace-end"  # the trace ends at this menu
                return None
            if f - max(b["start"], self.last_press) > 900:
                self.note("stuck-at-menu", anchor=b["index"], kind=a["kind"])
                self.stop_reason = "stuck-at-menu"
                return None
            return []
        e = a["effects"][b["i"]]
        if b["pressed"] is not None:
            # did the last press show its effect?
            # a list hold that wrapped the cursor round to where it began (4 steps on a 4-slot swap list) changed nothing to look at when it ends: its recorded steps show the effect
            moved = bool(e.get("frames") and self.track is not None and self.track["index"] == b["index"] and self.track["rom"])
            if (menu[0], menu[1]) != (a["kind"], b["sigBefore"]) or moved:
                # a list hold's steps are compared whole by track_hold (hold-steps-differ); the first change seen here can be the previous hold's last step
                if a["kind"] in SIG_CHECKED and not e.get("steps") and menu[0] == a["kind"] and e["to"][0] == a["kind"] and menu[1] != rom_sig(a["kind"], e["to"][1]):
                    self.note("cursor-differs-after-press", anchor=b["index"], kind=a["kind"], rom=menu[1], engine=e["to"][1])
                if e.get("frames") and menu[0] == a["kind"] and (e["leaves"] or (e.get("then") or {}).get("leaves")):
                    self.note("hold-did-not-leave", anchor=b["index"], kind=a["kind"], buttons=e["buttons"], frames=e["frames"], engineFrame=e["engineFrame"])
                b["i"] += 1
                b["pressed"], b["tries"] = None, 0
                return []
            if e.get("frames") and f - b["pressed"] >= e["frames"] + 2:
                # a replayed hold (fcs14) shows nothing on the ROM: not pressed again (a retry would hold it again), the engine's effect is the finding
                self.note("hold-no-effect", anchor=b["index"], kind=a["kind"], buttons=e["buttons"], frames=e["frames"], engineFrame=e["engineFrame"], leaves=e["leaves"] or bool((e.get("then") or {}).get("leaves")))
                b["i"] += 1
                b["pressed"], b["tries"] = None, 0
                return []
            if f - b["pressed"] < self.RETRY:
                return []
            if b["tries"] >= self.RETRIES:
                self.note("press-without-effect", anchor=b["index"], kind=a["kind"], buttons=e["buttons"], engineFrame=e["engineFrame"])
                b["i"] += 1
                b["pressed"], b["tries"] = None, 0
                return []
        elif f - b["start"] < e["offset"]:
            return []
        want_sig = rom_sig(a["kind"], e["from"])
        if a["kind"] in SIG_CHECKED and b["tries"] == 0 and menu[1] != want_sig:
            # the ROM's cursor is elsewhere (a press the ROM took differently): move it to the engine's entry first, one press at a time
            if b.get("steerFor") != b["i"]:
                b["steerFor"], b["steers"] = b["i"], 0
                self.note("cursor-differs-before-press", anchor=b["index"], kind=a["kind"], rom=menu[1], engine=e["from"], engineFrame=e["engineFrame"])
            d = steer_button(a["kind"], menu[1], want_sig)
            if d is not None and b["steers"] < STEER_MAX:
                if f - self.last_press < 6:
                    return []
                b["steers"] += 1
                self.steer_frames.append(f)
                self.press(d, self.TAP, f, src="steer")
                return self.hold[0]
            if d is not None:
                self.note("steer-failed", anchor=b["index"], kind=a["kind"], rom=menu[1], engine=e["from"])
        if a["kind"] == "summary" and b["tries"] == 0 and menu[1] in ("summary", "msel", "swit"):
            want = summary_mode_of(e["from"])
            if want is not None and menu[1] != want:
                b.setdefault("modeWait", {}).setdefault(b["i"], f)
                if f - b["modeWait"][b["i"]] < SUMMARY_MODE_WAIT:
                    return []
                self.note("summary-mode-timeout", anchor=b["index"], rom=menu[1], engine=want, engineFrame=e["engineFrame"])
        if e.get("still") or (not e["leaves"] and (menu[1] == "?" or a["kind"] == "summary")):
            # a press that only plays a sound on the engine, or one whose effect the ROM side cannot read (the summary's move-select
            # cursor: the ROM sig is "?", so opening move select looked like nothing and was pressed six times): made once
            b["i"] += 1
            b["pressed"], b["tries"] = None, 0
            self.press(e["buttons"], self.TAP, f, src=a["start"] + e["offset"])
            return self.hold[0]
        if self.sticky is not None and ({"A", "L"} & set(e["buttons"].split("+"))):
            self.sticky = None  # a carried L still down would make this A / L press (or its retry) no new key: one frame without it
            return []
        b["sigBefore"] = menu[1]
        b["pressed"] = f
        frames = e["frames"] - 1 if e.get("frames") else self.TAP  # (the press frame itself is one more: press() returns on it)
        b["tries"] += 1
        if e["leaves"] and a["kind"] == "field.multichoice" and b["tries"] == 1:
            self.just_answered = "field.multichoice"
        self.press(e["buttons"], frames, f, src=a["start"] + e["offset"])
        self.start_press(f, menu, a, e, b["index"])
        return self.hold[0]

    def free_step(self, f):
        frees = self.p.free.get(self.gap_index, [])
        while self.free_i < len(frees) and (frees[self.free_i]["offset"] < f - self.gap_start - 60 or (self.peeking and not frees[self.free_i].get("accepted"))):
            self.free_i += 1  # too late for this one (the ROM was slower to get here), or one the engine ignored while the ROM's menu is up: drop it
        if self.free_i < len(frees) and f - self.gap_start >= frees[self.free_i]["offset"]:
            e = frees[self.free_i]
            if self.sticky is not None and ({"A", "L"} & set(e["buttons"].split("+"))):
                self.sticky = None  # (as in menu_step)
                return []
            self.free_i += 1
            self.press(e["buttons"], max(1, e["frames"] - 1), f, free=True, src=e["engineFrame"])
            if e.get("stickyL"):
                self.sticky = {"until": f + e["stickyL"] + STICKY_L_SLACK, "from": f}
            return self.hold[0]
        # rescue: the ROM waits somewhere the engine's presses did not reach (a text that waits for A)
        next_start = self.p.anchors[self.ai]["start"] if self.ai < len(self.p.anchors) else self.p.n
        prev_end = self.p.anchors[self.ai - 1]["end"] if self.ai > 0 else 0
        engine_gap = next_start - prev_end
        if self.ai < len(self.p.anchors) and f - self.gap_start > engine_gap + self.RESCUE_AFTER and f - self.last_press > 60:
            self.rescues += 1
            self.note("rescue-a", gapIndex=self.gap_index, romFramesInGap=f - self.gap_start, engineGap=engine_gap)
            self.press("A", 2, f, src="rescue")
            return self.hold[0]
        return []


# ---- round 2 and later (fcr2, docs/fcr2-catcher-round2.md) ----

STAGES = 7  # FRONTIER_STAGES_PER_CHALLENGE


class RoundCounter:
    """The ROM's round, from curChallengeBattleNum alone: it counts 0..6 through a round, is 7 in the Lobby after a won round, and
    InitFactoryChallenge (factory_init, at the save before the next challenge) sets it back to 0. A battle is keyed g = round * 7 + battle
    number on both sides (engineRun.mjs `g`).

    The number read is not always the save's: every battle start moves the save blocks to a new random address and copies them back
    (CB2_InitBattle -> MoveSaveBlocks_ResetHeap, battle_main.c:590, load_save.c:84-120), and a frame boundary inside that copy leaves
    gSaveBlock2Ptr on half-copied memory for a frame or two (seed 23 Scene OFF: 4, then 0 at ROM frame 46445, then 4 again; seed 8
    Scene OFF: 60 at a battle start, which, taken as a higher number, keyed battle 4's set-up wrongly and the ROM played it differently).
    So a new number is taken only when it is the next one (+1, at most 7) and holds for `settle_step` frames, or 0 (a new challenge)
    holding for `settle` frames; anything else is a blip, kept in `blips` (frame index, the number in force, the value read)."""

    def __init__(self, settle=30, settle_step=3):
        self.round, self.last, self.settle, self.settle_step = 0, None, settle, settle_step
        self.pending, self.pending_value = 0, None
        self.blips = []
        self.n = 0

    def update(self, bn):
        """Feed this frame's battle number; True on the frame a new round starts. `self.last` is the number in force."""
        self.n += 1
        if self.last is None:
            self.last = bn
            return False
        if bn == self.last:
            if self.pending:
                self.blips.append((self.n - self.pending, self.last, self.pending_value))
            self.pending, self.pending_value = 0, None
            return False
        if not ((bn == self.last + 1 and bn <= STAGES) or bn == 0):
            self.blips.append((self.n, self.last, bn))
            return False
        if self.pending_value != bn:
            if self.pending:
                self.blips.append((self.n - self.pending, self.last, self.pending_value))
            self.pending, self.pending_value = 0, bn
        self.pending += 1
        if self.pending < (self.settle if bn == 0 else self.settle_step):
            return False
        self.pending, self.pending_value = 0, None
        self.last = bn
        if bn == 0:
            self.round += 1
            return True
        return False

    def g(self, bn=None):
        """The key of the battle in force (the number taken last, not a blip or a number not yet settled)."""
        return self.round * STAGES + self.last


def go_on_roll(bn):
    """A field.multichoice answer that starts a later battle's trainer roll (the GO ON menu): battles 2 to 7 of a round. The Lobby's
    multichoices after a won round (record your last match?, CHALLENGE / INFO / EXIT, the level) run with the battle number still 7."""
    return 0 < bn < STAGES


def deal_traps_wanted(deal, ids_now, frame, rearm_frames=5):
    """Which deal traps a frame is stepped again with, after its fast run (romRun.deal_traps): both ("rentals", "opponent") when the fast
    run changed rentalMons' set ids (factory_generaterentalmons ran in it), the opponent's alone in the next `rearm_frames` frames when the
    rental trap fired but the opponent roll fell past a frame boundary, else none. `deal`: {"rentals": None | {"frame"}, "opponent": None |
    {...}, "idsBefore": [...], "want": {"dealRngBefore"}}; a deal whose opponent trap fired (or was given up) wants nothing."""
    if deal is None or deal.get("opponent") is not None:
        return ()
    if deal.get("rentals") is None:
        if ids_now == deal.get("idsBefore") or deal.get("want", {}).get("dealRngBefore") is None:
            return ()
        return ("rentals", "opponent")
    if frame - deal["rentals"]["frame"] > rearm_frames:
        return ("give-up",)
    return ("opponent",)


def deal_opponent_check(rom_trainer, rom_sets, first):
    """The ROM's first opponent of a new round against the engine's battle record (`first`: trainerId, opponentSetIds): (same, rom, engine)."""
    engine = [first["trainerId"], list(first["opponentSetIds"])]
    rom = [rom_trainer, list(rom_sets)]
    return rom == engine, rom, engine


def deal_own_order_check(rom_order, first, rom_rng_at_entry, engine_rng):
    """fop1 (docs/fop1-first-opponent-order.md): what the ROM's own order rolls (probe_deal_opponent: the deal with only the engine's
    deal cursor written; `rom_order`: {"trainer", "sets"} or None) against the engine's first opponent, and whether the ROM reached
    GenerateOpponentMons at the cursor the engine rolled him from. {"romOwnOrderSame", "romCursorIsEngines"}; None where unknown."""
    same = None
    if rom_order is not None and first is not None:
        same = [rom_order["trainer"], list(rom_order["sets"])] == [first["trainerId"], list(first["opponentSetIds"])]
    cursor = None if rom_rng_at_entry is None or engine_rng is None else rom_rng_at_entry == engine_rng
    return {"romOwnOrderSame": same, "romCursorIsEngines": cursor}


def brain_trap_wanted(brain, enemy_now, frame):
    """The Factory Head's party trap (romRun.brain_traps): armed on the first frame whose fast run changed gEnemyParty's first record
    (FillFactoryTrainerParty zeroes it, then FillFactoryBrainParty builds the three), kept armed until it fires. Returns (arm now?, armed?).
    `brain`: {"armedAt": None | frame, "fired": None | {...}, "enemyBefore": bytes}."""
    if brain is None or brain.get("fired") is not None:
        return False, False
    if brain.get("armedAt") is None:
        if enemy_now == brain.get("enemyBefore"):
            return False, False
        return True, True
    return False, True


# FillFactoryBrainParty runs for about 30 ROM frames: each Pokemon's set and personality draws fall in one frame, then building it takes
# about 10 frames (hdt1's Random() logs: 28 to 31 frames from the entry to the return; the ROM receipts
# tools/probe/receipts/noland-brain-party-{silver,gold}.json, fillEntry -> fillReturn: 28 and 26). The trap holds the VBlank undo from
# the function's entry until its return (docs/hdt1-factory-head-team.md); this is only a guard for a return never seen.
BRAIN_BUILD_TIMEOUT = 300


def brain_build_state(brain, frame, timeout=BRAIN_BUILD_TIMEOUT):
    """Where the Factory Head's party build is (romRun.brain_traps): None before FillFactoryBrainParty's entry was trapped, "building"
    from its entry until its return address is reached, "returned" after that, "timeout" when it has not returned `timeout` frames after
    the entry. The overworld VBlank's Random() is undone over the whole "building" stretch. Before hdt1 the undo (and the party record)
    stopped 20 frames after the entry, in the middle of the build, and the Head's later Pokemon were built from a shifted stream.
    `brain`: {"fired": None | {"frame"}, "returned": None | {"frame"}}."""
    if brain is None or brain.get("fired") is None:
        return None
    if brain.get("returned") is not None:
        return "returned"
    if frame - brain["fired"]["frame"] > timeout:
        return "timeout"
    return "building"


def brain_build_draws(draws, engine_rng):
    """The Random() calls logged while the Head's party was built (romRun.brain_traps; each [frame, caller, gRngValue before the call],
    caller "vblank" for VBlankIntr's own draw, which the trap undoes) against the engine's stream: the build's own draws (every other
    caller) must start at the engine's cursor and follow one another back to back, as the engine draws the Head's three
    (generateFactoryBrainOpponent). Returns {"buildDraws", "vblankDraws", "callers", "chainIsEngines", "firstBreak"}; firstBreak is the
    index (among the build's own draws) of the first one that is not the next value of the engine's stream, or None."""
    callers, build, vblank = {}, 0, 0
    want, first_break = engine_rng, None
    for _frame, caller, before in draws:
        callers[caller] = callers.get(caller, 0) + 1
        if caller == "vblank":
            vblank += 1
            continue
        if first_break is None and before != want:
            first_break = build
        want = lcg(before)
        build += 1
    return {"buildDraws": build, "vblankDraws": vblank, "callers": callers,
            "chainIsEngines": None if engine_rng is None else (first_break is None and build > 0), "firstBreak": first_break}


def brain_engine_rentals(battles, g):
    """The six set ids the engine's Head party build refuses (nextSavedRentalRecords at the swap's resolution, docs/parity-mac/
    brain-party-after-swap.md): the player's three as the Head battle starts them and the beaten trainer's three (battle g - 1). On the
    ROM these are frontier.rentalMons[0..5] at FillFactoryBrainParty (battle_factory.c:786-792). None when the engine run lacks them."""
    head, beaten = battles.get(g), battles.get(g - 1)
    if head is None or beaten is None or not head.get("playerParty"):
        return None
    return [m["setId"] for m in head["playerParty"]] + list(beaten["opponentSetIds"])
