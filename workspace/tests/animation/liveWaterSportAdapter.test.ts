import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LIVE_MOVE_ANIMATION_IDS, liveMoveAnimationPresentationProven as liveMoveAnimationPresentation } from "../../src/engine/liveMoveAnimation.ts";
import { LIVE_MOVE_IDLE_LEAD_ROWS } from "../../src/engine/battleResolutionPresentationRender.ts";
import { LIVE_FAITHFUL_RANDOM_MOVE_ANIMATION_IDS, LIVE_MOVE_RANDOM2_PLANS } from "../../src/engine/liveMovePresentationRng.ts";
import { renderBattleResolutionLiveView } from "../../src/engine/battleScene.ts";
import type { BattleMoveAnimationRequest } from "../../src/engine/battleMoveAnimation.ts";
import { fixturePresentationRng, liveView, type Fixture } from "../../tools/integration/liveAdapterFramebuffer.ts";

// Water Sport (346) live body adapter (mtr19). Dense ROM proof: tools/integration/fixtures/mtr19-watersport-live-receipt.json (245/245 rows, 0 px, both orientations, two fresh runs each).
const receipt = JSON.parse(readFileSync("tools/integration/fixtures/mtr19-watersport-live-receipt.json", "utf8"));
const FIXTURES = Object.keys(receipt).filter((k) => k.endsWith(".json"));
const hash = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex");

describe("live Water Sport (346) body adapter", () => {
  it("is a faithful-random body (91 droplets, three words each), not in LIVE_MOVE_ANIMATION_IDS, idle lead 6, in the outside-catalogue faithful-random bucket", () => {
    expect(LIVE_FAITHFUL_RANDOM_MOVE_ANIMATION_IDS as readonly number[]).toContain(346);
    expect(LIVE_MOVE_ANIMATION_IDS as readonly number[]).not.toContain(346);
    expect(LIVE_MOVE_RANDOM2_PLANS[346]).toHaveLength(91);
    expect(LIVE_MOVE_RANDOM2_PLANS[346]!.map((step) => step.ageOffset)).toEqual(Array.from({ length: 91 }, (_, k) => 22 + 2 * k));
    expect(LIVE_MOVE_RANDOM2_PLANS[346]!.every((step) => step.count === 3)).toBe(true);
    expect(LIVE_MOVE_IDLE_LEAD_ROWS.get(346)).toBe(6);
    const status = JSON.parse(readFileSync("docs/animation-integration-live-status.json", "utf8"));
    expect((status.implementedAdapters as { id: number }[]).map((e) => e.id)).not.toContain(346);
    expect((status.faithfulRandomAdapters as { id: number; provenance: string }[]).find((e) => e.id === 346)?.provenance).toBe("pinned");
    expect(status.outsideCatalogueFaithfulRandomBodies).toMatchObject({ MOVE_WATER_SPORT: { id: 346, state: "live-faithful-random" } });
  });

  it("covers both orientations with a clean 245-row two-fresh-run ROM receipt", () => {
    expect(FIXTURES).toHaveLength(2);
    for (const name of FIXTURES) {
      expect(receipt[name]).toMatchObject({ rows: 245, exactRows: 245, residualPixels: 0, expectedDuration: 245, freshRuns: 2, identical: true });
      expect(receipt[name].frames.every((f: unknown[]) => f[2] === 0)).toBe(true);
    }
  });

  it.each(FIXTURES)("%s: every dense row renders through the live renderer to the receipted ROM frame hash", (name) => {
    const f = JSON.parse(readFileSync(name, "utf8")) as Fixture;
    const view0 = liveView(f, 0);
    const request = (view0.effect as unknown as { request: BattleMoveAnimationRequest }).request;
    const cfg = liveMoveAnimationPresentation(request, view0.field, 0, undefined, undefined, undefined, fixturePresentationRng(f, request))?.config as unknown as { move: string; dropletWords: number[] };
    expect(cfg.move).toBe("WATER_SPORT");
    expect(cfg.dropletWords).toHaveLength(273);
    for (const [age, , residual, source, live] of receipt[name].frames as [number, number, number, string, string][]) {
      const fb = new Uint8Array(240 * 160 * 4);
      renderBattleResolutionLiveView(fb, liveView(f, age));
      expect(residual).toBe(0);
      expect(hash(fb), `age ${age}`).toBe(live);
      expect(source).toBe(receipt[name].frames[age][3]);
    }
  });
});
