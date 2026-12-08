import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LIVE_MOVE_ANIMATION_IDS, liveMoveAnimationDuration, liveMoveAnimationPresentation } from "../../src/engine/liveMoveAnimation.ts";
import { LIVE_MOVE_IDLE_LEAD_ROWS } from "../../src/engine/battleResolutionPresentationRender.ts";
import { renderBattleResolutionLiveView } from "../../src/engine/battleScene.ts";
import type { BattleMoveAnimationRequest } from "../../src/engine/battleMoveAnimation.ts";
import { liveView, type Fixture } from "../../tools/integration/liveAdapterFramebuffer.ts";

// Bubble (145) live body adapter (mtr2). Dense ROM proof: tools/integration/fixtures/mtr2-bubble-live-receipt.json (250/250 rows, 0 px, both orientations, two fresh runs each).
const receipt = JSON.parse(readFileSync("tools/integration/fixtures/mtr2-bubble-live-receipt.json", "utf8"));
const FIXTURES = Object.keys(receipt).filter((k) => k.endsWith(".json"));
const hash = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex");
const request = (attacker: 0 | 1, turn = 0): BattleMoveAnimationRequest =>
  ({ moveId: 145, attacker, target: 1 - attacker, turn, power: 40, damage: 20, friendship: 70, multihit: 0 }) as never;

describe("live Bubble (145) body adapter", () => {
  it("is registered with a 250-row body, idle lead 10 and an outside-catalogue status entry", () => {
    expect(LIVE_MOVE_ANIMATION_IDS as readonly number[]).toContain(145);
    for (const attacker of [0, 1] as const) for (const turn of [0, 1, 4]) expect(liveMoveAnimationDuration(request(attacker, turn))).toBe(250);
    expect(LIVE_MOVE_IDLE_LEAD_ROWS.get(145)).toBe(10);
    const status = JSON.parse(readFileSync("docs/animation-integration-live-status.json", "utf8"));
    expect((status.implementedAdapters as { id: number }[]).map((e) => e.id)).toContain(145);
    expect(status.outsideCatalogueLiveBodies).toMatchObject({ MOVE_BUBBLE: { id: 145, state: "live" } });
  });

  it("covers both orientations with a clean 250-row two-fresh-run ROM receipt", () => {
    expect(FIXTURES).toHaveLength(2);
    for (const name of FIXTURES) {
      expect(receipt[name]).toMatchObject({ rows: 250, exactRows: 250, residualPixels: 0, expectedDuration: 250, freshRuns: 2, identical: true });
      expect(receipt[name].frames.every((f: unknown[]) => f[2] === 0)).toBe(true);
    }
  });

  it.each(FIXTURES)("%s: every dense row renders through the live renderer to the receipted ROM frame hash", (name) => {
    const f = JSON.parse(readFileSync(name, "utf8")) as Fixture;
    const view0 = liveView(f, 0);
    const cfg = liveMoveAnimationPresentation((view0.effect as unknown as { request: BattleMoveAnimationRequest }).request, view0.field, 0)!.config as { move: string };
    expect(cfg.move).toBe("BUBBLE");
    for (const [age, , residual, source] of receipt[name].frames as [number, number, number, string, string][]) {
      const fb = new Uint8Array(240 * 160 * 4);
      renderBattleResolutionLiveView(fb, liveView(f, age));
      expect(residual).toBe(0);
      expect(hash(fb), `age ${age}`).toBe(receipt[name].frames[age][4]);
      expect(source).toBe(receipt[name].frames[age][3]);
    }
  });
});
