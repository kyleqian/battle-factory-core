// Round replay, the menu and text player actions (rpa12, docs/parity-mac/round-replay.md "Menu wandering, B out of the move menu, held A and stray keys in the turn's text"). Tier 1, no ROM:
// the option parsing, the plans (the Python driver's and the engine's are one plan) and the compare rows (presses, pages, menuReady, stalls).
import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import {
  BATTLE_ACTIONS, MENU_ACTIONS, MENU_PLANS, MOVE_B_ACTION, TEXT_ACTIONS, TEXT_HOLD_STALL_FRAMES, TEXT_STRAY_KEYS, TEXT_STRAY_SPACING, battleActionCompare, isMenuAction, isTextAction, parseBattleActions, type ActionPress,
  type ActionRecord,
} from "../tools/integration/actionReplay.ts";

describe("rpa12 --battle-action parsing", () => {
  it("names the five actions after the nine of rpa9 / rpa11", () => {
    expect([...BATTLE_ACTIONS].slice(12, 17)).toEqual(["menu-wander", "menu-b-start", "move-b", "text-hold-a", "text-stray"]);
    expect([...MENU_ACTIONS]).toEqual(["menu-wander", "menu-b-start"]);
    expect([...TEXT_ACTIONS]).toEqual(["text-hold-a", "text-stray"]);
    expect(MOVE_B_ACTION).toBe("move-b");
    expect(isMenuAction("menu-wander") && isMenuAction("menu-b-start") && !isMenuAction("move-b") && !isMenuAction("bag")).toBe(true);
    expect(isTextAction("text-stray") && isTextAction("text-hold-a") && !isTextAction("menu-wander")).toBe(true);
  });
  it("reads N:T:action in a comma list with the older ones", () => {
    const list = parseBattleActions("0:0:menu-wander,0:2:move-b,1:1:text-stray,2:0:bag");
    expect(list.map((e) => [e.battle, e.turn, e.action])).toEqual([[0, 0, "menu-wander"], [0, 2, "move-b"], [1, 1, "text-stray"], [2, 0, "bag"]]);
    for (const bad of ["0:0:menu", "0:0:text-hold", "0:0:move-b,0:0:menu-wander"]) expect(() => parseBattleActions(bad), bad).toThrow(/battle action/);
  });
});

describe("rpa12 the plans", () => {
  it("are the Python driver's (one plan, two players)", () => {
    const py = JSON.parse(execFileSync("python3", ["-c", "import json,sys; sys.path.insert(0,'tools/audio'); import romDecisionDriver as r; print(json.dumps({'menu': r.MENU_ACTIONS, 'plans': r.MENU_PLANS, 'text': r.TEXT_ACTIONS, 'stray': r.TEXT_STRAY_KEYS, 'spacing': r.TEXT_STRAY_SPACING, 'stall': r.TEXT_HOLD_STALL_FRAMES, 'moveB': r.MOVE_B_ACTION})) "], { encoding: "utf8" })) as {
      menu: string[]; plans: Record<string, string[]>; text: string[]; stray: string[]; spacing: number; stall: number; moveB: string;
    };
    expect(py.menu).toEqual([...MENU_ACTIONS]);
    for (const a of MENU_ACTIONS) expect(MENU_PLANS[a], a).toEqual(py.plans[a]);
    expect(py.text).toEqual([...TEXT_ACTIONS]);
    expect(py.stray).toEqual([...TEXT_STRAY_KEYS]);
    expect(py.spacing).toBe(TEXT_STRAY_SPACING);
    expect(py.stall).toBe(TEXT_HOLD_STALL_FRAMES);
    expect(py.moveB).toBe(MOVE_B_ACTION);
  });
  it("menu-wander visits all four cells and ends on the first; menu-b-start presses only B and START", () => {
    const cells = { UP: [0, -1], DOWN: [0, 1], LEFT: [-1, 0], RIGHT: [1, 0] } as Record<string, number[]>;
    let x = 0;
    let y = 0;
    const seen = new Set<number>([0]);
    for (const k of MENU_PLANS["menu-wander"]) {
      const [dx, dy] = cells[k]!;
      x = Math.min(1, Math.max(0, x + dx!));
      y = Math.min(1, Math.max(0, y + dy!));
      seen.add(y * 2 + x);
    }
    expect([...seen].sort()).toEqual([0, 1, 2, 3]);
    expect(new Set(MENU_PLANS["menu-b-start"])).toEqual(new Set(["B", "START"]));
  });
  it("text-stray presses SELECT, LEFT, B two frames apart", () => {
    expect([...TEXT_STRAY_KEYS]).toEqual(["SELECT", "LEFT", "B"]);
    expect(TEXT_STRAY_SPACING).toBe(2);
  });
});

const ap = (stage: ActionPress["stage"], key: string, cursorBefore: number, frame: number, toNextInput: number | null, after?: string, draws = 0): ActionPress => ({ stage, key, cursorBefore, frame, toNextInput, draws, ...(after === undefined ? {} : { after }) });
const textRec = (ready: number, pages: number[], over: Partial<ActionRecord> = {}): ActionRecord => ({
  turn: 0, action: "text-stray", end: "return", presses: [ap("text", "SELECT", 0, 13, 2, "text"), ap("text", "LEFT", 0, 15, 2, "text"), ap("text", "B", 0, 17, ready - 17, "action:0", 13)], pages, menuReady: ready, stalls: [], ...over,
});

describe("rpa12 the compare rows", () => {
  const menu = parseBattleActions("0:0:menu-wander");
  const wander = (to: number): ActionRecord => ({ turn: 0, action: "menu-wander", end: "return", presses: [ap("menu", "RIGHT", 0, 0, 2, "action:1"), ap("menu", "DOWN", 1, 2, to, "action:3")] });
  it("matches equal menu records and names the press whose frames to the next input differ", () => {
    expect((battleActionCompare(menu, [wander(2)], [wander(2)], 0) as any).match).toBe(true);
    const out = battleActionCompare(menu, [wander(2)], [wander(3)], 0) as any;
    expect(out.match).toBe(false);
    expect(out.actions[0].firstDiff).toBe(1);
  });
  it("a cursor that did not move on one side (a key lost) is a difference", () => {
    const lost = wander(2);
    lost.presses[0] = ap("menu", "RIGHT", 0, 0, 2, "action:0");
    expect((battleActionCompare(menu, [lost], [wander(2)], 0) as any).actions[0].firstDiff).toBe(0);
  });
  const text = parseBattleActions("0:0:text-stray");
  it("the text visit compares pages, menuReady and stalls beside the press rows", () => {
    expect((battleActionCompare(text, [textRec(694, [13, 279])], [textRec(694, [13, 279])], 0) as any).match).toBe(true);
    const late = battleActionCompare(text, [textRec(694, [13, 279])], [textRec(691, [13, 279])], 0) as any;
    expect(late.match).toBe(false);
    expect(late.actions[0].pages.menuReady).toEqual({ rom: 694, engine: 691 });
    const shifted = battleActionCompare(text, [textRec(694, [13, 279])], [textRec(694, [14, 279])], 0) as any;
    expect(shifted.actions[0].pages.match).toBe(false);
    const stalled = battleActionCompare(text, [textRec(694, [13], { stalls: [134] })], [textRec(694, [13])], 0) as any;
    expect(stalled.actions[0].pages.match).toBe(false);
  });
  it("an action record with no pages gives no pages block", () => {
    expect((battleActionCompare(menu, [wander(2)], [wander(2)], 0) as any).actions[0].pages).toBeUndefined();
  });
});
