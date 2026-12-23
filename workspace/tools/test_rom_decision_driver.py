#!/usr/bin/env python3
"""Emulator-free tests for tools/audio/romDecisionDriver.py and soundEventProbe.drive_lab (run: python3 -m unittest tools.test_rom_decision_driver)."""

from __future__ import annotations

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent / "audio"))
sys.path.insert(0, str(Path(__file__).resolve().parent))

import romDecisionDriver as rd  # noqa: E402
from test_sound_event_probe_args import load_probe  # noqa: E402

FUNCS = {"HandleInputChooseAction": 0x1000, "HandleInputChooseMove": 0x2000, "WaitForMonSelection": 0x3000, "Task_HandleChooseMonInput": 0x4000}
SWITCH_FUNCS = {**FUNCS, "HandleMoveSwitching": 0x5000}
MAP = """ .text          0x08057458     0x5cc0 src/battle_controller_player.o
 .text          0x08100000      0x100 src/battle_controller_pokedude.o
"""
NM = """08057458 t HandleInputChooseAction
0810001c t HandleInputChooseAction
0805a000 t HandleInputChooseMove
08059000 t WaitForMonSelection
0806a000 T Task_HandleChooseMonInput
         U undefined_thing
08000000 r some_rodata
"""


def obs(func="other", action=0, move=0, slot=0, tasks=(), outcome=0, sig=0, order=None, multi=0):
    return {**({} if order is None else {"partyOrder": order}), "func": {"action": 0x1001, "move": 0x2001, "party": 0x3001, "switching": 0x5001}.get(func, 0x9001), "actionCursor": action, "moveCursor": move,
            "slotId": slot, "partyTasks": [0x4000] if tasks else [], "outcome": outcome, "sig": sig, "multiCursor": multi}


def run(driver, observations):
    """One step per observation; returns the buttons list per frame."""
    out = []
    for o in observations:
        out.append(driver.step(o))
        driver.advanced()
    return out


class StaticHelpersTest(unittest.TestCase):
    def test_player_text_range(self):
        self.assertEqual(rd.player_text_range(MAP), (0x08057458, 0x08057458 + 0x5CC0))
        with self.assertRaises(SystemExit):
            rd.player_text_range("nothing")

    def test_parse_nm_keeps_duplicates_and_drops_noise(self):
        nm = rd.parse_nm(NM)
        self.assertEqual(nm["HandleInputChooseAction"], [0x08057458, 0x0810001C])
        self.assertNotIn("undefined_thing", nm)
        self.assertNotIn("some_rodata", nm)

    def test_pick_funcs_prefers_the_player_copy(self):
        funcs = rd.pick_funcs(rd.parse_nm(NM), rd.player_text_range(MAP))
        self.assertEqual(funcs["HandleInputChooseAction"], 0x08057458)
        self.assertEqual(funcs["Task_HandleChooseMonInput"], 0x0806A000)

    def test_pick_funcs_rejects_an_ambiguous_name(self):
        nm = rd.parse_nm(NM.replace("08057458 t HandleInputChooseAction", "09000000 t HandleInputChooseAction"))
        with self.assertRaises(SystemExit):
            rd.pick_funcs(nm, rd.player_text_range(MAP))

    def test_load_decisions_validates(self):
        good = [{"kind": "move", "slot": 3, "menuOpenFrame": 1, "commitFrame": 9}, {"kind": "switch", "partyIndex": 2, "menuOpenFrame": 20, "commitFrame": 30}]
        self.assertEqual(rd.load_decisions({"decisions": good}), good)
        self.assertEqual(rd.load_decisions(good), good)
        for bad in ({"kind": "move", "slot": 4}, {"kind": "switch", "partyIndex": 6}, {"kind": "item"}, {"kind": "move"}):
            with self.assertRaises(SystemExit):
                rd.load_decisions([bad])

    def test_rle_merges_equal_neighbours(self):
        self.assertEqual(rd.rle([[], [], ["A"], [], ["A"], ["A"]]),
                         [{"frames": 2, "buttons": []}, {"frames": 1, "buttons": ["A"]}, {"frames": 1, "buttons": []}, {"frames": 2, "buttons": ["A"]}])
        self.assertEqual(rd.rle([]), [])


class RomDriverTest(unittest.TestCase):
    def test_classify_masks_the_thumb_bit_and_checks_the_party_task(self):
        d = rd.RomDriver([], FUNCS)
        self.assertEqual(d.classify(obs("action")), "action")
        self.assertEqual(d.classify(obs("move")), "move")
        self.assertEqual(d.classify(obs("party", tasks=True)), "party-choose")
        self.assertEqual(d.classify(obs("party")), "party-other")
        self.assertEqual(d.classify(obs("other")), "other")

    def test_action_menu_moves_the_cursor_to_fight_then_presses_a(self):
        d = rd.RomDriver([{"kind": "move", "slot": 0}], FUNCS)
        self.assertEqual(d.step(obs("action", action=3)), ["LEFT"])
        d.advanced()
        self.assertEqual(d.step(obs("action", action=3)), [])  # release frame after a press
        d.advanced()
        self.assertEqual(d.step(obs("action", action=2)), ["UP"])
        d.advanced()
        d.step(obs("action", action=2))
        d.advanced()
        self.assertEqual(d.step(obs("action", action=0)), ["A"])

    def test_a_forced_move_decision_is_consumed_at_the_action_menu(self):
        # parity-mac: forced Struggle / Encore turns open no move menu on the ROM (battle_main.c:4184-4197)
        d = rd.RomDriver([{"kind": "move", "slot": 2, "forced": True}, {"kind": "move", "slot": 1}], FUNCS)
        self.assertEqual(run(d, [obs("action", action=0), obs("action", action=0)]), [["A"], []])
        self.assertEqual(d.index, 1)
        self.assertEqual(d.anchors, [{"index": 0, "kind": "move", "menuOpenFrame": 0, "commitFrame": 1}])
        # the action handler is still installed on the commit frames: no second decision is consumed there
        self.assertEqual(d.step(obs("action", action=0)), [])
        self.assertEqual(d.index, 1)
        d.advanced()
        d.step(obs("other"))
        d.advanced()
        # the next turn's action menu, then its move menu, take decision 1 as usual
        self.assertEqual(run(d, [obs("action", action=0), obs("action", action=0), obs("move", move=1)])[-1], ["A"])
        self.assertTrue(d.done())

    def test_move_menu_navigates_the_2x2_grid_and_records_the_anchor(self):
        d = rd.RomDriver([{"kind": "move", "slot": 3}], FUNCS)
        frames = [obs("move", move=0), obs("move", move=0), obs("move", move=1), obs("move", move=1), obs("move", move=3)]
        self.assertEqual(run(d, frames), [["RIGHT"], [], ["DOWN"], [], ["A"]])
        self.assertTrue(d.done())
        self.assertEqual(d.anchors, [{"index": 0, "kind": "move", "menuOpenFrame": 0, "moveMenuFrame": 0, "commitFrame": 5}])

    def test_commit_frame_still_showing_the_move_menu_is_not_reentered(self):
        d = rd.RomDriver([{"kind": "move", "slot": 0}, {"kind": "move", "slot": 1}], FUNCS)
        first = run(d, [obs("move", move=0), obs("move", move=0)])
        self.assertEqual(first[0], ["A"])
        self.assertEqual(d.index, 1)
        self.assertEqual(first[1], [])  # release frame
        # the old handler is still installed on the next frame: pulse instead of consuming decision 1
        self.assertEqual(d.step(obs("move", move=0)), [])
        self.assertEqual(d.index, 1)

    def test_party_menu_uses_slot_id_closed_loop(self):
        d = rd.RomDriver([{"kind": "switch", "partyIndex": 2}], FUNCS)
        seq = run(d, [obs("party", slot=0, tasks=True), obs("party", slot=0, tasks=True), obs("party", slot=1, tasks=True),
                      obs("party", slot=1, tasks=True), obs("party", slot=2, tasks=True)])
        self.assertEqual(seq, [["DOWN"], [], ["DOWN"], [], ["A"]])
        self.assertEqual(d.anchors, [])  # bal1: a real switch's anchor stays open until the SEND OUT confirm (or the menu closing)
        d.step(obs("other"))
        self.assertEqual(d.anchors[0]["kind"], "switch")
        up = rd.RomDriver([{"kind": "switch", "partyIndex": 1}], FUNCS)
        self.assertEqual(up.step(obs("party", slot=3, tasks=True)), ["UP"])

    def test_menu_slot_follows_gBattlePartyCurrentOrder_after_a_roar(self):
        order = [0x10, 0x23, 0x45]  # seed 11: Roar swapped battle slots 0 and 1 (SwitchPartyOrder); party id 0 now sits in menu slot 1
        self.assertEqual([rd.menu_slot_for_party_id(order, i) for i in range(6)], [1, 0, 2, 3, 4, 5])
        self.assertEqual([rd.menu_slot_for_party_id([0x01, 0x23, 0x45], i) for i in range(6)], list(range(6)))
        self.assertEqual([rd.menu_slot_for_party_id(None, i) for i in range(3)], [0, 1, 2])
        d = rd.RomDriver([{"kind": "switch", "partyIndex": 0}], FUNCS)
        self.assertEqual(d.step(obs("party", slot=0, tasks=True, order=order)), ["DOWN"])  # not the fainted slot 0
        d.advanced(); d.step(obs("party", slot=0, tasks=True, order=order)); d.advanced()
        self.assertEqual(d.step(obs("party", slot=1, tasks=True, order=order)), ["A"])
        d.advanced(); d.step(obs("other"))
        self.assertEqual(d.anchors[0]["kind"], "switch")

    def test_party_submenu_and_message_waits_pulse_a_with_a_17_frame_period(self):
        d = rd.RomDriver([{"kind": "switch", "partyIndex": 1}], FUNCS)
        presses = [i for i, b in enumerate(run(d, [obs("other", sig=i) for i in range(40)])) if b == ["A"]]
        self.assertEqual(presses[0], 15)
        self.assertEqual(presses[1] - presses[0], 17)  # 16 pulse phases + the release frame

    def test_outcome_stops_the_driver(self):
        d = rd.RomDriver([{"kind": "move", "slot": 0}], FUNCS)
        self.assertIsNone(d.step(obs("move", outcome=2)))

    def test_after_the_outcome_the_drive_runs_on_until_the_end_turn_handler(self):
        # parity-mac: the deciding turn is still running when gBattleOutcome is set (ROM seed 1181: a pending Future Sight rolls after it)
        funcs = {**FUNCS, "HandleEndTurn_BattleWon": 0x7000, "HandleEndTurn_BattleLost": 0x7100}
        d = rd.RomDriver([], funcs)
        running = {**obs("other", outcome=1), "mainFunc": 0x5001}
        out = []
        for _ in range(20):
            out.append(d.step(running))
            d.advanced()
        self.assertNotIn(None, out)  # still driving
        self.assertIn(["A"], out)  # and pulsing A for the remaining messages
        self.assertIsNone(d.step({**obs("other", outcome=1), "mainFunc": 0x7001}))  # Thumb bit masked: the handler started
        # an observation without mainFunc (older probes) keeps the old behaviour
        self.assertIsNone(rd.RomDriver([], funcs).step(obs("other", outcome=1)))

    def test_unplanned_menus_raise(self):
        with self.assertRaises(rd.DriverError) as cm:
            rd.RomDriver([], FUNCS).step(obs("action"))
        self.assertEqual(cm.exception.reason, "action menu without a move decision")
        with self.assertRaises(rd.DriverError):
            rd.RomDriver([{"kind": "switch", "partyIndex": 1}], FUNCS).step(obs("move"))
        with self.assertRaises(rd.DriverError):
            rd.RomDriver([{"kind": "move", "slot": 0}], FUNCS).step(obs("party", tasks=True))

    # parity-mac fourth pass: voluntary switches, refusal probes, refused decisions.
    SEL = {**FUNCS, "HandleTurnActionSelectionState": 0x8000}

    def test_a_voluntary_switch_goes_to_pokemon_then_picks_the_party_slot(self):
        d = rd.RomDriver([{"kind": "switch", "partyIndex": 2, "voluntary": True}], FUNCS)
        self.assertEqual(d.step(obs("action", action=1)), ["LEFT"])
        d.advanced(); d.step(obs("action", action=0)); d.advanced()  # release frame
        self.assertEqual(d.step(obs("action", action=0)), ["DOWN"])
        d.advanced(); d.step(obs("action", action=2)); d.advanced()
        self.assertEqual(d.step(obs("action", action=2)), ["A"])
        self.assertEqual((d.index, d.opened), (0, 1))  # one anchor, not consumed at the action menu
        d.advanced(); d.step(obs("other")); d.advanced()
        self.assertEqual(d.step(obs("party", slot=0, tasks=True)), ["DOWN"])
        d.advanced(); d.step(obs("party", slot=1, tasks=True)); d.advanced()
        self.assertEqual(d.step(obs("party", slot=1, tasks=True)), ["DOWN"])
        d.advanced(); d.step(obs("party", slot=2, tasks=True)); d.advanced()
        self.assertEqual(d.step(obs("party", slot=2, tasks=True)), ["A"])
        d.advanced(); d.step(obs("other"))
        self.assertEqual((d.index, d.pending), (1, "real"))

    CLOSE = {**FUNCS, "Task_ClosePartyMenuAndSetCB2": 0x4800}

    def test_a_real_switch_commits_at_the_send_out_confirm_not_the_first_a(self):
        # bal1: the first A in the party menu only opens SEND OUT / SHIFT / SUMMARY; CursorCb_SendMon (the confirm) starts Task_ClosePartyMenuAndSetCB2
        for decision in ({"kind": "switch", "partyIndex": 1}, {"kind": "switch", "partyIndex": 1, "voluntary": True}):
            d = rd.RomDriver([decision], self.CLOSE)
            self.assertEqual(d.step(obs("party", slot=1, tasks=True)), ["A"])
            self.assertEqual(d.anchors, [])
            for _ in range(40):  # the submenu: the pulse presses A again 16 frames later; the party menu stays up
                d.advanced()
                d.step({**obs("party", slot=1, tasks=True), "partyTasks": [0x4000]})
            self.assertEqual(d.anchors, [])
            d.advanced(); d.step({**obs("party", slot=1), "partyTasks": [0x4800]})  # the frame after the confirm A
            frame = d.frame
            self.assertEqual(len(d.anchors), 1)
            self.assertEqual(d.anchors[0]["commitFrame"], frame)
            self.assertGreater(frame, 40)
            self.assertTrue(d.done())

    def test_a_refusal_probe_still_closes_at_its_first_a(self):
        d = rd.RomDriver([{"kind": "switch-refused", "partyIndex": 1}], self.CLOSE)
        self.assertEqual(d.step(obs("party", slot=1, tasks=True)), ["A"])
        self.assertEqual(d.anchors[0]["commitFrame"], 1)

    def test_a_forced_replacement_at_the_action_menu_is_unplanned(self):
        with self.assertRaises(rd.DriverError):
            rd.RomDriver([{"kind": "switch", "partyIndex": 1}], FUNCS).step(obs("action"))

    def test_the_action_menu_again_without_a_turn_is_a_refused_decision(self):
        sel = {"mainFunc": 0x8001}
        d = rd.RomDriver([{"kind": "move", "slot": 0}, {"kind": "move", "slot": 1}], self.SEL)
        run(d, [{**obs("action"), **sel}, {**obs("other"), **sel}, {**obs("move"), **sel}, {**obs("other"), **sel}])
        self.assertEqual((d.index, d.pending, d.left_selection), (1, "real", False))
        with self.assertRaises(rd.DriverError) as cm:
            run(d, [{**obs("other"), **sel}] * 3 + [{**obs("action"), **sel}])
        self.assertEqual(cm.exception.dump["reason"], "rom-refused-decision")
        # the same menus with a turn in between (gBattleMainFunc left the selection function) are a normal next turn
        d = rd.RomDriver([{"kind": "move", "slot": 0}, {"kind": "move", "slot": 1}], self.SEL)
        run(d, [{**obs("action"), **sel}, {**obs("other"), **sel}, {**obs("move"), **sel}, {**obs("other"), "mainFunc": 0x9001}, {**obs("other"), **sel}])
        self.assertEqual(d.step({**obs("action"), **sel}), ["A"])
        self.assertIsNone(d.pending)

    def test_a_move_refusal_probe_expects_the_action_menu_without_a_turn(self):
        sel = {"mainFunc": 0x8001}
        d = rd.RomDriver([{"kind": "move-refused", "slot": 1}, {"kind": "move", "slot": 0}], self.SEL)
        out = run(d, [{**obs("action"), **sel}, {**obs("other"), **sel}, {**obs("move"), **sel}, {**obs("move", move=1), **sel}, {**obs("move", move=1), **sel}])
        self.assertEqual(out, [["A"], [], ["RIGHT"], [], ["A"]])
        self.assertEqual((d.index, d.pending), (1, "probe"))
        run(d, [{**obs("other"), **sel}] * 2)
        # refused as expected: the ROM re-opens the MOVE menu (battle_main.c:4380-4389) and the real decision is taken there
        self.assertEqual(d.step({**obs("move", move=1), **sel}), ["LEFT"])
        self.assertIsNone(d.pending)
        # a turn that ran after the probe means the ROM took it
        d = rd.RomDriver([{"kind": "move-refused", "slot": 0}, {"kind": "move", "slot": 0}], self.SEL)
        run(d, [{**obs("action"), **sel}, {**obs("other"), **sel}, {**obs("move"), **sel}, {**obs("other"), "mainFunc": 0x9001}])
        with self.assertRaises(rd.DriverError) as cm:
            d.step({**obs("action"), **sel})
        self.assertEqual(cm.exception.dump["reason"], "rom-accepted-refused-decision")

    def test_after_a_move_probe_a_switch_decision_backs_out_of_the_move_menu(self):
        sel = {"mainFunc": 0x8001}
        d = rd.RomDriver([{"kind": "move-refused", "slot": 0}, {"kind": "switch", "partyIndex": 1, "voluntary": True}], self.SEL)
        run(d, [{**obs("action"), **sel}, {**obs("other"), **sel}, {**obs("move"), **sel}, {**obs("other"), **sel}])
        self.assertEqual(d.step({**obs("move"), **sel}), ["B"])  # the re-opened move menu
        d.advanced(); d.step({**obs("other"), **sel}); d.advanced()
        self.assertEqual(d.step({**obs("action"), **sel}), ["DOWN"])  # POKEMON

    def test_a_refused_real_move_shows_the_move_menu_again(self):
        sel = {"mainFunc": 0x8001}
        d = rd.RomDriver([{"kind": "move", "slot": 0}, {"kind": "move", "slot": 1}], self.SEL)
        run(d, [{**obs("action"), **sel}, {**obs("other"), **sel}, {**obs("move"), **sel}, {**obs("other"), **sel}])
        with self.assertRaises(rd.DriverError) as cm:
            d.step({**obs("move"), **sel})
        self.assertEqual(cm.exception.dump["reason"], "rom-refused-decision")

    def test_a_switch_refusal_probe_pulses_a_then_backs_out_with_b(self):
        sel = {"mainFunc": 0x8001}
        d = rd.RomDriver([{"kind": "switch-refused", "partyIndex": 1}, {"kind": "move", "slot": 0}], self.SEL)
        run(d, [{**obs("action"), **sel}, {**obs("action"), **sel}, {**obs("action", action=2), **sel}, {**obs("other"), **sel}])
        run(d, [{**obs("party", slot=0, tasks=True), **sel}, {**obs("party", slot=1, tasks=True), **sel}])
        self.assertEqual(d.step({**obs("party", slot=1, tasks=True), **sel}), ["A"])
        self.assertEqual((d.index, d.pending), (1, "probe"))
        d.advanced()
        pressed = [b for b in run(d, [{**obs("party", slot=1, tasks=True, sig=i), **sel} for i in range(400)]) if b]
        self.assertIn(["A"], pressed[:4])
        self.assertEqual(pressed[-1], ["B"])
        self.assertEqual(d.step({**obs("action", action=2), **sel}), ["UP"])  # back at the action menu, no turn ran: the real decision starts

    def test_a_committed_switch_that_keeps_the_party_menu_open_is_refused_by_the_rom(self):
        d = rd.RomDriver([{"kind": "switch", "partyIndex": 0}], FUNCS)
        self.assertEqual(d.step(obs("party", slot=0, tasks=True)), ["A"])
        d.advanced()
        with self.assertRaises(rd.DriverError) as cm:
            run(d, [obs("party", slot=0, tasks=True, sig=i) for i in range(rd.PARTY_COMMIT_FRAME_CAP + 5)])
        self.assertEqual(cm.exception.dump["reason"], "rom-refused-switch")

    def test_watchdog_fires_after_a_frozen_signature_with_a_state_dump(self):
        d = rd.RomDriver([{"kind": "move", "slot": 0}], FUNCS, watchdog=50)
        with self.assertRaises(rd.DriverError) as cm:
            run(d, [obs("other", sig=7)] * 80)
        self.assertEqual(cm.exception.reason, "no progress for 50 frames")
        self.assertEqual(cm.exception.dump["reason"], "watchdog")
        self.assertEqual(cm.exception.dump["nextDecision"], {"kind": "move", "slot": 0})

    def test_move_switching_is_classified_only_when_the_function_is_known(self):
        self.assertEqual(rd.RomDriver([], SWITCH_FUNCS).classify(obs("switching")), "switching")
        self.assertEqual(rd.RomDriver([], FUNCS).classify(obs("switching")), "other")

    def test_a_planned_move_switch_selects_the_source_swaps_at_the_target_and_then_picks_the_moved_slot(self):
        # rpa5: swap slots 2 and 1 (entry cursor 0 -> RIGHT is bit 0 -> slot 1), then choose slot 1 (where the policy's move now sits)
        plan = {"kind": "move", "slot": 1, "moveSwitch": {"source": 2, "target": 1, "moveId": 5}}
        d = rd.RomDriver([plan], SWITCH_FUNCS)
        frames = [obs("move", move=0), obs("move", move=0),          # DOWN to the source's row...
                  obs("move", move=2), obs("move", move=2), obs("switching", move=2, multi=0), obs("switching", move=2, multi=0),
                  obs("switching", move=2, multi=1), obs("switching", move=2, multi=1),
                  obs("move", move=1)]
        out = run(d, frames)
        self.assertEqual(out[0], ["DOWN"])
        self.assertEqual(out[2], ["SELECT"])
        self.assertEqual(out[3], [])
        self.assertEqual(out[4], ["RIGHT"])
        self.assertEqual(out[6], ["A"])
        self.assertEqual(out[8], ["A"])  # back at the move menu on slot 1: the policy's move is picked
        self.assertTrue(d.done())
        anchor = d.anchors[0]
        self.assertEqual(anchor["moveSwitch"], {"source": 2, "target": 1, "selectFrame": 3, "entryTarget": 0, "cursorAfter": 1, "confirmFrame": 8})

    def test_fact_requests_come_before_the_select_and_after_the_confirm(self):
        plan = {"kind": "move", "slot": 0, "moveSwitch": {"source": 0, "target": 1, "moveId": 5}}
        d = rd.RomDriver([plan], SWITCH_FUNCS)
        seen = []
        for o in [obs("move", move=0), obs("move", move=0), obs("switching", move=0, multi=1), obs("switching", move=0, multi=1), obs("move", move=1), obs("move", move=1)]:
            d.step(o)
            seen.append(d.take_fact_requests())
            d.advanced()
        self.assertEqual(seen, [["before"], [], [], [], ["after"], []])
        self.assertEqual(d.switch_state["entryTarget"], 1)  # the ROM's entry cursor for source 0 is 1: no D-pad press needed

    def test_the_target_needs_both_bits_walked_in_the_roms_order(self):
        plan = {"kind": "move", "slot": 3, "moveSwitch": {"source": 3, "target": 0, "moveId": 5}}
        d = rd.RomDriver([plan], SWITCH_FUNCS)
        run(d, [obs("move", move=3), obs("move", move=3)])  # SELECT, release
        out = run(d, [obs("switching", move=3, multi=0), obs("switching", move=3, multi=0)])
        self.assertEqual(out, [["A"], []])  # entry cursor 0 is already the target

    def test_a_rom_that_ignores_select_is_reported(self):
        plan = {"kind": "move", "slot": 0, "moveSwitch": {"source": 0, "target": 1, "moveId": 5}}
        d = rd.RomDriver([plan], SWITCH_FUNCS)
        with self.assertRaises(rd.DriverError) as ctx:
            run(d, [obs("move", move=0)] * 8)
        self.assertEqual(ctx.exception.reason, "the ROM ignored SELECT in the move menu (no HandleMoveSwitching)")

    def test_the_prompt_without_a_plan_is_an_error(self):
        d = rd.RomDriver([{"kind": "move", "slot": 0}], SWITCH_FUNCS)
        with self.assertRaises(rd.DriverError):
            d.step(obs("switching", multi=0))

    def test_a_decision_without_a_plan_never_presses_select(self):
        d = rd.RomDriver([{"kind": "move", "slot": 1}], SWITCH_FUNCS)
        self.assertEqual(sum(["SELECT" in (b or []) for b in run(d, [obs("move", move=0), obs("move", move=0), obs("move", move=1)])]), 0)
        self.assertEqual(d.fact_requests, [])

    def test_load_decisions_validates_the_plan(self):
        ok = [{"kind": "move", "slot": 1, "moveSwitch": {"source": 0, "target": 1, "moveId": 5}}]
        self.assertEqual(rd.load_decisions(ok), ok)
        for bad in ({"source": 1, "target": 1}, {"source": 0, "target": 4}, {}):
            with self.assertRaises(SystemExit):
                rd.load_decisions([{"kind": "move", "slot": 0, "moveSwitch": bad}])
        with self.assertRaises(SystemExit):
            rd.load_decisions([{"kind": "switch", "partyIndex": 1, "moveSwitch": {"source": 0, "target": 1}}])

    def test_the_optional_function_is_resolved_when_present(self):
        nm = {**rd.parse_nm(NM), "HandleMoveSwitching": [0x08058138]}
        self.assertEqual(rd.pick_funcs(nm, (0x08057458, 0x08057458 + 0x5CC0))["HandleMoveSwitching"], 0x08058138)
        self.assertNotIn("HandleMoveSwitching", rd.pick_funcs(rd.parse_nm(NM), (0x08057458, 0x08057458 + 0x5CC0)))

    def test_a_moving_signature_resets_the_watchdog(self):
        d = rd.RomDriver([{"kind": "move", "slot": 0}], FUNCS, watchdog=50)
        run(d, [obs("other", sig=i // 40) for i in range(200)])


class FakeOracle:
    """A tiny scripted ROM: the move menu is shown from frame 3; pressing A there sets gBattleOutcome."""

    def __init__(self):
        self.symbols = {k: 0x1000 * (i + 1) for i, k in enumerate(
            ["gBattleMons", "gTasks", "gCurrentMove", "gRngValue", "gLastMoves", "gPartyMenu", "gBattlerControllerFuncs", "gActionSelectionCursor",
             "gMoveSelectionCursor", "gMultiUsePlayerCursor", "gBattlePartyCurrentOrder", "gBattleOutcome", "gBattlescriptCurrInstr", "gBattleMainFunc", "gBattleControllerExecFlags"])}
        self.frame, self.outcome, self.log = 0, 0, []

    def read_u8(self, addr):
        return self.outcome if addr == self.symbols["gBattleOutcome"] else 0

    def read_u16(self, addr):
        return 0

    def read_u32(self, addr):
        if addr == self.symbols["gBattlerControllerFuncs"]:
            return FUNCS["HandleInputChooseMove"] | 1 if self.frame >= 3 else 0x9001
        return self.frame // 100

    def advance(self, buttons):
        self.log.append(buttons)
        self.frame += 1
        if buttons == ["A"] and self.frame > 3:
            self.outcome = 1


class DriveLabTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.probe = load_probe()

    def test_closed_loop_run_records_segments_anchors_and_timeline(self):
        oracle = FakeOracle()
        result = self.probe.drive_lab(oracle, FUNCS, [{"kind": "move", "slot": 0}])
        self.assertEqual(result["stop"], "outcome")
        self.assertEqual(result["decisionsConsumed"], 1)
        self.assertEqual(result["outcome"], 1)
        self.assertEqual(sum(s["frames"] for s in result["segments"]), result["frames"])
        self.assertEqual(result["segments"][-1]["buttons"], ["A"])
        self.assertEqual(result["anchors"][0]["kind"], "move")
        self.assertEqual(result["timeline"][0][0], 0)

    def test_observation_carries_the_party_order_bytes(self):
        result = self.probe.drive_lab(FakeOracle(), FUNCS, [{"kind": "move", "slot": 0}])
        self.assertEqual(result["lastObs"]["partyOrder"], [0, 0, 0])

    def test_frame_cap_stops_a_run_that_never_ends(self):
        result = self.probe.drive_lab(FakeOracle(), FUNCS, [{"kind": "move", "slot": 1}, {"kind": "move", "slot": 0}], cap=20)
        self.assertEqual(result["stop"], "frame-cap")
        self.assertEqual(result["frames"], 20)


class MoveSwitchFactsTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.probe = load_probe()

    @staticmethod
    def box(personality, moves, pp, bonuses, encrypted=True, corrupt=False):
        """A 100-byte struct Pokemon: personality, OT id, a checksum over the 48 plain data bytes, and the data (xored with personality ^ ot id when `encrypted`)."""
        import struct
        from battle_lab import SUBSTRUCT_POSITIONS
        order = SUBSTRUCT_POSITIONS[personality % 24]
        plain = bytearray(48)
        struct.pack_into("<HH", plain, order[0] * 12, 25, 0)
        plain[order[0] * 12 + 8] = bonuses
        struct.pack_into("<4H", plain, order[1] * 12, *moves)
        plain[order[1] * 12 + 8:order[1] * 12 + 12] = bytes(pp)
        checksum = sum(struct.unpack("<24H", bytes(plain))) & 0xFFFF
        key = personality ^ 0x1234
        data = b"".join(struct.pack("<I", struct.unpack_from("<I", plain, o)[0] ^ (key if encrypted else 0)) for o in range(0, 48, 4))
        raw = bytearray(100)
        struct.pack_into("<II", raw, 0, personality, 0x1234)
        struct.pack_into("<H", raw, 28, checksum ^ (0xFFFF if corrupt else 0))
        raw[32:80] = data
        return bytes(raw)

    class Oracle:
        def __init__(self, raw):
            class Mem:
                u8 = raw
            self.core = type("C", (), {"memory": Mem})()

    def test_reads_moves_pp_and_bonuses_from_an_encrypted_or_a_plain_box_and_none_from_a_torn_one(self):
        from unittest.mock import patch
        from battle_lab import SUBSTRUCT_POSITIONS
        with patch.object(self.probe, "SUBSTRUCT_POSITIONS", SUBSTRUCT_POSITIONS):  # the probe module is loaded with battle_lab stubbed out
            self.reads_moves_pp_and_bonuses()

    def reads_moves_pp_and_bonuses(self):
        for personality in (0, 7, 23, 0xDEADBEEF):
            for encrypted in (True, False):
                raw = self.box(personality, [85, 98, 0, 10], [15, 30, 0, 1], 0b01_10_00_11, encrypted)
                self.assertEqual(self.probe.read_party_moves(self.Oracle(raw), 0), {"moves": [85, 98, 0, 10], "pp": [15, 30, 0, 1], "ppBonuses": 0b01_10_00_11})
        self.assertIsNone(self.probe.read_party_moves(self.Oracle(self.box(5, [1, 2, 3, 4], [1, 1, 1, 1], 0, corrupt=True)), 0))

    def test_the_record_says_applied_only_when_the_swap_was_confirmed(self):
        plan = {"kind": "move", "slot": 1, "moveSwitch": {"source": 0, "target": 1, "moveId": 5}}
        d = rd.RomDriver([plan], SWITCH_FUNCS)
        self.assertEqual(self.probe.move_switch_record(rd.RomDriver([{"kind": "move", "slot": 0}], SWITCH_FUNCS), {}, None), {})
        self.assertEqual(self.probe.move_switch_record(d, {"before": "B"}, None), {"moveSwitch": {"applied": False, "source": 0, "target": 1, "before": "B"}})
        d.switch_state = {"source": 0, "target": 1, "entryTarget": 1, "cursorAfter": 1, "selectFrame": 3, "confirmFrame": 9, "done": True}
        rec = self.probe.move_switch_record(d, {"before": "B", "after": "A"}, "E")["moveSwitch"]
        self.assertEqual((rec["applied"], rec["before"], rec["after"], rec["end"], rec["frames"]), (True, "B", "A", "E", {"select": 3, "confirm": 9}))


YESNO_FUNCS = {**FUNCS, "PlayerHandleYesNoInput": 0x6000, "HandleEndTurn_FinishBattle": 0x7000}


def yobs(func="other", **kw):
    o = obs(func, **kw)
    if func == "yesno":
        o["func"] = 0x6001
    return o


class BattleActionTest(unittest.TestCase):
    """rpa9 REPLAY_BATTLE_ACTION: the ROM driver's `action` decision, played by RAM state."""

    def play(self, action, frames, probe=None):
        want = {"kind": "action", "action": action, "turn": 0, **({} if probe is None else {"probe": probe})}
        d = rd.RomDriver([want, {"kind": "move", "slot": 0}], YESNO_FUNCS)
        out = []
        for o in frames:
            out.append(d.step(o))
            d.advanced()
        return d, out

    def test_decision_loading_accepts_actions_only_by_name(self):
        self.assertEqual(rd.BATTLE_ACTIONS[:4], ("bag", "run-no", "run-b", "run-yes"))
        self.assertEqual({k: v for k, v in rd.ACTION_CURSOR.items() if not k.startswith(("party-", "summary-", "forced-"))}, {"bag": 1, "run-no": 3, "run-b": 3, "run-yes": 3})

    def test_bag_walks_right_presses_a_and_waits_for_the_menu_to_return_by_itself(self):
        a = lambda c, f="action": yobs(f, action=c)
        frames = [a(0), a(1), a(1), a(1, "other"), a(1, "other"), a(1, "other"), a(1), a(1)]
        d, out = self.play("bag", frames)
        self.assertEqual(out[0], ["RIGHT"])
        self.assertEqual(out[1], [])
        self.assertEqual(out[2], ["A"])
        self.assertEqual(out[3:6], [[], [], []])  # no key while the message plays
        self.assertEqual(out[6], ["LEFT"])  # the visit is over: the next decision's own presses start
        rec = d.action_log[0]
        self.assertEqual((rec["action"], rec["end"], [p["key"] for p in rec["presses"]]), ("bag", "return", ["RIGHT", "A"]))
        self.assertEqual([p["frame"] for p in rec["presses"]], [0, 2])
        self.assertEqual(rec["presses"][0]["toNextInput"], 2)
        self.assertEqual(rec["presses"][1]["toNextInput"], 4)

    def test_first_delay_waits_before_the_first_key(self):
        """bfx1 ROM_REPLAY_ACTION_FIRST_DELAY: the first key goes in `firstDelay` frames after the menu is first seen (turn 1's menu loses its first keys on the ROM)."""
        a = lambda c: yobs("action", action=c)
        want = {"kind": "action", "action": "bag", "turn": 1, "firstDelay": 2}
        d = rd.RomDriver([want, {"kind": "move", "slot": 0}], YESNO_FUNCS)
        out = []
        for o in [a(0), a(0), a(0), a(1)]:
            out.append(d.step(o))
            d.advanced()
        self.assertEqual(out[:3], [[], [], ["RIGHT"]])
        self.assertEqual(d.act["presses"] or d.act["pending"]["frame"], 2)

    def test_run_no_answers_the_question_on_its_default_cursor(self):
        a = lambda c: yobs("action", action=c)
        y = lambda c: yobs("yesno", multi=c)
        o = yobs("other")
        frames = [a(1), a(1), a(3), a(3), y(1), y(1), o, o, a(3), a(3)]
        d, out = self.play("run-no", frames)
        keys = [(p["stage"], p["key"], p["cursorBefore"]) for p in d.action_log[0]["presses"]]
        self.assertEqual(keys, [("menu", "DOWN", 1), ("menu", "A", 3), ("question", "A", 1)])
        self.assertEqual(d.action_log[0]["end"], "return")

    def test_run_b_presses_b_and_run_yes_goes_up_then_a_and_ends_in_a_forfeit(self):
        a = lambda c: yobs("action", action=c)
        y = lambda c: yobs("yesno", multi=c)
        o = yobs("other")
        d, _ = self.play("run-b", [a(3), a(3), y(1), y(1), o, o, a(3), a(3)])
        self.assertEqual([(p["stage"], p["key"]) for p in d.action_log[0]["presses"]], [("menu", "A"), ("question", "B")])
        d, out = self.play("run-yes", [a(3), a(3), y(1), y(1), y(0), y(0)])
        rec = d.action_log[0]
        self.assertEqual((rec["end"], [(p["stage"], p["key"]) for p in rec["presses"]]), ("forfeit", [("menu", "A"), ("question", "UP"), ("question", "A")]))
        self.assertIsNone(rec["presses"][-1]["toNextInput"])
        self.assertEqual(out[4], ["A"])

    def test_probe_presses_one_left_n_frames_after_the_last_press(self):
        a = lambda c, f="action": yobs(f, action=c)
        frames = [a(1)] + [a(1, "other")] * 8 + [a(1)] * 6  # A at frame 0, the probe LEFT at frame 4, the menu back at frame 9
        d, out = self.play("bag", frames, probe=4)
        lefts = [i for i, o in enumerate(out) if o == ["LEFT"]]
        self.assertEqual(lefts[0], 4)
        self.assertEqual(d.action_log[0]["probe"]["n"], 4)

    def test_no_action_decision_leaves_the_old_behaviour(self):
        d = rd.RomDriver([{"kind": "move", "slot": 0}], YESNO_FUNCS)
        self.assertFalse(d.has_actions)
        self.assertEqual(d.classify(yobs("yesno")), "other")


PARTY_FUNCS = {**YESNO_FUNCS, "Task_HandleSelectionMenuInput": 0x8000, "CB2_UpdatePartyMenu": 0x8100, "CB2_InitSummaryScreen": 0x8200, "Summary_Task_HandleInput": 0x8300, "Task_HandleInput_MoveSelect": 0x8400}
TASKS = {"party": [0x4000], "sub": [0x8000], "summary": [0x8300], "msel": [0x8400]}


def pobs(screen=None, slot=0, sub=0, fade=0, cb2=0x8100, keys=0, page=0, mon=0, action=None, move=0):
    """One observation of the party-menu visit: screen party / sub / summary takes input (else the action menu when `action` is a cursor, else a busy frame)."""
    if action is not None:
        o = yobs("action", action=action)
    else:
        o = yobs("party" if screen else "other")
        o["partyTasks"] = TASKS.get(screen, [])
    o.update({"fade": fade, "cb2": cb2, "subCursor": sub, "keys": keys, "sumPage": page, "sumMon": mon, "sumMove": move, "slotId": slot})
    return o


class PartyActionTest(unittest.TestCase):
    """rpa11 REPLAY_BATTLE_ACTION=N:T:party-*: the plans, the screen readiness by RAM state, the held-key guard."""

    def driver(self, action, **want):
        return rd.RomDriver([{"kind": "action", "action": action, "turn": 0, **want}, {"kind": "move", "slot": 0}], PARTY_FUNCS)

    def feed(self, d, frames):
        out = []
        for o in frames:
            out.append(d.step(o))
            d.advanced()
        return out

    def test_the_five_plans_and_their_cursor(self):
        self.assertEqual(rd.PARTY_ACTIONS[:5], ("party-b", "party-cancel", "party-wander", "party-sub-b", "party-summary"))
        self.assertEqual(rd.PARTY_ACTIONS[5:], ("summary-pages", "summary-move", "summary-mon"))
        self.assertEqual({rd.ACTION_CURSOR[a] for a in rd.PARTY_ACTIONS}, {2})
        self.assertEqual(rd.PARTY_PLANS["party-b"], [("party", "B")])
        self.assertEqual([k for _, k in rd.PARTY_PLANS["party-wander"]], ["DOWN", "DOWN", "DOWN", "UP", "UP", "B"])
        self.assertEqual([k for _, k in rd.PARTY_PLANS["party-summary"]][:4], ["@1", "A", "DOWN", "A"])
        for plan in rd.PARTY_PLANS.values():
            self.assertTrue(all(scr in ("party", "sub", "summary", "msel") for scr, _ in plan))

    def test_party_screen_needs_the_update_callback_no_fade_and_the_live_task(self):
        d = self.driver("party-b")
        act = {}
        self.assertEqual(d.party_screen(pobs("party"), act), ("party", 0))
        self.assertEqual(d.party_screen(pobs("party", slot=3), act), ("party", 3))
        self.assertEqual(d.party_screen(pobs("party", fade=1), act), (None, None))
        self.assertEqual(d.party_screen(pobs("party", cb2=0x1234), act), (None, None))
        self.assertEqual(d.party_screen(pobs("other"), act), (None, None))
        self.assertEqual(d.party_screen(pobs("sub", sub=1), act), ("sub", 1))

    def test_summary_needs_a_fade_seen_since_its_init(self):
        d = self.driver("party-summary")
        act = {}
        self.assertEqual(d.party_screen(pobs("summary", cb2=0x8200), act), (None, None))
        self.assertEqual(d.party_screen(pobs("summary", cb2=0x8200, fade=1), act), (None, None))
        self.assertEqual(d.party_screen(pobs("summary", cb2=0x8100, page=1, mon=2), act), ("summary", 10))

    def test_move_select_is_its_own_screen_with_the_move_cursor(self):
        d = self.driver("summary-move")
        act = {}
        self.assertEqual(d.party_screen(pobs("msel", cb2=0x8200, move=3), act), (None, None))
        self.assertEqual(d.party_screen(pobs("msel", cb2=0x8200, fade=1), act), (None, None))
        self.assertEqual(d.party_screen(pobs("msel", cb2=0x8100, move=3), act), ("msel", 3))
        self.assertEqual(d.party_screen(pobs("msel", cb2=0x8100, move=4), act), ("msel", 4))
        self.assertEqual(d.party_screen(pobs("summary", cb2=0x8100, page=2, mon=1), act), ("summary", 17))

    def test_the_summary_plans_open_on_slot_one_and_leave_by_three_b(self):
        self.assertEqual(rd.PARTY_PLANS["summary-pages"], rd.SUMMARY_OPEN + [("summary", k) for k in ("RIGHT",) * 4 + ("LEFT",) * 4] + rd.SUMMARY_CLOSE)
        for a in ("summary-pages", "summary-move", "summary-mon"):
            plan = rd.PARTY_PLANS[a]
            self.assertEqual([k for _, k in plan[:4]], ["@1", "A", "DOWN", "A"])
            self.assertEqual(plan[-3:], [("summary", "B"), ("sub", "B"), ("party", "B")])
        msel = [i for i, (scr, _) in enumerate(rd.PARTY_PLANS["summary-move"]) if scr == "msel"]
        for i in msel:
            self.assertIn(rd.PARTY_PLANS["summary-move"][i - 1][0], ("summary", "msel"))

    def test_key_held_reads_the_game_key_word(self):
        self.assertTrue(rd.RomDriver.key_held({"keys": 0x2}, "B"))
        self.assertFalse(rd.RomDriver.key_held({"keys": 0x2}, "A"))
        self.assertFalse(rd.RomDriver.key_held({}, "B"))

    def test_party_b_goes_to_pokemon_presses_a_then_b_when_the_list_takes_input(self):
        a = lambda c: pobs(action=c)
        busy = pobs()
        frames = [a(0), a(0), a(2), a(2)] + [busy] * 5 + [pobs("party")] * 3 + [busy] * 3 + [a(2)] * 3
        d = self.driver("party-b")
        out = self.feed(d, frames)
        self.assertEqual(out[0], ["DOWN"])
        self.assertEqual(out[2], ["A"])
        self.assertEqual(out[4:9], [[]] * 5)
        pressed = [(i, o) for i, o in enumerate(out) if o == ["B"]]
        self.assertEqual([i for i, _ in pressed], [9])
        rec = d.action_log[0]
        self.assertEqual((rec["action"], rec["end"], [(p["stage"], p["key"]) for p in rec["presses"]]), ("party-b", "return", [("menu", "DOWN"), ("menu", "A"), ("party", "B")]))
        self.assertEqual(rec["presses"][1]["after"], "party:0")

    def test_a_key_the_game_still_holds_is_not_pressed_again(self):
        busy = pobs()
        frames = [pobs(action=2), pobs(action=2)] + [busy] * 2 + [pobs("party", keys=0x2), pobs("party", keys=0x2), pobs("party"), pobs("party")]
        d = self.driver("party-b")
        out = self.feed(d, frames)
        self.assertEqual(out[4:6], [[], []])
        self.assertEqual(out[6], ["B"])

    def test_summary_key_delay_holds_each_summary_key_that_many_frames_after_the_screen_takes_input(self):
        plan = [("summary", "DOWN"), ("summary", "UP")]
        frames = [pobs(action=2), pobs(action=2)] + [pobs()] * 3 + [pobs("summary", cb2=0x8200, fade=1)] + [pobs("summary", page=0, mon=0)] * 12 + [pobs("summary", page=0, mon=1)] * 12

        def first_keys(delay):
            old = (rd.SUMMARY_KEY_DELAY, rd.PARTY_PLANS["summary-pages"])
            rd.SUMMARY_KEY_DELAY, rd.PARTY_PLANS["summary-pages"] = delay, plan
            try:
                out = self.feed(self.driver("summary-pages"), frames)
            finally:
                rd.SUMMARY_KEY_DELAY, rd.PARTY_PLANS["summary-pages"] = old
            return [(i, o[0]) for i, o in enumerate(out) if o in (["DOWN"], ["UP"])]

        base = first_keys(0)
        self.assertEqual([k for _, k in base], ["DOWN", "UP"])
        delayed = first_keys(4)
        self.assertEqual([k for _, k in delayed], ["DOWN", "UP"])
        self.assertEqual(delayed[0][0] - base[0][0], 4)
        self.assertEqual(delayed[1][0] - base[1][0], 8)  # the second key is held back too, counted from its own step's first ready frame

    def test_the_open_probe_sends_one_down_n_frames_after_the_a_on_pokemon(self):
        frames = [pobs(action=2), pobs(action=2)] + [pobs()] * 7 + [pobs("party")] * 3
        d = self.driver("party-b", openProbe=[4, -1])
        out = self.feed(d, frames)
        downs = [i for i, o in enumerate(out) if o == ["DOWN"]]
        self.assertEqual(downs, [4])
        self.assertEqual([i for i, o in enumerate(out) if o == ["B"]], [9])  # the plan goes on once the screen takes input
        self.assertIn("openProbed", d.act)


class DraftSummaryKeysParseTest(unittest.TestCase):
    """rpa16: romRoundDriver.parse_draft_summary_keys (the module needs the emulator venv, so the function is lifted from its source)."""

    @staticmethod
    def parse():
        import ast
        import re
        src = (Path(__file__).resolve().parent / "audio" / "romRoundDriver.py").read_text()
        fn = next(n for n in ast.parse(src).body if isinstance(n, ast.FunctionDef) and n.name == "parse_draft_summary_keys")
        ns = {"re": re}
        exec(compile(ast.Module([fn], []), "romRoundDriver.py", "exec"), ns)
        return ns["parse_draft_summary_keys"]

    def test_the_move_select_keys_and_no_ops_are_accepted_with_a_delay(self):
        self.assertEqual(self.parse()("right,A,DOWN+3,B,select,START+13"), ["RIGHT", "A", "DOWN+3", "B", "SELECT", "START+13"])

    def test_other_keys_a_delay_past_13_and_thirteen_keys_are_refused(self):
        self.assertEqual(len(self.parse()(",".join(["A"] * 12))), 12)
        for bad in ("L", "R", "A+14", "SELECT+", ",".join(["A"] * 13)):
            with self.assertRaises(SystemExit):
                self.parse()(bad)


class SummaryKeyPumpTest(unittest.TestCase):
    """rpa20: romRoundDriver.SummaryKeyPump (shared by the rental summary and the swap screen's), lifted from its source with a fake ROM: what the swap's SUMMARY_MODE_NORMAL select refuses or takes."""

    HANDLE, MSEL, SCREEN = 0x1000, 0x2000, 0x4000
    CUR, PAGE, FIRST, SECOND = 0x40BE, 0x40C0, 0x40C6, 0x40C7
    SWIT = 0x3000

    def pump(self, keys, normal, page=2, move=0):
        import ast
        import re
        src = (Path(__file__).resolve().parent / "audio" / "romRoundDriver.py").read_text()
        cls = next(n for n in ast.parse(src).body if isinstance(n, ast.ClassDef) and n.name == "SummaryKeyPump")
        mem = {self.SCREEN + self.PAGE: page, self.SCREEN + self.CUR: 0, self.SCREEN + self.FIRST: move, 0x5000: self.SCREEN, 0x6000: 0, 0x6007: 0}

        class Sep:
            read_party_moves = staticmethod(lambda oracle, base: None)

        class Rom:
            o = None
            sym = {"gPaletteFade": 0x6000, "gRngValue": 0x7000, "gPlayerParty": 0x8000, "gMain": 0x9000}
            u8 = staticmethod(lambda a: mem.get(a, 0))
            u16 = staticmethod(lambda a: mem.get(a, 0))
            u32 = staticmethod(lambda a: mem.get(a, 0))

        class RoundError(Exception):
            pass

        ns = {"summary_statics": lambda: {"Task_HandleInput": self.HANDLE, "Task_HandleInput_MoveSelect": self.MSEL, "Task_HandleInput_MovePositionSwitch": self.SWIT, "sMonSummaryScreen": 0x5000},
              "PALETTE_FADE_ACTIVE": 7, "PALETTE_FADE_ACTIVE_BIT": 0x80, "SUMMARY_PAGE": self.PAGE, "SUMMARY_CUR_MON": self.CUR, "SUMMARY_FIRST_MOVE": self.FIRST, "SUMMARY_SECOND_MOVE": self.SECOND, "PARTY_MON_SIZE": 100, "sep": Sep, "GMAIN_HELD_KEYS_RAW": 0x28, "GBA_KEYS_MASK": 0x3FF, "SELECT_STAY_KEYS": ("UP", "DOWN", "LEFT", "RIGHT", "SELECT", "START"), "SELECT_KEY_LOST_FRAMES": 6,
              "RoundError": RoundError, "lcg_distance": lambda a, b: 0}
        mode = next(n for n in ast.parse(src).body if isinstance(n, ast.FunctionDef) and n.name == "summary_input_mode")
        exec(compile(ast.Module([mode, cls], []), "romRoundDriver.py", "exec"), ns)
        self.mem = mem
        return ns["SummaryKeyPump"](Rom, keys, "--summary-keys", normal=normal), RoundError

    FADES = [[1, 1], [2, 0], [3, 1], [4, 0]]

    def test_a_on_a_move_of_the_swap_select_starts_the_position_switch_and_the_rental_select_closes(self):
        swap, _ = self.pump(["A"], True)
        self.assertEqual(swap.step({self.MSEL: 1}, 10, {"aFrame": 0}, self.FADES), (["A"], "dsum-key"))
        self.assertEqual(swap.pending["aOnMove"], "swit")
        rental, _ = self.pump(["A"], False)
        self.assertEqual(rental.step({self.MSEL: 1}, 10, {"aFrame": 0}, self.FADES), (["A"], "dsum-key"))
        self.assertNotIn("aOnMove", rental.pending)

    def test_the_position_switch_is_an_input_mode_of_its_own_and_is_never_left_open(self):
        swap, err = self.pump(["DOWN", "B"], True)
        self.assertEqual(swap.ready({self.SWIT: 1}, self.FADES), "swit")
        with self.assertRaises(err):
            swap.settled_check({self.SWIT: 1}, self.FADES)
        self.assertEqual(swap.step({self.SWIT: 1}, 10, {"aFrame": 0}, self.FADES), (["DOWN"], "dsum-key"))

    def test_a_on_cancel_of_the_swap_select_is_taken(self):
        swap, _ = self.pump(["A"], True, move=4)
        self.assertEqual(swap.step({self.MSEL: 1}, 10, {"aFrame": 0}, self.FADES), (["A"], "dsum-key"))

    def test_no_key_is_sent_before_the_fade_in_ended(self):
        swap, _ = self.pump(["RIGHT"], True, page=0)
        self.assertEqual(swap.step({self.HANDLE: 1}, 10, {"aFrame": 0}, self.FADES[:3]), ([], "dsum-open"))
        self.assertEqual(swap.step({self.HANDLE: 1}, 11, {"aFrame": 0}, self.FADES), (["RIGHT"], "dsum-key"))

    def test_a_select_left_open_is_refused_at_the_end(self):
        swap, err = self.pump(["A"], True, move=4)
        with self.assertRaises(err):
            swap.settled_check({self.MSEL: 1}, self.FADES)

    HELD = 0x9000 + 0x28

    def select_down(self, normal=False, first=0, cursor_at=2, read_at=1, release_at=3, key="DOWN", bits=0x80):
        """rpa24: one DOWN in the move select; the ROM reads the press at advance `read_at` after it, applies it `cursor_at` after, and reads the release at `release_at`. Returns (the key log row, the advance it finished at)."""
        pump, _ = self.pump([key], normal, move=first)
        live = {self.MSEL: 1}
        self.assertEqual(pump.step(live, 10, {"aFrame": 0}, self.FADES), ([key], "dsum-key"))
        pump.pressed(10)
        for t in range(11, 40):
            self.mem[self.HELD] = bits if read_at <= t - 10 < release_at else 0
            if t - 10 >= cursor_at:
                self.mem[self.SCREEN + self.FIRST] = (first + 1) % 5
            pump.step(live, t, {"aFrame": 0}, self.FADES)
            if pump.key_log:
                return pump.key_log[0], t - 10
        raise AssertionError("the key never finished")

    def test_a_down_in_the_select_is_done_when_its_release_was_read_with_the_cursor_after_the_change(self):
        k, adv = self.select_down()
        self.assertEqual((adv, k["accepted"], k["move"], k["readFrame"], k["cursorFrame"], k["nextFrame"], k["readSpan"]), (3, True, 1, 11, 12, 13, 2))
        k, adv = self.select_down(cursor_at=1, release_at=4)
        self.assertEqual((adv, k["accepted"], k["move"], k["cursorFrame"], k["readSpan"]), (4, True, 1, 11, 3))

    def test_a_key_the_select_never_read_is_lost_and_not_accepted(self):
        pump, _ = self.pump(["DOWN"], False)
        live = {self.MSEL: 1}
        pump.step(live, 10, {"aFrame": 0}, self.FADES)
        pump.pressed(10)
        for t in range(11, 20):
            pump.step(live, t, {"aFrame": 0}, self.FADES)
        k = pump.key_log[0]
        self.assertEqual((k["accepted"], k["move"], "readFrame" in k, "cursorFrame" in k, k["nextFrame"], "readSpan" in k), (False, 0, False, False, 17, False))

    def test_a_read_key_that_moves_no_cursor_is_not_accepted(self):
        pump, _ = self.pump(["SELECT"], False)
        live = {self.MSEL: 1}
        pump.step(live, 10, {"aFrame": 0}, self.FADES)
        pump.pressed(10)
        for t in range(11, 20):
            self.mem[self.HELD] = 4 if t == 11 else 0
            pump.step(live, t, {"aFrame": 0}, self.FADES)
        k = pump.key_log[0]
        self.assertEqual((k["accepted"], k["readFrame"], k["nextFrame"]), (False, 11, 12))

    def test_the_position_switch_reads_its_own_second_cursor(self):
        pump, _ = self.pump(["DOWN"], True)
        live = {self.SWIT: 1}
        self.assertEqual(pump.step(live, 10, {"aFrame": 0}, self.FADES), (["DOWN"], "dsum-key"))
        pump.pressed(10)
        for t in range(11, 20):
            self.mem[self.HELD] = 0x80 if 1 <= t - 10 < 3 else 0
            if t - 10 >= 2:
                self.mem[self.SCREEN + self.SECOND] = 1
            pump.step(live, t, {"aFrame": 0}, self.FADES)
        k = pump.key_log[0]
        self.assertEqual((k["accepted"], k["move2"], k["cursorFrame"], k["nextFrame"], k["modeAfter"]), (True, 1, 12, 13, "swit"))

    def test_keys_that_change_the_input_task_keep_the_task_ready_rule(self):
        pump, _ = self.pump(["B"], False)
        live = {self.MSEL: 1}
        pump.step(live, 10, {"aFrame": 0}, self.FADES)
        pump.pressed(10)
        self.assertNotIn("cursorAtPress", pump.pending)
        pump.step({self.HANDLE: 1}, 11, {"aFrame": 0}, self.FADES)
        self.assertEqual(pump.key_log[0]["modeAfter"], "summary")
        self.assertNotIn("accepted", pump.key_log[0])


class ForcedMenuActionTest(unittest.TestCase):
    """rpa14 REPLAY_BATTLE_ACTION=N:T:forced-*: armed at the turn's action menu, played at the first forced replacement menu, then the planned switch."""

    def driver(self, action):
        return rd.RomDriver([{"kind": "action", "action": action, "turn": 0, "menuOpenFrame": 0, "commitFrame": None}, {"kind": "move", "slot": 0}, {"kind": "switch", "partyIndex": 1}, {"kind": "move", "slot": 0}], PARTY_FUNCS)

    def to_forced_menu(self, d):
        d.step(yobs("action", action=0)); d.advanced()
        for _ in range(4):
            d.step(yobs("move", move=0)); d.advanced()
        for _ in range(3):
            d.step(yobs("other")); d.advanced()

    def test_the_plans_are_pinned_and_a_party_screen_only_plan(self):
        self.assertEqual(rd.FORCED_ACTIONS, ("forced-summary", "forced-b"))
        self.assertEqual(rd.FORCED_PLANS["forced-b"], [("party", "B"), ("party", "@cancel"), ("party", "A"), ("party", "@1"), ("party", "B")])
        self.assertEqual(rd.FORCED_PLANS["forced-summary"][:4], [("party", "@1"), ("party", "A"), ("sub", "DOWN"), ("sub", "A")])
        self.assertEqual(rd.FORCED_PLANS["forced-summary"][-3:], [("summary", "B"), ("sub", "B"), ("party", "B")])
        self.assertTrue(set(rd.FORCED_ACTIONS) <= set(rd.BATTLE_ACTIONS) and not set(rd.FORCED_ACTIONS) & set(rd.PARTY_ACTIONS))

    def test_forced_b_is_armed_without_a_visit_and_plays_at_the_forced_menu_then_the_switch_follows(self):
        d = self.driver("forced-b")
        self.to_forced_menu(d)
        self.assertEqual(d.action_log[0]["presses"], [])
        self.assertIsNotNone(d.forced_armed)
        slot, held, keys = 0, 0, []
        out = []
        for _ in range(80):
            o = pobs("party", slot=slot, keys=held)
            r = d.step(o); d.advanced()
            held = 0
            if r:
                key = r[0]
                keys.append(key)
                held = rd.PARTY_KEY_BITS[key]
                if key == "DOWN":
                    slot = {0: 1, 1: 2, 2: 7, 7: 0}[slot]
                elif key == "UP":
                    slot = {7: 2, 2: 1, 1: 0, 0: 0}[slot]
            if d.index == 3:
                break
        rec = d.action_log[0]
        self.assertEqual(rec["end"], "party")
        self.assertEqual([(p["stage"], p["key"]) for p in rec["presses"]], [("party", "B"), ("party", "DOWN"), ("party", "DOWN"), ("party", "DOWN"), ("party", "A"), ("party", "UP"), ("party", "UP"), ("party", "B")])
        self.assertEqual(rec["presses"][-1]["after"], "party:1")
        self.assertEqual(rec["presses"][-1]["toNextInput"], 2)
        self.assertEqual(keys[-1], "A")  # the planned switch of slot 1 follows
        self.assertIsNone(d.forced_armed)

    def test_an_armed_action_is_dropped_when_the_next_action_menu_comes_without_a_forced_menu(self):
        d = rd.RomDriver([{"kind": "action", "action": "forced-summary", "turn": 0, "menuOpenFrame": 0, "commitFrame": None}, {"kind": "move", "slot": 0}, {"kind": "move", "slot": 0}], PARTY_FUNCS)
        self.to_forced_menu(d)
        self.assertIsNotNone(d.forced_armed)
        d.step(yobs("action", action=0)); d.advanced()
        self.assertIsNone(d.forced_armed)
        self.assertEqual(d.action_log[0]["presses"], [])


class MenuTextActionTest(unittest.TestCase):
    """rpa12 REPLAY_BATTLE_ACTION=N:T:menu-* / move-b / text-*: the plans, a key waits for the previous release to be read, the text visit's pages."""

    def driver(self, action, **want):
        return rd.RomDriver([{"kind": "action", "action": action, "turn": 0, **want}, {"kind": "move", "slot": 0}], YESNO_FUNCS)

    def test_the_plans(self):
        self.assertEqual(rd.MENU_ACTIONS, ("menu-wander", "menu-b-start"))
        self.assertEqual(rd.MENU_PLANS["menu-wander"], ["RIGHT", "DOWN", "LEFT", "UP", "UP", "LEFT", "DOWN", "DOWN", "RIGHT", "UP"])
        self.assertEqual(set(rd.MENU_PLANS["menu-b-start"]), {"B", "START"})
        self.assertEqual(rd.TEXT_ACTIONS, ("text-hold-a", "text-stray"))
        self.assertEqual(rd.TEXT_STRAY_KEYS, ("SELECT", "LEFT", "B"))
        self.assertEqual(rd.MOVE_B_ACTION, "move-b")

    def test_menu_wander_sends_one_key_per_input_ready_frame_and_waits_for_the_release(self):
        d = self.driver("menu-wander")
        first = d.step({**yobs("action", action=0), "keys": 0})
        d.advanced()
        self.assertEqual(first, ["RIGHT"])
        held = d.step({**yobs("action", action=0), "keys": 0x10})
        d.advanced()
        self.assertEqual(held, [])
        nxt = d.step({**yobs("action", action=1), "keys": 0})
        self.assertEqual(nxt, ["DOWN"])

    def test_a_menu_visit_keeps_busy_frames_empty(self):
        d = self.driver("menu-b-start")
        self.assertEqual(d.step({**yobs("other"), "keys": 0}), [])

    def text_visit(self, mode, printer):
        """Feeds text_step one observation per frame (printer = [(tpActive, tpChar)] from rel 1); returns the buttons per frame and the visit."""
        d = self.driver(mode)
        d.frame = 10
        d.text = {"mode": mode, "phase": "armed", "act": {"presses": []}, "want": {}, "rec": {}}
        d.text_start({"rng": 1})
        out = []
        for active, ptr, *dma in printer:
            d.frame += 1
            out.append(d.text_step({**obs("other"), "tpActive": active, "tpChar": ptr, "keys": 0, "dma": dma[0] if dma else None}, "other"))
        return out, d.text

    def test_a_page_is_the_frame_its_first_glyph_is_on_screen_one_after_the_printer_goes_active(self):
        # rpa12b: the printer goes active in the main-loop pass; the glyph tiles reach VRAM in the next VBlank's DMA3, so the screen shows it a frame later (the engine's message command entry)
        self.assertEqual(rd.TEXT_PAGE_SCREEN_LAG, 1)
        printer = [(0, 0)] * 12 + [(1, 100 + i) for i in range(5)] + [(0, 104)] * 3 + [(1, 50)]
        _, t = self.text_visit("text-hold-a", printer)
        self.assertEqual(t["pages"], [13 + 1, 21 + 1])  # RAM edges at rel 13 and rel 21 (currentChar back to 50 is a new page)

    def test_an_inactive_pointer_reset_is_a_page_and_an_unchanged_pointer_is_not(self):
        # txp2: an empty string (EMPTYSTRING3) starts and ends between two samples; the printer is never active, only currentChar goes back to the buffer start (seed 2179994 rel 442)
        printer = [(0, 0)] * 5 + [(1, 325)] * 3 + [(0, 354)] * 4 + [(0, 325)] * 3 + [(0, 354)] * 3 + [(0, 325)] * 2
        _, t = self.text_visit("text-hold-a", printer)
        self.assertEqual(t["pages"], [6 + 1, 13 + 1, 19 + 1])  # active edge at rel 6, resets at rel 13 and 19; a pointer that stays put makes none
        _, t = self.text_visit("text-hold-a", [(0, 354)] * 8 + [(0, 400)] * 3)
        self.assertEqual(t["pages"], [])  # a rising pointer (the turn-end prompt) is no start either

    def test_back_to_back_empty_prints_are_pages_by_their_two_dma_requests_at_the_start_pointer(self):
        # txp3: seed 2179610 (Spike Cannon, 4 hits): after the first empty print the pointer stays at the start address; each further one shows only as dma 2 on one sample (ordinary start: 3)
        printer = [(0, 0)] * 5 + [(1, 325, 3)] + [(1, 326, 1)] * 2 + [(0, 354, 0)] * 4 + [(0, 325, 2)] + [(0, 325, 0)] * 4 + [(0, 325, 2)] + [(0, 325, 0)] * 3 + [(0, 325, 2)] + [(0, 325, 0)] * 2
        _, t = self.text_visit("text-hold-a", printer)
        self.assertEqual(t["pages"], [6 + 1, 13 + 1, 18 + 1, 22 + 1])
        # dma 2 elsewhere is no print: the pointer is not at the page start (a mid-text copy, f5t rel 81) or the sample is the prompt's (r1t 408, 413)
        printer = [(0, 0)] * 5 + [(1, 325, 3)] * 3 + [(0, 349, 0)] * 3 + [(0, 349, 2)] + [(0, 349, 0)] * 2 + [(0, 354, 0)] + [(0, 700, 2)] + [(0, 700, 2)]
        _, t = self.text_visit("text-hold-a", printer)
        self.assertEqual(t["pages"], [6 + 1])
        # without dma 2 an unchanged pointer is still no page (txp2)
        _, t = self.text_visit("text-hold-a", [(0, 0)] * 3 + [(1, 325, 3)] + [(0, 354, 0)] * 3 + [(0, 325, 0)] + [(0, 325, 0)] * 4 + [(0, 325, 3)] * 2)
        self.assertEqual(t["pages"], [4 + 1, 8 + 1])

    def test_the_menus_own_prompt_edge_is_dropped_only_when_it_is_near_the_menu_ready_frame(self):
        # rpa12c: seed 2179800 has the prompt's edge 7 frames before the menu is ready (dropped); seed 2179990's last start is a turn message 104 frames before (kept)
        self.assertEqual(rd.TEXT_MENU_PROMPT_WINDOW, 24)
        for pages, ready, want in (([14, 280, 379, 577, 687], 694, [14, 280, 379, 577]), ([14, 156, 258, 311], 415, [14, 156, 258, 311]), ([14, 156, 258, 311], 335, [14, 156, 258]), ([], 415, [])):
            d = self.driver("text-hold-a")
            rec = {}
            d.text = {"mode": "text-hold-a", "rec": rec, "pages": list(pages), "stalls": [], "ready": (ready, {"actionCursor": 0})}
            d.text_end({}, {"actionCursor": 0})
            self.assertEqual((rec["pages"], rec["menuReady"], rec["end"]), (want, ready, "return"))
        d = self.driver("text-hold-a")
        rec = {}
        d.text = {"mode": "text-hold-a", "rec": rec, "pages": [14, 156], "stalls": []}
        d.text_end({}, None)
        self.assertEqual((rec["pages"], rec["menuReady"], rec["end"]), ([14, 156], None, "outcome"))

    def test_the_turn_pass_blank_print_from_rom_is_no_page(self):
        # txp4: a charge / locked turn (Solar Beam seed 2180120 rel 598, Dive 2180117 rel 294) has no menu after BattleTurnPassed's gText_EmptyString3 print, whose pointer is a ROM address; the engine has no message for it
        printer = [(0, 0)] * 5 + [(1, 0x02022000)] * 3 + [(0, 0x02022030)] * 4 + [(1, 0x085CC23E)] + [(0, 0x085CC23E)] * 2 + [(1, 0x02022000)] * 3
        _, t = self.text_visit("text-hold-a", printer)
        self.assertEqual(t["pages"], [6 + 1, 13 + 1, 16 + 1])  # the raw starts keep the blank print (the stall timer and the prompt-edge rule see it)
        d = self.driver("text-hold-a")
        rec = {}
        d.text = {"mode": "text-hold-a", "rec": rec, "pages": [14, 280, 379, 577], "romPages": {280, 577}, "stalls": [], "ready": (700, {"actionCursor": 0})}
        d.text_end({}, {"actionCursor": 0})
        self.assertEqual(rec["pages"], [14, 379])
        d = self.driver("text-hold-a")
        rec = {}
        d.text = {"mode": "text-hold-a", "rec": rec, "pages": [14, 280, 694], "romPages": {694}, "stalls": [], "ready": (700, {"actionCursor": 0})}
        d.text_end({}, {"actionCursor": 0})
        self.assertEqual(rec["pages"], [14, 280])  # the blank print right before the menu is dropped once, as the prompt edge

    def test_the_hold_a_stall_counts_from_the_screen_frame_of_the_page(self):
        printer = [(0, 0)] * 12 + [(1, 100)] + [(1, 101)] * 140
        out, t = self.text_visit("text-hold-a", printer)
        self.assertEqual(t["stalls"], [14 + rd.TEXT_HOLD_STALL_FRAMES + 1])
        self.assertEqual([i + 1 for i, o in enumerate(out) if o == []], [t["stalls"][0]])

    def test_the_stray_keys_start_on_the_screen_frame_of_the_first_page(self):
        printer = [(0, 0)] * 12 + [(1, 100 + i) for i in range(30)]
        out, t = self.text_visit("text-stray", printer)
        keys = [(i + 1, o[0]) for i, o in enumerate(out) if o]
        self.assertEqual(keys, [(14, "SELECT"), (16, "LEFT"), (18, "B")])

    def test_a_turn_that_knocks_out_the_players_pokemon_ends_at_its_forced_switch_menu(self):
        # rpa13 (seed 2179992 turn 0): the faint turn's end is the party menu taking input, not an action menu; the text visit ends there and the planned switch decision plays it
        d = self.driver("text-stray")
        d.frame = 10
        rec, presses = {}, []
        d.text = {"mode": "text-stray", "phase": "armed", "act": {"presses": presses}, "want": {}, "rec": rec}
        d.text_start({"rng": 1})
        for i, (active, ptr) in enumerate([(0, 0)] * 12 + [(1, 100 + k) for k in range(30)]):
            d.frame += 1
            d.text_step({**obs("other"), "tpActive": active, "tpChar": ptr, "keys": 0, "rng": 1}, "other")
        d.frame += 40
        out = d.text_step({**obs("party", tasks=True), "tpActive": 0, "tpChar": 130, "keys": 0, "rng": 1}, "party-choose")
        self.assertIsNone(out)
        self.assertIsNone(d.text)
        self.assertEqual((rec["end"], rec["menuReady"], rec["pages"]), ("party", None, [14]))
        self.assertEqual([(p["key"], p["after"]) for p in presses][-1], ("B", "party"))


class SegmentDiffTest(unittest.TestCase):
    def test_segments_compare_ordered_lists_and_ignore_menu_se(self):
        import soundSegmentDiff as sd
        engine = {"decisions": [{"menuOpenFrame": 0, "commitFrame": 5}, {"menuOpenFrame": 20, "commitFrame": 25}],
                  "sound": [[6, "se", 171, 63], [7, "se", 13, 63], [26, "se", 15, None]]}
        drive = {"drive": {"anchors": [{"menuOpenFrame": 0, "commitFrame": 50}, {"menuOpenFrame": 200, "commitFrame": 250}]}}
        rom = {"events": [{"frame": 2, "kind": "se", "id": 5, "pan": None}, {"frame": 60, "kind": "se", "id": 171, "pan": 63},
                          {"frame": 90, "kind": "se", "id": 13, "pan": 63}, {"frame": 260, "kind": "se", "id": 152, "pan": 63}]}
        out = sd.diff(engine, drive, rom, {"se", "cry"}, {5})
        by = {s["segment"]: s for s in out["segments"]}
        self.assertTrue(by["menu0"]["same"] and by["res0"]["same"] and by["menu1"]["same"])
        self.assertEqual(by["res1"]["firstDiff"], {"index": 0, "engine": ("se", 15, None), "rom": ("se", 152, 63)})
        self.assertEqual(out["firstDiffering"], "res1")


class TextObservationTest(unittest.TestCase):
    def test_the_dma_count_is_read_on_every_text_drive_not_only_the_trace_one(self):
        # txp4: text_step's second edge of back-to-back empty prints reads obs["dma"]; the probe took it only under ROM_REPLAY_TEXT_TRACE, so an ordinary drive lost those pages (seed 2180120 Solar Beam charge turn: page 457)
        src = (Path(__file__).resolve().parent / "audio" / "soundEventProbe.py").read_text()
        block = src[src.index("if driver.has_text and \"sTextPrinters\" in funcs:"):]
        block = block[:block.index("return {**extra")]
        before_trace = block[:block.index("if romDecisionDriver.TEXT_TRACE")]
        self.assertIn('extra["dma"] = sum(', before_trace)
        self.assertNotIn('"dma"', block[block.index("if romDecisionDriver.TEXT_TRACE"):].split("extra.update({\"bsc\"")[0])


if __name__ == "__main__":
    unittest.main()
