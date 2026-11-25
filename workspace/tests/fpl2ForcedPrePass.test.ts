/**
 * fpl2 (docs/aud251-s11-scoreboard-refresh.md "fpl2"): the foe's Focus Punch pre-pass that opens a menu-less locked turn after a
 * Leftovers heal starts 11 rows later than the item-heal tail's end (ROM FocusPunchSetUp+0x0 is 14-15 rows after ItemHealHP_Ret+0x18;
 * lab fpl2-focuspunch-forced-leftovers-on turn-2 SE 171 -10 -> +1; T2 s1415 d50).
 */
import { describe, expect, it } from "vitest";
import {
  FOCUS_PUNCH_PRE_PASS_FORCED_AFTER_ITEM_HEAL_ROWS, FOCUS_PUNCH_SETUP_SCRIPT, forcedTurnPrePassAfterItemHeal,
} from "../src/engine/battleResolutionPresentation.ts";

const event = (sourceLabel: string, messageId = "STRINGID_EMPTYSTRING3") => ({ sequence: 1, provenance: { sourceLabel }, payload: { kind: "message", messageId } });
const segment = (hitMarker: number, label = FOCUS_PUNCH_SETUP_SCRIPT, messageId = "STRINGID_EMPTYSTRING3") => ({
  beforeRules: { rulesContext: { hitMarker } },
  events: [event(label, messageId)],
  commands: [{ type: "message", eventSequence: 1, timing: Object.freeze({ minimumFrames: 20 }) }],
}) as never;
const previous = (label: string) => ({ events: [event(label)] }) as never;
const frames = (s: { commands: { timing: { minimumFrames: number } }[] }) => s.commands[0]!.timing.minimumFrames;

describe("fpl2 -- forced-turn Focus Punch pre-pass after an item heal", () => {
  it("Scene ON, after BattleScript_ItemHealHP_*: the empty-box command is widened by 11 rows", () => {
    expect(FOCUS_PUNCH_PRE_PASS_FORCED_AFTER_ITEM_HEAL_ROWS).toBe(11);
    for (const label of ["BattleScript_ItemHealHP_Ret", "BattleScript_ItemHealHP_End2"]) {
      expect(frames(forcedTurnPrePassAfterItemHeal(previous(label), segment(0)) as never)).toBe(31);
    }
  });

  it("Scene OFF, another previous tail, or a non-pre-pass first event leaves the segment untouched", () => {
    const off = segment(0x80);
    const onSeg = segment(0);
    expect(forcedTurnPrePassAfterItemHeal(previous("BattleScript_ItemHealHP_Ret"), off)).toBe(off);
    expect(forcedTurnPrePassAfterItemHeal(previous("BattleScript_MoveEnd"), onSeg)).toBe(onSeg);
    expect(forcedTurnPrePassAfterItemHeal(undefined, onSeg)).toBe(onSeg);
    const other = segment(0, "BattleScript_EffectHit");
    expect(forcedTurnPrePassAfterItemHeal(previous("BattleScript_ItemHealHP_Ret"), other)).toBe(other);
  });
});
