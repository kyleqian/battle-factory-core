// rpa12b (docs/rpa12b-move-menu-text-timing.md): the move menu opens 5 or 6 frames after the A on FIGHT on the ROM (a CPU-time lag in the move-name rendering pass); the engine takes the 6.
// A clean 5 run is the class "rom-cpu-lag-frame-move-open"; nothing else is let through. Tier 1, no ROM.
import { describe, expect, it } from "vitest";
import { MOVE_B_ACTION, MOVE_OPEN_LAG_CLASS, battleActionCompare, moveOpenLagRows, type ActionRecord } from "../tools/integration/actionReplay.ts";

const rec = (aNext: number, bFrame: number, over: Partial<ActionRecord> = {}): ActionRecord => ({
  turn: 0, action: MOVE_B_ACTION, end: "return",
  presses: [
    { stage: "menu", key: "A", frame: 0, cursorBefore: 0, toNextInput: aNext, draws: 0, after: "move:0" },
    { stage: "move", key: "B", frame: bFrame, cursorBefore: 0, toNextInput: 6, draws: 0, after: "action:0" },
  ],
  ...over,
});
const entries = [{ battle: 0, turn: 0, action: MOVE_B_ACTION }] as const;
const row = (rom: ActionRecord, eng: ActionRecord) => battleActionCompare(entries, [rom], [eng], null).actions as Record<string, unknown>[];

describe("rpa12b move-b 5 / 6 frame class", () => {
  it("the 6 run matches outright", () => {
    const [a] = row(rec(6, 6), rec(6, 6));
    expect(a).toMatchObject({ match: true, firstDiff: null });
    expect(a!.known).toBeUndefined();
  });
  it("the 5 run (A 5 against 6, B one frame earlier) matches as the known class", () => {
    expect(moveOpenLagRows(rec(5, 5), rec(6, 6))).toBe(true);
    const [a] = row(rec(5, 5), rec(6, 6));
    expect(a).toMatchObject({ match: true, known: MOVE_OPEN_LAG_CLASS, firstDiff: 0 });
  });
  it("lets nothing else through", () => {
    expect(moveOpenLagRows(rec(4, 4), rec(6, 6))).toBe(false);
    expect(moveOpenLagRows(rec(7, 7), rec(6, 6))).toBe(false);
    expect(moveOpenLagRows(rec(5, 6), rec(6, 6))).toBe(false);
    const draws = rec(5, 5);
    draws.presses[0]!.draws = 1;
    expect(moveOpenLagRows(draws, rec(6, 6))).toBe(false);
    const after = rec(5, 5);
    after.presses[1]!.after = "action:1";
    expect(moveOpenLagRows(after, rec(6, 6))).toBe(false);
    expect(row(rec(5, 5), rec(6, 6, { end: "stuck" }))[0]!.match).toBe(false);
    expect(moveOpenLagRows({ ...rec(5, 5), action: "bag" }, rec(6, 6))).toBe(false);
  });
});
