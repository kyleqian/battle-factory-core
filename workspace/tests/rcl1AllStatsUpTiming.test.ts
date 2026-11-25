import { describe, it, expect } from "vitest";
import {
  createFactoryFullTurnBattleState,
  submitFactoryFullTurnDecision,
  type FactoryFullTurnConfig,
} from "../src/engine/factoryBattleScriptFullTurnDecision.ts";
import { createBattleCommandPresentation } from "../src/engine/battleCommandPresentation.ts";
import { createBattleResolutionPresentation } from "../src/engine/battleResolutionPresentation.ts";
import type { BattleCommandRequest } from "../src/engine/battleDecisionBoundary.ts";
import { BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS } from "../src/engine/battleScriptSourceConstants.ts";

/**
 * rcl1 (docs/aud251-s11-scoreboard-refresh.md "rcl1"): BattleScript_AllStatsUpHit's hp -> stats-change gap.
 * ROM rows (rca1 labs both scenes + T2 seeds 7295 etc.): the playstatchangeanimation executes 9 rows after the
 * bar's last row; the hp command's tail is 8 (ON) / 9 (OFF) frames, the stats-change request's first poll is the
 * effectivenesssound row + 45 + the bar's rows (seg127 gate fixed 46 + |from - to|), and the first stat print is held
 * 2 (ON) / 1 (OFF) extra rows. Silver Wind (318) seed 13 is the repro scenario of silverWindAllStatsUpRepro.
 */
const SCENARIO: FactoryFullTurnConfig = Object.freeze({
  requestId: 1,
  rngSeed: 13,
  player: Object.freeze({
    species: 12, moveId: 318, moves: [318, 0, 0, 0] as const, pp: [5, 0, 0, 0] as const,
    ability: 0, item: 0, friendship: 0, attack: 45, defense: 50, spAttack: 90, spDefense: 80, speed: 70,
    hp: 120, maxHp: 120, types: ["TYPE_BUG", "TYPE_FLYING"] as const,
  }),
  trainer: Object.freeze({
    species: 19, moveId: 33, moves: [33, 0, 0, 0] as const, pp: [35, 0, 0, 0] as const,
    ability: 0, item: 0, friendship: 0, attack: 56, defense: 35, spAttack: 25, spDefense: 35, speed: 72,
    hp: 100, maxHp: 100, types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const,
  }),
});

function commandsFor(sceneOff: boolean) {
  const initial = createFactoryFullTurnBattleState(SCENARIO);
  if (initial.boundary.kind !== "decision-required") throw new Error("expected the player's command boundary");
  const afterPlayer = submitFactoryFullTurnDecision(initial, { requestId: 1, side: "player", decision: { kind: "use-move", moveSlot: 0, targetBattler: 1 } });
  if (afterPlayer.kind !== "decision-required") throw new Error("expected the trainer's command boundary");
  const transition = submitFactoryFullTurnDecision(afterPlayer.state, { requestId: 2, side: "trainer", decision: { kind: "use-move", moveSlot: 0, targetBattler: 0 } });
  const command = createBattleCommandPresentation(initial.boundary.request as BattleCommandRequest, initial.rules.rulesContext, 0);
  const beforeRules = sceneOff
    ? { ...initial.rules, rulesContext: { ...initial.rules.rulesContext, hitMarker: (initial.rules.rulesContext.hitMarker | BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) >>> 0 } }
    : initial.rules;
  const resolution = createBattleResolutionPresentation({
    sourceRequest: initial.boundary.request as BattleCommandRequest,
    sourceDecision: { kind: "use-move", moveSlot: 0, targetBattler: 1 },
    beforeRules,
    transition,
    fieldBoundary: command.field,
    confirmHandoff: { fightDisplayCursor: command.fightDisplayCursor, idleBounceElapsed: command.idleBounceElapsed },
    opponentTrainer: null,
  });
  return resolution.segments.flatMap((segment) => segment.commands);
}

describe("rcl1 AllStatsUp hp -> stats-change timing", () => {
  for (const sceneOff of [false, true]) {
    it(`Scene ${sceneOff ? "OFF" : "ON"}: the hp tail (8 / 9 frames) and the stats-change hold (3 / 2 rows incl. the rcl1 extra 2 / 1)`, () => {
      const commands = commandsFor(sceneOff);
      const at = commands.findIndex((cmd) => cmd.type === "stats-change");
      expect(at).toBeGreaterThan(0);
      const hp = commands[at - 1]!;
      const statsChange = commands[at]! as Extract<(typeof commands)[number], { type: "stats-change" }>;
      expect(hp.type).toBe("hp");
      expect((hp as { timing: unknown }).timing).toEqual({ minimumFrames: 0, tailFrames: sceneOff ? 9 : 8 });
      expect(statsChange.timing.minimumFrames).toBe(76);
      expect(statsChange.timing.holdFrames).toBe(sceneOff ? 2 : 3);
    });
  }
});
