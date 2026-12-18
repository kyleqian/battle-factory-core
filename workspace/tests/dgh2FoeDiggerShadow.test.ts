// dgh2 (docs/dgh1-semi-invulnerable-end-turn.md "dgh2"): a hidden foe digger (Dig / Fly / Bounce / Dive) draws no ground shadow, in the command menu and on its own strike body's
// start rows. ROM: SpriteCB_EnemyShadow (battle_gfx_sfx_util.c:1203-1226) hides the shadow while battlerSprite->invisible, and CopyAllBattleSpritesInvisibilities keeps the digger invisible
// until its strike. Receipts: tools/integration/fixtures/dgh2/receipts.json (Scene ON oracle vs the engine, shadow box x160-191 y65-72, two fresh probes each; tools/integration/dgh2/).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { drawBattle2ActionMenuWindow, renderBattleResolutionLiveView } from "../src/engine/battleScene.ts";
import { liveView, type Fixture } from "../tools/integration/liveAdapterFramebuffer.ts";

type Metrics = { frames: number; differingFrames: number; maxPx: number; sumPx: number; rows: number; framesAppShadowRomNone: number };
type Receipt = { move: string; shape: string; window: [number, number]; before: Metrics[]; after: Metrics[] };
const receipts = JSON.parse(readFileSync("tools/integration/fixtures/dgh2/receipts.json", "utf8")) as Record<string, Receipt>;

const FIXTURES = new URL("../tools/integration/fixtures/", import.meta.url);
const load = (path: string): Fixture => {
  const source = JSON.parse(readFileSync(new URL(path, FIXTURES), "utf8")) as Fixture;
  return source.sourceFixture ? { ...JSON.parse(readFileSync(source.sourceFixture, "utf8")), ...source } : source;
};
const shadowPixels = (fb: Uint8Array) => {
  let n = 0;
  for (let y = 65; y <= 72; y++) for (let x = 160; x <= 191; x++) {
    const p = (y * 240 + x) * 4;
    if (fb[p] === 0x52 && fb[p + 1] === 0x6b && fb[p + 2] === 0x63) n++;
  }
  return n;
};
const GOLBAT = "prep11-live/air-cutter-opponent-air-cutter-opponent-golbat-player-chansey.json";

describe("dgh2 receipts: a hidden foe digger's shadow matches the ROM", () => {
  for (const [lab, r] of Object.entries(receipts)) {
    it(`${lab} (${r.move}, ${r.shape}): two fresh probes agree with the ROM's shadow box within particles`, () => {
      expect(r.after.length).toBeGreaterThanOrEqual(2);
      for (const m of r.after) {
        expect(m.frames).toBeGreaterThan(60);
        expect(m.maxPx).toBeLessThan(40);
        expect(m.framesAppShadowRomNone).toBe(0);
      }
      for (const m of r.before) expect(m.frames).toBeGreaterThan(60);
    });
  }

  it("the menu windows were a drawn shadow where the ROM has none (dozens of frames, 200 px) and are gone after", () => {
    for (const lab of ["hail-foe", "dig-foe", "fly-foe", "bounce-foe", "dive-foe"]) {
      const r = receipts[lab]!;
      for (const m of r.before) {
        expect(m.framesAppShadowRomNone).toBeGreaterThanOrEqual(40);
        expect(m.maxPx).toBe(200);
      }
      for (const m of r.after) expect(m.sumPx).toBeLessThan(m.framesAppShadowRomNone + 100);
    }
  });
});

describe("dgh2: the elevated foe's shadow while its sprite is semi-invulnerable", () => {
  const view = liveView(load(GOLBAT), 0) as never as Parameters<typeof renderBattleResolutionLiveView>[1];
  const render = (opponentSprite: boolean, frame = 0) => {
    const v = liveView(load(GOLBAT), frame) as never as Parameters<typeof renderBattleResolutionLiveView>[1];
    const hidden = { ...v, visibility: { ...v.visibility, opponent: { ...v.visibility.opponent, sprite: opponentSprite } } } as typeof v;
    const fb = new Uint8Array(240 * 160 * 4);
    renderBattleResolutionLiveView(fb, hidden);
    return fb;
  };

  it("the command menu draws the 200 px shadow for a visible opponent and none for a hidden one", () => {
    const menu = (visible: boolean) => {
      const fb = new Uint8Array(240 * 160 * 4);
      drawBattle2ActionMenuWindow(fb, 1000, 0, 0, undefined, true, undefined, view.fieldArt as never, { player: true, opponent: visible });
      return shadowPixels(fb);
    };
    expect(menu(true)).toBe(200);
    expect(menu(false)).toBe(0);
  });

  it("the opponent's own strike body: the age-0 start row draws the shadow only while the sprite is visible", () => {
    expect(shadowPixels(render(true))).toBe(200);
    expect(shadowPixels(render(false))).toBe(0);
  });
});
