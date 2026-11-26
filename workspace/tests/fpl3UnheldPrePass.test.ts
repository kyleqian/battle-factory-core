/**
 * fpl3 (docs/aud251-s11-scoreboard-refresh.md "fpl3"): fps1's Focus Punch pre-pass start -4 belongs to a pre-pass that follows the confirm handoff's
 * 4-frame hold. A pre-pass in an appended continuation segment (fpl2's forced turn after Leftovers: no menu, no handoff) keeps the unheld clock:
 * SE 171 age 5, fallback lead 11, Focus Punch body lead -2, lost-focus leads 17 / 7 (lab fpl2-focuspunch-forced-leftovers-on turn-2 SE 171 +1 unchanged,
 * fpl2-focuspunch-forced-on mass 23 unchanged, T2 s1415 si101 15 unchanged).
 */
import { describe, expect, it } from "vitest";
import { allResults } from "../tools/integration/fpc180Compare.ts";
import {
  FOCUS_PUNCH_PRE_PASS_ACTION_LEAD_FRAMES, FOCUS_PUNCH_PRE_PASS_HANDOFF_HOLD_FRAMES, focusPunchLostFocusPrePrintRows, projectBattleResolutionCommands,
} from "../src/engine/battleResolutionPresentation.ts";
import { FOCUS_PUNCH_SETUP_SCRIPT_AGE, FOCUS_PUNCH_SETUP_UNHELD_SCRIPT_AGE } from "../src/engine/moveAnimSounds.ts";

const results = Object.fromEntries(allResults().map((r) => [r.name.replace(/\.json$/, ""), r]));
const project = (name: string, held: boolean, events = results[name]!.events) => {
  const card = results[name]!;
  return projectBattleResolutionCommands(events as never, card.beforeRules, card.afterRules, card.field as never, null, null, 0, held) as readonly any[];
};

describe("fpl3 -- the pre-pass handoff hold applies to the handoff-opened pre-pass only", () => {
  it("constants: the hold is 4, held age 1, unheld age 5 (SE 171 identical: 4 rows of command start + 4 of age)", () => {
    expect(FOCUS_PUNCH_PRE_PASS_HANDOFF_HOLD_FRAMES).toBe(4);
    expect(FOCUS_PUNCH_SETUP_UNHELD_SCRIPT_AGE - FOCUS_PUNCH_SETUP_SCRIPT_AGE).toBe(FOCUS_PUNCH_PRE_PASS_HANDOFF_HOLD_FRAMES);
  });

  it("the setup command carries unheldPrePass only when the projection is not behind a handoff", () => {
    const setup = (held: boolean) => project("fpc177-b2-hit-scratch-on", held).find((c) => c.type === "general-animation" && c.animation === "FOCUS_PUNCH_SETUP");
    expect(setup(true).unheldPrePass).toBeUndefined();
    expect(setup(false).unheldPrePass).toBe(true);
  });

  it("fallback action lead: 7 held, 11 unheld", () => {
    const card = results["fpc177-b2-hit-scratch-off"]!;
    const used = card.events.findIndex((e: any) => e.payload.kind === "message" && e.payload.messageId === "STRINGID_USEDMOVE");
    const hold = (held: boolean) => project("fpc177-b2-hit-scratch-off", held, card.events.slice(0, used)).find((c) => c.type === "message" && c.lines.join("").includes("tightening")).timing.holdFrames;
    expect(hold(false) - hold(true)).toBe(FOCUS_PUNCH_PRE_PASS_HANDOFF_HOLD_FRAMES);
    expect(FOCUS_PUNCH_PRE_PASS_ACTION_LEAD_FRAMES).toBe(7);
  });

  it("USEDMOVE lead is not touched (5 + u in both)", () => {
    const hold = (held: boolean) => project("fpc177-b2-hit-scratch-off", held).find((c) => c.type === "message" && c.lines.join("").includes("tightening")).timing.holdFrames;
    expect(hold(false)).toBe(hold(true));
  });

  it("Focus Punch body SE lead: +2 held, -2 unheld; other moves keep their lead", () => {
    const lead = (held: boolean) => project("fpc177-b1-two-users-on", held).filter((c) => c.type === "move-animation" && c.animation?.moveId === 264).map((c) => c.timing.soundAgeLeadFrames);
    expect(lead(true)).toEqual([2]);
    expect(lead(false)).toEqual([-2]);
  });

  it("lost-focus strike print lead: 13 / 3 held, 17 / 7 unheld (after a message / after an hp row)", () => {
    const after = (type: string) => [{ type }] as never;
    expect([focusPunchLostFocusPrePrintRows(after("message"), true), focusPunchLostFocusPrePrintRows(after("hp"), true)]).toEqual([13, 3]);
    expect([focusPunchLostFocusPrePrintRows(after("message"), false), focusPunchLostFocusPrePrintRows(after("hp"), false)]).toEqual([17, 7]);
  });
});
