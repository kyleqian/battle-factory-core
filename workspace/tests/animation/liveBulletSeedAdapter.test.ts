import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LIVE_MOVE_ANIMATION_IDS, liveMoveAnimationPresentationProven as liveMoveAnimationPresentation } from "../../src/engine/liveMoveAnimation.ts";
import { LIVE_MOVE_IDLE_LEAD_ROWS } from "../../src/engine/battleResolutionPresentationRender.ts";
import { LIVE_FAITHFUL_RANDOM_MOVE_ANIMATION_IDS, LIVE_MOVE_RANDOM2_PLANS } from "../../src/engine/liveMovePresentationRng.ts";
import { renderBattleResolutionLiveView } from "../../src/engine/battleScene.ts";
import type { BattleMoveAnimationRequest } from "../../src/engine/battleMoveAnimation.ts";
import { fixturePresentationRng, liveView, type Fixture } from "../../tools/integration/liveAdapterFramebuffer.ts";

// Bullet Seed (331) live body adapter (mtr19). Dense ROM proof: tools/integration/fixtures/mtr19-bulletseed-live-receipt.json (111/111 rows, 0 px, both orientations, two fresh runs each).
const receipt = JSON.parse(readFileSync("tools/integration/fixtures/mtr19-bulletseed-live-receipt.json", "utf8"));
const FIXTURES = Object.keys(receipt).filter((k) => k.endsWith(".json"));
const hash = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex");

describe("live Bullet Seed (331) body adapter", () => {
  it("is a faithful-random body (ten seeds, two words each), not in LIVE_MOVE_ANIMATION_IDS, idle lead 4, in the outside-catalogue faithful-random bucket", () => {
    expect(LIVE_FAITHFUL_RANDOM_MOVE_ANIMATION_IDS as readonly number[]).toContain(331);
    expect(LIVE_MOVE_ANIMATION_IDS as readonly number[]).not.toContain(331);
    expect(LIVE_MOVE_RANDOM2_PLANS[331]).toHaveLength(10);
    expect(LIVE_MOVE_RANDOM2_PLANS[331]!.map((step) => step.ageOffset)).toEqual(Array.from({ length: 10 }, (_, k) => 25 + 7 * k));
    expect(LIVE_MOVE_RANDOM2_PLANS[331]!.every((step) => step.count === 2)).toBe(true);
    expect(LIVE_MOVE_IDLE_LEAD_ROWS.get(331)).toBe(4);
    const status = JSON.parse(readFileSync("docs/animation-integration-live-status.json", "utf8"));
    expect((status.implementedAdapters as { id: number }[]).map((e) => e.id)).not.toContain(331);
    expect((status.faithfulRandomAdapters as { id: number; provenance: string }[]).find((e) => e.id === 331)?.provenance).toBe("pinned");
    expect(status.outsideCatalogueFaithfulRandomBodies).toMatchObject({ MOVE_BULLET_SEED: { id: 331, state: "live-faithful-random" } });
  });

  it("covers both orientations with a clean 111-row two-fresh-run ROM receipt", () => {
    expect(FIXTURES).toHaveLength(2);
    for (const name of FIXTURES) {
      expect(receipt[name]).toMatchObject({ rows: 111, exactRows: 111, residualPixels: 0, expectedDuration: 111, freshRuns: 2, identical: true });
      expect(receipt[name].frames.every((f: unknown[]) => f[2] === 0)).toBe(true);
    }
  });

  it.each(FIXTURES)("%s: every dense row renders through the live renderer to the receipted ROM frame hash", (name) => {
    const f = JSON.parse(readFileSync(name, "utf8")) as Fixture;
    const view0 = liveView(f, 0);
    const request = (view0.effect as unknown as { request: BattleMoveAnimationRequest }).request;
    const cfg = liveMoveAnimationPresentation(request, view0.field, 0, undefined, undefined, undefined, fixturePresentationRng(f, request))?.config as unknown as { move: string; seedWords: number[] };
    expect(cfg.move).toBe("BULLET_SEED");
    expect(cfg.seedWords).toHaveLength(20);
    for (const [age, , residual, source, live] of receipt[name].frames as [number, number, number, string, string][]) {
      const fb = new Uint8Array(240 * 160 * 4);
      renderBattleResolutionLiveView(fb, liveView(f, age));
      expect(residual).toBe(0);
      expect(hash(fb), `age ${age}`).toBe(live);
      expect(source).toBe(receipt[name].frames[age][3]);
    }
  });
});
