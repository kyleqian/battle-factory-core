// dgh3 (docs/dgh1-semi-invulnerable-end-turn.md "dgh3"): in Scene ON a charge turn that opens the resolution keeps the Fight menu up until the ROM's empty box, so the body
// (Bounce / Fly / Dig) starts on the ROM row. ROM chain: BattleScriptFirstChargingTurn's EMPTYSTRING3 box clears the menu, `attackanimation` starts the body 5-12 rows later.
// Receipts: tools/integration/fixtures/dgh3/receipts.json (Scene ON oracle vs the engine, menu-clear and first body-motion frames, two fresh probes after the change).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { advanceBattleResolutionConfirmHandoff } from "../src/engine/battleResolutionPresentation.ts";
import { chg161Production, chg161Rom, CHG161_ARMS } from "../tools/integration/chg161Anchors.ts";

type Side = { clear: number; body: number };
type Probe = { tag: string; oracle: Side; app: Side; framesMatched: [number, number] };
type Receipt = { shape: string; before: Probe[]; after: Probe[] };
const receipts = JSON.parse(readFileSync("tools/integration/fixtures/dgh3/receipts.json", "utf8")) as Record<string, Receipt>;

const handoffFrames = (events: readonly unknown[], beforeRules: unknown, segmentIndex: number, segments = 1) => {
  let state = {
    lifecycle: { phase: "confirm-handoff", phaseElapsed: 0 }, fadeTick: 0, segmentIndex,
    sourceDecision: { kind: "use-move", moveSlot: 0, targetBattler: 1 },
    segments: Array.from({ length: segments }, () => ({ events, beforeRules: { rulesContext: beforeRules }, commands: [] })),
    confirmHandoff: { stage: "action-dispatch", fightDisplayCursor: 0, idleBounceElapsed: 0, bounceReset: false },
  } as any;
  let frames = 0;
  while (state.lifecycle.phase === "confirm-handoff" && frames < 200) { state = advanceBattleResolutionConfirmHandoff(state); frames++; }
  return frames;
};

const HOLD_ROWS: Record<string, number> = { "dug a hole": 8, "whipped up": 4, sunlight: 7 };

describe("dgh3: a first-action charge turn's body starts on the ROM row (Scene ON)", () => {
  for (const [lab, r] of Object.entries(receipts)) {
    it(`${lab} (${r.shape}): two fresh probes put the menu clear and the body on the ROM frames; before the change the body was late`, () => {
      expect(r.after.length).toBeGreaterThanOrEqual(2);
      for (const p of r.after) {
        expect(p.app.clear).toBe(p.oracle.clear);
        expect(p.app.body).toBe(p.oracle.body);
        expect(p.framesMatched[0]).toBeGreaterThanOrEqual(p.framesMatched[1] - 8);
      }
      for (const p of r.before) {
        expect(p.app.body - p.oracle.body).toBeGreaterThanOrEqual(7);
        expect(p.framesMatched[0]).toBeLessThan(p.framesMatched[1] - 20);
      }
    });
  }

  for (const arm of CHG161_ARMS) {
    it(`${arm.charge}: the empty box is one row, the handoff holds the menu for the other rows, and the charge print's first glyph stays on the ROM row`, () => {
      const production = chg161Production(arm.move, "on");
      const rom = chg161Rom(arm.scenario, "on");
      expect(production.boxFrames).toBe(1);
      expect(production.chargeGlyph).toBe(rom.chargeGlyph);
      expect(production.foeUsedGlyph).toBe(rom.foeUsedGlyph);
      const held = handoffFrames(production.events, production.beforeRules.rulesContext ?? production.beforeRules, 0);
      const none = handoffFrames(production.events, production.beforeRules.rulesContext ?? production.beforeRules, 1, 2);
      expect(held - none).toBe(HOLD_ROWS[arm.charge]);
      expect(production.rows.find((row) => row.text !== "" && row.type === "message")?.lead).toBe(7);
    });
  }
});
