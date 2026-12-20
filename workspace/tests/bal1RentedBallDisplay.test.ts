// bal1 (docs/bal1-rented-ball-display.md, ISSUES #247): the rented balls' drawn tile on the chained rental screen. Hermetic Tier-1: the engine's displayed ball tile per advance on two ROM views' press
// schedules against the ROM's screen tiles (the advances whose ball boxes are pixel-identical to the ROM's frames; tests/fixtures/bal1-rental-view-*.json), plus the display rule on synthetic states.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { advanceBallAnim, advanceDraftBallAnim, BALL_PALETTE_DELAY, ballAnimTile, ballPaletteShown, initialBallAnimState, type BallAnimState } from "../src/engine/ballAnim.ts";
import { advanceRngValue } from "../src/engine/rng.ts";
import { measureEngineDraftAction } from "../tools/integration/draftActionFrames.ts";
import type { DraftActionOption } from "../tools/integration/draftMenuReplay.ts";

type View = { variant: string; round: number; via?: string; slot?: number | null; stage?: boolean; keys?: string[]; rents?: number; rentalMons: number[]; rngStart: number; presses: [number, string, number][]; keyRows: unknown[]; romScreen: [number, [number, number][]][] };
const view = (seed: string): View => JSON.parse(readFileSync(new URL(`./fixtures/bal1-rental-view-${seed}.json`, import.meta.url), "utf8")) as View;
const optionOf = (v: View) => (v.variant === "decline" ? { round: v.round, variant: "decline", via: v.via } : v.variant === "refuse" ? { round: v.round, variant: "refuse", slot: v.slot ?? null, stage: v.stage === true } : { round: v.round, variant: "noop", keys: v.keys, rents: v.rents }) as unknown as DraftActionOption;

/** The engine's displayed rented-ball tiles per advance of the view's schedule (what the screen draws at that advance). */
function engineTiles(v: View): Map<number, [number, number][]> {
  const out = new Map<number, [number, number][]>();
  // the harness sets DraftScreenState.chainedDraft (the views are round >= 2 drafts)
  measureEngineDraftAction(optionOf(v), { rentalMons: v.rentalMons, rngStart: v.rngStart, presses: v.presses, keyRows: v.keyRows } as never, (t, st) => {
    out.set(t, st.draftScreen.ballAnims.flatMap((b, i) => (b !== null && b !== undefined ? [[i, ballAnimTile(b)] as [number, number]] : [])));
  });
  return out;
}

describe("bal1 rented balls vs the ROM's screen tiles", () => {
  for (const seed of ["2179400", "2999811"]) {
    it(`view ${seed}: the engine draws the ROM's tile at every pixel-identical advance`, () => {
      const v = view(seed);
      const eng = engineTiles(v);
      const bad = v.romScreen.filter(([t, tiles]) => JSON.stringify(eng.get(t)) !== JSON.stringify(tiles));
      expect(v.romScreen.length).toBeGreaterThan(80);
      expect(bad).toEqual([]);
    });
  }
});

const rngWhere = (success: boolean): number => {
  for (let r = 1; r < 5000; r += 1) if ((((advanceRngValue(r) >>> 16) & 0xffff) % 5 === 0) === success) return r;
  throw new Error("no rng");
};

/** The advance (counted from the ball's creation) the ball first draws tile 16, light iterations, rng value r at the first roll. */
function firstMoveAdvance(r: number, advance: (s: BallAnimState, v: number) => { state: BallAnimState; rngValue: number } = (s, v) => advanceDraftBallAnim(s, v, false)): number {
  let st: BallAnimState = initialBallAnimState(), rng = r;
  for (let n = 0; n < 12; n += 1) {
    const res = advance(st, rng);
    [st, rng] = [res.state, res.rngValue];
    if (ballAnimTile(st) === 16) return n;
  }
  return -1;
}

describe("bal1 the display rule (advanceDraftBallAnim)", () => {
  it("a failed first roll starts moving at once; a successful one one tick later (the ROM's StartSpriteAnim(0), then the move)", () => {
    const fail = firstMoveAdvance(rngWhere(false)), win = firstMoveAdvance(rngWhere(true));
    expect(fail).toBeGreaterThan(0);
    expect(win).toBe(fail + 1);
  });
  it("light iterations show the post-advance tile, heavy ones the pre-advance tile (pic opening/open, 3 rents confirmed)", () => {
    const r = rngWhere(false);
    let a: BallAnimState = initialBallAnimState(), b: BallAnimState = initialBallAnimState(), ra = r, rb = r;
    const lightTiles: number[] = [], heavyTiles: number[] = [];
    for (let n = 0; n < 10; n += 1) {
      const x = advanceDraftBallAnim(a, ra, false), y = advanceDraftBallAnim(b, rb, true);
      [a, ra, b, rb] = [x.state, x.rngValue, y.state, y.rngValue];
      lightTiles.push(ballAnimTile(a));
      heavyTiles.push(ballAnimTile(b));
    }
    expect(heavyTiles.slice(1)).toEqual(lightTiles.slice(0, -1));
    expect(lightTiles).toContain(16);
  });
  it("the logic and the RNG are the old model's: only drawn tiles differ", () => {
    for (const r of [rngWhere(false), rngWhere(true)]) {
      let a: BallAnimState = initialBallAnimState(), b: BallAnimState = initialBallAnimState(), ra = r, rb = r;
      for (let n = 0; n < 200; n += 1) {
        const x = advanceDraftBallAnim(a, ra, n % 7 === 0), y = advanceBallAnim(b, rb, true, false);
        [a, ra, b, rb] = [x.state, x.rngValue, y.state, y.rngValue];
        expect(ra).toBe(rb);
        expect({ ...a, displayTile: 0, tileHistory: [] }).toEqual({ ...b, displayTile: 0, tileHistory: [] });
      }
    }
  });
  it("the first rent's ball is grey for BALL_PALETTE_DELAY advances after its creation, then red", () => {
    let st: BallAnimState = initialBallAnimState(), rng = rngWhere(false);
    const shown: boolean[] = [ballPaletteShown(st)];
    for (let n = 0; n < BALL_PALETTE_DELAY + 1; n += 1) {
      const res = advanceDraftBallAnim(st, rng, false);
      [st, rng] = [res.state, res.rngValue];
      shown.push(ballPaletteShown(st));
    }
    expect(shown).toEqual([false, false, true, true]);
    expect(ballPaletteShown(undefined)).toBe(true);
  });
});

describe("bal1 the round-1 model stays the default", () => {
  it("advanceBallAnim (the oracle traces' model, flag off) still shows slot 0's first move two advances after the chained rule (its first-cycle lag 2), the other slots one after", () => {
    const fail = rngWhere(false);
    expect(firstMoveAdvance(fail, (s, v) => advanceBallAnim(s, v, true, false))).toBe(firstMoveAdvance(fail) + 2);
    expect(firstMoveAdvance(fail, (s, v) => advanceBallAnim(s, v, false, false))).toBe(firstMoveAdvance(fail) + 1);
  });
});
