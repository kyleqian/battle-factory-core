import { describe, expect, it } from "vitest";
import { movePartyMenuCursor, type PartyMenuCursorState } from "../src/engine/partyMenuCursor.ts";
import { advancePartySelect, INITIAL_PARTY_SELECT_STATE, PARTY_LIST_INPUT_ELAPSED } from "../src/engine/partySelect.ts";
import type { GbaButton } from "../src/input.ts";

// pcm1: sPartyMenuInternal->lastSelectedSlot (party_menu.c:507, 1569-1581). Only LEFT stores it, RIGHT from slot 0 reads it
// (0 reads as slot 1), UP / DOWN never touch it; InitPartyMenu resets it to 0. rightColumnCursor 1 stands for ROM 0 / 1.
const at = (cursor: PartyMenuCursorState["cursor"], rightColumnCursor: 1 | 2): PartyMenuCursorState => ({ cursor, rightColumnCursor });

describe("pcm1: movePartyMenuCursor follows lastSelectedSlot", () => {
  it("UP / DOWN never change the remembered slot", () => {
    for (const remembered of [1, 2] as const) {
      for (const cursor of [0, 1, 2, "cancel"] as const) {
        expect(movePartyMenuCursor(at(cursor, remembered), "UP").rightColumnCursor).toBe(remembered);
        expect(movePartyMenuCursor(at(cursor, remembered), "DOWN").rightColumnCursor).toBe(remembered);
      }
    }
    expect(movePartyMenuCursor(at(1, 1), "DOWN")).toEqual(at(2, 1));
    expect(movePartyMenuCursor(at(2, 1), "UP")).toEqual(at(1, 1));
    expect(movePartyMenuCursor(at("cancel", 1), "UP")).toEqual(at(2, 1));
    expect(movePartyMenuCursor(at(2, 1), "DOWN")).toEqual(at("cancel", 1));
  });

  it("LEFT from slot 1 / 2 stores that slot; RIGHT from 0 reads it", () => {
    expect(movePartyMenuCursor(at(2, 1), "LEFT")).toEqual(at(0, 2));
    expect(movePartyMenuCursor(at(1, 2), "LEFT")).toEqual(at(0, 1));
    expect(movePartyMenuCursor(at(0, 2), "RIGHT")).toEqual(at(2, 2));
    expect(movePartyMenuCursor(at(0, 1), "RIGHT")).toEqual(at(1, 1));
  });

  it("LEFT on slot 0 / CANCEL and RIGHT off slot 0 change nothing, memory included", () => {
    expect(movePartyMenuCursor(at(0, 2), "LEFT")).toEqual(at(0, 2));
    expect(movePartyMenuCursor(at("cancel", 2), "LEFT")).toEqual(at("cancel", 2));
    expect(movePartyMenuCursor(at(2, 1), "RIGHT")).toEqual(at(2, 1));
    expect(movePartyMenuCursor(at("cancel", 2), "RIGHT")).toEqual(at("cancel", 2));
  });

  it("fcs16 F1: walking to slot 2 by DOWN and back to 0 by UP, RIGHT still lands on slot 1", () => {
    let s = at(0, 1);
    for (const d of ["DOWN", "DOWN", "UP", "UP"] as const) s = movePartyMenuCursor(s, d);
    expect(s).toEqual(at(0, 1));
    expect(movePartyMenuCursor(s, "RIGHT").cursor).toBe(1);
    // Via CANCEL: UP from 0 is CANCEL, UP again is slot 2, DOWN DOWN returns to 0.
    s = at(0, 1);
    for (const d of ["UP", "UP", "DOWN", "DOWN"] as const) s = movePartyMenuCursor(s, d);
    expect(s).toEqual(at(0, 1));
    expect(movePartyMenuCursor(s, "RIGHT").cursor).toBe(1);
  });
});

describe("pcm1: the forced replacement menu", () => {
  const ready = { ...INITIAL_PARTY_SELECT_STATE, elapsed: PARTY_LIST_INPUT_ELAPSED - 1 };
  const press = (...keys: GbaButton[]) => {
    let s = ready;
    for (const key of keys) s = advancePartySelect(s, new Set([key]));
    return s;
  };

  it("UP / DOWN then LEFT / RIGHT: RIGHT from 0 is slot 1 unless a LEFT stored slot 2", () => {
    expect(press("DOWN", "DOWN", "UP", "UP", "RIGHT").cursor).toBe(1);
    expect(press("UP", "UP", "DOWN", "DOWN", "RIGHT").cursor).toBe(1);
    expect(press("DOWN", "DOWN", "UP", "UP", "DOWN", "DOWN", "LEFT", "RIGHT").cursor).toBe(2);
    expect(press("DOWN", "DOWN", "LEFT", "UP", "DOWN", "RIGHT")).toMatchObject({ cursor: 2, rightColumnCursor: 2 });
    expect(press("DOWN", "DOWN", "LEFT", "DOWN", "LEFT", "RIGHT").cursor).toBe(1);
  });
});
