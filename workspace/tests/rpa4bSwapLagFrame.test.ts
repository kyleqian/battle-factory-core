// rpa4b (docs/parity-mac/round-replay.md, "The swap list's lag frame"): a held DOWN on the swap list lands on ball 0 and CANCEL in turn. A landing on a ball whose name + category is
// 79 px or more (rpa1b's cursorMoveLagsKeys, the rental screen's rule) loses the NEXT frame's ReadKeys, so the key-repeat count stalls one frame and the next move comes 6 advances later,
// not 5. The views are the ROM's (seeds 2996003 / 2996004, REPLAY_SWAP_VARIANT=N:updown:hold:60, the ROM's own first ball). Tier 1, no ROM.
import { describe, expect, it } from "vitest";
import { cursorMoveWidth } from "../src/engine/factoryDraftScreen.ts";
import { CATEGORY_BY_SPECIES, swapMoveLagsKeys } from "../src/engine/factorySwapRender.ts";
import type { FactorySwapState } from "../src/engine/factorySwap.ts";
import { compareVariant, holdChanges, holdRecord, parseSwapVariant, swapHoldLagClass, type PhaseBand, type Row } from "../tools/integration/swapVariantReplay.ts";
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
      expect(holdRecord(m.rows)).toMatchObject({ changes: rom, pressed: 60, cursorAfter: 3, draws: 60 });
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

// The phase class (evidence/rpa4b/sc5: the scanline probe on the saved states; the ROM's interval after a landing is 6 exactly when the pass overran: margin -37..-43 scanlines, against +1..+14 when it did not).
const chain = (advances: number[], cursors: number[]): [number, number][] => advances.map((a, i) => [a, cursors[i]!]);
const UP_CURSORS = (n: number) => Array.from({ length: n }, (_, i) => (i % 2 === 0 ? 3 : 2));
describe("rpa4b the lag frame's CPU phase class (swap list)", () => {
  // 2996012 view 3, UP 100: ball 2 MAGCARGO (72 px, the engine prices it cheap): the landing at advance 81 overran (passlen 225), the others did not (189)
  const magcargo: PhaseBand = { phase: [2], lag: [] };
  const romM = chain([1, 41, 46, 51, 56, 61, 66, 71, 76, 81, 87, 92, 97], UP_CURSORS(13));
  const engM = chain([1, 41, 46, 51, 56, 61, 66, 71, 76, 81, 86, 91, 96], UP_CURSORS(13));
  // 2996015 view 0, UP 100: ball 2 HYPNO (78 px, cheap in the engine): four of its landings overran (margin -37..-43), the one at 63 did not (+1)
  const hypno: PhaseBand = { phase: [2], lag: [] };
  const romH = chain([1, 41, 47, 52, 58, 63, 68, 73, 79, 84, 90, 95], UP_CURSORS(12));
  const engH = chain([1, 41, 46, 51, 56, 61, 66, 71, 76, 81, 86, 91, 96], UP_CURSORS(13));
  it("accepts the ROM's one-frame-late intervals after a band ball, the way the scanline margin placed them", () => {
    expect(swapHoldLagClass(engM, romM, magcargo, 100).accepted).toBe(true);
    expect(swapHoldLagClass(engH, romH, hypno, 100).accepted).toBe(true);
  });
  it("rejects the same lists where the ball is not in the band (a CANCEL landing, a 60 px ball)", () => {
    expect(swapHoldLagClass(engM, romM, { phase: [], lag: [] }, 100).accepted).toBe(false);
    expect(swapHoldLagClass(engH, romH, { phase: [0, 1], lag: [] }, 100).accepted).toBe(false);
  });
  it("rejects a shift of two frames, an early interval after a cheap ball, a different cursor, and a ROM change outside the pattern", () => {
    expect(swapHoldLagClass(engM, chain([1, 41, 46, 51, 56, 61, 66, 71, 76, 81, 88, 93, 98], UP_CURSORS(13)), magcargo, 100).accepted).toBe(false);
    expect(swapHoldLagClass(engM, chain([1, 41, 46, 51, 56, 61, 66, 71, 75, 80, 85, 90, 95], UP_CURSORS(13)), magcargo, 100).accepted).toBe(false);
    expect(swapHoldLagClass(engM, chain([1, 41, 46, 51, 56, 61, 66, 71, 76, 81, 87, 92, 97], [3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 3, 2]), magcargo, 100).accepted).toBe(false);
    expect(swapHoldLagClass(engH, chain([1, 41, 47, 52, 58, 63, 68, 73, 79, 84, 90, 95, 96], UP_CURSORS(13)), hypno, 100).accepted).toBe(false);
  });
  it("a costly-priced band ball may come one frame early in the ROM, never late", () => {
    const costly: PhaseBand = { phase: [2], lag: [2] };
    const eng = chain([1, 41, 47, 52, 58], UP_CURSORS(5));
    expect(swapHoldLagClass(eng, chain([1, 41, 46, 51, 56], UP_CURSORS(5)), costly, 60).accepted).toBe(true);
    expect(swapHoldLagClass(eng, chain([1, 41, 48, 53, 59], UP_CURSORS(5)), costly, 60).accepted).toBe(false);
  });
  it("holdChanges reads the cursors off the rows, and the compare reports the class without calling it a match", () => {
    const row = (t: number, cursor: number, buttons: string[] = []): Row => [t, "picker-own", 1, cursor, 0, 0, 0, t, buttons];
    const mk = (landings: [number, number][], span: number): Row[] => {
      const out: Row[] = [];
      let cur = 0;
      for (let t = 0; t <= span; t += 1) {
        for (const [a, c] of landings) if (a === t) cur = c;
        out.push(row(t, cur, t < span ? ["UP"] : []));
      }
      return out;
    };
    const rom = mk(romM, 100);
    const eng = mk(engM, 100);
    expect(holdChanges(rom).map((c) => c[0])).toEqual(romM.map((c) => c[0]));
    const spec = parseSwapVariant("0:updown:hold:100:0:up");
    const bare = compareVariant(spec, rom, eng);
    expect(bare.match).toBe(false);
    expect(bare.known).toBeUndefined();
    const withBand = compareVariant(spec, rom, eng, magcargo);
    expect(withBand.match).toBe(false);
    expect(withBand.known).toBe("rom-key-lag-frame-phase");
  });
});
