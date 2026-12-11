import { describe, expect, it } from "vitest";
import {
  INITIAL_BATTLE_SCENE_STATE,
  TURN17_LOSS_INPUT_READY_DELAY,
  turn17LossDismissEligible,
} from "../src/engine/battleScene.ts";
import {
  BATTLE_IN_BATTLE_FIRST_ELAPSED,
  createInitialState,
  render,
  tick,
  type EngineState,
} from "../src/engine/core.ts";
import type { BattleParty } from "../src/engine/battleScenario.ts";
import { getFactoryOpponentCommentary } from "../src/engine/factoryCommentary.ts";
import { generateFactoryOpponent } from "../src/engine/factoryOpponentGeneration.ts";
import { advanceRngValue } from "../src/engine/rng.ts";
import {
  advanceRoundController,
  completeBattlePresentation,
  createGeneratedFactoryRoundController,
  resolveRoundBattle,
} from "../src/engine/roundController.ts";
import {
  createBattleTerminalResolutionPresentation,
  storeBattleTerminalPresentationDismiss,
} from "../src/engine/battleResolutionPresentation.ts";
import type { BattleResolutionPresentationRenderView } from "../src/engine/battleResolutionPresentationRender.ts";
import {
  BATTLE_2_SCENE_HANDOFF_ELAPSED,
  INITIAL_BATTLE_2_ROOM_STATE,
  JENSON_MSGBOX_LINE1,
  JENSON_MSGBOX_LINE2,
  MSGBOX_APPEAR_ELAPSED,
  WARP_FADE_TO_ROOM_ELAPSED,
  battleRoomQuote,
  battleRoomQuoteInputReady,
  msgboxPrintCompleteElapsed,
  opponentSetupExtraRngSteps,
} from "../src/engine/battleRoom.ts";
import {
  MESSAGE_CLOSING_TICKS,
  WALK_TICKS,
  walkVisual,
} from "../src/engine/prebattleRoom.ts";
import {
  advancePostwin,
  acceptPostwinContinuation,
  acceptPostwinDialoguePage,
  acceptPostwinHealDismiss,
  acceptPostwinSwapDecline,
  acceptPostwinRightThisWayDismiss,
  createPostwinStateFromOpponentRentalRecords,
  createPostwinStateFromRound,
  INITIAL_POSTWIN_STATE,
  POSTWIN_BATTLE_BLACK_AGE,
  POSTWIN_BATTLE_FADE_FIRST_AGE,
  POSTWIN_BATTLE_ROOM_FADE_OUT_AGE,
  POSTWIN_BATTLE_ROOM_FIRST_AGE,
  POSTWIN_CHALLENGE_BATTLE_WRITE_AGE,
  POSTWIN_COUNTER_ROOM_FIRST_AGE,
  POSTWIN_HEAL_INPUT_READY_AGE,
  POSTWIN_HEALED_PARTY_HP,
  POSTWIN_HEAL_TEXT_SETTLED_AGE,
  POSTWIN_IN_BATTLE_CLEAR_AGE,
  POSTWIN_OPPONENT_RENTALS_WRITE_AGE,
  POSTWIN_OPPONENT_RENTAL_IDS,
  POSTWIN_PARTY_HEAL_DELAY,
  POSTWIN_NEXT_BOX_CLEAR_DELAY,
  POSTWIN_NEXT_TEXT_FIRST_DELAY,
  POSTWIN_NEXT_TEXT_SETTLED_DELAY,
  POSTWIN_NEXT_TEXT_TOTAL,
  POSTWIN_NEXT_LINE1,
  POSTWIN_NEXT_LINE2,
  POSTWIN_QUESTION_REPRINT_SETTLED_DELAY,
  postwinNextMatch,
  postwinNextLines,
  postwinNextTextTotal,
  postwinNextTextSettledDelay,
  postwinContinuationMenuVisibleDelay,
  postwinContinuationInputReadyDelay,
  POSTWIN_CONTINUATION_MENU_VISIBLE_DELAY,
  POSTWIN_CONTINUATION_INPUT_READY_DELAY,
  POSTWIN_SCOUTING_INPUT_READY_DELAYS,
  POSTWIN_SWAP_INPUT_READY_DELAY,
  POSTWIN_SWAP_MENU_VISIBLE_DELAY,
  POSTWIN_RIGHT_THIS_WAY,
  POSTWIN_RIGHT_THIS_WAY_INPUT_READY_DELAY,
  POSTWIN_RIGHT_THIS_WAY_TEXT_FIRST_DELAY,
  POSTWIN_RIGHT_THIS_WAY_TEXT_SETTLED_DELAY,
  POSTWIN_SECOND_BLACK_AGE,
  postwinHealInputReady,
  postwinHealVisibleChars,
  postwinContinuationInputReady,
  postwinDialogueInputReady,
  postwinDialogueVisibleChars,
  postwinNextVisibleChars,
  postwinPhase,
  postwinRightThisWayInputReady,
  postwinRightThisWayVisibleChars,
  postwinRngSteps,
  movePostwinSwapCursor,
  movePostwinContinuationCursor,
  movePostwinQuestionCursor,
  beginPostwinQuestion,
  acceptPostwinQuestionDismiss,
  acceptPostwinQuestionYes,
  acceptPostwinRecordedMessageDismiss,
  postwinContinuationChoiceCount,
  postwinRecordedInputReady,
  postwinReaskElapsed,
  postwinQuestionVisibleChars,
  postwinQuestionMenuReady,
  postwinQuestionReprintVisibleChars,
  postwinQuestionReprintSettled,
  postwinQuestionYesDelay,
  postwinRecordedVisibleChars,
  POSTWIN_QUESTION_MENU_READY_DELAY,
  POSTWIN_QUESTION_REPRINT_FIRST_DELAY,
  POSTWIN_RECORDED_INPUT_READY_DELAY,
  POSTWIN_QUESTION_RECORD_TEXT,
  POSTWIN_QUESTION_RETIRE_TEXT,
  POSTWIN_QUESTION_TEXT_TOTAL,
  POSTWIN_QUESTION_WINDOW_DELAYS,
  POSTWIN_QUESTION_INPUT_READY_DELAYS,
  POSTWIN_QUESTION_LAST_GLYPH_DELAY,
  POSTWIN_QUESTION_WINDOW_CLEAR_DELAY,
  POSTWIN_RECORDED_BOX_CLEAR_DELAY,
  POSTWIN_RECORDED_TEXT,
  POSTWIN_RECORDED_TEXT_TOTAL,
  POSTWIN_RECORDED_TEXT_FIRST_DELAY,
  POSTWIN_RECORDED_LAST_GLYPH_DELAY,
  POSTWIN_RETIRE_FADE_FIRST_DELAY,
  POSTWIN_RETIRE_BLACK_AGE_DELAY,
  POSTWIN_RETIRE_FADE_IN_DELAY,
  acceptPostwinCallScenePage,
  postwinCallSceneInputReady,
  postwinCallSceneVisibleChars,
  callSceneAttendantVisual,
  callSceneBoxHidden,
  CALL_SCENE_PAGE_TRANSITION_DELAY,
  CALL_SCENE_BOX_TEXTS,
  CALL_SCENE_HEAD_PROMPT_LINE1,
  CALL_SCENE_HEAD_PROMPT_LINE2,
  CALL_SCENE_HEAD_PROMPT_TOTAL,
  CALL_SCENE_TRAILING_DELAY,
  CALL_SCENE_HEAD_MENU_READY_DELAY,
  POSTWIN_BRAIN_CANT_TELL_TEXT,
  POSTWIN_BRAIN_CANT_TELL_TEXT_TOTAL,
  POSTWIN_BRAIN_CANT_TELL_INPUT_READY_DELAY,
  POSTWIN_SCOUTING_LINES,
  POSTWIN_SCOUTING_LINES_BEFORE_ROLL,
  type PostwinState,
} from "../src/engine/postwin.ts";
import walkupScript from "../src/data/gen/factory-brain-walkup-script.json" with { type: "json" };

describe("S8 Battle-1 postwin transition", () => {
  const outcomeDismiss = 10_000;

  function lossQuoteState(elapsed: number) {
    const state = createInitialState();
    const terminalResolution = storeBattleTerminalPresentationDismiss(
      storeBattleTerminalPresentationDismiss(
        createBattleTerminalResolutionPresentation({
          pendingBoundary: Object.freeze({
            kind: "terminal",
            outcome: "player-win",
          }),
          resultLines: ["Player defeated", "BUG CATCHER DESTIN!"],
          opponentLossLines: ["PLEASE I NEED", "SOME WATER"],
          confirmElapsed: 2,
          menuRedrawElapsed: 1,
        }),
        "faint",
        outcomeDismiss - 100,
      ),
      "result",
      outcomeDismiss,
    );
    return {
      ...state,
      draftScreen: {
        ...state.draftScreen,
        selectedIds: [1, 2, 3, 0, 0, 0],
      },
      rngMode: "frontierBattle" as const,
      battleScene: {
        ...INITIAL_BATTLE_SCENE_STATE,
        elapsed,
        fightSubmenu: {
          ...INITIAL_BATTLE_SCENE_STATE.fightSubmenu,
          openElapsed: 1,
          confirmElapsed: 2,
        },
        terminalResolution,
      },
    };
  }

  it("gates and stores the no-cursor loss-quote edge once, relative to the prior dismiss", () => {
    expect(turn17LossDismissEligible(
      outcomeDismiss + TURN17_LOSS_INPUT_READY_DELAY - 1,
      outcomeDismiss,
    )).toBe(false);
    expect(turn17LossDismissEligible(
      outcomeDismiss + TURN17_LOSS_INPUT_READY_DELAY,
      outcomeDismiss,
    )).toBe(true);

    const early = tick(
      lossQuoteState(outcomeDismiss + TURN17_LOSS_INPUT_READY_DELAY - 2),
      new Set(["A"]),
    );
    expect(early.postwin).toBeNull();
    expect(early.battleScene!.terminalResolution!.lossDismissElapsed).toBeNull();

    let accepted = tick(
      lossQuoteState(outcomeDismiss + TURN17_LOSS_INPUT_READY_DELAY - 1),
      new Set(["A"]),
    );
    const edge = outcomeDismiss + TURN17_LOSS_INPUT_READY_DELAY;
    expect(accepted.battleScene!.terminalResolution!.lossDismissElapsed).toBe(edge);
    expect(accepted.postwin).toEqual(INITIAL_POSTWIN_STATE);
    accepted = tick(accepted, new Set(["A"]));
    expect(accepted.battleScene!.terminalResolution!.lossDismissElapsed).toBe(edge);
  });

  it("uses the generated opponent held by the round controller for scouting", () => {
    const generated = generateFactoryOpponent({
      rngValue: 3,
      factoryWinStreak: 0,
      battleIndex: 0,
      storedTrainerIds: [],
      savedRentalSetIds: [110, 155, 140, 168, 197, 147],
      playerTrainerId: 0x1234_5678,
      battleTowerLevel50WinStreak: 0,
    });
    const battleParty = (prefix: string): BattleParty =>
      generated.party.map((member, index) => ({
        id: `${prefix}-${index}`,
        species: member.speciesName,
        maxHp: member.maxHP,
        hp: member.hp,
        status: "none" as const,
      })) as unknown as BattleParty;
    const roundController = createGeneratedFactoryRoundController({
      id: "generated-commentary-presentation",
      playerParty: battleParty("player"),
      playerRentalRecords: generated.opponents,
      opponent: {
        id: "generated-opponent",
        trainerName: generated.trainerName,
        party: battleParty("opponent"),
        rentalRecords: generated.opponents,
      },
      rngValue: generated.rngValue,
    });
    const accepted = tick({
      ...lossQuoteState(outcomeDismiss + TURN17_LOSS_INPUT_READY_DELAY - 1),
      roundController,
    }, new Set(["A"]));
    const expected = getFactoryOpponentCommentary(generated.party);
    const staged = createPostwinStateFromOpponentRentalRecords(generated.opponents);

    expect(accepted.postwin?.scoutingLines.slice(1, 3)).toEqual([
      expected.favoriteTypeLines,
      expected.battleStyleLines,
    ]);
    expect(accepted.postwin).toEqual(staged);
    expect(accepted.postwin?.scoutingLines.slice(1, 3)).not.toEqual(
      INITIAL_POSTWIN_STATE.scoutingLines.slice(1, 3),
    );
  });

  it("keeps the canonical rental-record stage equal to the frozen postwin state", () => {
    expect(createPostwinStateFromOpponentRentalRecords([
      { setId: 153, personality: 24, fixedIv: 3, abilitySlot: 0 },
      { setId: 179, personality: 19, fixedIv: 3, abilitySlot: 1 },
      { setId: 181, personality: 6, fixedIv: 3, abilitySlot: 0 },
    ])).toEqual(INITIAL_POSTWIN_STATE);
  });

  it("freezes every generated postwin row from one noncanonical typed win snapshot", () => {
    const generated = generateFactoryOpponent({
      rngValue: 3,
      factoryWinStreak: 0,
      battleIndex: 0,
      storedTrainerIds: [],
      savedRentalSetIds: [110, 155, 140, 168, 197, 147],
      playerTrainerId: 0x1234_5678,
      battleTowerLevel50WinStreak: 0,
    });
    const battleParty = (prefix: string): BattleParty =>
      generated.party.map((member, index) => ({
        id: `${prefix}-${index}`,
        species: member.speciesName,
        maxHp: member.maxHP,
        hp: member.hp,
        status: "none" as const,
      })) as unknown as BattleParty;
    let round = createGeneratedFactoryRoundController({
      id: "generated-postwin-state-only",
      playerParty: battleParty("player"),
      playerRentalRecords: generated.opponents,
      opponent: {
        id: "generated-postwin-opponent",
        trainerName: generated.trainerName,
        party: battleParty("opponent"),
        rentalRecords: generated.opponents,
      },
      rngValue: generated.rngValue,
    });
    round = completeBattlePresentation(round, {
      commandId: round.presentation!.command.commandId,
    });
    round = advanceRoundController(round);
    const terminalPlayerParty = round.rules.playerParty.map(
      (member, index) => ({
        ...member,
        hp: [11, 22, 33][index]!,
      }),
    ) as unknown as BattleParty;
    round = resolveRoundBattle(round, {
      outcome: "win",
      playerParty: terminalPlayerParty,
      opponentParty: round.rules.currentOpponent.party,
      rngValue: round.rules.rngValue,
    });
    const beforeRules = round.rules;
    const state = createPostwinStateFromRound(
      round,
      {} as unknown as BattleResolutionPresentationRenderView,
      false,
    );
    const opponentSetIds = generated.opponents.map(({ setId }) => setId);

    expect(opponentSetIds).not.toEqual(POSTWIN_OPPONENT_RENTAL_IDS);
    expect(state).toMatchObject({
      challengeBattleNum: 0,
      challengeBattleNumAfterWrite: 1,
      opponentRentalMonIds: opponentSetIds,
      opponentRentalMonIdsAfterWrite: opponentSetIds,
      playerPartyHp: [11, 22, 33],
      healedPlayerPartyHp: terminalPlayerParty.map(({ maxHp }) => maxHp),
    });
    // sct1: the next opponent is rolled at the GO ON answer, so the pages are not the beaten trainer's: not filled yet.
    expect(state.scoutingLines).toEqual(POSTWIN_SCOUTING_LINES_BEFORE_ROLL);

    let advanced = state;
    while (advanced.elapsed < POSTWIN_OPPONENT_RENTALS_WRITE_AGE) {
      advanced = advancePostwin(advanced);
    }
    expect(advanced.challengeBattleNum).toBe(1);
    expect(advanced.opponentRentalMonIds).toEqual(opponentSetIds);
    expect(round.rules).toBe(beforeRules);

    advanced = {
      ...advanced,
      healDismissElapsed: advanced.elapsed,
    };
    for (let i = 0; i < POSTWIN_PARTY_HEAL_DELAY; i += 1) {
      advanced = advancePostwin(advanced);
    }
    expect(advanced.playerPartyHp).toEqual(
      terminalPlayerParty.map(({ maxHp }) => maxHp),
    );
    expect(round.rules).toBe(beforeRules);
  });

  it("keeps every visual ownership boundary relative to the stored edge", () => {
    expect(postwinPhase(POSTWIN_BATTLE_FADE_FIRST_AGE - 1)).toBe("battleHold");
    expect(postwinPhase(POSTWIN_BATTLE_FADE_FIRST_AGE)).toBe("battleFade");
    expect(postwinPhase(POSTWIN_BATTLE_BLACK_AGE)).toBe("blackAfterBattle");
    expect(postwinPhase(POSTWIN_BATTLE_ROOM_FIRST_AGE)).toBe("battleRoom");
    expect(postwinPhase(POSTWIN_BATTLE_ROOM_FADE_OUT_AGE)).toBe("battleRoom");
    expect(postwinPhase(POSTWIN_SECOND_BLACK_AGE)).toBe("blackBeforeCounter");
    expect(postwinPhase(POSTWIN_COUNTER_ROOM_FIRST_AGE)).toBe("counterRoom");
  });

  it("clears inBattle at +43 and resumes the VBlank LCG on that same tick", () => {
    const seed = 0x823d181b;
    const state = {
      ...createInitialState(),
      rngMode: "frontierBattle" as const,
      rngValue: seed,
      battleScene: INITIAL_BATTLE_SCENE_STATE,
      postwin: {
        ...INITIAL_POSTWIN_STATE,
        elapsed: POSTWIN_IN_BATTLE_CLEAR_AGE - 1,
      },
    };
    const next = tick(state, new Set());
    expect(next.postwin!.elapsed).toBe(POSTWIN_IN_BATTLE_CLEAR_AGE);
    expect(next.rngMode).toBe("vblank");
    expect(next.battleScene).toBeNull();
    expect(next.rngValue).toBe(advanceRngValue(advanceRngValue(seed)));
    expect(postwinRngSteps(42)).toBe(0);
    expect(postwinRngSteps(43)).toBe(2);
    expect(postwinRngSteps(44)).toBe(1);
    expect(postwinRngSteps(45)).toBe(2);
    expect(postwinRngSteps(46)).toBe(3);
    expect(postwinRngSteps(105)).toBe(3);
    expect(postwinRngSteps(106)).toBe(4);
  });

  it("keeps VBlank ownership through battle setup, adds source-relative opponent draws, then freezes at CB2_InitBattleInternal", () => {
    expect(opponentSetupExtraRngSteps({ phase: "settled", elapsed: 0 })).toBe(56);
    expect(opponentSetupExtraRngSteps({ phase: "settled", elapsed: 11 })).toBe(32);
    expect(opponentSetupExtraRngSteps({ phase: "settled", elapsed: 18 })).toBe(190);
    expect(opponentSetupExtraRngSteps({ phase: "settled", elapsed: 26 })).toBe(1);
    expect(opponentSetupExtraRngSteps({ phase: "settled", elapsed: 27 })).toBe(0);

    const seed = 0x12345678;
    let state: EngineState = {
      ...createInitialState(),
      battleScene: {
        ...INITIAL_BATTLE_SCENE_STATE,
        elapsed: BATTLE_IN_BATTLE_FIRST_ELAPSED - 2,
      },
    };
    state = tick(state, new Set());
    expect(state.battleScene!.elapsed).toBe(BATTLE_IN_BATTLE_FIRST_ELAPSED - 1);
    expect(state.rngMode).toBe("vblank");
    state = { ...state, rngValue: seed };
    state = tick(state, new Set());
    expect(state.battleScene!.elapsed).toBe(BATTLE_IN_BATTLE_FIRST_ELAPSED);
    expect(state.rngValue).toBe(advanceRngValue(seed));
    expect(state.rngMode).toBe("frontierBattle");
    state = tick(state, new Set());
    expect(state.rngValue).toBe(advanceRngValue(seed));
  });

  it("applies the RAM-pinned challenge/opponent bookkeeping at relative ages", () => {
    let state = INITIAL_POSTWIN_STATE;
    for (let age = 1; age < POSTWIN_CHALLENGE_BATTLE_WRITE_AGE; age += 1) {
      state = advancePostwin(state);
    }
    expect(state.challengeBattleNum).toBe(0);
    state = advancePostwin(state);
    expect(state.challengeBattleNum).toBe(1);

    while (state.elapsed < POSTWIN_OPPONENT_RENTALS_WRITE_AGE - 1) {
      state = advancePostwin(state);
    }
    expect(state.opponentRentalMonIds).toEqual([153, 179, 181]);
    state = advancePostwin(state);
    expect(state.opponentRentalMonIds).toEqual(POSTWIN_OPPONENT_RENTAL_IDS);
  });

  it("pins heal typing, final-glyph settle, and the later true input-ready boundary", () => {
    expect(POSTWIN_HEAL_TEXT_SETTLED_AGE).toBe(191);
    expect(postwinHealVisibleChars(139)).toBe(0);
    expect(postwinHealVisibleChars(140)).toBe(1);
    expect(postwinHealVisibleChars(POSTWIN_HEAL_TEXT_SETTLED_AGE))
      .toBe(52);
    expect(postwinHealInputReady(POSTWIN_HEAL_INPUT_READY_AGE - 1)).toBe(false);
    expect(postwinHealInputReady(POSTWIN_HEAL_INPUT_READY_AGE)).toBe(true);
    expect(POSTWIN_HEAL_INPUT_READY_AGE).toBe(194);
  });

  it("treats the long heal hold as a genuine one-shot input gate and stores any accepted edge", () => {
    const earlyBase = {
      ...createInitialState(),
      postwin: {
        ...INITIAL_POSTWIN_STATE,
        elapsed: POSTWIN_HEAL_INPUT_READY_AGE - 2,
      },
    };
    const early = tick(earlyBase, new Set(["A"]));
    expect(early.postwin!.elapsed).toBe(POSTWIN_HEAL_INPUT_READY_AGE - 1);
    expect(early.postwin!.healDismissElapsed).toBeNull();

    const firstAccepted = tick({
      ...early,
      keyRepeat: createInitialState().keyRepeat,
    }, new Set(["A"]));
    expect(firstAccepted.postwin!.healDismissElapsed)
      .toBe(POSTWIN_HEAL_INPUT_READY_AGE);

    const delayedAge = 2_000;
    const delayed = tick({
      ...createInitialState(),
      postwin: {
        ...INITIAL_POSTWIN_STATE,
        elapsed: delayedAge - 1,
      },
    }, new Set(["A"]));
    expect(delayed.postwin!.healDismissElapsed).toBe(delayedAge);
    const heldAgain = tick(delayed, new Set(["A"]));
    expect(heldAgain.postwin!.healDismissElapsed).toBe(delayedAge);
  });

  it("heals the party at dismiss+163 while preserving VBlank RNG ownership", () => {
    const dismissAge = 500;
    const before = {
      ...INITIAL_POSTWIN_STATE,
      elapsed: dismissAge + POSTWIN_PARTY_HEAL_DELAY - 1,
      healDismissElapsed: dismissAge,
    };
    expect(before.playerPartyHp).toEqual([0, 27, 153]);
    const healed = advancePostwin(before);
    expect(healed.elapsed).toBe(dismissAge + POSTWIN_PARTY_HEAL_DELAY);
    expect(healed.playerPartyHp).toEqual(POSTWIN_HEALED_PARTY_HP);

    const seed = 0x10203040;
    const engine = tick({
      ...createInitialState(),
      rngMode: "vblank",
      rngValue: seed,
      postwin: before,
    }, new Set());
    expect(engine.rngMode).toBe("vblank");
    expect(engine.rngValue).toBe(advanceRngValue(seed));
    expect(postwinRngSteps(engine.postwin!.elapsed)).toBe(1);
  });

  it("keeps box clear, prompt typing, menu visibility, and input readiness relative to the stored heal edge", () => {
    const dismissAge = 2_000;
    const at = (delay: number) => ({
      ...acceptPostwinHealDismiss({
        ...INITIAL_POSTWIN_STATE,
        elapsed: dismissAge,
      }),
      elapsed: dismissAge + delay,
    });

    expect(POSTWIN_NEXT_BOX_CLEAR_DELAY).toBe(166);
    expect(postwinNextVisibleChars(at(POSTWIN_NEXT_BOX_CLEAR_DELAY))).toBe(0);
    expect(postwinNextVisibleChars(at(POSTWIN_NEXT_TEXT_FIRST_DELAY))).toBe(1);
    expect(postwinNextVisibleChars(at(POSTWIN_NEXT_TEXT_SETTLED_DELAY))).toBe(36);
    expect(at(POSTWIN_CONTINUATION_MENU_VISIBLE_DELAY - 1).continuationCursorPos)
      .toBeNull();
    expect(postwinContinuationInputReady(
      at(POSTWIN_CONTINUATION_INPUT_READY_DELAY - 1),
    )).toBe(false);
    expect(postwinContinuationInputReady(
      at(POSTWIN_CONTINUATION_INPUT_READY_DELAY),
    )).toBe(true);

    const menuShown = advancePostwin({
      ...at(POSTWIN_CONTINUATION_MENU_VISIBLE_DELAY - 1),
      continuationCursorPos: null,
    });
    expect(menuShown.continuationCursorPos).toBe(0);
  });

  it("accepts GO ON only at the stored menu edge, including arbitrary delayed confirmation", () => {
    const healEdge = 2_000;
    const ready = healEdge + POSTWIN_CONTINUATION_INPUT_READY_DELAY;
    const menuState = {
      ...INITIAL_POSTWIN_STATE,
      elapsed: ready - 1,
      healDismissElapsed: healEdge,
      continuationCursorPos: 0 as const,
    };
    expect(acceptPostwinContinuation(menuState)).toBe(menuState);

    const accepted = tick({
      ...createInitialState(),
      postwin: menuState,
    }, new Set(["A"])).postwin!;
    expect(accepted.elapsed).toBe(ready);
    expect(accepted.continuationConfirmElapsed).toBe(ready);
    expect(accepted.dialoguePage).toBe(1);
    expect(accepted.dialoguePageEdgeElapsed).toBe(ready);

    const delayedReady = ready + 500;
    const delayed = tick({
      ...createInitialState(),
      postwin: {
        ...menuState,
        elapsed: delayedReady - 1,
      },
    }, new Set(["A"])).postwin!;
    expect(delayed.continuationConfirmElapsed).toBe(delayedReady);
    expect(delayed.dialoguePageEdgeElapsed).toBe(delayedReady);
  });

  it("pins each scouting page's final-glyph handoff and true A boundary relative to its own stored edge", () => {
    for (let page = 1; page <= 3; page += 1) {
      const edge = 10_000 + page * 1_000;
      const readyDelay = POSTWIN_SCOUTING_INPUT_READY_DELAYS[page - 1]!;
      const at = (delay: number) => ({
        ...INITIAL_POSTWIN_STATE,
        elapsed: edge + delay,
        continuationConfirmElapsed: page === 1 ? edge : edge - 500,
        dialoguePage: page as 1 | 2 | 3,
        dialoguePageEdgeElapsed: edge,
      });
      expect(postwinDialogueVisibleChars(at(3))).toBe(0);
      expect(postwinDialogueVisibleChars(at(4))).toBe(1);
      expect(postwinDialogueInputReady(at(readyDelay - 1))).toBe(false);
      expect(acceptPostwinDialoguePage(at(readyDelay - 1)))
        .toEqual(at(readyDelay - 1));
      expect(postwinDialogueInputReady(at(readyDelay))).toBe(true);
      const accepted = acceptPostwinDialoguePage(at(readyDelay));
      expect(accepted.dialoguePage).toBe(page + 1);
      expect(accepted.dialoguePageEdgeElapsed).toBe(edge + readyDelay);
    }
  });

  it("separates swap-offer menu visibility from its later input-ready boundary", () => {
    const edge = 20_000;
    const at = (delay: number) => ({
      ...INITIAL_POSTWIN_STATE,
      elapsed: edge + delay,
      continuationConfirmElapsed: edge - 1_000,
      dialoguePage: 4 as const,
      dialoguePageEdgeElapsed: edge,
      swapCursorPos: null,
    });
    expect(POSTWIN_SWAP_MENU_VISIBLE_DELAY).toBe(66);
    expect(POSTWIN_SWAP_INPUT_READY_DELAY).toBe(70);
    expect(postwinDialogueInputReady(at(POSTWIN_SWAP_MENU_VISIBLE_DELAY)))
      .toBe(false);
    expect(postwinDialogueInputReady(at(POSTWIN_SWAP_INPUT_READY_DELAY - 1)))
      .toBe(false);
    expect(postwinDialogueInputReady(at(POSTWIN_SWAP_INPUT_READY_DELAY)))
      .toBe(true);
    const visible = advancePostwin(at(POSTWIN_SWAP_MENU_VISIBLE_DELAY - 1));
    expect(visible.swapCursorPos).toBe(0);
    expect(visible.swapCursorDisplayPos).toBe(0);
  });

  it("rejects early swap DOWN/A, accepts delayed NO, and copies its cursor one VBlank later", () => {
    const edge = 20_000;
    const at = (delay: number) => ({
      ...INITIAL_POSTWIN_STATE,
      elapsed: edge + delay,
      continuationConfirmElapsed: edge - 1_000,
      dialoguePage: 4 as const,
      dialoguePageEdgeElapsed: edge,
      swapCursorPos: 0 as const,
      swapCursorDisplayPos: 0 as const,
    });
    const early = at(POSTWIN_SWAP_INPUT_READY_DELAY - 1);
    expect(movePostwinSwapCursor(early, 1)).toBe(early);
    expect(acceptPostwinSwapDecline({ ...early, swapCursorPos: 1 })).toEqual({
      ...early,
      swapCursorPos: 1,
    });

    const delayedAge = edge + POSTWIN_SWAP_INPUT_READY_DELAY + 500;
    const delayed = {
      ...at(POSTWIN_SWAP_INPUT_READY_DELAY),
      elapsed: delayedAge,
    };
    const moved = movePostwinSwapCursor(delayed, 1);
    expect(moved.swapCursorPos).toBe(1);
    expect(moved.swapCursorDisplayPos).toBe(0);
    expect(moved.swapCursorMoveElapsed).toBe(delayedAge);
    const copied = advancePostwin(moved);
    expect(copied.swapCursorDisplayPos).toBe(1);

    const declined = acceptPostwinSwapDecline({
      ...copied,
      elapsed: delayedAge + 30,
    });
    expect(declined.swapDeclineElapsed).toBe(delayedAge + 30);
    expect(acceptPostwinSwapDecline({
      ...declined,
      elapsed: delayedAge + 31,
    }).swapDeclineElapsed).toBe(delayedAge + 30);
  });

  it("pins the decline message's final glyph and true held input boundary to the stored NO edge", () => {
    const declineEdge = 30_000;
    const at = (delay: number) => ({
      ...INITIAL_POSTWIN_STATE,
      elapsed: declineEdge + delay,
      dialoguePage: 4 as const,
      dialoguePageEdgeElapsed: declineEdge - 1_000,
      swapCursorPos: 1 as const,
      swapCursorDisplayPos: 1 as const,
      swapDeclineElapsed: declineEdge,
    });
    expect(POSTWIN_RIGHT_THIS_WAY_TEXT_FIRST_DELAY).toBe(4);
    expect(POSTWIN_RIGHT_THIS_WAY_TEXT_SETTLED_DELAY).toBe(26);
    expect(POSTWIN_RIGHT_THIS_WAY_INPUT_READY_DELAY).toBe(28);
    expect(postwinRightThisWayVisibleChars(at(3))).toBe(0);
    expect(postwinRightThisWayVisibleChars(at(4))).toBe(1);
    expect(postwinRightThisWayVisibleChars(
      at(POSTWIN_RIGHT_THIS_WAY_TEXT_SETTLED_DELAY),
    )).toBe(POSTWIN_RIGHT_THIS_WAY.length);
    expect(postwinRightThisWayInputReady(
      at(POSTWIN_RIGHT_THIS_WAY_INPUT_READY_DELAY - 1),
    )).toBe(false);
    expect(postwinRightThisWayInputReady(
      at(POSTWIN_RIGHT_THIS_WAY_INPUT_READY_DELAY),
    )).toBe(true);
  });

  it("keeps ordinary VBlank RNG ownership and healed party state across NO and the held message", () => {
    const seed = 0xa1b2c3d4;
    const state = {
      ...createInitialState(),
      rngMode: "vblank" as const,
      rngValue: seed,
      postwin: {
        ...INITIAL_POSTWIN_STATE,
        elapsed: 6_029,
        playerPartyHp: POSTWIN_HEALED_PARTY_HP,
        dialoguePage: 4 as const,
        dialoguePageEdgeElapsed: 5_600,
        swapCursorPos: 1 as const,
        swapCursorDisplayPos: 1 as const,
      },
    };
    const declined = tick(state, new Set(["A"]));
    expect(declined.postwin!.swapDeclineElapsed).toBe(6_030);
    expect(declined.postwin!.playerPartyHp).toEqual(POSTWIN_HEALED_PARTY_HP);
    expect(declined.rngMode).toBe("vblank");
    expect(declined.rngValue).toBe(advanceRngValue(seed));
    expect(postwinRngSteps(6_030)).toBe(1);

    const held = tick(declined, new Set());
    expect(held.postwin!.swapDeclineElapsed).toBe(6_030);
    expect(held.postwin!.playerPartyHp).toEqual(POSTWIN_HEALED_PARTY_HP);
    expect(held.rngValue).toBe(advanceRngValue(advanceRngValue(seed)));
    expect(postwinRngSteps(held.postwin!.elapsed)).toBe(1);
  });

  it("rejects the tick before the guide-message gate, stores arbitrary accepted/delayed edges, and starts the shared walk clock", () => {
    const declineEdge = 1_000;
    const guideState = (elapsed: number): EngineState => ({
      ...createInitialState(),
      rngMode: "vblank",
      postwin: {
        ...INITIAL_POSTWIN_STATE,
        elapsed,
        healDismissElapsed: 1,
        playerPartyHp: POSTWIN_HEALED_PARTY_HP,
        dialoguePage: 4,
        dialoguePageEdgeElapsed: 900,
        swapCursorPos: 1,
        swapCursorDisplayPos: 1,
        swapDeclineElapsed: declineEdge,
      },
    });

    const early = tick(
      guideState(declineEdge + POSTWIN_RIGHT_THIS_WAY_INPUT_READY_DELAY - 1),
      new Set(["A"]),
    );
    expect(early.postwin!.rightThisWayDismissElapsed).toBeNull();
    expect(early.prebattleRoom).toBeNull();

    const accepted = tick(
      guideState(declineEdge + POSTWIN_RIGHT_THIS_WAY_INPUT_READY_DELAY),
      new Set(["A"]),
    );
    expect(accepted.postwin!.rightThisWayDismissElapsed)
      .toBe(declineEdge + POSTWIN_RIGHT_THIS_WAY_INPUT_READY_DELAY + 1);
    expect(accepted.prebattleRoom)
      .toEqual({ phase: "messageClosing", elapsed: 0 });

    const delayedBase = declineEdge + 200;
    const delayed = tick(guideState(delayedBase), new Set(["A"]));
    expect(delayed.postwin!.rightThisWayDismissElapsed).toBe(delayedBase + 1);
    expect(acceptPostwinRightThisWayDismiss({
      ...delayed.postwin!,
      elapsed: delayedBase + 20,
    }).rightThisWayDismissElapsed).toBe(delayedBase + 1);
  });

  it("reuses relative close/walk/warp/room clocks and settles on JENSON's input-ready quote", () => {
    const declineEdge = 4_000;
    let state = tick({
      ...createInitialState(),
      rngMode: "vblank",
      postwin: {
        ...INITIAL_POSTWIN_STATE,
        elapsed: declineEdge + POSTWIN_RIGHT_THIS_WAY_INPUT_READY_DELAY,
        healDismissElapsed: 1,
        playerPartyHp: POSTWIN_HEALED_PARTY_HP,
        dialoguePage: 4,
        dialoguePageEdgeElapsed: declineEdge - 100,
        swapCursorPos: 1,
        swapCursorDisplayPos: 1,
        swapDeclineElapsed: declineEdge,
      },
    }, new Set(["A"]));
    const dismissEdge = state.postwin!.rightThisWayDismissElapsed!;

    for (let i = 1; i < MESSAGE_CLOSING_TICKS; i += 1) {
      state = tick(state, new Set());
    }
    expect(state.prebattleRoom).toEqual({ phase: "messageClosing", elapsed: 1 });
    state = tick(state, new Set());
    expect(state.prebattleRoom).toEqual({ phase: "walking", elapsed: 0 });

    for (let i = 0; i < WALK_TICKS; i += 1) state = tick(state, new Set());
    expect(state.prebattleRoom).toEqual({ phase: "warpFade", elapsed: 0 });
    for (let i = 0; i < WARP_FADE_TO_ROOM_ELAPSED; i += 1) {
      state = tick(state, new Set());
    }
    expect(state.prebattleRoom).toBeNull();
    expect(state.battleRoom).toEqual({
      phase: "entering",
      elapsed: 0,
      encounter: "jenson",
    });

    expect(battleRoomQuote(state.battleRoom!))
      .toEqual([JENSON_MSGBOX_LINE1, JENSON_MSGBOX_LINE2]);
    expect(msgboxPrintCompleteElapsed(state.battleRoom!))
      .toBe(MSGBOX_APPEAR_ELAPSED + 32);
    const quoteReady = msgboxPrintCompleteElapsed(state.battleRoom!);
    for (let i = 0; i < quoteReady; i += 1) state = tick(state, new Set(["A"]));
    expect(state.battleRoom).toEqual({
      phase: "msgboxIdle",
      elapsed: 0,
      encounter: "jenson",
    });
    expect(state.postwin!.rightThisWayDismissElapsed).toBe(dismissEdge);
  });

  it("pins the return-path attendant animation alternation and relative warp RNG bursts", () => {
    expect(walkVisual(0).attendantFrame).toBe(7);
    expect(walkVisual(0, true).attendantFrame).toBe(8);
    expect(walkVisual(16).attendantFrame).toBe(8);
    expect(walkVisual(16, true).attendantFrame).toBe(7);
    expect(walkVisual(32).attendantFrame).toBe(5);
    expect(walkVisual(32, true).attendantFrame).toBe(6);
    expect(walkVisual(48).attendantFrame).toBe(6);
    expect(walkVisual(48, true).attendantFrame).toBe(5);
    expect(walkVisual(64, true).attendantVisible).toBe(false);

    const edge = 12_000;
    expect(postwinRngSteps(edge + 108, null, edge)).toBe(1);
    expect(postwinRngSteps(edge + 109, null, edge)).toBe(3);
    expect(postwinRngSteps(edge + 110, null, edge)).toBe(4);
    expect(postwinRngSteps(edge + 111, null, edge)).toBe(1);
  });

  it("keeps VBlank ownership and applies the GO ON source burst relative to the accepted edge", () => {
    const edge = 10_000;
    expect(postwinRngSteps(edge, edge)).toBe(1);
    expect(postwinRngSteps(edge + 1, edge)).toBe(5);
    expect(postwinRngSteps(edge + 2, edge)).toBe(1);

    const seed = 0x91a2b3c4;
    const next = tick({
      ...createInitialState(),
      rngMode: "vblank",
      rngValue: seed,
      postwin: {
        ...INITIAL_POSTWIN_STATE,
        elapsed: edge,
        healDismissElapsed: 1,
        continuationCursorPos: 0,
        continuationConfirmElapsed: edge,
        dialoguePage: 1,
        dialoguePageEdgeElapsed: edge,
      },
    }, new Set());
    let expected = seed;
    for (let i = 0; i < 5; i += 1) expected = advanceRngValue(expected);
    expect(next.rngMode).toBe("vblank");
    expect(next.rngValue).toBe(expected);
  });

  it("rejects the early JENSON quote edge, accepts the first ready and delayed edges, and preserves encounter identity", () => {
    expect(battleRoomQuoteInputReady({
      ...INITIAL_BATTLE_2_ROOM_STATE,
      phase: "msgboxIdle",
      elapsed: 1,
    })).toBe(false);
    expect(battleRoomQuoteInputReady({
      ...INITIAL_BATTLE_2_ROOM_STATE,
      phase: "msgboxIdle",
      elapsed: 2,
    })).toBe(true);

    const base: EngineState = {
      ...createInitialState(),
      draftScreen: {
        ...createInitialState().draftScreen,
        selectedIds: [1, 2, 3, 0, 0, 0],
      },
      postwin: {
        ...INITIAL_POSTWIN_STATE,
        elapsed: 10_000,
        playerPartyHp: POSTWIN_HEALED_PARTY_HP,
        rightThisWayDismissElapsed: 9_000,
      },
    };
    const early = tick({
      ...base,
      battleRoom: { ...INITIAL_BATTLE_2_ROOM_STATE, phase: "msgboxIdle", elapsed: 1 },
    }, new Set(["A"]));
    expect(early.battleRoom).toEqual({
      ...INITIAL_BATTLE_2_ROOM_STATE,
      phase: "msgboxIdle",
      elapsed: 2,
    });

    for (const elapsed of [2, 500]) {
      const accepted = tick({
        ...base,
        battleRoom: { ...INITIAL_BATTLE_2_ROOM_STATE, phase: "msgboxIdle", elapsed },
      }, new Set(["A"]));
      // rmw1: the close state may carry transitionClockAhead (the ROM's odd first-flash frame), so match the pinned fields only.
      expect(accepted.battleRoom).toMatchObject({
        ...INITIAL_BATTLE_2_ROOM_STATE,
        phase: "msgboxClosing",
        elapsed: 0,
      });
    }
  });

  it("pins JENSON's rejection loops and carries genuine Battle 2 identity, healed party, and ONIX moves through the setup handoff", () => {
    const steps = (elapsed: number) => opponentSetupExtraRngSteps({
      ...INITIAL_BATTLE_2_ROOM_STATE,
      phase: "settled",
      elapsed,
    });
    expect([steps(0), steps(8), steps(15), steps(23)])
      .toEqual([50, 22, 4, 1]);
    expect(steps(1)).toBe(0);
    expect(BATTLE_2_SCENE_HANDOFF_ELAPSED).toBe(209);

    let state: EngineState = {
      ...createInitialState(),
      draftScreen: {
        ...createInitialState().draftScreen,
        selectedIds: [1, 2, 3, 0, 0, 0],
      },
      postwin: {
        ...INITIAL_POSTWIN_STATE,
        elapsed: 20_000,
        playerPartyHp: POSTWIN_HEALED_PARTY_HP,
        rightThisWayDismissElapsed: 19_000,
      },
      battleRoom: {
        ...INITIAL_BATTLE_2_ROOM_STATE,
        phase: "settled",
        elapsed: 0,
      },
    };
    for (let i = 0; i < BATTLE_2_SCENE_HANDOFF_ELAPSED; i += 1) {
      state = tick(state, new Set());
    }
    expect(state.postwin).toBeNull();
    expect(state.battleRoom).toBeNull();
    expect(state.battleScene?.encounter).toBe("jenson");
    expect(state.battleSetup).toMatchObject({
      battleNumber: 2,
      encounter: "jenson",
      trainerClass: "FISHERMAN",
      trainerName: "JENSON",
      opponentLead: "KABUTO",
      playerParty: ["ONIX", "MAGBY", "BAYLEEF"],
      playerPartyHp: [117, 138, 153],
    });
    expect(state.battleSetup?.activeMonMoveset.moveIds)
      .toEqual([157, 20, 225, 201]);
    expect(state.battleScene?.fightSubmenu.activeMonMoveset.moveIds)
      .toEqual([157, 20, 225, 201]);
  });

  describe("S8 RECORD/RETIRE postwin question branch", () => {
    const menuReadyAt = (healEdge: number) =>
      healEdge + POSTWIN_CONTINUATION_INPUT_READY_DELAY;

    it("moves the continuation cursor at the DOWN edge and copies it one VBlank later", () => {
      const ready = menuReadyAt(2_000);
      const state = {
        ...INITIAL_POSTWIN_STATE,
        elapsed: ready,
        healDismissElapsed: 2_000,
        continuationCursorPos: 0 as const,
        continuationCursorDisplayPos: 0 as const,
      };
      const moved = movePostwinContinuationCursor(state, 1);
      expect(moved.continuationCursorPos).toBe(1);
      expect(moved.continuationCursorMoveElapsed).toBe(ready);
      // one-VBlank display handoff: display pos stays on GO ON until the tick after
      expect(moved.continuationCursorDisplayPos).toBe(0);
      expect(advancePostwin(moved).continuationCursorDisplayPos).toBe(1);
    });

    it("enters a record/retire question on selection and keeps REST unselectable", () => {
      const ready = menuReadyAt(2_000);
      const base = {
        ...INITIAL_POSTWIN_STATE,
        elapsed: ready,
        healDismissElapsed: 2_000,
        continuationCursorPos: 0 as const,
        continuationCursorDisplayPos: 0 as const,
      };
      const record = beginPostwinQuestion(
        { ...base, continuationCursorPos: 1 as const },
        "record",
      );
      expect(record.question).toEqual({ kind: "record", edgeElapsed: ready - 1 });
      expect(record.dialoguePage).toBe(0);
      expect(record.continuationConfirmElapsed).toBeNull();

      const retire = beginPostwinQuestion(
        { ...base, continuationCursorPos: 3 as const },
        "retire",
      );
      expect(retire.question?.kind).toBe("retire");

      // REST (pos 2) is guarded: A is swallowed entirely -- the handler
      // returns the SAME state object (no window, no confirm, no page), the
      // REST-guard divergence the 2026-08-05 user decision pins (real game
      // saves + soft-resets; the app keeps the cursor parked on REST with the
      // press as a no-op). The cursor must still be ABLE to traverse REST
      // (the committed postwin-retire-off/yes-off specs pin the cursor
      // visible on REST at tick 6641 en route to RETIRE), so the guard is the
      // A press only, not a swallowed DOWN.
      const restState = {
        ...base,
        continuationCursorPos: 2 as const,
      };
      const rest = acceptPostwinContinuation(restState);
      expect(rest).toBe(restState);
      expect(rest.question).toBeNull();
      expect(rest.continuationConfirmElapsed).toBeNull();
      expect(rest.dialoguePage).toBe(0);
    });

    it("walks the cursor DOWN across REST onto RETIRE and back", () => {
      const ready = menuReadyAt(2_000);
      const base = {
        ...INITIAL_POSTWIN_STATE,
        elapsed: ready,
        healDismissElapsed: 2_000,
        continuationCursorPos: 1 as const,
        continuationCursorDisplayPos: 1 as const,
      };
      // RECORD (1) -> REST (2): REST is reachable -- the guard swallows only A.
      const onRest = movePostwinContinuationCursor(base, 1);
      expect(onRest.continuationCursorPos).toBe(2);
      // REST (2) -> RETIRE (3): traversal continues across REST.
      const onRetire = movePostwinContinuationCursor(onRest, 1);
      expect(onRetire.continuationCursorPos).toBe(3);
      // The committed postwin-retire-off spec's held-RETIRE pose is intact.
      expect(beginPostwinQuestion(onRetire, "retire").question?.kind).toBe("retire");
      // And back down through REST: RETIRE (3) -> REST (2).
      expect(movePostwinContinuationCursor(onRetire, -1).continuationCursorPos).toBe(2);
    });

    it("types the question at 1 glyph/tick from edge+5 and reaches the final glyph at edge+LAST_GLYPH", () => {
      const edge = 6_639;
      const base = {
        ...INITIAL_POSTWIN_STATE,
        elapsed: edge,
        question: { kind: "record" as const, edgeElapsed: edge },
      };
      expect(POSTWIN_QUESTION_TEXT_TOTAL.record).toBe(65);
      expect(POSTWIN_QUESTION_LAST_GLYPH_DELAY.record).toBe(69);
      expect(postwinQuestionVisibleChars(base)).toBe(0);
      expect(postwinQuestionVisibleChars(
        { ...base, elapsed: edge + POSTWIN_QUESTION_LAST_GLYPH_DELAY.record },
      )).toBe(POSTWIN_QUESTION_TEXT_TOTAL.record);
    });

    it("swallows the early dismiss-A and accepts it only once the YES/NO window would draw", () => {
      const edge = 6_639;
      const base = {
        ...INITIAL_POSTWIN_STATE,
        elapsed: edge,
        question: { kind: "record" as const, edgeElapsed: edge },
      };
      const windowDelay = POSTWIN_QUESTION_INPUT_READY_DELAYS.record;
      // A before the window draw is ignored (the YES/NO default NO is
      // unreachable early).
      expect(acceptPostwinQuestionDismiss(base).questionDismissElapsed).toBeNull();
      expect(acceptPostwinQuestionDismiss(
        { ...base, elapsed: edge + windowDelay - 1 },
      ).questionDismissElapsed).toBeNull();
      const accepted = acceptPostwinQuestionDismiss(
        { ...base, elapsed: edge + windowDelay },
      );
      expect(accepted.questionDismissElapsed).toBe(edge + windowDelay - 1);
    });

    it("re-asks via the dismiss-A boundary: box clear, reprint, and a fresh GO ON menu", () => {
      const edge = 6_639;
      const windowDelay = POSTWIN_QUESTION_INPUT_READY_DELAYS.record;
      const dismiss = edge + windowDelay - 1;
      const dismissed = {
        ...INITIAL_POSTWIN_STATE,
        elapsed: dismiss,
        healDismissElapsed: 2_000,
        question: { kind: "record" as const, edgeElapsed: edge },
        questionDismissElapsed: dismiss,
      };
      expect(postwinQuestionReprintVisibleChars(
        { ...dismissed, elapsed: dismiss + POSTWIN_QUESTION_MENU_READY_DELAY - 1 },
      )).toBe(POSTWIN_NEXT_TEXT_SETTLED_DELAY - POSTWIN_NEXT_TEXT_FIRST_DELAY + 1);
      const menu = {
        ...dismissed,
        elapsed: dismiss + POSTWIN_QUESTION_MENU_READY_DELAY,
      };
      expect(postwinQuestionMenuReady(menu)).toBe(true);
      const advanced = advancePostwin({
        ...menu,
        continuationCursorPos: 1 as const,
        continuationCursorDisplayPos: 1 as const,
      });
      // re-asked menu is a fresh menu: cursor back on GO ON, byte-identical hold
      expect(advanced.continuationCursorPos).toBe(0);
      expect(advanced.continuationCursorDisplayPos).toBe(0);
      expect(advanced.question).toBeNull();
      expect(advanced.questionDismissElapsed).toBeNull();
    });

    it("routes a fresh A on the re-asked GO ON menu through the public tick path", () => {
      const edge = 6_639;
      const dismiss = edge + POSTWIN_QUESTION_WINDOW_DELAYS.record - 1;
      const firstReadyAge = dismiss + POSTWIN_QUESTION_MENU_READY_DELAY;
      const engine: EngineState = {
        ...createInitialState(),
        postwin: {
          ...INITIAL_POSTWIN_STATE,
          elapsed: firstReadyAge - 1,
          healDismissElapsed: 2_000,
          continuationCursorPos: 1,
          continuationCursorDisplayPos: 1,
          question: { kind: "record", edgeElapsed: edge },
          questionDismissElapsed: dismiss,
        },
      };

      // tick() first advances onto the source's re-asked menu-ready frame and resets its cursor to GO ON; the menu takes input one tick later
      // (fla2), and that genuine JOY_NEW(A) edge must then be consumed as AskSwapMon. Retaining the resolved question here strands the
      // production controller forever on dialoguePage 0.
      const early = tick(engine, new Set(["A"]));
      expect(early.postwin).toMatchObject({ elapsed: firstReadyAge, question: null, continuationCursorPos: 0, continuationConfirmElapsed: null, dialoguePage: 0 });
      const advanced = tick(tick(engine, new Set()), new Set(["A"]));
      expect(advanced.postwin).toMatchObject({
        elapsed: firstReadyAge + 1,
        question: null,
        continuationCursorPos: 0,
        continuationConfirmElapsed: firstReadyAge + 1,
        dialoguePage: 1,
        dialoguePageEdgeElapsed: firstReadyAge + 1,
      });
    });

    it("ignores UP+A after the dismiss (the YES answer is unreachable)", () => {
      const edge = 6_639;
      const windowDelay = POSTWIN_QUESTION_INPUT_READY_DELAYS.record;
      const dismiss = edge + windowDelay - 1;
      const dismissed = {
        ...INITIAL_POSTWIN_STATE,
        elapsed: dismiss + POSTWIN_QUESTION_MENU_READY_DELAY,
        healDismissElapsed: 2_000,
        question: { kind: "record" as const, edgeElapsed: edge },
        questionDismissElapsed: dismiss,
      };
      // UP on the question phase does nothing; the dismiss already happened.
      const up = acceptPostwinQuestionDismiss(dismissed);
      expect(up.questionDismissElapsed).toBe(dismiss);
      // The question text stays canonical for the spec strings.
      expect(POSTWIN_QUESTION_RECORD_TEXT[0]).toBe(
        "Would you like to record your latest",
      );
      expect(POSTWIN_QUESTION_RETIRE_TEXT[1]).toBe(
        "Battle Swap challenge?",
      );
    });

    it("renders the held YES/NO window with the cursor on NO from its appear offset and clears it on dismiss", () => {
      const edge = 6_639;
      const windowDelay = POSTWIN_QUESTION_WINDOW_DELAYS.record;
      const px = (fb: Uint8Array, x: number, y: number) => {
        const i = (y * 240 + x) * 4;
        return [fb[i]!, fb[i + 1]!, fb[i + 2]!] as const;
      };
      const questionState = (elapsed: number, questionDismissElapsed: number | null): EngineState => ({
        ...createInitialState(),
        postwin: {
          ...INITIAL_POSTWIN_STATE,
          elapsed,
          healDismissElapsed: 2_000,
          question: { kind: "record" as const, edgeElapsed: edge },
          questionDismissElapsed,
        },
      });
      // One frame before the window edge: no window (the region is the room).
      const pre = render(questionState(edge + windowDelay - 1, null));
      expect(px(pre, 161, 66)).toEqual([255, 255, 255]);
      // At the window edge: the 4x4 std-window appears fully-formed with the
      // cursor on NO (default), byte-exact to the oracle (bbox 161,65-206,110).
      const hold = render(questionState(edge + windowDelay, null));
      expect(px(hold, 161, 66)).toEqual([41, 49, 49]);
      expect(px(hold, 206, 66)).toEqual([41, 49, 49]);
      expect(px(hold, 169, 95)).toEqual([99, 99, 99]);
      expect(px(hold, 176, 76)).toEqual([99, 99, 99]);
      // Dismiss clears the window with the message box (teardown dDelay <= 1).
      const dismissed = render(questionState(edge + windowDelay + 2, edge + windowDelay));
      expect(px(dismissed, 161, 66)).toEqual([255, 255, 255]);
      expect(px(dismissed, 169, 95)).not.toEqual([99, 99, 99]);
    });

    it("moves the YES/NO question cursor UP at the edge and copies it to the window one tick later", () => {
      const edge = 6_639;
      const windowDelay = POSTWIN_QUESTION_INPUT_READY_DELAYS.record;
      const holdAge = edge + windowDelay;
      const base = {
        ...INITIAL_POSTWIN_STATE,
        elapsed: holdAge,
        healDismissElapsed: 2_000,
        question: { kind: "record" as const, edgeElapsed: edge },
        questionDismissElapsed: null,
        questionYesElapsed: null,
      };
      // Default cursor is NO (1); UP moves the logical pos to YES (0) and
      // stores the edge; the window copies it one tick later (the oracle's
      // visible swap is the press edge + 2, see ground-truth §3a).
      const moved = movePostwinQuestionCursor(base, -1);
      expect(moved.questionCursorPos).toBe(0);
      expect(moved.questionCursorMoveElapsed).toBe(holdAge);
      expect(moved.questionCursorDisplayPos).toBe(1);
      expect(advancePostwin(moved).questionCursorDisplayPos).toBe(0);
      // DOWN moves back to NO.
      const down = movePostwinQuestionCursor({ ...moved, elapsed: holdAge + 1 }, 1);
      expect(down.questionCursorPos).toBe(1);
    });

    it("routes A-on-YES RECORD into the save/recorded phase and keeps NO on the dismiss path", () => {
      const edge = 6_639;
      const windowDelay = POSTWIN_QUESTION_INPUT_READY_DELAYS.record;
      const holdAge = edge + windowDelay;
      const base = {
        ...INITIAL_POSTWIN_STATE,
        elapsed: holdAge,
        healDismissElapsed: 2_000,
        question: { kind: "record" as const, edgeElapsed: edge },
      };
      // Early A (before the window draws) is swallowed on either cursor.
      expect(acceptPostwinQuestionYes({ ...base, elapsed: holdAge - 1, questionCursorPos: 0 })
        .questionYesElapsed).toBeNull();
      const moved = movePostwinQuestionCursor(base, -1);
      const yes = acceptPostwinQuestionYes(moved);
      expect(yes.questionYesElapsed).toBe(holdAge - 1);
      expect(yes.questionDismissElapsed).toBeNull();
      // Window clears +2, box clears +23, recorded message types +24..+72.
      expect(POSTWIN_QUESTION_WINDOW_CLEAR_DELAY).toBe(2);
      expect(POSTWIN_RECORDED_BOX_CLEAR_DELAY).toBe(23);
      expect(postwinQuestionYesDelay(yes)).toBe(1);
      expect(postwinRecordedVisibleChars({ ...yes, elapsed: yes.questionYesElapsed! + POSTWIN_RECORDED_TEXT_FIRST_DELAY - 1 })).toBe(0);
      expect(postwinRecordedVisibleChars({ ...yes, elapsed: yes.questionYesElapsed! + POSTWIN_RECORDED_TEXT_FIRST_DELAY })).toBe(1);
      expect(postwinRecordedVisibleChars({ ...yes, elapsed: yes.questionYesElapsed! + POSTWIN_RECORDED_LAST_GLYPH_DELAY }))
        .toBe(POSTWIN_RECORDED_TEXT_TOTAL);
      // A-on-NO still dismisses (the re-ask path), never the save phase.
      expect(acceptPostwinQuestionYes(base).questionYesElapsed).toBeNull();
      const no = acceptPostwinQuestionDismiss(base);
      expect(no.questionDismissElapsed).toBe(holdAge - 1);
      expect(no.questionYesElapsed).toBeNull();
      // The recorded message mirrors the oracle's string exactly.
      expect(POSTWIN_RECORDED_TEXT[0]).toBe("PLAYER\u2019s battle was recorded");
      expect(POSTWIN_RECORDED_TEXT[1]).toBe("on the FRONTIER PASS.");
    });

    it("pins the RETIRE-YES warp clocks: window clear +2, fade +4..+18, black +19..+37, Lobby fade-in +38", () => {
      expect(POSTWIN_RETIRE_FADE_FIRST_DELAY).toBe(4);
      expect(POSTWIN_RETIRE_BLACK_AGE_DELAY).toBe(19);
      expect(POSTWIN_RETIRE_FADE_IN_DELAY).toBe(38);
      const edge = 6_639;
      const windowDelay = POSTWIN_QUESTION_INPUT_READY_DELAYS.retire;
      const holdAge = edge + windowDelay;
      const base = {
        ...INITIAL_POSTWIN_STATE,
        elapsed: holdAge,
        healDismissElapsed: 2_000,
        question: { kind: "retire" as const, edgeElapsed: edge },
        questionCursorPos: 0 as const,
        questionCursorDisplayPos: 0 as const,
      };
      const yes = acceptPostwinQuestionYes(base);
      expect(yes.questionYesElapsed).toBe(holdAge - 1);
      const edge2 = yes.questionYesElapsed!;
      expect(postwinQuestionYesDelay({ ...yes, elapsed: edge2 + POSTWIN_RETIRE_FADE_FIRST_DELAY - 1 })).toBe(3);
      expect(postwinQuestionYesDelay({ ...yes, elapsed: edge2 + POSTWIN_RETIRE_FADE_IN_DELAY })).toBe(38);
      expect(postwinQuestionYesDelay({ ...yes, elapsed: edge2 + POSTWIN_RETIRE_FADE_IN_DELAY - 1 })).toBe(37);
    });

    it("sets the disableRecordBattle flag on RECORD-YES only, never on RETIRE-YES or NO dismisses", () => {
      const edge = 6_639;
      const windowDelay = POSTWIN_QUESTION_INPUT_READY_DELAYS.record;
      const holdAge = edge + windowDelay;
      const recordBase = {
        ...INITIAL_POSTWIN_STATE,
        elapsed: holdAge,
        healDismissElapsed: 2_000,
        question: { kind: "record" as const, edgeElapsed: edge },
        questionCursorPos: 0 as const,
        questionCursorDisplayPos: 0 as const,
      };
      // RECORD-YES: `SaveRecordBattle` sets `frontier.disableRecordBattle`.
      const recordYes = acceptPostwinQuestionYes(recordBase);
      expect(recordYes.disableRecordBattle).toBe(true);
      expect(recordYes.questionYesElapsed).toBe(holdAge - 1);
      // RETIRE-YES: the flag stays false (no save runs).
      const retireYes = acceptPostwinQuestionYes({
        ...recordBase,
        question: { kind: "retire" as const, edgeElapsed: edge },
        questionCursorPos: 0 as const,
        questionCursorDisplayPos: 0 as const,
      });
      expect(retireYes.disableRecordBattle).toBe(false);
      // NO dismiss on either kind: no flag.
      expect(acceptPostwinQuestionDismiss(recordBase).disableRecordBattle).toBe(false);
      // A before the window draws is swallowed entirely.
      expect(acceptPostwinQuestionYes({ ...recordBase, elapsed: holdAge - 1, questionCursorPos: 0 })
        .disableRecordBattle).toBe(false);
    });

    it("drops the re-asked continuation menu to the 3-option GO ON/REST/RETIRE variant once the flag is set", () => {
      const edge = 6_639;
      const windowDelay = POSTWIN_QUESTION_INPUT_READY_DELAYS.record;
      const holdAge = edge + windowDelay;
      const flagState = {
        ...INITIAL_POSTWIN_STATE,
        disableRecordBattle: true as const,
        elapsed: holdAge,
        healDismissElapsed: 2_000,
        continuationCursorPos: 0 as const,
        continuationCursorDisplayPos: 0 as const,
      };
      // The menu offers exactly three entries: RECORD is gone (§7a).
      expect(postwinContinuationChoiceCount(flagState)).toBe(3);
      expect(postwinContinuationChoiceCount({
        ...flagState,
        disableRecordBattle: false as const,
      })).toBe(4);
      // Cursor traversal runs over the 3 entries (GO ON -> REST -> RETIRE),
      // not the 4-option ring, and stops at RETIRE: three entries do not wrap
      // (script_menu.c:143-146, Menu_ProcessInputNoWrap; lbb1).
      const moved = movePostwinContinuationCursor(flagState, 1);
      expect(moved.continuationCursorPos).toBe(1);
      const onRetire = movePostwinContinuationCursor({ ...moved, elapsed: moved.elapsed + 1 }, 1);
      expect(onRetire.continuationCursorPos).toBe(2);
      const held = movePostwinContinuationCursor({ ...onRetire, elapsed: onRetire.elapsed + 1 }, 1);
      expect(held.continuationCursorPos).toBe(2);
      // In the 3-option variant, RETIRE is the last entry and routes to the
      // retire question; REST (1) stays A-guarded.
      expect(acceptPostwinContinuation(onRetire).question?.kind).toBe("retire");
      const restPress = acceptPostwinContinuation(moved);
      expect(restPress.question).toBeNull();
      expect(restPress).toBe(moved);
    });

    it("routes the recorded-message dismiss-A back to the re-ask with the flag set and the flag NOT set for RETIRE/plain re-asks", () => {
      const edge = 6_639;
      const windowDelay = POSTWIN_QUESTION_INPUT_READY_DELAYS.record;
      const holdAge = edge + windowDelay;
      const yes = acceptPostwinQuestionYes({
        ...INITIAL_POSTWIN_STATE,
        elapsed: holdAge,
        healDismissElapsed: 2_000,
        question: { kind: "record" as const, edgeElapsed: edge },
        questionCursorPos: 0 as const,
        questionCursorDisplayPos: 0 as const,
      });
      expect(yes.disableRecordBattle).toBe(true);
      const yesEdge = yes.questionYesElapsed!;
      // The recorded message is MSGBOX_DEFAULT: A accepted two ticks after
      // the final glyph (edge + 74).
      expect(POSTWIN_RECORDED_INPUT_READY_DELAY)
        .toBe(POSTWIN_RECORDED_LAST_GLYPH_DELAY + 2);
      expect(postwinRecordedInputReady({ ...yes, elapsed: yesEdge + POSTWIN_RECORDED_INPUT_READY_DELAY - 1 })).toBe(false);
      expect(postwinRecordedInputReady({ ...yes, elapsed: yesEdge + POSTWIN_RECORDED_INPUT_READY_DELAY })).toBe(true);
      // Early A is swallowed; the ready A accepts and keys the re-ask.
      expect(acceptPostwinRecordedMessageDismiss({ ...yes, elapsed: yesEdge + POSTWIN_RECORDED_INPUT_READY_DELAY - 1 })
        .recordedMessageDismissElapsed).toBeNull();
      const dismissEdge = yesEdge + POSTWIN_RECORDED_INPUT_READY_DELAY;
      const dismissed = acceptPostwinRecordedMessageDismiss({
        ...yes,
        elapsed: dismissEdge + 1,
      });
      expect(dismissed.recordedMessageDismissElapsed).toBe(dismissEdge);
      // The re-ask reprint + menu ready run off the recorded-dismiss edge,
      // the same §1/§7b schedule as the NO-dismiss re-ask.
      expect(postwinReaskElapsed(dismissed)).toBe(dismissEdge);
      expect(postwinQuestionReprintVisibleChars({
        ...dismissed,
        elapsed: dismissEdge + POSTWIN_QUESTION_REPRINT_FIRST_DELAY,
      })).toBe(1);
      expect(postwinQuestionMenuReady({
        ...dismissed,
        elapsed: dismissEdge + POSTWIN_QUESTION_MENU_READY_DELAY,
      })).toBe(true);
      const reAsked = advancePostwin({
        ...dismissed,
        elapsed: dismissEdge + POSTWIN_QUESTION_MENU_READY_DELAY,
        continuationCursorPos: 1 as const,
        continuationCursorDisplayPos: 1 as const,
      });
      // Fresh 3-option menu: cursor back on GO ON, flag still set.
      expect(reAsked.continuationCursorPos).toBe(0);
      expect(reAsked.continuationCursorDisplayPos).toBe(0);
      expect(reAsked.disableRecordBattle).toBe(true);
      // RETIRE-YES / plain NO re-asks never set the flag (red-verify).
      const retireYes = acceptPostwinQuestionYes({
        ...INITIAL_POSTWIN_STATE,
        elapsed: holdAge,
        healDismissElapsed: 2_000,
        question: { kind: "retire" as const, edgeElapsed: edge },
        questionCursorPos: 0 as const,
        questionCursorDisplayPos: 0 as const,
      });
      expect(retireYes.disableRecordBattle).toBe(false);
      expect(postwinReaskElapsed(acceptPostwinQuestionDismiss({
        ...INITIAL_POSTWIN_STATE,
        elapsed: holdAge,
        healDismissElapsed: 2_000,
        question: { kind: "retire" as const, edgeElapsed: edge },
      }))).not.toBeNull();
    });
  });
});

describe("pmn238: the next-match prompt follows the battle number (AskReadyForRegularOpponent, scripts.inc:82-89 / 460-482)", () => {
  const LINES = [
    "The 2nd match is next!", "The 3rd match is next!", "The 4th match is next!", "The 5th match is next!",
    "The 6th match is next!", "Finally, the 7th match is next!",
  ] as const;
  /**
   * The postwin state after winning battle `won` (0-based). The script reads the battle counter after this win's own
   * write: `challengeBattleNumAfterWrite` = won + 1 (the generated route's live snapshot holds the counted value in
   * both fields -- after win 1 it is 1 / 1 -- the canonical anchor's holds 0 / 1; only the after-write one is read).
   */
  const afterWin = (won: number): PostwinState => ({
    ...INITIAL_POSTWIN_STATE,
    challengeBattleNum: won as PostwinState["challengeBattleNum"],
    challengeBattleNumAfterWrite: (won + 1) as PostwinState["challengeBattleNumAfterWrite"],
  });

  it("prints ReadyFor2ndOpponent .. ReadyFor7thOpponent by the battle just won, 'Are you ready?' on line 2", () => {
    for (let won = 0; won <= 5; won += 1) {
      expect(postwinNextMatch(afterWin(won))).toBe(won + 2);
      expect(postwinNextLines(afterWin(won))).toEqual([LINES[won], "Are you ready?"]);
    }
    // The battle-1 anchor is the 2nd-match line and its fitted constants, unchanged.
    expect(postwinNextLines(INITIAL_POSTWIN_STATE)).toEqual([POSTWIN_NEXT_LINE1, POSTWIN_NEXT_LINE2]);
    expect(postwinNextTextTotal(INITIAL_POSTWIN_STATE)).toBe(POSTWIN_NEXT_TEXT_TOTAL);
    expect(postwinNextTextSettledDelay(INITIAL_POSTWIN_STATE)).toBe(POSTWIN_NEXT_TEXT_SETTLED_DELAY);
    expect(postwinContinuationMenuVisibleDelay(INITIAL_POSTWIN_STATE)).toBe(POSTWIN_CONTINUATION_MENU_VISIBLE_DELAY);
    expect(postwinContinuationInputReadyDelay(INITIAL_POSTWIN_STATE)).toBe(POSTWIN_CONTINUATION_INPUT_READY_DELAY);
  });

  it("derives the typing, menu and input-ready timing from the chosen line: matches 2-6 share the 2nd-match schedule, the 7th runs 9 glyphs later", () => {
    const dismiss = 2_000;
    const at = (won: number, delay: number): PostwinState => ({
      ...acceptPostwinHealDismiss({ ...afterWin(won), elapsed: dismiss }),
      elapsed: dismiss + delay,
    });
    for (let won = 0; won <= 5; won += 1) {
      const total = LINES[won]!.length + "Are you ready?".length;
      const extra = won === 5 ? 9 : 0;
      expect(total).toBe(36 + extra);
      expect(postwinNextVisibleChars(at(won, POSTWIN_NEXT_TEXT_FIRST_DELAY))).toBe(1);
      expect(postwinNextVisibleChars(at(won, POSTWIN_NEXT_TEXT_SETTLED_DELAY + extra - 1))).toBe(total - 1);
      expect(postwinNextVisibleChars(at(won, POSTWIN_NEXT_TEXT_SETTLED_DELAY + extra))).toBe(total);
      expect(postwinNextVisibleChars(at(won, POSTWIN_NEXT_TEXT_SETTLED_DELAY + extra + 50))).toBe(total);
      // The continuation cursor appears when advancePostwin crosses the derived menu-visible delay.
      expect(advancePostwin(at(won, POSTWIN_CONTINUATION_MENU_VISIBLE_DELAY + extra - 2)).continuationCursorPos).toBeNull();
      expect(advancePostwin(at(won, POSTWIN_CONTINUATION_MENU_VISIBLE_DELAY + extra - 1)).continuationCursorPos).toBe(0);
      expect(postwinContinuationInputReady(at(won, POSTWIN_CONTINUATION_INPUT_READY_DELAY + extra - 1))).toBe(false);
      expect(postwinContinuationInputReady(at(won, POSTWIN_CONTINUATION_INPUT_READY_DELAY + extra))).toBe(true);
    }
  });

  it("reprints the same line after a RECORD / RETIRE question, with the settled and menu-ready delays derived from it", () => {
    const edge = 3_000;
    const reask = (won: number, delay: number): PostwinState => ({
      ...afterWin(won),
      elapsed: edge + delay,
      healDismissElapsed: 2_000,
      question: { kind: "record", edgeElapsed: edge - 100 },
      questionDismissElapsed: edge,
    });
    for (let won = 0; won <= 5; won += 1) {
      const extra = won === 5 ? 9 : 0;
      expect(postwinQuestionReprintVisibleChars(reask(won, POSTWIN_QUESTION_REPRINT_SETTLED_DELAY + extra))).toBe(36 + extra);
      expect(postwinQuestionReprintSettled(reask(won, POSTWIN_QUESTION_REPRINT_SETTLED_DELAY + extra - 1))).toBe(false);
      expect(postwinQuestionReprintSettled(reask(won, POSTWIN_QUESTION_REPRINT_SETTLED_DELAY + extra))).toBe(true);
      expect(postwinQuestionMenuReady(reask(won, POSTWIN_QUESTION_MENU_READY_DELAY + extra - 1))).toBe(false);
      expect(postwinQuestionMenuReady(reask(won, POSTWIN_QUESTION_MENU_READY_DELAY + extra))).toBe(true);
    }
  });

  it("renders a different prompt for each of matches 2..7 and the anchor's own frame for match 2", () => {
    const dismiss = 2_000;
    const frame = (state: PostwinState): Uint8Array => render({
      ...createInitialState(),
      postwin: { ...acceptPostwinHealDismiss({ ...state, elapsed: dismiss }), elapsed: dismiss + POSTWIN_NEXT_TEXT_SETTLED_DELAY + 9 },
    });
    // The message box text rows, compared as bytes.
    const box = (fb: Uint8Array): string => Buffer.from(fb.subarray(112 * 240 * 4, 160 * 240 * 4)).toString("base64");
    const boxes = Array.from({ length: 6 }, (_, won) => box(frame(afterWin(won))));
    expect(new Set(boxes).size).toBe(6);
    expect(boxes[0]).toBe(box(frame(INITIAL_POSTWIN_STATE)));
    // The 7th-match line is the long one: more ink in the first text row than the 2nd's.
    const ink = (fb: Uint8Array): number => { let n = 0; for (let y = 120; y < 134; y += 1) for (let x = 0; x < 240; x += 1) { const o = (y * 240 + x) * 4; if (fb[o] === 99 && fb[o + 1] === 99 && fb[o + 2] === 99) n += 1; } return n; };
    expect(ink(frame(afterWin(5)))).toBeGreaterThan(ink(frame(afterWin(0))));
  });
});

describe("Walk-up build step A, Brief 1: postwin.ts brain call-scene + AskReadyForHead (docs/walkup-step-a-design.md)", () => {
  function brainRoundOpponent(frontierBrain: boolean, upcomingFrontierBrain = frontierBrain) {
    const generated = generateFactoryOpponent({
      rngValue: 3,
      factoryWinStreak: 20,
      battleIndex: 0,
      storedTrainerIds: [],
      savedRentalSetIds: [110, 155, 140, 168, 197, 147],
      playerTrainerId: 0x1234_5678,
      battleTowerLevel50WinStreak: 0,
    });
    const battleParty = (prefix: string): BattleParty =>
      generated.party.map((member, index) => ({
        id: `${prefix}-${index}`,
        species: member.speciesName,
        maxHp: member.maxHP,
        hp: member.hp,
        status: "none" as const,
      })) as unknown as BattleParty;
    let round = createGeneratedFactoryRoundController({
      id: `walkup-step-a-postwin-${frontierBrain ? "brain" : "ordinary"}`,
      playerParty: battleParty("player"),
      playerRentalRecords: generated.opponents,
      opponent: {
        id: "walkup-step-a-opponent",
        trainerName: generated.trainerName,
        party: battleParty("opponent"),
        rentalRecords: generated.opponents,
        ...(frontierBrain ? { frontierBrain: { status: "silver" as const } } : {}),
      },
      rngValue: generated.rngValue,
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
    return createPostwinStateFromRound(
      round,
      {} as unknown as BattleResolutionPresentationRenderView,
      upcomingFrontierBrain,
    );
  }

  it("createPostwinStateFromRound takes the call scene from the NEXT battle's brain status (sct1), never from the trainer just beaten", () => {
    expect(brainRoundOpponent(false, true).frontierBrain).toBe(true);
    expect(brainRoundOpponent(false, false).frontierBrain).toBe(false);
    // The beaten opponent's own marker does not select it (it used to: never set after a played battle 20).
    expect(brainRoundOpponent(true, false).frontierBrain).toBe(false);
  });

  it("pins CALL_SCENE_BOX_TEXTS/AskReadyForHead prompt text against the JSON verbatim, never retyped", () => {
    const callSceneEvents = (
      walkupScript.scenes.preBattleRoomCallScene.events as readonly {
        readonly kind: string;
        readonly pages?: readonly string[];
        readonly nonBrainSpecific?: boolean;
        readonly frames?: number;
      }[]
    );
    const expectedBoxes = callSceneEvents
      .filter((event) => event.kind === "message" && !event.nonBrainSpecific)
      .flatMap((event) =>
        event.pages!.map(
          (page) => page.split("\\n").map((line) => line.replaceAll("'", "’")) as [string, string],
        ),
      );
    expect(CALL_SCENE_BOX_TEXTS.length).toBe(5);
    expect(CALL_SCENE_BOX_TEXTS.map((box) => [...box])).toEqual(expectedBoxes);
    // Box index 3 (the boss message's own page 2) is the one containing the
    // source's straight apostrophe ("facility's") - confirms the same
    // apostrophe normalization battleRoom.ts's splitSpeechBoxes applies ran
    // here too, not just that the raw JSON text was copied verbatim.
    expect(CALL_SCENE_BOX_TEXTS[3]![0]).toContain("facility’s");

    const expectedPrompt = (
      walkupScript.scenes.askReadyForHead.events[0] as { readonly pages: readonly string[] }
    ).pages[0]!.split("\\n");
    expect([CALL_SCENE_HEAD_PROMPT_LINE1, CALL_SCENE_HEAD_PROMPT_LINE2]).toEqual(expectedPrompt);
    expect(CALL_SCENE_HEAD_PROMPT_TOTAL).toBe(
      CALL_SCENE_HEAD_PROMPT_LINE1.length + CALL_SCENE_HEAD_PROMPT_LINE2.length,
    );

    expect(callSceneEvents.at(-1)).toEqual({ kind: "delay", frames: 16 });
    expect(CALL_SCENE_TRAILING_DELAY).toBe(16);
  });

  it("advances the call scene box-by-box (index/text transitions), then AskReadyForHead reuses the ordinary continuation-menu machinery unchanged", () => {
    const healDismiss = 5_000;
    let state: PostwinState = {
      ...INITIAL_POSTWIN_STATE,
      frontierBrain: true,
      elapsed: healDismiss,
      healDismissElapsed: healDismiss,
    };
    expect(state.callScenePage).toBe(0);

    // Box 1 arms automatically at healDismiss + POSTWIN_NEXT_TEXT_FIRST_DELAY
    // - the same post-heal box-clear boundary the ordinary route's own
    // "next text" starts typing at - no player input needed to open it.
    while (state.elapsed < healDismiss + POSTWIN_NEXT_TEXT_FIRST_DELAY) {
      state = advancePostwin(state);
    }
    expect(state.callScenePage).toBe(1);
    expect(state.callScenePageEdgeElapsed).toBe(healDismiss);

    for (let page = 1; page <= 5; page += 1) {
      const [line1, line2] = CALL_SCENE_BOX_TEXTS[page - 1]!;
      expect(state.callScenePage).toBe(page);
      expect(state.callSceneDismissElapsed).toBeNull();
      while (!postwinCallSceneInputReady(state)) {
        state = advancePostwin(state);
      }
      expect(postwinCallSceneVisibleChars(state)).toBe(line1.length + line2.length);
      const edgeBeforeAccept = state.elapsed;
      // Not-yet-ready A presses (one tick earlier) are swallowed.
      expect(acceptPostwinCallScenePage({ ...state, elapsed: state.elapsed - 1 }).callScenePage)
        .toBe(page);
      const accepted = acceptPostwinCallScenePage(state);
      if (page < 5) {
        // Every box gates the next box behind a deferred bump
        // (`callScenePendingElapsed`), not an instant callScenePage bump:
        // boxes 1/2 behind the attendant's own walk-away/walk-back
        // movement, boxes 3/4 (the boss message's own `\p` page turns,
        // no movement) behind their own 1-tick accept-to-first-glyph swap
        // (PROGRESS 1293 - the old page's content stays visible through
        // the accept tick itself; see CALL_SCENE_PAGE_TRANSITION_DELAY's
        // doc).
        expect(accepted.callScenePage).toBe(page);
        expect(accepted.callScenePendingElapsed).toBe(
          edgeBeforeAccept + CALL_SCENE_PAGE_TRANSITION_DELAY[page - 1],
        );
        let settled = accepted;
        while (settled.callScenePendingElapsed !== null) {
          settled = advancePostwin(settled);
        }
        expect(settled.callScenePage).toBe(page + 1);
        expect(settled.callScenePageEdgeElapsed).toBe(
          edgeBeforeAccept + CALL_SCENE_PAGE_TRANSITION_DELAY[page - 1],
        );
        expect(settled.callSceneDismissElapsed).toBeNull();
        state = settled;
      } else {
        expect(accepted.callScenePage).toBe(5);
        expect(accepted.callSceneDismissElapsed).toBe(edgeBeforeAccept);
        state = accepted;
      }
    }

    // AskReadyForHead's own prompt clock starts at the call scene's own
    // dismiss edge + its trailing delay, not at healDismissElapsed.
    expect(postwinContinuationInputReady(state)).toBe(false);
    expect(postwinNextVisibleChars(state)).toBe(0);
    const menuReadyAge =
      state.callSceneDismissElapsed! + CALL_SCENE_TRAILING_DELAY + CALL_SCENE_HEAD_MENU_READY_DELAY;
    while (state.elapsed < menuReadyAge) {
      state = advancePostwin(state);
    }
    expect(postwinContinuationInputReady(state)).toBe(true);
    expect(state.continuationCursorPos).toBe(0);
    expect(postwinNextVisibleChars(state)).toBe(CALL_SCENE_HEAD_PROMPT_TOTAL);

    // The SAME acceptPostwinContinuation/dialoguePage machinery the ordinary
    // route uses, unchanged - only the preceding prompt text differed.
    const goOn = acceptPostwinContinuation(state);
    expect(goOn.dialoguePage).toBe(1);
    expect(goOn.continuationConfirmElapsed).toBe(state.elapsed);

    // RECORD/REST/RETIRE also carry over verbatim (docs/walkup-step-a-
    // design.md §3 RESOLVED): RETIRE opens the same question machinery.
    const cursorOnRetire = { ...state, continuationCursorPos: 3 as const };
    const retire = acceptPostwinContinuation(cursorOnRetire);
    expect(retire.question).toEqual({ kind: "retire", edgeElapsed: state.elapsed - 1 });
  });

  it("renders the attendant's walk-away/walk-back movement, MEASURED against docs/walkup-call-scene-ground-truth.md Window 1", () => {
    // Box 1 dismiss-A (the walk-away trigger). Mirrors the fixture-01 press:
    // oracle frame 895's registered dismiss, 903 the first visible pixel.
    const dismissEdge = 10_000;
    const pendingAfterBox1: PostwinState = {
      ...INITIAL_POSTWIN_STATE,
      frontierBrain: true,
      elapsed: dismissEdge,
      callScenePage: 1,
      callScenePageEdgeElapsed: dismissEdge - 500,
      callScenePendingElapsed: dismissEdge + CALL_SCENE_PAGE_TRANSITION_DELAY[0],
    };
    // The 8-tick closemessage/task-dispatch lead-in: box 1 still fully held
    // (box visible), attendant not yet moved.
    expect(callSceneAttendantVisual(pendingAfterBox1)).toEqual({ dx: 0, frame: 0, hFlip: false });
    expect(callSceneBoxHidden(pendingAfterBox1)).toBe(false);
    const leadInEnd = { ...pendingAfterBox1, elapsed: dismissEdge + 7 };
    expect(callSceneAttendantVisual(leadInEnd)).toEqual({ dx: 0, frame: 0, hFlip: false });
    expect(callSceneBoxHidden(leadInEnd)).toBe(false);

    // First visible movement pixel (oracle 903 = dismissEdge + 8): box now
    // hidden, attendant shifted 1px west, leading-leg pose (GoWest cycle
    // step 1 - PROGRESS 1293 pixel-verified this is picture-table frame 8,
    // not the literal ANIMCMD_FRAME(7,8) reading - see callSceneWalkFrame).
    const firstPixel = { ...pendingAfterBox1, elapsed: dismissEdge + 8 };
    expect(callSceneBoxHidden(firstPixel)).toBe(true);
    expect(callSceneAttendantVisual(firstPixel)).toEqual({ dx: -1, frame: 8, hFlip: false });

    // Last movement tick (oracle 950 = dismissEdge + 55): 3 full tiles (48px) west.
    const lastPixel = { ...pendingAfterBox1, elapsed: dismissEdge + 55 };
    expect(callSceneAttendantVisual(lastPixel)).toEqual({ dx: -48, frame: 2, hFlip: false });

    // Deferred bump fires exactly at the pending edge (dismissEdge + 56).
    let settled = pendingAfterBox1;
    while (settled.callScenePendingElapsed !== null) settled = advancePostwin(settled);
    expect(settled.elapsed).toBe(dismissEdge + CALL_SCENE_PAGE_TRANSITION_DELAY[0]);
    expect(settled.callScenePage).toBe(2);
    // Box 2's own reopen lag (3 ticks, MEASURED: oracle 951 edge -> 954 frame
    // visible) keeps the box hidden a moment after the bump too.
    expect(callSceneBoxHidden(settled)).toBe(true);
    expect(callSceneAttendantVisual(settled)).toEqual({ dx: -48, frame: 2, hFlip: false });
    const reopened = { ...settled, elapsed: settled.elapsed + 3 };
    expect(callSceneBoxHidden(reopened)).toBe(false);
    expect(callSceneAttendantVisual(reopened)).toEqual({ dx: -48, frame: 2, hFlip: false });

    // Box 2 dismiss-A (the walk-back trigger, immediate lead-in - MEASURED
    // fixture 02: oracle 1037 dismiss edge, first pixel the SAME tick).
    const box2DismissEdge = 20_000;
    const pendingAfterBox2: PostwinState = {
      ...settled,
      elapsed: box2DismissEdge,
      callScenePendingElapsed: box2DismissEdge + CALL_SCENE_PAGE_TRANSITION_DELAY[1],
    };
    const firstBackPixel = pendingAfterBox2;
    expect(callSceneBoxHidden(firstBackPixel)).toBe(true);
    expect(callSceneAttendantVisual(firstBackPixel)).toEqual({ dx: -47, frame: 7, hFlip: true });
    const lastBackPixel = { ...pendingAfterBox2, elapsed: box2DismissEdge + 47 };
    expect(callSceneAttendantVisual(lastBackPixel)).toEqual({ dx: 0, frame: 2, hFlip: true });

    let home = pendingAfterBox2;
    while (home.callScenePendingElapsed !== null) home = advancePostwin(home);
    expect(home.elapsed).toBe(box2DismissEdge + CALL_SCENE_PAGE_TRANSITION_DELAY[1]);
    expect(home.callScenePage).toBe(3);
    // Box 3's own reopen lag is 4 ticks (MEASURED: oracle 1085 edge -> 1089
    // frame visible, the same tick its first glyph appears).
    expect(callSceneBoxHidden(home)).toBe(true);
    const homeReopened = { ...home, elapsed: home.elapsed + 4 };
    expect(callSceneBoxHidden(homeReopened)).toBe(false);
    expect(callSceneAttendantVisual(homeReopened)).toEqual({ dx: 0, frame: 0, hFlip: false });

    // Boxes 3->4 and 4->5 (the boss message's own page turns) have no
    // attendant movement, but still defer by the 1-tick accept-to-first-
    // glyph swap (PROGRESS 1293), not an instant bump.
    expect(CALL_SCENE_PAGE_TRANSITION_DELAY[2]).toBe(1);
    expect(CALL_SCENE_PAGE_TRANSITION_DELAY[3]).toBe(1);

    // Non-brain / pre-movement states always render the rest visual.
    expect(callSceneAttendantVisual(INITIAL_POSTWIN_STATE)).toEqual({ dx: 0, frame: 0, hFlip: false });
    expect(callSceneBoxHidden(INITIAL_POSTWIN_STATE)).toBe(false);
  });

  it("leaves the ordinary (non-brain) route's menu-visible/input-ready/next-text computations byte-identical", () => {
    const healDismiss = 3_000;
    const ordinary: PostwinState = {
      ...INITIAL_POSTWIN_STATE,
      elapsed: healDismiss + POSTWIN_CONTINUATION_INPUT_READY_DELAY,
      healDismissElapsed: healDismiss,
    };
    expect(ordinary.frontierBrain).toBe(false);
    expect(postwinContinuationInputReady(ordinary)).toBe(true);
    expect(postwinNextVisibleChars(ordinary)).toBe(POSTWIN_NEXT_TEXT_TOTAL);
  });
});

describe("Walk-up build step A, Brief 2: postwin.ts AskSwapBeforeHead short path (docs/walkup-step-a-design.md §2.1 item 3)", () => {
  it("pins AskSwapBeforeHead's one-liner text against the JSON verbatim, never retyped", () => {
    const expectedOneLiner = (
      walkupScript.scenes.askSwapBeforeHead.events[0] as { readonly pages: readonly string[] }
    ).pages[0]!.split("\\n").map((line) => line.replaceAll("'", "’"));
    expect([...POSTWIN_BRAIN_CANT_TELL_TEXT]).toEqual(expectedOneLiner);
    expect(POSTWIN_BRAIN_CANT_TELL_TEXT_TOTAL).toBe(
      POSTWIN_BRAIN_CANT_TELL_TEXT[0].length + POSTWIN_BRAIN_CANT_TELL_TEXT[1].length,
    );
    // Contains the source's straight apostrophe ("I'm"), confirming the same
    // normalization convention (splitCallSceneBoxLines) applies here too.
    expect(POSTWIN_BRAIN_CANT_TELL_TEXT[0]).toContain("I’m");

    // The swap yesno text itself is untouched, shared verbatim between both
    // routes (design memo §2.1 item 3's own "existing swap-offer step").
    const expectedSwapAsk = (
      walkupScript.scenes.askSwapBeforeHead.events[1] as { readonly pages: readonly string[] }
    ).pages[0]!.split("\\n");
    expect(POSTWIN_SCOUTING_LINES[3]).toEqual(expectedSwapAsk);
  });

  it("GO ON's short path types the one-liner then jumps dialoguePage 1 -> 4 directly, skipping scouting pages 2-3", () => {
    const edge = 40_000;
    const at = (delay: number): PostwinState => ({
      ...INITIAL_POSTWIN_STATE,
      frontierBrain: true,
      elapsed: edge + delay,
      continuationConfirmElapsed: edge,
      dialoguePage: 1,
      dialoguePageEdgeElapsed: edge,
    });
    expect(postwinDialogueVisibleChars(at(3))).toBe(0);
    expect(postwinDialogueVisibleChars(at(4))).toBe(1);
    expect(postwinDialogueVisibleChars(at(POSTWIN_BRAIN_CANT_TELL_INPUT_READY_DELAY)))
      .toBe(POSTWIN_BRAIN_CANT_TELL_TEXT_TOTAL);

    expect(postwinDialogueInputReady(at(POSTWIN_BRAIN_CANT_TELL_INPUT_READY_DELAY - 1)))
      .toBe(false);
    expect(acceptPostwinDialoguePage(at(POSTWIN_BRAIN_CANT_TELL_INPUT_READY_DELAY - 1)))
      .toEqual(at(POSTWIN_BRAIN_CANT_TELL_INPUT_READY_DELAY - 1));
    expect(postwinDialogueInputReady(at(POSTWIN_BRAIN_CANT_TELL_INPUT_READY_DELAY)))
      .toBe(true);

    const accepted = acceptPostwinDialoguePage(at(POSTWIN_BRAIN_CANT_TELL_INPUT_READY_DELAY));
    expect(accepted.dialoguePage).toBe(4);
    expect(accepted.dialoguePageEdgeElapsed)
      .toBe(edge + POSTWIN_BRAIN_CANT_TELL_INPUT_READY_DELAY);
    // Same page-4 reset fields as the ordinary route's own transition.
    expect(accepted.swapCursorPos).toBeNull();
    expect(accepted.swapDeclineElapsed).toBeNull();

    // Sanity: the identical raw state with frontierBrain false instead
    // advances one page at a time (existing behavior, unchanged).
    const ordinaryAccepted = acceptPostwinDialoguePage({
      ...at(POSTWIN_SCOUTING_INPUT_READY_DELAYS[0]!),
      frontierBrain: false,
    });
    expect(ordinaryAccepted.dialoguePage).toBe(2);
  });

  it("converges the short path's swap prompt (default YES, input gated until settled) -> NO -> \"Right this way, please!\" -> dismiss, unchanged from the ordinary route", () => {
    const pageEdge = 60_000;
    const swapReady: PostwinState = {
      ...INITIAL_POSTWIN_STATE,
      frontierBrain: true,
      continuationConfirmElapsed: pageEdge - 1_000,
      dialoguePage: 4,
      dialoguePageEdgeElapsed: pageEdge,
      elapsed: pageEdge + POSTWIN_SWAP_MENU_VISIBLE_DELAY,
      swapCursorPos: null,
    };
    // Menu becomes visible (cursor defaults to YES, position 0) before it
    // accepts input -- matching the ground-truth finding that the swap
    // yesno's default cursor is YES.
    const visible = advancePostwin(swapReady);
    expect(visible.swapCursorPos).toBe(0);

    // A DOWN sent before the box is genuinely input-ready is swallowed (ROM
    // ground truth, docs/walkup-call-scene-ground-truth.md Window 3): the
    // existing ordinary swap-offer gating idiom (postwinDialogueInputReady)
    // already enforces this, reused unchanged for the brain route.
    const stillGated = { ...visible, elapsed: pageEdge + POSTWIN_SWAP_INPUT_READY_DELAY - 1 };
    expect(postwinDialogueInputReady(stillGated)).toBe(false);
    expect(movePostwinSwapCursor(stillGated, 1)).toEqual(stillGated);

    const gateOpen = { ...visible, elapsed: pageEdge + POSTWIN_SWAP_INPUT_READY_DELAY };
    expect(postwinDialogueInputReady(gateOpen)).toBe(true);
    const movedToNo = movePostwinSwapCursor(gateOpen, 1);
    expect(movedToNo.swapCursorPos).toBe(1);

    const declined = acceptPostwinSwapDecline(movedToNo);
    expect(declined.swapDeclineElapsed).toBe(movedToNo.elapsed);

    const dismissReady = {
      ...declined,
      elapsed: declined.swapDeclineElapsed! + POSTWIN_RIGHT_THIS_WAY_INPUT_READY_DELAY,
    };
    expect(postwinRightThisWayVisibleChars(dismissReady)).toBe(POSTWIN_RIGHT_THIS_WAY.length);
    expect(postwinRightThisWayInputReady(dismissReady)).toBe(true);
    const dismissed = acceptPostwinRightThisWayDismiss(dismissReady);
    expect(dismissed.rightThisWayDismissElapsed).toBe(dismissReady.elapsed);
  });

  it("leaves the ordinary route's dialoguePage sequencing (1->2->3->4, all three scouting pages) byte-identical", () => {
    for (let page = 1; page <= 3; page += 1) {
      const edge = 10_000 + page * 1_000;
      const readyDelay = POSTWIN_SCOUTING_INPUT_READY_DELAYS[page - 1]!;
      const state: PostwinState = {
        ...INITIAL_POSTWIN_STATE,
        frontierBrain: false,
        elapsed: edge + readyDelay,
        continuationConfirmElapsed: page === 1 ? edge : edge - 500,
        dialoguePage: page as 1 | 2 | 3,
        dialoguePageEdgeElapsed: edge,
      };
      const accepted = acceptPostwinDialoguePage(state);
      expect(accepted.dialoguePage).toBe(page + 1);
    }
  });
});
