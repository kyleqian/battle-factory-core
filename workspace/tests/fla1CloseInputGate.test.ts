// fla1: the rental screen's cursor input after the popup closes (docs/parity-mac/fade-input-audit.md). Select_Task_HandleChooseMons returns while
// monPicAnimating is set (battle_factory_screen.c:1671). ROM key-poll (frames from the closing press to the first advance that takes a RIGHT, slots 0..5,
// Battle Scene on and off): B 19 and OTHERS 19 (no selection change), RENT 20 (was: all three 20 in the engine).
import { describe, expect, it } from "vitest";
import { createInitialState, tick, type EngineState } from "../src/engine/core.ts";
import { closeMonPic, isCursorInputReady } from "../src/engine/monPic.ts";
import type { GbaButton } from "../src/input.ts";

const NONE: ReadonlySet<GbaButton> = new Set();
const press = (st: EngineState, b?: GbaButton) => tick(st, b ? new Set([b]) : NONE);
const idle = (st: EngineState, n: number) => {
  for (let i = 0; i < n; i += 1) st = press(st);
  return st;
};
const menuOn = (item: number) => {
  let st = idle(createInitialState(), 150);
  st = idle(press(st, "A"), 59);
  for (let i = 0; i < item; i += 1) st = idle(press(st, "DOWN"), 7);
  return st;
};

/** The first advance k (the closing press is advance 0) at which a RIGHT moves the cursor. */
function firstRight(closing: GbaButton, item: number): number {
  let cur = press(menuOn(item), closing);
  for (let k = 1; k < 80; k += 1) {
    if (press(cur, "RIGHT").draftScreen.cursorPos !== cur.draftScreen.cursorPos) return k;
    cur = press(cur);
  }
  throw new Error("the cursor never took RIGHT");
}

describe("fla1 the cursor input after the rental popup closes", () => {
  it("B takes the cursor 19 frames after the press, as the ROM (was 20)", () => {
    expect(firstRight("B", 0)).toBe(19);
  });
  it("OTHERS takes the cursor 19 frames after the press, as the ROM (was 20)", () => {
    expect(firstRight("A", 2)).toBe(19);
  });
  it("RENT keeps its 20", () => {
    expect(firstRight("A", 1)).toBe(20);
  });
  it("a B-close does not open the gate on its first tick or hold a RENT-close's gate early", () => {
    expect(isCursorInputReady(closeMonPic("B", true))).toBe(false);
    expect(isCursorInputReady(closeMonPic("B"))).toBe(false);
  });
});
