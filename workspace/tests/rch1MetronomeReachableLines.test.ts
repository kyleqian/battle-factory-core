import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import {
  createFactoryFullTurnBattleState,
  submitFactoryFullTurnDecision,
  type FactoryFullTurnBattlerConfig,
} from "../src/engine/factoryBattleScriptFullTurnDecision.ts";
import { createBattleCommandPresentation } from "../src/engine/battleCommandPresentation.ts";
import { createBattleResolutionPresentation } from "../src/engine/battleResolutionPresentation.ts";
import { clearContainedPresentationErrors, containedPresentationErrors } from "../src/engine/presentationContainment.ts";
import type { BattleCommandDecision, BattleCommandRequest } from "../src/engine/battleDecisionBoundary.ts";

// Moves the Factory reaches only through Metronome (docs/rch1-reachability-retriage.md): the old triage called their print ids DEAD.
const MOVE = { LOCK_ON: 199, MIND_READER: 170, CONVERSION: 160, CONVERSION_2: 176, CAMOUFLAGE: 293, NATURE_POWER: 267, RAGE: 99, BEAT_UP: 251 } as const;

const MOVER: FactoryFullTurnBattlerConfig = {
  species: 12, moveId: 33, moves: [33, 33, 0, 0], attack: 60, defense: 60, spAttack: 80, spDefense: 80, speed: 120,
  hp: 200, maxHp: 200, types: ["TYPE_BUG", "TYPE_FLYING"],
};
const FOE: FactoryFullTurnBattlerConfig = {
  species: 198, moveId: 33, moves: [33, 33, 0, 0], attack: 60, defense: 60, spAttack: 85, spDefense: 60, speed: 91,
  hp: 190, maxHp: 190, types: ["TYPE_DARK", "TYPE_FLYING"],
};
const AT = (battler: 0 | 1): BattleCommandDecision => Object.freeze({ kind: "use-move", moveSlot: 0, targetBattler: battler });

function playerTurn(moveId: number, self: boolean): { lines: string[]; errors: string[] } {
  const initial = createFactoryFullTurnBattleState({ requestId: 1, rngSeed: 1, player: { ...MOVER, moveId, moves: [moveId, 33, 0, 0] }, trainer: FOE });
  if (initial.boundary.kind !== "decision-required") throw new Error("no player boundary");
  const pd = AT(self ? 0 : 1);
  const afterPlayer = submitFactoryFullTurnDecision(initial, { requestId: 1, side: "player", decision: pd });
  if (afterPlayer.kind !== "decision-required") throw new Error("no trainer boundary");
  const transition = submitFactoryFullTurnDecision(afterPlayer.state, { requestId: 2, side: "trainer", decision: AT(0) });
  const command = createBattleCommandPresentation(initial.boundary.request as BattleCommandRequest, initial.rules.rulesContext, 0);
  clearContainedPresentationErrors();
  const resolution = createBattleResolutionPresentation({
    sourceRequest: initial.boundary.request as BattleCommandRequest, sourceDecision: pd, beforeRules: initial.rules, transition,
    fieldBoundary: command.field, confirmHandoff: { fightDisplayCursor: command.fightDisplayCursor, idleBounceElapsed: command.idleBounceElapsed }, opponentTrainer: null,
  });
  const commands = resolution.segments.flatMap((s) => s.commands) as { type: string; lines?: string[] }[];
  return {
    lines: commands.filter((c) => c.type === "message").map((c) => c.lines!.join(" / ")),
    errors: containedPresentationErrors().map((e) => e.message),
  };
}

describe("rch1: print ids only Metronome reaches resolve in a full Factory turn", () => {
  it.each([
    ["Lock-On", MOVE.LOCK_ON, false, "BUTTERFREE took aim / at Foe MURKROW!"],
    ["Mind Reader", MOVE.MIND_READER, false, "BUTTERFREE took aim / at Foe MURKROW!"],
    ["Conversion", MOVE.CONVERSION, true, "BUTTERFREE transformed / into the NORMAL type!"],
    ["Nature Power", MOVE.NATURE_POWER, false, "NATURE POWER turned into / SWIFT!"],
    ["Rage (after the foe's hit)", MOVE.RAGE, false, "BUTTERFREE’s RAGE / is building!"],
    ["Beat Up", MOVE.BEAT_UP, false, "BUTTERFREE’s attack!"],
  ])("%s prints its own message and trips no completeness guard", (_name, moveId, self, line) => {
    const { lines, errors } = playerTurn(moveId, self);
    expect(errors).toEqual([]);
    expect(lines).toContain(line);
  });

  it.each([["Conversion 2", MOVE.CONVERSION_2, false], ["Camouflage", MOVE.CAMOUFLAGE, true]])("%s resolves without a guard error", (_name, moveId, self) => {
    expect(playerTurn(moveId, self).errors).toEqual([]);
  });
});
