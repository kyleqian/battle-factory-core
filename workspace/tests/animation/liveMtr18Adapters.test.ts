import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LIVE_MOVE_ANIMATION_IDS, liveMoveAnimationDuration, liveMoveAnimationPresentation } from "../../src/engine/liveMoveAnimation.ts";
import { renderBattleResolutionLiveView } from "../../src/engine/battleScene.ts";
import type { BattleMoveAnimationRequest } from "../../src/engine/battleMoveAnimation.ts";
import { liveView, type Fixture } from "../../tools/integration/liveAdapterFramebuffer.ts";

// mtr18: METRONOME-only live bodies outside the historical 276. Dense ROM proof per move: tools/integration/fixtures/mtr18-<name>-live-receipt.json
// (every row 0 px, both orientations, two fresh runs each).
interface Mtr18Move { name: string; id: number; status: string; config: string; rows: number | readonly [number, number]; weather?: number; noOrderInput?: boolean }
/** `rows` is one count, or [player-attacker, opponent-attacker] when the body is one row longer on one side. */
const rowsFor = (move: Mtr18Move, attacker: 0 | 1): number => (typeof move.rows === "number" ? move.rows : move.rows[attacker]);
const MOVES: readonly Mtr18Move[] = [
  { name: "volttackle", id: 344, status: "MOVE_VOLT_TACKLE", config: "VOLT_TACKLE", rows: [273, 274] },
  { name: "powdersnow", id: 181, status: "MOVE_POWDER_SNOW", config: "POWDER_SNOW", rows: [288, 290] },
  { name: "weatherballnormal", id: 311, status: "MOVE_WEATHER_BALL", config: "WEATHER_BALL", rows: [165, 142] },
  { name: "weatherballfire", id: 311, status: "MOVE_WEATHER_BALL", config: "WEATHER_BALL", rows: [204, 181], weather: 32, noOrderInput: true },
  { name: "weatherballice", id: 311, status: "MOVE_WEATHER_BALL", config: "WEATHER_BALL", rows: [231, 208], weather: 128, noOrderInput: true },
  { name: "weatherballsandstorm", id: 311, status: "MOVE_WEATHER_BALL", config: "WEATHER_BALL", rows: [179, 156], weather: 8, noOrderInput: true },
  { name: "weatherballwater", id: 311, status: "MOVE_WEATHER_BALL", config: "WEATHER_BALL", rows: [181, 158], weather: 1, noOrderInput: true },
];
const hash = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex");
const request = (id: number, attacker: 0 | 1, weather?: number): BattleMoveAnimationRequest =>
  ({ moveId: id, attacker, target: 1 - attacker, turn: 0, power: 40, damage: 20, friendship: 70, multihit: 0, ...(weather === undefined ? {} : { weather }) }) as never;

describe("wbl1 Weather Ball weather bodies", () => {
  it("adapts every body: none, sun, rain, sandstorm and hail", () => {
    for (const [weather, rows] of [[0, [165, 142]], [32, [204, 181]], [64, [204, 181]], [1, [181, 158]], [4, [181, 158]], [2, [181, 158]], [8, [179, 156]], [16, [179, 156]], [128, [231, 208]]] as const) {
      for (const attacker of [0, 1] as const) expect(liveMoveAnimationDuration(request(311, attacker, weather)), `weather ${weather}`).toBe(rows[attacker]);
    }
  });
});

describe.each(MOVES)("mtr18 live $name ($id) body adapter", (move) => {
  const receipt = JSON.parse(readFileSync(`tools/integration/fixtures/mtr18-${move.name}-live-receipt.json`, "utf8"));
  const FIXTURES = Object.keys(receipt).filter((k) => k.endsWith(".json"));

  it("is registered, has the receipted duration on both sides and an outside-catalogue status entry", () => {
    expect(LIVE_MOVE_ANIMATION_IDS as readonly number[]).toContain(move.id);
    for (const attacker of [0, 1] as const) expect(liveMoveAnimationDuration(request(move.id, attacker, move.weather))).toBe(rowsFor(move, attacker));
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
    // wbl1: the production sprite-order tracker has no plan unit for the preceding Weather Ball body; the adapter does not consume the order.
    if (move.noOrderInput) process.env.POKEBENCH_LIVE_ORDER_INPUT = "none";
    try {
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
    } finally { delete process.env.POKEBENCH_LIVE_ORDER_INPUT; }
  });
});
