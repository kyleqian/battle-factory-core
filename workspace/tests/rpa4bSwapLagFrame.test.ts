// rpa4b (docs/parity-mac/round-replay.md, "The swap list's lag frame"): a held DOWN on the swap list lands on ball 0 and CANCEL in turn. A landing on a ball whose name + category is
// 79 px or more (rpa1b's cursorMoveLagsKeys, the rental screen's rule) loses the NEXT frame's ReadKeys, so the key-repeat count stalls one frame and the next move comes 6 advances later,
// not 5. The views are the ROM's (seeds 2996003 / 2996004, REPLAY_SWAP_VARIANT=N:updown:hold:60, the ROM's own first ball). Tier 1, no ROM.
import { describe, expect, it } from "vitest";
import { cursorMoveWidth } from "../src/engine/factoryDraftScreen.ts";
import { CATEGORY_BY_SPECIES, swapMoveLagsKeys } from "../src/engine/factorySwapRender.ts";
import type { FactorySwapState } from "../src/engine/factorySwap.ts";
import { holdRecord, parseSwapVariant } from "../tools/integration/swapVariantReplay.ts";
import { measureEngineSwap, sessionAtSwapScreen } from "../tools/integration/swapVariantEngine.ts";

const NO_LAG = [1, 41, 46, 51, 56];
const LAG = [1, 41, 47, 52, 58];
// [seed, battle, the ROM's own ball 0, the ROM's change advances]
const ROM_VIEWS: [number, number, string, number[]][] = [
  [2996003, 0, "PORYGON", LAG],
  [2996003, 1, "PORYGON", LAG],
  [2996003, 2, "PLUSLE", LAG],
  [2996003, 3, "PUPITAR", LAG],
  [2996003, 4, "GRAVELER", NO_LAG],
  [2996003, 5, "BAYLEEF", NO_LAG],
  [2996004, 0, "TOGETIC", LAG],
  [2996004, 1, "QWILFISH", LAG],
  [2996004, 2, "RATICATE", NO_LAG],
  [2996004, 3, "ARBOK", NO_LAG],
  [2996004, 5, "SWALOT", LAG],
];

describe("rpa4b the swap list's lag frame", () => {
  it("prices a landing by the rental rule: ROM-measured widths 84 px and up lag, 78 px and under do not", () => {
    const px = (s: string) => cursorMoveWidth(s, CATEGORY_BY_SPECIES[s]!);
    expect(["ARBOK", "BAYLEEF", "GRAVELER", "BLAZIKEN", "RATICATE"].map(px).every((w) => w <= 78)).toBe(true);
    expect(["PORYGON", "PLUSLE", "QWILFISH", "SALAMENCE", "SWALOT", "TOGETIC", "KANGASKHAN", "GARDEVOIR", "PUPITAR"].map(px).every((w) => w >= 84)).toBe(true);
  });
  it("lags on a ball landing only: CANCEL and an unchanged cursor never lag", () => {
    const party = (names: string[]) => names.map((species) => ({ species })) as unknown as FactorySwapState["playerParty"];
    const base = { phase: "playerPicker", playerParty: party(["PORYGON", "ARBOK", "TOGETIC"]), enemyParty: party(["ARBOK", "ARBOK", "PORYGON"]), cursor: 3 } as unknown as FactorySwapState;
    const at = (cursor: number, phase = "playerPicker") => ({ ...base, cursor, phase }) as unknown as FactorySwapState;
    expect(swapMoveLagsKeys(base, at(0))).toBe(true);
    expect(swapMoveLagsKeys(base, at(1))).toBe(false);
    expect(swapMoveLagsKeys(at(0), base)).toBe(false);
    expect(swapMoveLagsKeys(base, base)).toBe(false);
    expect(swapMoveLagsKeys(base, at(2))).toBe(true);
    expect(swapMoveLagsKeys(base, at(0, "playerOptions"))).toBe(false);
    expect(swapMoveLagsKeys(base, at(2, "enemyPicker"))).toBe(false);
  });
  const session = sessionAtSwapScreen(28, "off");
  const ownFirst = (name: string) => [name, "TOGETIC", "BEEDRILL", "ARBOK", "ARBOK", "ARBOK"];
  for (const [seed, battle, mon, rom] of ROM_VIEWS) {
    it(`${seed} view ${battle} (ball 0 ${mon}): the held DOWN moves at ${rom.join(",")} as the ROM's`, () => {
      const m = measureEngineSwap(session, parseSwapVariant("0:updown:hold:60"), 0, ownFirst(mon));
      expect(m.error).toBeNull();
      expect(holdRecord(m.rows)).toEqual({ changes: rom, pressed: 60, cursorAfter: 3, draws: 60 });
    }, 120_000);
  }
  it("a held UP walks CANCEL, ball 2, 1, 0: every costly landing is one lag frame", () => {
    const spec = parseSwapVariant("0:updown:hold:60:0:up");
    expect(spec.key).toBe("UP");
    const lag = holdRecord(measureEngineSwap(session, spec, 0, Array(6).fill("PORYGON")).rows)!;
    const calm = holdRecord(measureEngineSwap(session, spec, 0, Array(6).fill("ARBOK")).rows)!;
    expect(calm.changes).toEqual(NO_LAG);
    expect(lag.changes).toEqual(LAG);
  }, 120_000);
});
