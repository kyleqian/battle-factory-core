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
 * nve1 (docs/aud251-s11-scoreboard-refresh.md "nve1"): BattleScript_AllStatsUpAtk after a not-very-effective / super-effective
 * result print. ROM labs nve1-ap-player-nve-on / nve1-ap-foe-nve-on / nve1-ap-player-super-on (both scenes): playstatchangeanimation
 * exec = first glyph + 92, first stat print = SE + 76 rows. The engine's message -> command gap landed the exec 4 (OFF) / 3 (ON)
 * rows early, so the stats-change command's gate gains the gap and its hold the extra rows (minimum 80 / 79 vs the neutral 76).
 */
function scenario(targetType: "TYPE_NORMAL" | "TYPE_FIRE" | "TYPE_ROCK"): FactoryFullTurnConfig { const TARGET_TYPE = targetType; return Object.freeze({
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
    hp: 100, maxHp: 100, types: [TARGET_TYPE, TARGET_TYPE] as const,
  }),
}); }

function commandsFor(sceneOff: boolean, targetType: "TYPE_NORMAL" | "TYPE_FIRE" | "TYPE_ROCK") {
  const SCENARIO = scenario(targetType);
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

describe("nve1 AllStatsUp after an effectiveness result print", () => {
  for (const sceneOff of [false, true]) {
    for (const [name, type, minimum, hold] of [["not very effective (Fire)", "TYPE_FIRE", sceneOff ? 80 : 79, sceneOff ? 2 : 3], ["neutral (rcl1)", "TYPE_NORMAL", 76, sceneOff ? 2 : 3]] as const) {
      it(`Scene ${sceneOff ? "OFF" : "ON"}: ${name}`, () => {
        const commands = commandsFor(sceneOff, type);
        const at = commands.findIndex((cmd) => cmd.type === "stats-change");
        expect(at).toBeGreaterThan(0);
        const statsChange = commands[at]! as Extract<(typeof commands)[number], { type: "stats-change" }>;
        expect(statsChange.timing.minimumFrames).toBe(minimum);
        expect(statsChange.timing.holdFrames).toBe(hold);
      });
    }
  }
});
