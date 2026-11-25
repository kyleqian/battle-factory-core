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
 * chs1 (docs/aud251-s11-scoreboard-refresh.md "chs1"): a hit's confusion secondary (BattleScript_MoveEffectConfusion).
 * ROM rows (T2 s8108 d8, lab chs1-conf-short-on): chosenstatus2animation executes 8 rows after the bar's last row, so
 * the hp command in front of the Scene ON status-animation carries tail 7 and no 28-row floor.
 * Dynamic Punch (223, 100% confusion) vs a Normal/Flying target (neutral: no effectiveness message between the bar and the animation) is the repro.
 */
function scenario(rngSeed: number): FactoryFullTurnConfig {
  return {
    requestId: 1,
    rngSeed,
    player: {
      species: 66, moveId: 223, moves: [223, 0, 0, 0] as const, pp: [5, 0, 0, 0] as const,
      ability: 0, item: 0, friendship: 0, attack: 90, defense: 50, spAttack: 40, spDefense: 50, speed: 70,
      hp: 120, maxHp: 120, types: ["TYPE_FIGHTING", "TYPE_FIGHTING"] as const,
    },
    trainer: {
      species: 19, moveId: 33, moves: [33, 0, 0, 0] as const, pp: [35, 0, 0, 0] as const,
      ability: 0, item: 0, friendship: 0, attack: 56, defense: 100, spAttack: 25, spDefense: 35, speed: 30,
      hp: 400, maxHp: 400, types: ["TYPE_NORMAL", "TYPE_FLYING"] as const,
    },
  };
}

function commandsFor(rngSeed: number, sceneOff: boolean) {
  const config = scenario(rngSeed);
  const initial = createFactoryFullTurnBattleState(config);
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

function findSeed(): number {
  for (let seed = 1; seed < 200; seed += 1) {
    if (commandsFor(seed, false).some((cmd) => cmd.type === "status-animation")) return seed;
  }
  throw new Error("no seed produced a confusion status animation");
}

describe("chs1 hit-secondary confusion timing", () => {
  it("Scene ON: the hp command before the confusion status animation has tail 7 and no 28-row floor", () => {
    const commands = commandsFor(findSeed(), false);
    const at = commands.findIndex((cmd) => cmd.type === "status-animation");
    expect(at).toBeGreaterThan(0);
    const hp = commands[at - 1]!;
    expect(hp.type).toBe("hp");
    expect((hp as { timing: unknown }).timing).toEqual({ minimumFrames: 0, tailFrames: 7 });
  });
});
