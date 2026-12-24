import { factoryBattleStartEntryFrame } from "./factoryBattleStartEntry.ts";
import { renderBattleResolutionLiveView } from "./battleScene.ts";
// Pure engine core: no DOM, no timers, no Math.random. tick() advances game
// state by exactly one frame given the held buttons; render() draws the
// current state into a 240x160 RGBA buffer. The browser shell (src/main.ts)
// and tools/compare/appTrace.ts both drive this same core.

import {
  PREBATTLE_ENTRY_TIMING,
  advancePrebattleEntry,
  createPrebattleEntryState,
  dealPrebattleEntry,
  type PrebattleEntryState,
} from "./prebattleEntry.ts";
import { renderPrebattleEntry } from "./prebattleEntryRender.ts";
import type { GbaButton } from "../input.ts";
import {
  ANCHOR_DRAFT_RENTAL_RECORDS,
  MENU_OPTION_OTHERS,
  MENU_OPTION_RENT,
  MENU_OPTION_SUMMARY,
  advanceCursorRedraw,
  advanceMenuHighlightRedraw,
  advanceRentConfirmRedraw,
  applyDeselect,
  applySelect,
  chosenMonPersonalities,
  chosenMonSpecies,
  createDraftScreenStateFromRentalRecords,
  cursorMoveLagsKeys,
  isMonsConfirmed,
  moveCursor,
  moveMenuCursor,
  drawYesNoOverlayFaded,
  renderFactoryDraftScreen,
  renderFactoryDraftScreenFaded,
  selectedRentalParty,
  selectedRentalSlotIndexes,
  selectMonMessage,
  isSelectSpeciesValid,
  CANT_SELECT_SAME_MESSAGE,
  type DraftScreenState,
} from "./factoryDraftScreen.ts";
import {
  isRevealStallActive,
  advanceConfirmReveal,
  INITIAL_CONFIRM_REVEAL_STATE,
  INITIAL_YES_NO_CURSOR_POS,
  toggleYesNoCursor,
} from "./confirmReveal.ts";
import { createKeyRepeatState, readKeys, remapHeld, type ButtonMode, type KeyRepeatState } from "./keyRepeat.ts";
import { advanceMonPic, closeMonPic, isCursorInputReady, isMonPicInputReady, openMonPic } from "./monPic.ts";
import { activateSpeciesNameFade, advanceSpeciesNameFade, deactivateSpeciesNameFade, speciesNameFadeAfterSummary } from "./speciesNameFade.ts";
import { advanceBallAnim, advanceDraftBallAnim, initialBallAnimState } from "./ballAnim.ts";
import { ANCHOR_RNG_VALUE, advanceRngValue } from "./rng.ts";
import { battleExitPokerusRoll } from "./partyPokerus.ts";
import { createFramebuffer, fillFramebuffer } from "./framebuffer.ts";
import {
  bgFadeY,
  ENTRY_BLACK_HOLD_TICKS,
  ENTRY_FADE_OUT,
  EXIT_BLACK_HOLD_TICKS,
  EXIT_FADE_OUT,
  FADE_IN,
  objFadeY,
} from "./paletteFade.ts";
import {
  CLOSED_SUMMARY_SCREEN_STATE,
  SUMMARY_MON_TRANSITION_TICKS,
  advanceSummaryScreen,
  summaryMoveSelectView,
  openSummaryScreen,
  requestSummaryMonChange,
  requestSummaryMoveSelect,
  requestSummaryMoveSelectClose,
  requestSummaryMoveSelectionChange,
  requestSummaryScreenExit,
  requestSummaryPageChange,
  summaryMoveSelectReadLost,
  summaryMoveSwitchSwap,
  summaryPageLayerOffsets,
  type SummaryScreenState,
} from "./summaryScreen.ts";
import { summaryMoveSelectOpenReadLoss, summaryMoveStepReadLoss } from "./summaryMoveSelectLag.ts";
import { battlePartySummaryExitBegins, battleSummaryReadLost, stepSettledBattlePartySummary } from "./battlePartySummary.ts";
import {
  renderSummaryBattleMovesPage,
  renderSummaryBattleMoveSelectPage,
  renderSummaryContestMovesPage,
  renderSummaryInfoPage,
  renderSummaryInfoPageFaded,
  renderSummaryMonTransition,
  renderSummaryPageCleared,
  renderSummaryPageFaded,
  renderSummaryPageTransition,
  renderSummarySkillsPage,
} from "./summaryInfoPage.ts";
import {
  advancePrebattleRoom,
  INITIAL_PREBATTLE_ROOM_STATE,
  messageBoxVisible,
  visiblePrintedChars,
  EXIT_TO_ROOM_BLACK_HOLD_TICKS,
  WARP_FADE_FROZEN_VISUAL,
  OPEN_LEVEL_WARP_FADE_FROZEN_VISUAL,
  WARP_FADE_OUT,
  walkVisual,
  type PrebattleRoomState,
} from "./prebattleRoom.ts";
import {
  drawMessageBox,
  drawMessageBoxFrame,
  drawMessageBoxFrameFaded,
  drawMessageBoxText,
  drawMessageBoxTextFaded,
  drawMessageBoxWaitArrow,
  drawStandardWindowFrame,
  drawStandardWindowText,
  renderPrebattleRoomScene,
  renderPrebattleRoomSceneWithAttendantOffset,
  renderPrebattleRoomWalkScene,
} from "./prebattleRoomRender.ts";
import { SE_EXIT } from "./battleEndSounds.ts";
import { emitLobbyAttendantOpenSound, emitLobbyAttendantSounds, emitPrebattleEntrySounds } from "./lobbySounds.ts";
import {
  advanceBattleRoom,
  battleRoomAcceptedState,
  battleRoomJustFinishedBrainPersonalitySpeech,
  battleRoomQuoteInputReady,
  alignOrdinaryTransitionClock,
  battleRoomStateForOpponent,
  brainBattleIntroHandoffTe,
  BRAIN_SYMBOL_SCENE_AGE,
  brainSymbolSceneFanfareStarts,
  brainSymbolSceneWarps,
  createBrainSymbolSceneState,
  SYMBOL_FANFARE_FRAMES,
  brainBattleTransitionTe,
  brainSpeechAcceptPlaysSelect,
  BRAIN_BATTLE_TRANSITION_START_ELAPSED,
  entryStep,
  INITIAL_BATTLE_ROOM_STATE,
  ordinaryBattleIntroHandoffElapsed,
  ordinaryBattleTransitionTe,
  msgboxVisual,
  opponentSetupExtraRngSteps,
  SETTLED_SCENE_ELAPSED,
  WARP_FADE_TO_ROOM_ELAPSED,
  warpFadeToRoomElapsed,
  type BattleRoomState,
} from "./battleRoom.ts";
import { renderBattleRoomBrainEntranceScene, renderBattleRoomEntryScene } from "./battleRoomRender.ts";
import {
  applyBattleTransitionOverlay,
  battleIntroSceneAssemblyDisplayLag,
  frontierTransitionBgFadeY,
  frontierTransitionObjFadeY,
  frontierTransitionRenderKind,
  selectFrontierTransition,
} from "./battleTransition.ts";
import {
  actionMenuInputReady,
  advanceBattleScene,
  applyFastFadeToBlack,
  applyTurn17PostwinFastFade,
  battle2PreTurnRngCalls,
  battle2Turn1RngCalls,
  drawBattleResolutionSceneOffFadeMask,
  fastFadeUpdatesForLocalTick,
  INITIAL_BATTLE_SCENE_STATE,
  renderBattleScene,
  renderBattleResolutionForcedPartySelect,
  renderBattleResolutionSceneOffView,
  renderGeneratedBattleCommandPresentation,
  renderGeneratedBattleStartPreSendOut,
  renderSceneOnMovePresentation,
  renderSceneOffTurnView,
  sendOutHandoffTick,
  sendOutPressEligible,
  TICK0 as SCENE_TICK0,
  TURN5_SITRUS_MENU_REOPEN_GATE_DELAY,
  TURN8_MENU_REDRAW_DELAY,
  TURN9_MENU_REDRAW_DELAY,
  TURN10_ROCKSLIDE_MENU_REDRAW_DELAY,
  TURN11_ROCKSLIDE_MENU_REDRAW_DELAY,
  TURN12_ROCKSLIDE_MENU_REDRAW_DELAY,
  TURN13_SWITCHIN_MENU_REDRAW_AFTER_DISMISS,
  TURN14_DRAGONBREATH_MENU_REDRAW_DELAY,
  TURN16_FIRE_PUNCH_MENU_REDRAW_DELAY,
  opponentFaintDismissEligible,
  turn15KoDismissEligible,
  turn5RockSlideKoDismissEligible,
  turn17KoDismissEligible,
  turn17LossDismissEligible,
  turn17OutcomeDismissEligible,
  type BattleSceneState,
} from "./battleScene.ts";
import {
  advanceSceneOnMovePresentation,
  type SceneOnEruptionConfig,
  type SceneOnWaterSpoutConfig,
  type SceneOnRockBlastConfig,
  type SceneOnSwiftConfig,
  type SceneOnSandTombConfig,
  type SceneOnHornDrillConfig,
  type SceneOnAuroraBeamConfig,
  type SceneOnTriAttackConfig,
  type SceneOnHyperBeamConfig,
  type SceneOnThunderboltConfig,
  type SceneOnThunderShockConfig,
  type SceneOnSeismicTossConfig,
  type SceneOnSpiderWebConfig,
  type SceneOnStringShotConfig,
  type SceneOnPetalDanceConfig,
  type SceneOnSkyUppercutConfig,
  type SceneOnDestinyBondConfig,
  type SceneOnWaterPulseConfig,
  type SceneOnDigConfig,
  type SceneOnAirCutterConfig,
  type SceneOnSheerColdConfig,
  type SceneOnSmogConfig,
  type SceneOnBonemerangConfig,
  type SceneOnMachPunchConfig,
  type SceneOnPsychUpConfig,
  type SceneOnHyperVoiceConfig,
  type SceneOnSnoreConfig,
  type SceneOnSkyAttackConfig,
  type SceneOnShockWaveConfig,
  type SceneOnSignalBeamConfig,
  type SceneOnNightmareConfig,
  type SceneOnSkillSwapConfig,
  type SceneOnPsywaveConfig,
  type SceneOnExtrasensoryConfig,
  type SceneOnWillOWispConfig,
  type SceneOnMegaHornConfig,
  type SceneOnSuperpowerConfig,
  type SceneOnRevengeConfig,
  type SceneOnSpitUpConfig,
  type SceneOnFuryCutterConfig,
  type SceneOnIceBallConfig,
  type SceneOnCurseConfig,
  type SceneOnPursuitConfig,
  type SceneOnReturnConfig,
  type SceneOnStruggleConfig,
  type SceneOnFlatterConfig,
  type SceneOnOverheatConfig,
  type SceneOnOutrageConfig,
  type SceneOnSilverWindConfig,
  type SceneOnMovePresentationState,
} from "../animation/sceneOnPresentation.ts";
import {
  CANONICAL_FORCED_SWITCH_PARTY,
  CANONICAL_FORCED_SWITCH_RENTAL_RECORDS,
  partySendOutBattleMenuReady,
} from "./partySelect.ts";
import { canonicalOpponentFlyResolution } from "./turn15FlyResolutionAdapter.ts";
import { resolveTurn13LatestCompletedCommandHandoff } from "./turn13ResolutionAdapter.ts";
import {
  createOpponentFaintPresentationOwner,
  opponentFaintContinuationElapsed,
  storeOpponentFaintDismiss,
} from "./opponentFaintPresentationOwner.ts";
import { resolveTurn5LatestCompletedCommandHandoff } from "./turn5ResolutionAdapter.ts";
import { resolveTurn6LatestCompletedCommandHandoff } from "./turn6ResolutionAdapter.ts";
import { resolveTurn7LatestCompletedCommandHandoff } from "./turn7ResolutionAdapter.ts";
import { resolveTurn8LatestCompletedCommandHandoff } from "./turn8ResolutionAdapter.ts";

/** Keep composed Scene-ON profiles typed through the generic core dispatch. */
function renderSceneOnPresentationFrame(
  framebuffer: Uint8Array,
  presentation: SceneOnMovePresentationState,
): void {
  if (presentation.config.move === "ERUPTION") {
    const eruptionPresentation = presentation as SceneOnMovePresentationState<SceneOnEruptionConfig>;
    renderSceneOnMovePresentation(framebuffer, eruptionPresentation);
    return;
  }
  if (presentation.config.move === "WATER_SPOUT") {
    const waterSpoutPresentation = presentation as SceneOnMovePresentationState<SceneOnWaterSpoutConfig>;
    renderSceneOnMovePresentation(framebuffer, waterSpoutPresentation);
    return;
  }
  if (presentation.config.move === "SAND_TOMB") {
    const sandTombPresentation = presentation as SceneOnMovePresentationState<SceneOnSandTombConfig>;
    renderSceneOnMovePresentation(framebuffer, sandTombPresentation);
    return;
  }
  if (presentation.config.move === "ROCK_BLAST") {
    const rockBlastPresentation = presentation as SceneOnMovePresentationState<SceneOnRockBlastConfig>;
    renderSceneOnMovePresentation(framebuffer, rockBlastPresentation);
    return;
  }
  if (presentation.config.move === "SWIFT") {
    const swiftPresentation = presentation as SceneOnMovePresentationState<SceneOnSwiftConfig>;
    renderSceneOnMovePresentation(framebuffer, swiftPresentation);
    return;
  }
  if (presentation.config.move === "HORN_DRILL") {
    const hornDrillPresentation = presentation as SceneOnMovePresentationState<SceneOnHornDrillConfig>;
    renderSceneOnMovePresentation(framebuffer, hornDrillPresentation);
    return;
  }
  if (presentation.config.move === "AURORA_BEAM") {
    const auroraPresentation = presentation as SceneOnMovePresentationState<SceneOnAuroraBeamConfig>;
    renderSceneOnMovePresentation(framebuffer, auroraPresentation);
    return;
  }
  if (presentation.config.move === "TRI_ATTACK") {
    const triAttackPresentation = presentation as SceneOnMovePresentationState<SceneOnTriAttackConfig>;
    renderSceneOnMovePresentation(framebuffer, triAttackPresentation);
    return;
  }
  if (presentation.config.move === "HYPER_BEAM") {
    const hyperBeamPresentation = presentation as SceneOnMovePresentationState<SceneOnHyperBeamConfig>;
    renderSceneOnMovePresentation(framebuffer, hyperBeamPresentation);
    return;
  }
  if (presentation.config.move === "THUNDERBOLT") {
    const thunderboltPresentation = presentation as SceneOnMovePresentationState<SceneOnThunderboltConfig>;
    renderSceneOnMovePresentation(framebuffer, thunderboltPresentation);
    return;
  }
  if (presentation.config.move === "THUNDER_SHOCK") {
    renderSceneOnMovePresentation(framebuffer, presentation as SceneOnMovePresentationState<SceneOnThunderShockConfig>);
    return;
  }
  if (presentation.config.move === "SEISMIC_TOSS") {
    const seismicPresentation = presentation as SceneOnMovePresentationState<SceneOnSeismicTossConfig>;
    renderSceneOnMovePresentation(framebuffer, seismicPresentation);
    return;
  }
  if (presentation.config.move === "SPIDER_WEB") {
    const spiderWebPresentation = presentation as SceneOnMovePresentationState<SceneOnSpiderWebConfig>;
    renderSceneOnMovePresentation(framebuffer, spiderWebPresentation);
    return;
  }
  if (presentation.config.move === "STRING_SHOT") {
    renderSceneOnMovePresentation(framebuffer, presentation as SceneOnMovePresentationState<SceneOnStringShotConfig>);
    return;
  }
  if (presentation.config.move === "PETAL_DANCE") {
    const petalDancePresentation = presentation as SceneOnMovePresentationState<SceneOnPetalDanceConfig>;
    renderSceneOnMovePresentation(framebuffer, petalDancePresentation);
    return;
  }
  if (presentation.config.move === "SKY_UPPERCUT") {
    const skyUppercutPresentation = presentation as SceneOnMovePresentationState<SceneOnSkyUppercutConfig>;
    renderSceneOnMovePresentation(framebuffer, skyUppercutPresentation);
    return;
  }
  if (presentation.config.move === "DESTINY_BOND") {
    const destinyBondPresentation = presentation as SceneOnMovePresentationState<SceneOnDestinyBondConfig>;
    renderSceneOnMovePresentation(framebuffer, destinyBondPresentation);
    return;
  }
  if (presentation.config.move === "WATER_PULSE") {
    const waterPulsePresentation = presentation as SceneOnMovePresentationState<SceneOnWaterPulseConfig>;
    renderSceneOnMovePresentation(framebuffer, waterPulsePresentation);
    return;
  }
  if (presentation.config.move === "DIG") {
    const digPresentation = presentation as SceneOnMovePresentationState<SceneOnDigConfig>;
    renderSceneOnMovePresentation(framebuffer, digPresentation);
    return;
  }
  if (presentation.config.move === "AIR_CUTTER") {
    const airCutterPresentation = presentation as SceneOnMovePresentationState<SceneOnAirCutterConfig>;
    renderSceneOnMovePresentation(framebuffer, airCutterPresentation);
    return;
  }
  if (presentation.config.move === "SHEER_COLD") {
    const sheerColdPresentation = presentation as SceneOnMovePresentationState<SceneOnSheerColdConfig>;
    renderSceneOnMovePresentation(framebuffer, sheerColdPresentation);
    return;
  }
  if (presentation.config.move === "SMOG") {
    const smogPresentation = presentation as SceneOnMovePresentationState<SceneOnSmogConfig>;
    renderSceneOnMovePresentation(framebuffer, smogPresentation);
    return;
  }
  if (presentation.config.move === "BONEMERANG") {
    const bonemerangPresentation = presentation as SceneOnMovePresentationState<SceneOnBonemerangConfig>;
    renderSceneOnMovePresentation(framebuffer, bonemerangPresentation);
    return;
  }
  if (presentation.config.move === "MACH_PUNCH") {
    const machPunchPresentation = presentation as SceneOnMovePresentationState<SceneOnMachPunchConfig>;
    renderSceneOnMovePresentation(framebuffer, machPunchPresentation);
    return;
  }
  if (presentation.config.move === "PSYCH_UP") {
    const psychUpPresentation = presentation as SceneOnMovePresentationState<SceneOnPsychUpConfig>;
    renderSceneOnMovePresentation(framebuffer, psychUpPresentation);
    return;
  }
  if (presentation.config.move === "HYPER_VOICE") {
    const hyperVoicePresentation = presentation as SceneOnMovePresentationState<SceneOnHyperVoiceConfig>;
    renderSceneOnMovePresentation(framebuffer, hyperVoicePresentation);
    return;
  }
  if (presentation.config.move === "SNORE") {
    const snorePresentation = presentation as SceneOnMovePresentationState<SceneOnSnoreConfig>;
    renderSceneOnMovePresentation(framebuffer, snorePresentation);
    return;
  }
  if (presentation.config.move === "SKY_ATTACK") {
    const skyAttackPresentation = presentation as SceneOnMovePresentationState<SceneOnSkyAttackConfig>;
    renderSceneOnMovePresentation(framebuffer, skyAttackPresentation);
    return;
  }
  if (presentation.config.move === "SHOCK_WAVE") {
    const shockWavePresentation = presentation as SceneOnMovePresentationState<SceneOnShockWaveConfig>;
    renderSceneOnMovePresentation(framebuffer, shockWavePresentation);
    return;
  }
  if (presentation.config.move === "SIGNAL_BEAM") {
    const signalBeamPresentation = presentation as SceneOnMovePresentationState<SceneOnSignalBeamConfig>;
    renderSceneOnMovePresentation(framebuffer, signalBeamPresentation);
    return;
  }
  if (presentation.config.move === "NIGHTMARE") {
    const nightmarePresentation = presentation as SceneOnMovePresentationState<SceneOnNightmareConfig>;
    renderSceneOnMovePresentation(framebuffer, nightmarePresentation);
    return;
  }
  if (presentation.config.move === "SKILL_SWAP") {
    const skillSwapPresentation = presentation as SceneOnMovePresentationState<SceneOnSkillSwapConfig>;
    renderSceneOnMovePresentation(framebuffer, skillSwapPresentation);
    return;
  }
  if (presentation.config.move === "PSYWAVE") {
    const psywavePresentation = presentation as SceneOnMovePresentationState<SceneOnPsywaveConfig>;
    renderSceneOnMovePresentation(framebuffer, psywavePresentation);
    return;
  }
  if (presentation.config.move === "EXTRASENSORY") {
    const extrasensoryPresentation = presentation as SceneOnMovePresentationState<SceneOnExtrasensoryConfig>;
    renderSceneOnMovePresentation(framebuffer, extrasensoryPresentation);
    return;
  }
  if (presentation.config.move === "WILL_O_WISP") {
    const willOWispPresentation = presentation as SceneOnMovePresentationState<SceneOnWillOWispConfig>;
    renderSceneOnMovePresentation(framebuffer, willOWispPresentation);
    return;
  }
  if (presentation.config.move === "MEGAHORN") {
    const megaHornPresentation = presentation as SceneOnMovePresentationState<SceneOnMegaHornConfig>;
    renderSceneOnMovePresentation(framebuffer, megaHornPresentation);
    return;
  }
  if (presentation.config.move === "SUPERPOWER") {
    const superpowerPresentation=presentation as SceneOnMovePresentationState<SceneOnSuperpowerConfig>;
    renderSceneOnMovePresentation(framebuffer,superpowerPresentation);
    return;
  }
  if (presentation.config.move === "REVENGE") {
    const revengePresentation=presentation as SceneOnMovePresentationState<SceneOnRevengeConfig>;
    renderSceneOnMovePresentation(framebuffer,revengePresentation);
    return;
  }
  if (presentation.config.move === "SPIT_UP") {
    const spitUpPresentation = presentation as SceneOnMovePresentationState<SceneOnSpitUpConfig>;
    renderSceneOnMovePresentation(framebuffer, spitUpPresentation);
    return;
  }
  if (presentation.config.move === "FURY_CUTTER") {
    const furyCutterPresentation = presentation as SceneOnMovePresentationState<SceneOnFuryCutterConfig>;
    renderSceneOnMovePresentation(framebuffer, furyCutterPresentation);
    return;
  }
  if (presentation.config.move === "ICE_BALL") {
    const iceBallPresentation = presentation as SceneOnMovePresentationState<SceneOnIceBallConfig>;
    renderSceneOnMovePresentation(framebuffer, iceBallPresentation);
    return;
  }
  if (presentation.config.move === "CURSE") {
    const cursePresentation = presentation as SceneOnMovePresentationState<SceneOnCurseConfig>;
    renderSceneOnMovePresentation(framebuffer, cursePresentation);
    return;
  }
  if (presentation.config.move === "PURSUIT") {
    const pursuitPresentation = presentation as SceneOnMovePresentationState<SceneOnPursuitConfig>;
    renderSceneOnMovePresentation(framebuffer, pursuitPresentation);
    return;
  }
  if (presentation.config.move === "RETURN") {
    const returnPresentation = presentation as SceneOnMovePresentationState<SceneOnReturnConfig>;
    renderSceneOnMovePresentation(framebuffer, returnPresentation);
    return;
  }
  if (presentation.config.move === "STRUGGLE") {
    renderSceneOnMovePresentation(framebuffer, presentation as SceneOnMovePresentationState<SceneOnStruggleConfig>);
    return;
  }
  if (presentation.config.move === "FLATTER") {
    const flatterPresentation = presentation as SceneOnMovePresentationState<SceneOnFlatterConfig>;
    renderSceneOnMovePresentation(framebuffer, flatterPresentation);
    return;
  }
  if (presentation.config.move === "OVERHEAT") {
    const overheatPresentation = presentation as SceneOnMovePresentationState<SceneOnOverheatConfig>;
    renderSceneOnMovePresentation(framebuffer, overheatPresentation);
    return;
  }
  if (presentation.config.move === "OUTRAGE") {
    const outragePresentation = presentation as SceneOnMovePresentationState<SceneOnOutrageConfig>;
    renderSceneOnMovePresentation(framebuffer, outragePresentation);
    return;
  }
  if (presentation.config.move === "SILVER_WIND") {
    const silverWindPresentation = presentation as SceneOnMovePresentationState<SceneOnSilverWindConfig>;
    renderSceneOnMovePresentation(framebuffer, silverWindPresentation);
    return;
  }
  renderSceneOnMovePresentation(framebuffer, presentation);
}
import { resolveTurn9LatestCompletedCommandHandoff } from "./turn9ResolutionAdapter.ts";
import { resolveTurn10LatestCompletedCommandHandoff } from "./turn10ResolutionAdapter.ts";
import { resolveTurn11LatestCompletedCommandHandoff } from "./turn11ResolutionAdapter.ts";
import { resolveTurn12LatestCompletedCommandHandoff } from "./turn12ResolutionAdapter.ts";
import {
  consumeNextCommandReopenGuard,
  createNextCommandReopenGuard,
  isLatestCompletedCommandHandoffReady,
  isLatestCompletedCommandLifecycleActive,
  latestCompletedCommandPresentationEpoch,
  withNextCommandReopenGuard,
  type LatestCompletedCommandHandoff,
} from "./nextCommandHandoff.ts";
import { isTurn1ChooseActionBounceReset } from "./turn1ChooseActionReset.ts";
import {
  turn1CompletedResolutionNextCommandHandoffFromLatest,
  resolveTurn1LatestCompletedCommandHandoff,
} from "./turn1ResolutionAdapter.ts";
import { isTurn2ChooseActionBounceReset } from "./turn2ChooseActionReset.ts";
import {
  isTurn2LatestCompletedCommandLifecycleActive,
  resolveTurn2LatestCompletedCommandHandoff,
  turn2FightCommandPresentationFromLatest,
} from "./turn2ResolutionAdapter.ts";
import { isTurn3ChooseActionBounceReset } from "./turn3ChooseActionReset.ts";
import {
  isTurn3LatestCompletedCommandLifecycleActive,
  resolveTurn3LatestCompletedCommandHandoff,
  turn3FightCommandPresentationFromLatest,
} from "./turn3ResolutionAdapter.ts";
import { isTurn4ChooseActionBounceReset } from "./turn4ChooseActionReset.ts";
import {
  isTurn4LatestCompletedCommandLifecycleActive,
  resolveTurn4LatestCompletedCommandHandoff,
  turn4FightCommandPresentationFromLatest,
} from "./turn4ResolutionAdapter.ts";
import { canonicalFirePunchResolution } from "./turn16FirePunchResolutionAdapter.ts";
import {
  advanceBattleSceneForcedPartySelect,
  beginBattleSceneFollowingResolution,
  beginBattleSceneForcedPartySelect,
  createBattleSceneResolutionOwner,
  storeBattleSceneFollowingResolutionMenuRedraw,
} from "./battleSceneResolutionOwner.ts";
import {
  advanceFightSubmenuDisplay,
  closeFightSubmenu,
  CLOSED_FIGHT_SUBMENU_STATE,
  confirmFightMove,
  FIGHT_SUBMENU_CLOSE_DELAY,
  FIGHT_SUBMENU_OPEN_DELAY,
  MENU_DRAW_TICK,
  moveFightCursor,
  openFightSubmenu,
  TURN6_ROCKSLIDE_REOPEN_GATE_DELAY,
  TURN7_ROCKSLIDE_REOPEN_GATE_DELAY,
} from "./battleMenu.ts";
import { activeMonMoveset, createBattleSetup, rentalMoveset, type BattleSetupState } from "./battleSetup.ts";
import { factoryTrainerPresentationForOpponent } from "./factoryTrainerPresentation.ts";
import {
  advancePostwin,
  acceptPostwinContinuation,
  acceptPostwinDialoguePage,
  acceptPostwinHealDismiss,
  acceptPostwinQuestionDismiss,
  acceptPostwinRecordedMessageDismiss,
  createBattleReturnHoldState,
  createPostwinState,
  postwinContinuationChoiceCount,
  postwinNextLines,
  postwinContinuationMenuVisibleDelay,
  createPostwinStateFromOpponentRentalRecords,
  createPostwinStateFromRound,
  withPostwinUpcomingOpponentScouting,
  POSTWIN_BATTLE_BLACK_AGE,
  POSTWIN_SECOND_BLACK_AGE,
  POSTWIN_BATTLE_ROOM_FADE_OUT_AGE,
  POSTWIN_BATTLE_ROOM_FIRST_AGE,
  POSTWIN_COUNTER_ROOM_FIRST_AGE,
  POSTWIN_HEAL_BOX_AGE,
  POSTWIN_HEAL_LINE1,
  POSTWIN_HEAL_LINE2,
  POSTWIN_NEXT_BOX_CLEAR_DELAY,
  POSTWIN_DIALOGUE_OLD_TEXT_END_DELAY,
  POSTWIN_DIALOGUE_BLANK_DELAY,
  POSTWIN_SWAP_MENU_VISIBLE_DELAY,
  POSTWIN_RIGHT_THIS_WAY,
  POSTWIN_IN_BATTLE_CLEAR_AGE,
  POSTWIN_QUESTION_RECORD_TEXT,
  POSTWIN_QUESTION_RETIRE_TEXT,
  POSTWIN_QUESTION_WINDOW_CLEAR_DELAY,
  POSTWIN_RECORDED_BOX_CLEAR_DELAY,
  POSTWIN_RECORDED_TEXT,
  POSTWIN_RETIRE_FADE_FIRST_DELAY,
  POSTWIN_RETIRE_BLACK_AGE_DELAY,
  POSTWIN_RETIRE_FADE_IN_DELAY,
  acceptPostwinSwapDecline,
  beginPostwinNextBattleGuide,
  beginPostwinSwapReturnGuide,
  acceptPostwinRightThisWayDismiss,
  postwinDialogueDelay,
  postwinDialogueInputReady,
  postwinDialogueVisibleChars,
  postwinHealVisibleChars,
  postwinQuestionReprintVisibleChars,
  postwinQuestionVisibleChars,
  postwinQuestionWindowVisible,
  postwinQuestionMenuReady,
  postwinQuestionYesDelay,
  postwinRecordedVisibleChars,
  postwinRecordedInputReady,
  movePostwinContinuationCursor,
  movePostwinSwapCursor,
  movePostwinQuestionCursor,
  acceptPostwinQuestionYes,
  postwinContinuationInputReady,
  postwinNextVisibleChars,
  postwinPhase,
  postwinTailAge,
  postwinRightThisWayVisibleChars,
  postwinRightThisWayInputReady,
  postwinRngSteps,
  acceptPostwinCallScenePage,
  postwinCallSceneAcceptPlaysSelect,
  CALL_SCENE_BRAIN_BRANCH_LAG,
  callSceneAttendantVisual,
  callSceneBoxHidden,
  postwinCallSceneInputReady,
  postwinCallSceneVisibleChars,
  postwinCallSceneWaitArrowYOffset,
  CALL_SCENE_BOX_TEXTS,
  CALL_SCENE_HEAD_PROMPT_LINE1,
  CALL_SCENE_HEAD_PROMPT_LINE2,
  CALL_SCENE_HEAD_MENU_VISIBLE_DELAY,
  CALL_SCENE_TRAILING_DELAY,
  POSTWIN_BRAIN_CANT_TELL_TEXT,
  POSTWIN_BRAIN_CANT_TELL_TEXT_TOTAL,
  type PostwinState,
} from "./postwin.ts";
import {
  BATTLE_EXIT_LOBBY_LOAD_AGE,
  BATTLE_EXIT_LOBBY_LOAD_AGE_FORFEIT,
  LOBBY_FADE_IN_AFTER_ENTRY,
  lobbyLoadExtraRng,
  lobbyReturnRngSteps,
} from "./battleExitRng.ts";
import type { BattleScenario } from "./battleScenario.ts";
import {
  advanceRoundController,
  completeBattlePresentation,
  createRoundController,
  switchRoundPlayerMoves,
  type RoundControllerState,
} from "./roundController.ts";
import {
  advanceStagedBattleTurn,
  type StagedBattleTurnState,
} from "./stagedBattleTurn.ts";
import {
  advanceFactorySwapPresentation,
  beginFactorySwapSummaryReturn,
  createCanonicalFactorySwapPresentation,
  createPendingFactorySwapPresentation,
  factorySwapBallTiles,
  factorySwapAcceptExitBgFadeY,
  factorySwapAcceptExitObjFadeY,
  factorySwapQuitExitBgFadeY,
  factorySwapQuitExitObjFadeY,
  factorySwapPlayerOptionBallTile,
  factorySwapSummaryReturnBallTile,
  factorySwapSummaryReturnFadeTicks,
  factorySwapSummaryReshowShown,
  FACTORY_SWAP_SUMMARY_IN_FADE_POPUP_LAST_ELAPSED,
  handleFactorySwapPresentationInput,
  submitFactorySwapRoundDecision,
  type FactorySwapPresentationState,
} from "./factorySwapPresentation.ts";
import { factorySwapRoundDecision } from "./factorySwap.ts";
import {
  SWAP_COMPLETE_LINES,
  SWAP_RETURN_BOX_TICK,
  SWAP_RETURN_FADE_FIRST_TICK,
  createSwapReturn,
  swapReturnExtraRngSteps,
  swapReturnThanksInputReady,
  swapReturnThanksVisibleChars,
  type SwapReturnState,
} from "./swapReturn.ts";
import { renderFactorySwapPicker, swapMoveLagsKeys } from "./factorySwapRender.ts";
import {
  advanceFactoryTerminalPresentation,
  createFactoryTerminalLossPresentation,
  createFactoryTerminalPresentation,
  FACTORY_LOSS_TERMINAL_PROFILE,
  FACTORY_RETIRE_TERMINAL_PROFILE,
  factoryTerminalCompletion,
  factoryTerminalDeclineBoxGoneAge,
  factoryTerminalFirstLineDismissed,
  isFactoryTerminalRoundWon,
  type FactoryTerminalPresentationState,
} from "./factoryTerminalPresentation.ts";
import {
  advanceFactoryCarry,
  carryForChallengeLevel,
  createInitialFactoryCarry,
  generateFactoryChallengeDraft,
  type FactoryCarry,
} from "./factoryRoundChaining.ts";
import {
  advanceResultHold,
  createResultHold,
  releasesRoundHold,
  type ResultHoldState,
} from "./resultHold.ts";
import { hostBattleSceneCommand } from "./hostCommand.ts";
import {
  advanceFactoryLobbyFreeRoam,
  isFactoryLobbyFacingSinglesAttendant,
  createFactoryLobbyFreeRoamState,
  type FactoryLobbyFreeRoamState,
  type LobbyDirection,
} from "./factoryLobbyFreeRoam.ts";
import { lobbyNpcTilesForPlayer, lobbyNpcsScriptFrozen, stepLobbyNpcsTick } from "./lobbyNpcDriver.ts";
import type { LobbyNpcsState } from "./lobbyNpcs.ts";
import { renderFactoryLobbyAttendant, renderFactoryLobbyFreeRoam } from "./factoryTerminalRender.ts";
import {
  advanceFactoryLobbyAttendant,
  createFactoryLobbyAttendantState,
  isFactoryLobbyAttendantNpcsReleased,
  type FactoryLobbyAttendantState,
} from "./factoryLobbyAttendant.ts";
import { renderFactoryTerminalPresentation } from "./factoryTerminalRender.ts";
import {
  renderBattlePartySelect,
  type PartySelectCloseRenderAssets,
} from "./battlePartySelect.ts";
import { renderBattlePartySummary } from "./battlePartySummaryRender.ts";
import { drawTurn15PartySelectList } from "./battleScene.ts";
import {
  createBattleCommandPresentationRenderView,
} from "./battleCommandPresentationRender.ts";
import { battleCommandAiPassReadLost, type BattleCommandPresentationState } from "./battleCommandPresentation.ts";
import {
  advanceFactoryRoundBattleStartIntro,
  advanceFactoryRoundBattleCommand,
  advanceFactoryRoundBattleResolution,
  advanceFactoryRoundPresentation,
  beginFactoryRoundBattleStartIntro,
  chooseFactoryRoundSwap,
  switchFactoryRoundPlayerMoves,
  factoryPartyPokerus,
  withFactoryPartyPokerus,
  completeFactoryRoundPresentation,
  createFactoryRoundBattleOrchestrator,
  factoryHeardBrainSpeech,
  factoryRoundBattleOpponentIdleRest,
  factoryRoundBattleResolutionForRender,
  factoryRoundNextBattleBrainStatus,
  markFactoryBrainSpeechHeard,
  preGenerateFactoryRoundNextOpponent,
  type FactoryRoundBattleOrchestratorState,
} from "./factoryRoundBattleOrchestrator.ts";
import {
  ANCHOR_BATTLE_1_BATTLE_INIT_RNG_VALUE,
  ANCHOR_FACTORY_METADATA,
  createFactoryAnchorSession,
} from "./factoryAnchorSession.ts";
import { CANONICAL_DESTIN_PRESENTATION, type FactoryTrainerPresentation } from "./factoryTrainerPresentation.ts";
import { withLiveRender } from "./drawRecord.ts";
import { withPresentationRender } from "./presentationContainment.ts";
import { createFactoryRentalPresentation, type FactoryRentalPresentation } from "./factoryRentalPresentation.ts";
import {
  containedBattleResolutionRenderView,
  createBattleResolutionPresentationRenderView,
  liveMoveRandom2PlanContextAt,
  renderBattleResolutionPresentation,
} from "./battleResolutionPresentationRender.ts";
import {
  createBattleTerminalResolutionPresentation,
  storeBattleTerminalPresentationDismiss,
} from "./battleResolutionPresentation.ts";
import {
  createPresentationRngSession,
  type PresentationRngPolicyId,
  type PresentationRngSession,
} from "./presentationRngHost.ts";
import { tickLiveMovePresentationRngSession } from "./liveMovePresentationRng.ts";
import {
  BGM_DRAFT,
  beginScreenSoundTick,
  playScriptSe,
  playSelectSe,
  playSymbolFanfare,
  runScheduledScreenSounds,
  scheduleHealFanfare,
  schedulePostwinRecordYesSave,
  scheduleTerminalStepSounds,
  scheduleSummaryOpenCry,
  scheduleSummaryStepSounds,
} from "./screenSounds.ts";
import { emitBattleStartBgm } from "./battleStartSounds.ts";
import { emitTickSounds } from "./tickSounds.ts";
import { advanceForfeitTerminalAge, disableForfeitRecordQuestion, FORFEIT_RETURN_TAIL_LEAD, forfeitFrozenSceneView } from "./battleForfeit.ts";
import { soundCollecting } from "../audio/soundEvents.ts";

/**
 * Builds the source-owned completed-command chain once the turn-4 lifecycle
 * reaches its first generic boundary.  The links are immutable data carried
 * by each receipt; consumption below never discovers an edge from a turn
 * field or a PP value.
 */
function createCanonicalCompletedCommandChain(): LatestCompletedCommandHandoff {
  const retained = resolveTurn13LatestCompletedCommandHandoff();
  const retainedContent = retained.content?.retainedResolution;
  if (retainedContent === undefined) {
    throw new Error("next-command handoff: retained FLY command has no presentation owner");
  }
  const final = withNextCommandReopenGuard(
    retained,
    createNextCommandReopenGuard({
      minimumConfirmElapsed: TURN14_DRAGONBREATH_MENU_REDRAW_DELAY,
      requiredActiveResolutionSegment: retainedContent.segments[0],
      successor: {
        resolutionOwner: createBattleSceneResolutionOwner(
          canonicalOpponentFlyResolution().strikeResolution,
        ),
      },
    }),
  );
  const eighth = withNextCommandReopenGuard(
    resolveTurn12LatestCompletedCommandHandoff(),
    createNextCommandReopenGuard({
      minimumConfirmElapsed: 0,
      minimumOpponentFaintContinuationElapsed:
        TURN13_SWITCHIN_MENU_REDRAW_AFTER_DISMISS,
      successor: {
        handoff: final,
        // This is the same immutable charge owner retained by generic
        // content; no independent turn-13 owner is reconstructed here.
        resolutionOwner: retainedContent.owner,
      },
    }),
  );
  const seventh = withNextCommandReopenGuard(
    resolveTurn11LatestCompletedCommandHandoff(),
    createNextCommandReopenGuard({
      minimumConfirmElapsed: TURN12_ROCKSLIDE_MENU_REDRAW_DELAY,
      successor: { handoff: eighth },
    }),
  );
  const sixth = withNextCommandReopenGuard(
    resolveTurn10LatestCompletedCommandHandoff(),
    createNextCommandReopenGuard({
      minimumConfirmElapsed: TURN11_ROCKSLIDE_MENU_REDRAW_DELAY,
      successor: { handoff: seventh },
    }),
  );
  const fifth = withNextCommandReopenGuard(
    resolveTurn9LatestCompletedCommandHandoff(),
    createNextCommandReopenGuard({
      minimumConfirmElapsed: TURN10_ROCKSLIDE_MENU_REDRAW_DELAY,
      successor: { handoff: sixth },
    }),
  );
  const fourth = withNextCommandReopenGuard(
    resolveTurn8LatestCompletedCommandHandoff(),
    createNextCommandReopenGuard({
      minimumConfirmElapsed: TURN9_MENU_REDRAW_DELAY,
      successor: { handoff: fifth },
    }),
  );
  const third = withNextCommandReopenGuard(
    resolveTurn7LatestCompletedCommandHandoff(),
    createNextCommandReopenGuard({
      minimumConfirmElapsed: TURN8_MENU_REDRAW_DELAY,
      successor: { handoff: fourth },
    }),
  );
  const second = withNextCommandReopenGuard(
    resolveTurn6LatestCompletedCommandHandoff(),
    createNextCommandReopenGuard({
      minimumConfirmElapsed: TURN7_ROCKSLIDE_REOPEN_GATE_DELAY,
      successor: { handoff: third },
    }),
  );
  return withNextCommandReopenGuard(
    resolveTurn5LatestCompletedCommandHandoff(),
    createNextCommandReopenGuard({
      minimumConfirmElapsed: TURN6_ROCKSLIDE_REOPEN_GATE_DELAY,
      successor: { handoff: second },
    }),
  );
}

export { SCREEN_WIDTH, SCREEN_HEIGHT } from "./framebuffer.ts";

export type InteractiveBattleRoute =
  | "generated-orchestrator"
  | "canonical-recorded";

export interface EngineState {
  frame: number;
  /** Immutable owner choice, consulted only at the battle-room handoff. */
  appRoute: InteractiveBattleRoute;
  battleSceneMode: "on" | "off";
  /** Live cursors at each Battle-1 personality-construction burst. */
  battle1OpponentConstructionRngValues: readonly number[];
  draftScreen: DraftScreenState;
  keyRepeat: KeyRepeatState;
  summaryScreen: SummaryScreenState;
  /** null until A-on-YES (S5 final slice); see prebattleRoom.ts. Once set, no input is processed and this owns rendering exclusively - draftScreen still advances its ball anims through the "fadingOut" phase (see tick()'s prebattleRoom branch) since the real sprites aren't torn down until the fade completes. */
  prebattleRoom: PrebattleRoomState | null;
  /** null until prebattleRoom's "warpFade" phase hands off (S6 slice 2a); see battleRoom.ts. Once set, no input is processed and this owns rendering exclusively. */
  battleRoom: BattleRoomState | null;
  /** null until battleRoom's encounter-selected Frontier transition reaches its post-fade black handoff; see battleScene.ts/battleRoom.ts. Once set, no input is processed and this owns rendering exclusively. */
  battleScene: BattleSceneState | null;
  /** Non-null from the accepted Battle-1 loss quote through the counter flow. */
  postwin: PostwinState | null;
  /** Immutable identity/party/moveset selected for the current battle. */
  battleSetup: BattleSetupState | null;
  /** gMain.inBattle-equivalent RNG ownership. */
  rngMode: "vblank" | "frontierBattle";
  /** gRngValue (src/random.c). */
  rngValue: number;
  /** gBattleControllerExecFlags, modeled through Battle 2 choose-action. */
  battleControllerExecFlags: number;
  /**
   * Pure generic round rules, opt-in through createInitialState's scenario
   * injection. The canonical pixel path remains unwired and therefore null.
   */
  roundController: RoundControllerState | null;
  /** Dev-probe staged battle port; null on the ordinary production path. */
  stagedBattleTurn: StagedBattleTurnState | null;
  /** Dev-probe relative Battle Scene ON move presentation. */
  sceneOnPresentation: SceneOnMovePresentationState | null;
  /** Live Factory swap-YES controller + presentation adapter. */
  factorySwap: FactorySwapPresentationState | null;
  /** The room after the swap screen: black, fade-in, "Thank you!" (rsw1). */
  swapReturn: SwapReturnState | null;
  /** Source-relative Factory lobby terminal adapter for roundLost. */
  factoryTerminal: FactoryTerminalPresentationState | null;
  /** App-visible generated battle-command route; production installs it after draft. */
  factoryRoundBattleOrchestrator: FactoryRoundBattleOrchestratorState | null;
  /**
   * Walkable Factory Lobby after the LOSS/RETIRE terminal's decline chain
   * completes ("We look forward to your next visit." dismiss, tick 5093 of
   * the loss timeline). Null until that handoff; see factoryLobbyFreeRoam.ts.
   */
  lobbyFreeRoam: FactoryLobbyFreeRoamState | null;
  /** lbw3: the Lobby's woman (WANDER_AROUND) and fat man (LOOK_AROUND), the ROM's RNG-drawing field NPCs; seeded at the Lobby map load, null outside the Lobby. */
  lobbyNpcs: LobbyNpcsState | null;
  /** The singles-attendant conversation over the free-roam Lobby (lbr-b); null outside it. */
  lobbyAttendant: FactoryLobbyAttendantState | null;
  /**
   * lbr-c: set by the library session once the challenge has ended. From then on, the moment the attendant's save dialog starts
   * the conversation freezes (no input, same frame) until the host destroys the mount. False everywhere else (soaks, shell).
   */
  attendantRequestHold: boolean;
  /**
   * lbr-d1: set at the Lobby entry after a 7-win round (the ROM's WonChallenge leaves FACTORY_DATA_WIN_STREAK_ACTIVE set), so the
   * attendant's next start keeps the carried streak and rents instead of zeroing them. Cleared by every new challenge.
   */
  lobbyStreakKept: boolean;
  /** lbr-e: the PreBattleRoom walk and briefing between the Lobby door fade and the draft (prebattleEntry.ts); null everywhere else. */
  prebattleEntry: PrebattleEntryState | null;
  /** In-session Factory progression carried across chained rounds; see factoryRoundChaining.ts. */
  factoryCarry: FactoryCarry;
  /**
   * Set for exactly one draft screen: the generation inputs a chained
   * challenge's battleRoom handoff must reproduce byte-identically
   * (`generateInitial` rentals, see factoryRoundChaining.ts) so the
   * confirmed party matches what the draft screen displayed. Null for the
   * canonical anchor boot round, whose battle 1 instead adopts the pinned
   * anchor schedule (createFactoryAnchorSession).
   */
  pendingGeneratedRound: Readonly<{ rngValueBefore: number; carry: FactoryCarry }> | null;
  /**
   * Presentation-only Random2 stream (presentationRngHost.ts, docs/presentation-rng.md): session
   * seed/policy plus the current battle's host. Never read by rules, RNG, the queue or facility
   * state, and excluded from battle/RNG snapshots and Scene ON/OFF parity inputs.
   */
  presentationRng: PresentationRngSession;
  /**
   * rc1: the challenge was mounted with `lobby: "skip"` (resultHold.ts): no Lobby after a round, black result holds instead. Absent on
   * the default "walk" path, so its states are exactly what they were before the option.
   */
  lobbySkip?: true;
  /** opt1: the battle scene the host asked for (hostCommand.ts), waiting for the running battle to end; absent when there is nothing to change. */
  nextBattleScene?: "on" | "off";
  /**
   * opt1: the challenge was mounted with `lobby: "first-line"` (resultHold.ts): the Lobby plays up to the press that leaves the attendant's
   * first message, then a result hold keeps that picture. Absent on the other modes.
   */
  lobbyFirstLine?: true;
  /** rc1: the black hold that replaces the Lobby (`lobbySkip` only); absent / null everywhere else. */
  resultHold?: ResultHoldState | null;
  /**
   * opl: the Open Level option is on (`FactorySessionOptions.level`): the Lobby attendant's OPEN LEVEL can be chosen. Absent = the Level 50-only
   * game (A on OPEN LEVEL does nothing), so its states are exactly what they were before the option. The challenge's own level is the
   * carry's (`factoryCarry.lvlMode`).
   */
  openLevel?: true;
}

/**
 * CB2_InitBattleInternal sets gMain.inBattle after the field transition has
 * handed off to battleScene. RAM pins the final per-VBlank call to scene age
 * 5; subsequent frontier-battle frames advance RNG only on explicit calls.
 */
export const BATTLE_IN_BATTLE_FIRST_ELAPSED = 5;

export interface InitialEngineStateOptions {
  readonly battleScenario?: BattleScenario;
  readonly appRoute?: InteractiveBattleRoute;
  readonly battleScene?: "on" | "off";
  /** Session presentation seed (u32); absent = DEFAULT_PRESENTATION_RNG_SEED (docs/presentation-rng.md). */
  readonly presentationSeed?: number;
  readonly presentationRngPolicy?: PresentationRngPolicyId;
  /**
   * rc1: "skip" = black result holds instead of the Lobby after a round (resultHold.ts); opt1: "first-line" = the Lobby up to the attendant's
   * first message, then the hold; absent / "walk" = the ROM's Lobby.
   */
  readonly lobby?: "walk" | "skip" | "first-line";
  /** opl: the Open Level option (`EngineState.openLevel`). */
  readonly openLevel?: boolean;
  /** btn2: the save's button mode (keyRepeat.ts). Absent = "normal" (the website); the oracle comparisons pass "lEqualsA". */
  readonly buttonMode?: ButtonMode;
}

type FactoryTerminalCommand =
  Parameters<typeof createFactoryTerminalPresentation>[0];

/** The terminal for a round command; a won round shows the BP its roundOutcome awards on top of the carried total. */
function createTerminalForRound(
  command: FactoryTerminalCommand,
  orchestrator: FactoryRoundBattleOrchestratorState | null,
  carry: FactoryCarry,
): FactoryTerminalPresentationState {
  const awarded = orchestrator?.roundOutcome?.battlePointsAwarded;
  return createFactoryTerminalPresentation(
    command,
    awarded === undefined ? undefined : { before: carry.battlePoints, awarded, symbolGranted: orchestrator?.roundOutcome?.symbolGranted === true },
  );
}

function terminalCommandForRound(
  round: RoundControllerState | null,
): FactoryTerminalCommand | null {
  const command = round?.presentation?.command;
  return command?.type === "roundLost" || command?.type === "roundCompleted"
    ? command
    : null;
}

function pendingFactoryTerminalCommand(
  generated: FactoryRoundBattleOrchestratorState | null,
  legacy: RoundControllerState | null,
): FactoryTerminalCommand | null {
  return terminalCommandForRound(generated?.round ?? null)
    ?? terminalCommandForRound(legacy);
}

const GB_BUTTON_TO_LOBBY_DIR: Readonly<Record<GbaButton, LobbyDirection | null>> = {
  UP: "north",
  DOWN: "south",
  LEFT: "west",
  RIGHT: "east",
  A: null,
  B: null,
  SELECT: null,
  START: null,
  L: null,
  R: null,
};

function lobbyHeldDirections(buttons: ReadonlySet<GbaButton>): ReadonlySet<LobbyDirection> {
  const held = new Set<LobbyDirection>();
  for (const button of buttons) {
    const dir = GB_BUTTON_TO_LOBBY_DIR[button];
    if (dir !== null) held.add(dir);
  }
  return held;
}

/**
 * lbr-e: the door warp's hand-off for an in-game new challenge. Resets the per-challenge state, but the
 * draft is not dealt here: the ROM script walks both NPCs first and generates the rentals after the walk
 * (prebattleEntry.ts). The deal tick fills draftScreen / rngValue / pendingGeneratedRound.
 */
function enterPrebattleEntry(
  state: EngineState,
  keyRepeat: KeyRepeatState,
  nextCarry: FactoryCarry,
  rngValue: number,
): EngineState {
  return {
    ...state,
    frame: state.frame + 1,
    battle1OpponentConstructionRngValues: Object.freeze([]),
    keyRepeat,
    summaryScreen: CLOSED_SUMMARY_SCREEN_STATE,
    prebattleRoom: null,
    battleRoom: null,
    battleScene: null,
    postwin: null,
    battleSetup: null,
    rngMode: "vblank",
    rngValue,
    battleControllerExecFlags: 0,
    roundController: null,
    stagedBattleTurn: null,
    sceneOnPresentation: null,
    factorySwap: null,
    swapReturn: null,
    factoryTerminal: null,
    factoryRoundBattleOrchestrator: null,
    lobbyFreeRoam: null,
    lobbyNpcs: null,
    lobbyAttendant: null,
    attendantRequestHold: false,
    lobbyStreakKept: false,
    factoryCarry: nextCarry,
    pendingGeneratedRound: null,
    prebattleEntry: createPrebattleEntryState(nextCarry),
  };
}

/**
 * rc1 (`lobby: "skip"`): the release of a round hold. The won Lobby's carry step (`advanceFactoryCarry`, as at its entry: streak + 7,
 * symbols, BP, rents, heard speeches), then the next round's draft dealt at once from this tick's cursor, as a seeded "draft" mount
 * deals its first one (`createChallengeState` in factorySession.ts; the pre-lbr-e chain did the same): no Lobby, no PreBattleRoom.
 */
function enterNextRoundDraft(
  state: EngineState,
  keyRepeat: KeyRepeatState,
  rngValueBefore: number,
): EngineState | null {
  const orchestrator = state.factoryRoundBattleOrchestrator;
  const outcome = orchestrator?.roundOutcome ?? null;
  if (orchestrator === null || outcome === null) return null;
  const nextCarry = advanceFactoryCarry(
    state.factoryCarry,
    true,
    outcome,
    orchestrator.facilityState.rentsCount,
    orchestrator.facilityState.heardBrainSpeech,
  );
  const { generation, draftScreen } = generateFactoryChallengeDraft(nextCarry, rngValueBefore);
  return {
    ...state,
    frame: state.frame + 1,
    battle1OpponentConstructionRngValues: Object.freeze([]),
    draftScreen,
    keyRepeat,
    summaryScreen: CLOSED_SUMMARY_SCREEN_STATE,
    prebattleRoom: null,
    battleRoom: null,
    battleScene: null,
    postwin: null,
    battleSetup: null,
    rngMode: "vblank",
    rngValue: generation.rngValue,
    battleControllerExecFlags: 0,
    roundController: null,
    stagedBattleTurn: null,
    sceneOnPresentation: null,
    factorySwap: null,
    swapReturn: null,
    factoryTerminal: null,
    factoryRoundBattleOrchestrator: null,
    lobbyFreeRoam: null,
    lobbyNpcs: null,
    lobbyAttendant: null,
    attendantRequestHold: false,
    lobbyStreakKept: false,
    prebattleEntry: null,
    factoryCarry: nextCarry,
    pendingGeneratedRound: Object.freeze({ rngValueBefore, carry: nextCarry }),
    resultHold: null,
  };
}

/** rc1: one tick of a result hold (black, input ignored but a round hold's release). */
function tickResultHold(state: EngineState, hold: ResultHoldState, newKeys: ReadonlySet<GbaButton>, keyRepeat: KeyRepeatState): EngineState {
  const rngValue = advanceRngValue(state.rngValue);
  if (releasesRoundHold(hold, newKeys)) {
    const next = enterNextRoundDraft(state, keyRepeat, rngValue);
    if (next !== null) {
      playSelectSe(); // write-only: the press is heard, as at any box
      return next;
    }
  }
  return { ...state, frame: state.frame + 1, keyRepeat, rngMode: "vblank", rngValue, resultHold: advanceResultHold(hold) };
}

/**
 * rc1: on a `lobbySkip` challenge, the tick at which a return span (or a RETIRE warp) has just turned black starts its result hold.
 * `next` is the state the tick computed; the hold keeps it (the picture is drawn black from now on, nothing advances).
 */
function withResultHold(state: EngineState, next: EngineState, kind: ResultHoldState["kind"]): EngineState {
  if (state.lobbySkip !== true || state.appRoute !== "generated-orchestrator") return next;
  return { ...next, rngMode: "vblank", resultHold: createResultHold(kind) };
}

export function createInitialState(
  options: InitialEngineStateOptions = {},
): EngineState {
  return {
    frame: 0,
    appRoute: options.appRoute ?? "generated-orchestrator",
    battleSceneMode: options.battleScene ?? "off",
    battle1OpponentConstructionRngValues: Object.freeze([]),
    draftScreen: createDraftScreenStateFromRentalRecords(ANCHOR_DRAFT_RENTAL_RECORDS),
    keyRepeat: createKeyRepeatState(options.buttonMode),
    summaryScreen: CLOSED_SUMMARY_SCREEN_STATE,
    prebattleRoom: null,
    battleRoom: null,
    battleScene: null,
    postwin: null,
    battleSetup: null,
    rngMode: "vblank",
    rngValue: ANCHOR_RNG_VALUE,
    battleControllerExecFlags: 0,
    roundController: options.battleScenario
      ? createRoundController(options.battleScenario)
      : null,
    stagedBattleTurn: null,
    sceneOnPresentation: null,
    factorySwap: null,
    swapReturn: null,
    factoryTerminal: null,
    factoryRoundBattleOrchestrator: null,
    lobbyFreeRoam: null,
    lobbyNpcs: null,
    lobbyAttendant: null,
    attendantRequestHold: false,
    lobbyStreakKept: false,
    prebattleEntry: null,
    factoryCarry: createInitialFactoryCarry(ANCHOR_FACTORY_METADATA.playerTrainerId),
    pendingGeneratedRound: null,
    presentationRng: createPresentationRngSession(options.presentationSeed, options.presentationRngPolicy),
    ...(options.lobby === "skip" ? { lobbySkip: true as const } : {}),
    ...(options.lobby === "first-line" ? { lobbyFirstLine: true as const } : {}),
    ...(options.openLevel === true ? { openLevel: true as const } : {}),
  };
}

/**
 * Advance the engine by one frame, reproducing battle_factory_screen.c's
 * Select_Task_HandleChooseMons (cursor mode) / Select_Task_HandleMenu (menu
 * mode) input handling: JOY_REPEAT(LEFT/RIGHT) moves the slot cursor (with
 * wrap), JOY_NEW(A) opens the SUMMARY/RENT/OTHERS menu, JOY_REPEAT(UP/DOWN)
 * moves the menu cursor (with wrap), JOY_NEW(B) closes it back to cursor
 * mode. Ball-open animation timing and SUMMARY/RENT selection are out of
 * scope for this stage (S4/S5).
 */
export function tick(state: EngineState, buttons: ReadonlySet<GbaButton>): EngineState {
  const scene = hostBattleSceneCommand(buttons);
  if (scene !== null) {
    // opt1: a host command, no input: the game reads the frame before's buttons again.
    state = { ...state, nextBattleScene: scene };
    buttons = state.keyRepeat.heldKeysRaw;
  }
  if (state.nextBattleScene !== undefined) state = withNextBattleScene(state);
  beginScreenSoundTick(state.frame + 1);
  const next = tickEngineState(state, buttons);
  emitTickSounds(state, next);
  runScheduledScreenSounds();
  // Presentation seam, after the logical frame: one Random2 step per presented battle frame
  // (presentationRngHost.ts). Reads only the battle's identity edge, never gameplay RNG values.
  // Faithful-random bodies activate on their activation frame after that frame's step (liveMovePresentationRng.ts).
  const presentationRng = tickLiveMovePresentationRngSession(
    state.presentationRng ?? createPresentationRngSession(),
    next.factoryRoundBattleOrchestrator ?? null,
    liveMoveRandom2PlanContextAt,
  );
  return next.presentationRng === presentationRng ? next : { ...next, presentationRng };
}

/** opt1: the battle scene the next battle will have. */
export function upcomingBattleScene(state: EngineState): "on" | "off" {
  return state.nextBattleScene ?? state.battleSceneMode;
}

/**
 * opt1: the asked-for battle scene becomes the option as soon as no battle is running: before the round's first battle, or between two
 * (the last one gone, the next intro not begun). A battle keeps the scene it started with to its end.
 */
function withNextBattleScene(state: EngineState): EngineState {
  const { nextBattleScene, ...rest } = state;
  if (nextBattleScene === undefined || nextBattleScene === state.battleSceneMode) return rest;
  const orchestrator = state.factoryRoundBattleOrchestrator;
  if (orchestrator === null) return { ...rest, battleSceneMode: nextBattleScene };
  if (orchestrator.battle !== null || orchestrator.battleStartIntro !== null) return state;
  return {
    ...rest,
    battleSceneMode: nextBattleScene,
    factoryRoundBattleOrchestrator: Object.freeze({ ...orchestrator, config: Object.freeze({ ...orchestrator.config, battleScene: nextBattleScene }) }),
  };
}

function draftSummarySoundContext(draftScreen: EngineState["draftScreen"]) {
  return { bgm: BGM_DRAFT, monFor: (slot: number) => draftScreen.rentals[slot] };
}

/**
 * snd2: the swap screen's SUMMARY cries the party mon it shows (battle_factory_screen.c:2404 ShowPokemonSummaryScreen over gPlayerParty;
 * SpriteCB_Pokemon / ChangeSummaryPokemon cry the summary's own mon), the rentals pic5 draws (factorySwapSummaryRentals), not the opening
 * draft's six. HealPlayerParty runs before the swap question (BattleFactoryPreBattleRoom ReturnToRoomFromBattle), so the cry is the full-HP one.
 */
function factorySwapSummarySoundContext(state: EngineState) {
  return { bgm: BGM_DRAFT, monFor: (slot: number) => factorySwapSummaryRentals(state)[slot] };
}

function continuationMoveSounds(before: PostwinState, after: PostwinState, direction: 1 | -1): boolean {
  const cursor = before.continuationCursorPos;
  if (cursor === null || after === before || before.dialoguePage !== 0) return false;
  if (postwinContinuationChoiceCount(before) === 4) return true;
  return cursor + direction >= 0 && cursor + direction <= 2;
}

/**
 * Ticks since the Lobby entry (the ROM's CB2_LoadMap of the Lobby = 0) after this terminal-branch tick: from the return-to-field postwin clock
 * (loss / won: `entry + 3` is age 105, forfeit 104), from a staged terminal's own age (age 0 = the map load; the RETIRE hand-off terminal starts at
 * its fade-in age, entry + 13), or null when the terminal is not on a Lobby entry.
 */
function lobbyTicksSinceEntry(
  terminalPostwin: PostwinState | null,
  factoryTerminal: FactoryTerminalPresentationState,
): number | null {
  if (terminalPostwin !== null) {
    return terminalPostwin.elapsed - (factoryTerminal.recordDisabled ? BATTLE_EXIT_LOBBY_LOAD_AGE_FORFEIT : BATTLE_EXIT_LOBBY_LOAD_AGE) + 3;
  }
  if (isFactoryTerminalRoundWon(factoryTerminal)) return factoryTerminal.age;
  return factoryTerminal.age - (FACTORY_LOSS_TERMINAL_PROFILE.fieldFirstAge - LOBBY_FADE_IN_AFTER_ENTRY);
}

const NO_KEYS: ReadonlySet<GbaButton> = new Set();

/** rpa18: a summary move selector's last key pass overran its frame, so this tick's main-loop pass never reaches ReadKeys. */
function summaryReadLost(state: EngineState): boolean {
  return summaryMoveSelectReadLost(state.summaryScreen) || battleSummaryReadLost(state.factoryRoundBattleOrchestrator);
}

function tickEngineState(state: EngineState, buttons: ReadonlySet<GbaButton>): EngineState {
  const keyReadLost = state.draftScreen.keyReadLost || summaryReadLost(state)
    // aic3: the action menu after a turn is drawn, but the foe's AI pass holds the main loop past this tick's ReadKeys.
    || battleCommandAiPassReadLost(state.factoryRoundBattleOrchestrator?.battleCommandPresentation);
  const { newKeys, newAndRepeatedKeys, heldKeys, next: keyRepeat } = keyReadLost
    ? { newKeys: NO_KEYS, newAndRepeatedKeys: NO_KEYS, heldKeys: remapHeld(buttons, state.keyRepeat.buttonMode), next: state.keyRepeat }
    : readKeys(buttons, state.keyRepeat);
  if (state.resultHold) return tickResultHold(state, state.resultHold, newKeys, keyRepeat);
  let draftScreen = state.draftScreen.keyReadLost ? { ...state.draftScreen, keyReadLost: false } : state.draftScreen;
  let summaryScreen = advanceSummaryScreen(state.summaryScreen);
  // main.c:366: frontier battles freeze the per-VBlank call. Postwin handles
  // its clear tick and small teardown bursts explicitly below.
  let rngValue =
    state.rngMode === "vblank"
      ? advanceRngValue(state.rngValue)
      : state.rngValue;
  let rngMode = state.rngMode;
  let prebattleRoom: PrebattleRoomState | null = state.prebattleRoom;
  let battleRoom: BattleRoomState | null = state.battleRoom;
  let battleScene: BattleSceneState | null = state.battleScene;
  let postwin: PostwinState | null = state.postwin;
  let battleSetup: BattleSetupState | null = state.battleSetup;
  let battleControllerExecFlags = state.battleControllerExecFlags ?? 0;
  let battle1OpponentConstructionRngValues =
    state.battle1OpponentConstructionRngValues ?? [];
  let roundController = state.roundController;
  let factorySwap = state.factorySwap ?? null;
  const swapReturn = state.swapReturn ?? null;
  let factoryTerminal = state.factoryTerminal;
  let factoryRoundBattleOrchestrator =
    state.factoryRoundBattleOrchestrator;
  const currentOpponent =
    state.factoryRoundBattleOrchestrator?.round.rules.currentOpponent
      ?? state.roundController?.rules.currentOpponent;
  const currentTrainerPresentation = factoryTrainerPresentationForOpponent(
    currentOpponent,
  ) ?? undefined;
  const pendingTerminalCommand = pendingFactoryTerminalCommand(
    factoryRoundBattleOrchestrator,
    roundController,
  );
  if (
    factoryTerminal === null &&
    pendingTerminalCommand !== null
  ) {
    factoryTerminal = createTerminalForRound(pendingTerminalCommand, factoryRoundBattleOrchestrator, state.factoryCarry);
  }

  if (state.factoryRoundBattleOrchestrator?.battleResolutionPresentation) {
    const preAdvanceResolution =
      state.factoryRoundBattleOrchestrator.battleResolutionPresentation;
    factoryRoundBattleOrchestrator = advanceFactoryRoundBattleResolution(
      state.factoryRoundBattleOrchestrator,
      newKeys,
    );
    const generatedRound = factoryRoundBattleOrchestrator.round;
    const generatedCommandType = generatedRound.presentation?.command.type ?? null;
    const generatedPostwin =
      postwin !== null
        ? postwin
        : generatedCommandType === "battleWon"
          ? createPostwinStateFromRound(
              generatedRound,
              // contain213: a presentation throw in the frozen scene degrades it (presentationContainment.ts "field").
              containedBattleResolutionRenderView(preAdvanceResolution, "postwin frozen scene"),
              // sct1: the Factory Head's call scene is chosen from the next battle's number, as `frontier_getbrainstatus`.
              factoryRoundNextBattleBrainStatus(factoryRoundBattleOrchestrator) !== "not-ready",
            )
          : generatedCommandType === "roundLost"
              || generatedCommandType === "roundCompleted"
            ? createBattleReturnHoldState(
                containedBattleResolutionRenderView(preAdvanceResolution, "return-hold frozen scene"),
              )
            : postwin;
    const generatedTerminalCommand = terminalCommandForRound(generatedRound);
    const generatedFactoryTerminal =
      factoryTerminal === null && generatedTerminalCommand !== null
        ? createTerminalForRound(generatedTerminalCommand, factoryRoundBattleOrchestrator, state.factoryCarry)
        : factoryTerminal;
    return {
      ...state,
      frame: state.frame + 1,
      keyRepeat,
      factoryRoundBattleOrchestrator,
      postwin: generatedPostwin,
      factoryTerminal: generatedFactoryTerminal,
      rngMode: "frontierBattle",
      rngValue:
        factoryRoundBattleOrchestrator.battle?.rng.value ?? state.rngValue,
    };
  }

  if (state.factoryRoundBattleOrchestrator?.battleStartIntro) {
    const factoryRoundBattleOrchestrator = advanceFactoryRoundBattleStartIntro(
      state.factoryRoundBattleOrchestrator,
      newKeys,
      // rpa3d: past the inBattle frame the VBlank draws have stopped and rngValue is the live gRngValue the battle starts from
      state.rngMode === "frontierBattle" ? rngValue : undefined,
    );
    const intro = factoryRoundBattleOrchestrator.battleStartIntro;
    return {
      ...state,
      frame: state.frame + 1,
      keyRepeat,
      factoryRoundBattleOrchestrator,
      rngMode:
        intro !== null && intro.elapsed < BATTLE_IN_BATTLE_FIRST_ELAPSED
          ? rngMode
          : "frontierBattle",
      rngValue:
        factoryRoundBattleOrchestrator.battle?.rng.value ?? rngValue,
    };
  }

  if (state.factoryRoundBattleOrchestrator?.battleCommandPresentation) {
    const preAdvanceCommand =
      state.factoryRoundBattleOrchestrator.battleCommandPresentation;
    const factoryRoundBattleOrchestrator = advanceFactoryRoundBattleCommand(
      state.factoryRoundBattleOrchestrator,
      newKeys,
      // btn2: the move menu's D-pad hold counter (battle_controller_player.c:476-479) exists only in the L = A mode.
      state.keyRepeat.buttonMode === "lEqualsA" ? heldKeys : undefined,
    );
    // frf250b: a forfeit ends the battle from the command presentation; the
    // lost-battle return hold freezes the forfeit message scene.
    const forfeitEnded =
      preAdvanceCommand !== null
      && preAdvanceCommand.lifecycle.phase === "forfeit-message"
      && factoryRoundBattleOrchestrator.battle === null
      && postwin === null;
    const forfeitTerminalCommand = forfeitEnded
      ? terminalCommandForRound(factoryRoundBattleOrchestrator.round)
      : null;
    return {
      ...state,
      frame: state.frame + 1,
      keyRepeat,
      factoryRoundBattleOrchestrator,
      ...(forfeitEnded
        ? {
            postwin: createBattleReturnHoldState(
              forfeitFrozenSceneView(preAdvanceCommand),
              FORFEIT_RETURN_TAIL_LEAD,
            ),
            factoryTerminal: factoryTerminal === null && forfeitTerminalCommand !== null
              ? advanceForfeitTerminalAge(
                  disableForfeitRecordQuestion(createTerminalForRound(forfeitTerminalCommand, factoryRoundBattleOrchestrator, state.factoryCarry)),
                )
              : factoryTerminal,
          }
        : {}),
      rngMode: "frontierBattle",
      rngValue:
        factoryRoundBattleOrchestrator.battle?.rng.value ?? state.rngValue,
    };
  }

  if (state.prebattleEntry) {
    // lbb1: the briefing's messages are MSGBOX_DEFAULT and their `\p` waits TextPrinterWaitWithDownArrow: A or B (scripts.inc:38, :208).
    const briefingPress = newKeys.has("A") || newKeys.has("B");
    emitPrebattleEntrySounds(state.prebattleEntry, briefingPress); // snd1, write-only
    const advance = advancePrebattleEntry(state.prebattleEntry, { press: briefingPress });
    let entryNext: EngineState = state;
    if (advance.state !== null && advance.state.phase === "draftFadeIn") {
      // The draft screen runs under its own fade-in (input ignored); the entry owns the frame counter and RNG as usual.
      entryNext = tickEngineState({ ...state, prebattleEntry: null }, new Set<GbaButton>());
    } else {
      entryNext = { ...state, frame: state.frame + 1, keyRepeat, rngMode: "vblank", rngValue };
    }
    if (advance.deal) {
      const deal = dealPrebattleEntry(state.prebattleEntry.carry, state.rngValue);
      const dealt = deal.draft;
      return {
        ...entryNext,
        draftScreen: dealt.draftScreen,
        rngValue: advanceRngValue(dealt.generation.rngValue),
        pendingGeneratedRound: Object.freeze({ rngValueBefore: deal.rngValueBefore, carry: state.prebattleEntry.carry }),
        prebattleEntry: Object.freeze({ ...advance.state!, messages: deal.messages }),
      };
    }
    return { ...entryNext, prebattleEntry: advance.state };
  }

  if (state.lobbyFreeRoam) {
    // Free-roam Lobby overworld owns both input and rendering once the
    // terminal decline chain has handed off (factoryLobbyFreeRoam.ts). A/B
    // are no-ops (silent NPCs, no PC, no exit warp — user decisions), except
    // A facing the singles attendant, which opens the ROM attendant
    // conversation (factoryLobbyAttendant.ts, docs/lbrb-attendant-conversation.md);
    // its door warp starts a new challenge from the live gameplay RNG cursor
    // (nch231, docs/nch231-new-challenge.md).
    if (state.lobbyAttendant) {
      // The attendant script holds lockall: the NPCs neither run nor draw (their snapshot still follows the state).
      if (state.attendantRequestHold && state.lobbyAttendant.saveDialogStarted) {
        const heldNpcs = stepLobbyNpcsTick(state.lobbyNpcs, rngValue, true, state.lobbyFreeRoam);
        return { ...state, frame: state.frame + 1, keyRepeat, lobbyNpcs: heldNpcs.npcs, rngMode: "vblank", rngValue };
      }
      const attendantInput = {
        a: newKeys.has("A"),
        aHeld: heldKeys.has("A"),
        b: newKeys.has("B"),
        up: newAndRepeatedKeys.has("UP"),
        down: newAndRepeatedKeys.has("DOWN"),
      };
      const attendant = advanceFactoryLobbyAttendant(state.lobbyAttendant, attendantInput);
      emitLobbyAttendantSounds(state.lobbyAttendant, attendant, attendantInput); // snd1, write-only
      if (attendant.done === "draft") {
        return enterPrebattleEntry(
          state,
          keyRepeat,
          // opl: the level chosen at the attendant (LV. 50 when absent) and that level's win-streak-active flag (lobbyStreakKept is the
          // current level's: a won round keeps it, a lost or retired one clears it).
          carryForChallengeLevel(state.factoryCarry, attendant.chosenLevel ?? "50", state.lobbyStreakKept),
          rngValue,
        );
      }
      if (attendant.phase === "fade") {
        for (const warp of PREBATTLE_ENTRY_TIMING.warpExtraRng) {
          if (attendant.phaseTick === warp.fadeTick) {
            for (let i = 0; i < warp.extra; i += 1) rngValue = advanceRngValue(rngValue);
          }
        }
      }
      const attendantNpcs = stepLobbyNpcsTick(state.lobbyNpcs, rngValue, !isFactoryLobbyAttendantNpcsReleased(attendant), state.lobbyFreeRoam);
      return {
        ...state,
        frame: state.frame + 1,
        keyRepeat,
        lobbyAttendant: attendant.done === "freeRoam" ? null : attendant,
        lobbyNpcs: attendantNpcs.npcs,
        rngMode: "vblank",
        rngValue: attendantNpcs.rngValue,
      };
    }
    if (
      state.appRoute === "generated-orchestrator" &&
      newKeys.has("A") &&
      isFactoryLobbyFacingSinglesAttendant(state.lobbyFreeRoam)
    ) {
      const lockedNpcs = stepLobbyNpcsTick(state.lobbyNpcs, rngValue, true, state.lobbyFreeRoam);
      emitLobbyAttendantOpenSound(); // snd1, write-only
      return {
        ...state,
        frame: state.frame + 1,
        keyRepeat,
        lobbyAttendant: createFactoryLobbyAttendantState(state.frame, { openLevel: state.openLevel === true }),
        lobbyNpcs: lockedNpcs.npcs,
        rngMode: "vblank",
        rngValue: lockedNpcs.rngValue,
      };
    }
    const lobbyFreeRoam = advanceFactoryLobbyFreeRoam(state.lobbyFreeRoam, {
      heldDirs: lobbyHeldDirections(buttons),
      npcs: lobbyNpcTilesForPlayer(state.lobbyNpcs),
    });
    const roaming = stepLobbyNpcsTick(state.lobbyNpcs, rngValue, false, lobbyFreeRoam);
    return {
      ...state,
      frame: state.frame + 1,
      keyRepeat,
      lobbyFreeRoam,
      lobbyNpcs: roaming.npcs,
      rngMode: "vblank",
      rngValue: roaming.rngValue,
    };
  }

  if (factoryTerminal) {
    const terminalBefore = factoryTerminal;
    // After a won Noland battle the return span's script either warps to the Lobby on age BRAIN_SYMBOL_SCENE_AGE (SE_EXIT, DoWarp) or, when
    // the symbol is new, shows the symbol scene there first (battleRoom.ts): the span, and with it the Lobby, holds on that age until the
    // scene's own warp. Presses go to the scene. ROM: docs/parity-mac/noland-room-scenes.md, "The symbol scene".
    let symbolScene = state.battleRoom;
    let holdSpan = false;
    const brainWin = postwin !== null && isFactoryTerminalRoundWon(factoryTerminal) && currentOpponent?.frontierBrain !== undefined;
    const symbolGranted = brainWin && factoryRoundBattleOrchestrator?.roundOutcome?.symbolGranted === true;
    if (brainWin && symbolScene === null && postwin!.elapsed === BRAIN_SYMBOL_SCENE_AGE - 1) {
      if (symbolGranted) symbolScene = createBrainSymbolSceneState(currentOpponent!.frontierBrain!.status === "gold" ? "gold" : "silver");
      else playScriptSe(SE_EXIT);
    } else if (symbolScene !== null && symbolScene.phase === "brainSymbol" && symbolScene.symbolStage !== "done") {
      if ((newKeys.has("A") || newKeys.has("B")) && battleRoomQuoteInputReady(symbolScene)) {
        if (brainSpeechAcceptPlaysSelect(symbolScene)) playSelectSe();
        symbolScene = battleRoomAcceptedState(symbolScene);
      } else {
        symbolScene = advanceBattleRoom(symbolScene);
      }
      if (brainSymbolSceneFanfareStarts(symbolScene)) playSymbolFanfare(SYMBOL_FANFARE_FRAMES);
      if (brainSymbolSceneWarps(symbolScene)) playScriptSe(SE_EXIT);
      holdSpan = true;
    } else if (symbolScene !== null && symbolScene.phase === "brainSymbol") {
      symbolScene = advanceBattleRoom(symbolScene);
    }
    // The won terminal's clock is the Lobby's (age 0 = the Lobby's map load, FACTORY_ROUND_WON_TERMINAL_PROFILE): on a battle's return
    // span it starts at that load, not at the round's end (ROM: a won Noland battle's Lobby box types out from the fade-in and takes its
    // first press 98 frames after the load, docs/parity-mac/noland-room-scenes.md). The loss terminal's clock includes the span.
    const spanBeforeEntry = postwin !== null && isFactoryTerminalRoundWon(factoryTerminal)
      && lobbyTicksSinceEntry(holdSpan ? postwin : advancePostwin(postwin), factoryTerminal)! <= 0;
    factoryTerminal = spanBeforeEntry ? factoryTerminal : advanceFactoryTerminalPresentation(
      factoryTerminal,
      {
        pressedA: newKeys.has("A"),
        pressedB: newKeys.has("B"),
        pressedUp: newKeys.has("UP"),
        pressedDown: newKeys.has("DOWN"),
      },
    );
    scheduleTerminalStepSounds(terminalBefore, factoryTerminal);
    const completion = factoryTerminalCompletion(factoryTerminal);
    roundController =
      completion !== null &&
      state.roundController?.presentation?.command.commandId ===
        completion.commandId
        ? completeBattlePresentation(state.roundController, completion)
        : state.roundController;
    if (
      completion !== null &&
      factoryRoundBattleOrchestrator?.round.presentation?.command.commandId ===
        completion.commandId
    ) {
      factoryRoundBattleOrchestrator = completeFactoryRoundPresentation(
        factoryRoundBattleOrchestrator,
        completion,
      );
    }
    // docs/factory-lobby-freeroam-ground-truth.md §2: the decline chain's
    // final dismiss closes the farewell box into the free-roam Lobby field
    // (`closemessage` -> `setvar` -> `releaseall`, tick 5093 of the loss
    // timeline). From that box-gone age the app hands input/rendering to the
    // walkable-lobby overworld (factoryLobbyFreeRoam.ts); until then the
    // terminal presentation still owns the screen.
    const freeRoamBoxGoneAge = factoryTerminalDeclineBoxGoneAge(factoryTerminal);
    // lbf1: the ROM's player takes the d-pad on the releaseall frame itself (a DOWN tapped on the dismiss's frame + 2 turns it, ROM vs
    // app on lbf1-r2), the frame the box's last row clears; the hand-off tick therefore steps the walkable Lobby with this tick's input.
    const lobbyFreeRoam =
      freeRoamBoxGoneAge !== null && factoryTerminal.age >= freeRoamBoxGoneAge
        ? state.lobbyFreeRoam ??
          advanceFactoryLobbyFreeRoam(createFactoryLobbyFreeRoamState(), {
            heldDirs: lobbyHeldDirections(buttons),
            npcs: lobbyNpcTilesForPlayer(state.lobbyNpcs),
          })
        : state.lobbyFreeRoam;
    // The Lobby result script runs once at Lobby entry. LostChallenge (Lobby scripts.inc:65-75) clears the
    // win-streak-active flag: the lost challenge's symbols / BP stay, the streak and rents are zero. WonChallenge
    // (:40-59) never clears it (lbr-d1): the streak (+7), symbols, BP and rents are banked and the attendant's next
    // start continues the streak (battle_factory.c:208-212).
    const lobbyEntryOutcome =
      state.lobbyFreeRoam === null &&
      lobbyFreeRoam !== null &&
      state.appRoute === "generated-orchestrator"
        ? factoryRoundBattleOrchestrator?.roundOutcome ?? null
        : null;
    const enteringLobby = lobbyEntryOutcome !== null;
    const roundWon = isFactoryTerminalRoundWon(factoryTerminal);
    const lobbyEntryCarry = lobbyEntryOutcome !== null
      ? advanceFactoryCarry(
          state.factoryCarry,
          roundWon,
          lobbyEntryOutcome,
          factoryRoundBattleOrchestrator!.facilityState.rentsCount,
          // the heard-speech bits live in the save (battledBrainFlags): the next challenge keeps them, win or loss
          factoryRoundBattleOrchestrator!.facilityState.heardBrainSpeech,
        )
      : state.factoryCarry;
    // lbr-g: the return span draws per battleExitRng.ts (E1 + E2 + E3) instead of one draw per tick; a terminal without the span (staged 7th win,
    // age 0 = the Lobby map load) only owes the E3 draws.
    const terminalPostwin = postwin ? (holdSpan ? postwin : advancePostwin(postwin)) : postwin;
    let terminalRngValue = rngValue;
    let terminalRngSteps = 1;
    if (terminalPostwin !== null) {
      terminalRngSteps = lobbyReturnRngSteps(terminalPostwin.elapsed, factoryTerminal.recordDisabled);
      terminalRngValue = state.rngValue;
      let terminalDrawn = 0;
      // dcf3 D1: the exit frame's two draws are RandomlyGivePartyPokerus + PartySpreadPokerus, whose count depends on the first draw.
      if (terminalPostwin.elapsed === POSTWIN_IN_BATTLE_CLEAR_AGE) {
        const exit = battleExitPokerusRoll(
          terminalRngValue,
          factoryRoundBattleOrchestrator === null ? undefined : factoryPartyPokerus(factoryRoundBattleOrchestrator),
        );
        terminalRngValue = exit.rngValue;
        terminalDrawn = terminalRngSteps;
        if (factoryRoundBattleOrchestrator !== null) {
          factoryRoundBattleOrchestrator = withFactoryPartyPokerus(factoryRoundBattleOrchestrator, exit.bytes);
        }
      }
      for (let i = terminalDrawn; i < terminalRngSteps; i += 1) terminalRngValue = advanceRngValue(terminalRngValue);
    } else if (isFactoryTerminalRoundWon(factoryTerminal)) {
      const extra = lobbyLoadExtraRng(factoryTerminal.age);
      for (let i = 0; i < extra; i += 1) terminalRngValue = advanceRngValue(terminalRngValue);
    }
    // lbw3: the ROM's field NPCs run on the entry script's two unlocked ticks and from its final releaseall (this tick sets lobbyFreeRoam).
    let lobbyNpcs = state.lobbyNpcs;
    const ticksSinceEntry = lobbyTicksSinceEntry(terminalPostwin, factoryTerminal);
    if (ticksSinceEntry !== null && ticksSinceEntry >= 0) {
      // The ROM's releaseall lands the frame BEFORE the app's first free-roam tick (the walkable Lobby is handed over one tick late, tick 5093 vs ROM 5092).
      const released = freeRoamBoxGoneAge !== null && factoryTerminal.age >= freeRoamBoxGoneAge - 1;
      const stepped = stepLobbyNpcsTick(
        lobbyNpcs,
        terminalRngValue,
        !released && lobbyNpcsScriptFrozen(ticksSinceEntry),
        lobbyFreeRoam,
      );
      lobbyNpcs = stepped.npcs;
      terminalRngValue = stepped.rngValue;
    }
    const terminalNext: EngineState = {
      ...state,
      factoryCarry: lobbyEntryCarry,
      lobbyNpcs,
      lobbyStreakKept: enteringLobby ? roundWon : state.lobbyStreakKept,
      frame: state.frame + 1,
      keyRepeat,
      // The shared return-to-field span (docs/post-terminal-return-to-lobby-
      // ground-truth.md §3) keeps advancing its own elapsed clock underneath
      // factoryTerminal's own (out-of-this-slice, roundLost/roundCompleted)
      // presentation, exactly as it already does underneath the postwin
      // branch below for WIN -- this branch is the LOSS/roundCompleted
      // sibling of that same requirement (render() prefers this state over
      // factoryTerminal until its own phase reaches "counterRoom").
      postwin: terminalPostwin,
      // the symbol scene keeps its last picture under the span's fade-out; the Lobby's entry clears it
      battleRoom: terminalPostwin !== null && postwinPhase(terminalPostwin.elapsed) !== "counterRoom" ? symbolScene : null,
      factoryTerminal,
      roundController,
      factoryRoundBattleOrchestrator,
      lobbyFreeRoam,
      rngMode: terminalRngSteps === 0 ? "frontierBattle" : "vblank",
      rngValue: terminalRngValue,
    };
    // rc1 (`lobby: "skip"`): the return span's first black frame after a lost battle's fade, or its first one after a won round's battle
    // room (and Noland's symbol scene), starts the result hold in place of the Lobby that would follow.
    if (state.lobbySkip === true && terminalPostwin !== null && !holdSpan && lobbyFreeRoam === null) {
      const age = postwinTailAge(terminalPostwin.elapsed, terminalPostwin.tailLead);
      if (age >= (roundWon ? POSTWIN_SECOND_BLACK_AGE : POSTWIN_BATTLE_BLACK_AGE)) {
        return withResultHold(state, terminalNext, roundWon ? "round" : "end");
      }
    }
    // opt1 (`lobby: "first-line"`): the press that leaves the attendant's first message (its text and arrow still drawn on this tick).
    if (state.lobbyFirstLine === true && state.appRoute === "generated-orchestrator" && lobbyFreeRoam === null && factoryTerminalFirstLineDismissed(factoryTerminal)) {
      return { ...terminalNext, resultHold: createResultHold(roundWon ? "round" : "end", true) };
    }
    return terminalNext;
  }

  if (state.sceneOnPresentation) {
    return {
      ...state,
      frame: state.frame + 1,
      keyRepeat,
      sceneOnPresentation: advanceSceneOnMovePresentation(
        state.sceneOnPresentation,
      ),
      rngMode: "frontierBattle",
    };
  }

  if (state.stagedBattleTurn) {
    const stagedBattleTurn = advanceStagedBattleTurn(
      state.stagedBattleTurn,
      newKeys.has("A"),
    );
    return {
      ...state,
      frame: state.frame + 1,
      keyRepeat,
      stagedBattleTurn,
      rngMode: "frontierBattle",
      rngValue:
        stagedBattleTurn.kernelTransition?.state.rng.value ??
        stagedBattleTurn.presentation?.resolved.state.rngValue ??
        state.rngValue,
      battleControllerExecFlags:
        stagedBattleTurn.phase === "inputReady" ? 1 : 0,
      battleScene: state.battleScene
        ? advanceBattleScene(state.battleScene)
        : state.battleScene,
    };
  }

  if (postwin) {
    let nextPostwin = advancePostwin(postwin);
    if (factorySwap) {
      const advancedFactorySwap = advanceFactorySwapPresentation(
        factorySwap,
        rngValue,
        keyReadLost,
      );
      let nextFactorySwap: FactorySwapPresentationState | null =
        advancedFactorySwap.presentation;
      rngValue = advancedFactorySwap.rngValue;
      if (factoryRoundBattleOrchestrator !== null) {
        const pending =
          factoryRoundBattleOrchestrator.round.presentation?.command;
        const decision = factorySwapRoundDecision(
          nextFactorySwap.controller,
        );
        if (pending?.type === "swapOffer" && decision !== null) {
          factoryRoundBattleOrchestrator = chooseFactoryRoundSwap(
            completeFactoryRoundPresentation(
              factoryRoundBattleOrchestrator,
              { commandId: pending.commandId },
            ),
            decision,
          );
        }
      } else if (roundController !== null) {
        roundController = submitFactorySwapRoundDecision(
          roundController,
          nextFactorySwap,
        );
      }
      let nextSwapReturn: SwapReturnState | null = null;
      if (nextFactorySwap.fieldHandoff === "CB2_ReturnToFieldContinueScript") {
        nextSwapReturn = createSwapReturn(
          nextFactorySwap.controller.scriptResult === false ? "swapped" : "kept",
        );
        nextFactorySwap = null;
      }
      if (nextFactorySwap?.controller.phase === "summaryFade") {
        const summaryBefore = summaryScreen;
        // Task_HandleInput over gPlayerParty (maxMonIndex FRONTIER_PARTY_SIZE - 1, battle_factory_screen.c:2404; BATTLE_PARTY_SUMMARY_MAX_SLOT) in SUMMARY_MODE_NORMAL: UP / DOWN, LEFT / RIGHT (pages), A (Info closes, a Moves page opens the select), B (any page closes).
        summaryScreen = stepSettledBattlePartySummary(summaryScreen, newKeys, factorySwapSummaryRentals(state));
        // rpa23: a confirmed move position switch (SwapMonMoves on gPlayerParty) leaves the party's move order to every later battle.
        const moveSwitch = summaryMoveSwitchSwap(summaryBefore, summaryScreen);
        if (moveSwitch !== null) {
          if (factoryRoundBattleOrchestrator !== null) {
            factoryRoundBattleOrchestrator = switchFactoryRoundPlayerMoves(factoryRoundBattleOrchestrator, summaryScreen.selectedSlot, moveSwitch.first, moveSwitch.second);
          } else if (roundController !== null) {
            roundController = switchRoundPlayerMoves(roundController, summaryScreen.selectedSlot, moveSwitch.first, moveSwitch.second);
          }
        }
        if (battlePartySummaryExitBegins(summaryBefore, summaryScreen)) {
          nextFactorySwap = beginFactorySwapSummaryReturn(nextFactorySwap, summaryScreen.selectedSlot as 0 | 1 | 2);
        }
        scheduleSummaryStepSounds(summaryBefore, summaryScreen, factorySwapSummarySoundContext(state));
      } else if (
        nextFactorySwap !== null &&
        nextFactorySwap.controller.phase !== "summaryReturn"
      ) {
        const directional = (["LEFT", "RIGHT", "UP", "DOWN"] as const)
          .find((button) => newAndRepeatedKeys.has(button));
        const action = (["A", "B"] as const).find((button) => newKeys.has(button));
        if (directional) {
          const pickerBefore = nextFactorySwap.controller;
          nextFactorySwap = handleFactorySwapPresentationInput(
            nextFactorySwap,
            directional,
          );
          // rpa4b: the swap picker's costly landing shares the rental screen's lag frame (the next tick has no ReadKeys)
          if (swapMoveLagsKeys(pickerBefore, nextFactorySwap.controller)) draftScreen = { ...draftScreen, keyReadLost: true };
        } else if (action) {
          nextFactorySwap = handleFactorySwapPresentationInput(
            nextFactorySwap,
            action,
          );
        }
        if (
          nextFactorySwap.controller.phase === "summaryFade" &&
          factorySwap.controller.phase === "playerOptions"
        ) {
          summaryScreen = openSummaryScreen(
            nextFactorySwap.controller.cursor,
            {
              mode: "SUMMARY_MODE_NORMAL",
              returnTarget: "factorySwap",
            },
          );
          // srt1: an A inside the summary return's fade-in opens the summary on the timeline of an A at the fade-in's start
          // (factorySwapSummaryOpensInReturnFade): its phaseElapsed starts there, so the summary screen and its cry catch up.
          for (let i = 0; i < nextFactorySwap.phaseElapsed; i += 1) summaryScreen = advanceSummaryScreen(summaryScreen);
          scheduleSummaryOpenCry(factorySwapSummarySoundContext(state), summaryScreen.selectedSlot, nextFactorySwap.phaseElapsed);
        }
      }
      return {
        ...state,
        frame: state.frame + 1,
        draftScreen,
        keyRepeat,
        postwin: nextPostwin,
        factorySwap: nextFactorySwap,
        swapReturn: nextSwapReturn ?? swapReturn,
        roundController,
        factoryRoundBattleOrchestrator,
        summaryScreen,
        rngMode,
        rngValue,
      };
    }
    if (swapReturn !== null && swapReturn.guideElapsed === null) {
      const elapsed = swapReturn.elapsed + 1;
      const pending = factoryRoundBattleOrchestrator?.round.presentation?.command;
      if (factoryRoundBattleOrchestrator !== null && pending?.type === "swapResolved") {
        factoryRoundBattleOrchestrator = advanceFactoryRoundPresentation(
          completeFactoryRoundPresentation(factoryRoundBattleOrchestrator, { commandId: pending.commandId }),
        );
      }
      for (let i = swapReturnExtraRngSteps(elapsed); i > 0; i -= 1) rngValue = advanceRngValue(rngValue);
      let guideElapsed: number | null = null;
      if (swapReturn.kind === "kept") {
        if (elapsed >= SWAP_RETURN_BOX_TICK) {
          nextPostwin = beginPostwinSwapReturnGuide(nextPostwin, elapsed - SWAP_RETURN_BOX_TICK + 3);
        }
      } else if (
        swapReturnThanksInputReady(swapReturn.elapsed) &&
        (newKeys.has("A") || newKeys.has("B"))
      ) {
        nextPostwin = beginPostwinSwapReturnGuide(nextPostwin, 0);
      }
      if (nextPostwin.swapDeclineElapsed !== null) guideElapsed = nextPostwin.swapDeclineElapsed;
      return {
        ...state,
        frame: state.frame + 1,
        keyRepeat,
        postwin: nextPostwin,
        swapReturn: { ...swapReturn, elapsed, guideElapsed },
        roundController,
        factoryRoundBattleOrchestrator,
        rngMode,
        rngValue,
      };
    }
    if (prebattleRoom) {
      const advancedPrebattleRoom = advancePrebattleRoom(prebattleRoom)!;
      prebattleRoom = advancedPrebattleRoom;
      // EnterBattleRoom's `warp` (pre-battle room scripts.inc:50): DoWarp's PlaySE(SE_EXIT) (field_screen_effect.c:490), on the warp
      // fade's second frame (ROM: the walk-up to Noland, docs/parity-mac/noland-room-scenes.md).
      if (advancedPrebattleRoom.phase === "warpFade" && advancedPrebattleRoom.elapsed === 1) playScriptSe(SE_EXIT);
      if (
        advancedPrebattleRoom.phase === "warpFade" &&
        advancedPrebattleRoom.elapsed === warpFadeToRoomElapsed(currentOpponent)
      ) {
        prebattleRoom = null;
        // Walk-up build step B1: the round state's own opponent.frontierBrain
        // field (not a battle-number/trace check) selects the brain-ready
        // entrance branch here - see battleRoom.ts's battleRoomStateForOpponent
        // doc. Behaviorally identical to the old hardcoded shape whenever
        // frontierBrain is unset (every ordinary opponent). Walk-up build
        // steps B2/B3: each tier's own in-session heard-speech flag (never
        // save-persisted - user decision, out of scope) picks that tier's
        // gated personality speech vs. its short repeat variant -
        // battleRoomStateForOpponent itself derives WHICH tier's content
        // from currentOpponent.frontierBrain.status, so this call only needs
        // to read the matching tier's own flag.
        battleRoom = battleRoomStateForOpponent(
          currentOpponent,
          currentTrainerPresentation,
          factoryRoundBattleOrchestrator !== null
            && factoryHeardBrainSpeech(
              factoryRoundBattleOrchestrator.facilityState,
              currentOpponent?.frontierBrain?.status === "gold" ? "gold" : "silver",
            ),
        );
      }
    } else if (battleRoom) {
      // Every box of the room takes A or B (WaitForAorBPress, TextPrinterWaitWithDownArrow): the brain room's, and (lbb1) the ordinary
      // opponent's intro, `msgbox gStringVar4, MSGBOX_DEFAULT` (battle room scripts.inc:78).
      const roomPress = newKeys.has("A") || newKeys.has("B");
      if (battleRoomQuoteInputReady(battleRoom) && roomPress) {
        const prevBattleRoom = battleRoom;
        if (brainSpeechAcceptPlaysSelect(prevBattleRoom)) playSelectSe();
        battleRoom = battleRoomAcceptedState(battleRoom, state.frame + 1);
        // Walk-up build steps B2/B3: the JSON's own frontier_set
        // FRONTIER_DATA_HEARD_BRAIN_SPEECH moment - fires once, between the
        // personality speech's last box and the always-shown close/cry box
        // (see battleRoomJustFinishedBrainPersonalitySpeech's own doc for
        // why exact-tick fidelity is inconsequential here, and for why this
        // now fires on the ACCEPT tick, not a later advanceBattleRoom tick -
        // the real-close-edge fix landed the last personality box's own
        // close+reopen directly in battleRoomAcceptedState). Marks the SAME
        // tier `prevBattleRoom` was showing (`brainSpeechTier`, set once at
        // brain-room construction) - never hardcoded, so gold and silver
        // each mark only their own independent flag.
        if (
          factoryRoundBattleOrchestrator !== null
          && battleRoomJustFinishedBrainPersonalitySpeech(prevBattleRoom, battleRoom)
        ) {
          factoryRoundBattleOrchestrator = markFactoryBrainSpeechHeard(
            factoryRoundBattleOrchestrator,
            prevBattleRoom.brainSpeechTier === "gold" ? "gold" : "silver",
          );
        }
      } else {
        battleRoom = advanceBattleRoom(battleRoom);
        const extraRngSteps = opponentSetupExtraRngSteps(battleRoom);
        if (extraRngSteps === 1 && battleRoom.transitionPresentation === undefined) {
          const selected = selectFrontierTransition(rngValue);
          rngValue = selected.rngValue;
          battleRoom = {
            ...battleRoom,
            transitionPresentation: selected.presentation,
          };
          if (soundCollecting()) emitBattleStartBgm(false);
        } else {
          for (let i = 0; i < extraRngSteps; i += 1) {
            rngValue = advanceRngValue(rngValue);
          }
        }
        // Walk-up build step B2's own handoff: once the speech (or its
        // repeat variant) closes its final (cry) box and the settle pause
        // elapses, hand off into the SAME beginFactoryRoundBattleStartIntro
        // the ordinary path's own "settled" handoff below already calls -
        // battle 21's existing, already oracle-verified battle-start path,
        // not a new battle entry (docs/noland-walkup-dialogue-scoping.md
        // §1.3/1.4: DoNolandBattle's own closemessage/HealPlayerParty/
        // DoSpecialTrainerBattle sequence).
        // tri1: the handoff frame is the transition's own (ordinaryBattleIntroHandoffElapsed), not ASYMMETRIC_SPIRAL_IN_SEQ's for all.
        if (
          battleRoom.phase === "settled" &&
          battleRoom.elapsed === ordinaryBattleIntroHandoffElapsed(battleRoom, state.appRoute === "generated-orchestrator")
        ) {
          const generatedPending =
            factoryRoundBattleOrchestrator?.round.presentation?.command;
          if (generatedPending?.type === "battleStart") {
            const sceneAssemblyDisplayLag =
              battleIntroSceneAssemblyDisplayLag(
                battleRoom.transitionPresentation,
              );
            battleRoom = null;
            postwin = null;
            factoryRoundBattleOrchestrator =
              beginFactoryRoundBattleStartIntro(
                factoryRoundBattleOrchestrator!,
                sceneAssemblyDisplayLag,
              );
          } else if (battleRoom.encounter === "jenson") {
            battleSetup = createBattleSetup(
              draftScreen,
              "jenson",
              nextPostwin.playerPartyHp,
            );
            const trainerPresentation = battleRoom.trainerPresentation;
            battleRoom = null;
            battleScene = {
              ...INITIAL_BATTLE_SCENE_STATE,
              encounter: "jenson",
              trainerPresentation,
              fightSubmenu: {
                ...CLOSED_FIGHT_SUBMENU_STATE,
                activeMonMoveset: battleSetup.activeMonMoveset,
              },
            };
            postwin = null;
          }
        }
        // The brain branch's own handoff (it settles into "brainSpeechSettled", never "settled"); battleRoom may already be null here.
        // DoNolandBattle's battle start (BRAIN_BATTLE_TRANSITION_START_ELAPSED): the battle BGM and the transition; the battle intro takes
        // over when the transition's clock reaches brainBattleIntroHandoffTe.
        if (
          battleRoom !== null &&
          battleRoom.phase === "brainSpeechSettled" &&
          battleRoom.elapsed === BRAIN_BATTLE_TRANSITION_START_ELAPSED &&
          soundCollecting()
        ) {
          emitBattleStartBgm(true);
        }
        if (
          battleRoom !== null &&
          battleRoom.phase === "brainSpeechSettled" &&
          brainBattleTransitionTe(battleRoom) === brainBattleIntroHandoffTe(battleRoom)
        ) {
          const generatedPending =
            factoryRoundBattleOrchestrator?.round.presentation?.command;
          if (generatedPending?.type === "battleStart") {
            const sceneAssemblyDisplayLag =
              battleIntroSceneAssemblyDisplayLag(
                battleRoom.transitionPresentation,
              );
            battleRoom = null;
            postwin = null;
            factoryRoundBattleOrchestrator =
              beginFactoryRoundBattleStartIntro(
                factoryRoundBattleOrchestrator!,
                sceneAssemblyDisplayLag,
              );
          }
        }
      }
    } else if (
      nextPostwin.healDismissElapsed === null &&
      // lbb1: "Let us restore your POKéMON!" is MSGBOX_DEFAULT (pre-battle room scripts.inc:57): waitbuttonpress = WaitForAorBPress.
      (newKeys.has("A") || newKeys.has("B"))
    ) {
      const healPostwin = nextPostwin;
      nextPostwin = acceptPostwinHealDismiss(nextPostwin);
      if (healPostwin.healDismissElapsed === null && nextPostwin.healDismissElapsed !== null) scheduleHealFanfare(healPostwin.frontierBrain);
    } else if (
      // Walk-up build step A: the brain route's call-scene boxes (phone SE,
      // attendant walk-away/return, 3-page boss message) - each advances on
      // a press the same way the ordinary route's own scouting pages 1-3 do.
      // sct1: A or B (MSGBOX_DEFAULT's waitbuttonpress is WaitForAorBPress;
      // a `\p` page waits in TextPrinterWaitWithDownArrow, A | B, and plays
      // SE_SELECT, text.c:865-882).
      nextPostwin.frontierBrain &&
      nextPostwin.callScenePage !== 0 &&
      nextPostwin.callSceneDismissElapsed === null &&
      postwinCallSceneInputReady(nextPostwin) &&
      (newKeys.has("A") || newKeys.has("B"))
    ) {
      const beforeCallScenePage = nextPostwin;
      nextPostwin = acceptPostwinCallScenePage(nextPostwin);
      if (nextPostwin !== beforeCallScenePage && postwinCallSceneAcceptPlaysSelect(beforeCallScenePage)) playSelectSe();
    } else if (
      nextPostwin.swapDeclineElapsed !== null &&
      nextPostwin.rightThisWayDismissElapsed === null &&
      postwinRightThisWayInputReady(postwin) &&
      // MSGBOX_DEFAULT's waitbuttonpress takes A or B (WaitForAorBPress).
      (newKeys.has("A") || newKeys.has("B"))
    ) {
      nextPostwin = acceptPostwinRightThisWayDismiss(nextPostwin);
      prebattleRoom = { phase: "messageClosing", elapsed: 0 };
    } else if (
      nextPostwin.question !== null &&
      nextPostwin.questionDismissElapsed === null &&
      nextPostwin.questionYesElapsed === null
    ) {
      // RECORD/RETIRE question phase: UP/DOWN move the YES/NO window cursor
      // (default NO), and A resolves the choice -- NO dismisses back to the
      // re-ask, YES takes the branch route (record save / retire warp). The
      // input-ready gate lives inside each reducer (the window must draw).
      // MULTI_YESNO (script_menu.c Task_HandleMultichoiceInput -> Menu_ProcessInputNoWrap, JOY_NEW):
      // UP/DOWN sound only when the cursor moved; A plays one SE_SELECT either way (menu.c:1060).
      const beforeQuestion = nextPostwin;
      if (newKeys.has("UP")) {
        nextPostwin = movePostwinQuestionCursor(nextPostwin, -1);
        if (nextPostwin.questionCursorPos !== beforeQuestion.questionCursorPos) playSelectSe();
      } else if (newKeys.has("DOWN")) {
        nextPostwin = movePostwinQuestionCursor(nextPostwin, 1);
        if (nextPostwin.questionCursorPos !== beforeQuestion.questionCursorPos) playSelectSe();
      } else if (newKeys.has("A")) {
        if (nextPostwin.questionCursorPos === 0) {
          nextPostwin = acceptPostwinQuestionYes(nextPostwin);
        } else {
          nextPostwin = acceptPostwinQuestionDismiss(nextPostwin);
        }
        if (nextPostwin !== beforeQuestion) {
          playSelectSe();
          if (nextPostwin.questionYesElapsed !== null && nextPostwin.question?.kind === "record") schedulePostwinRecordYesSave();
        }
      } else if (newKeys.has("B")) {
        // lbb1: `multichoicedefault 20, 8, MULTI_YESNO, 1, FALSE` does not ignore B (pre-battle room scripts.inc:111, :131): B is
        // MULTI_B_PRESSED wherever the cursor is, which the script sends to AskReadyForOpponent like NO (:115, :135), on the frame A
        // would be taken, with one SE_SELECT (Task_HandleMultichoiceInput, script_menu.c:178-184).
        nextPostwin = acceptPostwinQuestionDismiss(nextPostwin);
        if (nextPostwin !== beforeQuestion) playSelectSe();
      }
    } else if (
      nextPostwin.question !== null &&
      nextPostwin.questionYesElapsed !== null &&
      nextPostwin.recordedMessageDismissElapsed === null &&
      nextPostwin.question.kind === "record" &&
      postwinRecordedInputReady(nextPostwin) &&
      // lbb1: "{PLAYER}'s battle was recorded" is MSGBOX_DEFAULT (BattleTowerLobby scripts.inc:136): A or B (WaitForAorBPress).
      (newKeys.has("A") || newKeys.has("B"))
    ) {
      // RECORD-YES recorded-message hold: the dismiss-A resolves it back to
      // the continuation menu (the re-ask, which drops RECORD per §7a).
      nextPostwin = acceptPostwinRecordedMessageDismiss(nextPostwin);
    } else if (
      nextPostwin.question === null &&
      // fla2: the re-asked menu draws on the tick the question clears (canonical edge) and takes its first input one tick later (ROM key-poll
      // from the question's dismiss A: 44; the stored edge is the accept frame - 1, so the clearing tick would be 43).
      postwin.question === null &&
      postwinContinuationInputReady(nextPostwin)
    ) {
      // MULTI_GO_ON_RECORD_REST_RETIRE / MULTI_GO_ON_REST_RETIRE (script_menu.c, ignoreBPress = TRUE,
      // so B is silent): JOY_NEW. Four entries wrap (Menu_ProcessInput: SE on every press); three do not
      // (Menu_ProcessInputNoWrap: SE only when the cursor moved). A plays SE_SELECT on any entry.
      const beforeContinuationMove = nextPostwin;
      if (newKeys.has("DOWN")) {
        nextPostwin = movePostwinContinuationCursor(nextPostwin, 1);
        if (continuationMoveSounds(beforeContinuationMove, nextPostwin, 1)) playSelectSe();
      } else if (newKeys.has("UP")) {
        nextPostwin = movePostwinContinuationCursor(nextPostwin, -1);
        if (continuationMoveSounds(beforeContinuationMove, nextPostwin, -1)) playSelectSe();
      } else if (newKeys.has("A")) {
        const beforeContinuation = nextPostwin;
        if (
          beforeContinuation.dialoguePage === 0 &&
          beforeContinuation.continuationConfirmElapsed === null &&
          beforeContinuation.continuationCursorPos !== null
        ) playSelectSe();
        nextPostwin = acceptPostwinContinuation(nextPostwin);
        // Source `AskSwapMon` (`pre-battle-room scripts.inc:137-149`)
        // generates the next opponent before the type/style commentary and
        // the swap offer, so pre-generate at the accepted GO ON edge. The
        // orchestrator seam is idempotent and no-ops on staged canonical
        // postwins, mid-battle rounds, or already-published pendings.
        if (
          beforeContinuation.dialoguePage === 0 &&
          nextPostwin.dialoguePage === 1 &&
          factoryRoundBattleOrchestrator !== null
        ) {
          // rpa3: the ROM's script runs the roll a frame after the menu task took A, and that frame's VBlank Random() comes first
          // (main.c VBlankIntr; docs/parity-mac/round-replay.md: the selection starts at offset 1), so the live stream, one step on, starts the roll.
          factoryRoundBattleOrchestrator = preGenerateFactoryRoundNextOpponent(
            factoryRoundBattleOrchestrator,
            advanceRngValue(rngValue),
          );
          // sct1: `factory_getopponentmontype` / `factory_getopponentstyle` read the opponent just rolled (scripts.inc:139-142), so
          // the scouting pages are that opponent's, not the trainer just beaten. No opponent is rolled before the Factory Head
          // (AskSwapBeforeHead), whose route shows "I can't tell you anything about the FACTORY HEAD." instead.
          const upcoming = factoryRoundBattleOrchestrator.pendingNextOpponent;
          if (upcoming !== null && !nextPostwin.frontierBrain) {
            nextPostwin = withPostwinUpcomingOpponentScouting(nextPostwin, upcoming.generation.opponents);
          }
        }
      }
    }
    if (
      nextPostwin.dialoguePage >= 1 &&
      nextPostwin.dialoguePage <= 3 &&
      postwinDialogueInputReady(nextPostwin) &&
      // The scouting pages and AskSwapBeforeHead's line are MSGBOX_DEFAULT: A or B (WaitForAorBPress).
      (newKeys.has("A") || newKeys.has("B"))
    ) {
      // Walk-up build step A, Brief 2: brain's AskSwapBeforeHead short path
      // completes the battle win at dialoguePage 1 (its only scouting-page
      // analogue), not page 3 -- the ordinary route's own last scouting page.
      const completingBattleWin = nextPostwin.frontierBrain
        ? nextPostwin.dialoguePage === 1
        : nextPostwin.dialoguePage === 3;
      nextPostwin = acceptPostwinDialoguePage(nextPostwin);
      if (completingBattleWin && nextPostwin.dialoguePage === 4) {
        const generatedPending =
          factoryRoundBattleOrchestrator?.round.presentation;
        if (generatedPending?.command.type === "battleWon") {
          factoryRoundBattleOrchestrator = advanceFactoryRoundPresentation(
            completeFactoryRoundPresentation(
              factoryRoundBattleOrchestrator!,
              { commandId: generatedPending.command.commandId },
            ),
          );
        } else if (
          roundController?.presentation?.command.type === "battleWon"
        ) {
          roundController = advanceRoundController(
            completeBattlePresentation(roundController, {
              commandId:
                roundController.presentation.command.commandId,
            }),
          );
        }
      }
    }
    if (
      nextPostwin.dialoguePage === 4 &&
      nextPostwin.swapDeclineElapsed === null &&
      postwinDialogueInputReady(nextPostwin)
    ) {
      // MSGBOX_YESNO (script_menu.c ScriptMenu_YesNo -> Menu_ProcessInputNoWrapClearOnChoose, JOY_NEW):
      // UP/DOWN sound only when the cursor moved; A plays SE_SELECT in menu.c and, on NO, once more in
      // Task_HandleYesNoInput (case 1).
      const beforeSwapCursor = nextPostwin.swapCursorPos;
      if (newKeys.has("DOWN")) {
        nextPostwin = movePostwinSwapCursor(nextPostwin, 1);
        if (beforeSwapCursor !== null && nextPostwin.swapCursorPos !== beforeSwapCursor) playSelectSe();
      } else if (newKeys.has("UP")) {
        nextPostwin = movePostwinSwapCursor(nextPostwin, -1);
        if (beforeSwapCursor !== null && nextPostwin.swapCursorPos !== beforeSwapCursor) playSelectSe();
      } else if (newKeys.has("A") || newKeys.has("B")) {
        // B is NO wherever the cursor is (Menu_ProcessInputNoWrapClearOnChoose MENU_B_PRESSED, Task_HandleYesNoInput: one SE_SELECT;
        // ROM: the walk-up to Noland, docs/parity-mac/noland-room-scenes.md).
        const bPressed = !newKeys.has("A");
        if (beforeSwapCursor !== null) {
          playSelectSe();
          if (beforeSwapCursor === 1 && !bPressed) playSelectSe();
        }
        if (nextPostwin.swapCursorPos === 0 && !bPressed) {
          const liveRound =
            factoryRoundBattleOrchestrator?.round ?? roundController;
          const pendingSwap = liveRound === null
            ? null
            : createPendingFactorySwapPresentation(liveRound);
          if (
            factoryRoundBattleOrchestrator !== null
            && pendingSwap === null
          ) {
            throw new Error(
              "generated postwin YES requires its orchestrator swapOffer",
            );
          }
          factorySwap =
            pendingSwap ?? createCanonicalFactorySwapPresentation();
        } else {
          nextPostwin = bPressed ? beginPostwinNextBattleGuide(nextPostwin) : acceptPostwinSwapDecline(nextPostwin);
          const pending =
            factoryRoundBattleOrchestrator?.round.presentation?.command;
          if (pending?.type === "swapOffer") {
            factoryRoundBattleOrchestrator = chooseFactoryRoundSwap(
              completeFactoryRoundPresentation(
                factoryRoundBattleOrchestrator!,
                { commandId: pending.commandId },
              ),
              { type: "decline" },
            );
            const resolved =
              factoryRoundBattleOrchestrator.round.presentation?.command;
            if (resolved?.type !== "swapResolved") {
              throw new Error(
                "generated postwin NO must publish swapResolved",
              );
            }
            factoryRoundBattleOrchestrator =
              advanceFactoryRoundPresentation(
                completeFactoryRoundPresentation(
                  factoryRoundBattleOrchestrator,
                  { commandId: resolved.commandId },
                ),
              );
          }
        }
      }
    }
    // The generic VBlank call above already supplied one step after the
    // mode has resumed. Before the clear tick it supplied none.
    const totalSteps = postwinRngSteps(
      nextPostwin.elapsed,
      nextPostwin.continuationConfirmElapsed,
      nextPostwin.rightThisWayDismissElapsed,
      nextPostwin.frontierBrain,
    );
    const alreadyAdvanced = rngMode === "vblank" ? 1 : 0;
    // lbr-g E3: RETIRE-YES warps to the Lobby; its map load draws 2 / 3 extra on `entry + 3` / `entry + 4`, i.e. before the hand-off at
    // the fade-in frame (POSTWIN_RETIRE_FADE_IN_DELAY = entry + 13).
    const retireLoadExtra =
      nextPostwin.question?.kind === "retire"
        ? lobbyLoadExtraRng(postwinQuestionYesDelay(nextPostwin) - (POSTWIN_RETIRE_FADE_IN_DELAY - LOBBY_FADE_IN_AFTER_ENTRY))
        : 0;
    // dcf3 D1: the exit frame's two draws are RandomlyGivePartyPokerus + PartySpreadPokerus (count depends on the first draw).
    let postwinDrawn = alreadyAdvanced;
    if (nextPostwin.elapsed === POSTWIN_IN_BATTLE_CLEAR_AGE && alreadyAdvanced === 0) {
      const exit = battleExitPokerusRoll(
        rngValue,
        factoryRoundBattleOrchestrator === null ? undefined : factoryPartyPokerus(factoryRoundBattleOrchestrator),
      );
      rngValue = exit.rngValue;
      postwinDrawn = totalSteps;
      if (factoryRoundBattleOrchestrator !== null) {
        factoryRoundBattleOrchestrator = withFactoryPartyPokerus(factoryRoundBattleOrchestrator, exit.bytes);
      }
    }
    for (let i = postwinDrawn; i < totalSteps + retireLoadExtra; i += 1) {
      rngValue = advanceRngValue(rngValue);
    }
    if (
      postwin !== null &&
      nextPostwin.elapsed >= POSTWIN_IN_BATTLE_CLEAR_AGE
    ) {
      rngMode = "vblank";
      battleScene = null;
    }
    // RETIRE-YES (WarpToLobbyLost == the loss script, docs/postwin-record-
    // retire-ground-truth.md §4): at the Lobby-arrival fade-in frame the
    // post-win question hands off to the LOSS terminal at the same age the
    // warp render already used, so input advances LostChallenge exactly as
    // after a loss. The never-matching commandId keeps it from completing a
    // real presentation command.
    const retireHandoff =
      postwin !== null &&
      nextPostwin.question?.kind === "retire" &&
      postwinQuestionYesDelay(nextPostwin) === POSTWIN_RETIRE_FADE_IN_DELAY;
    // rc1 (`lobby: "skip"`): the RETIRE warp's first black frame starts the end hold in place of the Lobby's LostChallenge script.
    const retireBlack =
      state.lobbySkip === true &&
      postwin !== null &&
      nextPostwin.question?.kind === "retire" &&
      postwinQuestionYesDelay(nextPostwin) >= POSTWIN_RETIRE_BLACK_AGE_DELAY;
    const postwinNext: EngineState = {
      ...state,
      frame: state.frame + 1,
      draftScreen,
      keyRepeat,
      summaryScreen,
      prebattleRoom,
      battleRoom,
      battleScene,
      postwin: postwin === null || retireHandoff ? null : nextPostwin,
      battleSetup,
      rngMode,
      rngValue,
      factorySwap,
      swapReturn: nextPostwin.rightThisWayDismissElapsed !== null ? null : swapReturn,
      roundController,
      factoryRoundBattleOrchestrator,
      factoryTerminal: retireHandoff
        ? {
            ...createFactoryTerminalLossPresentation(
              {
                type: "roundLost",
                commandId: -1,
                battleIndex:
                  factoryRoundBattleOrchestrator?.round.rules.battleIndex ??
                  roundController?.rules.battleIndex ??
                  0,
              },
              FACTORY_RETIRE_TERMINAL_PROFILE,
            ),
            age: FACTORY_LOSS_TERMINAL_PROFILE.fieldFirstAge,
          }
        : state.factoryTerminal,
    };
    return retireBlack ? withResultHold(state, postwinNext, "end") : postwinNext;
  }

  if (battleScene) {
    // S6 send-out slice: the only input this window ever reads is A-press
    // #3 (trace tick 1420, docs/battle-scene-notes.md §7.2) during the idle
    // "would like to battle!♥" hold - captured directly into the flat
    // `elapsed` state (battleScene.ts module doc), not a phase transition.
    if (battleScene.sendOutPressElapsed === null && newKeys.has("A") && sendOutPressEligible(SCENE_TICK0 + battleScene.elapsed)) {
      battleScene = { ...battleScene, sendOutPressElapsed: battleScene.elapsed };
    }
    // The faint-text controller publishes its typed owner at the settled
    // input-ready boundary. A fresh A then atomically retains the accepted
    // edge, frozen cursor, and automatic opponent switch-in continuation.
    const nextSceneElapsed = battleScene.elapsed + 1;
    if (
      battleScene.opponentFaintPresentationOwner === null
      && opponentFaintDismissEligible(SCENE_TICK0 + nextSceneElapsed)
    ) {
      battleScene = {
        ...battleScene,
        opponentFaintPresentationOwner: createOpponentFaintPresentationOwner(),
      };
    }
    const opponentFaintOwner = battleScene.opponentFaintPresentationOwner;
    if (opponentFaintOwner !== null && newKeys.has("A")) {
      const storedOwner = storeOpponentFaintDismiss(opponentFaintOwner, nextSceneElapsed);
      if (storedOwner !== opponentFaintOwner) {
        battleScene = { ...battleScene, opponentFaintPresentationOwner: storedOwner };
      }
    }
    // Turn 5's own fainted-message wait-cursor accepts a genuine per-session
    // A edge, then freezes (docs/turn5-resolve-ab-pools-diagnosis.md §11.1)
    // - mirrors sendOutPressElapsed's own "captured directly" idiom.
    // Deliberately NOT threaded through opponentFaintPresentationOwner: that
    // owner is a one-shot latch scoped to turn 13's own resolution/switch-in
    // adapters (§11.1's own "why bare reuse breaks turn 13" analysis).
    if (
      battleScene.turn5FaintDismissElapsed === null
      && newKeys.has("A")
      && turn5RockSlideKoDismissEligible(SCENE_TICK0 + nextSceneElapsed)
    ) {
      battleScene = { ...battleScene, turn5FaintDismissElapsed: nextSceneElapsed };
    }
    const resolutionOwner = battleScene.resolutionOwner ?? null;
    const forcedPartySelect = resolutionOwner?.forcedPartySelect ?? null;
    if (
      resolutionOwner !== null &&
      resolutionOwner.resolution.forcedRequest !== null &&
      forcedPartySelect === null &&
      newKeys.has("A") &&
      turn15KoDismissEligible(SCENE_TICK0 + battleScene.elapsed + 1)
    ) {
      battleScene = {
        ...battleScene,
        resolutionOwner: beginBattleSceneForcedPartySelect(
          resolutionOwner,
          CANONICAL_FORCED_SWITCH_RENTAL_RECORDS,
          CANONICAL_FORCED_SWITCH_PARTY,
        ),
      };
    } else if (resolutionOwner !== null && forcedPartySelect !== null) {
      const previousParty = forcedPartySelect;
      const nextOwner = advanceBattleSceneForcedPartySelect(
        resolutionOwner,
        newKeys,
      );
      const nextParty = nextOwner.forcedPartySelect!;
      // The completed SEND OUT creates a fresh PlayerHandleChooseAction
      // controller. Reset the stale, already-confirmed turn-15 submenu at
      // that relative boundary and carry MAGBY's real moveset into the
      // ordinary FIGHT reducer. This is keyed only to the SEND OUT clock:
      // delaying confirmation moves the handoff with it.
      const fightSubmenu =
        previousParty.sendOutElapsed !== null &&
        nextParty.sendOutElapsed !== null &&
        !partySendOutBattleMenuReady(previousParty.sendOutElapsed) &&
        partySendOutBattleMenuReady(nextParty.sendOutElapsed)
          ? { ...CLOSED_FIGHT_SUBMENU_STATE, activeMonMoveset: rentalMoveset("MAGBY") }
          : battleScene.fightSubmenu;
      battleScene = {
        ...battleScene,
        fightSubmenu,
        resolutionOwner: nextOwner,
      };
    }
    // Turn 17's opponent-faint text is a genuine input gate.  Register only
    // a fresh A edge after the confirmation-relative wait-cursor epoch; an
    // early edge is dropped, and idle time alone can never dismiss it.
    if (
      battleScene.terminalResolution !== null &&
      battleScene.terminalResolution !== undefined &&
      battleScene.terminalResolution.faintDismissElapsed === null &&
      newKeys.has("A") &&
      turn17KoDismissEligible(
        battleScene.elapsed + 1,
        battleScene.terminalResolution.confirmElapsed,
      )
    ) {
      const terminalResolution = storeBattleTerminalPresentationDismiss(
        battleScene.terminalResolution,
        "faint",
        battleScene.elapsed + 1,
      );
      battleScene = {
        ...battleScene,
        terminalResolution,
      };
    }
    // The frontier-win printstring is a second, independent input gate.
    // Store its real A edge once; rendering freezes that exact cursor pose
    // until the trainer-slide controller becomes visible.
    if (
      battleScene.terminalResolution?.faintDismissElapsed !== null &&
      battleScene.terminalResolution?.faintDismissElapsed !== undefined &&
      battleScene.terminalResolution.resultDismissElapsed === null &&
      newKeys.has("A") &&
      turn17OutcomeDismissEligible(
        battleScene.elapsed + 1,
        battleScene.terminalResolution.faintDismissElapsed,
        battleScene.trainerPresentation,
      )
    ) {
      const terminalResolution = storeBattleTerminalPresentationDismiss(
        battleScene.terminalResolution,
        "result",
        battleScene.elapsed + 1,
      );
      battleScene = {
        ...battleScene,
        terminalResolution,
      };
    }
    // DESTIN's expanded Easy Chat quote ends in PAUSE_UNTIL_PRESS. Unlike
    // the prior battle printers this wait draws no cursor, but it remains a
    // genuine one-shot A gate. The accepted edge starts every postwin clock.
    if (
      battleScene.terminalResolution?.resultDismissElapsed !== null &&
      battleScene.terminalResolution?.resultDismissElapsed !== undefined &&
      battleScene.terminalResolution.lossDismissElapsed === null &&
      newKeys.has("A") &&
      turn17LossDismissEligible(
        battleScene.elapsed + 1,
        battleScene.terminalResolution.resultDismissElapsed,
        battleScene.trainerPresentation,
      )
    ) {
      const terminalResolution = storeBattleTerminalPresentationDismiss(
        battleScene.terminalResolution,
        "loss",
        battleScene.elapsed + 1,
      );
      battleScene = {
        ...battleScene,
        terminalResolution,
      };
      const opponentRecords =
        state.roundController?.rules.currentOpponent.rentalRecords;
      postwin = opponentRecords === undefined
        ? createPostwinState()
        : createPostwinStateFromOpponentRentalRecords(opponentRecords);
      battleScene = advanceBattleScene(battleScene);
      return {
        ...state,
        frame: state.frame + 1,
        draftScreen,
        keyRepeat,
        summaryScreen,
        prebattleRoom,
        battleRoom,
        battleScene,
        postwin,
        rngMode,
        rngValue,
      };
    }
    // S7 FIGHT-submenu slice (docs/battle-turn-notes.md §11): the settled
    // action menu's own A-press opens it (FIGHT presumed already
    // highlighted - this engine doesn't model the action menu's own BAG/
    // POKéMON/RUN cursor, out of §11's own scope); nav is JOY_NEW-gated
    // only, no auto-repeat (finding 2, empirically confirmed via the
    // held-DOWN check); B starts the close. The 1-tick display lag must
    // catch up BEFORE this tick's own input is applied (see
    // `advanceFightSubmenuDisplay`'s own doc) - hence this runs before the
    // input checks below, not after.
    const priorFightConfirmElapsed = battleScene.fightSubmenu.confirmElapsed;
    let fightSubmenu = advanceFightSubmenuDisplay(battleScene.fightSubmenu);
    // `battleScene.elapsed` here is still this tick's PRE-increment value
    // (advanceBattleScene hasn't run yet) - the trace tick this tick's own
    // input is read on is one past that (`+1`), same convention `render`'s
    // own `t = TICK0 + elapsed` uses post-increment. `sendOutPressElapsed`
    // above stores the pre-increment value instead (an established, if
    // inconsistent, convention this slice doesn't touch) - kept independent
    // here since `FIGHT_SUBMENU_OPEN_DELAY`/`FIGHT_SUBMENU_CLOSE_DELAY` are
    // pixel-fit directly against the true press tick and would otherwise be
    // off by one (found empirically this session: the app opened/closed
    // exactly 1 tick early against the oracle until this was corrected).
    const sceneT = SCENE_TICK0 + battleScene.elapsed + 1;
    const battle2HandoffTick =
      battleScene.encounter === "jenson" && battleScene.sendOutPressElapsed !== null
        ? sendOutHandoffTick(
            SCENE_TICK0 + battleScene.sendOutPressElapsed,
            battleScene.encounter,
            battleScene.trainerPresentation,
          )
        : null;
    const partySendOutElapsed = battleScene.resolutionOwner
      ?.forcedPartySelect?.sendOutElapsed;
    const currentActiveMoveset = () =>
      partySendOutElapsed !== null &&
      partySendOutElapsed !== undefined &&
      partySendOutBattleMenuReady(partySendOutElapsed)
        ? fightSubmenu.activeMonMoveset
        : activeMonMoveset(draftScreen);
    let latestCompletedCommandHandoff = battleScene.latestCompletedCommandHandoff ?? null;
    let lockedActionOwner = battleScene.resolutionOwner ?? null;
    let terminalResolution = battleScene.terminalResolution ?? null;
    const opponentFaintContinuationAge = opponentFaintContinuationElapsed(
      battleScene.opponentFaintPresentationOwner,
      battleScene.elapsed + 1,
    );
    const genericReopenTransition = latestCompletedCommandHandoff?.reopenGuard === undefined
      ? null
      : consumeNextCommandReopenGuard(
        latestCompletedCommandHandoff.reopenGuard,
        lockedActionOwner,
        fightSubmenu,
        newKeys,
        battleScene.elapsed + 1,
        opponentFaintContinuationAge,
      );
    if (
      latestCompletedCommandHandoff === null
      && isTurn1ChooseActionBounceReset(
        fightSubmenu.confirmElapsed,
        battleScene.elapsed + 1,
      )
    ) {
      // The first completed-command receipt is published at the real
      // HandleInputChooseAction -> DoBounceEffect reset, not at the later A
      // that opens FIGHT. Its semantic epoch content remains immutable
      // through every B-close/A-reopen cycle before turn 2.
      latestCompletedCommandHandoff = resolveTurn1LatestCompletedCommandHandoff(
        battleScene.elapsed + 1,
      );
    }
    if (
      turn2FightCommandPresentationFromLatest(latestCompletedCommandHandoff) === null
      && turn1CompletedResolutionNextCommandHandoffFromLatest(latestCompletedCommandHandoff) !== null
      && isLatestCompletedCommandLifecycleActive(
        latestCompletedCommandHandoff,
        fightSubmenu.openElapsed,
      )
      && isTurn2ChooseActionBounceReset(
        fightSubmenu.confirmElapsed,
        battleScene.elapsed + 1,
      )
    ) {
      latestCompletedCommandHandoff = resolveTurn2LatestCompletedCommandHandoff(
        battleScene.elapsed + 1,
      );
    }
    if (
      turn3FightCommandPresentationFromLatest(latestCompletedCommandHandoff) === null
      && isTurn2LatestCompletedCommandLifecycleActive(
        latestCompletedCommandHandoff,
        fightSubmenu.openElapsed,
      )
      && isTurn3ChooseActionBounceReset(
        fightSubmenu.confirmElapsed,
        battleScene.elapsed + 1,
      )
    ) {
      latestCompletedCommandHandoff = resolveTurn3LatestCompletedCommandHandoff(
        battleScene.elapsed + 1,
      );
    }
    if (
      turn4FightCommandPresentationFromLatest(latestCompletedCommandHandoff) === null
      && isTurn3LatestCompletedCommandLifecycleActive(
        latestCompletedCommandHandoff,
        fightSubmenu.openElapsed,
      )
      && isTurn4ChooseActionBounceReset(
        fightSubmenu.confirmElapsed,
        battleScene.elapsed + 1,
      )
    ) {
      latestCompletedCommandHandoff = resolveTurn4LatestCompletedCommandHandoff(
        battleScene.elapsed + 1,
      );
    }
    if (fightSubmenu.openElapsed === null) {
      const actionReady = battle2HandoffTick === null
        ? sceneT >= MENU_DRAW_TICK
        : actionMenuInputReady(sceneT, battle2HandoffTick);
      if (newKeys.has("A") && actionReady) {
        // S8 engine dependency (docs/battle-menu-notes.md §13c): the FIGHT
        // submenu's moveset is derived fresh from the draft screen's own
        // confirmed rental picks (`draftScreen` is untouched by this branch,
        // so this is stable/idempotent across the whole battle) instead of
        // a battle-1-fixed literal.
        fightSubmenu = openFightSubmenu(battleScene.elapsed + 1, currentActiveMoveset());
      }
    } else if (
      fightSubmenu.closeElapsed === null &&
      fightSubmenu.confirmElapsed === null &&
      sceneT >= SCENE_TICK0 + fightSubmenu.openElapsed + FIGHT_SUBMENU_OPEN_DELAY
    ) {
      // S7 slice A (docs/battle-turn-notes.md §9's 2nd A press, battleMenu.ts's
      // new Slice 7): A on the highlighted move hands off to turn kickoff -
      // once confirmed, `HandleInputChooseMove` is no longer the active
      // controller function (source-confirmed, battleMenu.ts's own Slice 7
      // doc), so no further input (nav, B) is read at all - matching that,
      // this whole branch's own guard excludes `confirmElapsed !== null`
      // above rather than re-checking it per input case. Gated to cursor 0
      // (ROCK_SLIDE, turn 1), 1 (BIND, turn 8, S7 slice P), or 2
      // (DRAGON_BREATH, turn 2, S7 slice E1) - the only three moves this
      // trace's own oracle ground truth covers; SANDSTORM's own confirm
      // timing/text is unverified and out of scope.
      if (newKeys.has("A") && (fightSubmenu.cursor === 0 || fightSubmenu.cursor === 1 || fightSubmenu.cursor === 2)) {
        fightSubmenu = confirmFightMove(fightSubmenu, battleScene.elapsed + 1);
      } else if (newKeys.has("B")) {
        fightSubmenu = closeFightSubmenu(fightSubmenu, battleScene.elapsed + 1);
      } else if (newKeys.has("LEFT")) {
        fightSubmenu = { ...fightSubmenu, cursor: moveFightCursor(fightSubmenu.cursor, "LEFT") };
      } else if (newKeys.has("RIGHT")) {
        fightSubmenu = { ...fightSubmenu, cursor: moveFightCursor(fightSubmenu.cursor, "RIGHT") };
      } else if (newKeys.has("UP")) {
        fightSubmenu = { ...fightSubmenu, cursor: moveFightCursor(fightSubmenu.cursor, "UP") };
      } else if (newKeys.has("DOWN")) {
        fightSubmenu = { ...fightSubmenu, cursor: moveFightCursor(fightSubmenu.cursor, "DOWN") };
      }
    } else if (
      fightSubmenu.closeElapsed !== null &&
      newKeys.has("A") &&
      sceneT >= SCENE_TICK0 + fightSubmenu.closeElapsed + FIGHT_SUBMENU_CLOSE_DELAY
    ) {
      // ISSUES #25 fix: a B-close (`closeElapsed !== null`) used to strand
      // the submenu forever - no other branch's guard could ever fire again
      // (branch 1 needs `openElapsed === null`; the nav branch above needs
      // `closeElapsed === null`; every turn-epoch branch below needs
      // `confirmElapsed !== null`, never set on a B-close). Oracle-proven
      // (docs/battle-menu-notes.md §ISSUES-25): once the close redraw's own
      // round-trip settles (same `FIGHT_SUBMENU_CLOSE_DELAY` gate the resumed
      // action menu's own redraw uses), a fresh A-press reopens FIGHT again -
      // at EVERY turn epoch, not just before the first confirm, and without
      // advancing any `turnNResolved` flag (this is a same-epoch reopen, not
      // a turn boundary). `gMoveSelectionCursor` is real per-battler RAM
      // state that persists across close/reopen exactly as it already
      // persists across turns (the turn-3 reopen below passes its own
      // literal `initialCursor` for the same reason) - modeled generically
      // here by threading the CURRENT (never-reset) `fightSubmenu.cursor`
      // through instead of a literal, rather than special-casing "closed"
      // cursor state separately.
      //
      // `+2` (not the usual `+1` press-tick convention every other
      // `openFightSubmenu` call site here uses): oracle-probed dense against
      // `tools/compare/traces/fight-submenu-reopen.json` (docs/battle-menu-
      // notes.md §ISSUES-25) - this specific reopen's own DMA-wait redraw is
      // pixel-confirmed to land exactly ONE TICK LATER than
      // `FIGHT_SUBMENU_OPEN_DELAY` alone predicts from the true press tick
      // (revealed at pressTick+6, not +5 - the plain `+1` encoding
      // mismatched by a full-frame 7280px/19% diff at the wrong tick,
      // 0 diff once corrected). Unlike the first open / turn-epoch reopens
      // (which re-enter FIGHT from a genuinely fresh `PlayerHandleChooseAction`
      // call after a whole turn's engine processing), this reopen fires while
      // still mid-poll inside the settled action menu's own continuously-live
      // `HandleInputChooseAction` - plausibly a real extra tick of input-
      // buffering latency specific to that path, not proven from source.
      // Encoding the extra tick into `openElapsed` itself (rather than a
      // second reveal-delay constant) delays both consumers of `openElapsed`
      // - the render's `revealTick` and the nav-input gate above - in
      // lockstep, matching what the oracle actually shows for both.
      fightSubmenu = openFightSubmenu(battleScene.elapsed + 2, currentActiveMoveset(), fightSubmenu.cursor, true);
    } else if (
      !isLatestCompletedCommandLifecycleActive(
        latestCompletedCommandHandoff,
        fightSubmenu.openElapsed,
      ) &&
      isLatestCompletedCommandHandoffReady(latestCompletedCommandHandoff)
      && turn1CompletedResolutionNextCommandHandoffFromLatest(
        latestCompletedCommandHandoff,
      ) !== null
      && latestCompletedCommandPresentationEpoch(latestCompletedCommandHandoff) !== null
      &&
      fightSubmenu.confirmElapsed !== null &&
      newKeys.has("A")
    ) {
      // S7 slice E1 (docs/battle-turn-notes.md §12): turn 1's whole
      // resolution has redrawn the settled action menu by now
      // (`ROCK_SLIDE_MENU_REDRAW_DELAY` past its own confirm) - a fresh
      // A-press reopens FIGHT for turn 2, same generic `openFightSubmenu`
      // turn 1's own first open used (cursor rests at slot 0, matching the
      // ground truth: turn 1's own rest was also slot 0 - see
      // `openFightSubmenu`'s own doc for the caveat this doesn't generalize
      // cursor persistence beyond that coincidence).
      fightSubmenu = openFightSubmenu(battleScene.elapsed + 1, activeMonMoveset(draftScreen));
    } else if (
      !isLatestCompletedCommandLifecycleActive(
        latestCompletedCommandHandoff,
        fightSubmenu.openElapsed,
      ) &&
      turn2FightCommandPresentationFromLatest(latestCompletedCommandHandoff) !== null &&
      fightSubmenu.confirmElapsed !== null &&
      newKeys.has("A")
    ) {
      // The source-owned turn-2 receipt makes the settled action menu ready;
      // this later A only opens the turn-3 command lifecycle. Its submenu
      // (including same-turn B-close/A-reopen) consumes the immutable 2197
      // presentation epoch rather than publishing a replacement.
      fightSubmenu = openFightSubmenu(battleScene.elapsed + 1, activeMonMoveset(draftScreen), 2);
    } else if (
      !isLatestCompletedCommandLifecycleActive(
        latestCompletedCommandHandoff,
        fightSubmenu.openElapsed,
      ) &&
      turn3FightCommandPresentationFromLatest(latestCompletedCommandHandoff) !== null &&
      fightSubmenu.confirmElapsed !== null &&
      newKeys.has("A")
    ) {
      // The source-owned turn-3 receipt makes the settled action menu ready;
      // this later A only opens the turn-4 command lifecycle. Its submenu
      // (including same-turn B-close/A-reopen) consumes the immutable 3172
      // presentation epoch rather than publishing a replacement.
      fightSubmenu = openFightSubmenu(battleScene.elapsed + 1, activeMonMoveset(draftScreen));
    } else if (
      !isLatestCompletedCommandLifecycleActive(
        latestCompletedCommandHandoff,
        fightSubmenu.openElapsed,
      ) &&
      turn4FightCommandPresentationFromLatest(latestCompletedCommandHandoff) !== null &&
      fightSubmenu.confirmElapsed !== null &&
      newKeys.has("A")
    ) {
      // The source-owned turn-4 receipt makes the settled menu ready. This
      // later A only opens the turn-5 command lifecycle and retains the
      // immutable epoch through any B-close/A-reopen cycle.
      fightSubmenu = openFightSubmenu(battleScene.elapsed + 1, activeMonMoveset(draftScreen));
    } else if (
      isTurn4LatestCompletedCommandLifecycleActive(
        latestCompletedCommandHandoff,
        fightSubmenu.openElapsed,
      ) &&
      // The turn-1 generic receipt carries an optional presentation epoch;
      // that typed content is the staged early-boundary form and is replaced
      // here by the first 5-13 guard-owned receipt. A later generic receipt
      // has no such epoch and can never re-enter this legacy 4->5 boundary.
      (latestCompletedCommandHandoff === null
        || latestCompletedCommandPresentationEpoch(latestCompletedCommandHandoff) !== null) &&
      fightSubmenu.confirmElapsed !== null &&
      newKeys.has("A") &&
      sceneT >= SCENE_TICK0 + fightSubmenu.confirmElapsed + TURN5_SITRUS_MENU_REOPEN_GATE_DELAY
    ) {
      // The first generic owner is published only at the real settled edge
      // that formerly created the turn-5 receipt.  Its own guard carries
      // every following reopen, so the core never resumes a turn-keyed
      // predecessor/successor ladder after this point.
      latestCompletedCommandHandoff = createCanonicalCompletedCommandChain();
      fightSubmenu = openFightSubmenu(
        battleScene.elapsed + 1,
        activeMonMoveset(draftScreen),
        latestCompletedCommandHandoff.persistedMoveSlot,
      );
    } else if (genericReopenTransition !== null) {
      const successor = genericReopenTransition.handoff ?? latestCompletedCommandHandoff!;
      fightSubmenu = openFightSubmenu(
        battleScene.elapsed + 1,
        currentActiveMoveset(),
        successor.persistedMoveSlot,
      );
      latestCompletedCommandHandoff = successor;
      lockedActionOwner = genericReopenTransition.resolutionOwner;
    } else if (
      lockedActionOwner !== null &&
      lockedActionOwner.followingPresentation !== null &&
      lockedActionOwner.followingPresentation.menuRedrawElapsed === null &&
      partySendOutElapsed !== null &&
      partySendOutElapsed !== undefined &&
      partySendOutBattleMenuReady(partySendOutElapsed) &&
      fightSubmenu.confirmElapsed !== null &&
      newKeys.has("A") &&
      sceneT >= SCENE_TICK0 + fightSubmenu.confirmElapsed + TURN16_FIRE_PUNCH_MENU_REDRAW_DELAY
    ) {
      // Turn 16's confirmation-relative FIRE_PUNCH/burn tail has created a
      // fresh action controller. Preserve that redraw anchor - on the fresh
      // submenu itself, since it must survive until THIS submenu's own
      // confirmation seeds the terminal resolution below - before replacing
      // the old confirmed submenu with turn 17's own state.
      const menuRedrawElapsed =
        fightSubmenu.confirmElapsed + TURN16_FIRE_PUNCH_MENU_REDRAW_DELAY;
      fightSubmenu = openFightSubmenu(
        battleScene.elapsed + 1,
        fightSubmenu.activeMonMoveset,
        fightSubmenu.cursor,
        false,
      );
      lockedActionOwner = storeBattleSceneFollowingResolutionMenuRedraw(
        lockedActionOwner,
        menuRedrawElapsed,
      );
    }
    if (
      lockedActionOwner !== null
      && lockedActionOwner.followingPresentation === null
      && lockedActionOwner.forcedPartySelect !== null
      && lockedActionOwner.forcedPartySelect.sendOutElapsed !== null
      && partySendOutElapsed !== null
      && partySendOutElapsed !== undefined
      && partySendOutBattleMenuReady(partySendOutElapsed)
      && priorFightConfirmElapsed === null
      && fightSubmenu.confirmElapsed !== null
    ) {
      lockedActionOwner = beginBattleSceneFollowingResolution(
        lockedActionOwner,
        canonicalFirePunchResolution().resolution,
        fightSubmenu.confirmElapsed,
      );
    }
    const followingPresentation = lockedActionOwner?.followingPresentation ?? null;
    if (
      terminalResolution === null
      && followingPresentation?.menuRedrawElapsed !== null
      && followingPresentation?.menuRedrawElapsed !== undefined
      && priorFightConfirmElapsed === null
      && fightSubmenu.confirmElapsed !== null
    ) {
      const trainer = currentTrainerPresentation ?? {
        className: "BUG CATCHER",
        name: "DESTIN",
        speechLose: ["PLEASE I NEED", "SOME WATER"] as const,
      };
      terminalResolution = createBattleTerminalResolutionPresentation({
        pendingBoundary: Object.freeze({
          kind: "terminal" as const,
          outcome: "player-win" as const,
        }),
        resultLines: [
          "Player defeated",
          `${trainer.className} ${trainer.name}!`,
        ],
        opponentLossLines: trainer.speechLose,
        confirmElapsed: fightSubmenu.confirmElapsed,
        menuRedrawElapsed: followingPresentation.menuRedrawElapsed,
      });
    }
    battleScene = {
      ...battleScene,
      fightSubmenu,
      latestCompletedCommandHandoff,
      resolutionOwner: lockedActionOwner,
      terminalResolution,
    };
    const previousBattle2RngCalls = battle2HandoffTick === null
      ? 0
      : battle2PreTurnRngCalls(sceneT - 1, battle2HandoffTick);
    const nextBattle2RngCalls = battle2HandoffTick === null
      ? 0
      : battle2PreTurnRngCalls(sceneT, battle2HandoffTick);
    for (let i = previousBattle2RngCalls; i < nextBattle2RngCalls; i += 1) {
      rngValue = advanceRngValue(rngValue);
    }
    if (
      battle2HandoffTick !== null &&
      battleScene.encounter === "jenson" &&
      battleScene.fightSubmenu.confirmElapsed !== null
    ) {
      const confirmTick =
        SCENE_TICK0 + battleScene.fightSubmenu.confirmElapsed;
      const previousTurnCalls = battle2Turn1RngCalls(sceneT - 1, confirmTick);
      const nextTurnCalls = battle2Turn1RngCalls(sceneT, confirmTick);
      for (let i = previousTurnCalls; i < nextTurnCalls; i += 1) {
        rngValue = advanceRngValue(rngValue);
      }
    }
    if (
      battle2HandoffTick !== null &&
      actionMenuInputReady(sceneT, battle2HandoffTick)
    ) {
      battleControllerExecFlags = 1;
    }
    battleScene = advanceBattleScene(battleScene);
    if (
      rngMode === "vblank" &&
      battleScene.elapsed >= BATTLE_IN_BATTLE_FIRST_ELAPSED
    ) {
      rngMode = "frontierBattle";
    }
    return {
      ...state,
      frame: state.frame + 1,
      draftScreen,
      keyRepeat,
      summaryScreen,
      prebattleRoom,
      battleRoom,
      battleScene,
      postwin,
      rngMode,
      rngValue,
      battleControllerExecFlags,
    };
  }

  if (battleRoom) {
    // S6 slice 2c: msgboxIdle's own A-press gate - the only input this
    // window ever reads (ticks 520-717 are input-free, see battleRoom.ts's
    // own "entering" phase doc). Same idiom as prebattleRoom.ts's own
    // "idle" -> "messageClosing" gate: created directly (not via
    // advanceBattleRoom) so this same tick already reflects it - see
    // battleRoom.ts's §8.3 doc for the close-latency derivation.
    // lbb1: the opponent's intro is `msgbox gStringVar4, MSGBOX_DEFAULT` (battle room scripts.inc:78): A or B (WaitForAorBPress).
    if (battleRoomQuoteInputReady(battleRoom) && (newKeys.has("A") || newKeys.has("B"))) {
      battleRoom = alignOrdinaryTransitionClock({ ...battleRoom, phase: "msgboxClosing", elapsed: 0 }, state.frame + 1);
    } else {
      battleRoom = advanceBattleRoom(battleRoom);
      const extraRngSteps = opponentSetupExtraRngSteps(battleRoom);
      if (extraRngSteps > 1 && battleRoom.encounter !== "jenson") {
        battle1OpponentConstructionRngValues = Object.freeze([
          ...battle1OpponentConstructionRngValues,
          rngValue,
        ]);
      }
      if (extraRngSteps === 1 && battleRoom.transitionPresentation === undefined) {
        const selected = selectFrontierTransition(rngValue);
        rngValue = selected.rngValue;
        battleRoom = {
          ...battleRoom,
          transitionPresentation: selected.presentation,
        };
        if (soundCollecting()) emitBattleStartBgm(false);
      } else {
        for (let i = 0; i < extraRngSteps; i += 1) {
          rngValue = advanceRngValue(rngValue);
        }
      }
      // S6 scene-assembly handoff (battleScene.ts doc): the CIRCLES_MEET
      // transition's own post-fade black hold ("settled" phase) is
      // indefinite on its own - this is the fixed elapsed count matching
      // the ground-truth trace's own window start (trace tick 1040).
      // tri1: the transition's own handoff frame (ordinaryBattleIntroHandoffElapsed). CIRCLES_MEET's (197 = trace tick 1040, battleScene.ts's
      // TICK0, the ground-truth trace's window start) was the handoff of every transition here before.
      if (battleRoom?.phase === "settled"
        && battleRoom.elapsed === ordinaryBattleIntroHandoffElapsed(battleRoom, state.appRoute === "generated-orchestrator")) {
        if (state.appRoute === "generated-orchestrator" && state.pendingGeneratedRound !== null) {
          // Chained (post-boot) round: every construction input is already
          // pinned in pendingGeneratedRound (factoryRoundChaining.ts) from
          // the terminal-decline transition, so no live construction-cursor
          // capture is needed here - this route generates battle 1's
          // opponent fresh too, exactly like every later in-round battle
          // (beginFactoryRoundBattleStartIntro's own "every other caller"
          // doc).
          const pending = state.pendingGeneratedRound;
          const sceneAssemblyDisplayLag = battleIntroSceneAssemblyDisplayLag(
            battleRoom.transitionPresentation,
          );
          battleRoom = null;
          return {
            ...state,
            frame: state.frame + 1,
            draftScreen,
            keyRepeat,
            summaryScreen,
            prebattleRoom,
            battleRoom,
            battleScene: null,
            battleSetup: null,
            factoryRoundBattleOrchestrator: beginFactoryRoundBattleStartIntro(
              createPendingRoundOrchestrator(state.battleSceneMode, pending, draftScreen),
              sceneAssemblyDisplayLag,
            ),
            battle1OpponentConstructionRngValues,
            pendingGeneratedRound: null,
            rngMode,
            rngValue,
          };
        } else if (state.appRoute === "generated-orchestrator") {
          if (battle1OpponentConstructionRngValues.length !== 3) {
            throw new Error(
              "generated-orchestrator route requires three live construction cursors",
            );
          }
          const playerRentalRecords = selectedRentalParty(draftScreen);
          const savedRentalRecords = draftScreen.rentals.map(
            ({ source }) => source,
          );
          const roomTrainer =
            battleRoom.trainerPresentation ?? CANONICAL_DESTIN_PRESENTATION;
          const sceneAssemblyDisplayLag = battleIntroSceneAssemblyDisplayLag(
            battleRoom.transitionPresentation,
          );
          battleRoom = null;
          return {
            ...state,
            frame: state.frame + 1,
            draftScreen,
            keyRepeat,
            summaryScreen,
            prebattleRoom,
            battleRoom,
            battleScene: null,
            battleSetup: null,
            factoryRoundBattleOrchestrator: beginFactoryRoundBattleStartIntro(
              createFactoryAnchorSession({
                battleScene: state.battleSceneMode,
                playerRentalRecords,
                savedRentalRecords,
                roomTrainer,
                constructionRngValues:
                  battle1OpponentConstructionRngValues as unknown as readonly [
                    number, number, number,
                  ],
                freshBattleRngValue: ANCHOR_BATTLE_1_BATTLE_INIT_RNG_VALUE,
                // the save's Factory record (the library's `frontier` start record): the anchor round carries it like any other
                factorySymbolsCount: state.factoryCarry.factorySymbolsCount,
                ...(state.factoryCarry.heardBrainSpeech === undefined ? {} : { heardBrainSpeech: state.factoryCarry.heardBrainSpeech }),
              }),
              sceneAssemblyDisplayLag,
            ),
            battle1OpponentConstructionRngValues,
            rngMode,
            rngValue,
          };
        } else {
          battleSetup = createBattleSetup(draftScreen, battleRoom.encounter ?? "destin");
          const trainerPresentation = battleRoom.trainerPresentation;
          battleRoom = null;
          battleScene = {
            ...INITIAL_BATTLE_SCENE_STATE,
            encounter: battleSetup.encounter,
            trainerPresentation,
            fightSubmenu: {
              ...CLOSED_FIGHT_SUBMENU_STATE,
              activeMonMoveset: battleSetup.activeMonMoveset,
            },
          };
        }
      }
    }
    return { ...state, frame: state.frame + 1, draftScreen, keyRepeat, summaryScreen, prebattleRoom, battleRoom, battleScene, battleSetup, battle1OpponentConstructionRngValues, rngMode, rngValue };
  }

  if (prebattleRoom) {
    // Select_Task_Exit's fade + CB2_ReturnToFieldContinueScript's field-script
    // resume own the screen exclusively from here - no input is processed.
    // But Select_DestroyAllSprites/DestroyTask(fadeSpeciesNameTaskId) etc.
    // (battle_factory_screen.c:1512-1519) only run once the fade itself
    // completes (`if (!UpdatePaletteFade())`, state 1) - so every ball still
    // rented keeps its SpriteCB_Pokeball idle/rock anim (and RNG roll) alive
    // through the whole "fadingOut" phase, oracle-confirmed this session
    // (dense diff against a frozen-draftScreen render left ~1-14% of the
    // frame wrong on every fadingOut tick; advancing ballAnims here closed
    // it). Once the fade reaches "black", the sprites are gone for good.
    if (prebattleRoom.phase === "fadingOut") {
      const ballAnims = draftScreen.ballAnims.slice();
      for (let i = 0; i < ballAnims.length; i += 1) {
        const anim = ballAnims[i];
        if (!anim) continue;
        const result = advanceBallAnim(anim, rngValue, i === 0, false);
        ballAnims[i] = result.state;
        rngValue = result.rngValue;
      }
      draftScreen = { ...draftScreen, ballAnims };
    }
    // S6 slice 1a: MSGBOX_DEFAULT's own A-press gate (prebattleRoom.ts's
    // "messageClosing" doc) - the only input this screen ever reads. Created
    // directly (not via advancePrebattleRoom) so this same tick already
    // reflects it, matching every other same-tick-state-creation site in
    // this file (e.g. the "wasAccepting" branch below).
    // lbb1: "Right this way, please!" is MSGBOX_DEFAULT (pre-battle room scripts.inc:44): A or B (WaitForAorBPress), as on the later walks.
    if (prebattleRoom.phase === "idle" && (newKeys.has("A") || newKeys.has("B"))) {
      prebattleRoom = { phase: "messageClosing", elapsed: 0 };
    } else {
      prebattleRoom = advancePrebattleRoom(prebattleRoom);
      // snd1: the first walk's EnterBattleRoom warp plays DoWarp's SE_EXIT too (field_screen_effect.c:490), on the warp fade's
      // second frame like the later walks (ROM: battle1-swapyes-b frame 484, tools/audio/fixtures/snd1-first-walk-window.json).
      if (prebattleRoom?.phase === "warpFade" && prebattleRoom.elapsed === 1) playScriptSe(SE_EXIT);
      // S6 slice 2a handoff (battleRoom.ts doc): the warp fade holds solid
      // black indefinitely on its own (WARP_FADE_OUT clamps once fully
      // faded) - this is the one fixed elapsed count at which the
      // ground-truth trace's room actually becomes visible again.
      if (prebattleRoom?.phase === "warpFade" && prebattleRoom.elapsed === WARP_FADE_TO_ROOM_ELAPSED) {
        prebattleRoom = null;
        battleRoom = {
          ...INITIAL_BATTLE_ROOM_STATE,
          trainerPresentation:
            currentTrainerPresentation
            ?? (state.appRoute === "generated-orchestrator"
              ? pendingRoundFirstTrainer(state.battleSceneMode, state.pendingGeneratedRound, draftScreen)
              : undefined),
        };
      }
    }
    return { ...state, frame: state.frame + 1, draftScreen, keyRepeat, summaryScreen, prebattleRoom, battleRoom, battleScene, rngValue };
  }

  if (summaryScreen.transition) {
    // Select_Task_OpenSummaryScreen's STATE_SUMMARY_FADE/CLEAN/SHOW (and the
    // symmetric close path) own the screen exclusively while a fade is in
    // flight - the draft screen's own tasks are torn down/frozen, so no
    // input is processed and none of its per-tick redraw state advances.
  } else if (summaryScreen.pageTransition || summaryScreen.monTransition) {
    // ChangePage and ChangeSummaryPokemon replace Task_HandleInput, so all
    // fresh input is rejected until their task returns input ownership.
  } else if (summaryScreen.isOpen) {
    // pokemon_summary_screen.c Task_HandleInput's exact directional priority.
    const summaryBefore = summaryScreen;
    if (summaryScreen.moveSelect) {
      const populatedMoves = draftScreen.rentals[summaryScreen.selectedSlot]?.moves.map((move) => move.id !== 0);
      const moveReadLoss = (index: number) =>
        summaryMoveStepReadLoss(draftScreen.rentals[summaryScreen.selectedSlot]?.moves[index], summaryScreen.page);
      if (newKeys.has("UP")) {
        summaryScreen = requestSummaryMoveSelectionChange(summaryScreen, "up", populatedMoves, moveReadLoss);
      } else if (newKeys.has("DOWN")) {
        summaryScreen = requestSummaryMoveSelectionChange(summaryScreen, "down", populatedMoves, moveReadLoss);
      } else if (newKeys.has("A") || newKeys.has("B")) {
        summaryScreen = requestSummaryMoveSelectClose(summaryScreen);
      }
    } else if (newKeys.has("UP")) summaryScreen = requestSummaryMonChange(summaryScreen, "up");
    else if (newKeys.has("DOWN")) summaryScreen = requestSummaryMonChange(summaryScreen, "down");
    else if (newKeys.has("LEFT")) summaryScreen = requestSummaryPageChange(summaryScreen, "left");
    else if (newKeys.has("RIGHT")) summaryScreen = requestSummaryPageChange(summaryScreen, "right");
    else if (newKeys.has("A")) {
      // Task_HandleInput :1556-1560: A on the Info page closes the summary like B.
      summaryScreen =
        summaryScreen.page === "info"
          ? requestSummaryScreenExit(summaryScreen)
          : requestSummaryMoveSelect(
              summaryScreen,
              summaryMoveSelectOpenReadLoss(draftScreen.rentals[summaryScreen.selectedSlot]?.moves[0], summaryScreen.page),
            );
    } else if (newKeys.has("B")) summaryScreen = requestSummaryScreenExit(summaryScreen);
    scheduleSummaryStepSounds(summaryBefore, summaryScreen, draftSummarySoundContext(draftScreen));
    if (summaryScreen.transition?.direction === "toDraft" && summaryScreen.returnTarget === "draft") {
      // CloseSummaryScreen stores gLastViewedMonIndex (:1519); CB2_InitSelectScreen restores cursorPos from it (battle_factory_screen.c:1242).
      // nmc1: the return leaves the species name's base red at the message box red (speciesNameFadeAfterSummary).
      draftScreen = { ...draftScreen, cursorPos: summaryScreen.selectedSlot, speciesNameFade: speciesNameFadeAfterSummary(draftScreen.speciesNameFade) };
    }
  } else {
    let monPic = advanceMonPic(draftScreen.monPic);
    let cursorRedraw = advanceCursorRedraw(draftScreen.cursorRedraw);
    let menuHighlightRedraw = advanceMenuHighlightRedraw(draftScreen.menuHighlightRedraw);
    let rentConfirmRedraw = advanceRentConfirmRedraw(draftScreen.rentConfirmRedraw);
    let yesNoCursorRedraw = advanceMenuHighlightRedraw(draftScreen.yesNoCursorRedraw);
    let speciesNameFade = advanceSpeciesNameFade(draftScreen.speciesNameFade);

    // SpriteCB_Pokeball (ballAnim.ts): every currently-rented ball's idle/
    // rocking anim advances every tick regardless of menu state, each
    // potentially consuming a further Random() draw this tick - EXCEPT a
    // ball listed in `ballAnimStall` (ISSUES #6: a cursor move or RENT/
    // DESELECT confirm on the previous tick stalls it exactly one tick -
    // see DraftScreenState.ballAnimStall doc).
    const ballAnims = draftScreen.ballAnims.slice();
    const stalledSlots = draftScreen.ballAnimStall;
    // bal1: the ROM screen shows the post-advance ball tile, except on the heavy
    // iterations (affine mon-pic sprites: popup opening/open, or the 3 chosen-mon
    // pics once all 3 rents are confirmed), which show the previous one - see
    // ballAnim.ts advanceDraftBallAnim and docs/bal1-rented-ball-display.md.
    const revealStallActive = isRevealStallActive(draftScreen.confirmReveal);
    const heavyBallFrame =
      monPic.phase === "opening" || monPic.phase === "open" || isMonsConfirmed(draftScreen.selectingMonsState);
    for (let i = 0; i < ballAnims.length; i += 1) {
      const anim = ballAnims[i];
      if (!anim) continue;
      if (stalledSlots.includes(i)) continue;
      const result = draftScreen.chainedDraft
        ? advanceDraftBallAnim(anim, rngValue, heavyBallFrame)
        : advanceBallAnim(anim, rngValue, i === 0, revealStallActive);
      ballAnims[i] = result.state;
      rngValue = result.rngValue;
    }
    // Slots active *before* this tick's own action mutates ballAnims - what
    // a LEFT/RIGHT move or RENT/DESELECT confirm below (if either fires)
    // stalls starting next tick.
    const activeSlotsBeforeAction = ballAnims.reduce<number[]>((acc, a, i) => {
      if (a) acc.push(i);
      return acc;
    }, []);
    let ballAnimStall: readonly number[] = [];
    let nextKeyReadLost = false;

    // docs/confirm-flow-notes.md: the 3rd RENT confirm's own selectingMonsState++
    // (applied on a prior tick, below) ends cursor/menu input permanently -
    // Select_Task_HandleYesNo takes over once the confirm's own popup close
    // (monPic, unchanged) finishes. See confirmReveal.ts.
    const confirmed = isMonsConfirmed(draftScreen.selectingMonsState);
    const wasClosingAtZero = draftScreen.confirmReveal?.phase === "closing" && draftScreen.confirmReveal.elapsed === 0;
    const wasClosing = draftScreen.confirmReveal?.phase === "closing";
    let confirmReveal = advanceConfirmReveal(draftScreen.confirmReveal);
    // ISSUES #13 residual (see DraftScreenState.closingFlashResidual's doc):
    // the closing zoom-out's own final width-1 flash pixel is still visible
    // on screen the one tick confirmReveal itself goes null.
    const closingFlashResidual = wasClosing && confirmReveal === null;
    // S5 final slice: the accept path's closing/un-reveal (same 20-tick
    // teardown as decline, see prebattleRoom.ts's module doc) just finished -
    // hand off to the exit fade instead of resuming cursor-mode input.
    const wasAccepting = draftScreen.confirmReveal?.phase === "closing" && draftScreen.confirmReveal.accepting === true;
    if (wasAccepting && confirmReveal === null) {
      prebattleRoom = INITIAL_PREBATTLE_ROOM_STATE;
    }
    if (wasClosingAtZero && confirmReveal?.phase === "closing" && confirmReveal.elapsed === 1) {
      // battle_factory_screen.c:1556/1567: a decline sets fadeSpeciesNameActive
      // TRUE the same *source* statement as Select_DeclineChosenMons, but
      // RAM-probing confirm-decline.json's actual decline (tools/probe/
      // ram-probe.py) shows the real `active` flag flips one tick after
      // monPicAnimating/selectingMonsState/mons[2].selectedId - all 3 of
      // which flip in lockstep with THIS engine's own decline branch below,
      // at the same tick the A/B press registers. So this engine's decline
      // branch is NOT firing early (ISSUES #12's prior hypothesis, disproven
      // this session - ISSUES #12 has the full evidence trail and the
      // separate real root cause of the 253-255 residual, a ball-render
      // hold gap, unrelated to this timing): this +1 IS the correct, real
      // compensation for a genuine one-tick-later flip of this one flag,
      // kept as-is.
      // battle_factory_screen.c:1547-1549: A-on-YES does NOT set
      // fadeSpeciesNameActive (only the decline/B branches do) - the whole
      // species-name window is being torn down anyway as part of the exit,
      // so this only matters if a future trace needs the fade's internal
      // state, not for any pixel this slice renders.
      if (!draftScreen.confirmReveal?.accepting) {
        speciesNameFade = activateSpeciesNameFade(speciesNameFade);
      }
      // ISSUES #13: Select_Task_CloseChosenMonPics's own per-frame creation
      // cost (same family as Select_CreateChosenMonsSprites's reveal-side
      // cost, ISSUES #9) stalls every still-active ball's own internal
      // cmdIndex advance by exactly 1 more tick, landing here (closing
      // elapsed 0->1, the same tick the un-reveal's window-shrink task
      // itself gets created). RAM/pixel-verified via confirm-decline.json's
      // grid-slot ball icons (slot0 at x16-48/y48-80, slot1 at x51-83/
      // y48-80): the app rendered every subsequent MOVING_CMDS tile
      // transition exactly 1 tick before the oracle, for the REST of the
      // trace (including frames well past confirmReveal going null, e.g.
      // 286/294/302) - a permanent downstream shift only explainable by a
      // genuine one-tick internal stall (not a brief display-only lag like
      // isRevealStallActive, which self-corrects and can't cascade past its
      // own active window). Reuses the exact ballAnimStall mechanism
      // ISSUES #6 already established for cursor moves/RENT confirms (skip
      // advanceBallAnim entirely for these slots on the next tick) - the
      // declined slot is already null by this point so activeSlotsBeforeAction
      // naturally excludes it, no filter needed.
      ballAnimStall = activeSlotsBeforeAction;
    }
    if (confirmed && !confirmReveal && monPic.phase === "closed" && !wasAccepting) {
      confirmReveal = INITIAL_CONFIRM_REVEAL_STATE;
      // Select_ShowYesNoOptions resets yesNoCursorPos to YES every time the
      // popup (re)shows - relevant once a decline lets the 3rd pick re-open.
      draftScreen = { ...draftScreen, yesNoCursorPos: INITIAL_YES_NO_CURSOR_POS };
    }

    // Select_Task_HandleChooseMons (battle_factory_screen.c:1671-1673) early-
    // returns while sFactorySelectScreen->monPicAnimating is TRUE, dropping
    // LEFT/RIGHT/A-open alike - see isCursorInputReady's doc for the
    // RAM-verified gate window.
    if (confirmReveal) {
      // A reveal/YES-NO/un-reveal is in flight - only STATE_YESNO_SHOW_OPTIONS
      // (confirmReveal.phase === "shown") ever reads input; the flash/window/
      // closing sub-phases are all animation-only, matching monPicAnimating's
      // own blanket lockout (see isCursorInputReady's doc, same family).
      if (confirmReveal.phase === "shown") {
        if (newAndRepeatedKeys.has("UP") || newAndRepeatedKeys.has("DOWN")) {
          playSelectSe(); // Select_Task_HandleYesNo :1573/:1578
          // Select_UpdateYesNoCursorPosition (:1390-1409): JOY_REPEAT-gated
          // 0<->1 toggle (see confirmReveal.ts's toggleYesNoCursor doc).
          yesNoCursorRedraw = { fromMenuCursorPos: draftScreen.yesNoCursorPos, elapsed: 0 };
          draftScreen = { ...draftScreen, yesNoCursorPos: toggleYesNoCursor(draftScreen.yesNoCursorPos) };
        } else if (newKeys.has("B") || (newKeys.has("A") && draftScreen.yesNoCursorPos === 1)) {
          playSelectSe(); // :1543 (A) / :1564 (B)
          // docs/confirm-flow-notes.md §3: B-anywhere-in-YES/NO and A-on-NO
          // are source-identical decline paths - both erase the popup, drop
          // the 3rd pick (same slot RENT put it in - cursorPos never moved),
          // and start the 20-tick un-reveal (confirmReveal.ts's "closing").
          const slot = draftScreen.cursorPos;
          const decliningSpecies = chosenMonSpecies(draftScreen);
          const decliningPersonalities = chosenMonPersonalities(draftScreen);
          // ISSUES #12: the window's background ball-grid layer keeps
          // rendering this slot as still-selected (frozen on its last live
          // frame) through the same elapsed 0-2 hold decliningSpecies covers
          // above - see ConfirmRevealState.decliningBallAnim's doc.
          const decliningBallAnim = draftScreen.ballAnims[slot];
          const { selectedIds, selectingMonsState } = applyDeselect(draftScreen.selectedIds, draftScreen.selectingMonsState, slot);
          ballAnims[slot] = null;
          // Select_PrintSelectMonString is the same text-printer function
          // RENT/DESELECT's own confirm uses - same knock-on stall for every
          // OTHER currently-rented ball (see DraftScreenState.ballAnimStall doc).
          ballAnimStall = activeSlotsBeforeAction.filter((i) => i !== slot);
          // Select_PrintSelectMonString's own redraw lag applies here too -
          // reuse RentConfirmRedrawState's exact fromMessage/elapsed<2 hold
          // (see RentConfirmRedrawState doc; fromSelected is inert here since
          // the RENT/DESELECT popup label it also covers isn't on screen).
          rentConfirmRedraw = { fromMessage: draftScreen.message, fromSelected: true, elapsed: 0 };
          draftScreen = {
            ...draftScreen,
            selectedIds,
            selectingMonsState,
            message: selectMonMessage(selectingMonsState),
          };
          confirmReveal = { phase: "closing", elapsed: 0, decliningSpecies, decliningPersonalities, decliningBallAnim };
        } else if (newKeys.has("A") && draftScreen.yesNoCursorPos === 0) {
          playSelectSe(); // :1543
          // battle_factory_screen.c:1544-1550: A-on-YES calls the SAME
          // Select_HideChosenMons() decline uses (see prebattleRoom.ts's
          // module doc) - the identical 20-tick closing/un-reveal, just with
          // no deselection (nothing about the 3 picks changes, so no
          // decliningSpecies/decliningBallAnim snapshot is needed - the ball
          // grid behind the shrinking window keeps reading live state, which
          // stays valid throughout). ISSUES #14: preCloseBallAnims snapshots
          // every ball's pre-tick state so the window's very next render
          // (elapsed 1) can freeze it for one tick - see that field's doc.
          confirmReveal = { phase: "closing", elapsed: 0, accepting: true, preCloseBallAnims: draftScreen.ballAnims };
        }
      }
    } else if (confirmed) {
      // Still waiting for the 3rd confirm's own popup close (monPic) to
      // finish before the reveal can start - no input processed either way.
    } else if (draftScreen.mode === "cursor" && isCursorInputReady(monPic)) {
      if (newAndRepeatedKeys.has("RIGHT")) {
        playSelectSe(); // Select_Task_HandleChooseMons :1702
        const nextCursorPos = moveCursor(draftScreen.cursorPos, 1);
        cursorRedraw = { fromCursorPos: draftScreen.cursorPos, elapsed: 0, fast: activeSlotsBeforeAction.length >= 2 };
        // one lag frame (rpa1b, ROM-traced): the costly print overruns, the next frame has neither ReadKeys nor AnimateSprites
        nextKeyReadLost = cursorMoveLagsKeys(draftScreen.slots[nextCursorPos]!.species, draftScreen.slots[nextCursorPos]!.category);
        if (nextKeyReadLost) ballAnimStall = activeSlotsBeforeAction;
        draftScreen = { ...draftScreen, cursorPos: nextCursorPos, hasActed: true };
      } else if (newAndRepeatedKeys.has("LEFT")) {
        playSelectSe(); // :1695
        const nextCursorPos = moveCursor(draftScreen.cursorPos, -1);
        cursorRedraw = { fromCursorPos: draftScreen.cursorPos, elapsed: 0, fast: activeSlotsBeforeAction.length >= 2 };
        // one lag frame (rpa1b, ROM-traced): the costly print overruns, the next frame has neither ReadKeys nor AnimateSprites
        nextKeyReadLost = cursorMoveLagsKeys(draftScreen.slots[nextCursorPos]!.species, draftScreen.slots[nextCursorPos]!.category);
        if (nextKeyReadLost) ballAnimStall = activeSlotsBeforeAction;
        draftScreen = { ...draftScreen, cursorPos: nextCursorPos, hasActed: true };
      } else if (newKeys.has("A")) {
        playSelectSe(); // :1688
        monPic = openMonPic(draftScreen.hasActed, draftScreen.hasOpenedMonPic);
        draftScreen = { ...draftScreen, mode: "menu", menuCursorPos: 0, hasOpenedMonPic: true, popupPreErased: false };
        // battle_factory_screen.c:1689 - opening the popup pauses the breathe
        // (frozen, not reset - see speciesNameFade.ts doc).
        speciesNameFade = deactivateSpeciesNameFade(speciesNameFade);
      }
    } else if (draftScreen.mode === "invalid") {
      // STATE_CHOOSE_MONS_INVALID (:1696-1706): only A is read (the pic is open, so
      // monPicAnimating is FALSE); it closes the pic and restores the select prompt.
      if (newKeys.has("A")) {
        playSelectSe(); // :1698
        rentConfirmRedraw = { fromMessage: draftScreen.message, fromSelected: false, elapsed: 0 };
        ballAnimStall = activeSlotsBeforeAction;
        draftScreen = {
          ...draftScreen,
          mode: "cursor",
          message: selectMonMessage(draftScreen.selectingMonsState),
          popupPreErased: true,
        };
        monPic = closeMonPic(monPic.variant);
        speciesNameFade = activateSpeciesNameFade(speciesNameFade);
      }
    } else if (draftScreen.mode === "menu" && summaryScreen.inputLockTicks > 0) {
      // dsr1: back from the summary, Select_Task_HandleMenu sits in STATE_MENU_REINIT until !gPaletteFade.active
      // (battle_factory_screen.c:1651); no key is read (SUMMARY_DRAFT_RETURN_INPUT_TICKS).
    } else if (isMonPicInputReady(monPic)) {
      // Select_Task_HandleMenu's STATE_MENU_HANDLE_INPUT: only reachable once
      // the mon pic finishes opening (see monPic.ts).
      if (newAndRepeatedKeys.has("DOWN")) {
        playSelectSe(); // Select_Task_HandleMenu :1647
        menuHighlightRedraw = { fromMenuCursorPos: draftScreen.menuCursorPos, elapsed: 0 };
        draftScreen = { ...draftScreen, menuCursorPos: moveMenuCursor(draftScreen.menuCursorPos, 1), hasActed: true };
      } else if (newAndRepeatedKeys.has("UP")) {
        playSelectSe(); // :1642
        menuHighlightRedraw = { fromMenuCursorPos: draftScreen.menuCursorPos, elapsed: 0 };
        draftScreen = { ...draftScreen, menuCursorPos: moveMenuCursor(draftScreen.menuCursorPos, -1), hasActed: true };
      } else if (newKeys.has("B")) {
        playSelectSe(); // :1633
        draftScreen = { ...draftScreen, mode: "cursor" };
        monPic = closeMonPic(monPic.variant, true);
        // battle_factory_screen.c:1636 - B-close resumes the breathe.
        speciesNameFade = activateSpeciesNameFade(speciesNameFade);
      } else if (newKeys.has("A") && draftScreen.menuCursorPos === MENU_OPTION_SUMMARY) {
        playSelectSe(); // :1607
        summaryScreen = openSummaryScreen(draftScreen.cursorPos);
        scheduleSummaryOpenCry(draftSummarySoundContext(draftScreen), draftScreen.cursorPos);
      } else if (newKeys.has("A") && draftScreen.menuCursorPos === MENU_OPTION_RENT) {
        playSelectSe(); // :1607
        // Select_OptionRentDeselect (:1949-1970): RENT/DESELECT share this one
        // slot/handler, context-sensitive on the cursored ball's selectedId.
        const slot = draftScreen.cursorPos;
        const isSelected = draftScreen.selectedIds[slot] !== 0;
        if (
          !isSelected
          && !isSelectSpeciesValid(draftScreen.rentals, draftScreen.selectedIds, draftScreen.selectingMonsState, slot)
        ) {
          // :1953-1958 SELECT_INVALID_MON: print the refusal, erase the popup, keep the pic open.
          rentConfirmRedraw = { fromMessage: draftScreen.message, fromSelected: false, elapsed: 0, messageLag: 1 };
          draftScreen = { ...draftScreen, mode: "invalid", message: CANT_SELECT_SAME_MESSAGE };
        } else {
          const { selectedIds, selectingMonsState } = isSelected
            ? applyDeselect(draftScreen.selectedIds, draftScreen.selectingMonsState, slot)
            : applySelect(draftScreen.selectedIds, draftScreen.selectingMonsState, slot);
          ballAnims[slot] = isSelected ? null : initialBallAnimState();
          rentConfirmRedraw = { fromMessage: draftScreen.message, fromSelected: isSelected, elapsed: 0 };
          ballAnimStall = activeSlotsBeforeAction.filter((i) => i !== slot);
          draftScreen = {
            ...draftScreen,
            mode: "cursor",
            selectedIds,
            selectingMonsState,
            message: selectMonMessage(selectingMonsState),
          };
          monPic = closeMonPic(monPic.variant);
          // battle_factory_screen.c:1965-1969/1611 - RENT/DESELECT resumes the
          // breathe UNLESS this was the confirming 3rd pick (SELECT_CONFIRM_MONS
          // skips straight to the YES/NO task without touching `active`).
          if (!isMonsConfirmed(selectingMonsState)) speciesNameFade = activateSpeciesNameFade(speciesNameFade);
        }
      } else if (newKeys.has("A") && draftScreen.menuCursorPos === MENU_OPTION_OTHERS) {
        playSelectSe(); // :1607
        // Select_OptionOthers: closes the popup with no selection change,
        // identical to B.
        draftScreen = { ...draftScreen, mode: "cursor" };
        monPic = closeMonPic(monPic.variant, true);
        speciesNameFade = activateSpeciesNameFade(speciesNameFade);
      }
    }

    draftScreen = {
      ...draftScreen,
      monPic,
      cursorRedraw,
      menuHighlightRedraw,
      ballAnims,
      rentConfirmRedraw,
      ballAnimStall,
      keyReadLost: nextKeyReadLost,
      confirmReveal,
      yesNoCursorRedraw,
      speciesNameFade,
      closingFlashResidual,
    };
  }

  return { ...state, frame: state.frame + 1, draftScreen, keyRepeat, summaryScreen, prebattleRoom, rngValue };
}

function blackFrame(): Uint8Array {
  const fb = createFramebuffer();
  fillFramebuffer(fb, 0, 0, 0);
  return fb;
}

/**
 * S6 slice 2a: bgFadeY/objFadeY called with `elapsed` directly (NOT
 * elapsed+1) - see battleRoom.ts module doc point 1, oracle-verified
 * against a dense per-frame brightness probe. S6 slice 2c: once past
 * "entering", the scene itself (camera/scientists/opponent/fade) is fully
 * settled - SETTLED_SCENE_ELAPSED feeds entryStep/scientistTurnFrame/
 * opponentStep/bgFadeY/objFadeY a value past every one of their own clamp
 * thresholds (battleRoom.ts's SETTLED_SCENE_ELAPSED doc) since `elapsed`
 * itself is phase-relative (small) in the msgbox phases, not the original
 * ticks-since-tick-520 count.
 */
function renderBattleRoomState(state: EngineState): Uint8Array {
  const b = state.battleRoom!;
  if (b.frontierBrainWalkup) {
    // Walk-up build step B1: fade-in during brainEntering, same FADE_IN
    // table/convention as the ordinary path.
    const fadeElapsed = b.phase === "brainEntering" ? b.elapsed : SETTLED_SCENE_ELAPSED;
    // The Frontier circle transition the ordinary "settled" phase plays below layers on top once DoNolandBattle starts it
    // (brainBattleTransitionTe: the same clock, BATTLE_TRANSITION_START_TE on the start frame). Before the speech was timed from the ROM's
    // own presses, the two tiers each needed a fitted re-basing here (docs/silver-flicker-evidence.md, the gold §8" probe); both came from
    // the old close model.
    const transitionKind = frontierTransitionRenderKind(b.transitionPresentation, "circlesMeet");
    // The transition's own clock: BATTLE_TRANSITION_START_TE on the frame DoNolandBattle starts it (brainBattleTransitionTe).
    const transitionElapsed = b.phase === "brainSpeechSettled" ? brainBattleTransitionTe(b) : -1;
    const transition = b.phase === "brainSpeechSettled" && b.elapsed >= BRAIN_BATTLE_TRANSITION_START_ELAPSED ? transitionKind : null;
    const bgY = transition !== null ? frontierTransitionBgFadeY(transitionElapsed, transition) : bgFadeY(fadeElapsed, FADE_IN);
    const objY = transition !== null ? frontierTransitionObjFadeY(transitionElapsed, transition) : objFadeY(fadeElapsed, FADE_IN);
    const fb = createFramebuffer();
    renderBattleRoomBrainEntranceScene(fb, b, bgY, objY);
    if (transition !== null) applyBattleTransitionOverlay(fb, transitionElapsed, transition, b.transitionPresentation);
    return fb;
  }
  const fallbackTransition = b.encounter === "jenson"
    ? "asymmetricSpiralInSeq"
    : "circlesMeet";
  const transition = frontierTransitionRenderKind(
    b.transitionPresentation,
    fallbackTransition,
  );
  const sceneElapsed = b.phase === "entering" ? b.elapsed : SETTLED_SCENE_ELAPSED;
  const step = entryStep(sceneElapsed);
  let bgY = bgFadeY(sceneElapsed, FADE_IN);
  let objY = objFadeY(sceneElapsed, FADE_IN);
  // S6 transition slice: "settled" holds the static no-box scene (tick 843)
  // then, still keyed by the SAME elapsed counter, plays the encounter's
  // selected Frontier circle transition (battleTransition.ts). The room
  // scene's own share of that
  // transition's exit-to-black fade (room tiles + NPCs) reuses
  // renderBattleRoomEntryScene's existing bgFadeY/objFadeY params (see
  // battleTransition.ts's exitFadeY doc for the BG/OBJ 1-tick-lag split);
  // everything else (gray flicker, circle sprites, center-logo blend) is a
  // post-process overlay, no new phase needed.
  // tri1: the transition's clock runs from the battle BGM (ordinaryBattleTransitionTe), as on the ROM and in the brain room.
  const te = b.phase === "settled" ? ordinaryBattleTransitionTe(b, state.appRoute === "generated-orchestrator") : -1;
  if (b.phase === "settled") {
    bgY = frontierTransitionBgFadeY(te, transition);
    objY = frontierTransitionObjFadeY(te, transition);
  }
  const fb = createFramebuffer();
  renderBattleRoomEntryScene(fb, step, sceneElapsed, bgY, objY, msgboxVisual(b), b);
  if (b.phase === "settled") applyBattleTransitionOverlay(fb, te, transition, b.transitionPresentation);
  return fb;
}

function renderPrebattleRoomState(state: EngineState): Uint8Array {
  const p = state.prebattleRoom!;
  const returningFromBattle =
    state.postwin?.rightThisWayDismissElapsed != null;
  if (p.phase === "fadingOut") {
    const ticks = p.elapsed + 1;
    const bgY = bgFadeY(ticks, EXIT_FADE_OUT);
    const objY = objFadeY(ticks, EXIT_FADE_OUT);
    const fb = renderFactoryDraftScreenFaded(state.draftScreen, bgY, objY);
    // Select_ErasePopupMenu(SELECT_WIN_YES_NO) is never called on the accept
    // path (see drawYesNoOverlayFaded's doc) - the YES/NO box + cursor stay
    // on screen, fading with everything else, until fully black.
    drawYesNoOverlayFaded(fb, state.draftScreen, bgY, objY);
    return fb;
  }
  if (p.phase === "black") {
    // Same quirk as the summary screen's own black hold (see render()'s
    // comment below): the hold's last tick already peeks at the room fade-
    // in's first step.
    if (p.elapsed + 1 < EXIT_TO_ROOM_BLACK_HOLD_TICKS) return blackFrame();
    const fb = createFramebuffer();
    renderPrebattleRoomScene(fb, bgFadeY(0, FADE_IN), objFadeY(0, FADE_IN));
    return fb;
  }
  if (p.phase === "fadingIn") {
    const ticks = p.elapsed + 1;
    const fb = createFramebuffer();
    renderPrebattleRoomScene(fb, bgFadeY(ticks, FADE_IN), objFadeY(ticks, FADE_IN));
    return fb;
  }
  // opl: the Open Level walk goes right (EventScript_WalkToBattleRoomLvOpen); the challenge's level is the carry's.
  const openLevelWalk = state.factoryCarry.lvlMode === "open";
  if (p.phase === "walking") {
    const v = walkVisual(p.elapsed, returningFromBattle, openLevelWalk);
    const fb = createFramebuffer();
    renderPrebattleRoomWalkScene(
      fb,
      { x: v.originX, y: v.originY },
      v.playerFrame,
      { x: v.attendantX, y: v.attendantY, frameIndex: v.attendantFrame, visible: v.attendantVisible, hFlip: v.attendantHFlip === true },
      0,
      0,
      v.playerHFlip === true,
    );
    return fb;
  }
  if (p.phase === "warpFade") {
    // WARP_FADE_FROZEN_VISUAL: the walk's own final position, held fixed
    // while BeginNormalPaletteFade darkens the screen (prebattleRoom.ts doc).
    const v = openLevelWalk ? OPEN_LEVEL_WARP_FADE_FROZEN_VISUAL : WARP_FADE_FROZEN_VISUAL;
    const ticks = p.elapsed + 1;
    const bgY = bgFadeY(ticks, WARP_FADE_OUT);
    const objY = objFadeY(ticks, WARP_FADE_OUT);
    const fb = createFramebuffer();
    renderPrebattleRoomWalkScene(
      fb,
      { x: v.originX, y: v.originY },
      v.playerFrame,
      { x: v.attendantX, y: v.attendantY, frameIndex: v.attendantFrame, visible: v.attendantVisible, hFlip: v.attendantHFlip === true },
      bgY,
      objY,
      v.playerHFlip === true,
    );
    return fb;
  }
  const fb = createFramebuffer();
  renderPrebattleRoomScene(fb);
  if (messageBoxVisible(p)) drawMessageBox(fb, visiblePrintedChars(p));
  return fb;
}

const POSTWIN_ROOM_FADE_OUT = {
  startDelay: 0,
  startY: 0,
  targetY: 16,
} as const;

const SWAP_ENTRY_FADE_OUT = {
  startDelay: 3,
  startY: 0,
  targetY: 16,
} as const;

function renderFactorySwapEntryFade(state: EngineState): Uint8Array {
  const swap = state.factorySwap!;
  const fb = createFramebuffer();
  const bgY = bgFadeY(swap.elapsed, SWAP_ENTRY_FADE_OUT);
  const objY = objFadeY(swap.elapsed, SWAP_ENTRY_FADE_OUT);
  renderPrebattleRoomScene(fb, bgY, objY);
  drawMessageBoxFrameFaded(fb, bgY);
  const lines = state.postwin!.scoutingLines[3];
  drawMessageBoxTextFaded(fb, lines[0], 16, 121, bgY);
  drawMessageBoxTextFaded(fb, lines[1], 16, 137, bgY);
  return fb;
}

/** The room after the swap screen (swapReturn.ts): black, the fade-in, the settled room, then the box with "Thank you!" on a real swap. */
function renderSwapReturnState(state: EngineState): Uint8Array {
  const swapReturn = state.swapReturn!;
  const r = swapReturn.elapsed;
  if (r < SWAP_RETURN_FADE_FIRST_TICK) return blackFrame();
  const fb = createFramebuffer();
  const ticks = r - SWAP_RETURN_FADE_FIRST_TICK;
  const attendantVisual = callSceneAttendantVisual(state.postwin!);
  renderPrebattleRoomSceneWithAttendantOffset(
    fb,
    attendantVisual.dx,
    attendantVisual.frame,
    attendantVisual.hFlip,
    bgFadeY(ticks, FADE_IN),
    objFadeY(ticks, FADE_IN),
  );
  if (r >= SWAP_RETURN_BOX_TICK) {
    drawMessageBoxFrame(fb);
    if (swapReturn.kind === "swapped") {
      const chars = swapReturnThanksVisibleChars(r);
      const [line1, line2] = SWAP_COMPLETE_LINES;
      if (chars > 0) drawMessageBoxText(fb, line1.slice(0, chars), 16, 121);
      if (chars > line1.length) drawMessageBoxText(fb, line2.slice(0, chars - line1.length), 16, 137);
    }
  }
  return fb;
}

/** The Head's room after his battle, no box (renderPostwinState's battleRoom phase). */
const BRAIN_ROOM_AFTER_BATTLE: BattleRoomState = Object.freeze({ phase: "brainSpeechSettled", elapsed: 0, frontierBrainWalkup: true });

function renderPostwinState(state: EngineState): Uint8Array {
  const postwin = state.postwin!;
  if (postwin.rightThisWayDismissElapsed !== null) {
    if (state.prebattleRoom) return renderPrebattleRoomState(state);
    if (state.battleRoom) return renderBattleRoomState(state);
  }
  const age = postwinTailAge(postwin.elapsed, postwin.tailLead);
  const phase = postwinPhase(age);
  if (phase === "battleHold" || phase === "battleFade") {
    const fb = createFramebuffer();
    if (postwin.frozenSceneView) {
      renderBattleResolutionSceneOffView(fb, postwin.frozenSceneView);
      if (phase === "battleFade") {
        const mask = createFramebuffer();
        drawBattleResolutionSceneOffFadeMask(mask, postwin.frozenSceneView);
        const { bgUpdates, objUpdates } = fastFadeUpdatesForLocalTick(age - 6);
        applyFastFadeToBlack(fb, mask, bgUpdates, objUpdates);
      }
      return fb;
    }
    if (!state.battleScene) return blackFrame();
    renderBattleScene(fb, state.battleScene);
    applyTurn17PostwinFastFade(fb, state.battleScene, age);
    return fb;
  }
  if (phase === "blackAfterBattle" || phase === "blackBeforeCounter") {
    return blackFrame();
  }
  if (phase === "battleRoom") {
    const fb = createFramebuffer();
    const sceneElapsed = SETTLED_SCENE_ELAPSED;
    const step = entryStep(sceneElapsed);
    const fadingOut = age >= POSTWIN_BATTLE_ROOM_FADE_OUT_AGE;
    const local = fadingOut
      ? age - POSTWIN_BATTLE_ROOM_FADE_OUT_AGE
      : age - POSTWIN_BATTLE_ROOM_FIRST_AGE;
    const timing = fadingOut ? POSTWIN_ROOM_FADE_OUT : FADE_IN;
    // After the Factory Head's battle the field is his room as the walk-up left it (Noland and the fake player face each other, the
    // scientists turned), with the symbol scene's step and box when it plays.
    if (state.factoryRoundBattleOrchestrator?.round.rules.currentOpponent?.frontierBrain !== undefined) {
      const room = state.battleRoom ?? BRAIN_ROOM_AFTER_BATTLE;
      renderBattleRoomBrainEntranceScene(fb, room, bgFadeY(local, timing), objFadeY(local, timing));
      return fb;
    }
    // lbw7: the room redraws the battle's own opponent (a forfeit / loss / win all end here), not the generic sheet.
    const opponentTrainer = factoryTrainerPresentationForOpponent(
      state.factoryRoundBattleOrchestrator?.round.rules.currentOpponent,
    );
    renderBattleRoomEntryScene(
      fb,
      step,
      sceneElapsed,
      bgFadeY(local, timing),
      objFadeY(local, timing),
      undefined,
      opponentTrainer === null
        ? undefined
        : { ...INITIAL_BATTLE_ROOM_STATE, trainerPresentation: opponentTrainer },
    );
    return fb;
  }

  const fb = createFramebuffer();
  const fadeLocal = age - POSTWIN_COUNTER_ROOM_FIRST_AGE;
  const retireYesDelay =
    postwin.question?.kind === "retire"
      ? postwinQuestionYesDelay(postwin)
      : -1;
  if (retireYesDelay >= POSTWIN_RETIRE_FADE_FIRST_DELAY) {
    return renderPostwinRetireWarp(retireYesDelay);
  }
  const attendantVisual = callSceneAttendantVisual(postwin);
  renderPrebattleRoomSceneWithAttendantOffset(
    fb,
    attendantVisual.dx,
    attendantVisual.frame,
    attendantVisual.hFlip,
    bgFadeY(fadeLocal, FADE_IN),
    objFadeY(fadeLocal, FADE_IN),
  );
  // Walk-up build step A: while the call-scene attendant is mid-movement,
  // the message box is fully closed (ground-truth doc's Window 1: no box
  // visible for either walk's full span) - skip the box/text draw entirely.
  if (age >= POSTWIN_HEAL_BOX_AGE && !callSceneBoxHidden(postwin)) {
    drawMessageBoxFrame(fb);
    const healDismiss = postwin.healDismissElapsed;
    // The brain branch's own extra `playse SE_POKENAV_CALL; waitse` pair
    // (CALL_SCENE_BRAIN_BRANCH_LAG) pushes its box clear past the ordinary
    // route's: one tick for the pair and the call's own length (sct1, ROM:
    // MUS_HEAL + 195 against + 165; fixture 01 clears at 829).
    const beforeContinuation =
      healDismiss === null ||
      age < healDismiss + POSTWIN_NEXT_BOX_CLEAR_DELAY
        + (postwin.frontierBrain ? CALL_SCENE_BRAIN_BRANCH_LAG : 0);
    const drawLines = (line1: string, line2: string, chars: number): void => {
      if (chars <= 0) return;
      drawMessageBoxText(
        fb,
        line1.slice(0, Math.min(chars, line1.length)),
        16,
        121,
      );
      if (chars > line1.length) {
        drawMessageBoxText(
          fb,
          line2.slice(0, chars - line1.length),
          16,
          137,
        );
      }
    };

    if (postwin.question !== null) {
      const q = postwin.question;
      const qText = q.kind === "record"
        ? POSTWIN_QUESTION_RECORD_TEXT
        : POSTWIN_QUESTION_RETIRE_TEXT;
      // The RECORD/RETIRE re-ask falls through AskReadyForOpponent on EITHER
      // route (docs/postwin-record-retire-ground-truth.md §1/§7b) -- the
      // reprint is whichever prompt that route's own AskReadyForHead/
      // ReadyFor2ndOpponent shows, not always the ordinary one.
      const [reprintLine1, reprintLine2] = postwin.frontierBrain
        ? [CALL_SCENE_HEAD_PROMPT_LINE1, CALL_SCENE_HEAD_PROMPT_LINE2]
        : postwinNextLines(postwin);
      const dismissed = postwin.questionDismissElapsed !== null;
      const qDelay = age - q.edgeElapsed;
      const dDelay = dismissed ? age - postwin.questionDismissElapsed! : -1;
      const yesDelay = postwinQuestionYesDelay(postwin);
      if (postwin.recordedMessageDismissElapsed !== null) {
        // RECORD-YES recorded message resolved back to the menu: the message
        // holds through +3 after the dismiss-A, the box clears at +4, then
        // the ReadyFor2ndOpponent reprint re-types (the §7b re-ask, which
        // drops the RECORD entry). Mirrors the NO-dismiss re-ask schedule.
        const rDelay = age - postwin.recordedMessageDismissElapsed;
        if (rDelay <= 3) {
          drawLines(
            POSTWIN_RECORDED_TEXT[0],
            POSTWIN_RECORDED_TEXT[1],
            postwinRecordedVisibleChars(postwin),
          );
        } else if (rDelay !== 4) {
          drawLines(
            reprintLine1,
            reprintLine2,
            postwinQuestionReprintVisibleChars(postwin),
          );
        }
      } else if (yesDelay >= 0 && q.kind === "record") {
        // RECORD-YES: window clears +2 after the A-on-YES edge, the question
        // box holds through the save-SE span (+2..+22), clears at +23, then
        // "{PLAYER}'s battle was recorded" types from +24.
        if (yesDelay <= 1) {
          drawLines(qText[0], qText[1], qText[0].length + qText[1].length);
        } else if (yesDelay < POSTWIN_RECORDED_BOX_CLEAR_DELAY) {
          drawLines(qText[0], qText[1], qText[0].length + qText[1].length);
        } else if (yesDelay !== POSTWIN_RECORDED_BOX_CLEAR_DELAY) {
          drawLines(
            POSTWIN_RECORDED_TEXT[0],
            POSTWIN_RECORDED_TEXT[1],
            postwinRecordedVisibleChars(postwin),
          );
        }
      } else if (dismissed) {
        // Dismiss transition: question stays fully shown through +3 (the
        // default-NO A press + 2 more frames), box clears at +4, then the
        // ReadyFor2ndOpponent reprint re-types.
        if (dDelay <= 3) {
          drawLines(qText[0], qText[1], qText[0].length + qText[1].length);
        } else if (dDelay !== 4) {
          drawLines(
            reprintLine1,
            reprintLine2,
            postwinQuestionReprintVisibleChars(postwin),
          );
        }
      } else if (qDelay <= 3) {
        // Select-close visual: the 4-choice menu window clears while the
        // preceding prompt message is still in the box (ground-truth §1
        // 6641-6642) -- whichever prompt this route's own AskReadyForHead/
        // "2nd match" box was already showing underneath the menu.
        drawLines(
          reprintLine1,
          reprintLine2,
          reprintLine1.length + reprintLine2.length,
        );
      } else if (qDelay !== 4) {
        drawLines(qText[0], qText[1], postwinQuestionVisibleChars(postwin));
      }
      // The YES/NO multichoice window (same 4x4 std-window at tile (20,8)
      // as the Lobby record prompt, ground-truth §3 correction: the window
      // IS visible during the question hold). It draws from the window-edge
      // offset and clears when the question box clears on dismiss (NO path)
      // or +2 after the A-on-YES edge (YES path). The cursor copies the
      // logical YES/NO position one tick after a UP/DOWN move.
      const windowCleared =
        dismissed ? age - postwin.questionDismissElapsed! > 1
          : yesDelay >= 0 ? yesDelay >= POSTWIN_QUESTION_WINDOW_CLEAR_DELAY
            : false;
      if (postwinQuestionWindowVisible(postwin) && !windowCleared) {
        drawStandardWindowFrame(fb, 160, 64, 4, 4);
        drawStandardWindowText(fb, "YES", 176, 73);
        drawStandardWindowText(fb, "NO", 176, 89);
        drawStandardWindowText(
          fb,
          "▶",
          168,
          73 + (postwin.questionCursorDisplayPos ?? postwin.questionCursorPos ?? 1) * 16,
        );
      }
    } else if (beforeContinuation) {
      drawLines(
        POSTWIN_HEAL_LINE1,
        POSTWIN_HEAL_LINE2,
        postwinHealVisibleChars(age),
      );
    } else if (
      postwin.frontierBrain && postwin.callScenePage !== 0 &&
      (postwin.callSceneDismissElapsed === null || postwin.callSceneDismissElapsed === age)
    ) {
      // Walk-up build step A: the call-scene boxes - structural text-and-
      // index fidelity only (no oracle evidence for this window's exact
      // pixel transitions yet, docs/walkup-step-a-design.md §4).
      const box = CALL_SCENE_BOX_TEXTS[postwin.callScenePage - 1]!;
      const chars = postwinCallSceneVisibleChars(postwin);
      drawLines(box[0], box[1], chars);
      // `TextPrinterWaitWithDownArrow` (text.c:865-882): a box stopped on a
      // `\p` page break draws the bobbing arrow after its own last glyph
      // while it waits; a `$`-terminated one, released to the script's
      // `waitbuttonpress`, does not.
      const waitArrowYOffset = postwinCallSceneWaitArrowYOffset(postwin);
      if (waitArrowYOffset !== null) {
        drawMessageBoxWaitArrow(fb, box[1].slice(0, Math.max(0, chars - box[0].length)), waitArrowYOffset);
      }
    } else if (postwin.dialoguePage === 0) {
      const [line1, line2] = postwin.frontierBrain
        ? [CALL_SCENE_HEAD_PROMPT_LINE1, CALL_SCENE_HEAD_PROMPT_LINE2]
        : postwinNextLines(postwin);
      drawLines(line1, line2, postwinNextVisibleChars(postwin));
    } else if (postwin.swapDeclineElapsed !== null) {
      const declineDelay = age - postwin.swapDeclineElapsed;
      if (declineDelay <= POSTWIN_DIALOGUE_OLD_TEXT_END_DELAY) {
        const previous = state.swapReturn?.kind === "swapped" ? SWAP_COMPLETE_LINES : postwin.scoutingLines[3];
        drawLines(
          previous[0],
          previous[1],
          previous[0].length + previous[1].length,
        );
      } else if (declineDelay !== POSTWIN_DIALOGUE_BLANK_DELAY) {
        drawLines(
          POSTWIN_RIGHT_THIS_WAY,
          "",
          postwinRightThisWayVisibleChars(postwin),
        );
      }
    } else {
      const delay = postwinDialogueDelay(postwin)!;
      if (delay <= POSTWIN_DIALOGUE_OLD_TEXT_END_DELAY) {
        if (postwin.dialoguePage === 1) {
          const [line1, line2] = postwin.frontierBrain
            ? [CALL_SCENE_HEAD_PROMPT_LINE1, CALL_SCENE_HEAD_PROMPT_LINE2]
            : postwinNextLines(postwin);
          drawLines(line1, line2, line1.length + line2.length);
        } else if (postwin.frontierBrain && postwin.dialoguePage === 4) {
          // Brain's short path (Brief 2): page 4's own "old text" lingering
          // window is the AskSwapBeforeHead one-liner it jumped from, not
          // the ordinary route's page-3 scouting commentary.
          drawLines(
            POSTWIN_BRAIN_CANT_TELL_TEXT[0],
            POSTWIN_BRAIN_CANT_TELL_TEXT[1],
            POSTWIN_BRAIN_CANT_TELL_TEXT_TOTAL,
          );
        } else {
          const previous = postwin.scoutingLines[postwin.dialoguePage - 2]!;
          drawLines(
            previous[0],
            previous[1],
            previous[0].length + previous[1].length,
          );
        }
      } else if (delay !== POSTWIN_DIALOGUE_BLANK_DELAY) {
        const lines = postwin.frontierBrain && postwin.dialoguePage === 1
          ? POSTWIN_BRAIN_CANT_TELL_TEXT
          : postwin.scoutingLines[postwin.dialoguePage - 1]!;
        drawLines(
          lines[0],
          lines[1],
          postwinDialogueVisibleChars(postwin),
        );
      }
    }

    const dialogueDelay = postwinDialogueDelay(postwin);
    const normalMenuVisible =
      postwin.question === null &&
      (
        postwin.dialoguePage === 0 ||
        (postwin.dialoguePage === 1 && dialogueDelay === 0)
      );
    const questionMenuVisible =
      postwin.question !== null &&
      (
        (
          postwin.questionDismissElapsed === null &&
          postwin.recordedMessageDismissElapsed === null &&
          age - postwin.question.edgeElapsed <= 1
        ) ||
        postwinQuestionMenuReady(postwin)
      );
    // AskReadyForHead's menu becomes visible relative to the call scene's
    // own last-box dismiss edge, never healDismiss directly - the ordinary
    // route's fixed POSTWIN_CONTINUATION_MENU_VISIBLE_DELAY has no bearing
    // on brain's much longer call-scene content (advancePostwin's own
    // menuVisible computation, mirrored here for rendering).
    const continuationMenuVisibleAge = postwin.frontierBrain
      ? (postwin.callSceneDismissElapsed !== null
          ? postwin.callSceneDismissElapsed + CALL_SCENE_TRAILING_DELAY + CALL_SCENE_HEAD_MENU_VISIBLE_DELAY
          : Number.POSITIVE_INFINITY)
      : (healDismiss !== null
          ? healDismiss + postwinContinuationMenuVisibleDelay(postwin)
          : Number.POSITIVE_INFINITY);
    if (
      age >= continuationMenuVisibleAge &&
      (normalMenuVisible || questionMenuVisible)
    ) {
      // The 3-option GO ON / REST / RETIRE variant after a successful
      // RECORD-YES (`MULTI_GO_ON_REST_RETIRE` at tile (20,6), §7a/§7b): the
      // window drops the RECORD row, shifting its position +1 tile x / +2
      // tiles y from the 4-option (19,4), and the text rows move up to the
      // 4-option's rows 2-4. Measured byte-exact from the §7b held frame.
      const disabledRecord = postwin.disableRecordBattle;
      drawStandardWindowFrame(
        fb,
        disabledRecord ? 160 : 152,
        disabledRecord ? 48 : 32,
        6,
        disabledRecord ? 6 : 8,
      );
      const choices = disabledRecord
        ? ["GO ON", "REST", "RETIRE"]
        : ["GO ON", "RECORD", "REST", "RETIRE"];
      const firstRow = disabledRecord ? 57 : 41;
      for (let i = 0; i < choices.length; i += 1) {
        drawStandardWindowText(
          fb,
          choices[i]!,
          disabledRecord ? 176 : 168,
          firstRow + i * 16,
        );
      }
      drawStandardWindowText(
        fb,
        "▶",
        disabledRecord ? 168 : 160,
        firstRow + (postwin.continuationCursorDisplayPos ?? postwin.continuationCursorPos ?? 0) * 16,
      );
    }
    if (
      postwin.dialoguePage === 4 &&
      dialogueDelay !== null &&
      dialogueDelay >= POSTWIN_SWAP_MENU_VISIBLE_DELAY &&
      state.swapReturn === null &&
      (
        postwin.swapDeclineElapsed === null ||
        age === postwin.swapDeclineElapsed
      )
    ) {
      drawStandardWindowFrame(fb, 160, 64, 5, 4);
      drawStandardWindowText(fb, "YES", 176, 73);
      drawStandardWindowText(fb, "NO", 176, 89);
      drawStandardWindowText(
        fb,
        "▶",
        168,
        73 + (postwin.swapCursorDisplayPos ?? 0) * 16,
      );
    }
  }
  return fb;
}

/**
 * RETIRE-YES warp (docs/postwin-record-retire-ground-truth.md §3a probe:
 * WarpToLobbyLost). `delay` is relative to the accepted A-on-YES canonical
 * edge: the question scene fades out via the shared WARP_FADE_OUT palette
 * fade (+4..+18, BG 1-tick ahead of OBJ), holds black (+19..+37), then the
 * Lobby arrival fade-in renders through the existing loss-terminal
 * presentation machinery (`renderFactoryTerminalPresentation`), whose age 114
 * is the arrival fade-in first frame -- so `age = delay + 76` reproduces the
 * probe's arrival fade-in at +38, message box at +65, and LostChallenge
 * page-0 typing/cursor after that.
 */
function renderPostwinRetireWarp(
  delay: number,
): Uint8Array {
  if (delay < POSTWIN_RETIRE_BLACK_AGE_DELAY) {
    const qText = POSTWIN_QUESTION_RETIRE_TEXT;
    const bgY = bgFadeY(delay, WARP_FADE_OUT);
    const objY = objFadeY(delay, WARP_FADE_OUT);
    const fb = createFramebuffer();
    renderPrebattleRoomScene(fb, bgY, objY);
    if (delay < POSTWIN_RETIRE_FADE_FIRST_DELAY) {
      drawMessageBoxFrame(fb);
    } else {
      drawMessageBoxFrameFaded(fb, bgY);
    }
    drawMessageBoxTextFaded(fb, qText[0], 16, 121, bgY);
    drawMessageBoxTextFaded(fb, qText[1], 16, 137, bgY);
    return fb;
  }
  if (delay < POSTWIN_RETIRE_FADE_IN_DELAY) return blackFrame();
  const terminalAge = delay - POSTWIN_RETIRE_FADE_IN_DELAY +
    FACTORY_LOSS_TERMINAL_PROFILE.fieldFirstAge;
  const terminal = {
    ...createFactoryTerminalLossPresentation({
      type: "roundLost" as const,
      commandId: 0,
      battleIndex: 0,
    }),
    age: terminalAge,
  };
  return renderFactoryTerminalPresentation(terminal, () => blackFrame());
}

/**
 * ISSUES #80 slice 6: the party-select field-reveal (1019-1034) draws the
 * settled battle field through the SAME scene view the resolution presentation
 * renders at 1035+ (both mons out, no message), then blends it from black.
 * Built from the live battle-command presentation, whose `field`/`fieldArt`/
 * `healthboxes`/`spriteVisibility` are the resolution's own inputs.
 */
function partySelectCloseRenderAssets(
  presentation: BattleCommandPresentationState,
): PartySelectCloseRenderAssets {
  const view = createBattleCommandPresentationRenderView(presentation);
  const player = view.spriteVisibility.player;
  const opponent = view.spriteVisibility.opponent;
  return {
    drawField(fb: Uint8Array): void {
      renderBattleResolutionSceneOffView(fb, {
        field: view.field as unknown as import("./battleResolutionPresentationRender.ts").BattleResolutionPresentationRenderView["field"],
        fieldArt: view.fieldArt,
        healthboxes: view.healthboxes,
        message: null,
        effect: null,
        visibility: Object.freeze({
          player: Object.freeze({ sprite: player, healthbox: true }),
          opponent: Object.freeze({ sprite: opponent, healthbox: true }),
        }),
        waitCursor: null,
        bottom: "blank",
        confirmHandoff: null,
        switchIn: null,
        midBattleSwitchIn: null,
        switchOut: null,
        partySummary: null,
        midBattleSwitchFade: null,
        midBattleSwitchParticles: null,
        trainerSlide: null,
      });
    },
    // ISSUES #80 open remainder (b): the settled pre-party-menu scene the open
    // window holds (oracle 763-781) is the battle-command action-menu frame
    // the A-press froze into party-handoff. `renderBattleCommandPresentation`
    // draws nothing for party-handoff, so re-render the frozen presentation as
    // if it were still in action-menu phase -- its actionCursor/field/bounce
    // are all still the pre-press values, and the idle bounce is settled, so
    // this reproduces the byte-exact 762 frame through the open window.
    drawBattleScene(fb: Uint8Array, openElapsed?: number): void {
      renderGeneratedBattleCommandPresentation(
        fb,
        Object.freeze({
          ...presentation,
          lifecycle: Object.freeze({
            phase: "action-menu",
            phaseElapsed: presentation.lifecycle.phaseElapsed,
          }),
        }),
        "all",
        openElapsed,
      );
    },
    // ISSUES #80 Class A: the same settled scene's OBJ (sprite) layer only --
    // shadow, battler sprites, healthboxes -- drawn into a scratch buffer so
    // `renderBattlePartySelect`'s open field-fade-out can blend those pixels
    // at the OBJ coefficient `y_obj` (one blend step behind `y_bg`), matching
    // the oracle's BG/OBJ palette alternation (docs/fade-layer-forensics.md
    // §8(d)). The alpha-255 coverage of this scratch is the exact OBJ mask.
    drawBattleSceneObjOnly(fb: Uint8Array, openElapsed?: number): void {
      renderGeneratedBattleCommandPresentation(
        fb,
        Object.freeze({
          ...presentation,
          lifecycle: Object.freeze({
            phase: "action-menu",
            phaseElapsed: presentation.lifecycle.phaseElapsed,
          }),
        }),
        "obj-only",
        openElapsed,
      );
    },
  };
}

/**
 * The orchestrator a chained / generated round starts its battle 1 with: every construction input is pinned in the pending round
 * (factoryRoundChaining.ts) and the draft's selection, so this is a pure function of them (no RNG is consumed by calling it).
 */
function createPendingRoundOrchestrator(
  battleScene: EngineState["battleSceneMode"],
  pending: NonNullable<EngineState["pendingGeneratedRound"]>,
  draftScreen: EngineState["draftScreen"],
): FactoryRoundBattleOrchestratorState {
  return createFactoryRoundBattleOrchestrator({
    battleScene,
    id: `generated-round-streak-${pending.carry.factoryWinStreak}`,
    rngValue: pending.rngValueBefore,
    factoryWinStreak: pending.carry.factoryWinStreak,
    playerTrainerId: pending.carry.playerTrainerId,
    battleTowerLevel50WinStreak: ANCHOR_FACTORY_METADATA.battleTowerLevel50WinStreak,
    ...(pending.carry.lvlMode === "open" ? { lvlMode: "open" as const } : {}),
    factorySymbolsCount: pending.carry.factorySymbolsCount,
    facilityState: {
      rentsCount: pending.carry.rentsCount,
      ...(pending.carry.heardBrainSpeech === undefined ? {} : { heardBrainSpeech: pending.carry.heardBrainSpeech }),
    },
    rentals: { type: "generateInitial", selectedRentalIndexes: selectedRentalSlotIndexes(draftScreen) },
  });
}

/**
 * pic2 (2026-11-20 playtest): the trainer the battle room's opponent walks in as, before battle 1's orchestrator exists. The ROM picks
 * the round's trainers on the room's map transition (BattleFrontier_BattleFactoryBattleRoom_OnTransition: frontier_settrainers), so the
 * room already shows battle 1's own trainer; the engine generates that trainer at battle start, so the room derives it here from the
 * same pure construction (createPendingRoundOrchestrator). The anchor round (no pending round) is the canonical sample battle, whose
 * opponent is trainer 50 (createFactoryAnchorSession checks it). A generated round used to fall back to DESTIN's BUG CATCHER here.
 */
function pendingRoundFirstTrainer(
  battleScene: EngineState["battleSceneMode"],
  pending: EngineState["pendingGeneratedRound"],
  draftScreen: EngineState["draftScreen"],
): FactoryTrainerPresentation {
  if (pending === null) return CANONICAL_DESTIN_PRESENTATION;
  const opponent = createPendingRoundOrchestrator(battleScene, pending, draftScreen).round.rules.currentOpponent;
  const trainer = factoryTrainerPresentationForOpponent(opponent);
  if (trainer === null) throw new Error(`battle room: the pending round's first opponent ${opponent?.id ?? "(none)"} has no trainer presentation`);
  return trainer;
}

/**
 * pic5 (docs/pic1-live-field-pictures.md): the rentals the swap screen's SUMMARY pages through. A generated round's swap is built from
 * `round.rules.playerRentalRecords` (createPendingFactorySwapPresentation), and its player cursor indexes those records; the summary
 * used to read `draftScreen.rentals` (the opening draft's six), which only match for the canonical sample draft's picks 0, 1, 2.
 */
function factorySwapSummaryRentals(state: EngineState): readonly FactoryRentalPresentation[] {
  const records = state.factoryRoundBattleOrchestrator?.round.rules.playerRentalRecords ?? null;
  if (records === null) return state.draftScreen.rentals;
  let rentals = swapSummaryRentalsByRecords.get(records);
  if (rentals === undefined) {
    rentals = Object.freeze(records.map((record) => createFactoryRentalPresentation(record)));
    swapSummaryRentalsByRecords.set(records, rentals);
  }
  return rentals;
}
const swapSummaryRentalsByRecords = new WeakMap<object, readonly FactoryRentalPresentation[]>();

function renderWithoutFactoryTerminal(state: EngineState): Uint8Array {
  if (state.factoryRoundBattleOrchestrator?.battleStartIntro?.entry) {
    const fb = createFramebuffer();
    renderBattleResolutionPresentation(
      fb,
      factoryBattleStartEntryFrame(state.factoryRoundBattleOrchestrator.battleStartIntro.entry),
      { drawScene: renderBattleResolutionLiveView, drawStaticScene: renderBattleResolutionSceneOffView },
      state.presentationRng?.host ?? null,
    );
    return fb;
  }
  if (state.factoryRoundBattleOrchestrator?.battleStartIntro) {
    const fb = createFramebuffer();
    renderGeneratedBattleStartPreSendOut(
      fb,
      state.factoryRoundBattleOrchestrator.battleStartIntro,
    );
    return fb;
  }
  if (state.factoryRoundBattleOrchestrator?.battleResolutionPresentation) {
    const fb = createFramebuffer();
    const resolution =
      state.factoryRoundBattleOrchestrator.battleResolutionPresentation;
    const forced = state.factoryRoundBattleOrchestrator.battleForcedPartySelect;
    if (forced) {
      if (forced.summary !== null) {
        // sum241: the summary opened from the forced menu's SUMMARY row owns the screen; the menu is its fade host.
        renderBattlePartySummary(fb, forced.summary, forced.summaryMons, (host) => drawTurn15PartySelectList(host, forced));
      } else {
        renderBattleResolutionForcedPartySelect(
          fb,
          createBattleResolutionPresentationRenderView(resolution),
          forced,
        );
      }
    } else {
      renderBattleResolutionPresentation(
        fb,
        // rst139: the handoff rows read the battle's current tracked x2 history.
        factoryRoundBattleResolutionForRender(state.factoryRoundBattleOrchestrator) ?? resolution,
        // contain209: a contained presentation throw draws the decline path (presentationContainment.ts).
        { drawScene: renderBattleResolutionLiveView, drawStaticScene: renderBattleResolutionSceneOffView },
        state.presentationRng?.host ?? null,
      );
    }
    return fb;
  }
  if (state.factoryRoundBattleOrchestrator?.battleCommandPresentation) {
    const fb = createFramebuffer();
    const presentation = state.factoryRoundBattleOrchestrator.battleCommandPresentation;
    const selector = state.factoryRoundBattleOrchestrator.battlePartySelect;
    if (selector) {
      if (selector.summary !== null) {
        // sum241: the summary opened from the voluntary menu's SUMMARY row owns the screen; the menu is its fade host.
        renderBattlePartySummary(fb, selector.summary, selector.summaryMons, (host) =>
          renderBattlePartySelect(host, selector, partySelectCloseRenderAssets(presentation)));
      } else {
        renderBattlePartySelect(fb, selector, partySelectCloseRenderAssets(presentation));
      }
    } else {
      // rst139: the tracked x2 history of this battle (Scene ON only) puts an idle opponent at its front idle rest.
      renderGeneratedBattleCommandPresentation(fb, presentation, "all", undefined,
        factoryRoundBattleOpponentIdleRest(state.factoryRoundBattleOrchestrator));
    }
    return fb;
  }
  if (state.factorySwap) {
    const swap = state.factorySwap;
    if (swap.elapsed === 0) return renderPostwinState(state);
    if (swap.elapsed < 19) return renderFactorySwapEntryFade(state);
    if (swap.elapsed < 44) return blackFrame();
    const ballTiles = factorySwapBallTiles(swap);
    const fadeLocal = swap.elapsed - 44;
    // swp1: the popup CB2_InitSwapScreen rebuilds after a summary (Swap_ShowSummaryMonSprite) is on screen only until its CloseMonPic
    // (B / RECHOOSE / SWAP); from then on the picker, the party switch and the enemy screen draw as after any popup.
    const summaryReshow = factorySwapSummaryReshowShown(swap);
    if (
      swap.controller.phase === "summaryFade" ||
      swap.controller.phase === "summaryReturn" ||
      (summaryReshow && swap.controller.phase === "playerOptions")
    ) {
      // pic5: the swap screen's SUMMARY shows the party being swapped from (Swap_ShowSummaryScreen: gPlayerParty), i.e. the
      // round's own rental records, not the opening draft's first three rentals.
      const summaryRentals = factorySwapSummaryRentals(state);
      // spd2: once the summary has closed, the popup's pic is Swap_ShowSummaryMonSprite's, built from gPlayerParty[cursorPos] with its
      // personality and OT id swapped (battle_factory_screen.c:4089-4093): SPINDA's spots come from the OT id.
      const summaryReshowOtId =
        swap.controller.phase === "summaryReturn" || summaryReshow
          ? summaryRentals[Math.min(swap.controller.cursor, 2)]?.ot.id ?? null
          : null;
      const renderPopup = (bgY: number, objY: number): Uint8Array =>
        renderFactorySwapPicker({
          state: {
            ...swap.controller,
            phase: "playerOptions",
          },
          ballTiles:
            swap.controller.phase === "summaryReturn" ||
              summaryReshow
              ? [
                  factorySwapSummaryReturnBallTile(
                    swap.summaryReturnClock ?? 0,
                  ),
                  factorySwapSummaryReturnBallTile(
                    swap.summaryReturnClock ?? 0,
                  ),
                  factorySwapSummaryReturnBallTile(
                    swap.summaryReturnClock ?? 0,
                  ),
                ]
              : ballTiles,
          speciesRenderCoeff: swap.speciesNameFade.renderCoeff,
          bgFadeY: bgY,
          objFadeY: objY,
          // A settled OpenMonPic/Swap_ShowSummaryMonSprite composition (srt1: the rebuilt popup's on its summary B's clock, which
          // the handover to playerOptions at +41 does not reset; its highlight shows from +43).
          phaseElapsed:
            swap.controller.phase === "summaryFade" && !swap.summaryOpenedInReturnFade
              ? 58 + swap.phaseElapsed
              : swap.controller.phase === "summaryReturn" || summaryReshow
                ? 58 + Math.min(1, Math.max(0, (swap.summaryReturnClock ?? 0) - 42))
                : 59,
          selectedBallIndex: swap.selectedBallIndex,
          selectedBallTile:
            swap.controller.phase === "summaryReturn" ||
              swap.selectedBallClock === null
              ? null
              : factorySwapPlayerOptionBallTile(swap.selectedBallClock),
          summaryReshowOtId,
        });
      // srt1: a SUMMARY taken inside the summary return's fade-in: the popup goes on fading in until the swap screen is torn down
      // (STATE_SUMMARY_CLEAN at +61, drawn to +62); the summary's own frames follow from the next one.
      if (
        swap.controller.phase === "summaryFade" &&
        swap.summaryOpenedInReturnFade &&
        swap.phaseElapsed <= FACTORY_SWAP_SUMMARY_IN_FADE_POPUP_LAST_ELAPSED
      ) {
        const ticks = factorySwapSummaryReturnFadeTicks(swap.summaryReturnClock ?? 0);
        return ticks === null ? renderPopup(0, 0) : renderPopup(bgFadeY(ticks, FADE_IN), objFadeY(ticks, FADE_IN));
      }
      const summary = state.summaryScreen;
      const transition = summary.transition;
      const summaryMonAnimClock = summary.monAnimClock ?? summary.openElapsed + 1;
      const animateSwitchedMon = summary.monAnimClock !== null;
      if (!transition) return renderSettledSummary(state, summaryRentals) ?? renderPopup(0, 0);
      const isEntry = transition.direction === "toSummary";
      if (transition.phase === "black") {
        const holdTicks = isEntry ? ENTRY_BLACK_HOLD_TICKS : 25;
        if (transition.elapsed + 1 < holdTicks) return blackFrame();
        const bgY = bgFadeY(0, FADE_IN);
        const objY = objFadeY(0, FADE_IN);
        return isEntry
          ? renderSummaryInfoPageFaded(summaryRentals, summary.selectedSlot, bgY, objY)
          : renderPopup(bgY, objY);
      }
      const timing =
        transition.phase === "fadingIn"
          ? FADE_IN
          : isEntry
            ? ENTRY_FADE_OUT
            : EXIT_FADE_OUT;
      const ticks = transition.elapsed + 1;
      const bgY = bgFadeY(ticks, timing);
      const objY = objFadeY(ticks, timing);
      const showingPopup = isEntry === (transition.phase === "fadingOut");
      return showingPopup
        ? renderPopup(bgY, objY)
        : !isEntry && summary.page !== "info"
          ? renderSummaryPageFaded(summaryRentals, summary.selectedSlot, summary.page, bgY, objY, summaryMonAnimClock, animateSwitchedMon)
          : renderSummaryInfoPageFaded(
              summaryRentals,
              summary.selectedSlot,
              bgY,
              objY,
              summaryMonAnimClock,
              animateSwitchedMon,
            );
    }
    // srt1: the rebuilt popup closed (B / RECHOOSE / SWAP) inside the summary return's fade-in: the fade goes on under the close.
    const returnFadeTicks =
      summaryReshow && swap.summaryReturnClock != null ? factorySwapSummaryReturnFadeTicks(swap.summaryReturnClock) : null;
    const exiting =
      swap.controller.phase === "acceptExit" ||
      swap.controller.phase === "quitExit" ||
      (
        swap.controller.phase === "complete" &&
        swap.fieldHandoff === "CB2_ReturnToFieldContinueScript"
      );
    return renderFactorySwapPicker({
      state: swap.controller,
      ballTiles: [
        ballTiles[0],
        ballTiles[1],
        ballTiles[2],
      ],
      speciesRenderCoeff: swap.speciesNameFade.renderCoeff,
      bgFadeY: exiting
        ? swap.controller.phase === "quitExit" ||
            swap.controller.result === "keptParty"
          ? factorySwapQuitExitBgFadeY(swap.phaseElapsed)
          : factorySwapAcceptExitBgFadeY(swap.phaseElapsed)
        : bgFadeY(returnFadeTicks ?? fadeLocal, FADE_IN),
      objFadeY: exiting
        ? swap.controller.phase === "quitExit" ||
            swap.controller.result === "keptParty"
          ? factorySwapQuitExitObjFadeY(swap.phaseElapsed)
          : factorySwapAcceptExitObjFadeY(swap.phaseElapsed)
        : objFadeY(returnFadeTicks ?? fadeLocal, FADE_IN),
      phaseElapsed: swap.phaseElapsed,
      selectedBallIndex: swap.selectedBallIndex,
      selectedBallTile:
        swap.selectedBallClock === null
          ? null
          : factorySwapPlayerOptionBallTile(swap.selectedBallClock),
      loadedDisplaySpecies: swap.loadedDisplaySpecies,
      duplicateDisplayCopied: swap.returnedFromDuplicate ?? false,
      // swp1 + spd2: the close of the summary-rebuilt popup (B / RECHOOSE / SWAP) starts from Swap_ShowSummaryMonSprite's pic, whose
      // SPINDA spots come from the OT id; CloseMonPic frees it at once, so only the press frame's buffered OAM still shows it.
      summaryReshowOtId:
        summaryReshow &&
          (swap.controller.phase === "playerPickerReturn" || swap.controller.phase === "enemySwitch")
          ? factorySwapSummaryRentals(state)[
              Math.min(swap.controller.playerMonId ?? swap.controller.cursor, 2)
            ]?.ot.id ?? null
          : null,
    });
  }
  if (state.swapReturn && state.swapReturn.guideElapsed === null && state.postwin) {
    return renderSwapReturnState(state);
  }
  if (state.postwin) return renderPostwinState(state);
  if (state.sceneOnPresentation) {
    const fb = createFramebuffer();
    renderSceneOnPresentationFrame(fb, state.sceneOnPresentation);
    return fb;
  }
  if (state.stagedBattleTurn) {
    const fb = createFramebuffer();
    const staged = state.stagedBattleTurn;
    if (staged.phase === "awaitingConfirm") {
      renderSceneOffTurnView(fb, {
        ...staged.sceneOffIdentity,
        opponentHp: staged.initialOpponentHp,
        messageLines: null,
        messageChars: 0,
        statEffectAge: null,
        bottom: "fight",
        playerY2: 1,
      });
      return fb;
    }
    const presentation = staged.presentation!;
    const command = presentation.commands[presentation.commandIndex] ?? null;
    const elapsed = staged.adapter?.elapsed ?? 0;
    const hpCommand = presentation.commands.find((candidate) =>
      candidate.type === "hp" && candidate.target === "opponent"
    );
    if (!hpCommand || hpCommand.type !== "hp") {
      throw new Error(
        "Scene OFF staged turn requires an opponent HP semantic command",
      );
    }
    const statIndex = presentation.commands.findIndex(
      (candidate) => candidate.type === "stat",
    );
    const statTextIndex = presentation.commands.findIndex(
      (candidate, index) =>
        candidate.type === "text" && statIndex >= 0 && index > statIndex,
    );
    const playerMoveDone =
      presentation.commandIndex >= 1 ||
      (presentation.commandIndex === 0 && elapsed >= 139);
    const statStarted =
      statIndex >= 0 && presentation.commandIndex >= statIndex;
    const statTextStarted =
      statTextIndex >= 0 && presentation.commandIndex >= statTextIndex;
    const inputVisible = staged.phase === "inputReady" && staged.inputReadyElapsed >= 6;
    const latestText = [...presentation.commands
      .slice(0, presentation.commandIndex + 1)]
      .reverse()
      .find((candidate) => candidate.type === "text");
    const lines = command?.type === "text"
      ? command.lines
      : latestText?.type === "text"
        ? latestText.lines
        : null;
    renderSceneOffTurnView(fb, {
      ...staged.sceneOffIdentity,
      opponentHp: playerMoveDone ? hpCommand.to : hpCommand.from,
      messageLines: lines,
      messageChars:
        command?.type === "text" && lines
          ? Math.min(
              lines.join("").length,
              Math.max(
                0,
                elapsed -
                  (presentation.commandIndex === 0
                    ? 12
                    : presentation.commandIndex === statTextIndex
                      ? -2
                      : 0),
              ),
            )
          : lines?.join("").length ?? 0,
      statEffectAge: statStarted && !statTextStarted
        ? elapsed * 2 + 94
        : null,
      bottom: inputVisible
        ? "action"
        : staged.phase === "inputReady"
          ? "blank"
          : presentation.commandIndex === 0 && elapsed < 13
            ? "fight"
            : "message",
      playerY2:
        presentation.commandIndex === 0 && elapsed < 13 ? 1 : 0,
    });
    return fb;
  }
  if (state.battleScene) {
    const fb = createFramebuffer();
    renderBattleScene(fb, state.battleScene);
    return fb;
  }
  if (state.battleRoom) return renderBattleRoomState(state);
  if (state.prebattleRoom) return renderPrebattleRoomState(state);
  const summary = state.summaryScreen;
  const t = summary.transition;
  const summaryMonAnimClock = summary.monAnimClock ?? summary.openElapsed + 1;
  const animateSwitchedMon = summary.monAnimClock !== null;
  if (!t) return renderSettledSummary(state, state.draftScreen.rentals) ?? renderFactoryDraftScreen(state.draftScreen);
  const isEntry = t.direction === "toSummary";
  if (t.phase === "black") {
    // Both directions' black hold shares the same quirk (oracle-verified
    // fresh dense B-exit probe, ISSUES #4 - this does NOT depend on
    // direction): the hold's own last tick already shows the following
    // fade-in's first step, not pure black.
    const holdTicks = isEntry ? ENTRY_BLACK_HOLD_TICKS : EXIT_BLACK_HOLD_TICKS;
    if (t.elapsed + 1 < holdTicks) return blackFrame();
    const bgY = bgFadeY(0, FADE_IN);
    const objY = objFadeY(0, FADE_IN);
    return isEntry
      ? renderSummaryInfoPageFaded(state.draftScreen.rentals, summary.selectedSlot, bgY, objY)
      : renderFactoryDraftScreenFaded(state.draftScreen, bgY, objY);
  }

  const timing = t.phase === "fadingIn" ? FADE_IN : isEntry ? ENTRY_FADE_OUT : EXIT_FADE_OUT;
  // +1: BeginNormalPaletteFade's own UpdateNormalPaletteFade call (palette.c)
  // applies its first blend step within the same tick the fade is triggered
  // - `elapsed` (0 = the trigger tick itself) is one tick "behind" the ticks
  // argument these curves expect (0 = one VBlank of fade already applied);
  // oracle-verified empirically for BOTH directions (dense capture diverges
  // exactly one tick earlier than `bgFadeY(t.elapsed, timing)` alone
  // predicts) - a fresh isolated B-exit probe (ISSUES #4) confirmed the same
  // +1 applies on the exit path too, once the exit's own dense probe is
  // pressed strictly inside the settled Info page's stable pixel window
  // (press-tick 105/106 register; 104 is silently dropped - Task_HandleInput
  // / gPaletteFade.active isn't actually ready that early despite the pixels
  // already looking stable, a real gotcha worth remembering for future
  // probes of this screen).
  const ticks = t.elapsed + 1;
  const bgY = bgFadeY(ticks, timing);
  const objY = objFadeY(ticks, timing);
  const showingDraft = isEntry === (t.phase === "fadingOut");
  return showingDraft
    ? renderFactoryDraftScreenFaded(state.draftScreen, bgY, objY)
    : renderSummaryPageFaded(
        state.draftScreen.rentals,
        summary.selectedSlot,
        summary.page,
        bgY,
        objY,
        summaryMonAnimClock,
        animateSwitchedMon,
      );
}

/** The settled summary screen (no fade): the move select, mon / page transitions or the page itself, over `rentals`; null when the summary is closed. Shared by the draft and the swap screen (rpa23b). */
function renderSettledSummary(state: EngineState, rentals: readonly FactoryRentalPresentation[]): Uint8Array | null {
  const summary = state.summaryScreen;
  const summaryMonAnimClock = summary.monAnimClock ?? summary.openElapsed + 1;
  const animateSwitchedMon = summary.monAnimClock !== null;
  const moveSelectView = summaryMoveSelectView(summary);
  if (moveSelectView) {
    return renderSummaryBattleMoveSelectPage(
      rentals,
      summary.selectedSlot,
      summaryMonAnimClock,
      moveSelectView,
      animateSwitchedMon,
      summary.page as "battleMoves" | "contestMoves",
    );
  }
  if (summary.monTransition) {
    return renderSummaryMonTransition(
      rentals,
      summary.monTransition,
      summaryMonAnimClock,
      animateSwitchedMon,
      summary.page,
      summary.moveCloseSlide,
      summary.returnTarget === "factorySwap",
    );
  }
  if (summary.pageTransition) {
    // ChangePage's task handoff is installed immediately but its outgoing
    // window timing follows which BG layer moves. A forward wipe parks
    // the destination off-screen while Info clears for two callbacks; a
    // reverse wipe leaves the outgoing Skills layer fully settled for one
    // callback, then clears its BG0 windows as that source layer moves.
    // The persistent mon callback continues through both handoffs.
    const pageTransition = summary.pageTransition;
    const layers = summaryPageLayerOffsets(pageTransition);
    if (pageTransition.elapsed === 0) {
      return pageTransition.fromPage === "skills"
        ? renderSummarySkillsPage(rentals, summary.selectedSlot, summary.openElapsed + 1, animateSwitchedMon)
        : pageTransition.fromPage === "battleMoves"
          ? renderSummaryBattleMovesPage(rentals, summary.selectedSlot, summaryMonAnimClock, animateSwitchedMon, summary.moveCloseSlide)
          : pageTransition.fromPage === "contestMoves"
            ? renderSummaryContestMovesPage(rentals, summary.selectedSlot, summaryMonAnimClock, animateSwitchedMon, summary.moveCloseSlide)
            : renderSummaryInfoPage(rentals, summary.selectedSlot, summaryMonAnimClock, animateSwitchedMon);
    }
    if (layers.movingPage === pageTransition.toPage && pageTransition.elapsed <= 2) {
      return renderSummaryPageCleared(
        rentals,
        summary.selectedSlot,
        summaryMonAnimClock,
        pageTransition.fromPage,
        animateSwitchedMon,
        summary.moveCloseSlide,
      );
    }
    return renderSummaryPageTransition(
      rentals,
      summary.selectedSlot,
      pageTransition,
      summaryMonAnimClock,
      animateSwitchedMon,
      summary.moveCloseSlide,
    );
  }
  if (summary.monChangeTail && summary.isOpen) {
    return renderSummaryMonTransition(rentals, { fromSlot: summary.monChangeTail.fromSlot, toSlot: summary.selectedSlot, direction: "down", elapsed: SUMMARY_MON_TRANSITION_TICKS }, summaryMonAnimClock, animateSwitchedMon, "info", undefined, true);
  }
  return !summary.isOpen
    ? null
    : summary.page === "skills"
      ? renderSummarySkillsPage(rentals, summary.selectedSlot, summaryMonAnimClock, animateSwitchedMon)
      : summary.page === "battleMoves"
        ? renderSummaryBattleMovesPage(rentals, summary.selectedSlot, summaryMonAnimClock, animateSwitchedMon)
        : summary.page === "contestMoves"
          ? renderSummaryContestMovesPage(rentals, summary.selectedSlot, summaryMonAnimClock, animateSwitchedMon)
      : renderSummaryInfoPage(rentals, summary.selectedSlot, summaryMonAnimClock, animateSwitchedMon);
}

function renderPrebattleEntryState(state: EngineState): Uint8Array {
  const entry = state.prebattleEntry!;
  if (entry.phase === "black") return blackFrame();
  if (entry.phase === "draftFadeIn") {
    const ticks = entry.phaseTick;
    return renderFactoryDraftScreenFaded(state.draftScreen, bgFadeY(ticks, FADE_IN), objFadeY(ticks, FADE_IN));
  }
  return renderPrebattleEntry(entry);
}

export function render(state: EngineState): Uint8Array {
  // fam1 (presentationContainment.ts): an animation file read before it arrived leaves this render for the browser loop's hold.
  return withPresentationRender(() => renderState(state));
}

function renderState(state: EngineState): Uint8Array {
  // rc1: a result hold is black (the host draws its card over it).
  // opt1: unless it keeps the picture it began on (the attendant's first line; nothing below advances while it holds).
  if (state.resultHold && state.resultHold.keepsPicture !== true) return blackFrame();
  // pic3: a generated Factory round (an orchestrator, or a pending generated round before its first battle) draws only from its live
  // record; a canonical sample-battle helper reached from here throws (drawRecord.ts). The anchor round before its first battle is the
  // canonical sample battle itself and stays outside.
  if (
    state.factoryRoundBattleOrchestrator !== null
    || (state.appRoute === "generated-orchestrator" && state.pendingGeneratedRound !== null)
  ) {
    return withLiveRender(() => renderRoutes(state));
  }
  return renderRoutes(state);
}

function renderRoutes(state: EngineState): Uint8Array {
  if (state.prebattleEntry) return renderPrebattleEntryState(state);
  // docs/post-terminal-return-to-lobby-ground-truth.md §3: the 108-tick
  // fade/black/battle-room-flash/black return-to-field span is shared,
  // byte-identical machinery ahead of EITHER outcome's own destination-map
  // content (postwin's "counterRoom" phase for WIN; factoryTerminal for
  // roundLost/roundCompleted) -- so it must render ahead of the
  // factoryTerminal dispatch below, not just postwin's usual (WIN-only)
  // precedence inside renderWithoutFactoryTerminal.
  if (state.postwin && postwinPhase(postwinTailAge(state.postwin.elapsed, state.postwin.tailLead)) !== "counterRoom") {
    return renderPostwinState(state);
  }
  // Free-roam Lobby owns the screen once the decline chain hands off
  // (factoryLobbyFreeRoam.ts); its spawn frame is byte-identical to the
  // terminal's bare-field frame, so the handoff is invisible.
  if (state.lobbyFreeRoam) {
    if (state.lobbyAttendant) {
      return renderFactoryLobbyAttendant(state.lobbyFreeRoam, state.lobbyAttendant, state.lobbyNpcs);
    }
    return renderFactoryLobbyFreeRoam(state.lobbyFreeRoam, state.lobbyNpcs);
  }
  const generatedTerminalCommand = terminalCommandForRound(
    state.factoryRoundBattleOrchestrator?.round ?? null,
  );
  const pendingTerminalCommand =
    generatedTerminalCommand ?? terminalCommandForRound(state.roundController);
  const terminalPresentation =
    state.factoryTerminal ??
    (
      pendingTerminalCommand === null
        ? null
        : createTerminalForRound(pendingTerminalCommand, state.factoryRoundBattleOrchestrator, state.factoryCarry)
    );
  if (terminalPresentation) {
    return renderFactoryTerminalPresentation(
      terminalPresentation,
      // finishBattle deliberately clears the generated battle/resolution owner
      // before publishing its terminal round command. Do not let the terminal
      // profile's two prior-presentation frames expose the unrelated draft.
      () => generatedTerminalCommand === null
        ? renderWithoutFactoryTerminal({ ...state, factoryTerminal: null })
        : blackFrame(),
    );
  }
  return renderWithoutFactoryTerminal(state);
}
