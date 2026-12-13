import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LIVE_MOVE_ANIMATION_IDS, liveMoveAnimationDuration, liveMoveAnimationPresentation } from "../../src/engine/liveMoveAnimation.ts";
import { renderBattleResolutionLiveView } from "../../src/engine/battleScene.ts";
import type { BattleMoveAnimationRequest } from "../../src/engine/battleMoveAnimation.ts";
import { liveView, type Fixture } from "../../tools/integration/liveAdapterFramebuffer.ts";

// mtr15: METRONOME-only live bodies outside the historical 276. Dense ROM proof per move: tools/integration/fixtures/mtr15-<name>-live-receipt.json
// (every row 0 px, both orientations, two fresh runs each).
interface Mtr15Move { name: string; id: number; status: string; config: string; rows: number | readonly [number, number] }
/** `rows` is one count, or [player-attacker, opponent-attacker] when the body is one row longer on one side. */
const rowsFor = (move: Mtr15Move, attacker: 0 | 1): number => (typeof move.rows === "number" ? move.rows : move.rows[attacker]);
const MOVES: readonly Mtr15Move[] = [
  { name: "psychoboost", id: 354, status: "MOVE_PSYCHO_BOOST", config: "PSYCHO_BOOST", rows: [386, 387] },
  { name: "mindreader", id: 170, status: "MOVE_MIND_READER", config: "MIND_READER", rows: 106 },
  { name: "charge", id: 268, status: "MOVE_CHARGE", config: "CHARGE", rows: 290 },
  { name: "lockon", id: 199, status: "MOVE_LOCK_ON", config: "LOCK_ON", rows: 161 },
];
const hash = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex");
const request = (id: number, attacker: 0 | 1): BattleMoveAnimationRequest =>
  ({ moveId: id, attacker, target: 1 - attacker, turn: 0, power: 40, damage: 20, friendship: 70, multihit: 0 }) as never;

describe.each(MOVES)("mtr15 live $name ($id) body adapter", (move) => {
  const receipt = JSON.parse(readFileSync(`tools/integration/fixtures/mtr15-${move.name}-live-receipt.json`, "utf8"));
  const FIXTURES = Object.keys(receipt).filter((k) => k.endsWith(".json"));

  it("is registered, has the receipted duration on both sides and an outside-catalogue status entry", () => {
    expect(LIVE_MOVE_ANIMATION_IDS as readonly number[]).toContain(move.id);
    for (const attacker of [0, 1] as const) expect(liveMoveAnimationDuration(request(move.id, attacker))).toBe(rowsFor(move, attacker));
    const status = JSON.parse(readFileSync("docs/animation-integration-live-status.json", "utf8"));
    expect((status.implementedAdapters as { id: number }[]).map((e) => e.id)).toContain(move.id);
    expect(status.outsideCatalogueLiveBodies).toMatchObject({ [move.status]: { id: move.id, state: "live" } });
  });

  it("covers both orientations with a clean two-fresh-run ROM receipt", () => {
    expect(FIXTURES).toHaveLength(2);
    for (const name of FIXTURES) {
      const rows = rowsFor(move, name.includes(`/${move.name}-player-`) ? 0 : 1);
      expect(receipt[name]).toMatchObject({ rows, exactRows: rows, residualPixels: 0, expectedDuration: rows, freshRuns: 2, identical: true });
      expect(receipt[name].frames.every((f: unknown[]) => f[2] === 0)).toBe(true);
    }
  });

  it.each(FIXTURES)("%s: every dense row renders through the live renderer to the receipted ROM frame hash", (name) => {
    const f = JSON.parse(readFileSync(name, "utf8")) as Fixture;
    const view0 = liveView(f, 0);
    const cfg = liveMoveAnimationPresentation((view0.effect as unknown as { request: BattleMoveAnimationRequest }).request, view0.field, 0)!.config as { move: string };
    expect(cfg.move).toBe(move.config);
    for (const [age, , residual, source] of receipt[name].frames as [number, number, number, string, string][]) {
      const fb = new Uint8Array(240 * 160 * 4);
      renderBattleResolutionLiveView(fb, liveView(f, age));
      expect(residual).toBe(0);
      expect(hash(fb), `age ${age}`).toBe(receipt[name].frames[age][4]);
      expect(source).toBe(receipt[name].frames[age][3]);
    }
  });
});
