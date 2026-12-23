// chg6f (docs/parity-mac/round-replay.md "chg6f"): an ordinary turn end (next action menu) after a move's print waits the ROM's script rows between that
// print's waitmessage and moveend, less the 1 the hp-bar fit carries (ROM per-frame gBattlescriptCurrInstr, chg6e: hit print 3 rows, status move's print 2,
// critical-hit print 5, hp bar 8 against the hp command's 7). Tier 1, no ROM.
import { describe, expect, it } from "vitest";
import { turnEndAfterPrintMoveEndRows } from "../src/engine/battleResolutionPresentation.ts";

const event = (sequence: number, kind: string, opcodeName: string, instructionExecution: number) =>
  ({ sequence, payload: { kind }, provenance: { opcodeName, instructionExecution, sourceLabel: "x" } });
/** A hit that ends on its hp bar (the fit): datahpupdate 16, moveend 24 / 25. */
const hpEnding = {
  events: [event(204, "health-bar-update", "B_SCR_OP_HEALTHBARUPDATE", 15), event(205, "hp-change", "B_SCR_OP_DATAHPUPDATE", 16),
    event(206, "set-battler-sprite-visibility", "B_SCR_OP_MOVEEND", 24), event(207, "set-battler-sprite-visibility", "B_SCR_OP_MOVEEND", 25)],
  commands: [{ type: "hp", eventSequence: 204 }, { type: "sprite-visibility", eventSequence: 206 }, { type: "sprite-visibility", eventSequence: 207 }, { type: "turn-end" }],
} as never;
/** A print with `waitmessage B_WAIT_TIME_LONG` then the script tail (printstring 25, moveend 93 = 3 rows). */
const printEnding = (moveEndExecution: number, options: { promptGate?: true; after?: object[] } = {}) => ({
  events: [event(224, "message", "B_SCR_OP_PRINTSTRING", 25), event(225, "set-battler-sprite-visibility", "B_SCR_OP_MOVEEND", moveEndExecution),
    event(226, "set-battler-sprite-visibility", "B_SCR_OP_MOVEEND", moveEndExecution + 1)],
  commands: [{ type: "message", eventSequence: 224, ...(options.promptGate ? { promptGate: true } : {}) }, { type: "sprite-visibility", eventSequence: 225 },
    { type: "sprite-visibility", eventSequence: 226 }, ...(options.after ?? []), { type: "turn-end" }],
}) as never;

describe("chg6f: the turn end after a print waits the ROM's script tail before moveend", () => {
  it("an hp-bar ending is the fit: 0", () => {
    expect(turnEndAfterPrintMoveEndRows(hpEnding)).toBe(0);
  });
  it("a hit's result / effect print (3 rows) waits 2, a status move's (2 rows) 1, a critical-hit print (5 rows) 4", () => {
    expect(turnEndAfterPrintMoveEndRows(printEnding(93))).toBe(2);
    expect(turnEndAfterPrintMoveEndRows(printEnding(92))).toBe(1);
    expect(turnEndAfterPrintMoveEndRows(printEnding(95))).toBe(4);
  });
  it("an end-turn script or send-in after the sprite rows, a button-gated print, no moveend rows, no turn-end, or no segment: 0", () => {
    expect(turnEndAfterPrintMoveEndRows(printEnding(93, { after: [{ type: "message", eventSequence: 230 }] }))).toBe(0);
    expect(turnEndAfterPrintMoveEndRows(printEnding(93, { after: [{ type: "switch-in" }] }))).toBe(0);
    expect(turnEndAfterPrintMoveEndRows(printEnding(93, { promptGate: true }))).toBe(0);
    expect(turnEndAfterPrintMoveEndRows({ events: [event(224, "message", "B_SCR_OP_PRINTSTRING", 25)], commands: [{ type: "message", eventSequence: 224 }, { type: "turn-end" }] } as never)).toBe(0);
    expect(turnEndAfterPrintMoveEndRows({ events: [], commands: [{ type: "message", eventSequence: 224 }] } as never)).toBe(0);
    expect(turnEndAfterPrintMoveEndRows(undefined)).toBe(0);
  });
});
