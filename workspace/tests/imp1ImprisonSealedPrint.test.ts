// imp1: Imprison is Metronome-reachable in Factory play, so STRINGID_PKMNCANTUSEMOVESEALED (BattleScript_MoveUsedIsImprisoned, battle_scripts_1.s:3649) is live, not a dead carrier.
// Without its resolver the completeness guard threw inside projectBattleResolutionCommands and contain213 collapsed the WHOLE turn to a bare turn-end (no used print, no Sealed print, no
// can't-use print). The id is also a next-action transition print and a `\p` press-release print like Taunt's: ROM first-glyph rows of cnp1-imprison-sand-foe-off (labCompare, 1745 / 3143).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import {
  createFactoryFullTurnBattleState,
  submitFactoryFullTurnDecision,
  type FactoryFullTurnConfig,
  type FactoryFullTurnBattlerConfig,
} from "../src/engine/factoryBattleScriptFullTurnDecision.ts";
import { createBattleCommandPresentation } from "../src/engine/battleCommandPresentation.ts";
import { ACTION_TRANSITION_NEXT_PRINTS, createBattleResolutionPresentation } from "../src/engine/battleResolutionPresentation.ts";
import { clearContainedPresentationErrors, containedPresentationErrors } from "../src/engine/presentationContainment.ts";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";
import type { BattleCommandDecision, BattleCommandRequest } from "../src/engine/battleDecisionBoundary.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

const PLAYER: FactoryFullTurnBattlerConfig = Object.freeze({
  species: 12, moveId: 286, moves: [286, 33, 0, 0] as const,
  attack: 60, defense: 60, spAttack: 80, spDefense: 80, speed: 120,
  hp: 200, maxHp: 200, types: ["TYPE_BUG", "TYPE_FLYING"] as const,
});
const TRAINER: FactoryFullTurnBattlerConfig = Object.freeze({
  species: 198, moveId: 33, moves: [33, 150, 0, 0] as const,
  attack: 60, defense: 60, spAttack: 85, spDefense: 60, speed: 91,
  hp: 190, maxHp: 190, types: ["TYPE_DARK", "TYPE_FLYING"] as const,
});
const AT = (battler: 0 | 1): BattleCommandDecision =>
  Object.freeze({ kind: "use-move", moveSlot: 0, targetBattler: battler });

function runFullTurn(
  config: FactoryFullTurnConfig,
  playerDecision: BattleCommandDecision,
  trainerDecision: BattleCommandDecision,
) {
  const initial = createFactoryFullTurnBattleState(config);
  if (initial.boundary.kind !== "decision-required") {
    throw new Error("expected the player's command boundary");
  }
  const afterPlayer = submitFactoryFullTurnDecision(initial, {
    requestId: 1,
    side: "player",
    decision: playerDecision,
  });
  if (afterPlayer.kind !== "decision-required") {
    throw new Error("expected the trainer's command boundary");
  }
  const transition = submitFactoryFullTurnDecision(afterPlayer.state, {
    requestId: 2,
    side: "trainer",
    decision: trainerDecision,
  });

  const command = createBattleCommandPresentation(
    initial.boundary.request as BattleCommandRequest,
    initial.rules.rulesContext,
    0,
  );
  const resolution = createBattleResolutionPresentation({
    sourceRequest: initial.boundary.request as BattleCommandRequest,
    sourceDecision: playerDecision,
    beforeRules: initial.rules,
    transition,
    fieldBoundary: command.field,
    confirmHandoff: {
      fightDisplayCursor: command.fightDisplayCursor,
      idleBounceElapsed: command.idleBounceElapsed,
    },
    opponentTrainer: null,
  });

  const messageIds = transition.events
    .filter((event) => event.payload.kind === "message")
    .map((event) => (event.payload as { messageId: string }).messageId);
  const lines = resolution.segments
    .flatMap((segment) => segment.commands)
    .filter((cmd): cmd is Extract<typeof cmd, { type: "message" }> => cmd.type === "message")
    .map((cmd) => cmd.lines);

  return { messageIds, lines };
}

function labPrints(name: string, scene: "on" | "off"): number[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state: any = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), 0, scene, true);
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  const prints: number[] = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    state = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons)).result;
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const cmd = res?.segments?.[res.segmentIndex]?.commands?.[res.commandIndex];
    const key = cmd === undefined || res.lifecycle?.phase !== "presenting" ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key !== last) {
      last = key;
      if (key !== "" && cmd.type === "message") prints.push(state.frame + (cmd.leadFrames ?? 0));
    }
  }
  return prints;
}

describe("imp1: Imprison's Sealed prints", () => {
  it("a turn where the foe's chosen move is sealed presents the used, Sealed and can't-use prints (no contained error)", () => {
    clearContainedPresentationErrors();
    const config: FactoryFullTurnConfig = Object.freeze({ requestId: 1, rngSeed: 1, player: PLAYER, trainer: TRAINER });
    // Imprison self-targets battler 0; the foe's Tackle was chosen before the seal existed, so CANCELER_IMPRISONED blocks it.
    const { messageIds, lines } = runFullTurn(config, AT(0), AT(0));
    expect(containedPresentationErrors()).toEqual([]);
    expect(messageIds).toContain("STRINGID_PKMNCANTUSEMOVESEALED");
    expect(lines).toContainEqual(["BUTTERFREE used", "IMPRISON!"]);
    expect(lines).toContainEqual(["BUTTERFREE sealed the", "opponent’s move(s)!"]);
    expect(lines).toContainEqual(["Foe MURKROW can’t use the", "sealed TACKLE!"]);
  });
  it("STRINGID_PKMNCANTUSEMOVESEALED is in ACTION_TRANSITION_NEXT_PRINTS", () => {
    expect(ACTION_TRANSITION_NEXT_PRINTS.has("STRINGID_PKMNCANTUSEMOVESEALED")).toBe(true);
  });
  it("cnp1-imprison-sand-foe-off: the can't-use print and the next print open on the ROM's rows 1745 / 3143", () => {
    const prints = labPrints("cnp1-imprison-sand-foe-off", "off");
    expect(prints).toContain(1745);
    expect(prints).toContain(3143);
  }, 240000);
});
