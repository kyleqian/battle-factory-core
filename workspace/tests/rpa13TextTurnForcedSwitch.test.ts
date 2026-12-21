// rpa13: a text turn (text-hold-a / text-stray) in which the player's Pokemon faints ends at the forced switch menu on both sides. Tier 1, no ROM.
// Seed 2179992 turn 0 (rpa12c f3): the engine's text loop pressed keys at the forced party list for 1500 frames and threw "did not reach the next action menu".
import { describe, expect, it } from "vitest";
import { playTextTurn, type ActionIO } from "../tools/integration/battleActionEngine.ts";
import { battleActionCompare, type ActionPress, type ActionRecord } from "../tools/integration/actionReplay.ts";

function fakeIo(forcedAt: number | null, actionAt: number | null): { io: ActionIO; keys: string[][] } {
  let frame = 100;
  const keys: string[][] = [];
  const first = frame;
  const io: ActionIO = {
    step: (b) => { keys.push([...b]); frame += 1; },
    command: () => ({ lifecycle: { phase: actionAt !== null && frame - first >= actionAt ? "action-menu" : "executing", phaseElapsed: 0 }, actionCursor: 0 }),
    frame: () => frame,
    ended: () => false,
    rng: () => 1,
    turnStep: (k) => { keys.push(k === null ? [] : [...k]); frame += 1; },
    messageKey: () => (frame - first >= 14 && frame - first < 60 ? "0.1" : ""),
    ...(forcedAt === null ? {} : { forcedParty: () => frame - first >= forcedAt }),
  };
  return { io, keys };
}
const record = (mode: "text-hold-a" | "text-stray"): ActionRecord => ({ turn: 0, action: mode, presses: [], end: "return" });

describe("rpa13 a text turn that ends at the player's forced switch menu", () => {
  for (const mode of ["text-stray", "text-hold-a"] as const) {
    it(`${mode}: ends 'party' with the last row closed on the party menu, no menuReady`, () => {
      const { io, keys } = fakeIo(300, null);
      const rec = record(mode);
      playTextTurn(mode, io, rec, io.frame(), 1);
      expect(rec.end).toBe("party");
      expect(rec.menuReady).toBeNull();
      expect(rec.pages).toEqual([14]);
      expect(rec.presses.at(-1)?.after).toBe("party");
      expect(rec.presses.at(-1)?.toNextInput).toBe(300 - rec.presses.at(-1)!.frame);
      expect(keys.length).toBe(300);
    });
    it(`${mode}: without the forced menu the turn is stuck (the old behaviour)`, () => {
      const { io } = fakeIo(null, null);
      const rec = record(mode);
      playTextTurn(mode, io, rec, io.frame(), 1);
      expect(rec.end).toBe("stuck");
    });
  }
  it("a turn that returns the action menu is unchanged (end 'return', menuReady set)", () => {
    const { io } = fakeIo(null, 200);
    const rec = record("text-stray");
    playTextTurn("text-stray", io, rec, io.frame(), 1);
    expect(rec.end).toBe("return");
    expect(rec.menuReady).toBe(200);
  });
});

describe("rpa13 the compare of a 'party' end", () => {
  const ap = (key: string, frame: number, toNextInput: number, after: string, draws: number): ActionPress => ({ stage: "text", key, cursorBefore: 0, frame, toNextInput, draws, after });
  const rec = (next: number, pages = [14, 88]): ActionRecord => ({ turn: 0, action: "text-stray", end: "party", pages, stalls: [], menuReady: null, presses: [ap("SELECT", 14, 2, "text", 0), ap("B", 16, next, "party", 0)] });
  const cmp = (r: ActionRecord, e: ActionRecord) => battleActionCompare([{ battle: 0, turn: 0, action: "text-stray" }], [r], [e], 0, 6) as any;
  it("equal records are a match; a different frame to the party menu or page is not", () => {
    expect(cmp(rec(700), rec(700)).match).toBe(true);
    expect(cmp(rec(700), rec(711)).match).toBe(false);
    expect(cmp(rec(700, [14, 89]), rec(700)).match).toBe(false);
  });
  it("is never the AI pass class (that class takes a 'return' end only)", () => {
    expect(cmp(rec(700), rec(690)).matchExceptKnown).toBe(false);
  });
});
