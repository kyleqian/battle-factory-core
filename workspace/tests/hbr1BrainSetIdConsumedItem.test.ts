import { describe, expect, it } from "vitest";
import { brainSetId } from "../tools/integration/romBrainSetId.ts";

// hbr1: the 20261213 make-up round hunt's seed 2100239 (challenge 2, battle 6 = silver Noland) read the Brain's Solrock back at the first action menu with item 0:
// the player's lead is Hitmontop (Intimidate), which lowered the Solrock's Attack at send-out and spent its White Herb before the lab read the party.
// FillFactoryBrainParty built it as FRONTIER_MON_SOLROCK_2 (set 328, White Herb); seed 1209's read-back of the same set still carried item 180.
const SOLROCK_2_AFTER_INTIMIDATE = { species: 349, nature: 0, moves: [89, 157, 322, 315], item: 0 };

describe("brainSetId (a ROM Brain member -> its Frontier set)", () => {
  it("finds Solrock set 328 when its White Herb was consumed before the read-back (item 0)", () => {
    expect(brainSetId(SOLROCK_2_AFTER_INTIMIDATE, 2, "50")).toBe(328);
  });
  it("still finds it by the exact item when the read-back carries the White Herb", () => {
    expect(brainSetId({ ...SOLROCK_2_AFTER_INTIMIDATE, item: 180 }, 2, "50")).toBe(328);
  });
  it("keeps species, moves and nature exact: a wrong nature or move fits no set", () => {
    expect(() => brainSetId({ ...SOLROCK_2_AFTER_INTIMIDATE, nature: 1 }, 2, "50")).toThrow(/fits 0 Frontier sets/);
    expect(() => brainSetId({ ...SOLROCK_2_AFTER_INTIMIDATE, moves: [89, 157, 322, 316] }, 2, "50")).toThrow(/fits 0 Frontier sets/);
  });
  it("does not take a wrong non-zero item for a consumed one", () => {
    expect(() => brainSetId({ ...SOLROCK_2_AFTER_INTIMIDATE, item: 221 }, 2, "50")).toThrow(/fits 0 Frontier sets/);
  });
});
