import { describe, expect, it } from "vitest";
import { sceneOffPlayerForcedSwitchInDuration } from "../src/engine/switchInTail";
import {
  advanceBattleResolutionConfirmHandoff,
  createBattleResolutionPresentation,
  RETURN_TO_BALL_SPAN_FRAMES,
  SWITCH_IN_SPAN_FRAMES,
  SWITCH_IN_WAITSTATE_HOLD_FRAMES,
  type BattleResolutionPresentationCommand,
  type BattleResolutionPresentationState,
  type CreateBattleResolutionPresentationInput,
  turnEndAfterPrintMoveEndRows,
} from "../src/engine/battleResolutionPresentation.ts";
import {
  battleResolutionCommandDuration,
  createBattleResolutionPresentationRenderView,
  midBattleSwitchOutAt,
} from "../src/engine/battleResolutionPresentationRender.ts";
import {
  advanceFactoryRoundBattleCommand,
  advanceFactoryRoundBattleResolution,
  advanceFactoryRoundPresentation,
  completeFactoryRoundPresentation,
  createFactoryRoundBattleOrchestrator,
  type FactoryRoundBattleOrchestratorState,
} from "../src/engine/factoryRoundBattleOrchestrator.ts";
import {
  battlePartySelectClosePhase,
  PARTY_SELECT_CLOSE_BLACK_HOLD_FRAMES,
  PARTY_SELECT_CLOSE_FIELD_HOLD_FRAMES,
  PARTY_SELECT_CLOSE_FIELD_REVEAL_FRAMES,
  PARTY_SELECT_CLOSE_MENU_FRAMES,
  PARTY_SELECT_OPEN_INPUT_FRAMES,
  PARTY_SELECT_CLOSE_MENU_FADE_FRAMES,
  PARTY_SELECT_CLOSE_MENU_HOLD_FRAMES,
  PARTY_SELECT_CLOSE_TOTAL_FRAMES,
} from "../src/engine/battlePartySelect.ts";
import {
  createFactoryFullTurnBattleState,
  type FactoryFullTurnDecisionRules,
} from "../src/engine/factoryBattleScriptFullTurnDecision.ts";
import {
  createBattleState,
  type BattleBoundary,
  type BattleDecisionTransitionResult,
  type BattleKernelSemanticEvent,
} from "../src/engine/battleDecisionBoundary.ts";
import { createBattleCommandPresentation } from "../src/engine/battleCommandPresentation.ts";
import frontierMonsData from "../src/data/gen/battle-frontier-mons.json" with { type: "json" };
import naturesData from "../src/data/gen/natures.json" with { type: "json" };
import { createFactoryCorpusPartyMember } from "../src/engine/factoryCorpusParty.ts";
import type { FactoryRentalRecord } from "../src/engine/battleScenario.ts";

const RNG_SEED = 4;
const PLAYER_TRAINER_ID = 0x89ab_cdef;
const natureByName = new Map(naturesData.natures.map((row) => [row.name, row.index]));

function record(setId: number): FactoryRentalRecord {
  const set = frontierMonsData.entries[setId]!;
  const personality = natureByName.get(set.nature)!;
  const input = {
    setId,
    personality,
    fixedIv: 31,
    abilitySlot: (personality & 1) as 0 | 1,
    otId: PLAYER_TRAINER_ID,
  };
  return Object.freeze({
    ...input,
    abilitySlot: createFactoryCorpusPartyMember(input).abilitySlot,
  });
}

function createStartedBattle(): FactoryRoundBattleOrchestratorState {
  const playerRentalRecords = [record(664), record(678), record(527)] as const;
  const state = createFactoryRoundBattleOrchestrator({
    id: "voluntary-switch-seam",
    rngValue: RNG_SEED,
    factoryWinStreak: 0,
    playerTrainerId: PLAYER_TRAINER_ID,
    battleTowerLevel50WinStreak: 0,
    facilityState: { rentsCount: 0 },
    rentals: {
      type: "currentRecords",
      playerRentalRecords,
      savedRentalRecords: [
        ...playerRentalRecords,
        record(1),
        record(2),
        record(3),
      ],
    },
  });
  const commandId = state.round.presentation?.command.commandId;
  if (commandId === undefined) {
    throw new Error("expected a presentation command");
  }
  return advanceFactoryRoundPresentation(
    completeFactoryRoundPresentation(state, { commandId }),
  );
}

function commandToActionMenu(state: FactoryRoundBattleOrchestratorState) {
  let next = state;
  for (
    let budget = 0;
    budget < 32
      && next.battleCommandPresentation?.lifecycle.phase !== "action-menu";
    budget += 1
  ) {
    next = advanceFactoryRoundBattleCommand(next, new Set());
  }
  if (next.battleCommandPresentation?.lifecycle.phase !== "action-menu") {
    throw new Error("battle command presentation never reached the action menu");
  }
  return next;
}

function settlePartyOpenFade(state: FactoryRoundBattleOrchestratorState): FactoryRoundBattleOrchestratorState {
  let next = state;
  while (next.battlePartySelect !== null && next.battlePartySelect.openElapsed < PARTY_SELECT_OPEN_INPUT_FRAMES) {
    next = advanceFactoryRoundBattleCommand(next, new Set());
  }
  return next;
}

/**
 * Drives the live orchestrator to a confirmed voluntary party-menu switch and
 * then through the ISSUES #78 close cadence, returning the state with the
 * switch resolution installed (the party selector cleared).
 */
function confirmVoluntarySwitchThroughClose(
  cursorDowns: number,
): FactoryRoundBattleOrchestratorState {
  let state = commandToActionMenu(createStartedBattle());
  state = advanceFactoryRoundBattleCommand(state, new Set(["DOWN"]));
  state = advanceFactoryRoundBattleCommand(state, new Set(["A"]));
  // flw252: the party menu ignores input until its open palette fade settles (party_menu.c:1259-1261).
  state = settlePartyOpenFade(state);
  for (let index = 0; index < cursorDowns; index += 1) {
    state = advanceFactoryRoundBattleCommand(state, new Set(["DOWN"]));
  }
  state = advanceFactoryRoundBattleCommand(state, new Set(["A"]));
  state = advanceFactoryRoundBattleCommand(state, new Set(["A"]));
  expect(state.battlePartySelect?.outcome).toMatchObject({ kind: "select" });
  for (let tick = 0; tick < PARTY_SELECT_CLOSE_MENU_FRAMES - 1; tick += 1) {
    state = advanceFactoryRoundBattleCommand(state, new Set());
    expect(state.battlePartySelect).not.toBeNull();
  }
  state = advanceFactoryRoundBattleCommand(state, new Set());
  expect(state.battlePartySelect).toBeNull();
  expect(state.battleResolutionPresentation).not.toBeNull();
  return state;
}

// csw1: the foe's move that follows prints its used-move line u = 6 rows after script entry (Earthquake: 2), so the switch-in hold carries u - 2 = 4 more rows.
const CSW1_USED_PRINT_EXTRA = 4;

describe("ISSUES #78 voluntary-switch presentation seam", () => {
  it("presents the recall → return-to-ball → switch-in command sequence instead of an immediate action menu", () => {
    const state = confirmVoluntarySwitchThroughClose(1);
    const resolution = state.battleResolutionPresentation!;
    expect(resolution.confirmHandoff).toBeNull();

    const commands = resolution.segments[0]!.commands;
    const recall = commands[0]!;
    expect(recall).toMatchObject({
      type: "message",
      advance: "automatic",
    });
    if (recall.type !== "message") {
      throw new Error("battle resolution voluntary switch has no recall message");
    }
    // The kernel deliberately skips the RETURNMON prelude
    // (runVoluntarySwitchAction); the presentation re-synthesizes it with the
    // real source text (battle_message.c sText_PkmnThatsEnough).
    expect(recall.lines[0]).toMatch(/^.+ that’s enough!$/);
    expect(recall.lines[1]).toBe("Come back!");

    const recallVisibility = commands.find(
      (command) => command.type === "sprite-visibility",
    );
    expect(recallVisibility).toMatchObject({
      type: "sprite-visibility",
      battler: 0,
      visible: false,
      recall: true,
    });

    const switchIn = commands.find((command) => command.type === "switch-in");
    expect(switchIn).toMatchObject({ type: "switch-in", battler: 0 });
    if (switchIn?.type !== "switch-in") {
      throw new Error("battle resolution voluntary switch has no switch-in command");
    }
    // The real CONTROLLER_SWITCHINANIM chain gates the opponent's move (plus the 11-frame waitstate/move-load hold to the "used"
    // message). vis243a: the span is the species' ROM wait (Scene OFF here: HARIYAMA is cry-bound, 113), not a fixed 91.
    const span = sceneOffPlayerForcedSwitchInDuration(336);
    expect(switchIn.timing).toEqual({ minimumFrames: span });
    expect(battleResolutionCommandDuration(switchIn, resolution.field))
      .toBe(span + SWITCH_IN_WAITSTATE_HOLD_FRAMES + CSW1_USED_PRINT_EXTRA);

    // The switch-in command owns the field for the whole span with the
    // incoming mon already swapped in (mid-battle switch-in view active).
    const switchIndex = commands.indexOf(switchIn);
    const midSpan = createBattleResolutionPresentationRenderView(
      Object.freeze({
        ...resolution,
        commandIndex: switchIndex,
        lifecycle: Object.freeze({
          phase: "presenting",
          phaseElapsed: Math.floor(SWITCH_IN_SPAN_FRAMES / 2),
        }),
      }),
    );
    expect(midSpan.midBattleSwitchIn).toMatchObject({ battler: 0 });
    expect(midSpan.visibility.player.sprite).toBe(false);
  });

  it("times the party-menu close so the recall message's first glyph lands at the fixture edge", () => {
    // docs/party-menu-rank6-ground-truth.md §7 + docs/fade-layer-forensics.md
    // §1: confirm at 964, menu fade-out 965-979 (15f — the OBJ layer trails the
    // BG by one blend step, so 979 still draws the menu with BG black and OBJ
    // at y=14), black hold 980-1018 (39f), field reveal 1019-1034 (16f), field
    // idle 1035-1043 (9f), recall printstring first glyph at 1044. The 14/40
    // split this pinned before 2026-08-07 moved to 15/39; MENU_FRAMES (72) and
    // TOTAL (81) are unchanged, so the reveal and the 1044 edge do not move.
    expect(PARTY_SELECT_CLOSE_MENU_HOLD_FRAMES).toBe(2);
    expect(PARTY_SELECT_CLOSE_MENU_FADE_FRAMES).toBe(15);
    expect(PARTY_SELECT_CLOSE_BLACK_HOLD_FRAMES).toBe(39);
    expect(PARTY_SELECT_CLOSE_FIELD_REVEAL_FRAMES).toBe(16);
    expect(PARTY_SELECT_CLOSE_MENU_FRAMES).toBe(72);
    expect(PARTY_SELECT_CLOSE_FIELD_HOLD_FRAMES).toBe(9);
    expect(PARTY_SELECT_CLOSE_TOTAL_FRAMES).toBe(81);
    expect(battlePartySelectClosePhase(0)).toBe("menu-hold");
    expect(battlePartySelectClosePhase(PARTY_SELECT_CLOSE_MENU_HOLD_FRAMES - 1))
      .toBe("menu-hold");
    expect(battlePartySelectClosePhase(PARTY_SELECT_CLOSE_MENU_HOLD_FRAMES))
      .toBe("menu-fade");
    expect(
      battlePartySelectClosePhase(
        PARTY_SELECT_CLOSE_MENU_HOLD_FRAMES + PARTY_SELECT_CLOSE_MENU_FADE_FRAMES - 1,
      ),
    )
      .toBe("menu-fade");
    expect(
      battlePartySelectClosePhase(
        PARTY_SELECT_CLOSE_MENU_HOLD_FRAMES + PARTY_SELECT_CLOSE_MENU_FADE_FRAMES,
      ),
    )
      .toBe("black-hold");
    expect(
      battlePartySelectClosePhase(
        PARTY_SELECT_CLOSE_MENU_HOLD_FRAMES
          + PARTY_SELECT_CLOSE_MENU_FADE_FRAMES
          + PARTY_SELECT_CLOSE_BLACK_HOLD_FRAMES,
      ),
    )
      .toBe("field-reveal");
    expect(battlePartySelectClosePhase(PARTY_SELECT_CLOSE_MENU_FRAMES - 1))
      .toBe("field-reveal");
    expect(battlePartySelectClosePhase(PARTY_SELECT_CLOSE_MENU_FRAMES))
      .toBe("field-hold");
    expect(battlePartySelectClosePhase(PARTY_SELECT_CLOSE_TOTAL_FRAMES - 1))
      .toBe("field-hold");
    expect(battlePartySelectClosePhase(PARTY_SELECT_CLOSE_TOTAL_FRAMES))
      .toBe("done");
  });

  it("holds the settled field for the 9-frame lead-in before the recall message presents", () => {
    const state = confirmVoluntarySwitchThroughClose(1);
    let resolution = state.battleResolutionPresentation!;
    expect(resolution.lifecycle.phase).toBe("confirm-handoff");
    // The field-hold phase renders the settled field with no message.
    const holdView = createBattleResolutionPresentationRenderView(resolution);
    expect(holdView.confirmHandoff).toBeNull();
    expect(holdView.message).toBeNull();

    for (let frame = 0; frame < PARTY_SELECT_CLOSE_FIELD_HOLD_FRAMES; frame += 1) {
      resolution = advanceBattleResolutionConfirmHandoff(resolution);
      if (frame < PARTY_SELECT_CLOSE_FIELD_HOLD_FRAMES - 1) {
        expect(resolution.lifecycle.phase).toBe("confirm-handoff");
      }
    }
    expect(resolution.lifecycle.phase).toBe("presenting");
    expect(resolution.lifecycle.phaseElapsed).toBe(0);
    // The recall message's first glyph is the presented command's first frame.
    const presentingView = createBattleResolutionPresentationRenderView(resolution);
    expect(presentingView.message).toEqual({
      lines: presentingView.message!.lines,
      visibleCharacters: 1,
    });
  });

  it("keeps the use-move confirm-handoff stage walk and forced-switch continuation untouched", () => {
    // Use-move: the fight-menu bounce confirm-handoff stage sequence is
    // unchanged (regression against the seam's switch branch).
    const useMove = createResolutionWithUseMove();
    expect(useMove.confirmHandoff).not.toBeNull();
    expect(useMove.confirmHandoff!.stage).toBe("move-selection-response");
    const advanced = advanceBattleResolutionConfirmHandoff(useMove);
    expect(advanced.confirmHandoff!.stage).toBe("selection-accepted");
  });
});

// --- Direct `createBattleResolutionPresentation` fixtures (switch source) ---

const PROVENANCE = Object.freeze({
  programCounter: 1,
  opcodeId: 1,
  opcodeName: "test",
  dispatcher: "test",
  sourceLabel: "BattleScript_Test",
  sourceStatementLine: 1,
  instructionExecution: 1,
});

function event(
  sequence: number,
  payload: BattleKernelSemanticEvent["payload"],
): BattleKernelSemanticEvent {
  return Object.freeze({
    sequence,
    payload: Object.freeze(payload),
    provenance: PROVENANCE,
  });
}

function stagedBattle() {
  const RATTATA = Object.freeze({
    species: 19,
    moveId: 150,
    moves: [150, 150, 150, 150] as [150, 150, 150, 150],
    pp: [40, 40, 40, 40] as [40, 40, 40, 40],
    ability: 0,
    item: 0,
    friendship: 0,
    attack: 76,
    defense: 55,
    spAttack: 45,
    spDefense: 55,
    speed: 92,
    hp: 105,
    maxHp: 105,
    types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const,
  });
  const BENCH = Object.freeze({
    species: 19,
    isEgg: false,
    abilityNum: 0,
    personality: 0,
    level: 50,
    friendship: 0,
    hp: 105,
    maxHP: 105,
    attack: 76,
    defense: 55,
    speed: 92,
    spAttack: 45,
    spDefense: 55,
    status1: 0,
    item: 0,
    moves: [150, 150, 150, 150] as [150, 150, 150, 150],
    pp: [40, 40, 40, 40] as [40, 40, 40, 40],
  });
  return createFactoryFullTurnBattleState({
    requestId: 1,
    rngSeed: 1,
    player: RATTATA,
    trainer: RATTATA,
    playerBenchHp: [105, 105],
    playerBenchOverride: [BENCH, BENCH],
    trainerBenchHp: [105, 105],
    trainerBenchOverride: [BENCH, BENCH],
  });
}

function createResolutionWithUseMove(): BattleResolutionPresentationState {
  const initial = stagedBattle();
  if (
    initial.boundary.kind !== "decision-required"
    || initial.boundary.request.kind !== "command"
  ) {
    throw new Error("fixture has no source command");
  }
  const state = createBattleState({
    rules: initial.rules,
    rngSeed: 9,
    request: initial.boundary.request,
  });
  const transition = Object.freeze({
    kind: "decision-required",
    state,
    events: Object.freeze([]),
    nextRequest: initial.boundary.request,
  }) as BattleDecisionTransitionResult<FactoryFullTurnDecisionRules>;
  return createBattleResolutionPresentation({
    sourceRequest: initial.boundary.request,
    sourceDecision: { kind: "use-move", moveSlot: 0, targetBattler: 0 },
    beforeRules: initial.rules,
    transition,
    fieldBoundary: createBattleCommandPresentation(
      initial.boundary.request,
      initial.rules.rulesContext,
    ).field,
    confirmHandoff: { fightDisplayCursor: 0, idleBounceElapsed: 0 },
  });
}

function switchResolutionInput(
  events: readonly BattleKernelSemanticEvent[],
  boundary: BattleBoundary,
  afterRules: FactoryFullTurnDecisionRules,
): CreateBattleResolutionPresentationInput {
  const initial = stagedBattle();
  if (
    initial.boundary.kind !== "decision-required"
    || initial.boundary.request.kind !== "command"
  ) {
    throw new Error("fixture has no source command");
  }
  if (
    boundary.kind !== "decision-required"
    || boundary.request.kind !== "command"
  ) {
    throw new Error("fixture requires a player command boundary");
  }
  const state = createBattleState({
    rules: afterRules,
    rngSeed: 9,
    request: boundary.request,
  });
  const transition = Object.freeze({
    kind: "decision-required",
    state,
    events: Object.freeze(events),
    nextRequest: boundary.request,
  }) as BattleDecisionTransitionResult<FactoryFullTurnDecisionRules>;
  return {
    sourceRequest: initial.boundary.request,
    sourceDecision: { kind: "switch", partyIndex: 1 },
    beforeRules: initial.rules,
    transition,
    fieldBoundary: createBattleCommandPresentation(
      initial.boundary.request,
      initial.rules.rulesContext,
    ).field,
  };
}

const NEXT_COMMAND: BattleBoundary = Object.freeze({
  kind: "decision-required",
  request: Object.freeze({
    kind: "command",
    requestId: 3,
    side: "player",
    battler: 0,
    legalDecisions: Object.freeze([Object.freeze({ kind: "use-move", moveSlot: 0, targetBattler: 0 })]),
  }),
});

describe("ISSUES #78 voluntary-switch source decision", () => {
  it("synthesizes the recall message ahead of the kernel switch events with the full-HP text", () => {
    const initial = stagedBattle();
    const context = initial.rules.rulesContext;
    const incoming = context.party.player[1]!;
    const switchedBattler = Object.freeze({
      ...context.battlers[0]!,
      ...incoming,
      side: 0 as const,
      partyIndex: 1,
      species: incoming.species,
      types: Object.freeze(["TYPE_NORMAL", "TYPE_NORMAL"] as const),
    });
    const afterContext = Object.freeze({
      ...context,
      battlers: Object.freeze([
        switchedBattler,
        context.battlers[1]!,
        context.battlers[2]!,
        context.battlers[3]!,
      ]) as typeof context.battlers,
    });
    const afterRules = Object.freeze({
      ...initial.rules,
      rulesContext: afterContext,
    }) as FactoryFullTurnDecisionRules;
    const input = switchResolutionInput([
      event(0, { kind: "draw-party-status-summary", battler: 0 }),
      event(1, { kind: "switch", side: "player", fromPartyIndex: 0, toPartyIndex: 1 }),
      event(2, { kind: "message", messageId: "STRINGID_SWITCHINMON", substitutions: [] }),
      event(3, { kind: "hide-party-status-summary", battler: 0 }),
      event(4, { kind: "switch-in-animation", battler: 0, partyIndex: 1 }),
    ], NEXT_COMMAND, afterRules);
    const resolution = createBattleResolutionPresentation(input);
    expect(resolution.confirmHandoff).toBeNull();
    expect(resolution.sourceDecision).toEqual({ kind: "switch", partyIndex: 1 });
    const commands = resolution.segments[0]!.commands;
    expect(commands[0]).toMatchObject({
      type: "message",
      lines: ["RATTATA, that’s enough!", "Come back!"],
    });
    // ISSUES #78 slice 4: the synthesized return-atk-to-ball receipt now emits
    // the 32-frame switch-out span ahead of the recall receipt that commits
    // the hidden sprite/healthbox.
    expect(commands[1]).toMatchObject({
      type: "switch-out",
      battler: 0,
      timing: { minimumFrames: RETURN_TO_BALL_SPAN_FRAMES },
    });
    expect(commands[2]).toMatchObject({
      type: "sprite-visibility",
      battler: 0,
      visible: false,
      recall: true,
    });
  });

  it("times the recall hold at the real 82-frame schedule: typing+9, 32f switch-out, 7f party-summary/getswitched, 13f Go!", () => {
    // docs/mid-battle-switch-presentation-ground-truth.md §2/§4: the recall
    // message's visible hold is 1043-1124 (82 frames) -- message typing (33)
    // + 9-frame post-print hold, then the 32-frame CONTROLLER_RETURNMONTOBALL
    // (1086-1117), then party-summary draw + getswitched (1119-1125) before
    // the "Go!" printstring (1125, first glyph 1126).
    const initial = stagedBattle();
    const context = initial.rules.rulesContext;
    const incoming = context.party.player[1]!;
    const switchedBattler = Object.freeze({
      ...context.battlers[0]!,
      ...incoming,
      side: 0 as const,
      partyIndex: 1,
      species: incoming.species,
      types: Object.freeze(["TYPE_NORMAL", "TYPE_NORMAL"] as const),
    });
    const afterRules = Object.freeze({
      ...initial.rules,
      rulesContext: Object.freeze({
        ...context,
        battlers: Object.freeze([
          switchedBattler,
          context.battlers[1]!,
          context.battlers[2]!,
          context.battlers[3]!,
        ]) as typeof context.battlers,
      }),
    }) as FactoryFullTurnDecisionRules;
    const resolution = createBattleResolutionPresentation(switchResolutionInput([
      event(0, { kind: "draw-party-status-summary", battler: 0 }),
      event(1, { kind: "switch", side: "player", fromPartyIndex: 0, toPartyIndex: 1 }),
      event(2, { kind: "message", messageId: "STRINGID_SWITCHINMON", substitutions: [] }),
      event(3, { kind: "hide-party-status-summary", battler: 0 }),
      event(4, { kind: "switch-in-animation", battler: 0, partyIndex: 1 }),
    ], NEXT_COMMAND, afterRules));
    const commands = resolution.segments[0]!.commands;
    const recall = commands[0]!;
    if (recall.type !== "message") {
      throw new Error("voluntary switch has no recall message command");
    }
    const switchOut = commands.find((c) => c.type === "switch-out");
    const partySummary = commands.find(
      (c) => c.type === "party-summary" && c.visible,
    );
    const go = commands.find(
      (c): c is Extract<BattleResolutionPresentationCommand, { type: "message" }> =>
        c.type === "message" && c.lines[0]?.startsWith("Go!"),
    );
    if (!switchOut || !partySummary || !go) {
      throw new Error("voluntary switch misses slice-4 commands");
    }
    // message-only region: 33 glyphs + 9f post-print hold = 42.
    expect(battleResolutionCommandDuration(recall, resolution.field)).toBe(42);
    // switch-out owns 1086-1117.
    expect(switchOut.timing).toEqual({ minimumFrames: RETURN_TO_BALL_SPAN_FRAMES });
    // party-summary draw + getswitched holds 1119-1125.
    expect(partySummary.timing).toEqual({ minimumFrames: 7 });
    // "Go!" first glyph at 1126; its visible hold is 13 frames.
    expect(go.timing).toEqual({ minimumFrames: 13, holdFrames: 0 });
    // The full 1044->1125 window (82 frames) before "Go!" wipes the box.
    const beforeGo = commands
      .slice(0, commands.indexOf(go))
      .reduce((total, command) =>
        total + battleResolutionCommandDuration(command, resolution.field), 0);
    expect(beforeGo).toBe(82);
    // The recall message persists as latestMessage across the switch-out span.
    const switchOutView = createBattleResolutionPresentationRenderView(
      Object.freeze({
        ...resolution,
        commandIndex: commands.indexOf(switchOut),
        lifecycle: Object.freeze({ phase: "presenting", phaseElapsed: 20 }),
      }),
    );
    expect(switchOutView.message).toEqual({
      lines: ["RATTATA, that’s enough!", "Come back!"],
      visibleCharacters: 33,
    });
  });

  it("renders no player party tray on the voluntary-switch route (ISSUES #78 skipPlayer gate)", () => {
    // docs/mid-battle-switch-presentation-ground-truth.md §9.1: the real game
    // emits skipPlayer=1 (battle_script_commands.c:5728) and skips the player
    // side (battle_controller_player.c:3015-3018), so the voluntary-switch
    // window draws no player tray. The app's `party-summary` view must stay
    // null for the player battler (0) for the whole recall->send-in span.
    const initial = stagedBattle();
    const context = initial.rules.rulesContext;
    const incoming = context.party.player[1]!;
    const switchedBattler = Object.freeze({
      ...context.battlers[0]!,
      ...incoming,
      side: 0 as const,
      partyIndex: 1,
      species: incoming.species,
      types: Object.freeze(["TYPE_NORMAL", "TYPE_NORMAL"] as const),
    });
    const afterRules = Object.freeze({
      ...initial.rules,
      rulesContext: Object.freeze({
        ...context,
        battlers: Object.freeze([
          switchedBattler,
          context.battlers[1]!,
          context.battlers[2]!,
          context.battlers[3]!,
        ]) as typeof context.battlers,
      }),
    }) as FactoryFullTurnDecisionRules;
    const resolution = createBattleResolutionPresentation(switchResolutionInput([
      event(0, { kind: "draw-party-status-summary", battler: 0 }),
      event(1, { kind: "switch", side: "player", fromPartyIndex: 0, toPartyIndex: 1 }),
      event(2, { kind: "message", messageId: "STRINGID_SWITCHINMON", substitutions: [] }),
      event(3, { kind: "hide-party-status-summary", battler: 0 }),
      event(4, { kind: "switch-in-animation", battler: 0, partyIndex: 1 }),
    ], NEXT_COMMAND, afterRules));
    const commands = resolution.segments[0]!.commands;
    const partySummaryIndex = commands.findIndex(
      (c) => c.type === "party-summary" && c.visible,
    );
    const switchInIndex = commands.findIndex((c) => c.type === "switch-in");
    if (partySummaryIndex < 0 || switchInIndex < 0) {
      throw new Error("voluntary switch misses party-summary/switch-in commands");
    }
    // The draw receipt's own 7-frame window and every frame through the
    // switch-in span must expose no player tray view.
    for (const elapsed of [0, 3, 6]) {
      const view = createBattleResolutionPresentationRenderView(
        Object.freeze({
          ...resolution,
          commandIndex: partySummaryIndex,
          lifecycle: Object.freeze({ phase: "presenting", phaseElapsed: elapsed }),
        }),
      );
      expect(view.partySummary).toBeNull();
    }
    const switchInView = createBattleResolutionPresentationRenderView(
      Object.freeze({
        ...resolution,
        commandIndex: switchInIndex,
        lifecycle: Object.freeze({
          phase: "presenting",
          phaseElapsed: Math.floor(SWITCH_IN_SPAN_FRAMES / 2),
        }),
      }),
    );
    expect(switchInView.partySummary).toBeNull();
  });

  it("models the return-to-ball scale-up 256->736 with the doubled box + feet-anchor y2, rendered 2 ticks behind the RAM ramp (1a)", () => {
    // AnimTask_SwitchOutShrinkMon (battle_anim_throw.c:642-667) steps the
    // affine scale +0x30/tick from 0x100 until >= 0x2D0: 256->736 across the
    // RAM relative frames 14-24 (trace 1100-1110) -- ground truth §10.1. The
    // RENDERED scale lags that RAM table by two ticks (the gOamMatrices write
    // is latched into the OAM matrix table two rendered frames later;
    // pixel-verified: the §10.1 "304 at 1101" first renders at trace 1103,
    // and the sprite is still visible at 1112), so the view keys off
    // elapsed-2. The y2 column is SetBattlerSpriteYOffsetFromYScale
    // (battle_anim_mons.c:1873-1883): var=64-2*13=38, y2=(var - (var<<8 /
    // scale))/2.
    const viewAt = (elapsed: number) => midBattleSwitchOutAt(elapsed, 0);
    expect(viewAt(13)).toEqual({
      elapsed: 13,
      battler: 0,
      scale: 256,
      y2: 0,
      spriteVisible: true,
      // lrc1: an elevated opponent's shadow is drawn on the recall's elapsed 0-2 only (gAnimScriptActive, SpriteCB_EnemyShadow).
      shadowVisible: false,
    });
    expect(viewAt(2).shadowVisible).toBe(true);
    expect(viewAt(3).shadowVisible).toBe(false);
    expect(viewAt(14).scale).toBe(256);
    expect(viewAt(15).scale).toBe(256);
    expect(viewAt(17).scale).toBe(304); // rendered one tick into the ramp
    expect(viewAt(26).scale).toBe(736); // last rendered scale-up frame
    expect(viewAt(26).y2).toBe(12);
    expect(viewAt(26).spriteVisible).toBe(true);
    expect(viewAt(27).spriteVisible).toBe(false);
    expect(viewAt(31).spriteVisible).toBe(false);
    // The y2 feet-anchor table §10.1: 304->3, 352->5, 400->7, 448->8, 496->9,
    // 544->10, 592->11, 640->11, 688->12, 736->12.
    const expected = [
      { e: 17, s: 304, y: 3 },
      { e: 18, s: 352, y: 5 },
      { e: 19, s: 400, y: 7 },
      { e: 20, s: 448, y: 8 },
      { e: 21, s: 496, y: 9 },
      { e: 22, s: 544, y: 10 },
      { e: 23, s: 592, y: 11 },
      { e: 24, s: 640, y: 11 },
      { e: 25, s: 688, y: 12 },
      { e: 26, s: 736, y: 12 },
    ];
    for (const row of expected) {
      expect(viewAt(row.e).scale).toBe(row.s);
      expect(viewAt(row.e).y2).toBe(row.y);
    }
  });

  it("blanks the held box text 2 frames before the switch-seam turn-end completes (ISSUES #78 Fix A)", () => {
    // docs/switch-pacing-tail-forensics.md §4a: the oracle wipes the
    // "But nothing happened!" box text at 1398->1399, 2 frames before the
    // app's turn-end command completes (pe >= minimumFrames - 2). Route-scoped
    // to the switch source decision -- a use-move resolution's turn-end keeps
    // the message box up for its full 8-frame hold.
    const resolution = createBattleResolutionPresentation(switchResolutionInput([
      event(0, { kind: "message", messageId: "STRINGID_BUTNOTHINGHAPPENED", substitutions: [] }),
    ], NEXT_COMMAND, createFactoryFullTurnBattleState({
      requestId: 1,
      rngSeed: 1,
      player: {
        species: 19,
        moveId: 150,
        moves: [150, 150, 150, 150],
        pp: [40, 40, 40, 40],
        ability: 0,
        item: 0,
        friendship: 0,
        attack: 76,
        defense: 55,
        spAttack: 45,
        spDefense: 55,
        speed: 92,
        hp: 105,
        maxHp: 105,
        types: ["TYPE_NORMAL", "TYPE_NORMAL"],
      },
      trainer: {
        species: 19,
        moveId: 150,
        moves: [150, 150, 150, 150],
        pp: [40, 40, 40, 40],
        ability: 0,
        item: 0,
        friendship: 0,
        attack: 76,
        defense: 55,
        spAttack: 45,
        spDefense: 55,
        speed: 92,
        hp: 105,
        maxHp: 105,
        types: ["TYPE_NORMAL", "TYPE_NORMAL"],
      },
      playerBenchHp: [105, 105],
      playerBenchOverride: [
        {
          species: 19,
          isEgg: false,
          abilityNum: 0,
          personality: 0,
          level: 50,
          friendship: 0,
          hp: 105,
          maxHP: 105,
          attack: 76,
          defense: 55,
          speed: 92,
          spAttack: 45,
          spDefense: 55,
          status1: 0,
          item: 0,
          moves: [150, 150, 150, 150],
          pp: [40, 40, 40, 40],
        },
        {
          species: 19,
          isEgg: false,
          abilityNum: 0,
          personality: 0,
          level: 50,
          friendship: 0,
          hp: 105,
          maxHP: 105,
          attack: 76,
          defense: 55,
          speed: 92,
          spAttack: 45,
          spDefense: 55,
          status1: 0,
          item: 0,
          moves: [150, 150, 150, 150],
          pp: [40, 40, 40, 40],
        },
      ],
      trainerBenchHp: [105, 105],
      trainerBenchOverride: [
        {
          species: 19,
          isEgg: false,
          abilityNum: 0,
          personality: 0,
          level: 50,
          friendship: 0,
          hp: 105,
          maxHP: 105,
          attack: 76,
          defense: 55,
          speed: 92,
          spAttack: 45,
          spDefense: 55,
          status1: 0,
          item: 0,
          moves: [150, 150, 150, 150],
          pp: [40, 40, 40, 40],
        },
        {
          species: 19,
          isEgg: false,
          abilityNum: 0,
          personality: 0,
          level: 50,
          friendship: 0,
          hp: 105,
          maxHP: 105,
          attack: 76,
          defense: 55,
          speed: 92,
          spAttack: 45,
          spDefense: 55,
          status1: 0,
          item: 0,
          moves: [150, 150, 150, 150],
          pp: [40, 40, 40, 40],
        },
      ],
    }).rules));
    const commands = resolution.segments[0]!.commands;
    const turnEndIndex = commands.findIndex((command) => command.type === "turn-end");
    if (turnEndIndex < 0) {
      throw new Error("switch resolution has no turn-end command");
    }
    const turnEnd = commands[turnEndIndex]!;
    if (turnEnd.type !== "turn-end") throw new Error("unreachable");
    const at = (phaseElapsed: number) => createBattleResolutionPresentationRenderView(
      Object.freeze({
        ...resolution,
        commandIndex: turnEndIndex,
        lifecycle: Object.freeze({ phase: "presenting", phaseElapsed }),
      }),
    );
    // The box text stays up until the last 2 frames of the turn-end hold.
    expect(at(turnEnd.timing.minimumFrames - 3).bottom).toBe("message");
    expect(at(turnEnd.timing.minimumFrames - 2).bottom).toBe("blank");
    expect(at(turnEnd.timing.minimumFrames - 1).bottom).toBe("blank");
    // A use-move resolution's turn-end keeps the message for its whole hold
    // (bottom stays "fight" via its confirm-handoff -- critically NOT blanked
    // early by the switch-route scope).
    const useMove = createResolutionWithUseMove();
    const useMoveCommands = useMove.segments[0]!.commands;
    const useMoveTurnEnd = useMoveCommands.findIndex((command) => command.type === "turn-end");
    if (useMoveTurnEnd < 0) throw new Error("use-move resolution has no turn-end command");
    const useMoveTurnEndCommand = useMoveCommands[useMoveTurnEnd]!;
    if (useMoveTurnEndCommand.type !== "turn-end") throw new Error("unreachable");
    const useMoveView = createBattleResolutionPresentationRenderView(
      Object.freeze({
        ...useMove,
        commandIndex: useMoveTurnEnd,
        lifecycle: Object.freeze({
          phase: "presenting",
          phaseElapsed: useMoveTurnEndCommand.timing.minimumFrames - 2,
        }),
      }),
    );
    expect(useMoveView.bottom).not.toBe("blank");
  });

  it("hands off the switch seam's fight-menu one frame earlier than the shared 6-frame clock (ISSUES #78 Fix B)", () => {
    // docs/switch-pacing-tail-forensics.md §4b: the whole fight-menu sequence
    // is exactly one frame late (oracle 1405->1406, app 1406->1407). The
    // switch seam's next-command-handoff completes at 5 frames instead of the
    // shared BATTLE_RESOLUTION_NEXT_COMMAND_HANDOFF_FRAMES=6, so the menu opens
    // at 1406 while every other seam keeps its 6-frame clock.
    let next = confirmVoluntarySwitchThroughClose(1);
    for (
      let budget = 0;
      budget < 2_000
        && next.battleResolutionPresentation?.lifecycle.phase !== "next-command-handoff";
      budget += 1
    ) {
      next = advanceFactoryRoundBattleResolution(next);
    }
    expect(next.battleResolutionPresentation?.lifecycle.phase).toBe("next-command-handoff");
    expect(next.battleResolutionPresentation?.sourceDecision.kind).toBe("switch");
    // chg6f: a turn that ends on a move's print also waits the ROM's script tail before moveend (rows - 1, turnEndAfterPrintMoveEndRows).
    const printTail = turnEndAfterPrintMoveEndRows(next.battleResolutionPresentation?.segments.at(-1));
    for (let tick = 0; tick < 4 + printTail; tick += 1) {
      next = advanceFactoryRoundBattleResolution(next);
      expect(next.battleResolutionPresentation?.lifecycle.phase).toBe(
        "next-command-handoff",
      );
    }
    // Frame 5 + the print tail (one earlier than the global 6) is where the seam hands off.
    next = advanceFactoryRoundBattleResolution(next);
    expect(next.battleResolutionPresentation).toBeNull();
    expect(next.battleCommandPresentation?.lifecycle.phase).toBe("action-menu");
  });
});
