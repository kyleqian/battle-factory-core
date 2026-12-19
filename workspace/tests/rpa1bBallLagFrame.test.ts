// rpa1b (docs/parity-mac/round-replay.md, "The ball stall is the lag frame"): the lost ReadKeys of a costly LEFT/RIGHT move and the rented balls' stalled AnimateSprites pass are ONE lag frame, priced by one rule
// (cursorMoveLagsKeys: name + category px >= 79). The older species set (BAYLEEF/HAUNTER never stall, every other species stalls) over-stalled the 66..78 px pairs; the ROM's per-advance trace
// (gMain.keyRepeatCounter and the ball sprites' animDelayCounter / data[0]) froze both on the same advances. Tier 1, no ROM.
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick, type EngineState } from "../src/engine/core.ts";
import { cursorMoveLagsKeys, cursorMoveWidth } from "../src/engine/factoryDraftScreen.ts";
import { measureEngineDraftHold } from "../tools/integration/draftHoldFrames.ts";
import type { GbaButton } from "../src/input.ts";

const NONE: ReadonlySet<GbaButton> = new Set();
const press = (st: EngineState, b?: GbaButton) => tick(st, b ? new Set([b]) : NONE);
const sig = (s: EngineState) => JSON.stringify([s.draftScreen.mode, s.draftScreen.menuCursorPos, s.draftScreen.cursorPos, s.draftScreen.selectedIds]);
const accepts = (st: EngineState, b: GbaButton) => sig(press(st, b)) !== sig(press(st));
function pressWhenTaken(st: EngineState, b: GbaButton): EngineState {
  let cur = st;
  for (let t = 0; t < 600 && !accepts(cur, b); t += 1) cur = press(cur);
  expect(accepts(cur, b)).toBe(true);
  cur = press(cur, b);
  for (let k = 0; k < 7; k += 1) cur = press(cur);
  return cur;
}

const SLOTS = [
  { species: "ONIX", category: "ROCK SNAKE" }, // 81 px: lags
  { species: "GRIMER", category: "SLUDGE" }, // 72 px: no lag (the species set said it stalls)
  { species: "MAGBY", category: "LIVE COAL" }, // 81 px
  { species: "HAUNTER", category: "GAS" }, // 60 px
  { species: "ROSELIA", category: "THORN" }, // 72 px
  { species: "AZUMARILL", category: "AQUA RABBIT" }, // 117 px
].map((x) => Object.freeze(x));

describe("rpa1b one lag frame: the ball stall and the lost key read come from one rule", () => {
  it("a rented ball is stalled by exactly the moves that lose the next ReadKeys", () => {
    let st = createInitialState();
    st = { ...st, draftScreen: { ...st.draftScreen, slots: SLOTS } };
    st = pressWhenTaken(st, "A");
    st = pressWhenTaken(st, "DOWN");
    st = pressWhenTaken(st, "A"); // rent slot 0
    expect(st.draftScreen.ballAnims[0]).not.toBeNull();
    const seen: { slot: number; lags: boolean; stall: number[]; keyLost: boolean }[] = [];
    for (let k = 0; k < 5; k += 1) {
      for (let t = 0; t < 600 && !accepts(st, "RIGHT"); t += 1) st = press(st);
      st = press(st, "RIGHT"); // the move's own tick
      const slot = st.draftScreen.cursorPos, s = SLOTS[slot]!;
      seen.push({ slot, lags: cursorMoveLagsKeys(s.species, s.category), stall: [...st.draftScreen.ballAnimStall], keyLost: st.draftScreen.keyReadLost });
      for (let q = 0; q < 8; q += 1) st = press(st);
    }
    expect(seen.map((x) => x.slot)).toEqual([1, 2, 3, 4, 5]);
    for (const x of seen) {
      expect(x.keyLost).toBe(x.lags);
      expect(x.stall).toEqual(x.lags ? [0] : []);
    }
    expect(seen.map((x) => x.lags)).toEqual([false, true, false, false, true]);
    expect(cursorMoveWidth("GRIMER", "SLUDGE")).toBe(72);
  });

  it("the older species rule's data points are the width rule's: BAYLEEF/LEAF 66 and HAUNTER/GAS 60 no lag; MAGBY, ONIX 81, QUILAVA 84, BUTTERFREE 114 lag", () => {
    for (const [s, c, lag] of [["BAYLEEF", "LEAF", false], ["HAUNTER", "GAS", false], ["MAGBY", "LIVE COAL", true], ["ONIX", "ROCK SNAKE", true], ["QUILAVA", "VOLCANO", true], ["BUTTERFREE", "BUTTERFLY", true]] as const) {
      expect(cursorMoveLagsKeys(s, c)).toBe(lag);
    }
  });
});
