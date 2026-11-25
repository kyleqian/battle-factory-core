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
 * upr1 (docs/aud251-s11-scoreboard-refresh.md "upr1"): Uproar (253, BattleScript_EffectUproar -> BattleScript_MoveEffectUproar).
 * ROM rows (labs upr1-uproar-{rattata,exploud,foe}-on, chs1-uproar-on, T2 s3738 d62): the three SE_M_UPROAR rows and the hit SE sit on the
 * kernel's script lead (8 rows, shape A, hit tail 6), and the first glyph of "caused an uproar!" starts 7 rows after the bar's last row (hp tail 7, no floor).
 */
function scenario(rngSeed: number): FactoryFullTurnConfig {
  return {
    requestId: 1,
    rngSeed,
    player: {
      species: 295, moveId: 253, moves: [253, 0, 0, 0] as const, pp: [10, 0, 0, 0] as const,
      ability: 0, item: 0, friendship: 0, attack: 90, defense: 50, spAttack: 40, spDefense: 50, speed: 70,
      hp: 120, maxHp: 120, types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const,
    },
    trainer: {
      species: 19, moveId: 33, moves: [33, 0, 0, 0] as const, pp: [35, 0, 0, 0] as const,
      ability: 0, item: 0, friendship: 0, attack: 56, defense: 100, spAttack: 25, spDefense: 35, speed: 30,
      hp: 400, maxHp: 400, types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const,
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

describe("upr1 Uproar timing", () => {
  it("the move-animation body carries the shape-A script lead", () => {
    const commands = commandsFor(1, false);
    const body = commands.find((cmd) => cmd.type === "move-animation")!;
    expect((body as { timing: { bodyLeadFrames?: number } }).timing.bodyLeadFrames).toBe(8);
  });

  const seed = (() => {
    for (let s = 1; s < 200; s += 1) if (commandsFor(s, false).some((cmd) => cmd.type === "message" && JSON.stringify(cmd).includes("caused"))) return s;
    throw new Error("no seed reached the uproar message");
  })();

  for (const sceneOff of [false, true]) {
    it(`Scene ${sceneOff ? "OFF" : "ON"}: the hp command before the uproar message has tail 7 and no floor`, () => {
      const commands = commandsFor(seed, sceneOff);
      const at = commands.findIndex((cmd, i) => cmd.type === "hp" && JSON.stringify(commands[i + 1]).includes("caused"));
      expect(at).toBeGreaterThan(0);
      const hp = commands[at]!;
      expect((hp as { timing: unknown }).timing).toEqual({ minimumFrames: 0, tailFrames: 7 });
    });
  }
});
