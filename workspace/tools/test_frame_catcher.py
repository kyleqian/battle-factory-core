#!/usr/bin/env python3
"""Emulator-free tests for the frame catcher's plan, ROM driver and Pokemon records (tools/frame-catcher/plan.py, mons.py; run: python3 -m
unittest tools.test_frame_catcher)."""

from __future__ import annotations

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent / "frame-catcher"))

import plan as fc  # noqa: E402
import mons  # noqa: E402
import verdicts  # noqa: E402
import struct  # noqa: E402


def engine(frames, menus, buttons):
    return {"frames": frames, "menus": menus, "buttons": buttons}


class Helpers(unittest.TestCase):
    def test_new_buttons_is_the_press_that_starts(self):
        self.assertEqual(fc.new_buttons("LEFT", "LEFT+DOWN"), "DOWN")
        self.assertEqual(fc.new_buttons("", "A"), "A")
        self.assertEqual(fc.new_buttons("A", "A"), "A")  # a held button (key repeat): the held set

    def test_lcg_back_inverts_lcg(self):
        for x in (0, 1, 0xDEADBEEF, 936957621):
            self.assertEqual(fc.lcg_back(fc.lcg(x)), x)

    def test_steering(self):
        self.assertEqual(fc.steer_button("battle.action", "0", "3"), "RIGHT")
        self.assertEqual(fc.steer_button("battle.action", "1", "3"), "DOWN")
        self.assertIsNone(fc.steer_button("battle.action", "3", "3"))
        self.assertEqual(fc.steer_button("draft.cursor", "0", "5"), "LEFT")
        self.assertEqual(fc.steer_button("battle.party", "2", "7"), "DOWN")
        self.assertEqual(fc.steer_button("battle.party", "7", "0"), "UP")
        self.assertIsNone(fc.steer_button("summary", "x", "y"))
        self.assertEqual(fc.rom_sig("battle.party", "cancel"), "7")


class PlanTest(unittest.TestCase):
    def setUp(self):
        # action menu frames 10-19 (cursor 0, then 2 after DOWN at 14), A at 18 leaves it; free A at 30; fight menu 40-49, A at 45
        self.eng = engine(60,
                          [[0, None, None], [10, "battle.action", "0"], [15, "battle.action", "2"], [19, None, None],
                           [40, "battle.fight", "0"], [46, None, None]],
                          [[14, "DOWN"], [16, ""], [18, "A"], [20, ""], [30, "A"], [32, ""], [45, "A"], [47, ""]])

    def test_anchors_and_effects(self):
        p = fc.Plan(self.eng)
        self.assertEqual([a["kind"] for a in p.anchors], ["battle.action", "battle.fight"])
        a = p.anchors[0]
        self.assertEqual((a["start"], a["end"], a["sig"]), (10, 18, "0"))
        self.assertEqual([(e["offset"], e["buttons"], e["from"], e["to"], e["leaves"]) for e in a["effects"]],
                         [(4, "DOWN", "0", ["battle.action", "2"], False), (8, "A", "2", [None, None], True)])
        self.assertEqual([(f["offset"], f["buttons"]) for f in p.free[1]], [(11, "A")])  # after the action menu's end (frame 19)
        self.assertEqual(p.tail, 60 - 45)


    def test_a_menu_on_the_mount_frame_is_an_anchor(self):
        # the draft cursor is up on frame 0 and the A on frame 1 opens the menu: that press is the first anchor's effect
        eng = engine(40, [[0, "draft.cursor", "0"], [1, "draft.menu", "0"], [20, "draft.cursor", "0"]], [[1, "A"], [2, ""], [20, "A"], [21, ""]])
        p = fc.Plan(eng)
        self.assertEqual([(a["kind"], a["start"]) for a in p.anchors], [("draft.cursor", 0), ("draft.menu", 1), ("draft.cursor", 20)])
        self.assertEqual([(e["offset"], e["buttons"], e["leaves"]) for e in p.anchors[0]["effects"]], [(1, "A", True)])


class DriverTest(unittest.TestCase):
    def run_driver(self, eng, rom_menu_at, frames=80):
        """rom_menu_at(frame, pressed buttons so far) -> (kind, sig) | None. Returns the presses per frame."""
        notes = []
        d = fc.Driver(fc.Plan(eng), lambda what, **kw: notes.append((what, kw)))
        presses, menu = [], rom_menu_at(0, [])
        for f in range(frames):
            b = d.step(f, menu, None)
            if b is None:
                break
            presses.append(b)
            menu = rom_menu_at(f + 1, presses)
        return presses, notes, d

    def test_replays_menu_presses_at_their_offsets_and_free_presses_between(self):
        eng = engine(40, [[0, None, None], [10, "battle.action", "0"], [15, "battle.action", "2"], [19, None, None]],
                     [[14, "DOWN"], [16, ""], [18, "A"], [20, ""], [30, "A"], [32, ""]])

        def rom(f, presses):
            # the ROM's menu opens 5 frames later than the engine's; DOWN moves the cursor, A closes the menu
            if f < 15:
                return None
            pressed = ["+".join(p) for p in presses]
            if "A" in pressed[15:]:
                return None
            return ("battle.action", "2" if "DOWN" in pressed[15:] else "0")
        presses, notes, d = self.run_driver(eng, rom)
        first_down = next(i for i, p in enumerate(presses) if p == ["DOWN"])
        first_a = next(i for i, p in enumerate(presses) if p == ["A"])
        self.assertEqual(first_down, 15 + 4)
        self.assertGreaterEqual(first_a, 15 + 8)
        # the free A after the menu: 11 frames after the ROM's menu closed
        closed = first_a + 1
        self.assertIn(["A"], presses[closed + 1:])
        self.assertEqual(d.ai, 1)
        self.assertFalse([n for n in notes if n[0] == "cursor-differs-before-press"])
        # tdr1: every press started is logged with the engine press it replays (the engine's onset frame), for the timing report: the
        # free A 11 frames after the menu (ours: menu over at 19, A at 30; the ROM's menu over at 26, A at 37)
        self.assertEqual(d.replays, [[first_down, 14], [first_a, 18], [closed + 11, 30]])

    def test_steers_a_cursor_that_is_elsewhere_before_the_choice(self):
        eng = engine(30, [[0, None, None], [5, "battle.party", "0"], [8, "battle.party", "1"], [10, "battle.party", "2"],
                          [12, "battle.party", "cancel"], [14, None, None]],
                     [[7, "DOWN"], [8, ""], [9, "DOWN"], [10, ""], [11, "DOWN"], [12, ""], [13, "A"], [14, ""]])
        state = {"slot": 1, "open": True, "last": []}  # the ROM's cursor starts one slot down

        def rom(f, presses):
            if not state["open"] or f < 5:
                return None if not state["open"] else None
            p = presses[-1] if presses else []
            if p != state["last"] and p:
                if p == ["DOWN"]:
                    state["slot"] = {0: 1, 1: 2, 2: 7, 7: 0}[state["slot"]]
                elif p == ["UP"]:
                    state["slot"] = {0: 7, 1: 0, 2: 1, 7: 2}[state["slot"]]
                elif p == ["A"]:
                    state["open"] = False
                    state["chosen"] = state["slot"]
                    return None
            state["last"] = p
            return ("battle.party", str(state["slot"]))
        presses, notes, d = self.run_driver(eng, rom, 200)
        self.assertEqual(state.get("chosen"), 7)  # A on CANCEL, as the engine did
        self.assertTrue([n for n in notes if n[0] == "cursor-differs-before-press"])
        self.assertTrue(d.steer_frames)

    def test_no_free_press_at_an_unplanned_rom_menu(self):
        eng = engine(40, [[0, None, None]], [[5, "A"], [7, ""], [20, "A"], [22, ""]])
        presses, notes, d = self.run_driver(eng, lambda f, p: ("field.yesno", "0") if f >= 3 else None, 40)
        self.assertFalse([p for p in presses[3:] if p])
        self.assertTrue([n for n in notes if n[0] == "unplanned-rom-menu"])

    def test_a_sound_only_press_in_a_menu_is_made_once(self):
        # the forced party menu 10-29: RIGHT at 14 moves the cursor; B at 20 changes nothing and plays SE_FAILURE (party_menu.c:1382-1384);
        # A at 26 leaves. Without the sound the B would not be in the plan (the ROM never got it and played no SE_FAILURE).
        eng = engine(40, [[0, None, None], [10, "battle.party", "0"], [15, "battle.party", "1"], [27, None, None]],
                     [[14, "RIGHT"], [16, ""], [20, "B"], [22, ""], [26, "A"], [28, ""]])
        eng["sounds"] = [[15, {"kind": "se", "id": 5}], [20, {"kind": "se", "id": 32}], [27, {"kind": "se", "id": 5}]]
        a = fc.Plan(eng).anchors[0]
        self.assertEqual([(e["offset"], e["buttons"], e.get("still", False)) for e in a["effects"]],
                         [(4, "RIGHT", False), (10, "B", True), (16, "A", False)])
        self.assertEqual([e["buttons"] for e in fc.Plan({**eng, "sounds": []}).anchors[0]["effects"]], ["RIGHT", "A"])
        state = {"slot": 0, "open": True, "last": [], "b": 0}

        def rom(f, presses):
            if not state["open"] or f < 10:
                return None
            p = presses[-1] if presses else []
            if p != state["last"] and p:
                if p == ["RIGHT"]:
                    state["slot"] = 1
                elif p == ["B"]:
                    state["b"] += 1
                elif p == ["A"]:
                    state["open"] = False
                    return None
            state["last"] = p
            return ("battle.party", str(state["slot"]))
        presses, notes, d = self.run_driver(eng, rom, 80)
        self.assertEqual(state["b"], 1)  # pressed once, not retried for an effect it cannot have
        self.assertFalse(state["open"])
        self.assertFalse([n for n in notes if n[0] in ("press-without-effect", "anchor-left-early")])


class HeldDpadTest(unittest.TestCase):
    """fcs14 / btn1: a D-pad direction held in the engine's move menu (more than 59 ticks backs out like B) is replayed as the same hold."""

    def eng(self, hold, leaves):
        # move menu from frame 10, DOWN held from 14 for `hold` frames (the cursor moves at 15); with `leaves` the menu closes on the last tick
        end = 14 + hold
        menus = [[0, None, None], [10, "battle.fight", "0"], [15, "battle.fight", "2"]] + ([[end, "battle.action", "0"]] if leaves else [])
        return engine(end + 40, menus, [[14, "DOWN"], [end, ""]])

    def test_plan_makes_one_hold_effect_with_the_close_behind_it(self):
        e = fc.Plan(self.eng(60, True)).anchors[0]["effects"]
        self.assertEqual([(x["offset"], x["buttons"], x["frames"], x["leaves"]) for x in e], [(4, "DOWN", 60, False)])
        self.assertEqual(e[0]["then"]["leaves"], True)
        short = fc.Plan(self.eng(40, False)).anchors[0]["effects"]
        self.assertEqual([(x["buttons"], x["frames"], "then" in x) for x in short], [("DOWN", 40, False)])

    def test_a_tap_and_other_menus_stay_3_frame_taps(self):
        e = fc.Plan(engine(40, [[0, None, None], [10, "battle.fight", "0"], [15, "battle.fight", "2"], [30, None, None]], [[14, "DOWN"], [16, ""], [29, "A"], [31, ""]])).anchors[0]["effects"]
        self.assertEqual([("frames" in x) for x in e], [False, False])
        e = fc.Plan(engine(100, [[0, None, None], [10, "battle.action", "0"], [15, "battle.action", "2"]], [[14, "DOWN"], [74, ""]])).anchors[0]["effects"]
        self.assertEqual([("frames" in x) for x in e], [False])  # (only the move menu)

    def drive(self, eng, leave_at):
        notes = []
        d = fc.Driver(fc.Plan(eng), lambda what, **kw: notes.append((what, kw)))
        presses, ticks, cursor = [], 0, "0"
        for f in range(200):
            menu = ("battle.fight", cursor) if 10 <= f and (leave_at is None or ticks <= leave_at) else None
            b = d.step(f, menu, None)
            if b is None:
                break
            presses.append(b)
            if menu is not None and b == ["DOWN"]:
                cursor, ticks = "2", ticks + 1
        return presses, notes

    def test_driver_holds_it_and_notes_a_rom_that_does_not_close(self):
        presses, notes = self.drive(self.eng(60, True), 59)
        self.assertEqual(sum(1 for p in presses if p == ["DOWN"]), 60)
        self.assertFalse([n for n in notes if n[0] in ("hold-did-not-leave", "hold-no-effect", "anchor-left-early")])
        presses, notes = self.drive(self.eng(60, True), None)  # the ROM menu stays open
        self.assertEqual(sum(1 for p in presses if p == ["DOWN"]), 60)  # held once, not retried
        self.assertEqual([n[0] for n in notes if n[0].startswith("hold-")], ["hold-did-not-leave"])


class HeldListTest(unittest.TestCase):
    """fcs15 / rpa1 / btn1: a D-pad direction held on the draft / swap lists is replayed as the same hold, the ROM's cursor steps are recorded
    against the engine's, and an L carried into the hold (btn1: a held L breaks the repeat) is held on the ROM too."""

    STEPS = [(15, "5"), (55, "4"), (60, "3"), (65, "2")]  # LEFT from 14 for 100 frames: a step at once, the repeat at 40 and then every 5

    def eng(self, kind="draft.cursor", held=("LEFT", "L"), steps=None, hold=100):
        steps = self.STEPS if steps is None else steps
        menus = [[0, None, None], [10, kind, "0"]] + [[f, kind, sig] for f, sig in steps] + [[14 + hold + 30, None, None]]
        keys = [[14, "+".join(held)], [14 + hold, ""]]
        return engine(14 + hold + 60, menus, keys)

    def test_plan_makes_one_hold_effect_with_the_steps(self):
        for kind in ("draft.cursor", "swap.pick"):
            e = [x for x in fc.Plan(self.eng(kind, ("LEFT",))).anchors[0]["effects"] if x["buttons"]]  # (the later effect is the list closing on its own)
            self.assertEqual(len(e), 1)
            self.assertEqual((e[0]["buttons"], e[0]["frames"], e[0]["leaves"], e[0].get("lCarry")), ("LEFT", 100, False, None))
            self.assertEqual([x[1] for x in e[0]["steps"]], ["5", "4", "3", "2"])
            self.assertEqual([e[0]["steps"][i][0] - e[0]["steps"][i - 1][0] for i in range(1, 4)], [40, 5, 5])

    def test_a_short_press_is_a_tap_and_the_battle_menu_hold_has_no_steps(self):
        e = fc.Plan(self.eng(hold=6, steps=[(15, "5")], held=("LEFT",))).anchors[0]["effects"]
        self.assertFalse([x for x in e if "frames" in x])
        e = fc.Plan(engine(100, [[0, None, None], [10, "battle.fight", "0"], [15, "battle.fight", "2"]], [[14, "DOWN"], [74, ""]])).anchors[0]["effects"]
        self.assertEqual(e[0]["steps"][0][1], "2")

    def test_l_held_through_the_press_is_a_carry(self):
        eng = self.eng(held=("LEFT", "L"))
        eng["buttons"] = [[5, "L"], [14, "LEFT+L"], [114, ""]]
        e = fc.Plan(eng).anchors[0]["effects"][0]
        self.assertTrue(e["lCarry"])

    def drive(self, eng, gaps, kind="draft.cursor", sigs=("5", "4", "3", "2"), start="0", key="LEFT"):
        """The ROM: the same list from frame 10; while `key` is the press it steps at once, then after `gaps` frames each."""
        notes = []
        d = fc.Driver(fc.Plan(eng), lambda what, **kw: notes.append((what, kw)))
        presses, held, cur = [], 0, 0
        for f in range(400):
            menu = (kind, start if cur == 0 else sigs[cur - 1]) if 10 <= f < 230 else None
            b = d.step(f, menu, None)
            if b is None:
                break
            presses.append(b)
            if key in b:
                held += 1
                at = [1] + [1 + sum(gaps[:i + 1]) for i in range(len(gaps))]
                if held in at and menu is not None:
                    cur = at.index(held) + 1
            else:
                held = 0
        return presses, notes, d

    def test_driver_holds_it_and_records_matching_steps(self):
        presses, notes, d = self.drive(self.eng(held=("LEFT",)), [40, 5, 5])
        self.assertGreaterEqual(sum(1 for p in presses if "LEFT" in p), 100)
        self.assertLessEqual(sum(1 for p in presses if "LEFT" in p), 101)
        self.assertEqual([(h["kind"], h["same"]) for h in d.holds], [("draft.cursor", True)])
        self.assertFalse([n for n in notes if n[0] in ("hold-steps-differ", "cursor-differs-after-press")])

    def test_a_hold_that_wraps_the_cursor_round_to_where_it_began_is_not_pressed_again(self):
        # 4 steps on the 4-slot swap list: the cursor is back on the slot it left, and the press looks like it did nothing once the hold is over
        eng = self.eng("swap.pick", ("RIGHT",), steps=[(15, "1"), (55, "2"), (60, "3"), (65, "0")])
        presses, notes, d = self.drive(eng, [40, 5, 5], "swap.pick", ("1", "2", "3", "0"), "0", "RIGHT")
        self.assertLessEqual(sum(1 for p in presses if "RIGHT" in p), 101)
        self.assertFalse([n for n in notes if n[0] in ("press-without-effect", "hold-no-effect") and n[1].get("buttons")])
        self.assertEqual([h["same"] for h in d.holds], [True])

    def test_a_carried_l_is_let_go_before_the_next_a_or_l_press(self):
        eng = engine(120, [[0, None, None], [10, "draft.menu", "0"], [13, "draft.menu", "1"], [50, "draft.menu", "2"], [60, None, None]],
                     [[12, "L"], [40, ""], [49, "L"], [50, ""]])
        notes = []
        d = fc.Driver(fc.Plan(eng), lambda what, **kw: notes.append((what, kw)))
        d.sticky = {"until": 10 ** 6, "from": 0}
        prev, edges, cur = [], [], 0
        for f in range(10, 200):
            menu = ("draft.menu", str(cur)) if f < 100 else None
            b = d.step(f, menu, None)
            if b is None:
                break
            if "L" in b and "L" not in prev:
                edges.append(f)
                cur += 1
            prev = b
        self.assertGreaterEqual(len(edges), 2)  # the second press was a new key, not the first one still down

    def test_driver_notes_a_repeat_one_frame_late(self):
        presses, notes, d = self.drive(self.eng(held=("LEFT",)), [41, 5, 5])
        self.assertEqual([h["same"] for h in d.holds], [False])
        self.assertEqual([n[0] for n in notes if n[0].startswith("hold-")], ["hold-steps-differ"])


class SummaryPeekTest(unittest.TestCase):
    """fcs1 finding 3 (t8312): the ROM's draft summary is a menu from its fade-in, the engine's only once the page switch is over; the DOWN the
    engine accepted in between (menu sound on its frame) was dropped, so the ROM cursor stayed. B at 100 there was ignored by the input lock."""

    def eng(self, sounds):
        eng = engine(80, [[0, None, None], [10, "draft.menu", "0"], [20, None, None], [60, "summary", "info:3:-"], [62, None, None]],
                     [[18, "A"], [19, ""], [40, "B"], [41, ""], [43, "DOWN"], [44, ""], [61, "B"], [62, ""]])
        eng["sounds"] = sounds
        return eng

    def run_driver(self, eng, frames=200):
        """The ROM: its draft menu from frame 12 until an A, 15 frames of nothing, its summary until a DOWN, 20 frames of page switch with no
        menu, the summary again until a B. Returns (press onsets [frame, button], notes, driver, frame of the first summary, frame of the second)."""
        notes = []
        d = fc.Driver(fc.Plan(eng), lambda what, **kw: notes.append((what, kw)))
        presses, phase, since, firsts = [], "draft", 0, {}
        for f in range(frames):
            if phase == "draft":
                menu = ("draft.menu", "0") if f >= 12 else None
            elif phase == "gap":
                menu = None
                if f >= since + 15:
                    phase, since = "summary1", f
            elif phase == "switch":
                menu = None
                if f >= since + 20:
                    phase, since = "summary2", f
            if phase in ("summary1", "summary2"):
                menu = ("summary", "?")
                firsts.setdefault(phase, f)
            if phase == "closed":
                menu = None
            b = d.step(f, menu, None)
            if b is None:
                break
            presses.append(b)
            if b and (f == 0 or presses[f - 1] != b):
                if phase == "draft" and b == ["A"]:
                    phase, since = "gap", f
                elif phase == "summary1" and b == ["DOWN"]:
                    phase, since = "switch", f
                elif phase in ("summary1", "summary2") and b == ["B"]:
                    phase = "closed"
        onsets = [[f, p[0]] for f, p in enumerate(presses) if p and (f == 0 or presses[f - 1] != p)]
        return onsets, notes, d, firsts.get("summary1"), firsts.get("summary2")

    def test_the_accepted_down_is_made_inside_the_roms_summary_and_the_ignored_b_is_not(self):
        eng = self.eng([[43, {"kind": "se", "id": 5}]])
        self.assertEqual([(f["buttons"], f["accepted"]) for f in fc.Plan(eng).free[1]], [("B", False), ("DOWN", True)])
        onsets, notes, d, summary1, summary2 = self.run_driver(eng)
        first_a = next(f for f, b in onsets if b == "A")
        after = [[f, b] for f, b in onsets if f >= summary1]
        self.assertEqual([b for _, b in after], ["DOWN", "B"])  # the engine's B at frame 40 (ignored by the lock, no sound) is not made
        (down_at, _), (b_at, _) = after
        self.assertEqual(down_at - first_a, 1 + (43 - 20))  # the engine's offset 23 from the end of its menu, counted from the ROM menu's close
        self.assertGreater(down_at, summary1)  # a press made inside the first summary segment, which was not bound as the anchor
        self.assertEqual(b_at, summary2 + 1)  # the anchor binds at the second segment: its B at the engine's offset 1
        self.assertEqual(d.ai, 2)
        self.assertEqual([n[1]["pending"] for n in notes if n[0] == "summary-peek"], [[43]])
        self.assertFalse([n for n in notes if n[0] in ("anchor-left-early", "unplanned-rom-menu")])
        self.assertIn(43, [r[1] for r in d.replays])

    def test_without_a_menu_sound_the_first_summary_is_the_anchor_as_before(self):
        onsets, notes, d, summary1, summary2 = self.run_driver(self.eng([]))
        self.assertEqual([b for f, b in onsets if f >= summary1], ["B"])
        self.assertFalse([n for n in notes if n[0] == "summary-peek"])


class RomMenuReadyTest(unittest.TestCase):
    """sps1: a ROM menu task that is alive but whose screen takes no input yet is not a menu (fcs2 t9047 / fcs3 t9605 catcher artifacts)."""

    def rom(self, tasks, words=(), cb2=0x100):
        try:
            import romRun
        except ImportError:
            self.skipTest("romRun needs the mgba venv")
        rom, mem, base = object.__new__(romRun.Rom), bytearray(0x400), 0x20
        for i, (func, data0) in enumerate(tasks):
            mem[base + i * 40:base + i * 40 + 4] = struct.pack("<I", func | 1)
            mem[base + i * 40 + 4] = 1
            mem[base + i * 40 + 8:base + i * 40 + 10] = struct.pack("<H", data0)
        for at, value in words:
            mem[at:at + 4] = struct.pack("<I", value)
        rom.s = {"gTasks": base, "gPaletteFade": 0x00, "gMain": 0x00}
        rom.f = {"MainCB2": 0x100, "BattleMainCB2": 0x300, "SaveGameTask": 0x400}
        rom.d = {"sFactorySelectScreen": 0x00}
        rom.task_menu = [(0x202, "summary"), (0x204, "summary"), (0x206, "summary"), (0x200, "draft.yesno")]
        rom.sum = {"Task_HandleInput": 0x202, "Task_HandleInput_MoveSelect": 0x204, "Task_HandleInput_MovePositionSwitch": 0x206}
        sys.path.insert(0, str(Path(__file__).resolve().parent / "audio"))
        from romRoundDriver import summary_input_mode
        rom.summary_input_mode = summary_input_mode
        rom.u8 = lambda a: mem[a]
        rom.u16 = lambda a: struct.unpack_from("<H", mem, a)[0]
        rom.u32 = lambda a: struct.unpack_from("<I", mem, a)[0]
        rom.cb2 = lambda: cb2
        return rom

    def test_the_yes_no_is_a_menu_from_its_handle_input_state(self):
        for state, menu in ((10, None), (4, None), (5, "draft.yesno")):
            self.assertEqual((self.rom([(0x200, state)]).menu() or (None,))[0], menu, state)

    def test_the_summary_is_a_menu_from_its_main_callback_and_a_finished_fade(self):
        for cb2, active, menu in ((0x999, 0, None), (0x100, 1 << 31, None), (0x100, 0, "summary")):
            self.assertEqual((self.rom([(0x202, 0)], [(4, active)], cb2=cb2).menu() or (None,))[0], menu, (cb2, active))


class SummaryInputTaskTest(unittest.TestCase):
    """fct2: a press inside the summary waits for the input task its engine sig stands for (summary / move select / move position switch), as the round replay's
    SummaryKeyPump does; the engine's presses 8 frames apart reach a ROM whose hand-over between the tasks takes 12 frames and drops keys meanwhile."""
    SIGS = ["moves:0:-", "moves:0:0", "moves:0:1", "moves:0:1:sw", "moves:0:1", "moves:0:-"]
    PRESSES = ["A", "DOWN", "A", "A", "B"]

    def eng(self):
        menus, buttons, f = [[0, None, None], [10, "summary", self.SIGS[0]]], [], 13
        for i, key in enumerate(self.PRESSES):
            buttons += [[f, key], [f + 2, ""]]
            menus.append([f + 1, "summary", self.SIGS[i + 1]])
            f += 8
        buttons += [[f, "B"], [f + 2, ""]]  # the B that closes the summary
        menus.append([f + 1, None, None])
        return engine(f + 20, menus, buttons)

    def run_rom(self, eng, frames=300, lag=12):
        notes = []
        d = fc.Driver(fc.Plan(eng), lambda what, **kw: notes.append((what, kw)))
        mode, nxt, lock, prev, taken, dropped, menu, open_ = "summary", None, 0, [], [], [], None, False
        for f in range(frames):
            if f == 10:
                open_ = True
            if nxt is not None and f >= lock:
                mode, nxt = nxt, None
            menu = ("summary", mode) if open_ else None
            b = d.step(f, menu, None)
            if b is None:
                break
            for key in b:
                if key in prev or not open_:
                    continue
                if f < lock:
                    dropped.append((f, key, mode))
                    continue
                taken.append((f, key, mode))
                to = {("A", "summary"): "msel", ("A", "msel"): "swit", ("B", "msel"): "summary", ("A", "swit"): "msel", ("B", "swit"): "msel"}.get((key, mode))
                if to:
                    nxt, lock = to, f + lag
                elif key == "B" and mode == "summary":
                    open_ = False
            prev = b
        return taken, dropped, notes, d

    def test_mode_of_the_engine_sig(self):
        self.assertEqual([fc.summary_mode_of(s) for s in self.SIGS], ["summary", "msel", "msel", "swit", "msel", "summary"])
        self.assertEqual(fc.summary_mode_of("draft"), None)

    def test_every_press_is_delivered_in_its_own_input_task(self):
        taken, dropped, notes, d = self.run_rom(self.eng())
        self.assertEqual([(k, m) for _, k, m in taken], [("A", "summary"), ("DOWN", "msel"), ("A", "msel"), ("A", "swit"), ("B", "msel"), ("B", "summary")])
        self.assertEqual(dropped, [])
        self.assertFalse([n for n in notes if n[0] in ("anchor-left-early", "summary-mode-timeout")])

    def test_without_the_wait_the_hand_overs_drop_keys(self):
        real = fc.summary_mode_of
        fc.summary_mode_of = lambda sig: None
        try:
            taken, dropped, notes, d = self.run_rom(self.eng())
        finally:
            fc.summary_mode_of = real
        self.assertTrue(dropped)

    def test_a_task_that_never_comes_is_pressed_anyway_and_logged(self):
        eng = self.eng()
        notes = []
        d = fc.Driver(fc.Plan(eng), lambda what, **kw: notes.append((what, kw)))
        taken = []
        for f in range(400):
            b = d.step(f, ("summary", "swit") if f >= 10 else None, None)  # the ROM stays in the position switch
            if b is None:
                break
            if b and f >= 10:
                taken.append((f, b[0]))
        self.assertTrue([n for n in notes if n[0] == "summary-mode-timeout"])
        self.assertTrue(any(k == "A" for _, k in taken))


class RomSummaryModeTest(RomMenuReadyTest):
    """fct2: the ROM's sig of a summary menu is the live input task (the round replay's read), the move position switch is a summary menu too."""

    def test_the_sig_names_the_input_task(self):
        for task, mode in ((0x202, "summary"), (0x204, "msel"), (0x206, "swit")):
            self.assertEqual(self.rom([(task, 0)], [(4, 0)]).menu(), ("summary", mode))
        self.assertEqual(self.rom([(0x202, 0), (0x204, 0)], [(4, 0)]).menu(), ("summary", "summary"))  # Task_HandleInput keeps running while the screen hands over (rpa16)


class M4aRestartTest(unittest.TestCase):
    """Rollout's SE_M_HEADBUTT is started again on 10 frames in a row; the frame-end m4a RAM of frames 2-10 is the same."""
    PLAYER, TRACKS = 0x3007000, 0x3006000

    def ram(self, clock=0, tempo_c=0, status=0, flags=0x83, wait=0):
        info = bytearray(0x40)
        info[4:8] = status.to_bytes(4, "little")
        info[8] = 1  # one track
        info[0xC:0x10] = clock.to_bytes(4, "little")
        info[0x22:0x24] = tempo_c.to_bytes(2, "little")
        info[0x2C:0x30] = self.TRACKS.to_bytes(4, "little")
        track = bytearray(0x50)
        track[0] = flags
        track[1] = wait
        mem = {self.PLAYER: bytes(info), self.TRACKS: bytes(track)}
        return lambda a, n: mem[a][:n]

    def test_a_live_track_that_did_not_move_was_restarted(self):
        self.assertTrue(fc.m4a_restarted(self.ram(), self.ram(), [self.PLAYER]))
        self.assertTrue(fc.m4a_restarted(self.ram(), self.ram(), {self.PLAYER: "SE1"}))  # romRun passes its {address: name} map

    def test_a_playing_or_finished_or_paused_song_was_not(self):
        self.assertFalse(fc.m4a_restarted(self.ram(clock=1), self.ram(clock=2), [self.PLAYER]))  # a tick
        self.assertFalse(fc.m4a_restarted(self.ram(tempo_c=75), self.ram(tempo_c=0), [self.PLAYER]))  # between ticks
        self.assertFalse(fc.m4a_restarted(self.ram(wait=3), self.ram(wait=2), [self.PLAYER]))
        self.assertFalse(fc.m4a_restarted(self.ram(flags=0), self.ram(flags=0), [self.PLAYER]))  # every track ended
        self.assertFalse(fc.m4a_restarted(self.ram(status=0x80000000), self.ram(status=0x80000000), [self.PLAYER]))  # stopped


class SoundAttributionTest(unittest.TestCase):
    def test_press_frames(self):
        import compare as cmp
        self.assertEqual(cmp.press_frames([[1, "LEFT"], [2, ""], [5, "LEFT"], [6, "LEFT+DOWN"], [7, "DOWN"], [9, ""]]), {1, 5, 6})

    def test_a_press_sound_on_the_frame_its_menu_opened_counts_for_the_menu_that_took_the_press(self):
        import compare as cmp
        # ours: A at 100 opens the next menu on 100 (a stretch boundary); its SE_SELECT goes to the stretch before. A cry there stays.
        sounds = [[100, {"kind": "se", "id": 5}], [100, {"kind": "cry", "id": 16}], [104, {"kind": "se", "id": 5}], [200, {"kind": "se", "id": 5}]]
        out = cmp.attribute_press_sounds(sounds, {100, 104}, {100, 200})
        self.assertEqual([f for f, _ in out], [99, 100, 104, 200])

    def test_only_a_steer_press_s_own_select_is_left_out(self):
        import compare as cmp
        # seed 3's fight menu: the ROM driver steers RIGHT (7793) and DOWN (7799); the player's own B follows at 7804
        sounds = [[7782, {"kind": "se", "id": 5}], [7793, {"kind": "se", "id": 5}], [7799, {"kind": "se", "id": 5}], [7804, {"kind": "se", "id": 5}]]
        self.assertEqual(cmp.steer_sounds(sounds, [7793, 7799]), {1, 2})

    def test_the_same_sound_twice_on_one_frame_counts_once(self):
        import compare as cmp
        se = {"kind": "se", "id": 5, "pan": None}
        # ours logs both SE_SELECTs of the YES / NO's NO; the ROM log has one (its second MPlayStart is a no-op)
        out = cmp.sound_compare([[15173, se], [15181, se], [15181, se]], [[15962, se], [15970, se]], 15165, 15200, 15953, 15990)
        self.assertEqual((out["class"], out["missingInOurs"], out["extraInOurs"]), ("timing", [], []))  # one frame apart, nothing unmatched

    def test_a_volume_set_to_the_volume_it_has_is_dropped(self):
        import compare as cmp
        duck = lambda v: {"kind": "duck", "id": 469, "volume": v}
        # the summary's cry ducks and restores; CloseSummaryScreen restores again (a no-op the ROM log leaves out); a new BGM is at full volume
        sounds = [[10, duck(85)], [40, duck(256)], [62, duck(256)], [70, {"kind": "bgm", "id": 476}], [80, duck(256)], [90, duck(85)]]
        self.assertEqual([f for f, _ in cmp.drop_unchanged_volume(sounds)], [10, 40, 70, 90])

    def test_a_cry_stop_after_the_cry_is_over_is_dropped(self):
        import compare as cmp
        cry, stop = {"kind": "cry", "id": 240}, {"kind": "stop", "id": None, "player": "cry"}
        duck = lambda v: {"kind": "duck", "id": 469, "volume": v}
        # the cry (ducked, restored once over); a close long after: its stop cuts nothing. A stop during a cry stays.
        sounds = [[3707, duck(85)], [3707, cry], [3749, duck(256)], [3953, stop], [4100, duck(85)], [4100, cry], [4120, stop], [4120, duck(256)]]
        self.assertEqual([f for f, _ in cmp.drop_silent_cry_stops(sounds)], [3707, 3707, 3749, 4100, 4100, 4120, 4120])

    def test_a_press_the_rom_side_cannot_read_is_made_once(self):
        # the summary's contest-moves page: A opens move select (the engine's sig changes, the ROM's stays "?"), then B leaves
        eng = engine(30, [[0, None, None], [10, "summary", "contestMoves:0:-"], [14, "summary", "contestMoves:0:0"], [24, None, None]],
                     [[13, "A"], [15, ""], [23, "B"], [25, ""]])
        state = {"a": 0, "open": True, "last": []}

        def rom(f, presses):
            if not state["open"] or f < 10:
                return None
            p = presses[-1] if presses else []
            if p != state["last"] and p:
                if p == ["A"]:
                    state["a"] += 1
                elif p == ["B"]:
                    state["open"] = False
                    return None
            state["last"] = p
            return ("summary", "?")
        presses, notes, d = DriverTest.run_driver(DriverTest(), eng, rom, 80)
        self.assertEqual(state["a"], 1)
        self.assertFalse(state["open"])


class RoundTest(unittest.TestCase):
    """Round 2 and later (fcr2): the ROM's round from curChallengeBattleNum, the GO ON roll guard, the deal traps' arming."""

    def test_the_round_steps_when_the_battle_number_goes_back_to_0_and_stays(self):
        rc = fc.RoundCounter(settle=3, settle_step=1)
        seen = []
        # round 1: 0..6, the Lobby after the 7th win (7), factory_init at the save (0, settles after 3 frames), round 2: 0, 1, 2, 3
        for bn in [0, 0, 1, 2, 3, 4, 5, 6, 7, 7, 0, 0, 0, 0, 1, 2, 3]:
            stepped = rc.update(bn)
            seen.append((rc.round, rc.g(), stepped))
        self.assertEqual([r for r, _, _ in seen], [0] * 12 + [1] * 5)
        self.assertEqual([x for _, x, _ in seen], [0, 0, 1, 2, 3, 4, 5, 6, 7, 7, 7, 7, 7, 7, 8, 9, 10])
        self.assertEqual([i for i, (_, _, st) in enumerate(seen) if st], [12])
        self.assertEqual(rc.blips, [])

    def test_a_new_challenge_after_a_loss_is_a_round_too(self):
        rc = fc.RoundCounter(settle=2, settle_step=1)
        for bn in [0, 1, 2, 2, 0, 0, 0]:  # lost battle 3, a new challenge from the Lobby
            rc.update(bn)
        self.assertEqual((rc.round, rc.g()), (1, 7))

    def test_a_blip_of_the_battle_number_is_not_a_round(self):
        # seed 23 Scene OFF: battle number 4, 0 for a frame while battle 5 is set up (the save blocks being moved), then 4 again
        rc = fc.RoundCounter(settle=3, settle_step=2)
        for bn in [3, 3, 4, 4, 4, 2, 4, 0, 0, 4, 5, 5, 5]:
            rc.update(bn)
        self.assertEqual((rc.round, rc.g()), (0, 5))
        self.assertEqual(rc.blips, [(6, 4, 2), (8, 4, 0)])

    def test_a_garbage_number_is_not_taken(self):
        # seed 8 Scene OFF: 60 read at a battle start (half-copied save block); taken as a higher number, it keyed battle 4 wrongly
        rc = fc.RoundCounter(settle=30, settle_step=3)
        for bn in [3] * 5 + [60] + [3] * 5 + [4] * 5:
            rc.update(bn)
        self.assertEqual((rc.round, rc.g()), (0, 4))
        self.assertEqual(rc.blips, [(6, 3, 60)])

    def test_the_lobby_multichoices_are_not_a_go_on_roll(self):
        self.assertEqual([fc.go_on_roll(bn) for bn in range(8)], [False, True, True, True, True, True, True, False])

    def test_deal_traps(self):
        want = {"dealRngBefore": 4127159961}
        deal = {"rentals": None, "opponent": None, "idsBefore": [183, 186, 129, 166, 156, 127], "want": want}
        self.assertEqual(fc.deal_traps_wanted(deal, [183, 186, 129, 166, 156, 127], 100), ())  # the ids did not change: no deal ran
        self.assertEqual(fc.deal_traps_wanted(deal, [233, 186, 129, 166, 156, 127], 100), ("rentals", "opponent"))  # partly written counts
        deal["rentals"] = {"frame": 100}
        self.assertEqual(fc.deal_traps_wanted(deal, [233, 210, 179, 252, 178, 237], 101), ("opponent",))  # the roll past a frame boundary
        self.assertEqual(fc.deal_traps_wanted(deal, [233, 210, 179, 252, 178, 237], 106), ("give-up",))
        deal["opponent"] = {"frame": 101}
        self.assertEqual(fc.deal_traps_wanted(deal, [1, 2, 3, 4, 5, 6], 101), ())
        self.assertEqual(fc.deal_traps_wanted(None, None, 1), ())
        self.assertEqual(fc.deal_traps_wanted({"rentals": None, "opponent": None, "idsBefore": [1], "want": {}}, [2], 1), ())  # no engine cursor

    def test_the_factory_head_trap_arms_on_the_party_build_and_stays_armed(self):
        b = {"armedAt": None, "fired": None, "enemyBefore": b"\x01" * 8}
        self.assertEqual(fc.brain_trap_wanted(b, b"\x01" * 8, 10), (False, False))  # nothing built yet
        self.assertEqual(fc.brain_trap_wanted(b, b"\x00" * 8, 10), (True, True))    # zeroed (or built) this frame
        b["armedAt"] = 10
        self.assertEqual(fc.brain_trap_wanted(b, b"\x00" * 8, 11), (False, True))   # the build in the next frame
        b["fired"] = {"frame": 11}
        self.assertEqual(fc.brain_trap_wanted(b, b"\x07" * 8, 12), (False, False))
        self.assertEqual(fc.brain_trap_wanted(None, None, 1), (False, False))

    def test_the_factory_head_build_is_held_until_fillfactorybrainparty_returns(self):
        # hdt1: fcm1 s222-on-wc trapped the entry at ROM frame 274565; 21 frames later (the old fixed window) the second Pokemon was
        # still being built (party species [345, None, 0]) and the third was then built from a stream the VBlank had moved on
        self.assertIsNone(fc.brain_build_state(None, 1))
        b = {"armedAt": 274564, "fired": None, "enemyBefore": b""}
        self.assertIsNone(fc.brain_build_state(b, 274565))
        b["fired"] = {"frame": 274565}
        for f in (274565, 274586, 274587, 274600):
            self.assertEqual(fc.brain_build_state(b, f), "building")
        b["returned"] = None
        self.assertEqual(fc.brain_build_state(b, 274599), "building")
        self.assertEqual(fc.brain_build_state(b, 274565 + fc.BRAIN_BUILD_TIMEOUT + 1), "timeout")
        b["returned"] = {"frame": 274598}
        self.assertEqual(fc.brain_build_state(b, 274599), "returned")
        self.assertEqual(fc.brain_build_state(b, 274565 + fc.BRAIN_BUILD_TIMEOUT + 1), "returned")

    def test_the_factory_head_build_draws_against_the_engine_stream(self):
        eng = 3381404268  # fcm1 s222-on-wc: the engine's cursor for the Head's first set draw
        stream = [eng]
        for _ in range(8):
            stream.append(fc.lcg(stream[-1]))
        # the build's own draws read the engine's stream back to back; each VBlankIntr draw reads the same value and is undone
        held = [[1, "GetFactoryMonId", stream[0]], [1, "CreateMonWithEVSpreadNatureOTID", stream[1]], [2, "vblank", stream[2]],
                [2, "CreateMonWithEVSpreadNatureOTID", stream[2]], [2, "CreateMonWithEVSpreadNatureOTID", stream[3]], [3, "vblank", stream[4]],
                [3, "GetFactoryMonId", stream[4]]]
        self.assertEqual(fc.brain_build_draws(held, eng), {
            "buildDraws": 5, "vblankDraws": 2, "callers": {"GetFactoryMonId": 2, "CreateMonWithEVSpreadNatureOTID": 3, "vblank": 2},
            "chainIsEngines": True, "firstBreak": None})
        # a VBlank draw not undone (the old window had ended): the next build draw skips one value of the stream
        moved = held[:5] + [[3, "GetFactoryMonId", stream[5]]]
        got = fc.brain_build_draws(moved, eng)
        self.assertEqual((got["chainIsEngines"], got["firstBreak"]), (False, 4))
        # the ROM's own cursor at the entry (no trap): the first draw already differs
        self.assertEqual(fc.brain_build_draws([[1, "GetFactoryMonId", 292533852]], eng)["firstBreak"], 0)
        self.assertFalse(fc.brain_build_draws([], eng)["chainIsEngines"])
        self.assertIsNone(fc.brain_build_draws([], None)["chainIsEngines"])

    def test_the_factory_head_refuses_the_players_three_and_the_beaten_trainers_three(self):
        # fcm1 s222-on-wc: battle 20's trainer had sets 270, 329, 362; the player starts the Head battle with 354, 325, 303
        battles = {19: {"opponentSetIds": [270, 329, 362]}, 20: {"playerParty": [{"setId": 354}, {"setId": 325}, {"setId": 303}], "opponentSetIds": [359, 343, 305]}}
        self.assertEqual(fc.brain_engine_rentals(battles, 20), [354, 325, 303, 270, 329, 362])
        self.assertIsNone(fc.brain_engine_rentals(battles, 19))
        self.assertIsNone(fc.brain_engine_rentals({20: {"playerParty": None}, 19: {"opponentSetIds": []}}, 20))

    def test_deal_opponent_check(self):
        first = {"trainerId": 83, "opponentSetIds": [215, 258, 190]}
        self.assertEqual(fc.deal_opponent_check(83, [215, 258, 190], first), (True, [83, [215, 258, 190]], [83, [215, 258, 190]]))
        self.assertFalse(fc.deal_opponent_check(83, [215, 190, 258], first)[0])

    def test_deal_own_order_check(self):
        first = {"trainerId": 102, "opponentSetIds": [196, 203, 194]}
        self.assertEqual(fc.deal_own_order_check({"trainer": 102, "sets": [196, 203, 194], "ids": []}, first, 3606079728, 3606079728),
                         {"romOwnOrderSame": True, "romCursorIsEngines": True})
        # fcr2 seed 19 Scene ON before fop1: the ROM's own order rolled trainer 119, the engine 94 from the cursor after the personalities
        self.assertEqual(fc.deal_own_order_check({"trainer": 119, "sets": [207, 261, 227]}, {"trainerId": 94, "opponentSetIds": [254, 230, 218]},
                                                 1687960854, 1944328230), {"romOwnOrderSame": False, "romCursorIsEngines": False})
        self.assertEqual(fc.deal_own_order_check(None, first, None, 1), {"romOwnOrderSame": None, "romCursorIsEngines": None})


class EngineMenusTest(unittest.TestCase):
    """engineMenus.mjs attendantMenuOf against the game's own attendant module (node, no emulator)."""

    def test_the_attendant_menus_are_menus_once_drawn(self):
        import json
        import subprocess
        ws = Path(__file__).resolve().parents[1]
        script = """
const att = await import(%r);
const em = await import(%r);
let st = att.createFactoryLobbyAttendantState(0);
const out = [];
const none = { a: false, b: false, up: false, down: false };
const a = { ...none, a: true };
for (let f = 0; f < 2000 && out.length < 6; f += 1) {
  const m = em.attendantMenuOf(st, att);
  const key = m === null ? null : `${st.screen}:${m.kind}:${m.sig}`;
  if (m !== null && !out.includes(key)) out.push(key);
  st = att.advanceFactoryLobbyAttendant(st, att.attendantAcceptsInput(st) ? a : none);
}
console.log(JSON.stringify({ out, noModule: em.attendantMenuOf(st, null) }));
""" % (str(ws / "src/engine/factoryLobbyAttendant.ts"), str(ws / "tools/frame-catcher/engineMenus.mjs"))
        r = subprocess.run(["node", "--experimental-strip-types", "--no-warnings", "--input-type=module", "-e", script], capture_output=True, text=True, cwd=ws)
        self.assertEqual(r.returncode, 0, r.stderr)
        got = json.loads(r.stdout.strip().splitlines()[-1])
        self.assertEqual(got["out"], ["ask:field.multichoice:0", "level:field.multichoice:0", "saveQuestion:field.yesno:0", "saveInfo:field.yesno:0",
                                      "overwrite:field.yesno:0"])
        self.assertIsNone(got["noModule"])

    REASK_SCRIPT = """
const pw = await import(%r);
const em = await import(%r);
em.setQuestionWindowVisible(pw.postwinQuestionWindowVisible);
const route = process.argv.at(-1);
// The postwin's own order (core.ts): advancePostwin, then this tick's press. The test player presses at the first frame each
// box or menu takes it: the heal message, DOWN to RECORD (or three times to RETIRE), A, then the question's answer (A on NO, B, or
// UP + A on YES and A on "battle was recorded"), then A on the GO ON menu asked again, on its first frame.
function run(settled) {
  em.setQuestionTextSettled(settled ? (s) => pw.postwinQuestionVisibleChars(s) >= pw.POSTWIN_QUESTION_TEXT_TOTAL[s.question.kind] : null);
  em.setReaskTextSettled(settled ? pw.postwinQuestionReprintSettled : null);
  let s = pw.createPostwinState();
  const menus = [[0, null, null]], buttons = [];
  let last = null, downs = route === "retire" ? 3 : 1, answered = false, up = route === "yes";
  for (let f = 1; f < 2000; f += 1) {
    let n = pw.advancePostwin(s), b = "";
    if (n.healDismissElapsed === null) {
      if (pw.postwinHealInputReady(n.elapsed)) { b = "A"; n = pw.acceptPostwinHealDismiss(n); }
    } else if (n.question && n.questionDismissElapsed === null && n.questionYesElapsed === null) {
      if (n.elapsed >= pw.postwinQuestionInputReadyAge(n)) {
        if (up) { b = "UP"; n = pw.movePostwinQuestionCursor(n, -1); up = false; }
        else if (route === "b") { b = "B"; n = pw.acceptPostwinQuestionDismiss(n); answered = true; }
        else { b = "A"; n = n.questionCursorPos === 0 ? pw.acceptPostwinQuestionYes(n) : pw.acceptPostwinQuestionDismiss(n); answered = true; }
      }
    } else if (n.question && n.questionYesElapsed !== null && n.recordedMessageDismissElapsed === null) {
      if (pw.postwinRecordedInputReady(n)) { b = "A"; n = pw.acceptPostwinRecordedMessageDismiss(n); }
    } else if (!n.question && pw.postwinContinuationInputReady(n) && n.dialoguePage === 0) {
      if (downs > 0 && !answered) { b = "DOWN"; n = pw.movePostwinContinuationCursor(n, 1); downs -= 1; }
      else { b = "A"; n = pw.acceptPostwinContinuation(n); }
    }
    s = n;
    buttons.push([f, b]);
    const m = em.menuOf({ postwin: s });
    const key = m === null ? null : `${m.kind}|${m.sig}`;
    if (key !== last) { menus.push([f, m && m.kind, m && m.sig]); last = key; }
    if (s.dialoguePage === 1) return { frames: f + 5, menus, buttons, goOnFrame: s.continuationConfirmElapsed !== null ? f : null };
  }
  return null;
}
console.log(JSON.stringify({ fixed: run(true), old: run(false) }));
"""

    def reask_run(self, route):
        import json
        import subprocess
        ws = Path(__file__).resolve().parents[1]
        script = self.REASK_SCRIPT % (str(ws / "src/engine/postwin.ts"), str(ws / "tools/frame-catcher/engineMenus.mjs"))
        r = subprocess.run(["node", "--experimental-strip-types", "--no-warnings", "--input-type=module", "-e", script, route],
                           capture_output=True, text=True, cwd=ws)
        self.assertEqual(r.returncode, 0, r.stderr)
        return json.loads(r.stdout.strip().splitlines()[-1])

    def test_the_question_and_the_go_on_menu_asked_again_are_menus_before_their_first_press(self):
        # fcm1 open item 2 (s89-off-ws): RECORD -> NO, then A on the first frame the GO ON menu asked again takes input. The game draws
        # that menu (and the question's YES/NO) on the frame it takes input, so a press on that frame left no frame with the menu waiting:
        # no anchor, and the ROM's menu was unplanned. Since lbb1 each is a menu from the frame its text is fully printed; here every
        # press comes on the first frame the game takes it, for NO, B, YES ("battle was recorded", then the 3-entry menu) and RETIRE -> NO.
        answers = {"no": [("A", True)], "b": [("B", True)], "yes": [("UP", False), ("A", True)], "retire": [("A", True)]}
        for route, answer in answers.items():
            with self.subTest(route=route):
                got = self.reask_run(route)
                fixed, old = got["fixed"], got["old"]
                self.assertIsNotNone(fixed["goOnFrame"])
                p = fc.Plan({"frames": fixed["frames"], "menus": fixed["menus"], "buttons": fixed["buttons"]})
                kinds = [(a["kind"], a["sig"]) for a in p.anchors]
                self.assertEqual(kinds, [("field.multichoice", "0"), ("field.multichoice", "q1"), ("field.multichoice", "0")])
                question, reask = p.anchors[1], p.anchors[2]
                self.assertEqual([(e["buttons"], e["leaves"]) for e in question["effects"]], answer)
                self.assertGreater(question["effects"][-1]["offset"], 0)
                self.assertEqual([(e["buttons"], e["leaves"]) for e in reask["effects"]], [("A", True)])
                self.assertEqual(reask["effects"][0]["engineFrame"], fixed["goOnFrame"])
                self.assertGreater(reask["effects"][0]["offset"], 0)
                # without the game's predicates (an older build) the menu asked again has no anchor. Since fla2 (1cd2abb1c) the question takes
                # its first press one frame after its window's edge, like the ROM, so the question now waits one frame before that press even
                # without the predicates and keeps its own anchor (sig q1) on every route; before fla2 it had one only on YES (sig q0).
                old_plan = fc.Plan({"frames": old["frames"], "menus": old["menus"], "buttons": old["buttons"]})
                self.assertEqual([(a["kind"], a["sig"]) for a in old_plan.anchors],
                                 [("field.multichoice", "0"), ("field.multichoice", "q1")])


class MonRecordTest(unittest.TestCase):
    """mons.with_personality: a select-screen rental re-stored with the engine's personality (romRun.patch_select_mons). Seed 6's GROWLITHE
    (set 136, nature 6, genderRatio 63, abilities Intimidate / Flash Fire): the ROM drew 2844908581 (female, Flash Fire), ours 347824006
    (male, Intimidate)."""
    ROM_P, ENGINE_P, OT = 2844908581, 347824006, 416049562

    def record(self, personality, ability_bit, species=58):
        growth = struct.pack("<HHIBBH", species, 0, 156250, 0, 0, 0)
        attacks = struct.pack("<4H4B", 52, 53, 44, 36, 25, 15, 25, 20)
        evs = bytes([0, 255, 0, 255, 0, 0]) + bytes(6)
        ivs = sum(3 << (5 * k) for k in range(6)) | (ability_bit << 31)
        misc = struct.pack("<BBHII", 0, 0, 0, ivs, 0)
        raw = bytearray(mons.POKEMON_SIZE)
        struct.pack_into("<7H", raw, 86, 148, 148, 97, 66, 81, 92, 71)
        raw[84] = 50
        return mons.encrypt_mon(bytes(raw), [growth, attacks, evs, misc], personality, self.OT), [growth, attacks, evs, misc]

    def test_the_engine_personality_is_stored_with_the_rom_record_kept(self):
        raw, logical = self.record(self.ROM_P, self.ROM_P & 1)
        new = mons.with_personality(raw, self.ENGINE_P, self.OT, two_abilities=True)
        self.assertEqual(struct.unpack_from("<II", new, 0), (self.ENGINE_P, self.OT))
        out, ok = mons.decrypt_mon(new)
        self.assertTrue(ok)
        self.assertEqual(out[:3], logical[:3])  # species, experience, moves, PP, EVs untouched
        self.assertNotEqual(self.ROM_P % 24, self.ENGINE_P % 24)  # the substructures moved
        self.assertEqual(struct.unpack_from("<I", out[3], 4)[0] & 0x7FFFFFFF, struct.unpack_from("<I", logical[3], 4)[0] & 0x7FFFFFFF)  # IVs
        self.assertEqual((mons.ability_num(raw), mons.ability_num(new)), (1, 0))  # Flash Fire -> Intimidate
        self.assertEqual(new[80:], raw[80:])  # level, HP and stats: the nature is the same
        self.assertEqual((mons.gender(self.ROM_P, 63), mons.gender(self.ENGINE_P, 63)), ("female", "male"))

    def test_a_one_ability_species_keeps_its_ability_bit(self):
        raw, _ = self.record(self.ROM_P, 0, species=292)
        new = mons.with_personality(raw, self.ENGINE_P + 25, self.OT, two_abilities=False)  # odd personality, same nature
        self.assertEqual(mons.ability_num(new), 0)
        self.assertEqual(mons.species_of(new), 292)

    def test_another_nature_is_refused(self):
        raw, _ = self.record(self.ROM_P, 1)
        with self.assertRaises(ValueError):
            mons.with_personality(raw, self.ENGINE_P + 1, self.OT, two_abilities=True)

    def test_gender_ratios(self):
        self.assertEqual([mons.gender(0x12345600 | b, 63) for b in (0, 62, 63, 255)], ["female", "female", "male", "male"])
        self.assertEqual([mons.gender(7, r) for r in (0, 0xFE, 0xFF)], ["male", "female", "genderless"])


class WinPressTest(unittest.TestCase):
    LINES = [
        "100 :: Foe A used TACKLE! | Foe A fainted! | Player defeated X! | bye",
        "150 :: -- battle 1 ended (won)",
        "200 :: B was hurt by poison! | Foe B fainted! | Player defeated Y! | bye",
        "250 :: -- battle 2 ended (won)",
        "300 :: Foe C took the FUTURE SIGHT attack! | Foe C fainted! | Player defeated Z! | bye",
        "350 :: -- battle 3 ended (won)",
        "400 :: Foe D used X! | Player is out",
        "450 :: -- battle 4 ended (lost)",
        "500 :: Foe E took the DOOM DESIRE attack! | Foe E fainted! | Player defeated W! | bye",
        "550 :: -- battle 5 ended (won)",
    ]

    def test_win_kind_from_lines(self):
        import winPress

        self.assertEqual([(w[0], w[1], w[2]) for w in winPress.wins(self.LINES)],
                         [(150, 100, "direct"), (250, 200, "eot"), (350, 300, "future-sight"), (550, 500, "future-sight")])

    def test_press_identity_matches_replayed_press(self):
        import winPress

        snd = lambda f, i, k="se": [f, {"id": i, "kind": k}]
        e = {"sounds": [snd(1000, 16), snd(1040, 5), snd(1060, 469, "bgm")], "buttons": [], "pressReplays": []}
        r = {"sounds": [snd(2000, 16), snd(2042, 5), snd(2060, 469, "bgm")], "buttons": [],
             "pressReplays": [[2041, 1040]]}
        self.assertEqual(winPress.press_identity(e, r, 1005), [(40, 42, "same")])
        r["pressReplays"] = [[2041, 1039]]
        self.assertIn("other", winPress.press_identity(e, r, 1005)[0][2])


class ScanOnlyTest(unittest.TestCase):
    NODE = ["node", "--experimental-strip-types", "--no-warnings"]
    ROOT = Path(__file__).resolve().parent.parent

    def test_scan_lines_names_what_the_text_shows(self):
        import json
        import subprocess

        lines = WinPressTest.LINES + ["600 :: A used METRONOME! | A waggled a finger",
                                      "650 :: Foe F used FIRE SPIN! | It\u2019s not very effective\u2026 | G was trapped in the vortex!"]
        code = ("import { scanLines } from './tools/frame-catcher/scanLines.mjs';"
                f"console.log(JSON.stringify(scanLines({json.dumps(lines)})));")
        out = subprocess.run(self.NODE + ["--input-type=module", "-e", code], cwd=self.ROOT, capture_output=True, text=True, check=True)
        # fcs11b added counter columns (always present, 0 here); compare the boolean scan fields only.
        COUNTERS = ("withdrew", "encoreText", "coatBounce", "speedBoostLines", "tick2", "tick1", "machOnix")
        got = json.loads(out.stdout)
        self.assertEqual({k: v for k, v in got.items() if k not in COUNTERS}, {"metronome": True, "futureSightHit": True, "futureSightWin": True, "eotWin": True, "trapEff": True})
        self.assertEqual({k: got.get(k) for k in COUNTERS}, {k: 0 for k in COUNTERS})
        code = code.replace(json.dumps(lines), json.dumps(lines[:2]))
        out = subprocess.run(self.NODE + ["--input-type=module", "-e", code], cwd=self.ROOT, capture_output=True, text=True, check=True)
        self.assertEqual(set(json.loads(out.stdout).values()), {False})

    def test_scan_only_prints_one_line_per_seed_and_writes_no_trace(self):
        import subprocess
        import tempfile

        with tempfile.TemporaryDirectory() as d:
            out = subprocess.run(self.NODE + ["tools/frame-catcher/makeTrace.mjs", "--scan-only", "--seeds", "3-4", "--scene", "off",
                                              "--battles", "1", "--max-frames", "3000"], cwd=self.ROOT, capture_output=True, text=True,
                                 check=True, env={**__import__("os").environ, "TMPDIR": d})
            self.assertEqual(__import__("os").listdir(d), [])
        rows = out.stdout.strip().splitlines()
        self.assertEqual(len(rows), 2)
        self.assertRegex(rows[0], r"^seed 3: metronome=(yes|no) futureSightHit=(yes|no) futureSightWin=(yes|no) eotWin=(yes|no) trapEff=(yes|no) kingsRock=(no|player|foe|both) shellBell=(no|player|foe|both) leftovers=(no|player|foe|both) ingrain=(no|player|foe|both) earthquake=(no|player|foe|both) diveSky=(no|player|foe|both) restChesto=(no|player|foe|both) frames=\d+ battles=\d+( \w+=\S+)*$")
        self.assertTrue(rows[1].startswith("seed 4: "))


class ButtonModeTest(unittest.TestCase):
    """btn2: a trace's challenge.buttonMode picks the mode on both sides; a live trace (no field) is NORMAL, so the ROM byte is 0."""

    def test_rom_byte_values_follow_the_decomp_enum(self):
        try:
            import romRun
        except ImportError:
            self.skipTest("romRun needs the mgba venv")

        self.assertEqual(romRun.SB2_BUTTON_MODE, 0x13)
        self.assertEqual(romRun.BUTTON_MODE_BYTE, {"normal": 0, "lEqualsA": 2})

    def test_engine_run_reports_the_mode_and_a_missing_field_is_normal(self):
        text = (Path(__file__).resolve().parent / "frame-catcher" / "engineRun.mjs").read_text()
        self.assertIn('buttonMode: c.buttonMode ?? "normal"', text)
        text = (Path(__file__).resolve().parent / "frame-catcher" / "romRun.py").read_text()
        self.assertIn('facts.get("buttonMode") or "normal"', text)


class VerdictLines(unittest.TestCase):
    """tlp8: tools/frame-catcher/verdicts.py, the one line per trace at the end of run.sh."""

    def test_one_line_per_trace_with_gameplay_menus_and_sound_differences(self):
        import json
        import tempfile

        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            for name, gp, sounds in (("a", {"verdict": "identical", "compared": 5, "engineMenus": 5, "differingMenus": 0}, []),
                                     ("b", {"verdict": "different", "compared": 6, "engineMenus": 7, "differingMenus": 2}, [1, 2, 3])):
                (root / name).mkdir()
                (root / name / "findings.json").write_text(json.dumps({"soundDifferences": sounds, "pictureDifferences": [{"pixels": 9}, {"pixels": 3}], "driver": {"anchors": [6, 7]}}))
                (root / name / "gameplay.json").write_text(json.dumps(gp))
            (root / "c").mkdir()
            (root / "c" / "skipped.txt").write_text("no draft finished\n")
            (root / "d").mkdir()
            (root / "d" / "failed.txt").write_text("engine run failed (engine.log)\n")
            (root / ".e.tmp.1").mkdir()
            self.assertEqual(verdicts.verdict_lines(root), [
                "verdict a: gameplay identical; 5/5 menus compared; sound differences 0; picture diffs 1",
                "verdict b: gameplay DIFFERENT (2 differing); 6/7 menus compared; sound differences 3; picture diffs 1",
                "verdict c: skipped (no draft finished)",
                "verdict d: FAILED (engine run failed (engine.log))",
            ])


if __name__ == "__main__":
    unittest.main()
