import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LIVE_MOVE_ANIMATION_IDS, liveMoveAnimationPresentationProven as liveMoveAnimationPresentation } from "../../src/engine/liveMoveAnimation.ts";
import { LIVE_MOVE_IDLE_LEAD_ROWS } from "../../src/engine/battleResolutionPresentationRender.ts";
import { LIVE_FAITHFUL_RANDOM_MOVE_ANIMATION_IDS, LIVE_MOVE_RANDOM2_PLANS } from "../../src/engine/liveMovePresentationRng.ts";
import { renderBattleResolutionLiveView } from "../../src/engine/battleScene.ts";
import type { BattleMoveAnimationRequest } from "../../src/engine/battleMoveAnimation.ts";
import { fixturePresentationRng, liveView, type Fixture } from "../../tools/integration/liveAdapterFramebuffer.ts";

// Waterfall (127) live body adapter (mtr20). Dense ROM proof: tools/integration/fixtures/mtr20-waterfall-live-receipt.json (158/158 rows, 0 px, both orientations, two fresh runs each).
const receipt = JSON.parse(readFileSync("tools/integration/fixtures/mtr20-waterfall-live-receipt.json", "utf8"));
const FIXTURES = Object.keys(receipt).filter((k) => k.endsWith(".json"));
const hash = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex");

describe("live Waterfall (127) body adapter", () => {
  it("is a faithful-random body (nine groups of two bubbles, two words each), not in LIVE_MOVE_ANIMATION_IDS, idle lead 13, in the outside-catalogue faithful-random bucket", () => {
    expect(LIVE_FAITHFUL_RANDOM_MOVE_ANIMATION_IDS as readonly number[]).toContain(127);
    expect(LIVE_MOVE_ANIMATION_IDS as readonly number[]).not.toContain(127);
    expect(LIVE_MOVE_RANDOM2_PLANS[127]).toHaveLength(9);
    expect(LIVE_MOVE_RANDOM2_PLANS[127]!.map((step) => step.ageOffset)).toEqual(Array.from({ length: 9 }, (_, g) => 108 + 4 * g));
    expect(LIVE_MOVE_RANDOM2_PLANS[127]!.every((step) => step.count === 4)).toBe(true);
    expect(LIVE_MOVE_IDLE_LEAD_ROWS.get(127)).toBe(13);
    const status = JSON.parse(readFileSync("docs/animation-integration-live-status.json", "utf8"));
    expect((status.implementedAdapters as { id: number }[]).map((e) => e.id)).not.toContain(127);
    expect((status.faithfulRandomAdapters as { id: number; provenance: string }[]).find((e) => e.id === 127)?.provenance).toBe("pinned");
    expect(status.outsideCatalogueFaithfulRandomBodies).toMatchObject({ MOVE_WATERFALL: { id: 127, state: "live-faithful-random" } });
  });

  it("covers both orientations with a clean 158-row two-fresh-run ROM receipt", () => {
    expect(FIXTURES).toHaveLength(2);
    for (const name of FIXTURES) {
      expect(receipt[name]).toMatchObject({ rows: 158, exactRows: 158, residualPixels: 0, expectedDuration: 158, freshRuns: 2, identical: true });
      expect(receipt[name].frames.every((f: unknown[]) => f[2] === 0)).toBe(true);
    }
  });

  it.each(FIXTURES)("%s: every dense row renders through the live renderer to the receipted ROM frame hash", (name) => {
    const f = JSON.parse(readFileSync(name, "utf8")) as Fixture;
    const view0 = liveView(f, 0);
    const request = (view0.effect as unknown as { request: BattleMoveAnimationRequest }).request;
    const cfg = liveMoveAnimationPresentation(request, view0.field, 0, undefined, undefined, undefined, fixturePresentationRng(f, request))?.config as unknown as { move: string; driftWords: number[] };
    expect(cfg.move).toBe("WATERFALL");
    expect(cfg.driftWords).toHaveLength(36);
    for (const [age, , residual, source, live] of receipt[name].frames as [number, number, number, string, string][]) {
      const fb = new Uint8Array(240 * 160 * 4);
      renderBattleResolutionLiveView(fb, liveView(f, age));
      expect(residual).toBe(0);
      expect(hash(fb), `age ${age}`).toBe(live);
      expect(source).toBe(receipt[name].frames[age][3]);
    }
  });
});
