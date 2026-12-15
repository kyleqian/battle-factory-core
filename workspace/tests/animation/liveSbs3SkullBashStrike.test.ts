import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { liveMoveAnimationDuration, liveMoveAnimationPresentation } from "../../src/engine/liveMoveAnimation.ts";
import { renderBattleResolutionLiveView } from "../../src/engine/battleScene.ts";
import type { BattleMoveAnimationRequest } from "../../src/engine/battleMoveAnimation.ts";
import { liveView, type Fixture } from "../../tools/integration/liveAdapterFramebuffer.ts";

// sbs3: the Skull Bash STRIKE turn (odd request.turn). Dense ROM proof: tools/integration/fixtures/sbs3-skullbash-strike-live-receipt.json
// (139 rows per orientation, every row 0 px, two fresh runs).
const receipt = JSON.parse(readFileSync("tools/integration/fixtures/sbs3-skullbash-strike-live-receipt.json", "utf8"));
const FIXTURES = Object.keys(receipt).filter((k) => k.endsWith(".json"));
const hash = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex");
const request = (attacker: 0 | 1, turn: number): BattleMoveAnimationRequest =>
  ({ moveId: 130, attacker, target: 1 - attacker, turn, power: 40, damage: 20, friendship: 70, multihit: 0 }) as never;

describe("sbs3 live Skull Bash strike turn", () => {
  it("odd turns run the 139-row strike and even turns the 113-row charge", () => {
    for (const attacker of [0, 1] as const) {
      expect(liveMoveAnimationDuration(request(attacker, 1))).toBe(139);
      expect(liveMoveAnimationDuration(request(attacker, 3))).toBe(139);
      expect(liveMoveAnimationDuration(request(attacker, 0))).toBe(113);
      expect(liveMoveAnimationDuration(request(attacker, 2))).toBe(113);
    }
  });

  it("covers both orientations with a clean two-fresh-run ROM receipt", () => {
    expect(FIXTURES).toHaveLength(2);
    for (const name of FIXTURES) {
      expect(receipt[name]).toMatchObject({ rows: 139, exactRows: 139, residualPixels: 0, expectedDuration: 139, freshRuns: 2, identical: true });
      expect(receipt[name].frames.every((f: unknown[]) => f[2] === 0)).toBe(true);
    }
  });

  it.each(FIXTURES)("%s: every dense row renders through the live renderer to the receipted ROM frame hash", (name) => {
    const f = JSON.parse(readFileSync(name, "utf8")) as Fixture;
    const view0 = liveView(f, 0);
    const cfg = liveMoveAnimationPresentation((view0.effect as unknown as { request: BattleMoveAnimationRequest }).request, view0.field, 0)!.config as { move: string };
    expect(cfg.move).toBe("SKULL_BASH");
    for (const [age, , residual, source] of receipt[name].frames as [number, number, number, string, string][]) {
      const fb = new Uint8Array(240 * 160 * 4);
      renderBattleResolutionLiveView(fb, liveView(f, age));
      expect(residual).toBe(0);
      expect(hash(fb), `age ${age}`).toBe(receipt[name].frames[age][4]);
      expect(source).toBe(receipt[name].frames[age][3]);
    }
  });
});
