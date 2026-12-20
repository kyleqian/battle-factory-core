// aic1 (docs/aic1-ai-pass-input-block.md): the action menu of a turn after the first takes no key while the opponent's AI scoring pass runs. Tier 1, no ROM: the compare class
// `rom-ai-pass-input-block` on the rows of the two rpa12 turn-2 DIFFERS (seed 2179811, `.integration/evidence/rpa12/batch/Bmwt2`, `Bmbt2`), and what it must not cover.
import { describe, expect, it } from "vitest";
import { AI_PASS_BLOCK_CLASS, aiPassBlockedFirstKey, battleActionCompare, parseBattleActions, type ActionPress, type ActionRecord } from "../tools/integration/actionReplay.ts";

type Row = [key: string, cursorBefore: number, after: number, draws: number];
const press = (r: Row, i: number): ActionPress => ({ stage: "menu", key: r[0], cursorBefore: r[1], frame: 2 * i, toNextInput: 2, draws: r[3], after: `action:${r[2]}` });
const rec = (turn: number, action: ActionRecord["action"], rows: Row[]): ActionRecord => ({ turn, action, end: "return", presses: rows.map(press) });

// Bmwt2: the ROM's first RIGHT is lost (cursor stays 0, one draw) and the cursors rejoin at the fourth press
const wanderRom: Row[] = [["RIGHT", 0, 0, 1], ["DOWN", 0, 2, 0], ["LEFT", 2, 2, 0], ["UP", 2, 0, 0], ["UP", 0, 0, 0], ["LEFT", 0, 0, 0], ["DOWN", 0, 2, 0], ["DOWN", 2, 2, 0], ["RIGHT", 2, 3, 0], ["UP", 3, 1, 0]];
const wanderEngine: Row[] = [["RIGHT", 0, 1, 0], ["DOWN", 1, 3, 0], ["LEFT", 3, 2, 0], ["UP", 2, 0, 0], ["UP", 0, 0, 0], ["LEFT", 0, 0, 0], ["DOWN", 0, 2, 0], ["DOWN", 2, 2, 0], ["RIGHT", 2, 3, 0], ["UP", 3, 1, 0]];
// Bmbt2: B, START, B, START (no-ops): only the first B's draw differs
const bstartRom: Row[] = [["B", 0, 0, 1], ["START", 0, 0, 0], ["B", 0, 0, 0], ["START", 0, 0, 0]];
const bstartEngine: Row[] = bstartRom.map((r, i) => (i === 0 ? ["B", 0, 0, 0] : r) as Row);

describe("aic1 rom-ai-pass-input-block", () => {
  const wander = parseBattleActions("0:2:menu-wander");
  const bstart = parseBattleActions("0:2:menu-b-start");
  it("covers the two rpa12 turn-2 rows: match stays false, matchExceptKnown is true, the class is named", () => {
    const w = battleActionCompare(wander, [rec(2, "menu-wander", wanderRom)], [rec(2, "menu-wander", wanderEngine)], 0) as any;
    expect(w).toMatchObject({ match: false, matchExceptKnown: true });
    expect(w.actions[0]).toMatchObject({ match: false, firstDiff: 0, knownDifference: AI_PASS_BLOCK_CLASS, matchExceptKnown: true });
    const b = battleActionCompare(bstart, [rec(2, "menu-b-start", bstartRom)], [rec(2, "menu-b-start", bstartEngine)], 0) as any;
    expect(b).toMatchObject({ match: false, matchExceptKnown: true });
    expect(b.actions[0].knownDifference).toBe(AI_PASS_BLOCK_CLASS);
  });
  it("is not a class on the first menu (turn 0), where the lost key is a real difference", () => {
    const w = battleActionCompare(parseBattleActions("0:0:menu-wander"), [rec(0, "menu-wander", wanderRom)], [rec(0, "menu-wander", wanderEngine)], 0) as any;
    expect(w).toMatchObject({ match: false, matchExceptKnown: false });
    expect(w.actions[0].knownDifference).toBeUndefined();
  });
  it("needs the ROM's own AI draw in the first press, and none on the engine", () => {
    const noDraw = wanderRom.map((r, i) => (i === 0 ? ["RIGHT", 0, 0, 0] : r) as Row);
    expect(aiPassBlockedFirstKey(2, rec(2, "menu-wander", noDraw).presses, rec(2, "menu-wander", wanderEngine).presses)).toBe(false);
    const engineDraw = wanderEngine.map((r, i) => (i === 0 ? ["RIGHT", 0, 1, 1] : r) as Row);
    expect(aiPassBlockedFirstKey(2, rec(2, "menu-wander", wanderRom).presses, rec(2, "menu-wander", engineDraw).presses)).toBe(false);
  });
  it("needs the ROM's cursor to stay on the lost key and every later cursor to be the menu's own move", () => {
    const moved = wanderRom.map((r, i) => (i === 0 ? ["RIGHT", 0, 1, 1] : r) as Row);
    expect(aiPassBlockedFirstKey(2, rec(2, "menu-wander", moved).presses, rec(2, "menu-wander", wanderEngine).presses)).toBe(false);
    const wrongLater = wanderRom.map((r, i) => (i === 2 ? ["LEFT", 2, 0, 0] : r) as Row);
    expect(aiPassBlockedFirstKey(2, rec(2, "menu-wander", wrongLater).presses, rec(2, "menu-wander", wanderEngine).presses)).toBe(false);
  });
  it("needs the same frames, keys and draws on every later press", () => {
    const late = rec(2, "menu-wander", wanderRom);
    late.presses[3] = { ...late.presses[3]!, frame: 7 };
    expect(aiPassBlockedFirstKey(2, late.presses, rec(2, "menu-wander", wanderEngine).presses)).toBe(false);
    const draws = rec(2, "menu-wander", wanderRom);
    draws.presses[5] = { ...draws.presses[5]!, draws: 1 };
    expect(aiPassBlockedFirstKey(2, draws.presses, rec(2, "menu-wander", wanderEngine).presses)).toBe(false);
  });
  it("leaves an equal visit a plain match with no class", () => {
    const eq = battleActionCompare(wander, [rec(2, "menu-wander", wanderEngine)], [rec(2, "menu-wander", wanderEngine)], 0) as any;
    expect(eq).toMatchObject({ match: true, matchExceptKnown: true });
    expect(eq.actions[0].knownDifference).toBeUndefined();
  });
  it("does not cover the other actions or a visit that did not end the same way", () => {
    const text = battleActionCompare(parseBattleActions("0:2:move-b"), [rec(2, "move-b", wanderRom)], [rec(2, "move-b", wanderEngine)], 0) as any;
    expect(text.actions[0].knownDifference).toBeUndefined();
    const forfeit = { ...rec(2, "menu-wander", wanderRom), end: "stuck" as const };
    const out = battleActionCompare(wander, [forfeit], [rec(2, "menu-wander", wanderEngine)], 0) as any;
    expect(out.matchExceptKnown).toBe(false);
  });
});
