import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import { CATEGORY_BY_SPECIES } from "../src/engine/factorySwapRender.ts";
import rentalFixture from "./fixtures/data/battle1-swap-rentalmons-dump.json" with { type: "json" };
import {
  CANONICAL_FACTORY_RENTAL_ROSTER,
  CANONICAL_SWAP_ENEMY_PARTY,
  CANONICAL_SWAP_PLAYER_PARTY,
  FACTORY_SWAP_ENTRY_READY_DELAY,
  FACTORY_SWAP_SPECIES_FADE_ACTIVATE_ELAPSED,
  advanceFactorySwapPresentation,
  beginFactorySwapSummaryReturn,
  createCanonicalFactorySwapPresentation,
  createFactorySwapPresentation,
  createPendingFactorySwapPresentation,
  factorySwapActionFadeY,
  factorySwapAcceptCancelButtonX,
  factorySwapAcceptExitBgFadeY,
  factorySwapAcceptExitMechanism,
  factorySwapAcceptExitMonPicVisual,
  factorySwapAcceptExitObjFadeY,
  factorySwapAcceptMonPicVisual,
  factorySwapAcceptReturnActionFadeY,
  factorySwapAcceptReturnCancelButtonX,
  factorySwapAcceptReturnMechanism,
  factorySwapAcceptReturnPkmnButtonX,
  factorySwapAcceptPkmnButtonX,
  factorySwapAcceptSpeciesRenderCoeff,
  factorySwapAcceptYesNoVisual,
  factorySwapBallTiles,
  factorySwapCancelButtonX,
  factorySwapEnemyActionFadeY,
  factorySwapEnemyBallCycleVisuals,
  factorySwapEnemyCancelButtonX,
  factorySwapEnemyQuitCancelButtonX,
  factorySwapEnemyQuitPkmnButtonX,
  factorySwapEnemyQuitReturnActionFadeY,
  factorySwapEnemyQuitReturnCancelButtonX,
  factorySwapEnemyQuitReturnPkmnButtonX,
  factorySwapEnemyPkmnButtonX,
  factorySwapEnemySwitchMechanism,
  factorySwapDuplicateMonPicVisual,
  factorySwapDuplicateReturnMonPicVisual,
  factorySwapPlayerMonPicVisual,
  factorySwapPlayerOptionBallTile,
  factorySwapPlayerReturnActionFadeY,
  factorySwapPlayerReturnCancelButtonX,
  factorySwapPlayerReturnMechanism,
  factorySwapPlayerReturnMonPicVisual,
  factorySwapPlayerSwitchActionFadeY,
  factorySwapPlayerSwitchBallCycleVisuals,
  factorySwapPlayerSwitchBallTiles,
  factorySwapPlayerSwitchCancelButtonX,
  factorySwapPlayerSwitchMechanism,
  factorySwapSummaryReturnBallTile,
  handleFactorySwapPresentationInput,
  isFactorySwapQuitReturnSlot0StallActive,
  submitFactorySwapRoundDecision,
  type FactorySwapPresentationState,
} from "../src/engine/factorySwapPresentation.ts";
import type { FactoryRentalParty } from "../src/engine/battleScenario.ts";
import { factorySwapRoundDecision } from "../src/engine/factorySwap.ts";
import {
  initialMovingBallAnimState,
  type BallAnimState,
} from "../src/engine/ballAnim.ts";
import { advanceRngValue } from "../src/engine/rng.ts";
import { INITIAL_POSTWIN_STATE } from "../src/engine/postwin.ts";
import {
  advanceRoundController,
  completeBattlePresentation,
  createGeneratedFactoryRoundController,
  resolveRoundBattle,
  type RoundControllerState,
} from "../src/engine/roundController.ts";
import {
  activateSpeciesNameFade,
  advanceSpeciesNameFade,
  speciesNameColor,
} from "../src/engine/speciesNameFade.ts";

function advance(
  state: FactorySwapPresentationState,
  frames: number,
): FactorySwapPresentationState {
  let next = state;
  let rngValue = 0;
  for (let i = 0; i < frames; i += 1) {
    const advanced = advanceFactorySwapPresentation(next, rngValue);
    next = advanced.presentation;
    rngValue = advanced.rngValue;
  }
  return next;
}

function canonicalAcceptPromptReady(): FactorySwapPresentationState {
  let state = createCanonicalFactorySwapPresentation();
  state = advance(state, FACTORY_SWAP_ENTRY_READY_DELAY);
  state = handleFactorySwapPresentationInput(state, "A");
  state = advance(state, 58);
  state = handleFactorySwapPresentationInput(state, "DOWN");
  state = handleFactorySwapPresentationInput(state, "A");
  state = advance(state, 134);
  state = handleFactorySwapPresentationInput(state, "A");
  return advance(state, 64);
}

function canonicalQuitPromptReady(): FactorySwapPresentationState {
  let state = createCanonicalFactorySwapPresentation();
  state = advance(state, FACTORY_SWAP_ENTRY_READY_DELAY);
  state = handleFactorySwapPresentationInput(state, "B");
  return advance(state, 36);
}

function canonicalEnemyPickerReady(): FactorySwapPresentationState {
  let state = createCanonicalFactorySwapPresentation();
  state = advance(state, FACTORY_SWAP_ENTRY_READY_DELAY);
  state = handleFactorySwapPresentationInput(state, "A");
  state = advance(state, 58);
  state = handleFactorySwapPresentationInput(state, "DOWN");
  state = advance(state, 2);
  state = handleFactorySwapPresentationInput(state, "A");
  return advance(state, 134);
}

function canonicalEnemyQuitPromptReady(): FactorySwapPresentationState {
  let state = canonicalEnemyPickerReady();
  state = handleFactorySwapPresentationInput(state, "B");
  return advance(state, 42);
}

function offerState(cursor: 0 | 1) {
  const edge = 20_000;
  return {
    ...createInitialState(),
    postwin: {
      ...INITIAL_POSTWIN_STATE,
      elapsed: edge + 70,
      healDismissElapsed: edge - 1_000,
      continuationConfirmElapsed: edge - 500,
      dialoguePage: 4 as const,
      dialoguePageEdgeElapsed: edge,
      swapCursorPos: cursor,
      swapCursorDisplayPos: cursor,
    },
  };
}

function canonicalRentalParties(): {
  playerRentalRecords: FactoryRentalParty;
  opponentRentalRecords: FactoryRentalParty;
} {
  const records = CANONICAL_FACTORY_RENTAL_ROSTER.map((record) => ({
    setId: record.monId,
    personality: record.personality,
    fixedIv: record.ivs,
    abilitySlot: record.abilityNum as 0 | 1,
  }));
  return {
    playerRentalRecords: records.slice(0, 3) as unknown as FactoryRentalParty,
    opponentRentalRecords: records.slice(3) as unknown as FactoryRentalParty,
  };
}

function pendingCanonicalRoundSwap(): RoundControllerState {
  const records = canonicalRentalParties();
  let round = createGeneratedFactoryRoundController({
    id: "canonical-swap-presentation",
    playerParty: CANONICAL_SWAP_PLAYER_PARTY,
    playerRentalRecords: records.playerRentalRecords,
    opponent: {
      id: "canonical-battle-1-opponent",
      trainerName: "SABRINA",
      party: CANONICAL_SWAP_ENEMY_PARTY,
      rentalRecords: records.opponentRentalRecords,
    },
    rngValue: 0x1234_5678,
  });
  round = completeBattlePresentation(round, {
    commandId: round.presentation!.command.commandId,
  });
  round = advanceRoundController(round);
  round = resolveRoundBattle(round, {
    outcome: "win",
    playerParty: round.rules.playerParty,
    opponentParty: round.rules.currentOpponent.party,
    rngValue: round.rules.rngValue,
  });
  round = completeBattlePresentation(round, {
    commandId: round.presentation!.command.commandId,
  });
  return advanceRoundController(round);
}

describe("live Factory swap presentation adapter", () => {
  it("constructs the canonical six full records through the generic entry point exactly", () => {
    const records = canonicalRentalParties();
    expect(createFactorySwapPresentation({
      ...records,
      playerParty: CANONICAL_SWAP_PLAYER_PARTY,
      opponentParty: CANONICAL_SWAP_ENEMY_PARTY,
    })).toEqual(createCanonicalFactorySwapPresentation());
  });

  it("owns three independent callback states and consumes their first rolls in sprite order", () => {
    let presentation = createCanonicalFactorySwapPresentation();
    let rngValue = 0;
    for (let elapsed = 1; elapsed <= 170; elapsed += 1) {
      const advanced = advanceFactorySwapPresentation(presentation, rngValue);
      presentation = advanced.presentation;
      rngValue = advanced.rngValue;
    }

    // Fresh Swap_InitAllSprites balls enter moving anim 1 without rolling.
    expect(rngValue >>> 0).toBe(0);
    expect(presentation.ballAnims.map((anim) => anim.phase))
      .toEqual(["resting", "resting", "resting"]);

    const rolled = advanceFactorySwapPresentation(presentation, rngValue);
    presentation = rolled.presentation;
    rngValue = rolled.rngValue;
    // From seed 0 the first anim-end callbacks roll success/failure/success.
    expect(rngValue >>> 0).toBe(0x5271_3895);
    expect(presentation.ballAnims.map((anim) => ({
      phase: anim.phase,
      pendingRest: anim.pendingRest,
    }))).toEqual([
      { phase: "moving", pendingRest: 32 },
      { phase: "moving", pendingRest: 0 },
      { phase: "moving", pendingRest: 32 },
    ]);

    const controllerBeforeCycle = structuredClone(presentation.controller);
    for (let elapsed = 172; elapsed <= 172; elapsed += 1) {
      const advanced = advanceFactorySwapPresentation(presentation, rngValue);
      presentation = advanced.presentation;
      rngValue = advanced.rngValue;
    }
    expect(factorySwapBallTiles(presentation)).toEqual([0, 16, 0]);
    expect(presentation.ballAnims.map((anim) => anim.phase))
      .toEqual(["moving", "moving", "moving"]);
    expect(presentation.ballAnims.map((anim) => anim.pendingRest))
      .toEqual([32, 0, 32]);

    for (let elapsed = 173; elapsed <= 300; elapsed += 1) {
      const advanced = advanceFactorySwapPresentation(presentation, rngValue);
      presentation = advanced.presentation;
      rngValue = advanced.rngValue;
    }
    // The two first-roll successes enter the source data[0]=32 rest after
    // their complete moving cycles. The failed middle ball rerolls first;
    // its next success owns the one-callback StartSpriteAnim(0) delay.
    expect(presentation.ballAnims.map((anim) => ({
      phase: anim.phase,
      timer: anim.timer,
      movingStartDelay: anim.movingStartDelay ?? false,
    }))).toEqual([
      { phase: "resting", timer: 34, movingStartDelay: false },
      { phase: "moving", timer: 4, movingStartDelay: true },
      { phase: "resting", timer: 34, movingStartDelay: false },
    ]);
    expect(presentation.controller.playerParty)
      .toEqual(controllerBeforeCycle.playerParty);
    expect(presentation.controller.enemyParty)
      .toEqual(controllerBeforeCycle.enemyParty);
    expect(presentation.controller.rentalMons)
      .toEqual(controllerBeforeCycle.rentalMons);
    expect(presentation.controller).toMatchObject({
      phase: "playerPicker",
      result: null,
      scriptResult: null,
      playerMonId: null,
      enemyMonId: null,
      mutationCommitted: false,
    });
    expect(factorySwapRoundDecision(presentation.controller)).toBeNull();
  });

  it("core advances ambient VBlank RNG before the three callback rolls without mutating the round", () => {
    const round = pendingCanonicalRoundSwap();
    let presentation = createPendingFactorySwapPresentation(round)!;
    let callbackRng = 0;
    for (let elapsed = 1; elapsed <= 170; elapsed += 1) {
      const advanced = advanceFactorySwapPresentation(
        presentation,
        callbackRng,
      );
      presentation = advanced.presentation;
      callbackRng = advanced.rngValue;
    }
    expect(callbackRng).toBe(0);

    const controllerBefore = structuredClone(presentation.controller);
    const recordsBefore = structuredClone(round.rules.playerRentalRecords);
    const next = tick({
      ...createInitialState(),
      postwin: INITIAL_POSTWIN_STATE,
      factorySwap: presentation,
      roundController: round,
      rngMode: "vblank",
      rngValue: 0,
    }, new Set());

    // Step 1 is core's ambient VBlank call. Anim-end balls 0/1/2 consume
    // steps 2/3/4 in order: failure, success, success.
    expect(next.rngValue >>> 0).toBe(0x31b0_dde4);
    expect(next.factorySwap!.ballAnims.map((anim) => anim.pendingRest))
      .toEqual([0, 32, 32]);
    expect(next.factorySwap!.controller).toEqual(controllerBefore);
    expect(next.roundController).toBe(round);
    expect(next.roundController!.rules.playerRentalRecords).toEqual(recordsBefore);
  });

  it("reconstructs all three callback states on the normal-summary return path", () => {
    let presentation = createCanonicalFactorySwapPresentation();
    let rngValue = 0;
    for (let elapsed = 1; elapsed <= 172; elapsed += 1) {
      const advanced = advanceFactorySwapPresentation(presentation, rngValue);
      presentation = advanced.presentation;
      rngValue = advanced.rngValue;
    }
    expect(factorySwapBallTiles(presentation)).toEqual([0, 16, 0]);

    presentation = {
      ...presentation,
      controller: {
        ...presentation.controller,
        phase: "summaryReturn",
        inputReady: false,
      },
      phaseElapsed: 39,
      summaryReturnClock: 39,
    };
    const before = structuredClone(presentation.controller);
    const reconstructed = advanceFactorySwapPresentation(
      presentation,
      rngValue,
    );
    expect(reconstructed.presentation.ballAnims).toEqual([
      initialMovingBallAnimState(),
      initialMovingBallAnimState(),
      initialMovingBallAnimState(),
    ]);
    expect(reconstructed.presentation.controller).toEqual(before);
    expect(reconstructed.rngValue).toBe(rngValue);
  });

  it("consumes a pending generated swapOffer and submits only at CopySwappedMonData", () => {
    const round = pendingCanonicalRoundSwap();
    const initialRng = round.rules.rngValue;
    const initialRecords = structuredClone(round.rules.playerRentalRecords);
    let presentation = createPendingFactorySwapPresentation(round)!;

    expect(presentation).toEqual(createFactorySwapPresentation({
      playerRentalRecords: round.rules.playerRentalRecords!,
      playerParty: round.rules.playerParty,
      opponentRentalRecords: round.rules.currentOpponent.rentalRecords!,
      opponentParty: round.rules.currentOpponent.party,
    }));
    expect(round).toMatchObject({
      rules: { phase: "awaitingSwapDecision" },
      presentation: {
        completed: false,
        command: { type: "swapOffer" },
      },
    });

    presentation = advance(presentation, FACTORY_SWAP_ENTRY_READY_DELAY);
    presentation = handleFactorySwapPresentationInput(presentation, "A");
    presentation = advance(presentation, 58);
    presentation = handleFactorySwapPresentationInput(presentation, "DOWN");
    presentation = handleFactorySwapPresentationInput(presentation, "A");
    presentation = advance(presentation, 134);
    presentation = handleFactorySwapPresentationInput(presentation, "A");
    presentation = advance(presentation, 64);
    presentation = handleFactorySwapPresentationInput(presentation, "A");
    presentation = advance(presentation, 20);

    expect(factorySwapRoundDecision(presentation.controller)).toBeNull();
    expect(submitFactorySwapRoundDecision(round, presentation)).toBe(round);
    expect(round.rules.rngValue).toBe(initialRng);
    expect(round.rules.playerRentalRecords).toEqual(initialRecords);

    presentation = advance(presentation, 1);
    const submitted = submitFactorySwapRoundDecision(round, presentation);
    expect(submitted).toMatchObject({
      rules: {
        phase: "presentingSwapResult",
        rngValue: initialRng,
        lastSwap: {
          type: "accept",
          playerPartyIndex: 0,
          opponentPartyIndex: 0,
        },
      },
      presentation: {
        completed: false,
        command: {
          type: "swapResolved",
          accepted: true,
        },
      },
    });
    expect(submitted.rules.playerRentalRecords![0]).toEqual(
      round.rules.currentOpponent.rentalRecords![0],
    );
    expect(submitFactorySwapRoundDecision(submitted, presentation))
      .toBe(submitted);
  });

  it("routes the live postwin YES edge through pending generated records", () => {
    const round = pendingCanonicalRoundSwap();
    const state = {
      ...offerState(0),
      roundController: round,
    };
    const next = tick(state, new Set(["A"]));
    expect(next.factorySwap).toEqual(createPendingFactorySwapPresentation(round));
    expect(next.roundController).toBe(round);
  });

  it("derives every canonical rental-roster field exactly from engine state and generated data", () => {
    const recorded = (
      rentalFixture as unknown as {
        yesBranch: {
          ticks: Record<string, { rentalMons: typeof CANONICAL_FACTORY_RENTAL_ROSTER }>;
        };
      }
    ).yesBranch.ticks["29601"]!.rentalMons;

    expect(CANONICAL_FACTORY_RENTAL_ROSTER).toHaveLength(recorded.length);
    for (const [index, rental] of CANONICAL_FACTORY_RENTAL_ROSTER.entries()) {
      expect(rental, `rentalMons[${index}]`).toEqual(recorded[index]);
    }
  });

  it("round-trips SUMMARY_MODE_NORMAL through CB2_InitSwapScreen to the same selected popup without mutation", () => {
    let state = createCanonicalFactorySwapPresentation();
    state = advance(state, FACTORY_SWAP_ENTRY_READY_DELAY);
    state = handleFactorySwapPresentationInput(state, "A");
    state = advance(state, 57);

    const before = {
      playerParty: structuredClone(state.controller.playerParty),
      enemyParty: structuredClone(state.controller.enemyParty),
      rentalMons: structuredClone(state.controller.rentalMons),
      rngIndependentResult: state.controller.result,
    };
    expect(handleFactorySwapPresentationInput(state, "A")).toBe(state);

    state = advance(state, 1);
    state = handleFactorySwapPresentationInput(state, "A");
    expect(state).toMatchObject({
      phaseElapsed: 0,
      controller: {
        phase: "summaryFade",
        cursor: 0,
        actionsCount: 4,
        inputReady: false,
      },
      summaryCallback: "Swap_Task_OpenSummaryScreen",
      summaryMode: "SUMMARY_MODE_NORMAL",
      summaryCurMonIndex: 0,
      summaryMaxMonIndex: 2,
    });

    state = advance(state, 23);
    expect(state.summaryCallback).toBe("Swap_Task_OpenSummaryScreen");
    state = advance(state, 1);
    expect(state.summaryCallback).toBe("CB2_InitSummaryScreen");
    state = advance(state, 16);
    expect(state.summaryCallback).toBe("Summary_Task_HandleInput");

    state = advance(state, 22);
    expect(state.phaseElapsed).toBe(62);
    expect(beginFactorySwapSummaryReturn(state)).toBe(state);
    state = advance(state, 1);
    state = beginFactorySwapSummaryReturn(state);
    expect(state).toMatchObject({
      phaseElapsed: 0,
      controller: { phase: "summaryReturn", inputReady: false },
      summaryCallback: "CloseSummaryScreen",
      summaryReturnClock: 0,
    });

    state = advance(state, 21);
    expect(state.summaryCallback).toBe("CloseSummaryScreen");
    state = advance(state, 1);
    expect(state.summaryCallback).toBe("CB2_InitSwapScreen");
    state = advance(state, 18);
    expect(state.controller.phase).toBe("summaryReturn");
    state = advance(state, 1);
    expect(state.summaryCallback).toBe("Swap_Task_HandleMenu");
    expect(factorySwapSummaryReturnBallTile(state.summaryReturnClock!)).toBe(16);

    // srt1: Swap_Task_HandleMenu reaches STATE_MENU_HANDLE_INPUT at the summary B's +41 (the ROM's), inside CB2_InitSwapScreen's
    // palette fade-in, so the rebuilt popup is playerOptions from there and takes input from +42 (before srt1: +60, then +61).
    expect(state.summaryReturnClock).toBe(41);
    expect(state).toMatchObject({
      phaseElapsed: 0,
      returnedFromSummary: true,
      selectedBallClock: null,
      controller: {
        phase: "playerOptions",
        cursor: 0,
        actionsCount: 4,
        playerOptionCursor: 0,
        playerOptionDisplayCursor: 0,
        inputReady: false,
      },
    });
    expect(handleFactorySwapPresentationInput(state, "DOWN")).toBe(state);

    state = advance(state, 1);
    expect(state.summaryReturnClock).toBe(42);
    expect(state.controller.inputReady).toBe(true);
    state = handleFactorySwapPresentationInput(state, "DOWN");
    expect(state.controller).toMatchObject({
      phase: "playerOptions",
      cursor: 0,
      playerOptionCursor: 1,
      playerOptionDisplayCursor: 0,
    });
    state = advance(state, 2);
    expect(state.controller.playerOptionDisplayCursor).toBe(1);

    expect(state.controller.playerParty).toEqual(before.playerParty);
    expect(state.controller.enemyParty).toEqual(before.enemyParty);
    expect(state.controller.rentalMons).toEqual(before.rentalMons);
    expect(state.controller.result).toBe(before.rngIndependentResult);
    expect(state.controller.scriptResult).toBeNull();
    expect(state.controller.mutationCommitted).toBe(false);
    expect(factorySwapRoundDecision(state.controller)).toBeNull();
  });

  it("routes offer YES into the controller while preserving offer NO", () => {
    const accepted = tick(offerState(0), new Set(["A"]));
    expect(accepted.factorySwap).not.toBeNull();
    expect(accepted.factorySwap!.controller).toMatchObject({
      phase: "playerPicker",
      cursor: 0,
      inputReady: false,
    });
    expect(accepted.postwin!.swapDeclineElapsed).toBeNull();

    const declined = tick(offerState(1), new Set(["A"]));
    expect(declined.factorySwap).toBeNull();
    expect(declined.postwin!.swapDeclineElapsed).toBe(
      offerState(1).postwin!.elapsed + 1,
    );
  });

  it("acknowledges every canonical input gate from its own accepted edge", () => {
    let state = createCanonicalFactorySwapPresentation();
    state = advance(state, FACTORY_SWAP_ENTRY_READY_DELAY - 1);
    expect(state.controller.inputReady).toBe(false);
    expect(handleFactorySwapPresentationInput(state, "A")).toBe(state);

    state = advance(state, 1);
    state = handleFactorySwapPresentationInput(state, "A");
    expect(state).toMatchObject({
      phaseElapsed: 0,
      controller: { phase: "playerOptions", inputReady: false },
    });
    state = advance(state, 57);
    expect(state.controller.inputReady).toBe(false);
    expect(handleFactorySwapPresentationInput(state, "B")).toBe(state);
    state = advance(state, 1);
    expect(state.controller.inputReady).toBe(true);
    expect(state.controller.playerOptionCursor).toBe(0);
    expect(handleFactorySwapPresentationInput(state, "A").controller.phase)
      .toBe("summaryFade");
    expect(handleFactorySwapPresentationInput(state, "B").controller.phase)
      .toBe("playerPickerReturn");
    state = handleFactorySwapPresentationInput(state, "DOWN");
    expect(state.controller).toMatchObject({
      playerOptionCursor: 1,
      playerOptionDisplayCursor: 0,
    });
    state = advance(state, 1);
    expect(state.controller.playerOptionDisplayCursor).toBe(0);
    state = advance(state, 1);
    expect(state.controller.playerOptionDisplayCursor).toBe(1);
    state = handleFactorySwapPresentationInput(state, "A");
    expect(state.controller).toMatchObject({
      phase: "enemySwitch",
      playerMonId: 0,
      inputReady: false,
    });
  });

  it("accepts the first sampled B at playerOptions +58 and returns through the source callbacks to an input-ready picker", () => {
    let state = createCanonicalFactorySwapPresentation();
    state = advance(state, FACTORY_SWAP_ENTRY_READY_DELAY);
    state = handleFactorySwapPresentationInput(state, "A");
    state = advance(state, 57);

    expect(state).toMatchObject({
      phaseElapsed: 57,
      controller: { phase: "playerOptions", inputReady: false },
      selectedBallClock: 57,
    });
    expect(handleFactorySwapPresentationInput(state, "B")).toBe(state);

    state = advance(state, 1);
    state = handleFactorySwapPresentationInput(state, "B");
    expect(state).toMatchObject({
      phaseElapsed: 0,
      controller: { phase: "playerPickerReturn", inputReady: false },
      selectedBallClock: 58,
    });
    expect(factorySwapPlayerReturnMechanism(state.phaseElapsed))
      .toBe("Task_CloseMonPic");

    state = advance(state, 8);
    expect(factorySwapPlayerReturnMechanism(state.phaseElapsed))
      .toBe("SpriteCB_CloseMonPic");
    state = advance(state, 11);
    expect(state.phaseElapsed).toBe(19);
    expect(factorySwapPlayerReturnMechanism(state.phaseElapsed))
      .toBe("Swap_Task_ScreenInfoTransitionIn");

    state = advance(state, 35);
    expect(state).toMatchObject({
      phaseElapsed: 54,
      controller: { phase: "playerPickerReturn", inputReady: false },
      selectedBallClock: 112,
      speciesNameFade: { active: true },
    });
    state = advance(state, 1);
    expect(state).toMatchObject({
      phaseElapsed: 0,
      controller: {
        phase: "playerPicker",
        inputReady: false,
        cursor: 0,
      },
      selectedBallClock: 113,
    });
    expect(handleFactorySwapPresentationInput(state, "RIGHT")).toBe(state);

    state = advance(state, 1);
    expect(state.controller.inputReady).toBe(true);
    state = handleFactorySwapPresentationInput(state, "RIGHT");
    expect(state.controller).toMatchObject({
      cursor: 1,
      infoCursor: 0,
      displayCursor: 0,
    });
    state = advance(state, 1);
    expect(state.controller).toMatchObject({
      cursor: 1,
      infoCursor: 1,
      displayCursor: 0,
    });
  });

  it("keeps the selected-ball and species-breathe task clocks alive across B instead of restarting either epoch", () => {
    let state = createCanonicalFactorySwapPresentation();
    state = advance(state, FACTORY_SWAP_ENTRY_READY_DELAY);
    state = handleFactorySwapPresentationInput(state, "A");
    state = advance(state, 58);
    const beforeB = state;
    state = handleFactorySwapPresentationInput(state, "B");
    expect(state.selectedBallClock).toBe(beforeB.selectedBallClock);
    expect(state.speciesNameFade).toBe(beforeB.speciesNameFade);

    let expectedBreathe = beforeB.speciesNameFade;
    for (let age = 1; age <= 55; age += 1) {
      expectedBreathe = advanceSpeciesNameFade(expectedBreathe);
      if (age === 54) expectedBreathe = activateSpeciesNameFade(expectedBreathe);
    }
    state = advance(state, 55);
    expect(state.selectedBallClock).toBe(113);
    expect(state.speciesNameFade).toEqual(expectedBreathe);
  });

  it("activates the entry species-breathe at the fade-settle + softwareFadeFinishing edge", () => {
    // Swap_Task_HandleChooseMons' STATE_CHOOSE_MONS_INIT activates the
    // species-name breathe once `!gPaletteFade.active` (battle_factory_screen.c
    // :2638-2643). The entry fade-in settles visually at elapsed 58 (FADE_IN
    // math), but gPaletteFade.softwareFadeFinishing holds `active` TRUE for
    // five further ticks before clearing it (palette.c:807-823), so the
    // activation edge is elapsed 63 — pinned against the oracle's first
    // visible species-color step (docs/post-terminal-beyond-boundary-win-go-
    // on-swap-offer-yes-decision-evidence.md §2).
    let state = createCanonicalFactorySwapPresentation();
    const beforeActivation = advance(
      state,
      FACTORY_SWAP_SPECIES_FADE_ACTIVATE_ELAPSED - 1,
    );
    expect(beforeActivation.speciesNameFade.active).toBe(false);

    state = advance(beforeActivation, 1);
    expect(state.speciesNameFade.active).toBe(true);
    expect(state.speciesNameFade.coeff).toBe(0);
    expect(state.speciesNameFade.renderCoeff).toBe(0);

    // The 6-(1+16)+1 = 103-tick coeff-0 bounce plus the one-tick render lag:
    // the first visible step (renderCoeff 1 -> RGB 239,0,0) lands at swap
    // elapsed 167, exactly the oracle's first color change on the YES route.
    const firstStep = advance(state, 167 - FACTORY_SWAP_SPECIES_FADE_ACTIVATE_ELAPSED);
    expect(firstStep.speciesNameFade.renderCoeff).toBe(1);
    expect(speciesNameColor(firstStep.speciesNameFade.renderCoeff))
      .toEqual({ r: 239, g: 0, b: 0 });
    const justBefore = advance(
      state,
      167 - FACTORY_SWAP_SPECIES_FADE_ACTIVATE_ELAPSED - 1,
    );
    expect(justBefore.speciesNameFade.renderCoeff).toBe(0);
    expect(speciesNameColor(justBefore.speciesNameFade.renderCoeff))
      .toEqual({ r: 255, g: 0, b: 0 });
  });

  it("resolves the picker category from the full Factory species-header data", () => {
    // Source `Select_PrintMonCategory`/`Swap_PrintMonn` render
    // `CopyMonCategoryText(SpeciesToNationalPokedexNum(species), text)`, the
    // species' Pokedex category. The swap picker's map now derives from
    // draft-pool-header.json (all 376 gBattleFrontierMons species) instead of
    // a six-species hand-cast, so every swap-screen party member — including
    // the WIN-route DUSCLOPS party this step binds — resolves a real
    // category. The prior canonical values must not regress.
    expect(CATEGORY_BY_SPECIES.DUSCLOPS).toBe("BECKON");
    expect(CATEGORY_BY_SPECIES.ONIX).toBe("ROCK SNAKE");
    expect(CATEGORY_BY_SPECIES.MAGBY).toBe("LIVE COAL");
    expect(CATEGORY_BY_SPECIES.BAYLEEF).toBe("LEAF");
    expect(CATEGORY_BY_SPECIES.GROVYLE).toBe("WOOD GECKO");
    expect(CATEGORY_BY_SPECIES.MURKROW).toBe("DARKNESS");
    expect(CATEGORY_BY_SPECIES.PIDGEOTTO).toBe("BIRD");
    expect(CATEGORY_BY_SPECIES.SLAKING).toBe("LAZY");
  });

  it("pins the source moving-ball table to the three sprite-owned entry epochs", () => {
    let state = createCanonicalFactorySwapPresentation();
    let rngValue = 0;
    const tilesAt = new Map<number, readonly number[]>();
    for (let elapsed = 1; elapsed <= 212; elapsed += 1) {
      const advanced = advanceFactorySwapPresentation(state, rngValue);
      state = advanced.presentation;
      rngValue = advanced.rngValue;
      tilesAt.set(elapsed, factorySwapBallTiles(state));
    }
    for (const [elapsed, tile] of [
      [42, 0], [43, 16], [47, 0], [51, 32], [59, 16], [67, 32],
      [75, 0],
    ] as const) {
      expect(tilesAt.get(elapsed)).toEqual([tile, tile, tile]);
    }
    // Seed 0 produces success/failure/success in sprite order. Only the
    // failed middle ball starts a new moving cycle at the first boundary.
    expect(tilesAt.get(171)).toEqual([0, 0, 0]);
    expect(tilesAt.get(172)).toEqual([0, 16, 0]);
    expect(factorySwapPlayerOptionBallTile(0)).toBe(0);
    expect(factorySwapPlayerOptionBallTile(6)).toBe(0);
    expect(factorySwapPlayerOptionBallTile(7)).toBe(16);
    expect(factorySwapPlayerOptionBallTile(14)).toBe(16);
    expect(factorySwapPlayerOptionBallTile(15)).toBe(0);
    expect(factorySwapPlayerOptionBallTile(23)).toBe(32);
    expect(factorySwapPlayerOptionBallTile(72)).toBe(0);
    expect(factorySwapPlayerOptionBallTile(73)).toBe(16);
    expect(factorySwapPlayerOptionBallTile(89)).toBe(16);
    expect(factorySwapPlayerOptionBallTile(99)).toBe(32);
    expect(factorySwapPlayerOptionBallTile(105)).toBe(0);
    expect(factorySwapPlayerOptionBallTile(113)).toBe(0);
  });

  it("pins the action-palette fade and six-pixel CANCEL slide to the player-options edge", () => {
    expect(factorySwapActionFadeY(5)).toBe(0);
    expect(factorySwapActionFadeY(6)).toBe(2);
    expect(factorySwapActionFadeY(7)).toBe(2);
    expect(factorySwapActionFadeY(20)).toBe(16);
    expect(factorySwapActionFadeY(40)).toBe(16);

    expect(factorySwapCancelButtonX(26)).toBe(192);
    expect(factorySwapCancelButtonX(27)).toBe(198);
    expect(factorySwapCancelButtonX(33)).toBe(234);
    expect(factorySwapCancelButtonX(34)).toBe(240);
  });

  it("pins the shared mon-picture reveal to the transition-relative epoch", () => {
    expect(factorySwapPlayerMonPicVisual(35).flashWidth).toBe(0);
    expect(factorySwapPlayerMonPicVisual(36)).toMatchObject({
      flashWidth: 1,
      flashBlended: false,
      window: null,
    });
    expect(factorySwapPlayerMonPicVisual(47).flashWidth).toBe(64);
    expect(factorySwapPlayerMonPicVisual(48).window).toEqual({ top: 64, bottom: 65 });
    expect(factorySwapPlayerMonPicVisual(49).window).toEqual({ top: 60, bottom: 69 });
    expect(factorySwapPlayerMonPicVisual(57).window).toEqual({ top: 32, bottom: 96 });
    expect(factorySwapPlayerMonPicVisual(57).spriteVisible).toBe(false);
    expect(factorySwapPlayerMonPicVisual(57).menuTextVisible).toBe(false);
    expect(factorySwapPlayerMonPicVisual(58)).toMatchObject({
      spriteVisible: true,
      menuTextVisible: true,
      menuHighlightVisible: false,
    });
    expect(factorySwapPlayerMonPicVisual(59)).toMatchObject({
      spriteVisible: true,
      menuTextVisible: true,
      menuHighlightVisible: true,
    });
  });

  it("pins the CloseMonPic contraction, background handoff, CANCEL slide, and reverse text fade phase-relatively", () => {
    expect(factorySwapPlayerReturnMonPicVisual(0)).toMatchObject({
      window: { top: 32, bottom: 96 },
      spriteVisible: true,
      menuTextVisible: true,
      menuHighlightVisible: false,
    });
    expect(factorySwapPlayerReturnMonPicVisual(1)).toMatchObject({
      window: { top: 36, bottom: 92 },
      spriteVisible: true,
      menuTextVisible: false,
      menuHighlightVisible: true,
    });
    expect(factorySwapPlayerReturnMonPicVisual(2)).toMatchObject({
      window: { top: 40, bottom: 88 },
      spriteVisible: false,
      menuHighlightVisible: false,
    });
    expect(factorySwapPlayerReturnMonPicVisual(7).window)
      .toEqual({ top: 60, bottom: 68 });
    expect(factorySwapPlayerReturnMonPicVisual(8).window)
      .toEqual({ top: 64, bottom: 65 });
    expect(factorySwapPlayerReturnMonPicVisual(9).window).toBeNull();
    expect(factorySwapPlayerReturnMonPicVisual(19).flashWidth).toBe(1);
    expect(factorySwapPlayerReturnMonPicVisual(20).flashWidth).toBe(0);

    expect(factorySwapPlayerReturnCancelButtonX(19)).toBe(240);
    expect(factorySwapPlayerReturnCancelButtonX(20)).toBe(240);
    expect(factorySwapPlayerReturnCancelButtonX(21)).toBe(234);
    expect(factorySwapPlayerReturnCancelButtonX(27)).toBe(198);
    expect(factorySwapPlayerReturnCancelButtonX(28)).toBe(192);

    expect(factorySwapPlayerReturnActionFadeY(30)).toBe(16);
    expect(factorySwapPlayerReturnActionFadeY(31)).toBe(14);
    expect(factorySwapPlayerReturnActionFadeY(32)).toBe(14);
    expect(factorySwapPlayerReturnActionFadeY(45)).toBe(0);
  });

  it("runs Swap_Task_SwitchPartyScreen into the five-action enemy HandleChooseMons boundary", () => {
    let state = createCanonicalFactorySwapPresentation();
    state = advance(state, FACTORY_SWAP_ENTRY_READY_DELAY);
    state = handleFactorySwapPresentationInput(state, "A");
    state = advance(state, 58);
    state = handleFactorySwapPresentationInput(state, "DOWN");
    state = advance(state, 2);
    state = handleFactorySwapPresentationInput(state, "A");
    expect(state).toMatchObject({
      phaseElapsed: 0,
      controller: {
        phase: "enemySwitch",
        actionsCount: 4,
        playerMonId: 0,
        inputReady: false,
      },
    });
    expect(state.controller.enemyParty.map(({ species }) => species)).toEqual([
      "GROVYLE",
      "MURKROW",
      "PIDGEOTTO",
    ]);
    const selectedBallClock = state.selectedBallClock;

    state = advance(state, 83);
    expect(state.controller.actionsCount).toBe(4);
    state = advance(state, 1);
    expect(state.controller).toMatchObject({
      phase: "enemySwitch",
      actionsCount: 5,
      cursor: 0,
      inputReady: false,
    });

    state = advance(state, 48);
    expect(state.phaseElapsed).toBe(132);
    expect(handleFactorySwapPresentationInput(state, "RIGHT")).toBe(state);
    state = advance(state, 1);
    // fla1: the handoff frame itself still ignores keys; the ROM takes the first one a frame later (A+134)
    expect(state).toMatchObject({
      phaseElapsed: 0,
      controller: {
        phase: "enemyPicker",
        actionsCount: 5,
        inputReady: false,
      },
    });
    expect(handleFactorySwapPresentationInput(state, "RIGHT")).toBe(state);
    state = advance(state, 1);
    expect(state.controller.inputReady).toBe(true);
    state = handleFactorySwapPresentationInput(state, "RIGHT");
    expect(state.controller).toMatchObject({
      cursor: 1,
      infoCursor: 0,
      displayCursor: 0,
    });
    state = advance(state, 1);
    expect(state.controller).toMatchObject({
      cursor: 1,
      infoCursor: 1,
      displayCursor: 0,
    });
    state = advance(state, 1);
    expect(state.controller.displayCursor).toBe(1);
    expect(state.selectedBallClock).toBe((selectedBallClock ?? 0) + 136);
  });

  it("gates player B/CANCEL and the quit prompt on their first source-accepted edges", () => {
    let state = createCanonicalFactorySwapPresentation();
    state = advance(state, FACTORY_SWAP_ENTRY_READY_DELAY - 1);
    expect(handleFactorySwapPresentationInput(state, "B")).toBe(state);
    state = advance(state, 1);
    state = handleFactorySwapPresentationInput(state, "B");
    expect(state).toMatchObject({
      phaseElapsed: 0,
      controller: {
        phase: "quitPrompt",
        quitReturnPhase: "playerPicker",
        inputReady: false,
      },
    });
    state = advance(state, 35);
    expect(handleFactorySwapPresentationInput(state, "A")).toBe(state);
    state = advance(state, 1);
    expect(state.controller.inputReady).toBe(true);

    let cancel = createCanonicalFactorySwapPresentation();
    cancel = advance(cancel, FACTORY_SWAP_ENTRY_READY_DELAY);
    cancel = handleFactorySwapPresentationInput(cancel, "LEFT");
    cancel = advance(cancel, 3);
    expect(cancel.controller).toMatchObject({
      cursor: 3,
      infoCursor: 3,
      displayCursor: 3,
      arrowCursor: 3,
    });
    cancel = handleFactorySwapPresentationInput(cancel, "A");
    expect(cancel.controller).toMatchObject({
      phase: "quitPrompt",
      quitReturnPhase: "playerPicker",
    });
  });

  it("gates enemy B/CANCEL through the shared prompt with the source five-frame two-button stagger", () => {
    let state = canonicalEnemyPickerReady();
    const before = structuredClone(state.controller);
    state = handleFactorySwapPresentationInput(state, "B");
    expect(state.controller).toMatchObject({
      phase: "quitPrompt",
      quitReturnPhase: "enemyPicker",
      inputReady: false,
    });
    expect(factorySwapEnemyQuitPkmnButtonX(26)).toBe(160);
    expect(factorySwapEnemyQuitPkmnButtonX(27)).toBe(166);
    expect(factorySwapEnemyQuitCancelButtonX(32)).toBe(192);
    expect(factorySwapEnemyQuitCancelButtonX(33)).toBe(198);
    state = advance(state, 41);
    expect(handleFactorySwapPresentationInput(state, "A")).toBe(state);
    state = advance(state, 1);
    expect(state.controller.inputReady).toBe(true);

    let cancel = canonicalEnemyPickerReady();
    cancel = handleFactorySwapPresentationInput(cancel, "DOWN");
    cancel = advance(cancel, 2);
    cancel = handleFactorySwapPresentationInput(cancel, "DOWN");
    cancel = advance(cancel, 2);
    expect(cancel.controller.cursor).toBe(4);
    cancel = handleFactorySwapPresentationInput(cancel, "A");
    expect(cancel.controller).toMatchObject({
      phase: "quitPrompt",
      quitReturnPhase: "enemyPicker",
    });
    expect(cancel.controller.playerParty).toEqual(before.playerParty);
    expect(cancel.controller.enemyParty).toEqual(before.enemyParty);
    expect(cancel.controller.rentalMons).toEqual(before.rentalMons);
  });

  it("returns enemy quit NO/B through two-button reconstruction and rejects the install frame", () => {
    for (const branch of ["NO", "B"] as const) {
      let state = canonicalEnemyQuitPromptReady();
      const before = structuredClone(state.controller);
      if (branch === "NO") {
        state = handleFactorySwapPresentationInput(state, "DOWN");
        state = advance(state, 19);
        state = handleFactorySwapPresentationInput(state, "A");
      } else {
        state = advance(state, 20);
        state = handleFactorySwapPresentationInput(state, "B");
      }
      expect(state.controller).toMatchObject({
        phase: "quitReturn",
        quitReturnPhase: "enemyPicker",
        inputReady: false,
      });
      expect(factorySwapEnemyQuitReturnPkmnButtonX(1)).toBe(240);
      expect(factorySwapEnemyQuitReturnPkmnButtonX(3)).toBe(240);
      expect(factorySwapEnemyQuitReturnPkmnButtonX(4)).toBe(234);
      expect(factorySwapEnemyQuitReturnCancelButtonX(14)).toBe(240);
      expect(factorySwapEnemyQuitReturnCancelButtonX(15)).toBe(234);
      expect(factorySwapEnemyQuitReturnActionFadeY(24)).toBe(16);

      state = advance(state, 48);
      expect(handleFactorySwapPresentationInput(state, "RIGHT")).toBe(state);
      state = advance(state, 1);
      expect(state.controller).toMatchObject({
        phase: "enemyPicker",
        inputReady: true,
        cursor: 0,
        actionsCount: 5,
        result: null,
        mutationCommitted: false,
      });
      state = handleFactorySwapPresentationInput(state, "RIGHT");
      expect(state.controller.cursor).toBe(1);
      expect(state.controller.playerParty).toEqual(before.playerParty);
      expect(state.controller.enemyParty).toEqual(before.enemyParty);
      expect(state.controller.rentalMons).toEqual(before.rentalMons);
      expect(factorySwapRoundDecision(state.controller)).toBeNull();
    }
  });

  it("enemy default-YES quit preserves identities and returns TRUE at the shared field handoff", () => {
    let state = canonicalEnemyQuitPromptReady();
    const before = structuredClone(state.controller);
    state = handleFactorySwapPresentationInput(state, "A");
    expect(state.controller.phase).toBe("quitExit");
    state = advance(state, 22);
    expect(state).toMatchObject({
      fieldHandoff: "CB2_ReturnToFieldContinueScript",
      controller: {
        phase: "complete",
        scriptResult: true,
        result: "keptParty",
        mutationCommitted: false,
      },
    });
    expect(state.controller.playerParty).toEqual(before.playerParty);
    expect(state.controller.enemyParty).toEqual(before.enemyParty);
    expect(state.controller.rentalMons).toEqual(before.rentalMons);
    expect(factorySwapRoundDecision(state.controller)).toEqual({ type: "decline" });
  });

  it("keeps party/rentals immutable through default-YES quit and hands off with TRUE", () => {
    let state = canonicalQuitPromptReady();
    const partyBefore = structuredClone(state.controller.playerParty);
    const rentalsBefore = structuredClone(state.controller.rentalMons);
    state = handleFactorySwapPresentationInput(state, "A");
    expect(state).toMatchObject({
      phaseElapsed: 0,
      controller: {
        phase: "quitExit",
        scriptResult: null,
        mutationCommitted: false,
        result: null,
      },
      fieldHandoff: null,
    });
    expect(state.controller.playerParty).toEqual(partyBefore);
    expect(state.controller.rentalMons).toEqual(rentalsBefore);
    expect(factorySwapRoundDecision(state.controller)).toBeNull();

    state = advance(state, 1);
    expect(state.controller).toMatchObject({
      phase: "quitExit",
      scriptResult: true,
      mutationCommitted: false,
      result: "keptParty",
    });
    state = advance(state, 20);
    expect(state.fieldHandoff).toBeNull();
    state = advance(state, 1);
    expect(state).toMatchObject({
      phaseElapsed: 22,
      controller: {
        phase: "complete",
        scriptResult: true,
        mutationCommitted: false,
        result: "keptParty",
      },
      fieldHandoff: "CB2_ReturnToFieldContinueScript",
    });
    expect(state.controller.playerParty).toEqual(partyBefore);
    expect(state.controller.rentalMons).toEqual(rentalsBefore);
    expect(factorySwapRoundDecision(state.controller)).toEqual({ type: "decline" });
  });

  it.each([
    ["A on NO", "NO"],
    ["B", "B"],
  ] as const)(
    "quit %s returns without mutation and requires a fresh picker edge",
    (_label, branch) => {
      let state = canonicalQuitPromptReady();
      const partyBefore = structuredClone(state.controller.playerParty);
      const rentalsBefore = structuredClone(state.controller.rentalMons);
      if (branch === "NO") {
        state = handleFactorySwapPresentationInput(state, "DOWN");
        state = advance(state, 19);
        state = handleFactorySwapPresentationInput(state, "A");
      } else {
        state = advance(state, 20);
        state = handleFactorySwapPresentationInput(state, "B");
      }
      expect(state.controller).toMatchObject({
        phase: "quitReturn",
        inputReady: false,
        mutationCommitted: false,
        result: null,
      });
      expect(state.controller.playerParty).toEqual(partyBefore);
      expect(state.controller.rentalMons).toEqual(rentalsBefore);

      state = advance(state, 37);
      expect(handleFactorySwapPresentationInput(state, "RIGHT")).toBe(state);
      state = advance(state, 1);
      expect(state.controller).toMatchObject({
        phase: "playerPicker",
        inputReady: true,
        quitReturnPhase: null,
        mutationCommitted: false,
        result: null,
      });
      expect(state.controller.playerParty).toEqual(partyBefore);
      expect(state.controller.rentalMons).toEqual(rentalsBefore);
      state = handleFactorySwapPresentationInput(state, "RIGHT");
      expect(state.controller.cursor).toBe(1);
    },
  );

  it("rejects the adjacent early enemy A, accepts the first picker A, and gates the GROVYLE prompt through HandleYesNo", () => {
    let state = createCanonicalFactorySwapPresentation();
    state = advance(state, FACTORY_SWAP_ENTRY_READY_DELAY);
    state = handleFactorySwapPresentationInput(state, "A");
    state = advance(state, 58);
    state = handleFactorySwapPresentationInput(state, "DOWN");
    state = advance(state, 2);
    state = handleFactorySwapPresentationInput(state, "A");

    state = advance(state, 132);
    expect(state).toMatchObject({
      phaseElapsed: 132,
      controller: { phase: "enemySwitch", inputReady: false },
    });
    expect(handleFactorySwapPresentationInput(state, "A")).toBe(state);

    state = advance(state, 1);
    expect(state.controller).toMatchObject({ phase: "enemyPicker", inputReady: false, cursor: 0 });
    expect(handleFactorySwapPresentationInput(state, "A")).toBe(state);
    state = advance(state, 1);
    expect(state.controller).toMatchObject({
      phase: "enemyPicker",
      inputReady: true,
      cursor: 0,
    });
    state = handleFactorySwapPresentationInput(state, "A");
    expect(state).toMatchObject({
      phaseElapsed: 0,
      controller: {
        phase: "acceptPrompt",
        enemyMonId: 0,
        yesNoCursor: 0,
        inputReady: false,
      },
      speciesNameFade: { active: false },
    });
    expect(state.controller.enemyParty[0].species).toBe("GROVYLE");

    state = advance(state, 63);
    expect(state.controller.inputReady).toBe(false);
    expect(handleFactorySwapPresentationInput(state, "A")).toBe(state);
    state = advance(state, 1);
    expect(state).toMatchObject({
      phaseElapsed: 64,
      controller: { phase: "acceptPrompt", inputReady: true },
    });
  });

  it("pins the source transition-out slides and GROVYLE OpenMonPic boundary phase-relatively", () => {
    expect(factorySwapAcceptPkmnButtonX(26)).toBe(160);
    expect(factorySwapAcceptPkmnButtonX(27)).toBe(166);
    expect(factorySwapAcceptPkmnButtonX(40)).toBe(240);
    expect(factorySwapAcceptCancelButtonX(32)).toBe(192);
    expect(factorySwapAcceptCancelButtonX(33)).toBe(198);
    expect(factorySwapAcceptCancelButtonX(40)).toBe(240);
    expect(factorySwapAcceptMonPicVisual(41).flashWidth).toBe(0);
    expect(factorySwapAcceptMonPicVisual(42)).toMatchObject({
      flashWidth: 1,
      flashBlended: true,
    });
    expect(factorySwapAcceptMonPicVisual(44).flashWidth).toBe(4);
    expect(factorySwapAcceptMonPicVisual(55).window).toEqual({
      top: 60,
      bottom: 69,
    });
    expect(factorySwapAcceptMonPicVisual(64)).toMatchObject({
      window: { top: 32, bottom: 96 },
      spriteVisible: true,
    });
    expect(factorySwapAcceptSpeciesRenderCoeff(0, 6)).toBe(15);
    expect(factorySwapAcceptSpeciesRenderCoeff(1, 6)).toBe(6);
    expect(factorySwapAcceptYesNoVisual(63)).toEqual({
      textVisible: false,
      highlightVisible: false,
    });
    expect(factorySwapAcceptYesNoVisual(64)).toEqual({
      textVisible: true,
      highlightVisible: false,
    });
    expect(factorySwapAcceptYesNoVisual(65)).toEqual({
      textVisible: true,
      highlightVisible: true,
    });
  });

  it("rejects duplicate species through the direct picture/message task and rebuilds a fresh enemy picker", () => {
    let state = createCanonicalFactorySwapPresentation();
    state = advance(state, FACTORY_SWAP_ENTRY_READY_DELAY);
    state = handleFactorySwapPresentationInput(state, "A");
    state = advance(state, 58);
    state = handleFactorySwapPresentationInput(state, "DOWN");
    state = handleFactorySwapPresentationInput(state, "A");
    state = advance(state, 134);
    state = {
      ...state,
      loadedDisplaySpecies: state.controller.enemyParty[0].species,
      controller: {
        ...state.controller,
        enemyParty: [
          { ...state.controller.enemyParty[0], species: "MAGBY" },
          state.controller.enemyParty[1],
          state.controller.enemyParty[2],
        ],
      },
    };
    const before = structuredClone(state.controller);
    state = handleFactorySwapPresentationInput(state, "A");
    expect(state.loadedDisplaySpecies).toBe("GROVYLE");
    expect(state.controller).toMatchObject({
      phase: "duplicateSpecies",
      inputReady: false,
      enemyMonId: null,
      scriptResult: null,
      mutationCommitted: false,
      result: null,
    });
    expect(
      Array.from(
        { length: 12 },
        (_, index) => factorySwapDuplicateMonPicVisual(index + 2).flashWidth,
      ),
    ).toEqual([1, 1, 4, 4, 8, 8, 16, 16, 32, 32, 64, 64]);
    expect(
      Array.from(
        { length: 8 },
        (_, index) => factorySwapDuplicateMonPicVisual(index + 14).window,
      ),
    ).toEqual([
      { top: 64, bottom: 65 },
      { top: 60, bottom: 69 },
      { top: 56, bottom: 73 },
      { top: 52, bottom: 77 },
      { top: 44, bottom: 85 },
      { top: 40, bottom: 89 },
      { top: 40, bottom: 89 },
      { top: 32, bottom: 96 },
    ]);
    expect(factorySwapDuplicateMonPicVisual(23)).toMatchObject({
      window: { top: 32, bottom: 96 },
      spriteVisible: false,
      menuTextVisible: false,
      menuHighlightVisible: false,
    });
    expect(factorySwapDuplicateMonPicVisual(24).spriteVisible).toBe(true);
    state = advance(state, 23);
    expect(state.loadedDisplaySpecies).toBe("GROVYLE");
    expect(handleFactorySwapPresentationInput(state, "B")).toBe(state);
    state = advance(state, 1);
    state = handleFactorySwapPresentationInput(state, "B");
    expect(state.controller.phase).toBe("duplicateReturn");
    expect(factorySwapDuplicateReturnMonPicVisual(1)).toMatchObject({
      window: { top: 32, bottom: 96 },
      spriteVisible: true,
      menuTextVisible: false,
      menuHighlightVisible: false,
    });
    expect(factorySwapDuplicateReturnMonPicVisual(21).window).toBeNull();
    state = advance(state, 22);
    expect(state.loadedDisplaySpecies).toBe("GROVYLE");
    expect(handleFactorySwapPresentationInput(state, "RIGHT")).toBe(state);
    state = advance(state, 1);
    expect(state.controller).toMatchObject({ phase: "enemyPicker", inputReady: false, cursor: 0 });
    expect(handleFactorySwapPresentationInput(state, "RIGHT")).toBe(state);
    state = advance(state, 1);
    expect(state.controller.inputReady).toBe(true);
    state = handleFactorySwapPresentationInput(state, "RIGHT");
    expect(state.controller.cursor).toBe(1);
    expect(state.controller.playerParty).toEqual(before.playerParty);
    expect(state.controller.rentalMons).toEqual(before.rentalMons);
    expect(state.controller.scriptResult).toBeNull();
    expect(state.controller.mutationCommitted).toBe(false);
    expect(factorySwapRoundDecision(state.controller)).toBeNull();
  });

  it("runs default YES through the source-owned accept/exit boundaries without early mutation", () => {
    let state = createCanonicalFactorySwapPresentation();
    state = advance(state, FACTORY_SWAP_ENTRY_READY_DELAY);
    state = handleFactorySwapPresentationInput(state, "A");
    state = advance(state, 58);
    state = handleFactorySwapPresentationInput(state, "DOWN");
    state = advance(state, 2);
    state = handleFactorySwapPresentationInput(state, "A");
    state = advance(state, 134);
    state = handleFactorySwapPresentationInput(state, "A");
    state = advance(state, 63);

    const early = handleFactorySwapPresentationInput(state, "A");
    expect(early).toBe(state);
    expect(state.controller.playerParty[0].species).toBe("ONIX");

    state = advance(state, 1);
    state = handleFactorySwapPresentationInput(state, "A");
    expect(state).toMatchObject({
      phaseElapsed: 0,
      controller: {
        phase: "acceptExit",
        playerMonId: 0,
        enemyMonId: 0,
        scriptResult: null,
        mutationCommitted: false,
        result: null,
      },
      fieldHandoff: null,
    });
    expect(factorySwapAcceptExitMechanism(0))
      .toBe("Swap_HandleAcceptMonResponse");
    expect(state.controller.playerParty[0].species).toBe("ONIX");
    expect(factorySwapRoundDecision(state.controller)).toBeNull();

    state = advance(state, 19);
    expect(state.controller).toMatchObject({
      scriptResult: null,
      mutationCommitted: false,
      result: null,
    });
    expect(state.controller.playerParty[0].species).toBe("ONIX");

    state = advance(state, 1);
    expect(state.phaseElapsed).toBe(20);
    expect(state.controller).toMatchObject({
      scriptResult: false,
      mutationCommitted: false,
      result: null,
    });
    expect(state.controller.playerParty[0].species).toBe("ONIX");

    state = advance(state, 1);
    expect(state.phaseElapsed).toBe(21);
    expect(state.controller).toMatchObject({
      phase: "acceptExit",
      scriptResult: false,
      mutationCommitted: true,
      result: "accepted",
    });
    expect(state.controller.playerParty[0]).toMatchObject({
      id: "grovyle",
      species: "GROVYLE",
      personality: 1094072807,
      friendship: 0,
    });
    expect(state.controller.rentalMons[0]).toMatchObject({
      monId: 188,
      personality: 1094072807,
      ivs: 3,
      abilityNum: 0,
    });
    expect(factorySwapRoundDecision(state.controller)).toEqual({
      type: "accept",
      playerPartyIndex: 0,
      opponentPartyIndex: 0,
    });

    state = advance(state, 19);
    expect(state).toMatchObject({
      phaseElapsed: 40,
      controller: { phase: "acceptExit" },
      fieldHandoff: null,
    });
    state = advance(state, 1);
    expect(state).toMatchObject({
      phaseElapsed: 41,
      controller: { phase: "complete", result: "accepted" },
      fieldHandoff: "CB2_ReturnToFieldContinueScript",
    });
    expect(factorySwapAcceptExitMechanism(41))
      .toBe("CB2_ReturnToFieldContinueScript");
  });

  it.each([
    ["A on NO", "NO"],
    ["B", "B"],
  ] as const)(
    "%s returns at response +67 with identity preserved and a fresh input gate",
    (_label, branch) => {
      let state = canonicalAcceptPromptReady();
      const playerBefore = structuredClone(state.controller.playerParty);
      const rentalsBefore = structuredClone(state.controller.rentalMons);
      if (branch === "NO") {
        state = handleFactorySwapPresentationInput(state, "DOWN");
        state = advance(state, 19);
        state = handleFactorySwapPresentationInput(state, "A");
      } else {
        state = advance(state, 20);
        state = handleFactorySwapPresentationInput(state, "B");
      }
      expect(state).toMatchObject({
        phaseElapsed: 0,
        controller: {
          phase: "acceptReturn",
          inputReady: false,
          playerMonId: 0,
          enemyMonId: 0,
          mutationCommitted: false,
          result: null,
        },
        fieldHandoff: null,
      });
      expect(state.controller.playerParty).toEqual(playerBefore);
      expect(state.controller.rentalMons).toEqual(rentalsBefore);
      expect(factorySwapRoundDecision(state.controller)).toBeNull();

      state = advance(state, 66);
      expect(state.controller.phase).toBe("acceptReturn");
      expect(state.controller.inputReady).toBe(false);
      expect(handleFactorySwapPresentationInput(state, "RIGHT")).toBe(state);
      expect(factorySwapAcceptReturnMechanism(66))
        .toBe("Swap_Task_ScreenInfoTransitionIn");

      state = advance(state, 1);
      expect(state.controller).toMatchObject({ phase: "enemyPicker", inputReady: false });
      expect(handleFactorySwapPresentationInput(state, "RIGHT")).toBe(state);
      state = advance(state, 1);
      expect(state).toMatchObject({
        controller: {
          phase: "enemyPicker",
          inputReady: true,
          cursor: 0,
          playerMonId: 0,
          enemyMonId: 0,
          mutationCommitted: false,
          result: null,
        },
        fieldHandoff: null,
      });
      expect(state.controller.playerParty).toEqual(playerBefore);
      expect(state.controller.rentalMons).toEqual(rentalsBefore);
      expect(factorySwapRoundDecision(state.controller)).toBeNull();
      const moved = handleFactorySwapPresentationInput(state, "RIGHT");
      expect(moved.controller.cursor).toBe(1);
    },
  );

  it("pins the NO/B close and two-button transition clocks to the response edge", () => {
    expect(factorySwapAcceptReturnMechanism(0))
      .toBe("Swap_HandleAcceptMonResponse");
    expect(factorySwapAcceptReturnMechanism(1)).toBe("Task_CloseMonPic");
    expect(factorySwapAcceptReturnMechanism(20)).toBe("SpriteCB_CloseMonPic");
    expect(factorySwapAcceptReturnMechanism(21))
      .toBe("Swap_Task_ScreenInfoTransitionIn");
    expect(factorySwapAcceptReturnMechanism(67))
      .toBe("Swap_Task_HandleChooseMons");
    expect(factorySwapAcceptReturnPkmnButtonX(21)).toBe(240);
    expect(factorySwapAcceptReturnPkmnButtonX(22)).toBe(234);
    expect(factorySwapAcceptReturnCancelButtonX(32)).toBe(240);
    expect(factorySwapAcceptReturnCancelButtonX(33)).toBe(234);
    expect(factorySwapAcceptReturnActionFadeY(42)).toBe(16);
    expect(factorySwapAcceptReturnActionFadeY(43)).toBe(14);
  });

  it("pins the accepted mon-picture close and exit fade to the response edge", () => {
    expect(factorySwapAcceptExitMonPicVisual(0)).toMatchObject({
      window: { top: 32, bottom: 96 },
      spriteVisible: true,
    });
    expect(factorySwapAcceptExitMonPicVisual(1)).toMatchObject({
      window: { top: 32, bottom: 96 },
      spriteVisible: true,
    });
    expect(factorySwapAcceptExitMonPicVisual(2).window)
      .toEqual({ top: 36, bottom: 92 });
    expect(factorySwapAcceptExitMonPicVisual(20).flashWidth).toBe(1);
    expect(factorySwapAcceptExitMonPicVisual(21).flashWidth).toBe(0);
    expect(factorySwapAcceptExitMechanism(1)).toBe("Swap_Task_Exit");
    expect(factorySwapAcceptExitMechanism(40)).toBe("Swap_Task_Exit");
    expect(factorySwapAcceptExitBgFadeY(24)).toBe(0);
    expect(factorySwapAcceptExitObjFadeY(25)).toBe(0);
    expect(factorySwapAcceptExitBgFadeY(25)).toBe(2);
    expect(factorySwapAcceptExitBgFadeY(39)).toBe(16);
    expect(factorySwapAcceptExitObjFadeY(40)).toBe(16);
  });

  it("pins the source-named enemy switch callbacks, independent ball cycles, and two-button transition", () => {
    expect(factorySwapEnemySwitchMechanism(0)).toBe("Task_CloseMonPic");
    expect(factorySwapEnemySwitchMechanism(8)).toBe("SpriteCB_CloseMonPic");
    expect(factorySwapEnemySwitchMechanism(19))
      .toBe("Swap_Task_SwitchPartyScreen");
    expect(factorySwapEnemySwitchMechanism(85))
      .toBe("Swap_Task_ScreenInfoTransitionIn");
    expect(factorySwapEnemySwitchMechanism(133))
      .toBe("Swap_Task_HandleChooseMons");

    expect(factorySwapEnemyBallCycleVisuals(23)).toEqual([
      { centerX: 72, cycledToEnemy: false },
      { centerX: 120, cycledToEnemy: false },
      { centerX: 168, cycledToEnemy: false },
    ]);
    expect(factorySwapEnemyBallCycleVisuals(32)).toEqual([
      { centerX: 162, cycledToEnemy: false },
      { centerX: 210, cycledToEnemy: false },
      { centerX: -16, cycledToEnemy: true },
    ]);
    expect(factorySwapEnemyBallCycleVisuals(37).map((ball) => ball.cycledToEnemy))
      .toEqual([false, true, true]);
    expect(factorySwapEnemyBallCycleVisuals(42).map((ball) => ball.cycledToEnemy))
      .toEqual([true, true, true]);
    expect(factorySwapEnemyBallCycleVisuals(51).map((ball) => ball.centerX))
      .toEqual([72, 120, 168]);

    expect(factorySwapEnemyPkmnButtonX(87)).toBe(240);
    expect(factorySwapEnemyPkmnButtonX(88)).toBe(234);
    expect(factorySwapEnemyPkmnButtonX(101)).toBe(160);
    expect(factorySwapEnemyCancelButtonX(98)).toBe(240);
    expect(factorySwapEnemyCancelButtonX(99)).toBe(234);
    expect(factorySwapEnemyCancelButtonX(106)).toBe(192);
    expect(factorySwapEnemyActionFadeY(108)).toBe(16);
    expect(factorySwapEnemyActionFadeY(109)).toBe(14);
    expect(factorySwapEnemyActionFadeY(123)).toBe(0);
  });

  it("returns enemy PKMN FOR SWAP to four player actions with an install-frame input rejection", () => {
    let state = canonicalEnemyPickerReady();
    const playerBefore = structuredClone(state.controller.playerParty);
    const enemyBefore = structuredClone(state.controller.enemyParty);
    const rentalsBefore = structuredClone(state.controller.rentalMons);

    state = handleFactorySwapPresentationInput(state, "DOWN");
    expect(state.controller).toMatchObject({
      phase: "enemyPicker",
      cursor: 3,
      infoCursor: 0,
      displayCursor: 0,
      actionsCount: 5,
    });
    state = advance(state, 1);
    state = handleFactorySwapPresentationInput(state, "A");
    expect(state).toMatchObject({
      phaseElapsed: 0,
      controller: {
        phase: "playerSwitch",
        cursor: 3,
        actionsCount: 5,
        inputReady: false,
      },
    });

    state = advance(state, 38);
    expect(factorySwapPlayerSwitchMechanism(state.phaseElapsed))
      .toBe("Swap_Task_ScreenInfoTransitionOut");
    state = advance(state, 1);
    expect(factorySwapPlayerSwitchMechanism(state.phaseElapsed))
      .toBe("Swap_Task_SwitchPartyScreen");
    state = advance(state, 32);
    expect(state).toMatchObject({
      phaseElapsed: 71,
      controller: {
        phase: "playerSwitch",
        cursor: 0,
        infoCursor: 0,
        displayCursor: 0,
        arrowCursor: 0,
        actionsCount: 4,
        inputReady: false,
      },
    });
    expect(factorySwapPlayerSwitchMechanism(71))
      .toBe("Swap_Task_SwitchPartyScreen");
    expect(factorySwapPlayerSwitchMechanism(72))
      .toBe("Swap_Task_ScreenInfoTransitionIn");

    state = advance(state, 37);
    expect(state.phaseElapsed).toBe(108);
    expect(handleFactorySwapPresentationInput(state, "RIGHT")).toBe(state);
    state = advance(state, 1);
    expect(state).toMatchObject({
      phaseElapsed: 0,
      controller: {
        phase: "playerPicker",
        actionsCount: 4,
        cursor: 0,
        inputReady: false,
        playerSwitchCompleted: true,
      },
    });
    expect(handleFactorySwapPresentationInput(state, "RIGHT")).toBe(state);
    state = advance(state, 1);
    expect(state.controller).toMatchObject({
      phase: "playerPicker",
      actionsCount: 4,
      cursor: 0,
      inputReady: true,
    });
    state = handleFactorySwapPresentationInput(state, "RIGHT");
    expect(state.controller).toMatchObject({
      cursor: 1,
      infoCursor: 0,
      displayCursor: 0,
      arrowCursor: 0,
    });

    expect(state.controller.playerParty).toEqual(playerBefore);
    expect(state.controller.enemyParty).toEqual(enemyBefore);
    expect(state.controller.rentalMons).toEqual(rentalsBefore);
    expect(state.controller.enemyMonId).toBeNull();
    expect(state.controller.mutationCommitted).toBe(false);
    expect(factorySwapRoundDecision(state.controller)).toBeNull();
  });

  it("pins enemy-to-player cycle and staggered action chrome boundaries", () => {
    expect(factorySwapPlayerSwitchBallCycleVisuals(44)).toEqual([
      { centerX: 72, cycledToEnemy: false },
      { centerX: 120, cycledToEnemy: false },
      { centerX: 168, cycledToEnemy: false },
    ]);
    expect(factorySwapPlayerSwitchBallCycleVisuals(63).map((ball) =>
      ball.cycledToEnemy
    )).toEqual([true, true, true]);
    expect(factorySwapPlayerSwitchBallCycleVisuals(71).map((ball) =>
      ball.centerX
    )).toEqual([64, 114, 164]);
    expect(factorySwapPlayerSwitchBallCycleVisuals(72).map((ball) =>
      ball.centerX
    )).toEqual([72, 120, 168]);
    expect(factorySwapAcceptPkmnButtonX(26)).toBe(160);
    expect(factorySwapAcceptPkmnButtonX(27)).toBe(166);
    expect(factorySwapAcceptCancelButtonX(32)).toBe(192);
    expect(factorySwapAcceptCancelButtonX(33)).toBe(198);
    expect(factorySwapPlayerSwitchCancelButtonX(74)).toBe(240);
    expect(factorySwapPlayerSwitchCancelButtonX(75)).toBe(234);
    expect(factorySwapPlayerSwitchCancelButtonX(82)).toBe(192);
    expect(factorySwapPlayerSwitchActionFadeY(84)).toBe(16);
    expect(factorySwapPlayerSwitchActionFadeY(85)).toBe(14);
    expect(factorySwapPlayerSwitchActionFadeY(99)).toBe(0);
    expect(factorySwapPlayerSwitchBallTiles(54)).toEqual([0, 0, 16]);
    expect(factorySwapPlayerSwitchBallTiles(61)).toEqual([0, 16, 32]);
    expect(factorySwapPlayerSwitchBallTiles(77)).toEqual([0, 16, 32]);
    expect(factorySwapPlayerSwitchBallTiles(95)).toEqual([16, 0, 0]);
    expect(factorySwapPlayerSwitchBallTiles(103)).toEqual([32, 0, 0]);
  });

  it("ISSUES #96(a): gates slot 0's quit-return display stall on phase, slot, and the ball's own hasRested latch", () => {
    // The "Quit swapping?" popup's close (quitReturn), slot 0, post-latch: active.
    expect(isFactorySwapQuitReturnSlot0StallActive(0, "quitReturn", true)).toBe(true);
    // Same phase and slot, but before slot 0's own first rest completes: inactive.
    expect(isFactorySwapQuitReturnSlot0StallActive(0, "quitReturn", false)).toBe(false);
    // Slots 1/2 never stall, even post-latch during quitReturn.
    expect(isFactorySwapQuitReturnSlot0StallActive(1, "quitReturn", true)).toBe(false);
    expect(isFactorySwapQuitReturnSlot0StallActive(2, "quitReturn", true)).toBe(false);
    // The popup itself being shown (quitPrompt) is not the gate - only its close is.
    expect(isFactorySwapQuitReturnSlot0StallActive(0, "quitPrompt", true)).toBe(false);
    // Ordinary picker ticks, well outside the quit flow: inactive.
    expect(isFactorySwapQuitReturnSlot0StallActive(0, "playerPicker", true)).toBe(false);
    expect(isFactorySwapQuitReturnSlot0StallActive(0, "enemyPicker", true)).toBe(false);
  });

  it("ISSUES #96(b): enemySwitch balls keep rolling until their own cycledToEnemy wrap, not the blanket phase exclusion", () => {
    let state = createCanonicalFactorySwapPresentation();
    state = advance(state, FACTORY_SWAP_ENTRY_READY_DELAY);
    state = handleFactorySwapPresentationInput(state, "A");
    state = advance(state, 58);
    state = handleFactorySwapPresentationInput(state, "DOWN");
    state = advance(state, 2);
    state = handleFactorySwapPresentationInput(state, "A");
    expect(state.controller.phase).toBe("enemySwitch");
    expect(state.phaseElapsed).toBe(0);

    let rngValue = 0;
    const animsByTick: FactorySwapPresentationState["ballAnims"][] = [];
    const cycledByTick: boolean[][] = [];
    for (let tick = 1; tick <= 40; tick += 1) {
      const advanced = advanceFactorySwapPresentation(state, rngValue);
      state = advanced.presentation;
      rngValue = advanced.rngValue;
      animsByTick.push(state.ballAnims);
      cycledByTick.push(
        factorySwapEnemyBallCycleVisuals(state.phaseElapsed).map(
          (ball) => ball.cycledToEnemy,
        ),
      );
    }

    // Balls wrap right-to-left (index 2 first, per
    // factorySwapEnemyBallCycleVisuals), each at its own tick - verify all
    // three independently, no hardcoded phaseElapsed thresholds. A ball that
    // never wraps in this window (index 0) must still be rolling throughout;
    // one that does wrap (indices 1/2) must roll right up to its own wrap
    // tick and then freeze dead - exactly the per-ball eligibility this fix
    // replaces the old blanket phase exclusion with.
    const lastTick = animsByTick.length - 1;
    let sawAWrap = false;
    for (const ballIndex of [0, 1, 2] as const) {
      const wrapTick = cycledByTick.findIndex((row) => row[ballIndex]);
      if (wrapTick === -1) {
        expect(animsByTick[lastTick]![ballIndex])
          .not.toEqual(animsByTick[0]![ballIndex]);
        continue;
      }
      sawAWrap = true;
      expect(wrapTick).toBeGreaterThan(0);
      expect(animsByTick[wrapTick - 1]![ballIndex])
        .not.toEqual(animsByTick[0]![ballIndex]);
      const frozen = animsByTick[wrapTick]![ballIndex];
      for (let i = wrapTick + 1; i <= lastTick; i += 1) {
        expect(animsByTick[i]![ballIndex]).toEqual(frozen);
      }
    }
    expect(sawAWrap).toBe(true);
  });

  it("ISSUES #96(b): mid-transition ball rolls consume Random() in sprite/OAM index order (0, 1, 2)", () => {
    let state = createCanonicalFactorySwapPresentation();
    state = advance(state, FACTORY_SWAP_ENTRY_READY_DELAY);
    state = handleFactorySwapPresentationInput(state, "A");
    state = advance(state, 58);
    state = handleFactorySwapPresentationInput(state, "DOWN");
    state = advance(state, 2);
    state = handleFactorySwapPresentationInput(state, "A");
    expect(state.controller.phase).toBe("enemySwitch");
    expect(state.phaseElapsed).toBe(0);
    expect(
      factorySwapEnemyBallCycleVisuals(1).every((ball) => !ball.cycledToEnemy),
    ).toBe(true);

    // Force all three balls to a guaranteed roll this tick (resting, timer
    // 1) so all three are simultaneously eligible - the only way to observe
    // consumption ORDER rather than just which balls draw at all.
    const rollReady: BallAnimState = {
      phase: "resting",
      timer: 1,
      cmdIndex: 0,
      pendingRest: 0,
      displayTile: 0,
      tileHistory: [],
      hasRested: true,
    };
    const primed: FactorySwapPresentationState = {
      ...state,
      ballAnims: [rollReady, rollReady, rollReady],
    };

    const inputRng = 0x12345678;
    const result = advanceFactorySwapPresentation(primed, inputRng);

    const rng0 = advanceRngValue(inputRng);
    const rng1 = advanceRngValue(rng0);
    const rng2 = advanceRngValue(rng1);
    const pendingRestFor = (rng: number) =>
      ((rng >>> 16) & 0xffff) % 5 === 0 ? 32 : 0;

    expect(result.presentation.ballAnims[0]!.pendingRest)
      .toBe(pendingRestFor(rng0));
    expect(result.presentation.ballAnims[1]!.pendingRest)
      .toBe(pendingRestFor(rng1));
    expect(result.presentation.ballAnims[2]!.pendingRest)
      .toBe(pendingRestFor(rng2));
    expect(result.rngValue >>> 0).toBe(rng2 >>> 0);
  });
});
