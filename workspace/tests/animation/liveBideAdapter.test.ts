import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LIVE_MOVE_ANIMATION_IDS, liveMoveAnimationDuration, liveMoveAnimationPresentation } from "../../src/engine/liveMoveAnimation.ts";
import { LIVE_MOVE_IDLE_LEAD_ROWS } from "../../src/engine/battleResolutionPresentationRender.ts";
import { renderBattleResolutionLiveView } from "../../src/engine/battleScene.ts";
import type { BattleMoveAnimationRequest } from "../../src/engine/battleMoveAnimation.ts";
import { liveView, type Fixture } from "../../tools/integration/liveAdapterFramebuffer.ts";

// Bide set-up (117) live body adapter (mtr3). Dense ROM proof: tools/integration/fixtures/mtr3-bide-live-receipt.json (64/64 rows, 0 px, both orientations, two fresh runs each).
const receipt = JSON.parse(readFileSync("tools/integration/fixtures/mtr3-bide-live-receipt.json", "utf8"));
const FIXTURES = Object.keys(receipt).filter((k) => k.endsWith(".json"));
const hash = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex");
const request = (attacker: 0 | 1, turn = 0): BattleMoveAnimationRequest =>
  ({ moveId: 117, attacker, target: 1 - attacker, turn, power: 40, damage: 20, friendship: 70, multihit: 0 }) as never;

describe("live Bide set-up (117) body adapter", () => {
  it("is registered with a 64-row set-up body (even turn), no body on the unleash (odd) turn, idle lead 1 and an outside-catalogue status entry", () => {
    expect(LIVE_MOVE_ANIMATION_IDS as readonly number[]).toContain(117);
    for (const attacker of [0, 1] as const) for (const turn of [0, 2, 4]) expect(liveMoveAnimationDuration(request(attacker, turn))).toBe(64);
    for (const attacker of [0, 1] as const) for (const turn of [1, 3]) expect(liveMoveAnimationDuration(request(attacker, turn))).toBeNull();
    expect(LIVE_MOVE_IDLE_LEAD_ROWS.get(117)).toBe(1);
    const status = JSON.parse(readFileSync("docs/animation-integration-live-status.json", "utf8"));
    expect((status.implementedAdapters as { id: number }[]).map((e) => e.id)).toContain(117);
    expect(status.outsideCatalogueLiveBodies).toMatchObject({ MOVE_BIDE: { id: 117, state: "live" } });
  });

  it("covers both orientations with a clean 64-row two-fresh-run ROM receipt", () => {
    expect(FIXTURES).toHaveLength(2);
    for (const name of FIXTURES) {
      expect(receipt[name]).toMatchObject({ rows: 64, exactRows: 64, residualPixels: 0, expectedDuration: 64, freshRuns: 2, identical: true });
      expect(receipt[name].frames.every((f: unknown[]) => f[2] === 0)).toBe(true);
    }
  });

  it.each(FIXTURES)("%s: every dense row renders through the live renderer to the receipted ROM frame hash", (name) => {
    const f = JSON.parse(readFileSync(name, "utf8")) as Fixture;
    const view0 = liveView(f, 0);
    const cfg = liveMoveAnimationPresentation((view0.effect as unknown as { request: BattleMoveAnimationRequest }).request, view0.field, 0)!.config as { move: string };
    expect(cfg.move).toBe("BIDE");
    for (const [age, , residual, source] of receipt[name].frames as [number, number, number, string, string][]) {
      const fb = new Uint8Array(240 * 160 * 4);
      renderBattleResolutionLiveView(fb, liveView(f, age));
      expect(residual).toBe(0);
      expect(hash(fb), `age ${age}`).toBe(receipt[name].frames[age][4]);
      expect(source).toBe(receipt[name].frames[age][3]);
    }
  });
});
