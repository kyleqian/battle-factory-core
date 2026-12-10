import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LIVE_MOVE_ANIMATION_IDS, liveMoveAnimationDuration, liveMoveAnimationPresentation } from "../../src/engine/liveMoveAnimation.ts";
import { renderBattleResolutionLiveView } from "../../src/engine/battleScene.ts";
import type { BattleMoveAnimationRequest } from "../../src/engine/battleMoveAnimation.ts";
import { liveView, type Fixture } from "../../tools/integration/liveAdapterFramebuffer.ts";

// mtr4: METRONOME-only live bodies outside the historical 276. Dense ROM proof per move: tools/integration/fixtures/mtr4-<name>-live-receipt.json
// (every row 0 px, both orientations, two fresh runs each).
interface Mtr4Move { name: string; id: number; status: string; config: string; rows: number; receipt?: string }
const MOVES: readonly Mtr4Move[] = [
  { name: "pound", id: 1, status: "MOVE_POUND", config: "DOUBLE_SLAP", rows: 34 },
  { name: "strength", id: 70, status: "MOVE_STRENGTH", config: "SECRET_POWER", rows: 102 },
  { name: "tackle", id: 33, status: "MOVE_TACKLE", config: "DOUBLE_SLAP", rows: 42 },
  { name: "cut", id: 15, status: "MOVE_CUT", config: "CUT", rows: 43 },
  { name: "boneclub", id: 125, status: "MOVE_BONE_CLUB", config: "BONE_RUSH", rows: 34 },
  { name: "hornattack", id: 30, status: "MOVE_HORN_ATTACK", config: "HEADBUTT", rows: 61 },
  { name: "poisonsting", id: 40, status: "MOVE_POISON_STING", config: "POISON_STING", rows: 113 },
  { name: "poisonpowder", id: 77, status: "MOVE_POISON_POWDER", config: "SLEEP_POWDER", rows: 190 },
  { name: "jumpkick", id: 26, status: "MOVE_JUMP_KICK", config: "HI_JUMP_KICK", rows: 44 },
  { name: "doomdesire", id: 353, status: "MOVE_DOOM_DESIRE", config: "DOOM_DESIRE", rows: 98, receipt: "dd1-doomdesire" },
];
const hash = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex");
const request = (id: number, attacker: 0 | 1): BattleMoveAnimationRequest =>
  ({ moveId: id, attacker, target: 1 - attacker, turn: 0, power: 40, damage: 20, friendship: 70, multihit: 0 }) as never;

describe.each(MOVES)("mtr4 live $name ($id) body adapter", (move) => {
  const receipt = JSON.parse(readFileSync(`tools/integration/fixtures/${move.receipt ?? `mtr4-${move.name}`}-live-receipt.json`, "utf8"));
  const FIXTURES = Object.keys(receipt).filter((k) => k.endsWith(".json"));

  it("is registered, has the receipted duration on both sides and an outside-catalogue status entry", () => {
    expect(LIVE_MOVE_ANIMATION_IDS as readonly number[]).toContain(move.id);
    for (const attacker of [0, 1] as const) expect(liveMoveAnimationDuration(request(move.id, attacker))).toBe(move.rows);
    const status = JSON.parse(readFileSync("docs/animation-integration-live-status.json", "utf8"));
    expect((status.implementedAdapters as { id: number }[]).map((e) => e.id)).toContain(move.id);
    expect(status.outsideCatalogueLiveBodies).toMatchObject({ [move.status]: { id: move.id, state: "live" } });
  });

  it("covers both orientations with a clean two-fresh-run ROM receipt", () => {
    expect(FIXTURES).toHaveLength(2);
    for (const name of FIXTURES) {
      expect(receipt[name]).toMatchObject({ rows: move.rows, exactRows: move.rows, residualPixels: 0, expectedDuration: move.rows, freshRuns: 2, identical: true });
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
