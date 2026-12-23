import { lazyOnce } from "./lazyOnce.ts";
import { turnTrapBranchOf, type TurnTrapBranch } from "./turnTrapBranch.ts";
import type { LiveMovePaletteInput } from "./liveMoveAnimationPalette.ts";
import type { LiveMoveSpriteAllocatorInput, LiveMoveSpriteOrderInput } from "./liveMoveSpriteAllocator.ts";
import type { LiveBattlerX2History, LiveMoveBattlerX2Input } from "./liveBattlerX2History.ts";
import { battleMoveAnimationRequest, type BattleMoveAnimationRequest } from "./battleMoveAnimation.ts";
import { opponentPartySummaryDrawTiming, weatherTailFrames } from "./midBattleOpponentPartySummaryTiming.ts";
import { aiReplacementChoiceWork, speciesTypesOf } from "./battleScriptOpenPartyScreenOpcode.ts";
import {
  NO_MOVES_BOUNCE_STOP_AFTER,
  NO_MOVES_DISMISS_HOLD_FRAMES,
  NO_MOVES_DISMISS_HOLD_OFF_FRAMES,
  NO_MOVES_OTHER_FIRST_ACTION_HOLD_FRAMES,
  battleCommandFieldBattlerFromPartyMember,
  createBattleCommandDisplayedField,
  type BattleCommandFieldBattler,
  type BattleCommandPresentationState,
} from "./battleCommandPresentation.ts";
import { createBattleCommandFieldArtView } from "./battleCommandFieldArt.ts";
import { PARTY_SELECT_CLOSE_FIELD_HOLD_FRAMES } from "./battlePartySelect.ts";
import type {
  BattleBoundary,
  BattleCommandDecision,
  BattleCommandRequest,
  BattleDecisionTransitionResult,
  BattleForcedSwitchRequest,
  BattleKernelSemanticEvent,
  BattleOutcome,
  BattlePartyIndex,
  BattleState,
} from "./battleDecisionBoundary.ts";
import type { FactoryFullTurnDecisionRules } from "./factoryBattleScriptFullTurnDecision.ts";
import type {
  BattleScriptActionMessageSnapshot,
  BattleScriptSemanticEventPayload,
} from "./battleScriptEvents.ts";
import { resolveBattleScriptCurrentMovePower, type BattleScriptRulesContext } from "./battleScriptRulesContext.ts";
import { aiReplacementChoiceExtraFrames, type BattleAiSwitchIntoWork } from "./battleAiSwitchInto.ts";
import { factoryAiSwitchLadderShape } from "./factoryAiSwitchPolicy.ts";
import type { BattleScriptSelectionRejection } from "./battleScriptActionAdmission.ts";
import {
  type BattleStringPromptGate,
  battleStringPrintableLength,
  battleStringPromptGates,
  battleStringReferencesToken,
  resolveBattleNameWithPrefix,
  resolveBattleStringLines,
  resolveMoveName,
  resolveMoveNameExclaim,
} from "./battleStringResolver.ts";
import frontierHeldItemsData from "../data/gen/battle-frontier-held-items.json" with { type: "json" };
import {
  BATTLE_INTRO_STRINGS,
  type BattleIntroStringEntry,
} from "../data/battleIntroStrings.ts";
import { lazyBattleScriptProgram } from "./battleScriptProgram.ts";
import { recordContainedPresentationError } from "./presentationContainment.ts";
import { substituteFadeCommandRows } from "./liveSubstituteFade.ts";
import { statsChangeParams, statsChangeSpan } from "../animation/statsChange.ts";
import { GENERAL_RAIN_SCRIPT_ROWS } from "../animation/rainDance.ts";
import { growlCryWaitFrames } from "../animation/growl.ts";
import { liveMoveAnimationDuration } from "./liveMoveAnimation.ts";
import {
  battleResolutionCommandDuration, battleResolutionFieldBeforeCommand, MID_BATTLE_SWITCH_HEALTHBOX_SLIDE_ELAPSED,
} from "./battleResolutionPresentationRender.ts";
import { SEND_IN_TAIL_CASTFORM } from "../data/sendInTail.ts";
import { CASTFORM_CHANGE_COMMAND_FRAMES, CASTFORM_CHANGE_WEATHER_LOOP_FRAMES } from "./liveTransform.ts";
import { BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS, BATTLE_SCRIPT_STATUS2_MASKS, BATTLE_SCRIPT_STATUS3_SEMI_INVULNERABLE } from "./battleScriptSourceConstants.ts";
import { spriteOrderStatusAnimationName } from "./spriteOrderEventTransform.ts";
import { seg127StatusSeGateFromEvents, seg127StatusSeGateRows } from "./seg127StatusSeGate.ts";
import { battleHealthBarAnimationFrames } from "./healthboxAssembly.ts";
import { CRY_MODE_WEAK, cryModeFor } from "./screenSounds.ts";
import {
  opponentSwitchInDuration, opponentSwitchInHealthboxSlideElapsed, opponentSwitchInVisualDelay,
  sceneOffOpponentSwitchInDuration, sceneOffOpponentSwitchInHealthboxSlideElapsed, sceneOffOpponentSwitchInLagElapsed,
  sceneOffOpponentSwitchInVisualDelay, sceneOffPlayerForcedSwitchInDuration,
  FOE_FORCED_SHINY_SEND_IN_MINIMUM_AFTER_BALL_OPEN_OFF, FOE_FORCED_SHINY_SEND_IN_MINIMUM_AFTER_BALL_OPEN_ON, PLAYER_FORCED_SHINY_SEND_IN_MINIMUM_AFTER_BALL_OPEN, PLAYER_SHINY_SEND_IN_MINIMUM_AFTER_BALL_OPEN, SHINY_SE_AFTER_BALL_OPEN, SHINY_SE_AFTER_BALL_OPEN_PLAYER, SCENE_OFF_SHINY_SEND_IN_MINIMUM_AFTER_BALL_OPEN, SCENE_ON_SHINY_SEND_IN_MINIMUM_AFTER_BALL_OPEN, sendInShiny, sceneOffPlayerForcedSwitchInHealthboxSlideElapsed,
  sceneOffPlayerForcedSwitchInVisualDelay, sceneOnPlayerForcedSwitchInDuration,
} from "./switchInTail.ts";

const FACTORY_ITEM_NAME_BY_ID = new Map(
  (frontierHeldItemsData.entries as readonly Readonly<{
    itemId: number;
    displayName: string;
  }>[]).map(({ itemId, displayName }) => [itemId, displayName]),
);

export type BattleStatName = Extract<
  BattleScriptSemanticEventPayload,
  { kind: "stat-stage-change" }
>["stat"];

export type PartyBallState = "empty" | "healthy" | "status" | "fainted";

/**
 * `holdFrames` is the source's own post-print `waitmessage B_WAIT_TIME_LONG`
 * (64, `reference/pokeemerald/include/constants/battle.h:324`), present after
 * every stat-change message's `printfromtable` (`BattleScript_StatUp`/
 * `BattleScript_StatDown`, `reference/pokeemerald/data/battle_scripts_1.s:
 * 513,559`; `BattleScript_AllStatsUp*`'s five identically-shaped per-stat
 * blocks, `:3464,3469,3474,3479,3483`) but not modeled for every message kind
 * here -- see `WAITMESSAGE_LONG_MESSAGE_IDS` at the call site.
 */
export type BattleMessageTiming =
  | Readonly<{ minimumFrames: 24; holdFrames: 0 }>
  | Readonly<{ minimumFrames: 24; holdFrames: 9 }>
  | Readonly<{ minimumFrames: 13; holdFrames: 0 }>
  // ISSUES #81 4b route-scoped used-move hold: the failed/no-anim path's
  // `pause`/controller span counts from print completion, so the typing term
  // is the exact printable length (minimumFrames 0), not the 24-frame floor.
  | Readonly<{ minimumFrames: 0; holdFrames: number }>
  // off108 (ISSUES #167): the provenance-derived used-move hold over a source
  // `pause B_WAIT_TIME_SHORT` (sourcePauseUsedMoveHoldFrames), after the floor.
  | Readonly<{ minimumFrames: 24; holdFrames: number }>
  // fpp150 (ISSUES #139): a Focus Punch pre-pass print -- the empty box's interpreter rows, or the focus print's
  // waitmessage B_WAIT_TIME_LONG + the end2 -> next action lead (focusPunchPrePassMessageTiming).
  | Readonly<{ minimumFrames: number; holdFrames: number }>;
/**
 * sgs134 (docs/sgs134-se-gate-other-requests.md): seGateFrames (present only when > 0) = HandleMoveAnimation's IsBattleSEPlaying rows
 * before a multi-hit move's 2nd+ hit (sgs134RequestSeGate); the live command presents them before its pre rows (the field as it is).
 */
/**
 * sub183 (docs/sub183-substitute-turn-timing.md): scriptLeadFrames (present only when > 0) = the script rows between the controller's
 * release of "X used Y!" and `attackanimation`, presented as a live body's first rows (the field as it is, before the seGate and pre
 * rows); only a script whose `attackstring` is followed by `waitstate` has them (BattleScript_EffectSubstitute).
 */
/**
 * ont193 (docs/btl188-scene-on-anchor-start.md, ISSUES #167 (a')): scriptTailRows (present only when > 0) = the source-derived rows from a
 * Scene ON no-hit body's start to the next command's first row, beyond the body's own pre + idle lead + live rows:
 * `(Δ(N) − Δ(attack) + 1) + k + 1` (moveAnimationScriptTailTiming). `liveMoveScriptTailFrames` subtracts the body's post rows and adds
 * the adapter's trail to get the rows the live body presents after its last row (the held last body row).
 */
export type BattleMoveAnimationTiming = Readonly<{
  minimumFrames: number; seGateFrames?: number; scriptLeadFrames?: number; bodyLeadFrames?: number; scriptTailRows?: number;
  /** chb2: a first charging turn whose E - 2 rows are presented before the box; the body's post rows are part of those rows (the glyph stays on the ROM row with the box), so they are not presented again. */
  chargeBodyPostTrim?: true;
  /** bdt1: rows the body's sound clock (liveMoveSourceAge) runs ahead of its presented rows; sound only, never the command's duration. */
  soundAgeLeadFrames?: number;
}>;
export type BattleHitAnimationTiming = Readonly<{
  minimumFrames: 35 | typeof SELF_CONFUSION_HIT_ANIMATION_FRAMES | typeof HIT_ANIMATION_INVISIBLE_FRAMES;
  firstDisplayedAge: 1;
  /** fpl1 / ssm1: the Scene ON self-confusion hit (BattleScript_DoSelfConfusionDmg): see SELF_CONFUSION_HIT_ANIMATION_TIMING. */
  selfConfusion?: true;
  /** fsc1: the target's sprite is invisible (semi-invulnerable): the controller completes at once, nothing is drawn. */
  invisibleTarget?: true;
}>;
/**
 * sub183: tailFrames (present only when > 0) = the script rows between the bar's last row and the next print's first glyph (see hpPrintTailTiming).
 * mem2: instantDrop = `INSTANT_HP_BAR_DROP` (0x7FFF), the row where the HP text empties (the bar follows one row later): the command is its
 * `tailFrames` rows with no drain.
 */
export type BattleHpTiming = Readonly<{ minimumFrames: 28 | 0; tailFrames?: number; instantDrop?: number }>;
/**
 * The RAM stat write is silent for exactly 2 frames before the message box
 * clears (`docs/issue69-omniboost-off-ground-truth.md` §2: every one of the
 * 5 measured banners shows the same write-frame-to-box-clear-frame gap --
 * 283->285, 375->377, 468->470, 559->561, 652->654). The visible post-print
 * hold is a `message` property in source (`waitmessage` follows
 * `printfromtable`, not `statbuffchange`), not a `stat` one -- see
 * `BattleMessageTiming`. Usually 2; a `stat` between two prints presents the
 * ROM's single-row instructions up to the next print (lsd196).
 */
export type BattleStatTiming = Readonly<{ minimumFrames: number; /** sbs1: the `stat` row after a first charging turn's box (Scene ON): the stats-change SE after it carries no used-print tick lead. */ chargeBox?: true }>;
/**
 * 32 frames; Scene OFF: the frames to the next print (off121, `sceneOffStatusFrames`); Scene ON, when a status animation of
 * the same execution follows: the same frames (sa125 SA3, `sceneOnStatusFrames`).
 */
export type BattleStatusTiming = Readonly<{ minimumFrames: number }>;
/**
 * sa125 (docs/sta123-status-animations-design.md §1 / §4, tools/integration/fixtures/sta123/receipts/rom-r1.json): the rows
 * the next script instruction waits on the controller after a Scene ON statusanimation = gAnimScriptActive rows + 1 (the
 * IsBattleSEPlaying gate before it, SA2, is added per receipt: sag130, seg127StatusSeGate.ts). WRAPPED has no table entry in
 * source (never played).
 */
export const STATUS_ANIMATION_ADDED_ROWS = Object.freeze({
  PSN: 71, CONFUSION: 100, BRN: 39, INFATUATION: 97, SLP: 97, PRZ: 39, FRZ: 117, CURSED: 75, NIGHTMARE: 75,
} as const);
export type BattleStatusAnimationName = keyof typeof STATUS_ANIMATION_ADDED_ROWS;
/**
 * fpp150 (ISSUES #139; fps147 §1 / §4b, 7 / 7 dense Scene ON windows): the general-animation command for
 * B_ANIM_FOCUS_PUNCH_SETUP spans ROM rows X + 1 .. X + 124 (X = the playanimation row; gAnimScriptActive X + 2 .. X + 121),
 * so the next message command's first frame is the first glyph of "…is tightening its focus!" at X + 125. Behind a Substitute
 * TryHandleLaunchBattleTableAnimation returns at once (battle_gfx_sfx_util.c:468-472): first glyph at X + 4, no animation.
 */
export const FOCUS_PUNCH_SETUP_COMMAND_FRAMES = 124;
export const FOCUS_PUNCH_PRE_PASS_HANDOFF_HOLD_FRAMES = 4;
/**
 * hie1 (ISSUES #220, docs/hie-scout.md step 1; staged labs `hie1-{leftovers,sitrus,shellbell,cheri}-{on,off}`): every ITEMEFFECT
 * script plays `playanimation ..., B_ANIM_HELD_ITEM_EFFECT` right before its print. Scene ON: the animation runs its own ~204 rows
 * (src/animation/heldItemHeal.ts: first glyph of the print at age 204) and the print waits for the controller, so the general-animation
 * command lasts HELD_ITEM_EFFECT_COMMAND_FRAMES + a controller launch lead that depends on how the script was entered:
 * a RESTART (the item script runs from its own start, Leftovers / Sitrus: the animation event's execution is below the event before it)
 * leads by HELD_ITEM_EFFECT_RESTART_LEAD_FRAMES, a CONTINUATION of the move script (Shell Bell, a cure berry after the hit) by
 * HELD_ITEM_EFFECT_CONTINUE_LEAD_FRAMES. Scene OFF: Cmd_playanimation takes BattleScript_Pausex20 (`pause B_WAIT_TIME_SHORT`) and the
 * print follows after the script's own executions (`heldItemEffectOffHoldFrames`), plus the same two leads. Behind a Substitute the
 * ROM skips the animation (TryHandleLaunchBattleTableAnimation; Scene ON only: the Scene OFF pause is unconditional).
 */
export const HELD_ITEM_EFFECT_COMMAND_FRAMES = 214;
/**
 * wsh1 (ISSUES #219): the three `playanimation` sites the held-item work did not cover. Scene ON runs the General_* script through
 * the controller and the next print / hit waits for it (Cmd_playanimation, battle_script_commands.c:4033-4038; skipped for a
 * STATUS3_SEMI_INVULNERABLE battler, and for a battler behind a Substitute by TryHandleLaunchBattleTableAnimation). The command lasts from the
 * previous command's end to the next command's first frame, measured on the ROM (docs/wsh1-general-anim-commands.md).
 */
export const WISH_HEAL_COMMAND_FRAMES = 201;
export const FUTURE_SIGHT_HIT_COMMAND_FRAMES = 172;
/** dd1: General_DoomDesireHit (B_ANIM_DOOM_DESIRE_HIT), ROM hit command -> next row (lab dd1-dd-on / dd1-dd-opp-on). */
export const DOOM_DESIRE_HIT_COMMAND_FRAMES = 238;
// fbd1: 129 was measured at the lab's +8 pre-segment offset; the print now lands +4 late at 129 on the labs and on three corpus windows (ROM FocusBandActivates+0x7 ex2 -> print = 124 + SE gate), so 125.
export const FOCUS_BAND_COMMAND_FRAMES = 125;
/**
 * ing1 (docs/fcp1-frame-catcher-pictures.md): BattleScript_IngrainTurnHeal's `playanimation BS_ATTACKER, B_ANIM_INGRAIN_HEAL`
 * (data/battle_scripts_1.s:3609-3610, General_IngrainHeal: src/animation/ingrainHeal.ts). ROM (tools/battle-lab/ing1-player-on.json): the
 * rows before the command sit at offset 0, "X absorbed nutrients with its roots!" at +198 (the same pattern as the Wish heal above).
 */
export const INGRAIN_HEAL_COMMAND_FRAMES = 198;
/**
 * trp1 (docs/trp1-turn-trap-animation.md): BattleScript_WrapTurnDmg's `playanimation BS_ATTACKER, B_ANIM_TURN_TRAP, sB_ANIM_ARG1`
 * (data/battle_scripts_1.s:3829-3833). General_TurnTrap (data/battle_anim_scripts.s:10361-10439) branches on the trapped battler's
 * wrapped move (AnimTask_GetTrappedMoveAnimId, battle_anim_throw.c:2486-2500): Status_FireSpin, Status_Whirlpool, Status_Clamp,
 * Status_SandTomb, else Status_BindWrap (Bind and Wrap). ROM (tools/battle-lab/trp1-<move>-<side>-on.json, both sides): the rows before
 * the command sit at a constant offset and "X is hurt by Y!" starts this many rows after the previous command's end.
 */
export const TURN_TRAP_COMMAND_FRAMES: Readonly<Record<TurnTrapBranch, number>> = Object.freeze({
  BIND_WRAP: 68, FIRE_SPIN: 81, WHIRLPOOL: 110, CLAMP: 39, SAND_TOMB: 101,
});
/**
 * kno3 (docs/kno1-item-knockoff-plan.md "kno3"): BattleScript_KnockedOff's `playanimation BS_TARGET, B_ANIM_ITEM_KNOCKOFF` (General_ItemKnockoff:
 * one ITEM_BAG sprite, 3 load rows, then 40 path rows, + the AnimItemSteal_Step2 tail of 51 rows when the PLAYER's mon is the target). The
 * rows from the instruction's row E to the next print's first row are W + A + 2 (kno2): W = the controller's IsBattleSEPlaying wait for the
 * hit's effectivenesssound (sgs134RequestSeGate, fixed rows ITEM_KNOCKOFF_SE_FIXED_ROWS after the hit's SE), A the animation rows, 2 script rows.
 */
export const ITEM_KNOCKOFF_ANIMATION_ROWS_OPPONENT_TARGET = 43;
export const ITEM_KNOCKOFF_ANIMATION_ROWS_PLAYER_TARGET = 94;
export const ITEM_KNOCKOFF_SCRIPT_TAIL_ROWS = 3;
/** The Scene OFF twin: `Cmd_playanimation` takes BattleScript_Pausex20 (35 rows from the instruction's row to the print, both sides; out2). */
export const ITEM_KNOCKOFF_OFF_HOLD_FRAMES = 35;
/** The rows from the hit's effectivenesssound to the knocked-off controller launch's first poll, less the HP bar's rows (kno2: SE age at E = 43 + drain, +1 for the first poll; seg127 drain = |from - to|). */
export const ITEM_KNOCKOFF_SE_FIXED_ROWS = 44;
/**
 * cvt1 (ROM labs cvt1-{covet,thief}-*, T2V s4941 d11): BattleScript_ItemSteal's `playanimation BS_TARGET, B_ANIM_ITEM_STEAL` (General_ItemSteal: one ITEM_BAG
 * sprite, AnimItemSteal's 60 path rows + AnimItemSteal_Step2's 51 + 3 load + 3 tail = 117 rows from the sprite's first row). The script starts after the hit's datahpupdate (the bar's tail rows, knockoffHpTailRows: no 28-row floor), waits the same IsBattleSEPlaying gate as the knock-off (sgs134RequestSeGate, 44 fixed rows),
 * rises one row after the instruction, and the steal print follows 3 rows after the animation. SE_M_BUBBLE2 (125) plays at animation rows 28 / 50 (target pan) and 66 (attacker pan).
 */
export const ITEM_STEAL_ANIMATION_ROWS = 117;
export const ITEM_STEAL_SCRIPT_TAIL_ROWS = 3;
export const ITEM_STEAL_SE_ROWS: readonly number[] = Object.freeze([28, 50, 66]);
/** The Scene OFF twin: `Cmd_playanimation` takes BattleScript_Pausex20 (the hp tail carries the script rows up to it; cvt1-*-off). */
export const ITEM_STEAL_OFF_HOLD_FRAMES = 37;
export function itemStealCommandFrames(seGate: number): number {
  return 1 + seGate + ITEM_STEAL_ANIMATION_ROWS + ITEM_STEAL_SCRIPT_TAIL_ROWS;
}
export function itemKnockoffCommandFrames(battler: 0 | 1, seGate: number): number {
  return seGate + (battler === 0 ? ITEM_KNOCKOFF_ANIMATION_ROWS_PLAYER_TARGET : ITEM_KNOCKOFF_ANIMATION_ROWS_OPPONENT_TARGET) + ITEM_KNOCKOFF_SCRIPT_TAIL_ROWS;
}
/**
 * etk2 (ROM lab etk1b-wraptox-on, T2Y s2411 d0-d3): the controller launch of BattleScript_WrapTurnDmg's `playanimation` (+0x7).
 * (1) After a hit with no print in between (a plain Wrap hit, turn 2 of the lab: effectivenesssound row 1423, datahpupdate +0x8 1459,
 * MoveEnd +0x0 1473, exec 1483, launch 1496 = SE row + 73) the controller's IsBattleSEPlaying wait (sgs134RequestSeGate) holds the launch until the
 * SE's 73 rows are over: the SE row to the exec row is 54 + the bar's |from - to| (hp 93 -> 87: 60).
 * (2) After a print (the Wrap-apply print, turn 1: print +0x5 605, MoveEnd +0x0 706, exec 716 = MoveEnd + 10, launch the same row) the exec row
 * is MoveEnd + 10 (+0x0 -> +0x6 -> +0x9 -> End2 -> WrapTurnDmg +0x0 -> +0x7 in every lab), while the engine's command opens right at the MoveEnd receipts' end.
 */
export const TURN_TRAP_SE_FIXED_ROWS = 54;
export const TURN_TRAP_AFTER_PRINT_LEAD_ROWS = 10;
/** cnf3 (T2L s5096 d2): the end-turn damaging-weather hit's bar -> `WrapTurnDmg+0x7`: the loop's `+0x35`, Increment, the next battler's `+0x0`, Increment, ContinuesEnd, WrapTurnDmg rows (exec = bar end + 14 on the ROM; the engine's command opened on the bar's end). */
export const TURN_TRAP_AFTER_WEATHER_HIT_LEAD_ROWS = 14;
/**
 * pz1 (ROM labs pz1-wrapsand-{on,off}, pz1-firesand-on, pz1-wrapgate-on, T2G s8246 d6): the weather hit's `effectivenesssound` SE gates the trap's `playanimation` too
 * (the controller's IsBattleSEPlaying wait, the first trap SE is SE 13 + 76 rows in every lab), and the script then still runs 10 rows (+0x35, Increment, Loop+0x0, Increment, ContinuesEnd,
 * WrapTurnDmg +0x0 / +0x7) from the bar end whichever bar was last (the player's bar adds the cnf3 4): the launch is the later of the exec row and the gate release + 10.
 */
export const TURN_TRAP_AFTER_WEATHER_HIT_SCRIPT_ROWS = 10;
/** pz1 (Scene OFF labs pz1-{wrapsand,wrapgate,firesand}-off, both bars): behind the weather hit's bar the Pausex20 before "X is hurt by Y!" starts 3 rows after the engine's (print ROM +3 in every lab). */
export const TURN_TRAP_OFF_AFTER_WEATHER_HIT_LATE_ROWS = 3;
function turnTrapAfterWeatherHit(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  for (let back = index - 1; back >= 0; back -= 1) {
    const previous = events[back]!;
    if (previous.payload.kind === "set-battler-sprite-visibility" && previous.provenance?.opcodeName === "B_SCR_OP_MOVEEND") continue;
    if (previous.payload.kind === "status-icon-update") continue;
    return previous.payload.kind === "hp-change" && previous.provenance?.sourceLabel === "BattleScript_DamagingWeatherLoop";
  }
  return false;
}
/**
 * tbd4 (ROM labs tbd4-{wt-toxic,wt-psn,wt-brn}-{on,off}; T2C s2775 / s9880 d10-12 / s8772, T2I s5146): the wrap tick behind a poison / Toxic / burn tick's `DoTurnDmg` bar. The bar carries no tail,
 * so `WrapTurnDmg`'s `playanimation` (Scene ON: the first TURN_TRAP SE; Scene OFF: the Pausex20 before "is hurt by") opens 9 rows after the engine's command (ENG - ROM -9 for psn / burn / Toxic
 * counter 2+, -10 for Toxic's first 1/16 bar, both scenes): the `DoTurnDmg` tail (tryfaintmon, checkteamslost, End2) and the end-turn loop's step to the wrap case.
 */
export const TURN_TRAP_AFTER_STATUS_TICK_LEAD_ROWS = 9;
/** Scene ON: the trap animation's launch also waits for the tick animation's last SE 148 / 144 (the eti1 rule): lead >= 25 - E, E = the tick's hp command rows (a small bar: the first Toxic tick, ROM 29 rows after the SE against the exec rule's 28). */
export const TURN_TRAP_AFTER_STATUS_TICK_SE_GATE_ROWS = 25;
function statusTickBeforeTurnTrap(events: readonly BattleKernelSemanticEvent[], index: number): Extract<BattleKernelSemanticEvent["payload"], { kind: "hp-change" }> | null {
  let back = index - 1;
  while (back >= 0 && ((events[back]!.payload.kind === "set-battler-sprite-visibility" && events[back]!.provenance?.opcodeName === "B_SCR_OP_MOVEEND") || events[back]!.payload.kind === "status-icon-update")) back -= 1;
  const tick = back < 1 ? undefined : events[back]!.payload;
  if (tick === undefined || tick.kind !== "hp-change" || events[back]!.provenance?.sourceLabel !== "BattleScript_DoTurnDmg") return null;
  for (let earlier = back - 1; earlier >= Math.max(0, back - 4); earlier -= 1) {
    const label = events[earlier]!.provenance?.sourceLabel;
    if (label === "BattleScript_PoisonTurnDmg" || label === "BattleScript_BurnTurnDmg") return tick;
    if (label !== "BattleScript_DoTurnDmg" && label !== "BattleScript_DoStatusTurnDmg") return null;
  }
  return null;
}
function turnTrapAfterStatusTick(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  return statusTickBeforeTurnTrap(events, index) !== null;
}
function turnTrapAfterPrintLeadRows(events: readonly BattleKernelSemanticEvent[], index: number): number {
  for (let back = index - 1; back >= 0; back -= 1) {
    const previous = events[back]!;
    if (previous.payload.kind === "set-battler-sprite-visibility" && previous.provenance?.opcodeName === "B_SCR_OP_MOVEEND") continue;
    if (previous.payload.kind === "status-icon-update") continue;
    if (previous.payload.kind === "hp-change" && previous.provenance?.sourceLabel === "BattleScript_DamagingWeatherLoop") return previous.payload.battler === 0 ? TURN_TRAP_AFTER_WEATHER_HIT_LEAD_ROWS : TURN_TRAP_AFTER_WEATHER_HIT_SCRIPT_ROWS;
    return previous.payload.kind === "message" ? TURN_TRAP_AFTER_PRINT_LEAD_ROWS : 0;
  }
  return 0;
}
/**
 * tbd1 (docs/tbd1-trap-residual-after-charge.md): the end-turn `BattleScript_WrapTurnDmg` tick whose print directly follows a message (the charge turn's
 * "X dug a hole!", a hit's effectiveness line, the Wrap-apply print; only the MoveEnd visibility receipts in between) with no `TURN_TRAP` animation
 * receipt: Scene OFF (Cmd_playanimation's Pausex20 branch) and a hidden semi-invulnerable trapped battler in Scene ON. The ROM spends the
 * MoveEnd -> End2 -> WrapTurnDmg rows (TURN_TRAP_AFTER_PRINT_LEAD_ROWS = 10, the same rows Scene ON's animation command carries) before the pause / print; a hold
 * that follows an hp bar already carries them in the bar's tail. Null when the print follows anything else.
 */
export const TURN_TRAP_OFF_AFTER_CHARGE_PRINT_EXTRA_ROWS = 1;
function messageBeforeTurnTrapTick(events: readonly BattleKernelSemanticEvent[], index: number): BattleKernelSemanticEvent | null {
  for (let back = index - 1; back >= 0; back -= 1) {
    const previous = events[back]!;
    if (previous.payload.kind === "set-battler-sprite-visibility" && previous.provenance?.opcodeName === "B_SCR_OP_MOVEEND") continue;
    if (previous.payload.kind === "status-icon-update") continue;
    return previous.payload.kind === "message" ? previous : null;
  }
  return null;
}
/**
 * tbd2 (ROM labs tbd2-sand-bind-{ty,imm}-{on,off}): the trap tick behind the end-turn damaging-weather loop. The loop's undamaged iterations after the last hit (6 rows each, a battler that
 * takes no sand / hail damage) delay `WrapTurnDmg` too: Scene OFF's tick after a hit by a battler that is not last in the turn order is 6 rows per iteration still to visit late (ty: 97 vs 91);
 * with no hit at all (the weather print straight into the tick, both battlers immune) the whole loop's iterations plus a fixed 7 (OFF) / 2 (ON) rows are missing (imm: ROM 138 vs 119, ON SE 938 vs 924).
 */
export const TURN_TRAP_NO_WEATHER_HIT_OFF_EXTRA_ROWS = 7;
export const TURN_TRAP_NO_WEATHER_HIT_ON_EXTRA_ROWS = 2;
function turnTrapWeatherLoopTailRows(events: readonly BattleKernelSemanticEvent[], index: number, turnOrder: readonly number[], sceneOff: boolean): number {
  for (let back = index - 1; back >= 0; back -= 1) {
    const previous = events[back]!;
    if (previous.payload.kind === "set-battler-sprite-visibility" && previous.provenance?.opcodeName === "B_SCR_OP_MOVEEND") continue;
    if (previous.payload.kind === "status-icon-update") continue;
    if (previous.payload.kind === "hp-change" && previous.provenance?.sourceLabel === "BattleScript_DamagingWeatherLoop") {
      if (!sceneOff) return 0;
      const firstActor = events.flatMap((event) => (event.payload.kind === "message" && event.payload.actionSnapshot != null ? [event.payload.actionSnapshot.attacker] : []))[0];
      const order = firstActor === undefined ? turnOrder : [firstActor, 1 - firstActor];
      return WEATHER_LOOP_UNDAMAGED_ITERATION_ROWS * Math.max(0, singlesBattlerCount - 1 - order.indexOf(previous.payload.battler));
    }
    if ((previous.payload.kind === "message" || previous.payload.kind === "animation") && previous.provenance?.sourceLabel === "BattleScript_DamagingWeatherContinues") {
      return WEATHER_LOOP_UNDAMAGED_ITERATION_ROWS * singlesBattlerCount + (sceneOff ? TURN_TRAP_NO_WEATHER_HIT_OFF_EXTRA_ROWS : TURN_TRAP_NO_WEATHER_HIT_ON_EXTRA_ROWS);
    }
    return 0;
  }
  return 0;
}
export const HELD_ITEM_EFFECT_RESTART_LEAD_FRAMES = 15;
/** etk2 (T2Y s3887 d84-d90, ROM SE 152 trio against the engine's, 7 windows x 5 rows): the second held-item heal of an end turn (its animation directly follows the first heal's `ItemHealHP_Ret` hp bar) launches 6 rows before the restart lead. */
export const HELD_ITEM_EFFECT_AFTER_ITEM_HEAL_LEAD_ROWS = 6;
/** rcp4 (labs rcp4-2lefttox-off / rcp4-2leftrev-off, T2Y s3887 d85 / d86 OFF): Scene OFF's second item print after the first heal's hp bar is 7 rows late (ROM bar end -> print 42, the 15-row restart's 49): lead 8. */
export const HELD_ITEM_EFFECT_AFTER_ITEM_HEAL_OFF_LEAD_FRAMES = 8;
export const HELD_ITEM_EFFECT_AFTER_TURN_TICK_OFF_LEAD_FRAMES = 9;
/**
 * hic5 (T2R s6359 d7, ROM `ItemHealHP_Ret+0x7` 6 rows early in the engine): the same second item after a Sitrus-style first item, whose script ends on its
 * `removeitem` (`BattleScript_ItemHealHP_RemoveItem`) rather than on the hp-change: the lead is the same 9.
 */
export function heldItemEffectAfterItemHealLead(events: readonly BattleKernelSemanticEvent[], index: number): number | null {
  const previous = events[index - 1];
  const afterFirstItem = (previous?.payload.kind === "hp-change" && previous.provenance?.sourceLabel === "BattleScript_ItemHealHP_Ret")
    || (previous?.payload.kind === "set-battler-item" && previous.provenance?.sourceLabel === "BattleScript_ItemHealHP_RemoveItem");
  return afterFirstItem ? HELD_ITEM_EFFECT_RESTART_LEAD_FRAMES - HELD_ITEM_EFFECT_AFTER_ITEM_HEAL_LEAD_ROWS : null;
}
/**
 * hic9 (ROM labs hic9-ingr-{plr,foe}-on, T2I s8561 d6): the Sitrus / Oran heal that follows the Ingrain tick (`BattleScript_IngrainTurnHeal`'s hp bar, then `ItemHealHP_End2` -> `Ret+0x7`, ENDTURN_INGRAIN then ENDTURN_ITEMS1) has its
 * SE 152 8 rows sooner than the restart lead's 15 (ROM `IngrainTurnHeal+0x1a` -> `ItemHealHP_End2+0x0` 3 rows -> `Ret+0x7` -> SE): lead 7. Scene ON only (the caller).
 */
export const HELD_ITEM_EFFECT_AFTER_INGRAIN_HEAL_LEAD_FRAMES = 7;
function heldItemEffectAfterIngrainHealLead(events: readonly BattleKernelSemanticEvent[], index: number): number | null {
  const previous = events[index - 1];
  return previous?.payload.kind === "hp-change" && previous.provenance?.sourceLabel === "BattleScript_IngrainTurnHeal" ? HELD_ITEM_EFFECT_AFTER_INGRAIN_HEAL_LEAD_FRAMES : null;
}
/**
 * hic5 (ISSUES #219, t2k25 lead 2; ROM probes T2R s9949 d26 / s5089 d8 / s2369 d0 / s8922 d3, T2U s733 d24, saved under .integration/evidence/hic5/): a held-item script that follows a
 * NON-PRINT-WAIT predecessor starts from the script's own first row, so its `PLAYANIMATION` (`_Ret+0x7`) row is a fixed number of rows after the predecessor's script end, plus the
 * rows the engine's predecessor command still holds. The item's exec row after the predecessor's MoveEnd is 10 for a heal item (`ItemHealHP_End2` / `_RemoveItem`) and 5 for the White
 * Herb / a stat berry, so the lead is that count less the engine slack between the item command's start and the ROM MoveEnd (1 row after a paralysis print, 2 after a drag-in). The slack
 * is not derivable from the kernel receipts, so each predecessor class is one constant (Scene ON only; the caller):
 * - a full-paralysis print (`BattleScript_MoveUsedIsParalyzed` status animation -> MoveEnd -> an `ItemHealHP_*` heal): 11 (T2R s9949 d26, T2U s733 d24)
 * - a drag-in print (`STRINGID_PKMNWASDRAGGEDOUT`) -> a heal item: 12 (T2R s5089 d8)
 * - the Overheat / Psycho Boost self stat drop (`BattleScript_SAtkDown2`) continuing into a White Herb: 6 (T2R s2369 d0)
 * - an Intimidate send-in print (`BattleScript_IntimidateActivatesLoop`) -> a White Herb: 1 against a foe holder (T2R s8922 d3, lab hic5-intim-wherb-faint-on), -5 against the player's (lab hic5-intim-wherb-on)
 */
export const HELD_ITEM_EFFECT_AFTER_FULL_PARALYSIS_LEAD_FRAMES = 11;
export const HELD_ITEM_EFFECT_AFTER_DRAG_IN_LEAD_FRAMES = 12;
export const HELD_ITEM_EFFECT_AFTER_SATK_DOWN2_WHITE_HERB_LEAD_FRAMES = 6;
export const HELD_ITEM_EFFECT_AFTER_INTIMIDATE_WHITE_HERB_LEAD_FRAMES = 1;
/** hic5 (lab hic5-intim-wherb-on, a foe Intimidate send-in against the PLAYER's White Herb: ROM `WhiteHerbRet+0x7` SE 152 1258, engine 1264 with lead 1): the loop reaches the player's battler first, so the item runs 6 rows sooner than for a foe holder. */
export const HELD_ITEM_EFFECT_AFTER_INTIMIDATE_PLAYER_WHITE_HERB_LEAD_FRAMES = -5;
/**
 * cnf2 (ISSUES #219, t2o1 lead 2; ROM probes T2N s3937 d8, T2O s8960 d37, .integration/evidence/t2o1/an-t2{n,o}/p/on): a foe's Sitrus / Oran heal (`ItemHealHP_End2` / `_Ret`) on the send-in
 * after a faint, directly behind the player's Intimidate drop print: ROM `IntimidateActivatesEnd3+0x5` -> `FaintedMonEnd` -> `ItemHealHP_End2+0x0` -> `Ret+0x7` -> SE 152 8 rows later. The restart
 * lead put SE 152 14 rows late (SE 152 / 228 / 102 and the chain +14); the White Herb variant above (lead 1 for a foe holder) is the same row count. Not measured against a player holder.
 */
export const HELD_ITEM_EFFECT_AFTER_INTIMIDATE_HEAL_LEAD_FRAMES = 1;
/** rcp6 (lab rcp6-intimplr-on, a foe Intimidate send-in against the PLAYER's Leftovers: ROM `ItemHealHP_Ret+0x7` SE 152 131 rows after the print, the restart lead's 146): the player's heal item launches on the script's exec row, 1 row sooner than a foe holder's. */
export const HELD_ITEM_EFFECT_AFTER_INTIMIDATE_PLAYER_HEAL_LEAD_FRAMES = 0;
/** cnf2 (T2N s3937 d6, ROM `BerryStatRaiseDoStatUp+0xb` -> `ItemHealHP_End2+0x0` 4 rows -> SE 152 at Ret+0x7 + 8): a foe's heal item right behind a stat berry's `removeitem`; the restart lead put SE 152 8 rows late. */
export const HELD_ITEM_EFFECT_AFTER_STAT_UP_HEAL_LEAD_FRAMES = 7;
function intimidateTargetBattler(events: readonly BattleKernelSemanticEvent[], message: number): number | undefined {
  for (let back = message - 1; back >= 0 && back >= message - 3; back -= 1) {
    const event = events[back]!;
    if (event.payload.kind === "stat-stage-change" && event.provenance?.sourceLabel === "BattleScript_IntimidateActivatesLoop") return event.payload.battler;
  }
  return undefined;
}
/** sid3 (ROM lab sid3-bp-lefto-on, T2O s8960 d17 / d20): an end-turn / MoveEnd heal item after the Trace print of a Baton Pass send-in starts on the script's exec row (exec -> SE 152 = 8, the engine's 15-row restart lead made it +15 late). */
export const HELD_ITEM_EFFECT_AFTER_TRACE_PRINT_LEAD_FRAMES = 0;
/** mix3 (ROM labs mix3-herb-tw-foe-on / mix3-herb-tw-plr-on, T2I s8561 d3 / s1185 d19, T2E s7662 d5): a White Herb restoring a stat-drop move's own drop (`BattleScript_StatDownPrintString` printfromtable + waitmessage -> StatDownEnd -> MoveEnd -> WhiteHerbRet) starts its SE 152 6 rows before the post-print formula's lead (held by either side). */
export const HELD_ITEM_EFFECT_AFTER_STAT_DOWN_PRINT_WHITE_HERB_EARLY_ROWS = 6;
export function heldItemEffectAfterNonPrintPredecessorLead(events: readonly BattleKernelSemanticEvent[], index: number, baseLead: number): number | null {
  const label = events[index]!.provenance?.sourceLabel;
  const heal = label === "BattleScript_ItemHealHP_Ret" || label === ITEM_HEAL_REMOVE_ITEM_SCRIPT;
  let before = index - 1;
  while (before >= 0 && events[before]!.provenance?.sourceLabel === "BattleScript_MoveEnd") before -= 1;
  if (before < 0) return null;
  const previous = events[before]!;
  const previousLabel = previous.provenance?.sourceLabel;
  if (baseLead === HELD_ITEM_EFFECT_RESTART_LEAD_FRAMES && heal && previous.payload.kind === "status-animation" && previousLabel === "BattleScript_MoveUsedIsParalyzed") {
    return HELD_ITEM_EFFECT_AFTER_FULL_PARALYSIS_LEAD_FRAMES;
  }
  if (baseLead === HELD_ITEM_EFFECT_RESTART_LEAD_FRAMES && heal && previous.payload.kind === "message" && previousLabel === "BattleScript_TraceActivates") {
    return HELD_ITEM_EFFECT_AFTER_TRACE_PRINT_LEAD_FRAMES;
  }
  if (baseLead === HELD_ITEM_EFFECT_RESTART_LEAD_FRAMES && heal && previous.payload.kind === "message" && previous.payload.messageId === "STRINGID_PKMNWASDRAGGEDOUT") {
    return HELD_ITEM_EFFECT_AFTER_DRAG_IN_LEAD_FRAMES;
  }
  if (heal && baseLead === HELD_ITEM_EFFECT_RESTART_LEAD_FRAMES && before === index - 1 && previous.payload.kind === "message" && previousLabel === "BattleScript_IntimidateActivatesLoop"
    && intimidateTargetBattler(events, before) !== undefined) {
    return intimidateTargetBattler(events, before) === 1 ? HELD_ITEM_EFFECT_AFTER_INTIMIDATE_HEAL_LEAD_FRAMES : HELD_ITEM_EFFECT_AFTER_INTIMIDATE_PLAYER_HEAL_LEAD_FRAMES;
  }
  if (heal && baseLead === HELD_ITEM_EFFECT_RESTART_LEAD_FRAMES && before === index - 1 && previous.payload.kind === "set-battler-item" && previousLabel === "BattleScript_BerryStatRaiseDoStatUp"
    && (events[index]!.payload as { battler?: number }).battler === 1) {
    return HELD_ITEM_EFFECT_AFTER_STAT_UP_HEAL_LEAD_FRAMES;
  }
  if (label === "BattleScript_WhiteHerbRet" && previous.payload.kind === "message") {
    if (baseLead === HELD_ITEM_EFFECT_CONTINUE_LEAD_FRAMES && previousLabel === "BattleScript_SAtkDown2") return HELD_ITEM_EFFECT_AFTER_SATK_DOWN2_WHITE_HERB_LEAD_FRAMES;
    if (previousLabel === "BattleScript_StatDownPrintString") {
      const afterPrint = heldItemEffectAfterPrintLead(events, index);
      if (afterPrint !== null) return afterPrint - HELD_ITEM_EFFECT_AFTER_STAT_DOWN_PRINT_WHITE_HERB_EARLY_ROWS;
    }
    if (baseLead === HELD_ITEM_EFFECT_RESTART_LEAD_FRAMES && before === index - 1 && previousLabel === "BattleScript_IntimidateActivatesLoop") {
      return intimidateTargetBattler(events, before) === 0 ? HELD_ITEM_EFFECT_AFTER_INTIMIDATE_PLAYER_WHITE_HERB_LEAD_FRAMES : HELD_ITEM_EFFECT_AFTER_INTIMIDATE_WHITE_HERB_LEAD_FRAMES;
    }
  }
  return null;
}
export const HELD_ITEM_EFFECT_CONTINUE_LEAD_FRAMES = 9;
/** hie7: the item animation directly after the player's faint-replacement send-in starts on the script's exec row (ROM s2230 d6, s5063 d45: exec -> SE 152 = 8). */
export const HELD_ITEM_EFFECT_AFTER_SEND_IN_LEAD_FRAMES = 0;
/** ark1 (ROM lab ark1-foesendleft-on, T2X s5321 d2, T2Y s9709 d10): the same end-turn item animation after the FOE's faint-replacement send-in launches 14 rows after the restart lead's row (SE 152 at exec + 8 as above, the engine's command opens on End2 +0). */
export const HELD_ITEM_EFFECT_AFTER_FOE_SEND_IN_LEAD_FRAMES = 1;
/**
 * wbh1 (docs/wbh1-battle-start-white-herb.md): the battle-start entry phase (factoryBattleStartEntry.ts) times a script's rows from the
 * kernel, so its held-item command starts on the `playanimation` row itself (BattleScript_WhiteHerbRet, ROM labs wbh1-*-on: the anim's
 * first gAnimScriptActive row) and the print's first glyph follows 213 rows later (211 animation rows, the controller's completion,
 * printstring), on either side. hie3's script frame 0 (HELD_ITEM_EFFECT_COMMAND_FRAMES before the print) is the row before it.
 */
export const HELD_ITEM_EFFECT_ENTRY_LEAD_FRAMES = -1;
/**
 * A cure berry's script continues from the move's own `set-battler-status-data` receipt, whose `status` command (off121 / the 32-frame
 * default) already presents the frames up to the animation in both scenes (Scene OFF: the 35 executions; Scene ON: the 32 default),
 * so the held-item command presents the rest. Scene ON only: the ROM spends one frame more than the other continuations (224 vs 223);
 * Scene OFF's 35 + the continue lead is exact.
 */
export const HELD_ITEM_EFFECT_AFTER_STATUS_EXTRA_FRAMES = 1;
/**
 * wth236: the end-turn weather animations. BattleScript_DamagingWeatherContinues' `playanimation_var BS_ATTACKER, sB_ANIM_ARG1`
 * (General_Sandstorm / General_Hail: `goto Move_SANDSTORM` / `Move_HAIL`) and BattleScript_RainContinuesOrEnds /
 * SunlightContinues' `playanimation BS_ATTACKER, B_ANIM_RAIN_CONTINUES / B_ANIM_SUN_CONTINUES` (General_Rain; General_Sun =
 * `goto Move_SUNNY_DAY`) play on every continuing turn in Scene ON. Cmd_playanimation(_var) tests HITMARKER_NO_ANIMATIONS before
 * its weather branch (battle_script_commands.c:4046-4076), so Scene OFF plays nothing and presents no command, only the Rain / Sun
 * Pausex20 hold on the print (sbx3, weatherContinuesOffPauseRows; the kernel's
 * WEATHER_VAR receipt stays in both scenes: the digest does not move). The ROM launches the animation on battler 0 (apx227: the
 * first non-absent battler, whatever the receipt's battler says). Sun / Sandstorm / Hail: the command's rows are the table-animation
 * launch structure fps147 measured for B_ANIM_FOCUS_PUNCH_SETUP (the script active from row X + 2, the next print's first glyph 3 rows
 * after its last row) around each body's own row count (liveMoveAnimation.ts's body row table: Sunny Day 241 = 158, Sandstorm 201 =
 * 168, Hail 258 = 158); not yet pinned by a weather-window receipt. Rain: rnc1 below (General_Rain is not Rain Dance's body).
 */
export const WEATHER_CONTINUES_LAUNCH_LEAD_ROWS = 1;
export const WEATHER_CONTINUES_LAUNCH_TAIL_ROWS = 3;
/** The script rows of each weather body (RAIN_CONTINUES: General_Rain's own, rainDance.ts GENERAL_RAIN_SCRIPT_ROWS). */
export const WEATHER_CONTINUES_BODY_ROWS = Object.freeze({
  RAIN_CONTINUES: GENERAL_RAIN_SCRIPT_ROWS, SUN_CONTINUES: 158, SANDSTORM_CONTINUES: 168, HAIL_CONTINUES: 158,
} as const);
export type WeatherContinuesAnimation = keyof typeof WEATHER_CONTINUES_BODY_ROWS;
/**
 * General_Sun / General_Sandstorm / General_Hail draw the weather move's own body (battle_anim_scripts.s:10524-10531); General_Rain is
 * drawn by the Rain Dance adapter family (move 240's art and drop program) as its own script (request.generalRain, rainDance.ts
 * generalRainAtAge).
 */
export const WEATHER_CONTINUES_MOVE_IDS: Readonly<Record<WeatherContinuesAnimation, number>> = Object.freeze({
  RAIN_CONTINUES: 240, SUN_CONTINUES: 241, SANDSTORM_CONTINUES: 201, HAIL_CONTINUES: 258,
});
/**
 * rnc1 (docs/rnc1-rain-continues.md): B_ANIM_RAIN_CONTINUES rows, from the source and RAM read on all four rain turns of seed 19
 * Scene ON battle 2. Command elapsed 0 is the row BattleScript_RainContinuesOrEnds' `waitmessage B_WAIT_TIME_LONG` ends; `jumpifbyte`
 * runs at 1 and `playanimation` at 2, where the player controller launches General_Rain (TryHandleLaunchBattleTableAnimation) and
 * its task runs the script's first command: script row 0 (rainDance.ts generalRainAtAge). gAnimScriptActive falls at script row
 * GENERAL_RAIN_SCRIPT_ROWS (Cmd_end waits for SE_M_RAIN_DANCE), the controller completes one row later and `end2` runs one row after
 * that: 122 rows after the rain-stopped branch's `end2` (`jumpifbyte` jumps to it, elapsed 2). So the command is 122 rows and the
 * commands after it start as they do after "The rain stopped." (they were 191 rows: Rain Dance's 187-row body + 4, 69 too many).
 */
export const RAIN_CONTINUES_SCRIPT_START_ROWS = 2;
export const RAIN_CONTINUES_COMMAND_FRAMES = RAIN_CONTINUES_SCRIPT_START_ROWS + GENERAL_RAIN_SCRIPT_ROWS;
export function isWeatherContinuesAnimation(animation: string): animation is WeatherContinuesAnimation {
  return Object.hasOwn(WEATHER_CONTINUES_BODY_ROWS, animation);
}
/** The end-turn weather animation a kernel `animation` receipt names: the explicit playanimation ids, or playanimation_var's 12 / 13. */
export function weatherContinuesAnimationOf(payload: { readonly animationId: string; readonly arguments: readonly string[] }): WeatherContinuesAnimation | null {
  if (isWeatherContinuesAnimation(payload.animationId)) return payload.animationId;
  if (payload.animationId !== "WEATHER_VAR") return null;
  return payload.arguments[0] === "12" ? "SANDSTORM_CONTINUES" : payload.arguments[0] === "13" ? "HAIL_CONTINUES" : null;
}
export function weatherContinuesCommandFrames(animation: WeatherContinuesAnimation): number {
  if (animation === "RAIN_CONTINUES") return RAIN_CONTINUES_COMMAND_FRAMES;
  return WEATHER_CONTINUES_LAUNCH_LEAD_ROWS + WEATHER_CONTINUES_BODY_ROWS[animation] + WEATHER_CONTINUES_LAUNCH_TAIL_ROWS;
}
export const FOCUS_PUNCH_SETUP_BEHIND_SUBSTITUTE_COMMAND_FRAMES = 3;
/**
 * sub2: TryHandleLaunchBattleTableAnimation completes at once for a gated table animation behind a Substitute (HELD_ITEM_EFFECT,
 * WISH_HEAL, INGRAIN_HEAL, ...), but the script's playanimation -> controller round trip still costs rows: the next print lands
 * 12 rows after the script row (labs sub2-lo / sub2-wish / sub2-ing / sub2-seedh, Scene ON: the engine without the command was 11-13 early).
 * lst1 found the same 12 rows for a Leftovers heal before a Leech Seed tick (labs lst1-sub-seeder-on, T2N s3143); its own command was folded into this one.
 */
export const GATED_ANIMATION_SKIPPED_BEHIND_SUBSTITUTE_FRAMES = 12;
export const STATS_CHANGE_SKIPPED_BEHIND_SUBSTITUTE_FRAMES = 3;
const STATS_CHANGE_SKIPPED_BEHIND_SUBSTITUTE_FRAMES_OFF = 1;
const CASTFORM_CHANGE_SUBSTITUTE = 1 << 7;
/**
 * fpp150 (rcp143 R4, both scenes): the rows from the end of the "…is tightening its focus!" print + `waitmessage
 * B_WAIT_TIME_LONG` (L + 64) to the next action's first glyph: end2, RunTurnActionsFunctions and action 1's prologue
 * (ROM: print 108 / 198, next action's print 214 / 304, first glyph + 1; L = 31). Before a second Focus Punch user's
 * pre-pass (unprobed, fps147 §4h) the action prologue is replaced by CheckFocusPunch's re-entry: 4 rows fewer.
 */
export const FOCUS_PUNCH_PRE_PASS_ACTION_LEAD_FRAMES = 7;
/**
 * fpl3: the handoff hold moves a handoff-opened pre-pass (and every row after it in that segment) 4 rows later, and the leads fitted behind it
 * (fallback action lead, lost-focus print, Focus Punch body SE) give those 4 back. A pre-pass in an appended continuation segment (fpl2's
 * forced turn: the player's locked action takes no menu, so no handoff and no hold) keeps the unheld clock: the leads are 4 rows longer.
 */
function unheldPrePassRows(handoffHeld: boolean): number {
  return handoffHeld ? 0 : FOCUS_PUNCH_PRE_PASS_HANDOFF_HOLD_FRAMES;
}
// fpc1: the pre-pass hold already carries the rows to this print (5 + u), so the locked-continuation press lead would count them twice.
function followsFocusPunchPrePassPrint(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  for (let before = index - 1; before >= 0; before -= 1) {
    const event = events[before]!;
    if (event.payload.kind !== "message") continue;
    return event.provenance?.sourceLabel === FOCUS_PUNCH_SETUP_SCRIPT && event.payload.messageId === "STRINGID_PKMNTIGHTENINGFOCUS";
  }
  return false;
}
export const FOCUS_PUNCH_PRE_PASS_NEXT_PRE_PASS_LEAD_FRAMES = 5;
/**
 * fpc180 (docs/fpc177-focus-punch-edges.md, 12 twice-fresh ROM cards, both scenes): the lead after the last pre-pass print is
 * `5 + u` (u = the next USEDMOVE print's instructionExecution; FOCUS_PUNCH_PRE_PASS_ACTION_LEAD_FRAMES is the fallback when no
 * USEDMOVE print is the next print), 7 into a voluntary switch's recall (focus glyph -> recall glyph 106 in the ROM), and the
 * party-select close hold before a pre-pass-opening voluntary switch is 7 (the empty box starts at turn order + 4).
 */
export const FOCUS_PUNCH_PRE_PASS_ACTION_LEAD_BASE_FRAMES = 5;
export const FOCUS_PUNCH_PRE_PASS_SWITCH_RECALL_LEAD_FRAMES = 7;
export const FOCUS_PUNCH_PRE_PASS_SWITCH_CLOSE_FIELD_HOLD_FRAMES = 7;
export const FOCUS_PUNCH_SETUP_SCRIPT = "BattleScript_FocusPunchSetUp";
/** STATUS2_SUBSTITUTE (include/constants/battle.h:216). */
const FOCUS_PUNCH_STATUS2_SUBSTITUTE = 1 << 24;
const SYNTHESIZED_SWITCH_DISPATCHER = "synthesized-voluntary-switch";
const SYNTHESIZED_AI_SWITCH_DISPATCHER = "synthesized-ai-switch";
/**
 * ais3: an AI voluntary switch's send-in (BattleScript_DoSwitchOut's `switchinanim`) throws its ball 2 frames after a faint
 * replacement's (seed 2741 ROM frames, both scenes: ball first drawn at send-in elapsed 4, not 2; open and everything after it
 * 2 later), so the whole send-in runs 2 frames late (`sendInVisualDelay`) and the command is 2 longer.
 */
const AI_SWITCH_SEND_IN_LEAD_FRAMES = 2;

/**
 * fch1: the opponent's faint replacement choice work (`GetMostSuitableMonToSwitchInto`, run by `OpponentHandleChoosePokemon` inside the script's
 * `openpartyscreen`) for the FaintedMonSendOutNew replacement that follows event `index`, or null when none follows. The bench is the segment's
 * starting party minus the fainted slot (`switch.fromPartyIndex`); the opposing mon is the player's displayed battler.
 */
function faintReplacementChoiceWork(
  beforeRules: BattleScriptRulesContext,
  currentField: BattleResolutionDisplayedField,
  events: readonly BattleKernelSemanticEvent[],
  index: number,
): BattleAiSwitchIntoWork | null {
  const next = events.slice(index + 1).find(({ payload }) => payload.kind === "switch");
  if (next === undefined || next.payload.kind !== "switch" || next.payload.side !== "opponent") return null;
  if (next.provenance?.sourceLabel !== "BattleScript_FaintedMonSendOutNew") return null;
  const player = beforeRules.battlers[0]!;
  const types = player.partyIndex === currentField.player.partyIndex ? player.types : speciesTypesOf(currentField.player.species);
  if (types === null) return null;
  return aiReplacementChoiceWork(beforeRules, next.payload.fromPartyIndex, { types, ability: player.ability, status2: player.status2 });
}

/**
 * fpo187 (docs/fpo187-focus-punch-on-prepass-row.md, ont193): Scene ON only, the pre-pass `playanimation` launch
 * (Player/OpponentHandleBattleAnimation, gated by IsBattleSEPlaying) waits for the player's last menu SE_SELECT (10 frames) when
 * the first pre-pass of a turn follows a Fight-menu A confirm (animWait 2 -> empty glyph to tightening glyph 127). With no SE in
 * play (a voluntary-switch turn, or any later pre-pass of the turn) the launch is 2 rows earlier -> 125. Scene OFF has no
 * animation receipt (Pausex20 path) and never takes the term.
 */
export const FOCUS_PUNCH_PRE_PASS_MENU_SE_LAUNCH_WAIT_FRAMES = 2;
function focusPunchPrePassLaunchWaitsForMenuSe(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  const isPrePassBox = (event: BattleKernelSemanticEvent): boolean =>
    event.provenance?.sourceLabel === FOCUS_PUNCH_SETUP_SCRIPT && event.payload.kind === "message"
    && event.payload.messageId === "STRINGID_EMPTYSTRING3";
  if (events.findIndex(isPrePassBox) !== index) return false;
  return !events.some((event) => event.provenance?.dispatcher === SYNTHESIZED_SWITCH_DISPATCHER);
}

/**
 * hds1 (ROM labs hds1-sef-3-on Earthquake / hds1-slf-3-on Harden, T2M s2653 d13 Earthquake, T2L s8070 d10 Sandstorm: SE 197 +3 / +1 / +3 / +3 with the plain constant): an asleep head after the pre-pass
 * opens 3 rows sooner than the used print's 5 + u; its u (instructionExecution) is the effect script's rows before the attackcanceler (2 Earthquake / Sandstorm, 4 Harden), so the lead is 2 + u.
 */
const FOCUS_PUNCH_PRE_PASS_ASLEEP_HEAD_LEAD_BASE_FRAMES = 2;
const ASLEEP_HEAD_SCRIPT = "BattleScript_MoveUsedIsAsleep";
/**
 * fpp150: a pre-pass print's timing. The empty box (printstring STRINGID_EMPTYSTRING3 + waitmessage 1) lasts one frame per
 * kernel interpreter execution to the script's next presented receipt plus waitmessage 1's controller row (the kernel does not
 * count the printer's busy row): Scene ON the playanimation (2 + 1: rows X - 3 .. X - 1, the general-animation command then
 * starts X + 1), Scene OFF the focus print (36 + 1: BattleScript_Pausex20's call / pause 32 / return, the focus print's first
 * glyph then lands on its command's first frame). rcp143 R4: empty box shown 72, Scene OFF focus print 108 (glyph 109),
 * Scene ON X 74; fps147 §4b. The focus print adds the end2 -> next action / pre-pass lead.
 */
function focusPunchPrePassMessageTiming(
  events: readonly BattleKernelSemanticEvent[],
  index: number,
  base: BattleMessageTiming,
  handoffHeld: boolean,
): BattleMessageTiming | null {
  const event = events[index]!;
  if (event.provenance?.sourceLabel !== FOCUS_PUNCH_SETUP_SCRIPT || event.payload.kind !== "message") return null;
  if (event.payload.messageId === "STRINGID_EMPTYSTRING3") {
    const next = events[index + 1];
    const from = event.provenance.instructionExecution;
    const to = next?.provenance?.sourceLabel === FOCUS_PUNCH_SETUP_SCRIPT ? next.provenance.instructionExecution : undefined;
    if (from === undefined || to === undefined || to <= from) return null;
    const animWait = next?.payload.kind === "animation" && !focusPunchPrePassLaunchWaitsForMenuSe(events, index)
      ? FOCUS_PUNCH_PRE_PASS_MENU_SE_LAUNCH_WAIT_FRAMES
      : 0;
    return Object.freeze({ minimumFrames: Math.max(1, to - from + 1 - animWait), holdFrames: 0 });
  }
  if (event.payload.messageId === "STRINGID_PKMNTIGHTENINGFOCUS") {
    // The next print (skipping silent events such as the PP update that precedes a Substitute's used print).
    let next: BattleKernelSemanticEvent | undefined;
    for (let following = index + 1; following < events.length; following += 1) {
      next = events[following]!;
      if (next.provenance?.sourceLabel === FOCUS_PUNCH_SETUP_SCRIPT || next.payload.kind === "message") break;
      next = undefined;
    }
    let lead: number;
    if (next?.provenance?.sourceLabel === FOCUS_PUNCH_SETUP_SCRIPT) lead = FOCUS_PUNCH_PRE_PASS_NEXT_PRE_PASS_LEAD_FRAMES;
    else if (next?.provenance?.dispatcher === SYNTHESIZED_SWITCH_DISPATCHER) lead = FOCUS_PUNCH_PRE_PASS_SWITCH_RECALL_LEAD_FRAMES;
    else {
      const used = next?.payload.kind === "message" && (next.payload.messageId === "STRINGID_USEDMOVE" || next.provenance?.sourceLabel === PARALYSIS_HEAD_SCRIPT || next.provenance?.sourceLabel === IN_LOVE_HEAD_SCRIPT)
        ? next.provenance?.instructionExecution
        : undefined;
      const asleepHead = next?.payload.kind === "message" && next.provenance?.sourceLabel === ASLEEP_HEAD_SCRIPT ? next.provenance.instructionExecution : undefined;
      lead = asleepHead !== undefined ? FOCUS_PUNCH_PRE_PASS_ASLEEP_HEAD_LEAD_BASE_FRAMES + asleepHead
        : used === undefined ? FOCUS_PUNCH_PRE_PASS_ACTION_LEAD_FRAMES + unheldPrePassRows(handoffHeld) : FOCUS_PUNCH_PRE_PASS_ACTION_LEAD_BASE_FRAMES + used;
    }
    return Object.freeze({ minimumFrames: base.minimumFrames, holdFrames: base.holdFrames + lead });
  }
  return null;
}

/**
 * t13a (t2k13 Next 1; ROM labs mhs1-triplekick-pfirst-{on,off}, T2 ON s8108 d44): `BattleScript_TripleKickEnd` (`seteffectwithchance; tryfaintmon; moveendfrom
 * MOVEEND_UPDATE_LAST_MOVES; end`) skips the MoveEnd sprite-visibility receipts, so the action-transition pause (actionTransitionPauseFrames) never sees this
 * action's tail and the next action's USEDMOVE print opened right after the "Hit N time(s)!" print's wait. ROM: waitmessage end -> TripleKickEnd+0x0 on its
 * first row, the end chain runs 8 rows (the `end` row is 4), then the next script's row 1 and its attackstring on row u: first glyph 9 + u rows after the wait
 * (lab 414 -> 505 = 14 + 64 + 13 for u = 4; the multi-hit tail `BattleScript_MultiHitEnd` has its receipts and is already exact, ROM 95 / ENG 95).
 */
const TRIPLE_KICK_END_TO_NEXT_USED_ROWS = 9;
function tripleKickEndMessageTiming(
  events: readonly BattleKernelSemanticEvent[],
  index: number,
  base: BattleMessageTiming,
): BattleMessageTiming | null {
  const event = events[index]!;
  if (event.payload.kind !== "message" || event.payload.messageId !== "STRINGID_HITXTIMES"
    || event.provenance?.sourceLabel !== "BattleScript_TripleKickPrintStrings") return null;
  const next = events[index + 1];
  const used = next?.payload.kind === "message" && next.payload.messageId === "STRINGID_USEDMOVE"
    ? next.provenance?.instructionExecution
    : undefined;
  if (used === undefined) return null;
  return Object.freeze({ minimumFrames: base.minimumFrames, holdFrames: base.holdFrames + TRIPLE_KICK_END_TO_NEXT_USED_ROWS + used });
}
/**
 * cbf1 (t2k11 recipe B): `BattleScript_SafeguardProtected` (`pause; printstring; waitmessage B_WAIT_TIME_LONG; end2`) has the Focus Punch
 * print's shape: `end2` returns to RunTurnActionsFunctions instead of `BattleScript_MoveEnd`, so the next action's first glyph is
 * 5 + u rows after the waitmessage (u = that action's USEDMOVE print's instructionExecution, fpc180). Labs cbf1-sg-{on,off}: the
 * next action's used print was 11 rows early for Charm / Growl (u 6), 9 for Tackle (u 4). Only when the next print is the
 * next action's USEDMOVE; a Safeguard print that ends the turn's actions is not measured.
 */
function safeguardProtectedMessageTiming(
  events: readonly BattleKernelSemanticEvent[],
  index: number,
  base: BattleMessageTiming,
): BattleMessageTiming | null {
  const event = events[index]!;
  if (event.payload.kind !== "message" || event.payload.messageId !== "STRINGID_PKMNUSEDSAFEGUARD"
    || event.provenance?.sourceLabel !== "BattleScript_SafeguardProtected") return null;
  let next: BattleKernelSemanticEvent | undefined;
  for (let following = index + 1; following < events.length; following += 1) {
    if (events[following]!.payload.kind === "message") { next = events[following]!; break; }
  }
  const used = next?.payload.kind === "message" && next.payload.messageId === "STRINGID_USEDMOVE"
    ? next.provenance?.instructionExecution
    : undefined;
  if (used === undefined) return null;
  return Object.freeze({ minimumFrames: base.minimumFrames, holdFrames: base.holdFrames + FOCUS_PUNCH_PRE_PASS_ACTION_LEAD_BASE_FRAMES + used });
}

/**
 * chg161 (ISSUES #167 (d), docs/chg161-charge-turn-print.md): a two-turn move's charge-turn empty box (BattleScriptFirstChargingTurn:
 * printstring STRINGID_EMPTYSTRING3, ppreduce, attackanimation, waitanimation, ... printfromtable). The ROM clears the box on one row
 * (rel 0) and the script reaches attackanimation on the next (rel 1 = off108's G + 2; gAnimScriptActive rises at rel 4), 6 / 6 dense
 * windows (Dig / Razor Wind / Solar Beam, both scenes). Scene OFF: the box is that one row and BattleScript_Pausex20's pause command
 * (sceneOffNoHitPauseFrames, counted from the box's first row) presents the rest. Scene ON: production has no command for the rows
 * between waitanimation's release and the charge print; the box carries them, one frame per interpreter execution to the charge
 * print (the attackanimation execution's own rows are the move-animation command), so the charge print's first glyph lands on the
 * ROM row. Null if the shape differs.
 */
function chargeTurnEmptyBoxTiming(
  events: readonly BattleKernelSemanticEvent[],
  index: number,
): BattleMessageTiming | null {
  const event = events[index]!;
  if (event.provenance?.sourceLabel !== CHARGE_TURN_SCRIPT || event.payload.kind !== "message"
    || event.payload.messageId !== "STRINGID_EMPTYSTRING3") return null;
  const from = event.provenance.instructionExecution;
  let attack: BattleKernelSemanticEvent | null = null;
  for (let next = index + 1; next < events.length; next += 1) {
    const candidate = events[next]!;
    if (candidate.provenance?.sourceLabel !== CHARGE_TURN_SCRIPT) return null;
    const payload = candidate.payload;
    if (attack === null) {
      if (payload.kind === "set-battler-pp-data") continue;
      if (payload.kind !== "animation"
        || (payload.animationId !== "MOVE_ANIMATION" && payload.animationId !== "SCENE_OFF_ATTACK_PAUSE")) return null;
      attack = candidate;
      if (payload.animationId === "SCENE_OFF_ATTACK_PAUSE") return CHARGE_TURN_EMPTY_BOX_ROW_TIMING;
      continue;
    }
    if (payload.kind !== "message") return null;
    const to = candidate.provenance?.instructionExecution;
    if (from === undefined || to === undefined || to <= from) return null;
    return Object.freeze({ minimumFrames: to - from, holdFrames: 0 });
  }
  return null;
}
const CHARGE_TURN_SCRIPT = "BattleScriptFirstChargingTurn";
/**
 * dgh3 (Scene ON; labs dgh3-bounce-plr / dgh3-fly-foe, ISSUES #167): after chb2's pre-box pause the ROM's empty box lasts ONE row and the body starts on its release
 * (rel 1); the engine's box carried the chg161 8 rows, so a first-action charge turn's body ran 7 rows late. The box keeps 1 row and the other rows move to the charge
 * print's `leadFrames` (the blank box after the body), so the print stays on its ROM row.
 */
const CHARGE_BOX_SHORT_ROWS = 1;
function chargeBoxShortTiming(
  events: readonly BattleKernelSemanticEvent[],
  index: number,
  leadRows: number,
  defer: (rows: number) => void,
): BattleMessageTiming | null {
  if (leadRows <= 0) return null;
  const full = chargeTurnEmptyBoxTiming(events, index);
  if (full === null || full.minimumFrames <= CHARGE_BOX_SHORT_ROWS) return null;
  defer(full.minimumFrames - CHARGE_BOX_SHORT_ROWS);
  return Object.freeze({ minimumFrames: CHARGE_BOX_SHORT_ROWS, holdFrames: 0 });
}
const HIT_ALL_LOOP_KO_BOX_TIMING = Object.freeze({ minimumFrames: 1, holdFrames: 0 });
const HIT_ALL_LOOP_SCRIPTS: ReadonlySet<string> = new Set(["BattleScript_DoHitAllWithUndergroundBonus"]);
const MULTI_HIT_LOOP_BOX_EXTRA_ROWS: ReadonlyMap<string, number> = new Map([["BattleScript_DoMultiHit", 8], ["BattleScript_DoTripleKickAttack", 7]]);
/**
 * cfa1 (mhs1 term): a shape-A multi-hit move (MHS1_SHAPE_A_MOVE_IDS) presents hits 2+ like hit 1: the script rows from the previous loop box's printstring to the hit's
 * attackanimation (ROM 20 DoMultiHit / 22 DoTripleKickAttack) lead the body, less the rows the box and sprite receipts already present (trim, fitted on labs mhs1-{triplekick,bonemerang}-pfirst-on:
 * hit 2+ SEs exact), and the box is `to - from + 1` (no extra rows). The final hit's box lasts to the PrintStrings print's execution (+1): the script's own rows to `PrintStrings`, 14 / 15 for a completed loop and 52 on a missed last hit (pause B_WAIT_TIME_SHORT).
 */
const MULTI_HIT_LOOP_LEAD_TRIM_ROWS: ReadonlyMap<string, number> = new Map([["BattleScript_DoMultiHit", 5], ["BattleScript_DoTripleKickAttack", 8]]);
/** mhl1 (mhm1): Twineedle 41 / Pin Missile 42 / Rock Blast 350 hits 2+ fit trim 7 on the DoMultiHit loop (labs mhm1-*: per-hit step +0..+-1; trim 5 drifts +2 per hit); Bonemerang 155 keeps 5. mhm1: Fury Attack 31 / Icicle Spear 333 joined (mtr12 labs). */
const MULTI_HIT_LOOP_LEAD_TRIM_7_MOVE_IDS: ReadonlySet<number> = new Set([41, 42, 350, 154, 31, 333]);
/** bdy1: Spike Cannon 131 fits trim 7 on the plain loop (mechanic-spike-cannon-*, mhs1-spikecannon-pfirst-on, T2R s384 / s2540: trim 5 drifts +2 per hit); behind any other script's receipts between the hits (the item-heal chain, an ability's General_*) trim 5 stays (T2X s5654: hits exact with it, 2 rows early per hit with 7). */
const MULTI_HIT_LOOP_PLAIN_TRIM_7_MOVE_IDS: ReadonlySet<number> = new Set([131]);
function multiHitLoopMoveId(events: readonly BattleKernelSemanticEvent[], index: number): number | null {
  for (let i = index - 1; i >= 0; i -= 1) {
    const payload = events[i]!.payload;
    if (payload.kind === "animation" && payload.animationId === "MOVE_ANIMATION") return battleMoveAnimationRequest(singlesBattler(payload.battler ?? -1, "multi-hit loop"), payload.target, payload.arguments).moveId;
  }
  return null;
}
/** mhs1: the loop's own shape-A move (the labs' moves); every other DoMultiHit move keeps the +8 / +7 box rows and the 24-row final box. */
function multiHitLoopShapeA(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  const moveId = multiHitLoopMoveId(events, index);
  return moveId !== null && MHS1_SHAPE_A_MOVE_IDS.has(moveId);
}
/** mho1: the loop's last `printstring STRINGID_EMPTYSTRING3` before this hit's attackanimation (other scripts' messages between, e.g. a berry heal after a hit, are skipped); null for hit 1 (the USEDMOVE print comes first). */
function multiHitLoopPreviousBox(events: readonly BattleKernelSemanticEvent[], index: number): BattleKernelSemanticEvent | null {
  const label = events[index]?.provenance?.sourceLabel;
  for (let i = index - 1; i >= 0; i -= 1) {
    if (events[i]!.payload.kind !== "message") continue;
    if (events[i]!.provenance?.sourceLabel === label && (events[i]!.payload as { messageId?: string }).messageId === "STRINGID_EMPTYSTRING3") return events[i]!;
    if ((events[i]!.payload as { messageId?: string }).messageId === "STRINGID_USEDMOVE") return null;
  }
  return null;
}
function presentedFramesSinceMessage(commands: readonly { type: string; eventSequence?: number; timing?: { minimumFrames?: number; holdFrames?: number } }[], sequence: number): number {
  let frames = 0;
  for (let i = commands.length - 1; i >= 0; i -= 1) {
    const command = commands[i]!;
    frames += (command.timing?.minimumFrames ?? 0) + (command.timing?.holdFrames ?? 0);
    if (command.type === "message" && command.eventSequence === sequence) return frames;
  }
  return 0;
}
/** mho1: the last receipt of a script other than the loop's own between the loop box and this hit's attackanimation (null when the loop ran straight on). */
function multiHitLoopNestedEnd(events: readonly BattleKernelSemanticEvent[], index: number, box: BattleKernelSemanticEvent): BattleKernelSemanticEvent | null {
  const label = events[index]?.provenance?.sourceLabel;
  for (let i = index - 1; i >= 0 && events[i] !== box; i -= 1) {
    const sourceLabel = events[i]!.provenance?.sourceLabel;
    if (sourceLabel !== undefined && sourceLabel !== label) return events[i]!;
  }
  return null;
}
/** gdm1 (ROM labs gdm1-dkcrit-s{15,20,23,25,26}-on, T2V s2746 d0): the loop's own `critmessage` of this hit sits between the previous hit's box and this one (`critmessage; waitmessage LONG; printstring EMPTYSTRING3`): it is skipped, so a crit on the last hit closes like a plain one (the 24-row minimum put the HITXTIMES print and everything after it, Giga Drain's body included, +6 late).
 * The previous message of the same loop script is its own EMPTYSTRING3 box: this box closes hit 2+ (a one-hit loop's box keeps the 24-row text minimum: T2 s8108's Triple Kick that ended after kick 1). */
function multiHitLoopAfterBox(events: readonly BattleKernelSemanticEvent[], index: number, skipNestedHeal = false): boolean {
  const label = events[index]?.provenance?.sourceLabel;
  for (let i = index - 1; i >= 0; i -= 1) {
    if (events[i]!.payload.kind !== "message") continue;
    if (skipNestedHeal && events[i]!.provenance?.sourceLabel === MULTI_HIT_LOOP_NESTED_ITEM_HEAL) continue;
    if (events[i]!.provenance?.sourceLabel === label && events[i]!.provenance?.opcodeName === "B_SCR_OP_CRITMESSAGE") continue;
    return events[i]!.provenance?.sourceLabel === label && (events[i]!.payload as { messageId?: string }).messageId === "STRINGID_EMPTYSTRING3";
  }
  return false;
}
/** mho1: the loop's hits ran in Scene OFF (the nearest attackanimation before the box is the pause that replaces it). */
function multiHitLoopSceneOff(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  for (let i = index - 1; i >= 0; i -= 1) {
    const payload = events[i]!.payload;
    if (payload.kind === "animation" && (payload.animationId === "SCENE_OFF_ATTACK_PAUSE" || payload.animationId === "MOVE_ANIMATION")) return payload.animationId === "SCENE_OFF_ATTACK_PAUSE";
  }
  return false;
}
/** mhs1: a DoMultiHit / DoTripleKickAttack box is followed by the loop's next attackanimation (not the PrintStrings tail) when another hit of the same script comes before any message. */
const MULTI_HIT_LOOP_NESTED_ITEM_HEAL = "BattleScript_ItemHealHP_Ret";
function multiHitLoopContinues(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  const label = events[index]?.provenance?.sourceLabel;
  for (let i = index + 1; i < events.length; i += 1) {
    const next = events[i]!;
    if (next.provenance?.sourceLabel === MULTI_HIT_LOOP_NESTED_ITEM_HEAL) continue;
    if (next.payload.kind === "message") return false;
    if (next.payload.kind === "animation") return next.provenance?.sourceLabel === label;
  }
  return false;
}
/**
 * mhc1 (ROM labs mhc1-sc-player-s*-on, T2X s5654 d23 / d24): a Shell Bell heal between two hits (MoveEnd's `BattleScript_ItemHealHP_Ret`, `playanimation B_ANIM_HELD_ITEM_EFFECT`) follows the loop's
 * `printstring STRINGID_EMPTYSTRING3` after `from` + 7 rows (ROM `DoMultiHit+0x2b` 437 -> `ItemHealHP_Ret+0x7` 445) and its animation starts 13 rows after that row (458; ROM SE 152 at +8 more), not on it
 * (hie1: 0); the engine's HELD_ITEM_EFFECT command leads its animation by 9, so it starts MULTI_HIT_LOOP_ITEM_HEAL_START_ROWS later than the row. The box lasts to that command, less the MoveEnd
 * sprite-visibility receipts that already present one row each. The 24-row text minimum (and the 5 rows the continuing box got) put every SE of the chain +26 / +19 late (hit 1 / hit 2).
 */
const MULTI_HIT_LOOP_ITEM_HEAL_START_ROWS = 0;
/**
 * shb4 (labs shb4-sc-*-on, T2O s9106 d14): the held-item animation request waits in OpponentHandleBattleAnimation / PlayerHandleBattleAnimation while the hit's effectiveness SE still plays
 * (IsBattleSEPlaying, sgs134RequestSeGate), so the animation starts no earlier than SE + SEG127_EFFECTIVENESS_SE_ROWS (SE 152 = SE 13 + 81 in every ROM hit; the heal command = the hit animation command + 63).
 * Rows from the hit animation command to the heal command without the gate: 48 + the hit's hp bar rows (bar 9 / 13 / 14: ROM SE 152 = SE 13 + 81 each; T2O s9106 d14 hit 2, a 14-row bar, is the first ungated one); the gate is seg127's rule with seAge = 59 + the bar.
 */
const MULTI_HIT_LOOP_ITEM_HEAL_SE_FIXED_ROWS = 59;
function multiHitLoopNestedItemHealSeGate(events: readonly BattleKernelSemanticEvent[], index: number): number {
  let se = -1;
  for (let i = index - 1; i >= 0; i -= 1) {
    if (events[i]!.payload.kind === "play-se") { se = i; break; }
  }
  if (se < 0) return 0;
  let drain = 0;
  for (let i = se + 1; i < index; i += 1) {
    const q = events[i]!.payload;
    if (q.kind === "hp-change") drain += Math.abs(q.from - q.to);
  }
  const song = events[se]!.payload;
  return seg127StatusSeGateRows({ songId: song.kind === "play-se" ? song.songId : null, seAgeRows: MULTI_HIT_LOOP_ITEM_HEAL_SE_FIXED_ROWS + drain });
}
const MULTI_HIT_LOOP_NESTED_LEAD_ROWS = 5;
function multiHitLoopNestedItemHeal(events: readonly BattleKernelSemanticEvent[], index: number): BattleMessageTiming | null {
  const from = events[index]!.provenance?.instructionExecution;
  let visibility = 0;
  for (let i = index + 1; i < events.length; i += 1) {
    const next = events[i]!;
    if (next.payload.kind === "set-battler-sprite-visibility") { visibility += 1; continue; }
    const to = next.provenance?.instructionExecution;
    if (next.payload.kind !== "animation" || next.payload.animationId !== "HELD_ITEM_EFFECT" || next.provenance?.sourceLabel !== MULTI_HIT_LOOP_NESTED_ITEM_HEAL
      || from === undefined || to === undefined || to <= from) return null;
    return Object.freeze({ minimumFrames: Math.max(1, to - from + 1 - visibility + MULTI_HIT_LOOP_ITEM_HEAL_START_ROWS + multiHitLoopNestedItemHealSeGate(events, index)), holdFrames: 0 });
  }
  return null;
}
/**
 * oxr1 (Scene OFF, ROM labs mhc1-sc-{player,opponent}-s*-off, T2X s5654 d23 / d24): the loop's box followed by the nested Shell Bell chain (`BattleScript_ItemHealHP_Ret`) has no HELD_ITEM_EFFECT animation event in
 * Scene OFF (the `playanimation` is the 32-row Pausex20), so the chain is box print row -> MoveEnd sprite-visibility receipts -> pause -> the heal print, 42 rows in the ROM (373 -> 415) = the kernel's
 * executions (+1). The heal print event after the box (receipts between skipped) or null.
 */
function multiHitLoopOffNestedHealPrint(events: readonly BattleKernelSemanticEvent[], boxIndex: number): { print: BattleKernelSemanticEvent; visibility: number; firstExecution: number } | null {
  let visibility = 0;
  let firstExecution: number | null = null;
  for (let i = boxIndex + 1; i < events.length; i += 1) {
    const next = events[i]!;
    firstExecution ??= next.provenance?.instructionExecution ?? null;
    if (next.payload.kind === "set-battler-sprite-visibility") { visibility += 1; continue; }
    if (next.payload.kind !== "message" || next.provenance?.sourceLabel !== MULTI_HIT_LOOP_NESTED_ITEM_HEAL || firstExecution === null) return null;
    return { print: next, visibility, firstExecution };
  }
  return null;
}
/** oxr1: the loop box (Scene OFF) that the heal print at `printIndex` follows (MoveEnd visibility receipts between), else null. */
function multiHitLoopOffNestedBox(events: readonly BattleKernelSemanticEvent[], printIndex: number): BattleKernelSemanticEvent | null {
  if (events[printIndex]?.provenance?.sourceLabel !== MULTI_HIT_LOOP_NESTED_ITEM_HEAL) return null;
  let i = printIndex - 1;
  while (i >= 0 && events[i]!.payload.kind === "set-battler-sprite-visibility") i -= 1;
  const box = events[i];
  if (box === undefined || box.payload.kind !== "message" || box.payload.messageId !== "STRINGID_EMPTYSTRING3" || !MULTI_HIT_LOOP_BOX_EXTRA_ROWS.has(box.provenance?.sourceLabel ?? "")
    || !multiHitLoopSceneOff(events, i)) return null;
  return box;
}
/**
 * fsc1 c2: the hit-all loop's `printstring STRINGID_EMPTYSTRING3; waitmessage 1` clears the box on one row and the script runs on, so the box
 * lasts one frame per interpreter execution to the next presented receipt (+1 for waitmessage 1's controller row), like the Focus Punch pre-pass box,
 * not the 24-frame text minimum. Null when the next event carries no execution count.
 */
const MULTI_HIT_FINAL_BOX_PLAIN_BODY_ROWS = 5;
/**
 * mhe1 (ROM lab mhe1-dk-c-on): `BattleScript_MultiHitPrintStrings`' `resultmessage; waitmessage B_WAIT_TIME_LONG` is followed by `jumpifmovehadnoeffect; copyarray; setbyte; printstring HITXTIMES`: the
 * HITXTIMES print starts 4 rows after the result print's wait (ROM print exec 638 -> 727 = 21 text + 1 + 64 + 3 script rows; the engine's print was 4 short). Scene OFF: the chain after the HITXTIMES print (ROM lab mhe1-dk-c-off: Leftovers heal print 750) was already exact, so the HITXTIMES hold gives the 4 rows back.
 */
const MULTI_HIT_RESULT_TO_HITS_PRINT_ROWS = 4;
/** gdm2 (ROM probe T2X s7778 d4 OFF): the turn-end Future Sight print after a Double Kick loop follows HITXTIMES by 15 text + 64 + 13 + 1 = 93 rows (engine 89 with the 4-row give-back): it takes the full hold too. */
const FUTURE_ATTACK_TOOK_LABEL = "BattleScript_MonTookFutureAttack";
/** nve2 (ROM labs nve2-dk-{nve,se}-wg-off, T2T s5779 d6 / s8651 d8): the 4-row give-back below was fitted to the end-turn Leftovers tail; when the next message is another action's head the HITXTIMES hold is the full ON-like 64 (ROM next print 478, engine 474). */
export function nextMessageIsActionHead(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  for (let i = index + 1; i < events.length; i += 1) {
    const event = events[i];
    if (event?.payload.kind !== "message") continue;
    return ACTION_TRANSITION_NEXT_PRINTS.has(event.payload.messageId) || isChargeTurnOpener(event) || event.provenance?.sourceLabel === FUTURE_ATTACK_TOOK_LABEL;
  }
  return false;
}
/** rcp5 (labs rcp2-tkp-on*): Triple Kick's `resultmessage; waitmessage` -> HITXTIMES print is 93 rows in Scene ON (ROM print 471 -> 564), the engine's 88. txp4: Scene OFF too (same script, ROM seed 2180630 turn 0 text-hold-a: 372 -> 465 = 93, engine 373 -> 461 = 88; the pages after it then equal the ROM's). */
const TRIPLE_KICK_RESULT_TO_HITS_PRINT_ROWS = 5;
function tripleKickResultBeforeHitsPrint(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  const event = events[index];
  const next = events[index + 1];
  return event?.payload.kind === "message" && event.provenance?.opcodeName === "B_SCR_OP_RESULTMESSAGE" && event.provenance.sourceLabel === "BattleScript_TripleKickPrintStrings"
    && next?.payload.kind === "message" && next.payload.messageId === "STRINGID_HITXTIMES" && next.provenance?.sourceLabel === event.provenance.sourceLabel;
}
function multiHitResultBeforeHitsPrint(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  const event = events[index];
  const next = events[index + 1];
  return event?.payload.kind === "message" && event.provenance?.opcodeName === "B_SCR_OP_RESULTMESSAGE" && event.provenance.sourceLabel === "BattleScript_MultiHitPrintStrings"
    && next?.payload.kind === "message" && next.payload.messageId === "STRINGID_HITXTIMES" && next.provenance?.sourceLabel === event.provenance.sourceLabel;
}
/** mhe1 (ROM probe T2X s7778 d9, Comet Punch x5): every hit after the 2nd repeats every 107 rows in the ROM (`DoMultiHit+0x1b` 156 / 263 / 370 / 477); the engine's later hits ran 100 (hit 1 -> 2: 109). */
const MULTI_HIT_LATER_HIT_BOX_ROWS = 7;
/** mhf1 (ROM labs mhf1-{dk1,bm1}-{p,f}-{on,off}, T2T s8651 d4): a `BattleScript_DoMultiHit` loop that ends after hit 1 (the kill) closes like a Scene OFF hit 2+ box in either scene: it lasts to the PrintStrings print - 1 (the 24-row text minimum was +5 .. +10 late). */
const MULTI_HIT_ONE_HIT_LOOP_LABEL = "BattleScript_DoMultiHit";
const MULTI_HIT_OWN_SCRIPT_LABELS: ReadonlySet<string> = new Set(["BattleScript_DoMultiHit", "BattleScript_MultiHitLoop", "BattleScript_MultiHitPrintStrings", "BattleScript_MultiHitEnd"]);
/** The loop's own scripts (box, PrintStrings, MultiHitEnd) run straight into the faint chain: the one-hit loop's hit was the kill (T2X s7778's one-hit loops that end without a faint are not this shape). */
function multiHitLoopEndsInFaint(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  for (let i = index + 1; i < events.length; i += 1) {
    if (MULTI_HIT_OWN_SCRIPT_LABELS.has(events[i]!.provenance?.sourceLabel ?? "")) continue;
    return events[i]!.payload.kind === "play-faint-cry";
  }
  return false;
}
/** rcp2: Fury Swipes 154 (labs rcp2-fsp-on-s{3,5,6}, T2Y s2736 d1) closes its loop 2 rows sooner than the other shape-A moves (ROM box -> HITXTIMES print 15 rows, Pin Missile 17). */
const MULTI_HIT_SHAPE_A_FINAL_BOX_TRIM_ROWS: ReadonlyMap<number, number> = new Map([[154, 2], [167, 2]]);
/** mhm1: every other shape-A DoMultiHit move closes its Scene ON loop 2 rows sooner than the 17 the engine ran (ROM box -> HITXTIMES print 15: labs mhs1-{pinmissile,rockblast,spikecannon,twineedle,bonemerang}-pfirst-on, mtr12-{iciclespear,furyattack}-next-*-on: +2 every row after the print). */
const MULTI_HIT_SHAPE_A_FINAL_BOX_ON_TRIM_ROWS = 2;
export function hitAllLoopEmptyBoxTiming(events: readonly BattleKernelSemanticEvent[], index: number): BattleMessageTiming | null {
  const event = events[index];
  const label = event?.provenance?.sourceLabel ?? "";
  const loopBox = MULTI_HIT_LOOP_BOX_EXTRA_ROWS.has(label);
  if (loopBox && event?.payload.kind === "message" && event.payload.messageId === "STRINGID_EMPTYSTRING3" && !multiHitLoopSceneOff(events, index)) {
    const nested = multiHitLoopNestedItemHeal(events, index);
    if (nested !== null) return nested;
  }
  if (loopBox && event?.payload.kind === "message" && event.payload.messageId === "STRINGID_EMPTYSTRING3" && multiHitLoopSceneOff(events, index)) {
    const offNested = multiHitLoopOffNestedHealPrint(events, index);
    const boxExecution = event.provenance?.instructionExecution;
    if (offNested !== null && boxExecution !== undefined && offNested.firstExecution > boxExecution) return Object.freeze({ minimumFrames: offNested.firstExecution - boxExecution + 1, holdFrames: 0 });
  }
  const continues = loopBox && multiHitLoopContinues(events, index);
  const shapeA = loopBox && event?.payload.kind === "message" && event.payload.messageId === "STRINGID_EMPTYSTRING3" && multiHitLoopShapeA(events, index)
    && (continues || multiHitLoopAfterBox(events, index));
  const extra = !continues ? 0 : shapeA ? 0 : MULTI_HIT_LOOP_BOX_EXTRA_ROWS.get(label)! + (multiHitLoopAfterBox(events, index) ? MULTI_HIT_LATER_HIT_BOX_ROWS : 0);
  // mho1: in Scene OFF the closing box of any completed loop also lasts to the PrintStrings print (ROM: the loop's `printstring` falls straight into `resultmessage` / HITXTIMES; the 24-row text minimum was +24 late).
  const offFinal = loopBox && !continues && !shapeA && event?.payload.kind === "message" && event.payload.messageId === "STRINGID_EMPTYSTRING3"
    && ((multiHitLoopSceneOff(events, index) && multiHitLoopAfterBox(events, index, true)) || (label === MULTI_HIT_ONE_HIT_LOOP_LABEL && !multiHitLoopAfterBox(events, index, true) && multiHitLoopEndsInFaint(events, index)));
  // mhe1 (ROM labs mhe1-dk-{a,b}-on, T2Y s2736 d1 Fury Swipes): a completed non-shape-A loop's closing box in Scene ON lasts to the PrintStrings print too (box exec 361 -> HITXTIMES exec 376, 15 rows); the 24-row minimum put the HITXTIMES print and every row after it ~18 late. A plain (non-shape-A) body's hit-animation command starts 6-7 rows before the ROM's `DoMultiHit+0x1f` row (SE 13 plays inside it), so the hp-bar -> box gap runs that much short: MULTI_HIT_FINAL_BOX_PLAIN_BODY_ROWS.
  const onFinal = loopBox && !continues && !shapeA && !offFinal && event?.payload.kind === "message" && event.payload.messageId === "STRINGID_EMPTYSTRING3"
    && !multiHitLoopSceneOff(events, index) && multiHitLoopAfterBox(events, index, true);
  if (loopBox && !continues && !shapeA && !offFinal && !onFinal) return null;
  if (event === undefined || (!HIT_ALL_LOOP_SCRIPTS.has(label) && !loopBox) || event.payload.kind !== "message"
    || event.payload.messageId !== "STRINGID_EMPTYSTRING3") return null;
  const from = event.provenance?.instructionExecution;
  const next = events[index + 1];
  const to = next?.provenance?.instructionExecution;
  if (from === undefined || to === undefined || to <= from) return null;
  // A KO: the faint chain's own lead (faintScriptPreCryFrames) already presents the rows from the box to `playfaintcry`.
  if (next!.payload.kind === "play-faint-cry") return HIT_ALL_LOOP_KO_BOX_TIMING;
  if ((shapeA || offFinal || onFinal) && !continues) {
    const print = events.slice(index + 1).find((e) => e.payload.kind === "message");
    const printExecution = print?.provenance?.instructionExecution;
    if (print?.provenance?.sourceLabel !== label.replace("DoTripleKickAttack", "TripleKickPrintStrings").replace("DoMultiHit", "MultiHitPrintStrings") || printExecution === undefined || printExecution <= from) return null;
    const finalTrim = shapeA && !offFinal ? MULTI_HIT_SHAPE_A_FINAL_BOX_TRIM_ROWS.get(multiHitLoopMoveId(events, index) ?? -1) ?? (multiHitLoopSceneOff(events, index) ? 0 : MULTI_HIT_SHAPE_A_FINAL_BOX_ON_TRIM_ROWS) : 0;
    return Object.freeze({ minimumFrames: printExecution - from + (offFinal ? -1 : 1) + (onFinal ? MULTI_HIT_FINAL_BOX_PLAIN_BODY_ROWS : 0) - finalTrim, holdFrames: 0 });
  }
  return Object.freeze({ minimumFrames: Math.max(1, to - from + 1 + extra), holdFrames: 0 });
}
/**
 * eqh1 (labs eqh1-{res-pl,res-foe,se-pl}-{on,off}, T2 s6079 d6): the hit-all loop's result print (`resultmessage; waitmessage B_WAIT_TIME_LONG`) is followed by `printstring STRINGID_EMPTYSTRING3`.
 * Like the crit -> result handoff (CRIT_TO_RESULT_MESSAGE_HANDOFF_ROWS) the ROM spends 2 rows between the end of the print's 64-row wait and the next print command's own row (the printstring's
 * execution, then the controller pick-up): result glyph -> box 90 rows (ROM `+0x1a` ex1 339 -> `+0x20` ex1 429), the engine's print lasted L + 64 = 88; the used print after the box (17 rows) was already exact.
 */
export const HIT_ALL_RESULT_TO_BOX_HANDOFF_ROWS = 2;
function hitAllResultMessageBeforeBox(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  const event = events[index];
  const label = event?.provenance?.sourceLabel ?? "";
  if (event === undefined || event.payload.kind !== "message" || event.provenance?.opcodeName !== "B_SCR_OP_RESULTMESSAGE" || !HIT_ALL_LOOP_SCRIPTS.has(label)) return false;
  const next = events[index + 1];
  return next?.payload.kind === "message" && next.payload.messageId === "STRINGID_EMPTYSTRING3" && next.provenance?.sourceLabel === label;
}
/**
 * btn2 (t2k17 lead 7; ROM lab btn2-eq-ice-crit-pl-s15-on, engine seed 1988; T2 s6079 d0, T2Y s4287 d23): a hit-all loop's crit print with no effectiveness print runs
 * `critmessage; waitmessage LONG; resultmessage; waitmessage; printstring STRINGID_EMPTYSTRING3; waitmessage 1`. After the crit print's 64-row wait the ROM spends one row on `resultmessage`,
 * one on the `waitmessage` that has nothing to wait for and one on the `printstring` before the box's `waitmessage 1` (ROM `+0x16` ex0 473 -> wait ends 537 -> `+0x20` ex1 540): the engine's box began 3 rows
 * early (HIT_ALL_RESULT_TO_BOX_HANDOFF_ROWS's two rows, plus the resultmessage row), 4 rows short of the ROM's `+0x20` ex1 + 1, and every later row of the action (Ice Beam's print and SEs) ran -4.
 */
export const HIT_ALL_CRIT_TO_BOX_HANDOFF_ROWS = 4;
function hitAllCritMessageBeforeBox(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  const event = events[index];
  const label = event?.provenance?.sourceLabel ?? "";
  if (event === undefined || event.payload.kind !== "message" || event.payload.messageId !== "STRINGID_CRITICALHIT" || !HIT_ALL_LOOP_SCRIPTS.has(label)) return false;
  const next = events[index + 1];
  return next?.payload.kind === "message" && next.payload.messageId === "STRINGID_EMPTYSTRING3" && next.provenance?.sourceLabel === label;
}
const CHARGE_TURN_EMPTY_BOX_ROW_TIMING = Object.freeze({ minimumFrames: 1, holdFrames: 0 });

/** fpp150: the turn opens with BattleScript_FocusPunchSetUp (CheckFocusPunch_ClearVarsBeforeTurnStarts runs before action 1). */
export function battleResolutionOpensWithFocusPunchPrePass(events: readonly BattleKernelSemanticEvent[]): boolean {
  return events.find((event) => event.sequence >= 0)?.provenance?.sourceLabel === FOCUS_PUNCH_SETUP_SCRIPT;
}
export type BattleStatusIconTiming = Readonly<{ minimumFrames: number }>;
/**
 * fnt201: BattleScript_FaintTarget / BattleScript_FaintAttacker (data/battle_scripts_1.s:2809-2823) run
 * `playfaintcry` (1 row), `pause B_WAIT_TIME_LONG` (64 rows) and the `dofaintanimation` dispatch (1 row) before the
 * sink starts; PlayerHandleFaintAnimation / OpponentHandleFaintAnimation only begin on that third instruction.
 * ROM: anim row - cry row = 66 in every staged route and scene (tools/integration/fixtures/fnt201/rom-rows.json).
 */
export const FAINT_SCRIPT_LEAD_FRAMES = 66;

/** rsx1: Scene OFF runs the same attacker faint cry 2 rows later still (labs rsx1-{sd,ex}-{player,foe}-on, ROM cry 453 / SE 16 519 / print 536 against 451 / 517 / 534 with the 7 rows above). */
const ATTACKER_FAINT_AFTER_TARGET_FAINT_SCENE_OFF_ROWS = 2;
/** ofr1 (ROM labs rsx1-{sd,ex}-{player,foe}-on, Scene ON): after the cry the attacker's own FaintAttacker sink runs to `+0x7` ex0 and the `printstring` row (`+0xc`) comes 2 rows later (ROM 613 -> 615, glyph 616 / 534 -> 536); the engine's faint command ended on `+0x7` ex0, so the "fainted!" print was 2 early. The target's FaintTarget chain's command already ends on its `+0xc` row. */
const ATTACKER_FAINT_AFTER_TARGET_FAINT_PRINT_ROWS = 2;
/** fcr1: the rows between the engine's button message ending and the ROM's printstring controller pick-up (see faintScriptPreCryFrames). */
const TARGET_FAINT_AFTER_ATTACKER_FAINT_PICKUP_ROWS = 2;
function attackerFaintAfterTargetFaintPrint(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  let cryAt = -1;
  for (let at = index - 1; at >= 0 && cryAt < 0; at -= 1) if (events[at]!.payload.kind === "play-faint-cry") cryAt = at;
  if (cryAt < 0 || events[cryAt]!.provenance?.sourceLabel !== "BattleScript_FaintAttacker") return false;
  for (let at = cryAt - 1; at >= 0; at -= 1) {
    const event = events[at]!;
    if (event.payload.kind !== "message") continue;
    return event.payload.messageId === "STRINGID_TARGETFAINTED" && event.provenance?.sourceLabel === "BattleScript_FaintTarget";
  }
  return false;
}
/**
 * mix1 (ROM labs rsx1-{ex,sd}-{player,foe}-on run in Scene OFF, press-grid twins mix1-*-t7 / t2 / t2b, fade captures mix1-ex-player-cap-off): after the attacker's own "fainted!" print of an Explosion / Self-Destruct
 * that KO'd its target too, the script leaves `BattleScript_FaintAttacker+0xc` -> `ExplosionLoop+0x38` -> `GiveExp` (12 rows) -> `HandleFaintedMon` -> `FaintedMonTryChoose+0x6`, 19 rows after the print row
 * against the ordinary target faint's `MoveEnd` -> `GiveExp` (6 rows) 17. The party menu's first fade step is 24 frames after the dismiss press (ROM 562 -> 586) where the ordinary faint's is 22 (pic7: 560 -> 582),
 * the engine's selector starts at the dismiss edge and fades at 21: 2 early.
 */
export const EXPLOSION_ATTACKER_FAINT_PARTY_ENTRY_LATE_ROWS = 2;
function explosionAttackerFaintPrint(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  if (!attackerFaintAfterTargetFaintPrint(events, index)) return false;
  for (let at = index - 1; at >= 0; at -= 1) {
    const event = events[at]!;
    if (event.provenance?.sourceLabel === "BattleScript_ExplosionLoop") return true;
    if (event.payload.kind === "message" && event.payload.messageId === "STRINGID_USEDMOVE") return false;
  }
  return false;
}
/**
 * fnt201: the script rows between the previous timed command and `playfaintcry` (BattleScript_FaintTarget / FaintAttacker is
 * entered by Cmd_tryfaintmon / a gotoscript with no controller work of its own). The kernel numbers each executed row
 * (`instructionExecution`): after an HP update (the `hp` command carries healthbarupdate's execution, datahpupdate is the next
 * row) the cry is `cry - healthbarupdate - 1` rows after the controller idles (7 for a target KO: critmessage,
 * waitmessage, resultmessage, waitmessage, seteffectwithchance, tryfaintmon...); after a print the ROM's idle run is the print's
 * `waitmessage B_WAIT_TIME_LONG` hold (the message command's own `holdFrames`) plus `cry - print - 1 - hold` rows. Rows that
 * commands emitted in between already present (the one-frame MoveEnd sprite-visibility receipts) are not counted twice.
 */
function faintScriptPreCryFrames(
  events: readonly BattleKernelSemanticEvent[],
  index: number,
  commands: readonly BattleResolutionPresentationCommand[],
): number {
  let cry: BattleKernelSemanticEvent | undefined;
  for (let at = index - 1; at >= 0 && cry === undefined; at -= 1) {
    if (events[at]!.payload.kind === "play-faint-cry") cry = events[at];
  }
  const cryExecution = cry?.provenance?.instructionExecution;
  if (cryExecution === undefined) return 0;
  let anchorIndex = commands.length - 1;
  while (anchorIndex >= 0 && commands[anchorIndex]!.type !== "hp" && commands[anchorIndex]!.type !== "message") {
    if (commands[anchorIndex]!.type !== "sprite-visibility" && commands[anchorIndex]!.type !== "status") return 0;
    anchorIndex -= 1;
  }
  const anchor = commands[anchorIndex];
  if (anchor === undefined || (anchor.type !== "hp" && anchor.type !== "message")) return 0;
  const anchorEvent = events.find((event) => event.sequence === anchor.eventSequence);
  // rsx1 (labs rsx1-{sd,ex}-{player,foe}-on, Self-Destruct / Explosion that KOs its target): the attacker's own FaintAttacker cry follows the target's "fainted!" print (button advance, FaintTarget printstring exec 126) by
  // ExplosionLoop+0x23..+0x31 and FaintAttacker+0x0, cry exec 134 = 7 rows after the print row; the engine presented 0 (ENG-ROM -7 on the cry, SE 16 and the attacker's "fainted!" print).
  const attackerFaintAfterTargetFaint = cry?.provenance?.sourceLabel === "BattleScript_FaintAttacker" && anchor.type === "message" && anchor.advance === "button"
    && anchorEvent?.payload.kind === "message" && anchorEvent.payload.messageId === "STRINGID_TARGETFAINTED" && anchorEvent.provenance?.sourceLabel === "BattleScript_FaintTarget";
  // fcr1 (labs fcr1-{de,td,sub}-{plr,foe}-{on,off}, t2k19 lead 1): a recoil move whose recoil KOs the attacker and whose hit KOs the target runs FaintAttacker (its "fainted!" print, button advance), RecoilEnd, HitFromAtkAnimation+0x13 and FaintTarget+0x0;
  // the target's cry is `cry - print - 1` = 3 script rows after the print plus the controller's press pick-up (print row to ex0, ROM 483 press -> 485), 5 rows after the engine's message ends.
  const targetFaintAfterAttackerFaint = cry?.provenance?.sourceLabel === "BattleScript_FaintTarget" && anchor.type === "message" && anchor.advance === "button"
    && anchorEvent?.payload.kind === "message" && anchorEvent.payload.messageId === "STRINGID_ATTACKERFAINTED" && anchorEvent.provenance?.sourceLabel === "BattleScript_FaintAttacker";
  if (anchor.type === "message" && anchor.advance !== "automatic" && !attackerFaintAfterTargetFaint && !targetFaintAfterAttackerFaint) return 0;
  const anchorExecution = anchorEvent?.provenance?.instructionExecution;
  if (anchorExecution === undefined || cryExecution <= anchorExecution) return 0;
  // cbf1 / eqh1: the hit-all loop's EMPTYSTRING3 box (printstring; waitmessage 1; tryfaintmon) opens the cry one row earlier than the generic print anchor, whether or not a result message came before it
  // (labs cbf1-eqko-{on,off}, fsc1-eqko, liv2-earthquake, eqh1-ko-sef*, issue129-kingsrock-eq-ko-off: exact). cbf1's "one row later after a result message" was the 2 rows HIT_ALL_RESULT_TO_BOX_HANDOFF_ROWS now supplies.
  const hitAllKoAdjust = anchor.type === "message" && anchor.timing === HIT_ALL_LOOP_KO_BOX_TIMING
    && HIT_ALL_LOOP_SCRIPTS.has(anchorEvent?.provenance?.sourceLabel ?? "") ? 1 : 0;
  const after = (anchor.type === "message"
    ? cryExecution - anchorExecution - 1 - anchor.timing.holdFrames
    : cryExecution - anchorExecution - 1) - hitAllKoAdjust;
  let shown = 0;
  for (let at = anchorIndex + 1; at < commands.length; at += 1) shown += commands[at]!.type === "sprite-visibility" ? 1 : 0;
  return Math.max(0, after - shown) + (attackerFaintAfterTargetFaint && multiHitLoopSceneOff(events, index) ? ATTACKER_FAINT_AFTER_TARGET_FAINT_SCENE_OFF_ROWS : 0)
    + (targetFaintAfterAttackerFaint ? TARGET_FAINT_AFTER_ATTACKER_FAINT_PICKUP_ROWS : 0);
}
export type BattleFaintTiming =
  | Readonly<{
      minimumFrames: number;
      sink: "opponent-tile-rows";
      steps: number;
      leadFrames?: number;
      healthboxVanishFrame: number;
    }>
  | Readonly<{
      minimumFrames: number;
      sink: "player-pixel-rows";
      pixelsPerFrame: 5;
      spriteRows: number;
      leadFrames?: number;
      healthboxVanishFrame: number;
    }>;
export type BattleSwitchInTiming = Readonly<{ minimumFrames: number }>;
export type BattleSpriteVisibilityTiming = Readonly<{
  minimumFrames: 1 | typeof FORCED_RETURN_TO_BALL_SEND_IN_GAP_FRAMES | typeof SCENE_OFF_BATON_PASS_RETURN_TO_BALL_PRINT_GAP_FRAMES | typeof BATON_PASS_SCENE_ON_RETURN_TO_BALL_PRINT_GAP_FRAMES
    | typeof LOSS_RECALL_TRAINER_SLIDE_GAP_FRAMES;
}>;
/** `blankTailFrames`: the last rows of the turn-end draw the cleared box (the release tail's box clear, msw2). */
export type BattleTurnEndTiming = Readonly<{ minimumFrames: number; blankTailFrames?: number }>;
/**
 * `holdFrames`: rows after the slide settles before the next command (lrc1: the loss tail's printstring, LOSS_TRAINER_SLIDE_PRINT_GAP_FRAMES).
 * `leadFrames`: rows before the slide's el 0, the sprite still off screen (wtl1: the win tail, WIN_TAIL_TRAINER_SLIDE_LEAD_FRAMES).
 */
export type BattleTrainerSlideTiming = Readonly<{
  minimumFrames: 38;
  leadFrames?: typeof WIN_TAIL_TRAINER_SLIDE_LEAD_FRAMES | typeof LOSS_TAIL_NO_RECALL_SLIDE_LEAD_FRAMES;
  holdFrames?: typeof LOSS_TRAINER_SLIDE_PRINT_GAP_FRAMES;
}>;

export type BattleResolutionPresentationCommand =
  | Readonly<{
      type: "message";
      eventSequence: number;
      lines: readonly string[];
      advance: "automatic" | "button";
      /** Present only on a source faint message; owns a later forced-selector handoff. */
      faintBattler?: 0 | 1;
      /** mix1: Scene OFF only, the attacker's own "fainted!" print of an Explosion / Self-Destruct that also KO'd its target; its forced party menu opens `EXPLOSION_ATTACKER_FAINT_PARTY_ENTRY_LATE_ROWS` later. */
      explosionAttackerFaint?: true;
      /**
       * True only for the two quote-placeholder ids
       * (`TERMINAL_SEAM_QUOTE_MESSAGE_IDS`) whose real printer path never
       * spawns the wait-cursor task, per that const's own citation.
       */
      noCursor: boolean;
      timing: BattleMessageTiming;
      /**
       * Presentation-only: B_ANIM_SUBSTITUTE_FADE (battle_scripts_1.s BattleScript_SubstituteFade) ran for this battler
       * right before this message (STRINGID_PKMNSUBSTITUTEFADED). The ROM fade ends on the mon (prep37: row 84 / 83), so
       * the Substitute doll is no longer shown from this message on. The fade itself is the preceding "substitute-fade"
       * command (liveSubstituteFade.ts); this tag stays the doll clear's fallback.
       */
      substituteFadeBattler?: 0 | 1;
      /**
       * btn1: this command is (a piece of) a string the ROM holds on a `\p` / `\l` prompt (text.c:865-882), apart from the faint /
       * terminal ids whose button messages end the segment.  Such a piece never suppresses the segment's `turn-end`.
       */
      promptGate?: true;
      /**
       * fnt1 (docs/fnt1-fainted-box-clear.md): this button piece ends its string on `\p` (CHAR_PROMPT_CLEAR, nothing printed
       * after it): "{X} fainted!", "Player defeated ...!", a gated string's last page.  The press is taken from the printer's
       * first wait frame (as every `promptGate` piece), and the press clears the box when it lands on a down-arrow redraw frame
       * (`promptClearPressBlanksBox`).
       */
      promptClear?: true;
      /** btn1: glyphs of `lines` already on screen when the piece starts (the line a `\l` scroll keeps). Absent = 0. */
      startChars?: number;
      /** btn1: rows before the piece's first glyph (the `\l` scroll). Absent = 0. */
      leadFrames?: number;
    }>
  | Readonly<{
      type: "move-animation";
      animation?: BattleMoveAnimationRequest;
      /** trn181: the Scene ON action-transition pause (draw-nothing; leaves hides and live hosts untouched). */
      actionTransition?: true;
      /** pau1: a Scene ON draw-nothing timing pause that is not an unmodelled body (only the orchestrator's live host invalidation reads it; no render, hide or sound effect). */
      timingPause?: true;
      /** trp1: Scene OFF's BattleScript_Pausex20 for B_ANIM_TURN_TRAP before "X is hurt by Y!" (draw-nothing, as every OFF hold). */
      turnTrapHold?: true;
      /** etk2: the draw-nothing rows between the press on an end-of-turn win's last "fainted!" box and "Player defeated ...!" (endTurnWinHoldFrames; battleEndSounds reads it for the victory BGM). */
      endTurnWinHold?: true;
      eventSequence: number;
      battler: 0 | 1;
      timing: BattleMoveAnimationTiming;
    }>
  | Readonly<{
      type: "hit-animation";
      eventSequence: number;
      battler: 0 | 1;
      timing: BattleHitAnimationTiming;
    }>
  | Readonly<{
      type: "hp";
      eventSequence: number;
      battler: 0 | 1;
      from: number;
      to: number;
      healthValue: number;
      timing: BattleHpTiming;
      /** dcf2 (dca3 D1): the Spikes damage of a switch-in; Cmd_switchineffects stores hpOnSwitchout for both sides after it (battle_script_commands.c:5276-5280). */
      switchInSpikes?: true;
    }>
  | Readonly<{
      type: "stat";
      eventSequence: number;
      battler: 0 | 1;
      stat: BattleStatName;
      from: number;
      to: number;
      timing: BattleStatTiming;
    }>
  | Readonly<{
      type: "status";
      eventSequence: number;
      battler: 0 | 1;
      before: number;
      after: number;
      timing: BattleStatusTiming;
    }>
  | Readonly<{
      /** BtlController_EmitStatusIconUpdate's distinct healthbox display receipt. */
      type: "status-icon";
      eventSequence: number;
      battler: 0 | 1;
      status1: number;
      status2: number;
      timing: BattleStatusIconTiming;
    }>
  | Readonly<{
      type: "faint";
      eventSequence: number;
      battler: 0 | 1;
      partyIndex: BattlePartyIndex;
      timing: BattleFaintTiming;
    }>
  | Readonly<{
      type: "party-summary";
      eventSequence: number;
      battler: 0 | 1;
      visible: boolean;
      states: readonly PartyBallState[];
      /**
       * ISSUES #78 slice 4: the player's draw-party-status-summary receipt
       * plus the `getswitched` handoff before "Go!" -- the real
       * CONTROLLER_DRAWPARTYSTATUSSUMMARY occupies 1119-1120 and getswitched
       * flips at 1121, so the field-hold between the return-to-ball and the
       * "Go!" printstring (1119-1125) is 7 frames. Absent on every other
       * (non-voluntary-switch) path, where the default 1-frame receipt stands.
       */
      timing?: Readonly<{ minimumFrames: number; leadFrames?: number }>;
    }>
  | Readonly<{
      type: "switch-in";
      eventSequence: number;
      battler: 0 | 1;
      fromPartyIndex: BattlePartyIndex;
      toPartyIndex: BattlePartyIndex;
      incoming: BattleCommandFieldBattler;
      /** Raw party status at the source switch boundary; owns the new healthbox icon. */
      incomingStatus1: number;
      timing: BattleSwitchInTiming;
      /**
       * ISSUES #78 slice 4: the send-in's post-controller `waitstate` release
       * + move-load hold (`SWITCH_IN_WAITSTATE_HOLD_FRAMES`), on top of the
       * 91-frame controller span.
       */
      settleHoldFrames?: number;
      /** spk1: the player's faint-replacement send-in lands on Spikes (the next command is BattleScript_SpikesOnFaintedBattler's hp). */
      spikesLanding?: true;
      /**
       * pau5: the entry script (Intimidate / Trace) that follows this send-in starts `entryScriptHoldFrames` after the post-`switchinanim`
       * release: the "Go! X!" box stays up that long on top of `settleHoldFrames` (the script's leading rows less the release rows it replaces).
       */
      entryScriptHoldFrames?: number;
      /**
       * snd145: Scene ON opponent send-in only (src/engine/switchInTail.ts): the species-keyed healthbox slide start (switch-in
       * elapsed) and the frames the whole send-in starts late (CASTFORM 1). Absent = the calibrated constants (player; Scene OFF,
       * where HITMARKER_NO_ANIMATIONS skips the front animation that gates the slide: BattleAnimateFrontSprite, pokemon.c:6803).
       */
      healthboxSlideElapsed?: number;
      sendInVisualDelay?: number;
      /**
       * offs152: Scene OFF opponent send-in (src/engine/switchInTail.ts `sceneOffOpponentSwitchIn*`): the slide / visual delay above
       * are the Scene OFF constants and NO front animation runs (SKIP_FRONT_ANIM); Scene ON's faint-replacement hold does not apply.
       */
      skipFrontAnimation?: true;
      /** offs152: Scene OFF long-nickname lag frame -- from this elapsed on the send-in visuals run one frame late. */
      sendInLagElapsed?: number;
      /** msp1: the incoming mon is shiny (`sendInShiny`): `TryShinyAnimation` plays SE_SHINY after the ball opens and the controller waits for the star animation (src/engine/switchInTail.ts). */
      shiny?: true;
      /** ais3: an AI voluntary switch's send-in (2 frames late as a whole; its Scene OFF release tint ramp starts like Scene ON's). */
      aiSwitch?: true;
      /** btp3: the player's Baton Pass send-in (BattleScript_EffectBatonPass); its party-menu ball-open SE and cry run `BATON_PASS_PARTY_SEND_OUT_SOUND_LEAD_FRAMES` earlier than a faint replacement's. */
      batonPass?: true;
      /** rar1: a Scene ON Roar / Whirlwind drag-in (`BattleScript_TrainerBattleForceOut`): its SE_BALL_OPEN (and the cry after it) is one row later than the voluntary send-in's. */
      forcedSceneOnDrag?: true;
    }>
  | Readonly<{
      type: "switch-out";
      eventSequence: number;
      battler: 0 | 1;
      timing: BattleSwitchInTiming;
      /**
       * Scene ON forced switch-out (`Cmd_returntoball`, skipAnim = TRUE;
       * docs/forced-switch-continuation.md): no recall animation -- the live
       * body left the target off-screen, so this hold draws no target until
       * the recall receipt removes it and its healthbox.
       */
      skipAnimation?: true;
      /**
       * offs152: Scene OFF forced removal (no body ran): the target stays drawn at rest through the hold until the recall
       * receipt removes it in one row (docs/offs152-scene-off-send-in-tail.md §R0).
       */
      targetAtRest?: true;
      /**
       * lrc1: script rows before the controller's `CONTROLLER_RETURNMONTOBALL` dispatch, inside `timing.minimumFrames` (the loss
       * tail's `returnopponentmon1toball`, LOSS_RECALL_LEAD_FRAMES). The battler stays drawn at rest through them; the recall
       * (ball sound, ball effect, scale-down) runs on `phaseElapsed - leadFrames` (`switchOutRecallElapsed`). Absent = 0.
       */
      leadFrames?: number;
      /**
       * asr2: the lead rows are the recalled battler's B_ANIM_SUBSTITUTE_TO_MON swap (DoSwitchOutAnimation, behindSubstitute): the renderer
       * draws liveSubstituteSwap.ts's swap rows (doll slides away, mon slides back) instead of the battler at rest. Presentation only.
       */
      substituteSwapLead?: true;
      /** psb1: rows of `leadFrames` that run before the swap starts (the Pursuit interception's lead); the swap's own rows are the rest. Absent = 0. */
      substituteSwapAfterFrames?: number;
    }>
  | Readonly<{
      type: "sprite-visibility";
      eventSequence: number;
      battler: 0 | 1;
      visible: boolean;
      /**
       * True only when this transition is the real `CONTROLLER_RETURNMONTOBALL`
       * receipt (`Cmd_various`'s `VARIOUS_RETURN_OPPONENT_MON1`/`MON2`,
       * `BtlController_EmitReturnMonToBall` -- `battle_controller_opponent.c`'s
       * `OpponentHandleReturnMonToBall`/`FreeMonSpriteAfterSwitchOutAnim` both
       * call `SetHealthboxSpriteInvisible` alongside destroying the sprite),
       * distinguished from the unrelated `CONTROLLER_SPRITEINVISIBILITY`
       * receipt (`Cmd_moveend`'s semi-invulnerable Dig/Fly toggle,
       * `Cmd_makevisible` -- `OpponentHandleSpriteInvisibility` only ever
       * touches the sprite's own `invisible` flag) via the emitting
       * instruction's own opcode, not any window-specific context.
       */
      recall: boolean;
      timing: BattleSpriteVisibilityTiming;
    }>
  | Readonly<{
      type: "turn-end";
      timing: BattleTurnEndTiming;
    }>
  | Readonly<{
      /**
       * S10A: General_SubstituteFade (B_ANIM_SUBSTITUTE_FADE; liveSubstituteFade.ts), presentation-only, Scene ON and OFF:
       * script rows + first inactive row + 2-row OAM tail (106 player / 104 opponent).
       */
      type: "substitute-fade";
      eventSequence: number;
      battler: 0 | 1;
      timing: Readonly<{ minimumFrames: number }>;
    }>
  | Readonly<{
      /**
       * sc106 (S10A, ISSUES #166 slice c): General_StatsChange (B_ANIM_STATS_CHANGE / Cmd_playstatchangeanimation),
       * presentation-only, Scene ON and OFF, at the kernel STATS_CHANGE `animation` event. `argument` is the animArg;
       * minimumFrames = statsChangeSpan(statsChangeParams(argument)).addedRows (76 / 90: playanimation -> next instruction
       * 77 / 91 rows vs 1 without the animation, docs/stat101-stats-change-design.md). None behind a Substitute (the ROM plays
       * nothing) and none after a live Double Team body, whose window already owns the banner (docs/sc106-stats-change-command.md).
       */
      type: "stats-change";
      eventSequence: number;
      battler: 0 | 1;
      argument: number;
      /** itm1: BattleScript_IntimidateActivatesLoop's animation after a mid-battle opponent send-in: its SE is command age ENTRY_STATS_CHANGE_SE_AGE (edge + 4, ROM) in both scenes. */
      entryScript?: true;
      /** pin1b: a PLAYER send-in's Intimidate stat-down (entryScript too): the SE is command age 3 after a voluntary switch (DoSwitchOut), 4 after a faint replacement (FaintedMonSendOutNew), and takes no used-move tick lead. */
      playerEntry?: "switch" | "faint-replacement";
      /**
       * scf117 (ISSUES #166): holdFrames (present only when > 0) = the rows from the animation's next instruction
       * (rel 77 / 91) to the following print's first glyph, less the `stat` frames between (statsChangeNextReceiptHoldFrames).
       */
      timing: Readonly<{ minimumFrames: number; holdFrames?: number; seGateFrames?: number }>;
    }>
  | Readonly<{
      /**
       * sa125 (S10A, ISSUES #168 slice SA1): B_ANIM_STATUS_* (Cmd_statusanimation / status2animation / chosenstatusanimation),
       * Scene ON only, at the kernel `status-animation` receipt (the kernel already skips Scene OFF, a Substitute and a
       * semi-invulnerable battler). `animation` is InitAndLaunchChosenStatusAnimation's pick (spriteOrderStatusAnimationName);
       * minimumFrames = the IsBattleSEPlaying gate (sag130 SA2, docs/seg127-status-se-gate.md) + STATUS_ANIMATION_ADDED_ROWS[animation],
       * the controller rows the next instruction waits (docs/sta123-status-animations-design.md §4). gaf140
       * (docs/gaf140-status-gate-age.md): seGateFrames (present only when > 0) = that gate, the rows before the animation's first row.
       */
      type: "status-animation";
      eventSequence: number;
      battler: 0 | 1;
      animation: BattleStatusAnimationName;
      timing: Readonly<{ minimumFrames: number; seGateFrames?: number }>;
    }>
  | Readonly<{
      /**
       * fpp150 (ISSUES #139, docs/fpp150-focus-punch-prepass.md): BattleScript_FocusPunchSetUp's B_ANIM_FOCUS_PUNCH_SETUP
       * (Scene ON only: the kernel's playanimation takes BattleScript_Pausex20 in Scene OFF). Command age a = ROM row X + 1 + a
       * (X = the playanimation row); General_FocusPunchSetUp is drawn at rel = age - 1 (fps147's rows). minimumFrames =
       * FOCUS_PUNCH_SETUP_COMMAND_FRAMES (the next print's first glyph at X + 125), or the substitute rows (no animation).
       */
      type: "general-animation";
      eventSequence: number;
      battler: 0 | 1;
      animation: "FOCUS_PUNCH_SETUP" | "HELD_ITEM_EFFECT" | "LEECH_SEED_DRAIN" | "CASTFORM_CHANGE" | "WISH_HEAL" | "FUTURE_SIGHT_HIT" | "DOOM_DESIRE_HIT" | "FOCUS_BAND" | "ITEM_KNOCKOFF" | "ITEM_STEAL" | "INGRAIN_HEAL" | "TURN_TRAP" | "SKIPPED_BEHIND_SUBSTITUTE" | WeatherContinuesAnimation;
      /** fpl3: a FOCUS_PUNCH_SETUP in an appended continuation segment (no handoff, so no pre-pass hold): its SE script age stays FOCUS_PUNCH_SETUP_UNHELD_SCRIPT_AGE. */
      unheldPrePass?: true;
      /** trp1: a TURN_TRAP's wrapped move (the animation event's argument; General_TurnTrap's branch follows it, turnTrapBranchOf). */
      trapMove?: number;
      /** cff230: a CASTFORM_CHANGE's target form (the event's argument & ~CASTFORM_SUBSTITUTE; 0 = normal). */
      castformForm?: number;
      /** cff232 / snd233: extra rows before the morph's lead (a weather-loop change at battler 1, both scenes); absent = 0. */
      castformLeadExtra?: number;
      /**
       * lsd198: a LEECH_SEED_DRAIN whose event stream carries the kernel's animation receipt (Scene ON: General_LeechSeedDrain
       * plays); the render draws it as Move_ABSORB's body (battleResolutionPresentationRender.ts leechSeedDrainAbsorbEffect).
       */
      animated?: true;
      /**
       * hie7: the command directly follows the player's faint-replacement send-in (BattleScript_FaintedMonSendOutNew). The send-in span already ends where
       * the ROM script's exec row runs, and the controller is idle, so the launch lag the labs and hit tails fit (LEECH_SEED_DRAIN_SCRIPT_AGE 7,
       * the held-item restart lead 15) does not apply: ROM exec -> SE is 27 here, 34 in the labs (g180m s6912 d2).
       */
      afterPlayerSendIn?: true;
      /**
       * kno3: an ITEM_KNOCKOFF's IsBattleSEPlaying rows before the launch (sgs134RequestSeGate); absent = 0.
       * sep1: a LEECH_SEED_DRAIN after a hit (Scene ON): launchLagFrames = the rows from the script's exec row to the animation's first row, the hit SE's
       * IsBattleSEPlaying wait (hitSeDrainLaunchLag); absent = the legacy lag (7, or 0 right after the player's send-in).
       */
      timing: Readonly<{ minimumFrames: number; seGateFrames?: number; launchLagFrames?: number }>;
    }>
  | Readonly<{
      /** `Cmd_trainerslidein`/`Cmd_trainerslideout` -- generic across any trainer/outcome, see `TRAINER_SLIDE_TIMING`. */
      type: "trainer-slide";
      eventSequence: number;
      battler: 0 | 1;
      direction: "in" | "out";
      timing: BattleTrainerSlideTiming;
    }>;

export type BattleResolutionDisplayedField = Readonly<{
  player: BattleCommandFieldBattler;
  opponent: BattleCommandFieldBattler;
}>;

/**
 * Narrow compatibility receipt for the already-exact terminal battle window.
 * The immutable terminal boundary and all rendered strings are frozen before
 * the adapter starts; battleScene may consume its relative clocks, but may
 * not rediscover an outcome or trainer string from turn flags.
 */
export type BattleTerminalResolutionPresentationState = Readonly<{
  pendingBoundary: Extract<BattleBoundary, { kind: "terminal" }>;
  command: Readonly<{
    type: "terminal-result";
    resultLines: readonly [string, string];
    opponentLossLines: readonly [string, string];
  }>;
  confirmElapsed: number;
  menuRedrawElapsed: number;
  faintDismissElapsed: number | null;
  resultDismissElapsed: number | null;
  lossDismissElapsed: number | null;
}>;

export function createBattleTerminalResolutionPresentation(input: Readonly<{
  pendingBoundary: Extract<BattleBoundary, { kind: "terminal" }>;
  resultLines: readonly [string, string];
  opponentLossLines: readonly [string, string];
  confirmElapsed: number;
  menuRedrawElapsed: number;
}>): BattleTerminalResolutionPresentationState {
  return Object.freeze({
    pendingBoundary: input.pendingBoundary,
    command: Object.freeze({
      type: "terminal-result" as const,
      resultLines: Object.freeze([...input.resultLines]) as unknown as readonly [string, string],
      opponentLossLines: Object.freeze([...input.opponentLossLines]) as unknown as readonly [string, string],
    }),
    confirmElapsed: input.confirmElapsed,
    menuRedrawElapsed: input.menuRedrawElapsed,
    faintDismissElapsed: null,
    resultDismissElapsed: null,
    lossDismissElapsed: null,
  });
}

export function storeBattleTerminalPresentationDismiss(
  state: BattleTerminalResolutionPresentationState,
  gate: "faint" | "result" | "loss",
  elapsed: number,
): BattleTerminalResolutionPresentationState {
  const key = gate === "faint"
    ? "faintDismissElapsed"
    : gate === "result"
      ? "resultDismissElapsed"
      : "lossDismissElapsed";
  if (state[key] !== null) return state;
  return Object.freeze({ ...state, [key]: elapsed });
}

export type BattleResolutionSegment = Readonly<{
  /** Display field at this segment's real reducer boundary. */
  field: BattleResolutionDisplayedField;
  beforeRules: FactoryFullTurnDecisionRules;
  afterRules: FactoryFullTurnDecisionRules;
  events: readonly BattleKernelSemanticEvent[];
  commands: readonly BattleResolutionPresentationCommand[];
}>;

/**
 * The one-main-callback-at-a-time path from HandleInputChooseMove's accepted
 * response to Cmd_attackstring. These are source controller/interpreter
 * states, not a fitted duration:
 *
 * - battle_controller_player.c:481-527,200-213
 * - battle_main.c:4354-4402,4458-4551,4756-4854,4906-4957
 * - battle_util.c:78-292
 * - battle_scripts_1.s:236-247
 * - battle_script_commands.c:915-1006,1191-1203
 */
export type BattleResolutionConfirmHandoffStage =
  | "move-selection-response"
  | "selection-accepted"
  | "stop-bounce-request"
  | "actions-confirmed"
  | "turn-order"
  | "before-turn"
  | "action-dispatch"
  | "attack-canceler"
  | "accuracy-check";

export type BattleResolutionConfirmHandoff = Readonly<{
  stage: BattleResolutionConfirmHandoffStage;
  fightDisplayCursor: 0 | 1 | 2 | 3;
  idleBounceElapsed: number;
  bounceReset: boolean;
  /**
   * enc276: the move was confirmed with no move menu (Encore, or a forced Struggle). Encore keeps the action menu up through the
   * handoff; Struggle keeps the dismissed "has no moves left!" box up, behind `holdRemaining` extra frames before the stage walk.
   */
  forced?: Readonly<{ kind: "encore" } | { kind: "struggle"; holdRemaining: number; holdTotal: number; waitCursorAge: number }>;
  /**
   * fpp150: the turn opens with the Focus Punch pre-pass, whose empty box the ROM prints 3 rows after turn order (R4: 68 -> 71,
   * shown 72) where an action's first print lands 9 rows after it (36 -> 45, glyph 46). The handoff ends after
   * stop-bounce-request (the first command's frame is then the empty box's first display row on R4, both scenes); the remaining
   * stages' rows (the action prologue) are carried by the pre-pass's last print (FOCUS_PUNCH_PRE_PASS_ACTION_LEAD_FRAMES).
   */
  focusPunchPrePass?: true;
  /** hcr1: Scene OFF used-move print lead, frames of `action-dispatch` hold still to run (see `usedMovePrintLeadAdjust`). */
  usedMoveLeadHold?: number;
}>;

/**
 * Frozen per-round trainer identity `messageLines` needs for the terminal
 * win-text seam (`STRINGID_PLAYERDEFEATEDTRAINER1`/`TRAINER1LOSETEXT`/
 * `TRAINER1WINTEXT`) in addition to the send-out/intro family's existing
 * `className`/`name` substitutions. `speechLose`/`speechWin` are
 * `factoryTrainerPresentationForOpponent`'s own already-formatted 2-line
 * Easy Chat tuples (`factoryTrainerPresentation.ts`). `speechWin` is optional
 * (unlike `speechLose`) so the many pre-existing WIN-side-only fixtures that
 * never reach `STRINGID_TRAINER1WINTEXT` don't need a dummy value; every real
 * production caller (`factoryTrainerPresentationForOpponent`'s return value)
 * always supplies it. LOSS-side terminal seam,
 * `docs/terminal-seam-loss-path-ground-truth.md` §5 item 3.
 *
 * `trainerPic` is the extracted Frontier trainer-picture symbol
 * (`FactoryTrainerPresentation.trainerPic`, resolvable via
 * `resolveFrontierTrainerPic`) the terminal-seam trainer-slide visual draws
 * -- optional for the same reason as `speechWin`: only real production
 * callers need it, synthetic non-terminal fixtures don't.
 */
export type BattleResolutionOpponentTrainer = Readonly<{
  className: string;
  name: string;
  speechLose: readonly [string, string];
  speechWin?: readonly [string, string];
  trainerPic?: string;
}>;

export type BattleResolutionPresentationState = Readonly<{
  /**
   * btn2 (ROM, both scenes): a button gate's release freezes the wait cursor at its last phase; the box keeps the print and the frozen
   * cursor until the next print or the box's clear.  The released message's command index + the cursor age shown on the release
   * frame (fnt1: the phase the printer drew on the frame before the press; < 0 = no arrow drawn yet).
   * fnt1 (docs/fnt1-fainted-box-clear.md): `clear` is set when a `promptClear` piece was released on a down-arrow redraw frame:
   * the box still shows the print on the release frame ("pending") and is blank from the next frame ("done", set by the
   * orchestrator's next tick) until the next print.
   */
  releasedWaitCursor?: Readonly<{ segmentIndex: number; commandIndex: number; age: number; clear?: "pending" | "done" }>;
  /**
   * Presentation-only Scene ON semi-invulnerable hide carried in from the display ledger at this resolution's start
   * (a live Fly/Bounce charge body in an earlier turn; battleResolutionPresentationRender.ts
   * applyLiveSemiInvulnerableCommand). Absent = nothing hidden.
   */
  liveSemiInvulnerableHidden?: readonly [boolean, boolean];
  /**
   * cf78: presentation-only ROM `gBattleMonForms` per battler slot carried in from the display ledger at this resolution's start
   * (battleResolutionPresentationRender.ts applyLiveCastformFormEvents). Absent = both slots in the normal form.
   */
  liveCastformForms?: readonly [number, number];
  liveMovePaletteInput?: LiveMovePaletteInput;
  liveMoveSpriteAllocatorInput?: LiveMoveSpriteAllocatorInput;
  liveMoveSpriteOrderInput?: LiveMoveSpriteOrderInput;
  /** Presentation-only battler x2 history at the current move body's activation edge (liveBattlerX2History.ts, #148). */
  liveMoveBattlerX2Input?: LiveMoveBattlerX2Input;
  /**
   * rst139 (docs/rst139-ordinary-row-rest.md): the tracked x2 history before the current command (Scene ON only; absent = no x2
   * host). Ordinary rows draw an `idle` opponent at its species front idle rest (battleResolutionPresentationRender.ts).
   */
  liveOrdinaryBattlerX2History?: LiveBattlerX2History;
  resolutionId: Readonly<{
    requestId: number;
    side: "player";
    battler: 0;
  }>;
  sourceDecision: BattleCommandDecision;
  segments: readonly BattleResolutionSegment[];
  segmentIndex: number;
  commandIndex: number;
  lifecycle: Readonly<{
    phase:
      | "confirm-handoff"
      | "presenting"
      | "awaiting-message-dismiss"
      | "forced-party-handoff"
      | "presenting-switch-in"
      | "next-command-handoff"
      | "terminal-handoff";
    phaseElapsed: number;
  }>;
  /**
   * ISSUES #78 residual (1): monotonic per-frame clock since this resolution
   * first rendered (0 = the null-handoff confirm phase's first tick, i.e.
   * trace frame 1035 of the staged voluntary-switch fixture). One frame per
   * `advanceFactoryRoundBattleResolution`/`advanceBattleResolutionConfirmHandoff`
   * tick, so the mid-battle ball-fade windows (recall 1088-1131, send-in
   * 1187-1231) can be keyed to the real trace timeline even though each fade
   * spans multiple presentation commands (switch-out -> party-summary ->
   * "Go!" / switch-in). Inactive for every other route (the fade coefficient
   * projection only reports nonzero work inside the two windows).
   */
  fadeTick: number;
  /** hcr1b / hcr2b: ticks the hit / effectiveness / faint sounds of a ruled used-move turn are stamped ahead of the presentation clock (1, both scenes). */
  usedMoveSoundLead?: number;
  /** hcr1b: the same for the general-animation sounds (Scene OFF only: 1). */
  usedMoveScriptSoundLead?: number;
  /** hcr2b: the same for the move-animation table SEs and the stat-change / Double Team stat SEs that follow them (Scene ON: min(u - 2, 2); Scene OFF: 1). */
  usedMoveAnimSoundLead?: number;
  /** hcr2c: Scene ON used-move print u, for the per-body move-animation sound lead (`usedMoveBodySoundLeadOf`). */
  usedMovePrintU?: number;
  confirmHandoff: BattleResolutionConfirmHandoff | null;
  field: BattleResolutionDisplayedField;
  pendingBoundary: BattleBoundary;
  pendingBattle: BattleState<FactoryFullTurnDecisionRules>;
  forcedRequest: BattleForcedSwitchRequest | null;
  opponentTrainer: BattleResolutionOpponentTrainer | null;
}>;

export type CreateBattleResolutionPresentationInput = Readonly<{
  sourceRequest: BattleCommandRequest;
  sourceDecision: BattleCommandDecision;
  beforeRules: FactoryFullTurnDecisionRules;
  transition: BattleDecisionTransitionResult<FactoryFullTurnDecisionRules>;
  fieldBoundary: BattleCommandPresentationState["field"];
  /**
   * Required only for a confirmed `use-move` source decision (the fight-menu
   * bounce handoff). A voluntary `switch` source decision skips the
   * confirm-handoff entirely -- its resolution begins in the null-handoff
   * confirm phase (the settled-field hold) that `advanceBattleResolutionConfirmHandoff`
   * owns before the recall printstring's first glyph.
   */
  confirmHandoff?: Readonly<{
    fightDisplayCursor: 0 | 1 | 2 | 3;
    idleBounceElapsed: number;
    /** enc276: the command presentation confirmed a forced move with no move menu. */
    forced?: "encore" | "struggle";
    forcedWaitCursorAge?: number;
  }>;
  opponentTrainer?: BattleResolutionOpponentTrainer | null;
  /**
   * pic9: source `gBattleStruct->hpOnSwitchout[foe side]` -- the foe's HP at the last switch-in of either battler (Cmd_switchineffects,
   * battle_script_commands.c:5276-5280) or at battle start (battle_main.c:3421); the voluntary switch's "Come back!" line reads it
   * (Cmd_hpthresholds2). The orchestrator's display ledger keeps it; absent = the foe's max HP (every Factory battle starts at full HP).
   */
  opponentHpOnSwitchout?: number;
  /**
   * Route-scoped post-print hold for `STRINGID_USEDMOVE` on the
   * failed/no-anim path (ISSUES #81 remainder 4b). The source runs a
   * `pause B_WAIT_TIME_SHORT` / an animation controller span after the
   * attackstring with NO `waitmessage`, so the message's on-box time is the
   * following script steps -- measured 38 (ButItFailed) / 39 (SPLASH) in
   * `docs/battle-message-pacing-ground-truth.md`. Only a route's staging
   * context supplies a nonzero value; the standard hit chain's USEDMOVE
   * stays held by its subsequent move/hit/HP commands (default 0).
   */
  usedMessageHoldFrames?: number;
}>;

const MESSAGE_TIMING = Object.freeze({ minimumFrames: 24, holdFrames: 0 } as const);
/** `B_WAIT_TIME_LONG` (`reference/pokeemerald/include/constants/battle.h:324`). */
export const WAITMESSAGE_LONG_HOLD_FRAMES = 64;
/**
 * stc1 (docs/aud251-s11-scoreboard-refresh.md "stc1"): BattleScript_DoSelfConfusionDmg (battle_scripts_1.s:3796-3804) runs status2animation,
 * jumpifbyte, cancelmultiturnmoves, adjustnormaldamage2 and printstring (5 rows) between the "is confused!" wait and the first glyph of
 * "It hurt itself in its confusion!"; the engine typed from the first of them (now the message's `leadFrames`). ROM seeds 7295 (decision 4) / 7682 (decision 2), Scene OFF:
 * the first glyph comes 5 rows later and the print's effectivenesssound (SE 13) 7 rows later than the engine's, so the message holds 2 more rows.
 */
const SELF_CONFUSION_HIT_MESSAGE_ID = "STRINGID_ITHURTCONFUSION";
const SELF_CONFUSION_OFF_PRE_PRINT_ROWS = 3;
function selfConfusionHitPrinted(commands: readonly BattleResolutionPresentationCommand[], events: readonly BattleKernelSemanticEvent[]): boolean {
  const last = commands[commands.length - 1];
  if (last?.type !== "message") return false;
  const payload = events.find((e) => e.sequence === last.eventSequence)?.payload;
  return payload?.kind === "message" && payload.messageId === SELF_CONFUSION_HIT_MESSAGE_ID;
}
/**
 * ftp1 item 4 / fpl1 (docs/aud251-s11-scoreboard-refresh.md "fpm1"): BattleScript_EffectFocusPunch's printstring (STRINGID_PKMNLOSTFOCUS) starts its
 * first glyph 13 rows after the ROM's previous MoveEnd (generic 8-row action prologue + attackcanceler, jumpifnodamage, ppreduce, printstring, waitmessage,
 * first glyph). The engine's command start is 4 rows before that MoveEnd after a printed hit message (s310 d3, s1415 d49) and 6 rows after it after an hp
 * command (labs aud250-focuspunch-*-on, mechanic-focus-punch-damaged-off), so the lead is 17 / 7.
 */
const FOCUS_PUNCH_LOST_FOCUS_SCRIPT = "BattleScript_EffectFocusPunch";
const FOCUS_PUNCH_LOST_FOCUS_AFTER_MESSAGE_ROWS = 13;
const FOCUS_PUNCH_LOST_FOCUS_AFTER_HP_ROWS = 3;
export function focusPunchLostFocusPrePrintRows(commands: readonly BattleResolutionPresentationCommand[], handoffHeld: boolean): number {
  let index = commands.length - 1;
  while (index >= 0 && commands[index]!.type === "sprite-visibility") index -= 1;
  return (commands[index]?.type === "hp" ? FOCUS_PUNCH_LOST_FOCUS_AFTER_HP_ROWS : FOCUS_PUNCH_LOST_FOCUS_AFTER_MESSAGE_ROWS) + unheldPrePassRows(handoffHeld);
}
const SELF_CONFUSION_OFF_HIT_MESSAGE_TIMING = Object.freeze({ minimumFrames: 0, holdFrames: WAITMESSAGE_LONG_HOLD_FRAMES + 2 } as const);
/**
 * hse2 (docs/aud251-s11-scoreboard-refresh.md "hse2"; ROM lab hpf4m-confuse-off print 1323 -> used print 1417 = 94, T2 s7295 d5 97 / s499 d11 94):
 * a confusion that does not hurt skips `status2animation` in Scene OFF, so after the wait the script runs `jumpifbyte`, `goto`, `return` and the
 * used move's `HitFromAtkCanceler` / `AccCheck` / `AtkString` rows before the used print: 64 + the 3 launch rows + 4.
 */
const CONFUSION_HEAD_SCRIPT = "BattleScript_MoveUsedIsConfused";
const CONFUSION_OFF_USED_PRINT_EXTRA_ROWS = 4;
const CONFUSION_OFF_USED_PRINT_TIMING = Object.freeze({
  minimumFrames: 0,
  holdFrames: WAITMESSAGE_LONG_HOLD_FRAMES + 3 + CONFUSION_OFF_USED_PRINT_EXTRA_ROWS,
} as const);
/**
 * ohs1 (Scene OFF, ROM s7295 d8 / s7682 / s830 and s6568 d29 / d21 / s7682 d4): the other two pre-move prints that lead into the used print skip
 * their launch, so the script's `return` and the used move's canceler rows are all that stand before it. MoveUsedIsConfusedNoMore
 * (`printstring`, `waitmessage`, `return`; wait release 53 -> `HitFromAtkCanceler` 118 -> used print 121): 64 + 5. MoveUsedIsInLove
 * (`printstring`, `waitmessage`, `status2animation`, `return`; print 9 -> 46, used print 115): the status launch's 3 rows (PRE_MOVE_STATUS_ANIMATION_LEAD_ROWS) + 3.
 */
const FROZEN_HEAD_SCRIPT = "BattleScript_MoveUsedIsFrozen";
const CONFUSION_NO_MORE_HEAD_SCRIPT = "BattleScript_MoveUsedIsConfusedNoMore";
const IN_LOVE_HEAD_SCRIPT = "BattleScript_MoveUsedIsInLove";
const LOAFING_HEAD_SCRIPT = "BattleScript_MoveUsedLoafingAroundMsg";
const CONFUSION_NO_MORE_OFF_USED_PRINT_TIMING = Object.freeze({
  minimumFrames: 0,
  holdFrames: WAITMESSAGE_LONG_HOLD_FRAMES + 5,
} as const);
const IN_LOVE_OFF_USED_PRINT_TIMING = Object.freeze({
  minimumFrames: 0,
  holdFrames: WAITMESSAGE_LONG_HOLD_FRAMES + 3 + 3,
} as const);
/**
 * cfa1 (ROM labs cfa1-conf-{psychic,psychup}-s{1,2,3}-on, T2 s7295): Scene ON, a confusion that does not hurt (BattleScript_MoveUsedIsConfused's
 * `status2animation; jumpifbyte; return`) leaves the controller on the row the engine's command ends, then the script runs `jumpifbyte`, `return`, the
 * re-entered attackcanceler's rows and `attackstring` (5 script rows, ROM 733..737) before the used print's first glyph: the used print and every body
 * after it were 5 rows early (lab Psychic print -5, SE 184 / 13 -5). A hurt confusion (BattleScript_DoSelfConfusionDmg) is not this case.
 */
export const PRE_MOVE_CONFUSION_TO_USED_PRINT_ROWS = 6;
/**
 * pmk1 (Scene ON; ROM labs pmk1-inlove-eq-foe-on / pmk1s-eq-s6 / s7: the infatuated attacker's Earthquake, print and every SE after it 4 rows early; T2 s1415 d7 .. d33
 * Rest / Bulk Up / Earthquake -4 after the three SE 212): the InLove head's `status2animation` (BattleScript_MoveUsedIsInLove) leaves the controller on its release row, then
 * `return` and the re-entered attackcanceler rows run before the used print, 4 more than the 97 + 3 the animation command holds.
 */
export const PRE_MOVE_IN_LOVE_TO_USED_PRINT_ROWS = 4;
/**
 * sac1 (ROM labs sac1-inlove-{facade,tackle}-on: the "is immobilized by love!" print of BattleScript_MoveUsedIsInLoveCantAttack came 3 rows early at both u = 5 and u = 3): after the
 * INFATUATION animation (97) the ROM reaches the print 100 rows on (`return`, `jumpifbyte`, the CantAttack script's own rows), 3 more than the animation command holds.
 */
export const PRE_MOVE_IN_LOVE_TO_CANT_ATTACK_PRINT_ROWS = 3;
/**
 * sac1 (ROM lab sac1-confinlove-seismic-on, T2 s5321 d7 / d10 / d15 / d19 / d23): a confusion that does not hurt (`status2animation; jumpifbyte; return`) returns into the
 * re-entered attackcanceler, whose next pre-move check is the InLove head: the head print starts `jumpifbyte`, `return`, `attackcanceler`, the head's first check and its own row after the animation command's end.
 */
export const PRE_MOVE_CONFUSION_TO_IN_LOVE_HEAD_PRINT_ROWS = 5;
/**
 * hds1 (ROM lab hds1-cfp-2-on: a confused, paralysed Snorlax's Tackle, confusion head print and SE 176 exact, then the paralysis head's print 5 rows after the engine's): the confusion
 * `status2animation; jumpifbyte; return` re-enters attackcanceler, whose next pre-move check is the paralysis head: `return`, `attackcanceler` and the head's own rows before its first glyph.
 */
export const PRE_MOVE_CONFUSION_TO_PARALYSIS_HEAD_PRINT_ROWS = 5;
const IN_LOVE_CANT_ATTACK_SCRIPT = "BattleScript_MoveUsedIsInLoveCantAttack";
/**
 * cre1 (ROM labs cfa1-conf-psychup-s1-on, cre1-conf-growl-s1-on, cre1-conf-swordsdance-s1-on: used print exact; the s2 / s3 +1 left is the Confuse Ray CPU phase): the script rows between the re-entered `attackcanceler` and the
 * `attackstring` whose print is the used print. PRE_MOVE_CONFUSION_TO_USED_PRINT_ROWS was fitted on a hit move (`HitFromAtkCanceler: attackcanceler; accuracycheck` -> gap 1);
 * BattleScript_EffectPsychUp (`attackcanceler; attackstring`, gap 0) reaches its print one row sooner (ROM last SE 176 -> print 32, Psychic's 33).
 */
function attackStringCancelerGapRows(usedMessage: BattleKernelSemanticEvent): number {
  const programCounter = usedMessage.provenance?.programCounter;
  if (programCounter === undefined || programCounter < 0) return 1;
  for (let back = 1; back <= 4 && programCounter - back >= 0; back += 1) {
    if (BATTLE_SCRIPT_PROGRAM.instructions[programCounter - back]!.opcodeName === "B_SCR_OP_ATTACKCANCELER") return back - 1;
  }
  return 1;
}
function preMoveConfusionToUsedPrintRows(events: readonly BattleKernelSemanticEvent[], index: number): number {
  const label = events[index]!.provenance?.sourceLabel;
  if (label === IN_LOVE_HEAD_SCRIPT) {
    for (let next = index + 1; next < events.length; next += 1) {
      const payload = events[next]!.payload;
      if (payload.kind === "message") return payload.messageId === "STRINGID_USEDMOVE" ? PRE_MOVE_IN_LOVE_TO_USED_PRINT_ROWS : events[next]!.provenance?.sourceLabel === IN_LOVE_CANT_ATTACK_SCRIPT ? PRE_MOVE_IN_LOVE_TO_CANT_ATTACK_PRINT_ROWS : 0;
    }
    return 0;
  }
  if (label !== CONFUSION_HEAD_SCRIPT) return 0;
  for (let next = index + 1; next < events.length; next += 1) {
    const payload = events[next]!.payload;
    if (payload.kind === "message") return payload.messageId === "STRINGID_USEDMOVE" ? PRE_MOVE_CONFUSION_TO_USED_PRINT_ROWS + attackStringCancelerGapRows(events[next]!) - 1 : payload.messageId === SELF_CONFUSION_HIT_MESSAGE_ID ? PRE_MOVE_CONFUSION_TO_USED_PRINT_ROWS - 2 : events[next]!.provenance?.sourceLabel === IN_LOVE_HEAD_SCRIPT ? PRE_MOVE_CONFUSION_TO_IN_LOVE_HEAD_PRINT_ROWS : events[next]!.provenance?.sourceLabel === PARALYSIS_HEAD_SCRIPT ? PRE_MOVE_CONFUSION_TO_PARALYSIS_HEAD_PRINT_ROWS : 0;
  }
  return 0;
}
/**
 * lkr2 (Scene OFF, ROM T2X s5321 d28 -5 / s3815 T2Z d17 -3 after MoveUsedIsConfusedNoMore, T2X s3686 d3 -4 and lab lov1-confinlove-seismic-off turn 2 after MoveUsedIsConfused): the confusion
 * head's print skips its launch, and the in-love head that the re-entered attackcanceler reaches next starts its print later than the engine's plain wait release: NoMore +4, Confused +3.
 */
export const PRE_MOVE_OFF_CONFUSION_NO_MORE_TO_IN_LOVE_HEAD_EXTRA_ROWS = 4;
export const PRE_MOVE_OFF_CONFUSION_TO_IN_LOVE_HEAD_EXTRA_ROWS = 3;
function preMoveOffConfusionToInLoveHeadExtraRows(events: readonly BattleKernelSemanticEvent[], index: number): number {
  const label = events[index]!.provenance?.sourceLabel;
  if (label !== CONFUSION_HEAD_SCRIPT && label !== CONFUSION_NO_MORE_HEAD_SCRIPT) return 0;
  for (let next = index + 1; next < events.length; next += 1) {
    if (events[next]!.payload.kind !== "message") continue;
    if (events[next]!.provenance?.sourceLabel !== IN_LOVE_HEAD_SCRIPT) return 0;
    return label === CONFUSION_NO_MORE_HEAD_SCRIPT ? PRE_MOVE_OFF_CONFUSION_NO_MORE_TO_IN_LOVE_HEAD_EXTRA_ROWS : PRE_MOVE_OFF_CONFUSION_TO_IN_LOVE_HEAD_EXTRA_ROWS;
  }
  return 0;
}
function preMoveOffUsedPrintTiming(events: readonly BattleKernelSemanticEvent[], index: number): BattleMessageTiming | null {
  const label = events[index]!.provenance?.sourceLabel;
  const timing = label === CONFUSION_HEAD_SCRIPT ? CONFUSION_OFF_USED_PRINT_TIMING
    : label === CONFUSION_NO_MORE_HEAD_SCRIPT ? CONFUSION_NO_MORE_OFF_USED_PRINT_TIMING
    : label === IN_LOVE_HEAD_SCRIPT ? IN_LOVE_OFF_USED_PRINT_TIMING
    : null;
  if (timing === null) return null;
  for (let next = index + 1; next < events.length; next += 1) {
    const payload = events[next]!.payload;
    if (payload.kind === "message") {
      if (payload.messageId !== "STRINGID_USEDMOVE") return null;
      const gap = label === CONFUSION_HEAD_SCRIPT ? attackStringCancelerGapRows(events[next]!) - 1 : 0;
      return gap === 0 ? timing : Object.freeze({ minimumFrames: timing.minimumFrames, holdFrames: timing.holdFrames + gap });
    }
  }
  return null;
}
/**
 * Route-scoped `STRINGID_USEDMOVE` hold for the ButItFailed/no-anim path
 * (`pause B_WAIT_TIME_SHORT` = 32 + ~6 dispatch steps, measured 38 =
 * 1076-1113 in `docs/battle-message-pacing-ground-truth.md` §1/§3.4).
 * The standard hit chain's USEDMOVE is held by the subsequent move/hit/HP
 * commands instead, so this hold is opt-in via the staging context
 * (`CreateBattleResolutionPresentationInput.usedMessageHoldFrames`), never
 * a blanket USEDMOVE hold.
 */
export const USED_MESSAGE_B_WAIT_TIME_SHORT_HOLD_FRAMES = 38;
/**
 * Route-scoped `STRINGID_USEDMOVE` hold for the SPLASH no-anim path: the
 * `attackanimation`/`waitanimation` controller span (measured 39 = 1265-1303
 * in `docs/battle-message-pacing-ground-truth.md` §2).
 */
export const USED_MESSAGE_SPLASH_CONTROLLER_HOLD_FRAMES = 39;
/**
 * Shared post-print hold for every message id whose emitting script prints it
 * and then runs `waitmessage B_WAIT_TIME_LONG`. The hold counts down from
 * print completion, not from the print command (see
 * `docs/battle-message-hold-cadence-ground-truth.md` §2), so `holdFrames` is
 * strictly additive to the printable length. lsd194 (docs/lsd194-print-floor-and-drain.md): the ROM's first glyph -> next
 * instruction is exactly L + 64 for L = 14 .. 24 (no 24-frame floor, both scenes), so `minimumFrames` is 0 (msg175's USEDMOVE rule).
 */
export const WAITMESSAGE_LONG_TIMING = Object.freeze({
  minimumFrames: 0,
  holdFrames: WAITMESSAGE_LONG_HOLD_FRAMES,
} as const);
/**
 * ISSUES #78 slice 4: STRINGID_RETURNMON is printed with NO `waitmessage` --
 * its visible hold (1043-1124, 82 frames) is the return-to-ball controller
 * round-trip (`docs/mid-battle-switch-presentation-ground-truth.md` §4). The
 * message-only region is its own typing (1 glyph/frame from the 1044 edge)
 * plus the 9-frame post-print hold (1077-1085) before `returnatktoball`
 * dispatches; the box then stays as `latestMessage` through the switch-out,
 * party-summary, and getswitched (the full 82-frame window).
 */
export const RETURN_MON_POST_PRINT_HOLD_FRAMES = 9;
/** The Pursuit-intercepted recall keeps its psw1 / psw2 lab-measured 24-row floor; the plain print types L-1 rows (swr1). */
const PURSUIT_RETURN_MON_MINIMUM_FRAMES = 24;
const RETURN_MON_TIMING = Object.freeze({
  minimumFrames: 0,
  holdFrames: RETURN_MON_POST_PRINT_HOLD_FRAMES,
} as const);
/**
 * psw1: Pursuit's interception starts with `pause B_WAIT_TIME_SHORT` (BattleScript_PursuitDmgOnSwitchOut), which Cmd_pause counts only
 * after the RETURNMON print's controller work is done (gBattleControllerExecFlags == 0): the box shows the withdraw line 32 rows
 * plus the pause's own start row beyond the normal hold, then the attackstring print (ROM labs psw1-pursuit-switch-{on,off}).
 */
const PURSUIT_INTERCEPT_PAUSE_ROWS = 33;
/**
 * psw1: script rows from the interception's hp tail to `returnatktoball`'s dispatch (the foe's moveend, the loop's exit,
 * switchoutabilities). The recall visuals start 17 rows in (ROM 573) but the healthbox receipt keeps the uninterrupted switch's
 * place: the command's own length counts one row fewer.
 */
export const PURSUIT_INTERCEPT_RECALL_LEAD_ROWS = 17;
/**
 * psw2: rows from the interception's effectiveness print to the AI's `returnatktoball` visuals (BattleScript_DoSwitchOut+0x9, SE_BALL_OPEN:
 * ROM 2497 ON / 1985 OFF, labs psw2-pursuit-ai-switch-{on,off}); the switch-out command is lead + 32 rows long (SE 114 at +0xc, the
 * "sent out" print at +0x18 and the send-in SE at +0x1d then follow on their ROM rows).
 */
const PURSUIT_INTERCEPT_AI_RECALL_LEAD_ROWS = 12;
/**
 * asr1 / asr2: the switch-out's ball return waits for B_ANIM_SUBSTITUTE_TO_MON when the recalled battler is behind its own Substitute
 * (`DoSwitchOutAnimation`, `behindSubstitute`): the swap task's script rows, 40 opponent (battle_controller_opponent.c) / 42 player
 * (battle_controller_player.c; liveSubstituteSwap.ts `substituteSwapScriptRows`). ROM labs asr2-psub-switch-{on,off}: the player's SE 15 lands 84
 * rows after the print (control 42), the send-in SE 15 42 rows later than the control's.
 */
const ASR1_SUBSTITUTE_TO_MON_ROWS: Readonly<Record<0 | 1, number>> = Object.freeze({ 0: 42, 1: 40 });
/**
 * psb1: a Pursuit-intercepted recall of a battler still behind its Substitute (the doll absorbed the hit): the ball return waits for the
 * swap task after the interception's own lead (ROM labs asr2-psubpursuit-switch-{on,off}: BattleScript_DoSwitchOut+0x9 dispatches, the swap
 * runs ASR1_SUBSTITUTE_TO_MON_ROWS, then the ball return / SE 15). The foe's lead is the player's 17 here, not the AI's 12 (ROM labs
 * asr2-asubpursuit-switch-{on,off}: print end 3577 -> DoSwitchOut+0x9 3594 -> SE 15 3636).
 */
function interceptedRecallSwitchOut(battler: 0 | 1, behindSubstitute: boolean) {
  const lead = behindSubstitute || battler === 0 ? PURSUIT_INTERCEPT_RECALL_LEAD_ROWS : PURSUIT_INTERCEPT_AI_RECALL_LEAD_ROWS;
  const minimumFrames = SWITCH_OUT_TIMING.minimumFrames + (battler === 1 ? lead : lead - 1);
  if (!behindSubstitute) return { timing: Object.freeze({ minimumFrames }), leadFrames: lead };
  const swap = ASR1_SUBSTITUTE_TO_MON_ROWS[battler];
  return { timing: Object.freeze({ minimumFrames: minimumFrames + swap }), leadFrames: lead + swap, substituteSwapLead: true as const, substituteSwapAfterFrames: lead };
}
/**
 * psw1: the player's recall fade (`fadeTick`, render's MID_BATTLE_SWITCH_FADE_BASE_TRACE clock) starts at the recall, which an
 * interception delays past the Pursuit loop. The clock drops the pause rows the RETURNMON hold gained and stands still while the
 * Pursuit commands run, so the fade begins with the switch-out command as in an uninterrupted switch.
 */
export function pursuitInterceptionSpan(state: BattleResolutionPresentationState): Readonly<{ returned: number; recalled: number }> | null {
  if (state.sourceDecision.kind !== "switch" || state.segmentIndex !== 0) return null;
  const commands = state.segments[0]?.commands ?? [];
  const returned = commands.findIndex((command) => command.type === "message" && command.eventSequence === -2);
  if (returned < 0) return null;
  const recalled = commands.findIndex((command, index) => index > returned && command.type === "switch-out" && command.battler === 0);
  if (recalled < 0 || !commands.slice(returned + 1, recalled).some((command) => command.type === "move-animation")) return null;
  return Object.freeze({ returned, recalled });
}
export function nextResolutionFadeTick(state: BattleResolutionPresentationState, commandIndex: number, phaseElapsed: number): number {
  // asr2: the player's recall fade / ball effect starts at the ball return, after the lead rows of its Substitute swap.
  const entered = state.segments[state.segmentIndex]?.commands[commandIndex];
  if (entered?.type === "switch-out" && entered.battler === 0 && entered.substituteSwapLead === true && phaseElapsed < (entered.leadFrames ?? 0)) return state.fadeTick;
  const span = pursuitInterceptionSpan(state);
  if (span === null || commandIndex <= span.returned) return state.fadeTick + 1;
  if (commandIndex === span.recalled) return phaseElapsed < PURSUIT_INTERCEPT_RECALL_LEAD_ROWS ? state.fadeTick : state.fadeTick + 1;
  if (commandIndex > span.recalled) return state.fadeTick + 1;
  return state.commandIndex === span.returned ? state.fadeTick + 1 - PURSUIT_INTERCEPT_PAUSE_ROWS : state.fadeTick;
}
function returnMonPursuitPause(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  const next = events[index + 1];
  return next?.provenance?.sourceLabel === "BattleScript_PursuitDmgOnSwitchOut"
    || (next !== undefined && next.provenance?.dispatcher === SYNTHESIZED_SWITCH_DISPATCHER
      && events[index + 2]?.provenance?.sourceLabel === "BattleScript_PursuitDmgOnSwitchOut");
}
/**
 * ISSUES #78 slice 4: "Go! X!" is also waitmessage-free; its visible hold
 * (1125-1139, 13 frames from the 1126 first glyph) is the party-summary hide
 * + switch-in dispatch (ground truth §4). The generic 24-frame
 * `MESSAGE_TIMING` floor overshoots by 11.
 */
const SWITCH_IN_MESSAGE_TIMING = Object.freeze({ minimumFrames: 13, holdFrames: 0 } as const);
/**
 * ais5: the player's voluntary "Go! X!" (BattleScript_DoSwitchOut's printstring) holds the next controller commands until the printer is done, so the
 * send-in's ball-open SE is 54 + nickname length rows after the print's first row (12 species, both scenes, ROM labs ais5-sp*): glyphs + 1 rows to the
 * `switch-in` dispatch, no 13-row floor (13 fit only a 12-glyph string).
 */
function voluntaryPlayerSwitchInMessageTiming(lines: readonly string[]): Readonly<{ minimumFrames: number; holdFrames: number }> {
  return Object.freeze({ minimumFrames: battleStringPrintableLength(lines) + 1, holdFrames: 0 });
}
/**
 * ISSUES #78 slice 4: the player's draw-party-status-summary + getswitched
 * hold (real 1119-1125, 7 frames) before the "Go!" printstring at 1125.
 */
const PARTY_SUMMARY_DRAW_TIMING = Object.freeze({ minimumFrames: 7 } as const);
/**
 * Every stat-change message id source prints via `printfromtable
 * gStatUpStringIds`/`gStatDownStringIds` immediately followed by
 * `waitmessage B_WAIT_TIME_LONG` -- `BattleScript_StatUp`/`StatDown`
 * (`reference/pokeemerald/data/battle_scripts_1.s:511-514,556-560`) for the
 * single-stat case, `BattleScript_AllStatsUp*`'s five identical per-stat
 * blocks (`:3458-3483`) for the omniboost case. `gStatUpStringIds`/
 * `gStatDownStringIds` (`reference/pokeemerald/src/battle_message.c:
 * 1006-1022`) resolve to exactly these six STRINGIDs, so this set is
 * exhaustive for that script shape, not a partial sample.
 */
const STAT_CHANGE_MESSAGE_IDS: ReadonlySet<string> = new Set([
  "STRINGID_ATTACKERSSTATROSE",
  "STRINGID_DEFENDERSSTATROSE",
  "STRINGID_STATSWONTINCREASE",
  "STRINGID_ATTACKERSSTATFELL",
  "STRINGID_DEFENDERSSTATFELL",
  "STRINGID_STATSWONTDECREASE",
]);
/**
 * The shared `waitmessage B_WAIT_TIME_LONG` family: stat-change ids plus the
 * standard hit chain's `critmessage`/`resultmessage` class. `STRINGID_
 * CRITICALHIT` is printed by `Cmd_critmessage` then held by `waitmessage
 * B_WAIT_TIME_LONG` (`battle_scripts_1.s:262`); `STRINGID_SUPEREFFECTIVE`/
 * `STRINGID_NOTVERYEFFECTIVE` are printed by `Cmd_resultmessage` then held
 * (`:264`); `STRINGID_ONEHITKO`/`STRINGID_PKMNENDUREDHIT` get their own
 * dedicated `printstring` + `waitmessage B_WAIT_TIME_LONG` scripts
 * (`BattleScript_OneHitKOMsg`/`BattleScript_EnduredMsg`, `:3688-3695`).
 * `STRINGID_BUTITFAILED`/`STRINGID_BUTNOTHINGHAPPENED` join via the
 * `ButItFailed`/`ButNothingHappened` script tails' `waitmessage B_WAIT_TIME_LONG`
 * (`BattleScript_ButItFailed`, `data/battle_scripts_1.s:2058-2063`, and
 * `BattleScript_EffectSplash`, `:1172-1181`) -- measured holds 79/74 in
 * `docs/battle-message-pacing-ground-truth.md` §1/§2.
 * Real interpreter receipts now derive this cadence from their following
 * source opcode (`messageTimingFromSourceProvenance`). This id set is the
 * compatibility fallback for older synthetic fixtures without a real program
 * counter; synthetic additions join the family here, never at a render site.
 */
/** btn2: BattleScript_SubstituteFade returns into the caller's critmessage `waitmessage B_WAIT_TIME_LONG` (the FADED print sets MSG_DISPLAY). */
const SUBSTITUTE_FADED_MESSAGE_ID = "STRINGID_PKMNSUBSTITUTEFADED";
export const WAITMESSAGE_LONG_MESSAGE_IDS: ReadonlySet<string> = new Set([
  ...STAT_CHANGE_MESSAGE_IDS,
  "STRINGID_SUPEREFFECTIVE",
  "STRINGID_NOTVERYEFFECTIVE",
  "STRINGID_CRITICALHIT",
  "STRINGID_ONEHITKO",
  "STRINGID_PKMNENDUREDHIT",
  "STRINGID_BUTITFAILED",
  "STRINGID_BUTNOTHINGHAPPENED",
]);

const BATTLE_SCRIPT_PROGRAM = lazyBattleScriptProgram;

/**
 * sta3 (docs/aud249-general-anim-sounds.md, ROM windows aud242c / aud242f / aud242g, step-mode `gBattlescriptCurrInstr` per frame): a
 * pre-move `printstring; waitmessage B_WAIT_TIME_LONG; status2animation` (BattleScript_MoveUsedIsConfused / IsAsleep) reaches the next
 * command 3 rows after the engine's message ends (waitmessage's completing row, the launch instruction's row, the controller row); the
 * script is scene-independent, so the 3 are message-box rows in both scenes.
 */
export const PRE_MOVE_STATUS_ANIMATION_LEAD_ROWS = 3;
const PRE_MOVE_STATUS_ANIMATION_TIMING = Object.freeze({
  minimumFrames: 0,
  holdFrames: WAITMESSAGE_LONG_HOLD_FRAMES + PRE_MOVE_STATUS_ANIMATION_LEAD_ROWS,
} as const);
/**
 * fpl1 (docs/aud251-s11-scoreboard-refresh.md "chp1"; Scene ON only, Scene OFF's head hold stays 64 + 3): the ON confusion head's wait ends before sta3's asleep-fitted 3.
 * cfx1 ("cfx1"): 2 -> 1. fpl1's 2 (ROM tp end -> `+0xc` ex2 = 66, T2 s499 / s7295) was fitted while a head after a move-inflicted confusion print sat 2 rows early (the
 * missing MOVE_INFLICTED_STATUS_ANIMATION_PRINT_EXTRA_ROWS on BattleScript_MoveEffectConfusion); with that print on the ROM's row the head's message is on the first-glyph row and
 * the status animation starts on the ROM's `status2animation` exec row at 64 + 1 (labs aud242f-swagger-player-on / aud242b-flatter-player-on exact, T2 ON 4,902 -> 4,728).
 */
export const PRE_MOVE_CONFUSION_STATUS_ANIMATION_LEAD_ROWS = 1;
const PRE_MOVE_CONFUSION_STATUS_ANIMATION_TIMING = Object.freeze({
  minimumFrames: 0,
  holdFrames: WAITMESSAGE_LONG_HOLD_FRAMES + PRE_MOVE_CONFUSION_STATUS_ANIMATION_LEAD_ROWS,
} as const);
/**
 * prz2 (prz1 recipe, docs/aud251-s11-scoreboard-refresh.md "prz1"; Scene ON only): `BattleScript_MoveUsedIsParalyzed`'s print -> `status2animation` gap, T2 s165 / s3738 / s5569 heads:
 * the head wait ends 64 + 1 rows after the print (sta3's 3 left the paralysis SE 5-8 rows off).
 */
export const PRE_MOVE_PARALYSIS_STATUS_ANIMATION_LEAD_ROWS = 1;
const PRE_MOVE_PARALYSIS_STATUS_ANIMATION_TIMING = Object.freeze({
  minimumFrames: 0,
  holdFrames: WAITMESSAGE_LONG_HOLD_FRAMES + PRE_MOVE_PARALYSIS_STATUS_ANIMATION_LEAD_ROWS,
} as const);
/**
 * frz1 (Scene ON; ROM labs frz1-{after,first}-s1-on, T2R s5387 d2 / d16 / d18 / d23): `BattleScript_MoveUsedIsFrozen`'s print -> `statusanimation` gap is two rows shorter than
 * sta3's asleep-fitted 3 (ROM first glyph -> `+0x8` 92 rows in both labs and 94 in the windows, against the engine's 93 / 95 with the transition rule's head start): the head wait ends 64 + 1 rows
 * after the print, as for the paralysis and in-love heads.
 */
export const PRE_MOVE_FROZEN_STATUS_ANIMATION_LEAD_ROWS = 1;
const PRE_MOVE_FROZEN_STATUS_ANIMATION_TIMING = Object.freeze({
  minimumFrames: 0,
  holdFrames: WAITMESSAGE_LONG_HOLD_FRAMES + PRE_MOVE_FROZEN_STATUS_ANIMATION_LEAD_ROWS,
} as const);
/**
 * pmk1 (T2 s1415 first-mover "is in love" heads, Scene ON only): the engine's head print -> status-animation gap was 102 rows where the ROM
 * `MoveUsedIsInLove` needs 100, so every SE after it carried +2; the head wait ends 2 rows earlier than sta3's asleep-fitted 3.
 */
export const PRE_MOVE_IN_LOVE_STATUS_ANIMATION_LEAD_ROWS = 1;
const PRE_MOVE_IN_LOVE_STATUS_ANIMATION_TIMING = Object.freeze({
  minimumFrames: 0,
  holdFrames: WAITMESSAGE_LONG_HOLD_FRAMES + PRE_MOVE_IN_LOVE_STATUS_ANIMATION_LEAD_ROWS,
} as const);
/**
 * sta5 step 2 (docs/aud249-general-anim-sounds.md, ROM windows aud242b Flatter / aud242f Swagger): a stat print whose script goes on to
 * inflict a status move effect (`printfromtable; waitmessage LONG; jumpifability; jumpifsideaffecting; setmoveeffect; seteffectprimary`,
 * which runs `chosenstatus2animation`) reaches the launch 6 rows after the message ends: waitmessage's completing row, the four script
 * rows, and the launch instruction's own row. Scene OFF (sta6m, ROM windows sta6m-{flatter,swagger}-off): the script rows are the same but
 * the animation is skipped, so the next command is the confusion print itself, three rows after the `chosenstatus2animation` row instead of the
 * launch's one: 7 rows (Flatter print -> print 171 -> 268 = 97, Swagger 185 -> 289 = 104; the app's 90 / 97 was 7 short).
 */
export const MOVE_INFLICTED_STATUS_ANIMATION_LEAD_ROWS = 6;
export const MOVE_INFLICTED_STATUS_SCENE_OFF_LEAD_ROWS = MOVE_INFLICTED_STATUS_ANIMATION_LEAD_ROWS + 1;
/**
 * gsp3 (ROM labs gsp3-{toxic,willowisp}-{player,foe}-on, T2 windows): the end-of-turn poison / burn tick (BattleScript_PoisonTurnDmg /
 * BurnTurnDmg) reaches its `statusanimation` row 2 rows (poison) / 3 rows (burn: the `goto BattleScript_DoStatusTurnDmg` is one more row)
 * after the print's waitmessage, not the pre-move cadence's 3 / 0 (ROM print -> DoStatusTurnDmg row 95 / 98 against the engine's 96 / 95).
 */
const END_TURN_STATUS_DAMAGE_LEAD_ROWS: Readonly<Record<string, number>> = Object.freeze({
  BattleScript_PoisonTurnDmg: 2,
  BattleScript_BurnTurnDmg: 3,
});
/**
 * ctp1 (ROM labs ctp1-cursest-on, etp1-curse-on, both scenes; `labCompare.sh --match-damage`): BattleScript_CurseTurnDmg / NightmareTurnDmg
 * (`printstring; waitmessage LONG; status2animation; goto DoTurnDmg`) reach the status2animation 2 rows sooner than the pre-move cadence's 3:
 * print -> `status2animation` row 102 on the ROM (the engine's 104, the tick SE +2 on every tick at a no-carry foe). Scene OFF skips the
 * animation and its `DoTurnDmg` healthbar exec is print + 105 (poison 96 with lead 2): one row more than Scene ON's lead, so +1.
 */
const END_TURN_STATUS2_DAMAGE_LEAD_ROWS: Readonly<Record<string, number>> = Object.freeze({
  BattleScript_CurseTurnDmg: 2,
  BattleScript_NightmareTurnDmg: 2,
});
const END_TURN_STATUS2_SCENE_OFF_EXTRA_ROWS = 1;
/** The `goto BattleScript_DoTurnDmg` after the status2animation is one more row before the healthbar exec (ROM DoTurnDmg+0xb ex2 980 = A 902 + 78; poison's fall-through 73). */
const END_TURN_STATUS2_GOTO_ROWS = 1;
const MOVE_INFLICTED_STATUS_SCENE_OFF_TIMING = Object.freeze({
  minimumFrames: 0,
  holdFrames: WAITMESSAGE_LONG_HOLD_FRAMES + MOVE_INFLICTED_STATUS_SCENE_OFF_LEAD_ROWS,
} as const);
const MOVE_INFLICTED_STATUS_ANIMATION_TIMING = Object.freeze({
  minimumFrames: 0,
  holdFrames: WAITMESSAGE_LONG_HOLD_FRAMES + MOVE_INFLICTED_STATUS_ANIMATION_LEAD_ROWS,
} as const);
const MOVE_INFLICTED_STATUS_SHAPE = Object.freeze([
  "B_SCR_OP_JUMPIFABILITY",
  "B_SCR_OP_JUMPIFSIDEAFFECTING",
  "B_SCR_OP_SETBYTE",
  "B_SCR_OP_SETEFFECTPRIMARY",
]);
/**
 * tnl1 (docs/aud251-s11-scoreboard-refresh.md "tnm1" 1.C; ROM labs gsp3-{toxic,willowisp}-{player,foe}-on, b4m-{thunderwave,stunspore}-player-on, T2 s165 d14):
 * a move-inflicted PSN / TOX / BRN / PRZ (`BattleScript_MoveEffect{Poison,Toxic,Burn,Paralysis}`: statusanimation; print; waitmessage LONG;
 * goto BattleScript_UpdateEffectStatusIconRet) spends rows the engine did not: +2 on the ON animation before the print (print 367 -> 369),
 * +1 on the print's hold (icon 460 -> 463 with the next term) and +1 on the status icon request before the next print (478 -> 482). Sleep's
 * script falls through to the icon with a different shape (not claimed).
 */
export const MOVE_INFLICTED_STATUS_ANIMATION_PRINT_EXTRA_ROWS = 2;
export const MOVE_INFLICTED_STATUS_PRINT_HOLD_EXTRA_ROWS = 1;
export const MOVE_INFLICTED_STATUS_ICON_FRAMES = 2;
const MOVE_INFLICTED_STATUS_ICON_SCRIPTS: ReadonlySet<string> = new Set([
  "BattleScript_MoveEffectPoison",
  "BattleScript_MoveEffectToxic",
  "BattleScript_MoveEffectBurn",
  "BattleScript_MoveEffectParalysis",
  "BattleScript_MoveEffectFreeze",
]);
/** frz2: a freezing hit's secondary has the Burn / Paralysis shape (tnl1 rows above; ROM labs frz1-after-s1-{on,off}). Its SE 137 / 242 stay D4-class: -1 / -2 in the labs, 0 in T2R s5387 d22. */
const FREEZE_SECONDARY_SCRIPT = "BattleScript_MoveEffectFreeze";
/** cfx1: BattleScript_MoveEffectConfusion (`chosenstatus2animation; printstring`) has the same +2 animation -> print rows (ROM SE 176 -> print 99 in labs aud242f-swagger / aud242b-flatter / cfa1-conf-psychic-s2, engine 97); it has no status icon. */
const MOVE_EFFECT_CONFUSION_SCRIPT = "BattleScript_MoveEffectConfusion";
/**
 * cnf2 (T2N s3771 d39, labs cnf2-swm-s{1,2}-{on,off}): Swagger / Flatter on a target whose stat cannot move prints no stat message (`statbuffchange` jumps to the TryConfuse label), so
 * the 5 script rows to the confusion `chosenstatus2animation` (jumpifability, jumpifsideaffecting, setmoveeffect, seteffectprimary, the animation's own row) that a stat print's hold
 * (MOVE_INFLICTED_STATUS_ANIMATION_LEAD_ROWS) carries are spent after the move animation instead: the status animation opened 5 rows early (SE 176 -5).
 */
export const SWAGGER_NO_STAT_PRINT_CONFUSION_LEAD_ROWS = 5;
const SWAGGER_FLATTER_SCRIPTS: ReadonlySet<string> = new Set(["BattleScript_EffectSwagger", "BattleScript_EffectFlatter"]);
function swaggerNoStatPrintConfusionRows(events: readonly BattleKernelSemanticEvent[], index: number): number {
  if (events[index]!.provenance?.sourceLabel !== MOVE_EFFECT_CONFUSION_SCRIPT) return 0;
  for (let back = index - 1; back >= 0; back -= 1) {
    const kind = events[back]!.payload.kind;
    if (kind === "message") return 0;
    if (kind === "animation") return SWAGGER_FLATTER_SCRIPTS.has(events[back]!.provenance?.sourceLabel ?? "") ? SWAGGER_NO_STAT_PRINT_CONFUSION_LEAD_ROWS : 0;
  }
  return 0;
}
function isMoveInflictedStatusIconScript(event: BattleKernelSemanticEvent | undefined): boolean {
  return MOVE_INFLICTED_STATUS_ICON_SCRIPTS.has(event?.provenance?.sourceLabel ?? "");
}
/**
 * tnl1 (tnm1 B): BattleScript_BerryCureSlpRet after a status receipt (Rest -> Chesto; ROM MoveEnd+0x0 1416, A0 1420, print 1634, icon 1744, next print 1756).
 * The status command lasts 26 (the animation epoch moves 6 rows earlier) while the HELD_ITEM_EFFECT command keeps the minimum the 32-row status gave,
 * the print holds one row more and the icon spends 12 rows before the next print.
 */
const BERRY_CURE_SLP_SCRIPT = "BattleScript_BerryCureSlpRet";
export const BERRY_CURE_SLP_STATUS_FRAMES = 26;
export const HELD_ITEM_EFFECT_AFTER_STATUS_NOMINAL_PRESENTED = 32;
export const BERRY_CURE_SLP_PRINT_HOLD_EXTRA_ROWS = 1;
export const BERRY_CURE_SLP_ICON_FRAMES = 12;
function isMoveInflictedStatusLaunch(programCounter: number): boolean {
  const instructions = BATTLE_SCRIPT_PROGRAM.instructions;
  return instructions[programCounter]?.opcodeName === "B_SCR_OP_PRINTFROMTABLE"
    && MOVE_INFLICTED_STATUS_SHAPE.every((name, offset) => instructions[programCounter + 2 + offset]?.opcodeName === name);
}
/**
 * lsk1 (lab lsk1-flatsand5-on, T2V s2174 d7): Flatter / Swagger on an already confused target runs the launch shape's `jumpifability` .. `seteffectprimary` rows into `BattleScript_MoveEnd` with no
 * `chosenstatus2animation`: the ROM's `MoveEnd+0` is the print + 91 row in both outcomes, but the success path's 6 launch rows (MOVE_INFLICTED_STATUS_*_LEAD_ROWS) are the rows to MoveEnd here, which the action
 * transition's `d` counts again (the head print after it opened 5 rows late, SE 176 +5). The message holds the plain wait (Scene OFF, exact in the lab); Scene ON's stat print opens 1 row early (the
 * success path's 6 absorbed it), so ON holds one row more.
 */
const MOVE_INFLICTED_STATUS_FAILED_SCENE_ON_TIMING = Object.freeze({ minimumFrames: 0, holdFrames: WAITMESSAGE_LONG_HOLD_FRAMES + 1 } as const);
function moveInflictedStatusFailed(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  const programCounter = events[index]!.provenance?.programCounter;
  if (programCounter === undefined || programCounter < 0 || !isMoveInflictedStatusLaunch(programCounter)) return false;
  const next = events[index + 1];
  return next !== undefined && next.provenance?.opcodeName === "B_SCR_OP_MOVEEND";
}
/**
 * Executes the cadence expressed immediately after a real source print
 * command. This is keyed by immutable interpreter provenance, not by the
 * rendered string or the move/species that happened to reach it. The legacy
 * id family remains only for synthetic receipts that have no usable program
 * counter (older focused presentation fixtures).
 */
function messageTimingFromSourceProvenance(
  event: BattleKernelSemanticEvent,
  sceneOnMoveAnimationSeen: boolean,
  sceneOff: boolean,
  keepTickLead = false,
): BattleMessageTiming | null {
  const programCounter = event.provenance?.programCounter;
  if (programCounter === undefined || programCounter < 0) return null;
  if (event.provenance?.sourceLabel === WAKE_UP_SCRIPT || event.provenance?.sourceLabel === THAW_SCRIPT) return WAKE_UP_MESSAGE_TIMING;
  const following = BATTLE_SCRIPT_PROGRAM.instructions[programCounter + 1];
  // sty1: `printstring; pause B_WAIT_TIME_LONG` (BattleScript_SturdyPreventsOHKO / DampStopsExplosion) -- Cmd_pause counts only once the print's exec flags clear, so the hold is the waitmessage's.
  if (following?.opcodeName === "B_SCR_OP_PAUSE" && following.operands[0]?.expression === "B_WAIT_TIME_LONG") return WAITMESSAGE_LONG_TIMING;
  if (
    following?.opcodeName === "B_SCR_OP_WAITMESSAGE"
    && following.operands.length === 1
    && following.operands[0]!.expression === "B_WAIT_TIME_LONG"
  ) {
    const tickLead = END_TURN_STATUS_DAMAGE_LEAD_ROWS[event.provenance?.sourceLabel ?? ""];
    if (tickLead !== undefined) return Object.freeze({ minimumFrames: 0, holdFrames: WAITMESSAGE_LONG_HOLD_FRAMES + tickLead - (keepTickLead ? 0 : 1) });
    const status2TickLead = END_TURN_STATUS2_DAMAGE_LEAD_ROWS[event.provenance?.sourceLabel ?? ""];
    if (status2TickLead !== undefined) {
      return Object.freeze({ minimumFrames: 0, holdFrames: WAITMESSAGE_LONG_HOLD_FRAMES + status2TickLead + (sceneOff ? END_TURN_STATUS2_SCENE_OFF_EXTRA_ROWS : 0) - (keepTickLead ? 0 : 1) });
    }
    const launch = BATTLE_SCRIPT_PROGRAM.instructions[programCounter + 2]?.opcodeName;
    if (launch === "B_SCR_OP_STATUS2ANIMATION" || launch === "B_SCR_OP_STATUSANIMATION") {
      if (!sceneOff && event.provenance?.sourceLabel === IN_LOVE_HEAD_SCRIPT) return PRE_MOVE_IN_LOVE_STATUS_ANIMATION_TIMING;
      if (event.provenance?.sourceLabel === "BattleScript_MoveUsedIsParalyzed") return sceneOff ? WAITMESSAGE_LONG_TIMING : PRE_MOVE_PARALYSIS_STATUS_ANIMATION_TIMING;
      if (event.provenance?.sourceLabel === FROZEN_HEAD_SCRIPT) return sceneOff ? WAITMESSAGE_LONG_TIMING : PRE_MOVE_FROZEN_STATUS_ANIMATION_TIMING;
      return !sceneOff && event.provenance?.sourceLabel === CONFUSION_HEAD_SCRIPT ? PRE_MOVE_CONFUSION_STATUS_ANIMATION_TIMING : PRE_MOVE_STATUS_ANIMATION_TIMING;
    }
    if (MOVE_INFLICTED_STATUS_ICON_SCRIPTS.has(event.provenance?.sourceLabel ?? "")) {
      return Object.freeze({ minimumFrames: 0, holdFrames: WAITMESSAGE_LONG_HOLD_FRAMES + MOVE_INFLICTED_STATUS_PRINT_HOLD_EXTRA_ROWS });
    }
    if (event.provenance?.sourceLabel === BERRY_CURE_SLP_SCRIPT) {
      return Object.freeze({ minimumFrames: 0, holdFrames: WAITMESSAGE_LONG_HOLD_FRAMES + BERRY_CURE_SLP_PRINT_HOLD_EXTRA_ROWS });
    }
    if (!isMoveInflictedStatusLaunch(programCounter)) return WAITMESSAGE_LONG_TIMING;
    return sceneOff ? MOVE_INFLICTED_STATUS_SCENE_OFF_TIMING : sceneOnMoveAnimationSeen ? MOVE_INFLICTED_STATUS_ANIMATION_TIMING : WAITMESSAGE_LONG_TIMING;
  }
  return null;
}
/**
 * mem1 / crs1 (docs/aud251-s11-scoreboard-refresh.md; both scenes: `BattleScript_HitFromAtkAnimation` runs the same commands, battle_scripts_1.s:253-268):
 * `critmessage` / `waitmessage LONG` / `resultmessage` / `waitmessage LONG`. After the crit print's 64-row wait the ROM spends one row on the `resultmessage` command
 * and one on the new print's wait row before the result's first glyph: crit `+0xb` ex1 -> result `+0xf` ex1 = 16 + 65 = 81 rows in all 7 ROM windows (s1914 d2, labs
 * crs1-{slash,chop}-*: 6 windows, 81 each), the engine's crit message lasted L + 64 = 79.
 */
export const CRIT_TO_RESULT_MESSAGE_HANDOFF_ROWS = 2;
/**
 * dbk1 (ROM labs dbk1-db-{ef,se}-{plr,foe}-{on,off}, T2Y s4392 d8 / T2U s1532 d12): `BattleScript_DestinyBondTakesLife`'s print follows the hit's `healthbarupdate` .. `tryfaintmon` rows (no effectiveness print: ROM bar end -> print 8 rows) or the
 * effectiveness print's wait (print -> print = text + 64 + 3 rows); the engine started it with no script rows (ENG-ROM -9 / -4). The print's lead is the kernel's execution gap less the anchor's own hold, plus the controller's pick-up (2 rows, as the crit -> result print); its `waitmessage` then
 * runs 2 rows longer before `setatkhptozero` (ROM print -> bar start +2: the first FaintAttacker cry and its print were -2 more).
 */
export const DESTINY_BOND_PRINT_PICKUP_ROWS = 2;
export const DESTINY_BOND_PRINT_HOLD_ROWS = 2;
function destinyBondTookFoePrintLeadRows(events: readonly BattleKernelSemanticEvent[], index: number): number {
  const event = events[index];
  const execution = event?.provenance?.instructionExecution;
  if (event?.payload.kind !== "message" || event.payload.messageId !== "STRINGID_PKMNTOOKFOE" || event.provenance?.sourceLabel !== "BattleScript_DestinyBondTakesLife" || execution === undefined) return 0;
  for (let at = index - 1; at >= 0; at -= 1) {
    const previous = events[at]!;
    if (previous.payload.kind === "hp-change") continue;
    const from = previous.provenance?.instructionExecution;
    if (from === undefined || previous.provenance?.sourceLabel !== "BattleScript_HitFromAtkAnimation") return 0;
    if (previous.payload.kind === "health-bar-update") return Math.max(0, execution - from - 1 + DESTINY_BOND_PRINT_PICKUP_ROWS);
    if (previous.payload.kind === "message" && WAITMESSAGE_LONG_MESSAGE_IDS.has(previous.payload.messageId)) return Math.max(0, execution - from - 1 - WAITMESSAGE_LONG_HOLD_FRAMES + DESTINY_BOND_PRINT_PICKUP_ROWS);
    return 0;
  }
  return 0;
}
/**
 * pin1 (ROM labs dre1-p{n,s}fl-on, matched damage): `BattleScript_DreamEaterWorked` runs the same `critmessage; waitmessage; resultmessage; waitmessage` as a hit, so the crit print's
 * wait ends one row on the `resultmessage` command and one on the next wait row before whatever follows: the result print (crit -> SE 81 rows, engine 79) or, with no
 * effectiveness print, the heal `healthbarupdate` (crit first glyph -> heal bar 84 rows, engine 83): +2 rows after the crit print either way.
 */
function dreamEaterCritMessage(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  const event = events[index]!;
  return event.payload.kind === "message" && event.payload.messageId === "STRINGID_CRITICALHIT" && event.provenance?.sourceLabel === "BattleScript_DreamEaterWorked";
}
/**
 * spk1 (ROM labs spk1-endure-{plr,opp}-{ninjask,ledian}-{on,off}, T2S s237 d16): `resultmessage` calls `BattleScript_EnduredMsg` (`printstring; waitmessage LONG; return`) before it prints the effectiveness
 * line. The Endure print follows the hit's `datahpupdate` (+0x8) by 5 rows (`+0xa` .. `+0xe` .. EnduredMsg+0x3), like the crit / result prints (HP_MESSAGE_SETUP_ROWS), and after its 64-row wait the
 * `return` and the re-entered `resultmessage` spend 3 rows (EnduredMsg+0x6 -> HitFromAtkAnimation+0xe -> +0xf print) where a crit print's hand-off is 2 (CRIT_TO_RESULT_MESSAGE_HANDOFF_ROWS).
 * The engine started the Endure print on the bar's last row (-6) and the effectiveness print 3 rows early (-9), in both scenes and both sides.
 */
export const ENDURED_MSG_SCRIPT = "BattleScript_EnduredMsg";
export const ENDURED_TO_RESULT_MESSAGE_HANDOFF_ROWS = 3;
function enduredMessageBeforeResultMessage(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  const event = events[index]!;
  if (event.payload.kind !== "message" || event.provenance?.sourceLabel !== ENDURED_MSG_SCRIPT) return false;
  const next = events[index + 1];
  return next?.payload.kind === "message" && next.provenance?.sourceLabel === "BattleScript_HitFromAtkAnimation"
    && (next.payload.messageId === "STRINGID_SUPEREFFECTIVE" || next.payload.messageId === "STRINGID_NOTVERYEFFECTIVE");
}
/**
 * rsb2 (ROM labs rsb1-foe-psy-sw-s1-{on,off}, T2R s5211 d13 / d17 / d21): `BattleScript_SubstituteFade`'s FADED print `return`s into the hit's `critmessage; waitmessage LONG; resultmessage`.
 * After the faded print's gate the ROM spends the `return`, `critmessage`, the 64-row `waitmessage`, `resultmessage` and the new print's wait row before the effectiveness line's first
 * glyph: gate -> SE print 68 rows (ROM +0xa ex0 474 -> glyph 542 in all three windows, the lab 2185 -> 2253), the engine's hold put it 64 after the gate (-4 beyond the btn2 gate term).
 */
export const SUBSTITUTE_FADED_TO_RESULT_MESSAGE_ROWS = 4;
function substituteFadedBeforeResultMessage(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  const event = events[index]!;
  if (event.payload.kind !== "message" || event.payload.messageId !== SUBSTITUTE_FADED_MESSAGE_ID || event.provenance?.sourceLabel !== "BattleScript_SubstituteFade") return false;
  const next = events[index + 1];
  return next?.payload.kind === "message" && next.provenance?.sourceLabel === "BattleScript_HitFromAtkAnimation" && next.provenance.opcodeName === "B_SCR_OP_RESULTMESSAGE"
    && (next.payload.messageId === "STRINGID_SUPEREFFECTIVE" || next.payload.messageId === "STRINGID_NOTVERYEFFECTIVE");
}
/**
 * sbc1 (ROM labs sbc1-razorleaf-s1-{on,off}, T2R s5211 d15): the FADED print `return`s into `critmessage`; a CRITICAL hit prints "A critical hit!" at once (MSG_DISPLAY is set again), so the
 * one `waitmessage B_WAIT_TIME_LONG` that follows is the crit print's own and the faded print has no 64-row wait of its own (it has with no crit print: rsb1 / rsb2). Gate release ->
 * the crit print's first glyph is 3 rows (`SubstituteFade+0xa` ex0 -> `HitFromAtkAnimation+0xa` -> `+0xb`).
 */
export const SUBSTITUTE_FADED_TO_CRIT_MESSAGE_ROWS = 3;
function substituteFadedBeforeCritMessage(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  const event = events[index]!;
  if (event.payload.kind !== "message" || event.payload.messageId !== SUBSTITUTE_FADED_MESSAGE_ID || event.provenance?.sourceLabel !== "BattleScript_SubstituteFade") return false;
  const next = events[index + 1];
  return next?.payload.kind === "message" && next.provenance?.sourceLabel === "BattleScript_HitFromAtkAnimation" && next.provenance.opcodeName === "B_SCR_OP_CRITMESSAGE"
    && next.payload.messageId === "STRINGID_CRITICALHIT";
}
/**
 * rcp2 (ROM labs rcp2-ko-on-s7 / rcp2-ko-off-s7, T2W s2299 d10 ON + OFF "Facade -4": the Facade user was not statused, the preceding Knock Off crit): a crit hit's `critmessage; waitmessage LONG; resultmessage; waitmessage; seteffectwithchance`
 * reaches `BattleScript_KnockedOff` 83 rows after the crit glyph's script row (both targets, both scenes; the engine's 15 + 64 = 79): the knocked-off print and every row after it ran -4.
 */
export const CRIT_TO_KNOCKOFF_HANDOFF_ROWS = 4;
export function critMessageBeforeKnockOff(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  const event = events[index]!;
  if (event.payload.kind !== "message" || event.payload.messageId !== "STRINGID_CRITICALHIT" || event.provenance?.sourceLabel !== "BattleScript_HitFromAtkAnimation") return false;
  for (let following = index + 1; following < events.length; following += 1) {
    const payload = events[following]!.payload;
    if (payload.kind === "set-battler-pp-data" || payload.kind === "game-stat-increment") continue;
    if (payload.kind === "animation") return payload.animationId === "ITEM_KNOCKOFF";
    const programCounter = events[following]!.provenance?.programCounter;
    return payload.kind === "message" && payload.messageId === "STRINGID_PKMNKNOCKEDOFF" && programCounter !== undefined
      && BATTLE_SCRIPT_PROGRAM.instructions[programCounter - 1]?.operands.some((operand) => operand.expression === "B_ANIM_ITEM_KNOCKOFF") === true;
  }
  return false;
}
/** rcp8 (labs rcp8-uproar-{on,off}-s{3,5,7,9}, T2L 1364 d16): the crit print -> `BattleScript_MoveEffectUproar`'s print takes the same 83 rows as the Knock Off hand-off (engine 79; ROM print -5 and every row after it -5). */
export function critMessageBeforeUproarSecondary(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  const event = events[index]!;
  if (event.payload.kind !== "message" || event.payload.messageId !== "STRINGID_CRITICALHIT" || event.provenance?.sourceLabel !== "BattleScript_HitFromAtkAnimation") return false;
  for (let following = index + 1; following < events.length; following += 1) {
    const next = events[following]!;
    if (next.payload.kind === "set-battler-pp-data" || next.payload.kind === "game-stat-increment" || next.payload.kind === "hp-change") continue;
    return next.payload.kind === "message" && next.provenance?.programCounter === uproarSecondaryPc();
  }
  return false;
}
function critMessageBeforeResultMessage(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  const event = events[index]!;
  const label = event.provenance?.sourceLabel ?? "";
  if (event.payload.kind !== "message" || event.payload.messageId !== "STRINGID_CRITICALHIT" || (label !== "BattleScript_HitFromAtkAnimation" && !HIT_ALL_LOOP_SCRIPTS.has(label))) return false;
  const next = events[index + 1];
  return next?.payload.kind === "message" && next.provenance?.sourceLabel === label
    && (next.payload.messageId === "STRINGID_SUPEREFFECTIVE" || next.payload.messageId === "STRINGID_NOTVERYEFFECTIVE");
}
/**
 * gdm1 (ROM labs gdm1-dkcrit-s26-on / s2-on, T2V s2746 d0): `BattleScript_DoMultiHit` runs `critmessage; waitmessage LONG; printstring EMPTYSTRING3; waitmessage 1`; as after any crit print the ROM spends 2 rows between
 * the end of the wait and the next print command (crit glyph -> box glyph 81 = 15 + 64 + 2, the engine 79): every row after a crit hit of the loop (the next hit's SEs, the HITXTIMES print, the next action) ran -2.
 */
/** rcp5 (labs rcp2-tkp-on-s{2,3,5}): a Triple Kick crit on a hit that is followed by another hit hands 2 more rows to the box than the DoMultiHit loops' (hit 2 / 3 and the closing prints stay -2 without it; a final-hit crit needs none). */
const TRIPLE_KICK_CRIT_HANDOFF_EXTRA_ROWS = 2;
function tripleKickCritBeforeContinuingBox(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  return events[index]?.provenance?.sourceLabel === "BattleScript_DoTripleKickAttack" && multiHitLoopCritBeforeBox(events, index) && multiHitLoopContinues(events, index + 1);
}
export function multiHitLoopCritBeforeBox(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  const event = events[index];
  const label = event?.provenance?.sourceLabel ?? "";
  if (event === undefined || event.payload.kind !== "message" || event.payload.messageId !== "STRINGID_CRITICALHIT" || !MULTI_HIT_LOOP_BOX_EXTRA_ROWS.has(label)) return false;
  const next = events[index + 1];
  return next?.payload.kind === "message" && next.payload.messageId === "STRINGID_EMPTYSTRING3" && next.provenance?.sourceLabel === label;
}
/**
 * mtl1 (docs/aud251-s11-scoreboard-refresh.md "mtl1", T2 s648 d12, labs mtl1-confray-leech-*): `BattleScript_EffectConfuse` runs `seteffectprimary` (-> `BattleScript_MoveEffectConfusion`:
 * `chosenstatus2animation; printstring; waitmessage LONG; return`), then `resultmessage; waitmessage LONG; goto BattleScript_MoveEnd`. After the confusion print's 64-row wait the ROM
 * spends one row per command until the `goto` (`return`, `resultmessage`, a `waitmessage` that has nothing left to wait for): 3 rows before MoveEnd, where every other
 * `waitmessage; goto` message tail has none (ROM EffectConfuse+0x36 ex0 -> MoveEnd+0x0 = 3 rows; the engine's command list reached MoveEnd 3 rows early). When the next event is another
 * action's message (T2 s8108 d0: the confused foe's head print) the engine's move-end gap before that action already spends these rows (ROM +0x36 -> first glyph 16 = the gap's 16), so only a tick / animation behind it gets them.
 */
/**
 * sac1 (ROM T2X s5321 d11 / d17 / d28, s3686 d13 / d16; Scene ON): BattleScript_MoveUsedIsConfusedNoMore's `waitmessage` ends, then `return`, the re-entered attackcanceler and the InLove
 * head's first check run (3 script rows) before the head's print: the head message that follows the "is confused no more!" print starts 4 rows later than the plain wait.
 */
export const CONFUSED_NO_MORE_TO_IN_LOVE_HEAD_PRINT_ROWS = 4;
function confusedNoMoreToInLoveHeadRows(events: readonly BattleKernelSemanticEvent[], index: number): number {
  if (events[index]!.provenance?.sourceLabel !== CONFUSION_NO_MORE_HEAD_SCRIPT) return 0;
  for (let next = index + 1; next < events.length; next += 1) {
    if (events[next]!.payload.kind !== "message") continue;
    return events[next]!.provenance?.sourceLabel === IN_LOVE_HEAD_SCRIPT ? CONFUSED_NO_MORE_TO_IN_LOVE_HEAD_PRINT_ROWS : 0;
  }
  return 0;
}
/**
 * cnf8 (ROM labs cnf8-dyn-se-s1-on / cnf8-dyn-nve-s1-on, Dynamic Punch; Scene ON): the effectiveness line (`resultmessage` of BattleScript_HitFromAtkAnimation) before a confusion secondary
 * holds 2 rows more than the plain wait: the ROM's `waitmessage` completes, `seteffectwithchance` (Cmd_seteffectwithchance -> SetMoveEffect pushes BattleScript_MoveEffectConfusion) takes its row, and
 * `chosenstatus2animation` runs on print + 88 (ROM print 733 -> SE 176 823, engine 821 in both labs). A neutral hit (no line) goes hp -> status through HP_CONFUSION_SECONDARY_TAIL_FRAMES.
 */
export const RESULT_MESSAGE_TO_CONFUSION_SECONDARY_ROWS = 2;
function resultMessageBeforeConfusionSecondaryRows(events: readonly BattleKernelSemanticEvent[], index: number): number {
  const event = events[index]!;
  if (event.payload.kind !== "message" || event.provenance?.sourceLabel !== "BattleScript_HitFromAtkAnimation") return 0;
  if (event.payload.messageId !== "STRINGID_SUPEREFFECTIVE" && event.payload.messageId !== "STRINGID_NOTVERYEFFECTIVE") return 0;
  const next = events[index + 1];
  return next?.payload.kind === "status-animation" && next.provenance?.sourceLabel === MOVE_EFFECT_CONFUSION_SCRIPT ? RESULT_MESSAGE_TO_CONFUSION_SECONDARY_ROWS : 0;
}
function confuseResultMessageTailRows(events: readonly BattleKernelSemanticEvent[], index: number): number {
  if (events[index]!.provenance?.sourceLabel !== MOVE_EFFECT_CONFUSION_SCRIPT) return 0;
  for (let back = index - 1; back >= 0; back -= 1) {
    const candidate = events[back]!;
    if (candidate.payload.kind !== "animation" || candidate.provenance?.sourceLabel !== "BattleScript_EffectConfuse" || candidate.provenance.programCounter === undefined) continue;
    const instructions = BATTLE_SCRIPT_PROGRAM.instructions;
    let pc = candidate.provenance.programCounter;
    while (instructions[pc]?.opcodeName !== "B_SCR_OP_SETEFFECTPRIMARY") pc += 1;
    let rows = 1;
    for (pc += 1; instructions[pc]!.opcodeName !== "B_SCR_OP_GOTO"; pc += 1) rows += 1;
    let next = index + 1;
    while (events[next]?.provenance?.sourceLabel === "BattleScript_MoveEnd") next += 1;
    /** cnf9: a wake-up's attackcanceler status write is followed by the wake-up print, a transition print that counts these rows itself (labs cnf9-wok-1-on, T2M s7918 d31 +3, T2J s5641 d3 / d11). */
    return events[next]?.payload.kind === "message" || (next < events.length && wakeUpPrintExecution(events, next) !== null) ? 0 : rows;
  }
  return 0;
}
/**
 * ovh1 (ROM labs ovh1-overheat-herb-crosschop-{on,off}, T2U s8788 d0): a White Herb's restore print (`BattleScript_WhiteHerbRet`: `playanimation; printstring; waitmessage; removeitem; return`) that ends
 * the action's MoveEnd walk is followed by the next action's used print with no MoveEnd receipt in front, so actionTransitionPauseFrames has nothing to count from: the engine put the used
 * glyph at the end of the restore print's hold (print glyph + 104) where the ROM's is 116 after the print glyph (`return` -> MoveEnd+0x6 -> next script's first row -> its attackstring): the
 * trn176 rows after the last blocking row, 8 (return, the MoveEnd case, ACTION_TRANSITION_ROWS) + u, u the used print's own instructionExecution (Cross Chop 4).
 */
const WHITE_HERB_RET_SCRIPT = "BattleScript_WhiteHerbRet";
const WHITE_HERB_NEXT_USED_PRINT_BASE_ROWS = 8;
function whiteHerbNextUsedPrintTailRows(events: readonly BattleKernelSemanticEvent[], index: number): number {
  const event = events[index]!;
  if (event.provenance?.sourceLabel !== WHITE_HERB_RET_SCRIPT) return 0;
  let next = index + 1;
  while (events[next]?.payload.kind === "set-battler-item") next += 1;
  const used = events[next];
  const usedExecution = used?.provenance?.instructionExecution;
  const printExecution = event.provenance.instructionExecution;
  if (used?.payload.kind !== "message" || used.payload.messageId !== "STRINGID_USEDMOVE" || usedExecution === undefined || printExecution === undefined || usedExecution >= printExecution) return 0;
  return WHITE_HERB_NEXT_USED_PRINT_BASE_ROWS + usedExecution;
}
/**
 * Scene-OFF hit controller lifetime:
 * setup, 32 blink callbacks, completion, and waitstate release.
 * battle_controller_opponent.c:1804-1816,440-456;
 * battle_script_commands.c:3927-3931.
 */
const HIT_ANIMATION_TIMING = Object.freeze({
  minimumFrames: 35,
  firstDisplayedAge: 1,
} as const);
/**
 * fsc1: Player/OpponentHandleHitAnimation (battle_controller_opponent.c:1804-1817) calls BufferExecCompleted at once when the target's
 * sprite is `invisible` (a Dig / Fly / Dive user between its charge turn's MOVEEND_ATTACKER_INVISIBLE / animation and its attack turn): no
 * DoHitAnimHealthboxEffect, no 32 blink callbacks. The visible blink is 35 command frames (setup, 32 callbacks, completion, release), the
 * invisible one is 2 (the controller's one callback and its release): the next row (healthbarupdate) runs 33 rows earlier, measured as
 * ROM SE + 3 against SE + 36 on seed 648 (fsc1m section 2).
 */
export const HIT_ANIMATION_INVISIBLE_FRAMES = 2;
const HIT_ANIMATION_INVISIBLE_TIMING = Object.freeze({
  minimumFrames: HIT_ANIMATION_INVISIBLE_FRAMES,
  firstDisplayedAge: 1,
  invisibleTarget: true,
} as const);
/**
 * fpl1 (ssm1 section 2, T2 s7295 d4, ROM `BattleScript_DoSelfConfusionDmg`): Scene ON, the self-confusion hit is the printed "It hurt itself in its confusion!" followed by
 * a hit blink that starts 3 rows before the engine's generic hit command would show it (no `effectivenesssound` / `hitanimation` / `waitstate` rows after the print's
 * `waitmessage`): the command is one row longer (36, the ROM's 33-row blink + the controller's setup) and the hit SE sits 2 rows after the command start
 * (battleHitSounds.ts), the bar after it holds 2 rows more (SELF_CONFUSION_HP_TAIL_EXTRA_ROWS: ROM bar end 412, not 410).
 */
export const SELF_CONFUSION_HIT_ANIMATION_FRAMES = 36;
const SELF_CONFUSION_HIT_ANIMATION_TIMING = Object.freeze({
  minimumFrames: SELF_CONFUSION_HIT_ANIMATION_FRAMES,
  firstDisplayedAge: 1,
  selfConfusion: true,
} as const);
const SELF_CONFUSION_HP_TAIL_EXTRA_ROWS = 2;
const SELF_CONFUSION_KO_BAR_TAIL_ROWS_ON = 3;
const SELF_CONFUSION_KO_BAR_TAIL_ROWS_OFF = 1;
const STATUS3_ON_AIR = 1 << 6;
const STATUS3_UNDERGROUND = 1 << 7;
const STATUS3_UNDERWATER = 1 << 18;
const STATUS3_SEMI_INVULNERABLE = STATUS3_ON_AIR | STATUS3_UNDERGROUND | STATUS3_UNDERWATER;

/** ekd1: the hit that KOs a semi-invulnerable target clears its status3 before the segment ends; the charge turn's Fly / Dig / Dive / Bounce print still says it was hidden. */
const SEMI_INVULNERABLE_CHARGE_MESSAGES = new Set(["STRINGID_PKMNFLEWHIGH", "STRINGID_PKMNDUGHOLE", "STRINGID_PKMNHIDUNDERWATER", "STRINGID_PKMNSPRANGUP"]);

/**
 * fsc1 / ekd1 (both scenes): is the HIT_ANIMATION target's sprite invisible when the controller runs? The sprite is hidden from a semi-invulnerable charge
 * turn's end (Scene OFF: MOVEEND_ATTACKER_INVISIBLE, an explicit sprite-visibility receipt; Scene ON: the Dig / Fly / Dive animation)
 * until MOVEEND_ATTACKER_VISIBLE / MOVEEND_TARGET_VISIBLE, which is the span STATUS3_SEMI_INVULNERABLE is set. So: invisible at the
 * segment start when the status is set then, switched by this segment's visibility receipts, and hidden once the battler's own charge
 * script (a charge-turn animation / PP receipt on it) ran earlier in the segment and the status stands at the segment's end, or the hit KOs it.
 * Scene ON measured on fsc1-fly-gust-on (datahpupdate 3 rows after the effectiveness SE) and ekd1-dig-eqko-on (s648 d0, Earthquake KO of a Dig user).
 */
function hitTargetSpriteInvisible(
  events: readonly BattleKernelSemanticEvent[],
  index: number,
  beforeRules: BattleScriptRulesContext,
  afterRules: BattleScriptRulesContext,
  battler: 0 | 1,
): boolean {
  let invisible = (beforeRules.battlers[battler]!.status3 & STATUS3_SEMI_INVULNERABLE) !== 0;
  const newlyHidden = !invisible && ((afterRules.battlers[battler]!.status3 & STATUS3_SEMI_INVULNERABLE) !== 0
    || (events.slice(index + 1).some((event) => event.payload.kind === "play-faint-cry" && event.payload.battler === battler)
      && events.slice(0, index).some((event) => event.provenance?.sourceLabel === CHARGE_TURN_SCRIPT && event.payload.kind === "message"
        && SEMI_INVULNERABLE_CHARGE_MESSAGES.has(event.payload.messageId) && event.payload.actionSnapshot?.attacker === battler)));
  for (let before = 0; before < index; before += 1) {
    const payload = events[before]!.payload;
    if (payload.kind === "set-battler-sprite-visibility" && payload.battler === battler) {
      if (events[before]!.provenance?.opcodeName === "B_SCR_OP_MOVEEND") invisible = payload.invisible;
    } else if (newlyHidden && events[before]!.provenance?.sourceLabel === CHARGE_TURN_SCRIPT
      && (payload.kind === "animation" || payload.kind === "set-battler-pp-data") && payload.battler === battler) invisible = true;
  }
  return invisible;
}
/** BattleScript_Pausex20's `pause B_WAIT_TIME_SHORT`. */
const SCENE_OFF_MOVE_PAUSE_FRAMES = 32;
const MOVE_GROWL = 45;
const EXPLOSION_OFF_BODY_ROWS = 1;

/**
 * off108 (ISSUES #167, docs/off108-scene-off-pauses.md): Scene OFF runs
 * BattleScript_Pausex20 for EVERY attackanimation, so a body without a hit
 * receipt (a status move, Protect, a two-turn charge turn, a no-effect damaging
 * move) still spends attackanimation .. waitanimation .. the next presented
 * instruction. As on the hit path, one frame per interpreter execution from
 * the opener print (STRINGID_USEDMOVE, or a charge turn's EMPTYSTRING3), whose
 * command ends on the frame after its final glyph: the next presented
 * receipt's command starts `instructionExecution - opener + lead` frames
 * later. lead = 1 for a print (its first glyph lands one frame after the print
 * executes) and for a status-data receipt (Cmd_statusanimation is the next
 * instruction) and for STATS_CHANGE (the sc106 stats-change command's age 0
 * is stat101's rel 1, the row after the gAnimScriptActive rise = the
 * playanimation row: stat102 frame mapping, olnd113); 0 for the HP bar.
 * Frames already presented since the opener are subtracted. An unlisted next
 * receipt is unmeasured: no pause there (off148: a sprite-visibility receipt
 * next, Wish / Roar / Baton Pass, whose next drawn change is a switch-out or
 * the next action's print; nothing next). offs152: a `returntoball` receipt (Roar / Whirlwind / Baton Pass) is N
 * with lead -3 (SCENE_OFF_RETURN_TO_BALL_LEAD).
 *
 * off148 (docs/off148-scene-off-pauses-remainder.md): a stat-stage-change
 * receipt between the attack receipt and N (Curse's statbuffchange before its
 * print, Swagger / Flatter's before STATS_CHANGE) draws nothing in Scene OFF;
 * it is skipped and its `stat` command's frames are subtracted. A held message
 * since the opener (Rest: "went to sleep!" + waitmessage + the status icon)
 * breaks the one-frame-per-execution mapping before the attack receipt, but
 * the print's rows are exactly L + 64 (lsd194) and production's status-icon
 * command is the `updatestatusicon` row itself, so the mapping holds again from
 * that icon's execution (the ROM then runs waitstate's 2 rows and `goto` before
 * attackanimation): P = Δ(N) − Δ(icon) + 1 + lead (rst197; independent of L).
 */
/** The battler operand (`BS_TARGET` / `BS_ATTACKER`) of a `returntoball` receipt's source instruction, if known. */
function returnToBallOperand(event: BattleKernelSemanticEvent): string | null {
  const programCounter = event.provenance?.programCounter;
  if (programCounter === undefined || programCounter < 0) return null;
  const instruction = BATTLE_SCRIPT_PROGRAM.instructions[programCounter];
  return instruction?.opcodeName === "B_SCR_OP_RETURNTOBALL" ? instruction.operands[0]?.expression ?? null : null;
}

/**
 * offs152 (docs/offs152-scene-off-send-in-tail.md §R0): the forced switch-out after a Scene OFF Roar / Whirlwind / Baton Pass body.
 * `returntoball` executes on row R and removes the target on R + 2 (off148 OFF probes), the forced hold's 4 frames end there, so the
 * switch-out command starts on R - 2 = the print convention's R + 2 (lead 1) minus 4.
 */
const SCENE_OFF_RETURN_TO_BALL_LEAD = -3; // 1 - FORCED_RETURN_TO_BALL_HOLD_FRAMES (declared below; pinned in tests/offs152SceneOffForcedSwitch.test.ts)

/**
 * trn176 (docs/trn176-action-transition.md): the action transition's fixed rows, `end`, HandleAction_TryFinish,
 * HandleAction_ActionFinished, HandleAction_UseMove and the next script's first row, plus the print's row after its attackstring:
 * the ROM's next "used" first glyph is E + 1 + d + n + 6 + u (E the previous action's last blocking row, d the rows from E to the
 * first `moveend`, n the MoveEnd sprite-visibility receipts, u the next USEDMOVE's instructionExecution).
 */
const ACTION_TRANSITION_ROWS = 6;
/**
 * btn2 (t2k17 lead 2; ROM labs btn2-slam-{s10a-jolteon,s10a-onix,p27-repl-golem,p27-repl-sableye,p27-repl-shuckle,p27-player-golem}-{on,off}, T2V s7770 d59): after a Baton Pass replacement's `switchinanim; waitstate;
 * switchineffects; goto BattleScript_MoveEnd` the engine's MoveEnd receipt already sits on the ROM's `MoveEnd+0` row (E + 3, E the last blocking row), but the next action's first glyph is 14 rows after it
 * (next script on MoveEnd+0 + 7, attackstring +13, glyph +14: the same E + 1 + d + n + 6 + u as every action transition) and the engine printed it 13 rows early in every lab, both scenes, every replacement mon.
 * Foe side only: the player's Baton Pass (party-menu pick; T2X s4037 d22 and s7778 d11 sit at +2 / +3 without the rule, +15 / +14 with it) is already aligned.
 * The anchor is the switch-in-animation's execution + 3 (the receipt row the switch-in command already ends on): pause = e1 - anchor - 1 + 6 + u = 13 for the kernel's e1 = ex + 5.
 */
const BATON_PASS_SCRIPT_LABEL = "BattleScript_EffectBatonPass";
const BATON_PASS_SWITCH_IN_ANCHOR_ROWS = 3;

/**
 * msg175 (docs/msg175-used-message-duration.md, off148 §3 Wish): rows from the MoveEnd sprite-visibility receipt's execution to the
 * next action's "used" first glyph, less that action's own instructionExecution u: MoveEnd's remaining cases + the action dispatch
 * (next script on Δ + 5 = G + 45 with u counted from there, attackstring on u, first glyph two rows later). trn176: n + 6 with
 * Wish's single (attacker) receipt.
 */
const SCENE_OFF_MOVEEND_NEXT_USED_GLYPH_ROWS = 1 + ACTION_TRANSITION_ROWS;
/**
 * ofb1 (Scene OFF; ROM labs wsh4-s{20,50}-off, T2V s192 d13): the Wish cast turn's `attackanimation` takes Pausex20 (33 rows, EffectWish+0x9 -> MoveEnd rows 2197 .. 2200) before the end-turn Sandstorm tick
 * (DamagingWeatherContinues+0x5, ROM 2142 print -> tick print 2207); the engine ran the tick 47 rows early. Same pause as msg175's next-"used" case, the tick's print instruction (exec 1) one row
 * nearer the receipt: rows = receipt - opener executions + 6 + the print's execution.
 * tvo1 (T2V s192 d13, lab tvo1-sep-off): the turn the Sandstorm ends (`BattleScript_SandStormHailEnds`, the same printfromtable + waitmessage shape) takes the same pause (ROM 5672 -> 5737 = 65 rows).
 */
const WISH_CAST_NEXT_WEATHER_TICK_ROWS = 6;
const WISH_CAST_NEXT_SEED_TICK_ROWS = -3;
/**
 * pzw1 (ROM labs pzw1-wishlove-hd-off, pzw1-wishconf-off, T2E s9801 OFF): the Wish cast's Pausex20 gap (BattleScript_EffectWish's attackanimation) also sits before the next action's
 * in-love / confusion-ends head print (BattleScript_MoveUsedIsInLove, MoveUsedIsConfusedNoMore), which used to open ~49 rows early; same rows as the USEDMOVE head.
 */
const WISH_CAST_NEXT_HEAD_PRINTS: ReadonlySet<string> = new Set(["STRINGID_PKMNINLOVE", "STRINGID_PKMNHEALEDCONFUSION"]);
/** chg1: frames after the rows-to-receipt count at which a Scene OFF semi-invulnerable hide is drawn (fitted on the Dig lab, see the doc). */
const SCENE_OFF_SEMI_INVULNERABLE_HIDE_LEAD = 2;

/**
 * hih1: STRINGID_PKMNHEALEDCONFUSION (BattleScript_MoveUsedIsConfusedNoMore: `printstring; waitmessage B_WAIT_TIME_LONG; return`, no end2, so cbf1's end2 term does not apply)
 * is the next action's first print after the MoveEnd receipts like the others (T2 ON s8108 d3: Sandstorm's used glyph after the previous action's receipts; the head print opened
 * at engine 149 against the ROM's 158 and the used-print SE 219 was -11, now -1).
 * sta3 (docs/aud249-general-anim-sounds.md): the next action's first print after the MoveEnd receipts. STRINGID_PKMNISCONFUSED is
 * BattleScript_MoveUsedIsConfused's first instruction (attackcanceler jumps there: u = 2), ROM-measured as the same E + 1 + d + n + 6 + u.
 */
/**
 * tnt1 (ROM labs tnt1-taunt-{sand-foe,plr}-{on,off}, T2X s6687 d7): a Taunt-blocked status move prints `BattleScript_MoveUsedIsTaunted`'s `printstring STRINGID_PKMNCANTUSEMOVETAUNT` (battle_scripts_1.s:3580,
 * attackcanceler jumps there like MoveUsedIsConfused) instead of the used print, so it is the next action's first print after the MoveEnd receipts: the engine opened it 12 rows before the ROM's first glyph
 * and the press that closes the box (`\p`) landed 17 frames early in the corpus.
 */
export const ACTION_TRANSITION_NEXT_PRINTS: ReadonlySet<string> = new Set(["STRINGID_USEDMOVE", "STRINGID_PKMNISCONFUSED", "STRINGID_PKMNFASTASLEEP", "STRINGID_PKMNINLOVE", "STRINGID_PKMNHEALEDCONFUSION", "STRINGID_PKMNISPARALYZED", "STRINGID_PKMNISFROZEN", "STRINGID_PKMNLOAFING", "STRINGID_PKMNFLINCHED", "STRINGID_PKMNCANTUSEMOVETAUNT", "STRINGID_PKMNCANTUSEMOVESEALED", "STRINGID_PKMNMOVEISDISABLED"]);
/**
 * chg4 (ROM labs chg4-dig-lightscreen-{on,off}; docs/aud251-s11-scoreboard-refresh.md "chg4"): the first charging turn of Dig / Fly / Solar Beam ... that follows another
 * action in the same turn is a transition print too. Its empty box (BattleScriptFirstChargingTurn's STRINGID_EMPTYSTRING3, u = its execution) is placed as the used print:
 * Scene OFF opens it on the ROM's `printstring` row + 1 (MoveEnd 197 -> EffectSemi 204 -> box 215: +18 over the old 0). Scene ON's box opens 8 rows before the
 * printstring row (the box is the 8-row release wait, turn start: box 30 for printstring 37 / 38) and the ON chain already carries 2 of the rows: -10.
 * nve1: -8. ROM SE 175 292 / 1240 (chg4-dig-lightscreen-on) and 215 (ttb1-kc-dig-slowfoe-on, Dig after Karate Chop) sat 2 / 3 rows after the engine's with -10.
 * chg5: the -8 was Dig's alone (its opener is execution 10): the box sits 2 - E rows from the transition anchor (Dig E 10: -8; Razor Wind / Sky Attack / Skull Bash E 6: -4; Solar Beam E 9: -7;
 * labs chg5-razorwind-foefirst-{growl,wg}-on: charge SE 132 / glyph exact, were -4 / -11; chg4-dig-lightscreen-on, dgs1-*-dig-on, t13b, ttb1-kc-dig-slowfoe-on stay exact).
 */
const CHARGE_TURN_OPENER_SCENE_ON_BASE_ROWS = 2;
const WISH_CHARGE_OPENER_EXTRA_ROWS = 1;
function isChargeTurnOpener(event: BattleKernelSemanticEvent): boolean {
  return event.payload.kind === "message" && event.payload.messageId === "STRINGID_EMPTYSTRING3" && event.provenance?.sourceLabel === CHARGE_TURN_SCRIPT;
}
/**
 * hbt1 (ROM labs dig1-{player,foe}-{bell,bellctl}-{on,off}, hbt1-{tackle-{player,foe},asleep-foe}-{on,off}, T2W s2299 d17 / d21 / d25, T2Z s5877 d12): the action after a Heal Bell (anchor: the status icon update of
 * `BattleScript_PartyHealEnd`) starts 4 rows later than the generic rule counts: a plain USEDMOVE print (Harden, Tackle, the Dig strike) and Scene OFF's Dig charge opener 4 rows; Scene ON's "is in love" and Dig
 * charge opener, which already carry `iconSecondRow`, 3; Scene ON's "fast asleep" 1 (its sleep-counter status write is presented after the pause). Other next prints, and Scene OFF's pre-move prints, stay unmeasured: 0.
 */
const HEAL_BELL_TAIL_ROWS = 4;
const HEAL_BELL_TAIL_ASLEEP_SCENE_ON_ROWS = 1;
/**
 * mix3 (ROM lab mix3-healbellhail-{on,off}, T2E s4180 d3 `BattleScript_DamagingWeatherContinues+0x5` -4): the end-turn Hail / Sandstorm tick after a Heal Bell is the same 4 rows behind the status icon anchor
 * (`BattleScript_MoveEnd` -> the end-turn dispatch starts after the icon update's tail, as the next action's print does).
 */
function healBellTailRowsBeforeEndTurnTick(usedEvent: BattleKernelSemanticEvent): number {
  return usedEvent.provenance?.sourceLabel === "BattleScript_DamagingWeatherContinues" ? HEAL_BELL_TAIL_ROWS : 0;
}
function healBellTailRows(nextPrint: string, sceneOn: boolean, iconSecondRow: number): number {
  if (nextPrint === "STRINGID_USEDMOVE" || nextPrint === "STRINGID_EMPTYSTRING3") return HEAL_BELL_TAIL_ROWS - (sceneOn ? iconSecondRow : 0);
  if (nextPrint === "STRINGID_PKMNINLOVE") return HEAL_BELL_TAIL_ROWS - iconSecondRow;
  if (!sceneOn) return 0;
  return nextPrint === "STRINGID_PKMNFASTASLEEP" ? HEAL_BELL_TAIL_ASLEEP_SCENE_ON_ROWS : 0;
}
/**
 * frs1 (Scene ON; ROM labs bdt1-rest3-{player,opponent}-on, rst1-fo-{dig,sb}-s1-on, frs1-fo3-{ice,dig}-s1-on): the next action's used print (and every move SE after it) after `BattleScript_MoveUsedIsAsleep`'s SLP status animation
 * sat 1 row early from the status-animation anchor; SE 197 itself and the command's 97 rows (sa125) are on the ROM.
 */
const ASLEEP_STATUS_ANIMATION_NEXT_ACTION_ROWS = 1;
/** slp1: after a message anchor the asleep head counts d once too often (labs slp1-asleep-{confuseray,curse,swordsdance}-on); failure-script, Dream Eater and hit anchors measured on the ROM already (slp1-asleep-dreameater-on seed 339, sta3 windows), so they keep d. */
const ASLEEP_HEAD_UNCHANGED_ANCHOR_LABELS = /^BattleScript_(ButItFailed|AlreadyAsleep|AlreadyConfused|WasntAffected|DreamEaterWorked|HitFromAtk|MoveWeatherChange)/;
/** slp2: a weather-move message (Hail / Sandstorm, `BattleScript_MoveWeatherChange+8`) anchor also lands the head 9 rows early with the slp1 rule (lab slp2-wxhead-on: print -11 / SE 197 -9, T2I 9308 d4 -9); it takes the failure-anchor -2 (print -2, SE 197 exact like every sleep lab). */
const ASLEEP_HEAD_FAILURE_ANCHOR_LABELS = /^BattleScript_(ButItFailed|AlreadyAsleep|AlreadyConfused|WasntAffected|MoveWeatherChange)/;
/** rcp6 (labs slp1-asleep-{attract,encore,confuseray}-on second heads, T2 s310 / T2N s2982 SE 197 +1 .. +2): the head's print to status-animation span is 2 rows longer than the ROM's (print exact, SE 197 +2); a failure-script anchor keeps d, so the head moves back 2 rows like the message-anchor heads' -2 (print -2, SE 197 exact). */
export const ASLEEP_HEAD_FAILURE_ANCHOR_ROWS = -2;
/** gsp2: the wake-up print is a transition print (Scene ON; bbk1: Scene OFF too, ROM labs wkl1m-wakeup-{player,foe}-off MoveEnd -> print +15 the engine had no pause for). */
const WAKE_UP_ACTION_TRANSITION_NEXT_PRINT = "STRINGID_PKMNWOKEUP";
/**
 * gsp3 (ROM labs gsp3-attract-{player,foe}-on): "X is in love with Y!" (BattleScript_MoveUsedIsInLove, reached from attackcanceler by a `call`) is a transition
 * print too, 2 rows earlier than the trn176 count: MoveEnd 583 -> print row 592 (ROM) against the rule's 594.
 */
const IN_LOVE_TRANSITION_PRINT = "STRINGID_PKMNINLOVE";
const IN_LOVE_TRANSITION_ROWS = 0;
/** pmk1 (T2 s1415 second-mover heads, Scene ON only; Scene OFF keeps gsp3's -2): the ON print lands on the ROM's glyph row with 0. */
const IN_LOVE_TRANSITION_SCENE_ON_ROWS = 0;

/**
 * wtl1 (ROM labs aud241c-win-{off,on}; P = the press on the foe's last "fainted!", Q = P + 2 the controller's completion): the win tail's script
 * rows draw nothing. 5 rows from Q to the first MoveEnd receipt (BattleScript_MoveEnd's setbyte, moveend; its receipts are exec 126/127 = P + 5 / P + 6),
 * then 19 from the second receipt to BattleScript_FrontierTrainerBattleWon's printstring (HandleAction_TryFinish / HandleFaintedMonActions:
 * BattleScript_HandleFaintedMon's checkteamslost, ActionFinished, HandleEndTurn_BattleWon, jumpifnotbattletype / jumpifbattletype): the
 * "Player defeated" printstring executes at P + 25, its first glyph at P + 26 in both scenes.
 */
export const WIN_TAIL_PRE_RECEIPT_ROWS = 5;
export const WIN_TAIL_POST_RECEIPT_ROWS = 19;

/** wtl1: the win-tail hold rows around a MoveEnd receipt run that ends in STRINGID_PLAYERDEFEATEDTRAINER1 (null for any other receipt). */
function winTailHoldRows(events: readonly BattleKernelSemanticEvent[], receiptIndex: number): Readonly<{ before: number; after: number }> | null {
  const isReceipt = (event: BattleKernelSemanticEvent | undefined) =>
    event !== undefined && event.payload.kind === "set-battler-sprite-visibility" && event.provenance?.opcodeName === "B_SCR_OP_MOVEEND";
  let end = receiptIndex;
  while (isReceipt(events[end + 1])) end += 1;
  const next = events[end + 1];
  if (next === undefined || next.payload.kind !== "message" || next.payload.messageId !== "STRINGID_PLAYERDEFEATEDTRAINER1") return null;
  return Object.freeze({
    before: isReceipt(events[receiptIndex - 1]) ? 0 : WIN_TAIL_PRE_RECEIPT_ROWS,
    after: end === receiptIndex ? WIN_TAIL_POST_RECEIPT_ROWS : 0,
  });
}

/**
 * etk2 (ROM labs etk2-{sand,psn,leech}-{off,on}; P = the press on the foe's last "fainted!", Q = P + 2 the controller's completion): a win by an end-of-turn KO
 * has no MoveEnd receipts: after BattleScript_FaintAttacker's `return` the caller script runs to its `end2` (k rows), then HandleAction_TryFinish /
 * BattleScript_GiveExp / BattleScript_HandleFaintedMon / HandleEndTurn_BattleWon (the same 16 + 4 rows as wtl1) and the printstring executes at
 * P + 22 + k (+ 1 for the first glyph, as wtl1's P + 26 = the direct hit's own k). k: BattleScript_DoTurnDmg (poison, burn, Curse, Nightmare:
 * checkteamslost, end2) and BattleScript_LeechSeedTurnPrintAndUpdateHp (tryfaintmon BS_TARGET, end2) 2 -> the glyph at P + 24 (labs psn / leech); the weather
 * loop (checkteamslost, jumpifbyte -> DamagingWeatherContinuesEnd's bicword, end2) 4 -> P + 26 (labs sand, hail); BattleScript_PerishSongTakesLife (end2) 1 -> P + 23 (etk3 lab perish).
 * etk3: a Future Sight / Doom Desire hit (BattleScript_DoFutureAttackHit) prints STRINGID_TARGETFAINTED from BattleScript_FaintTarget (not ATTACKERFAINTED); after its `return`
 * the ROM runs checkteamslost and BattleScript_FutureAttackEnd (moveendcase, moveendfromto, setbyte, end2 = 6 rows) = 7 -> P + 29 (lab etk3-fsight: the print executes 28 rows
 * after the release). The victory BGM plays 4 rows before the print (HandleEndTurn_BattleWon), P + 20 / P + 22.
 */
export const END_TURN_WIN_TAIL_BASE_ROWS = 22;
export const END_TURN_WIN_SCRIPT_ROWS: Readonly<Record<string, number>> = Object.freeze({
  BattleScript_DoTurnDmg: 2,
  BattleScript_LeechSeedTurnPrintAndUpdateHp: 2,
  BattleScript_DamagingWeatherLoop: 4,
  BattleScript_PerishSongTakesLife: 1,
  BattleScript_DoFutureAttackHit: 7,
});

/** etk2: rows from the release of the last "fainted!" box to "Player defeated ...!" when the foe's last Pokemon fainted to an end-of-turn script, else null. */
function endTurnWinHoldFrames(events: readonly BattleKernelSemanticEvent[], index: number): number | null {
  const faint = events[index - 1];
  if (faint === undefined || faint.payload.kind !== "message") return null;
  const faintLabel = faint.payload.messageId === "STRINGID_ATTACKERFAINTED" ? "BattleScript_FaintAttacker" : faint.payload.messageId === "STRINGID_TARGETFAINTED" ? "BattleScript_FaintTarget" : null;
  if (faintLabel === null) return null;
  let caller = index - 2;
  while (caller >= 0 && events[caller]!.provenance?.sourceLabel === faintLabel) caller -= 1;
  const rows = caller < 0 ? undefined : END_TURN_WIN_SCRIPT_ROWS[events[caller]!.provenance?.sourceLabel ?? ""];
  return rows === undefined ? null : END_TURN_WIN_TAIL_BASE_ROWS + rows;
}

/**
 * wtl1 (ROM labs wtl1-rain-{growl,player}-{off,on}): the turn-end weather print (BattleScript_RainContinuesOrEnds, printfromtable at +0, u = 1) after
 * the last action's MoveEnd. The ROM runs MoveEnd's remaining cases and HandleEndTurn / DoFieldEndTurnEffects before it: its printstring
 * executes 10 rows after MoveEnd's first row (stat fall 425 -> 435, hit 323 -> 333), 3 rows later than the next action's USEDMOVE chain (n + 6 + u).
 */
const MON_TOOK_FUTURE_ATTACK_SCRIPT = "BattleScript_MonTookFutureAttack";
const END_TURN_PRINT_SCRIPTS: ReadonlySet<string> = new Set([
  "BattleScript_RainContinuesOrEnds",
  "BattleScript_DamagingWeatherContinues",
  "BattleScript_SandStormHailEnds",
  "BattleScript_SunlightContinues",
  "BattleScript_SunlightFaded",
  "BattleScript_SideStatusWoreOff",
  "BattleScript_PoisonTurnDmg",
  "BattleScript_BurnTurnDmg",
  "BattleScript_CurseTurnDmg",
  MON_TOOK_FUTURE_ATTACK_SCRIPT,
]);
const END_TURN_WEATHER_PRINT_EXTRA_ROWS = 1;

/**
 * etp1 (ROM labs etp1-{sandstorm,hail}{,5}-{off,on}): the rows from the end of the previous end-turn step to the damage print of
 * BattleScript_DamagingWeatherLoop's first / second pass. Every script instruction between two waits costs one row.
 * After "The sandstorm rages" / "The hail continues" (`waitmessage B_WAIT_TIME_LONG`, kernel E = print + 64): playanimation_var (a no-op row in
 * Scene OFF), setbyte, copyarraywithindex, weatherdamage, jumpifword, printfromtable, then the first glyph one row after: k + 1 with k = instructions
 * from E to the printfromtable (Scene OFF: command ends on E, 7 rows late). Scene ON: the General_Sandstorm / General_Hail command already ends
 * WEATHER_CONTINUES_LAUNCH_TAIL_ROWS after its last row, so only the instructions past that tail are added (+2). After the pass's `healthbarupdate`
 * / `datahpupdate` command the second pass's print comes 3 rows later than the command's end (both scenes).
 */
const DAMAGING_WEATHER_LOOP_SCRIPT = "BattleScript_DamagingWeatherLoop";
const DAMAGING_WEATHER_LOOP_AFTER_HP_ROWS = 3;
/** fkt1: rows the weather loop still runs after a foe's weather-KO faint (null cause or a later weather hit in the loop: no tail). Turn order is gBattlerByTurnOrder (singles: 2 slots). */
function weatherKoTailRows(events: readonly BattleKernelSemanticEvent[], index: number, afterRules: BattleScriptRulesContext): number {
  let faintAt = -1;
  for (let at = index - 1; at >= 0; at -= 1) if (events[at]!.payload.kind === "faint-animation") { faintAt = at; break; }
  if (faintAt < 0) return 0;
  let cause: BattleKernelSemanticEvent | null = null;
  for (let at = faintAt - 1; at >= 0; at -= 1) if (events[at]!.payload.kind === "hp-change") { cause = events[at]!; break; }
  if (cause === null || cause.provenance?.sourceLabel !== DAMAGING_WEATHER_LOOP_SCRIPT) return 0;
  for (let at = faintAt + 1; at < index; at += 1) {
    const event = events[at]!;
    if (event.payload.kind === "hp-change" && event.provenance?.sourceLabel === DAMAGING_WEATHER_LOOP_SCRIPT) return 0;
  }
  const slot = afterRules.battlerByTurnOrder.slice(0, 2).indexOf(1);
  return slot < 0 ? 0 : weatherTailFrames(1 - slot);
}
/**
 * fsk1 (labs fsk1-fs-{on,off}, the T2X s7778 d4 bench; ROM `FaintTarget+0xc` press P): a foe fainted by the delayed Future Sight / Doom Desire hit runs
 * `DoFutureAttackHit+0x13` and `FutureAttackEnd` (moveendcase, moveendfromto, setbyte, end2: 10 rows from the printer's release to `GiveExp`) where a move hit
 * runs MoveEnd (7 rows, whose two sprite-visibility receipts the engine already presents): the summary's SE 114 is P + 28 (a damage KO: P + 25). The engine's
 * command starts on P with no receipts, so the lead is 5 rows short: 3 script rows and the 2 receipt rows.
 */
const DO_FUTURE_ATTACK_HIT_SCRIPT = "BattleScript_DoFutureAttackHit";
const FUTURE_ATTACK_KO_TAIL_FRAMES = 5;
function futureAttackKoTailRows(events: readonly BattleKernelSemanticEvent[], index: number): number {
  let faintAt = -1;
  for (let at = index - 1; at >= 0; at -= 1) if (events[at]!.payload.kind === "faint-animation") { faintAt = at; break; }
  if (faintAt < 0) return 0;
  for (let at = faintAt - 1; at >= 0; at -= 1) {
    if (events[at]!.payload.kind === "hp-change") return events[at]!.provenance?.sourceLabel === DO_FUTURE_ATTACK_HIT_SCRIPT ? FUTURE_ATTACK_KO_TAIL_FRAMES : 0;
  }
  return 0;
}
// Wish's heal print after its hp command (ROM lab etp1-wish: +5 rows, both scenes). Perish Song's count prints: `perishCountChainLeadRows` (pso1).
const WISH_SCRIPT = "BattleScript_WishComesTrue";
const END_TURN_NEXT_SCRIPT_ROWS = 5;
/**
 * etp1 (labs etp1-{roar,whirlwind}-{on,off}; ROM press P = the A that dismisses "was dragged out!"; s222-on-wc, s94-on-wc, docs/msg2): the turn's
 * first end-turn print (the MoveEnd receipts only in between) starts its first glyph on P + 15 (the printer's release, BattleScript_TrainerBattleForceOut's
 * tail, MoveEnd and DoBattlerEndTurnEffects' rows); the receipts' frames put it on P + 2: 13 rows more, both scenes.
 */
const DRAGGED_OUT_END_TURN_PRINT_ROWS = 13;
function endTurnPrintFollowsDraggedOut(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  for (let back = index - 1; back >= 0; back -= 1) {
    const previous = events[back]!;
    if (previous.payload.kind === "set-battler-sprite-visibility" && previous.provenance?.opcodeName === "B_SCR_OP_MOVEEND") continue;
    return previous.payload.kind === "message" && previous.payload.messageId === "STRINGID_PKMNWASDRAGGEDOUT";
  }
  return false;
}

/**
 * ptc1 (T2 ON s499 d20, s3738 d57 / d60: SideStatusWoreOff -> BattleScript_PoisonTurnDmg print, ROM `printstring` row to `printstring` row 117 / 97 / 117, engine 112 / 92 / 112): an end-turn print that directly
 * follows another end-turn print (`printfromtable; waitmessage B_WAIT_TIME_LONG; end2`) starts 5 rows after the engine's `waitmessage` hold ends: end2, the end-turn state machine's return and the next
 * state's script entry. Same 5 as the s310 d16 wore-off -> SunlightFaded leg (97 vs 92).
 */
const END_TURN_PRINT_AFTER_PRINT_ROWS = 5;
const END_TURN_PRINT_AFTER_PRINT_LABELS: ReadonlySet<string> = new Set([...END_TURN_PRINT_SCRIPTS].filter((l) => l !== "BattleScript_DamagingWeatherLoop"));
// ofb2: BattleScript_WishComesTrue ends on `printstring REGAINEDHEALTH; waitmessage 64; end2` like the other end-turn prints, so the next end-turn print (the weather tick) also starts 5 rows after that hold:
// ROM wsh4-s20-off / s50-off WishComesTrue+0x23 3865 -> DamagingWeatherContinues+0x5 3957 (engine 3952, -5), the same -5 relative to the cast in wsh4-s{20,50}-on.
// pz1 (ROM lab pz1-wishsand-on, T2G s9034 d20): WishButFullHp ends `printstring HP full; waitmessage B_WAIT_TIME_LONG; end2` the same way, so the weather tick after it starts 5 rows later (ROM -16 -> -11 against the engine).
const WISH_BUT_FULL_HP_SCRIPT = "BattleScript_WishButFullHp";
const END_TURN_PRINT_PREVIOUS_SCRIPTS: ReadonlySet<string> = new Set([...END_TURN_PRINT_SCRIPTS, "BattleScript_SafeguardEnds", WISH_SCRIPT, WISH_BUT_FULL_HP_SCRIPT]);
function endTurnPrintFollowsEndTurnPrint(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  const previous = events[index - 1];
  return previous?.payload.kind === "message" && previous.provenance?.sourceLabel !== undefined
    && previous.provenance.sourceLabel !== DAMAGING_WEATHER_LOOP_SCRIPT && END_TURN_PRINT_PREVIOUS_SCRIPTS.has(previous.provenance.sourceLabel);
}
/**
 * eti1 (ROM labs eti1-dt-{pf,ff}-{on,off}, both scenes: the foe's Leech Seed drain, then the next battler's poison tick): `BattleScript_LeechSeedTurnPrintAndUpdateHp` ends
 * `printfromtable; waitmessage B_WAIT_TIME_LONG; tryfaintmon BS_ATTACKER; tryfaintmon BS_TARGET; end2`, so the tick's print starts END_TURN_PRINT_AFTER_PRINT_ROWS (end2, the end-turn
 * state machine's return, the next state's script entry) + 2 (the two `tryfaintmon` rows, each one script row) after the print's wait. The tick's SE 148 and hp row move with it.
 */
const LEECH_SEED_TURN_PRINT_SCRIPT = "BattleScript_LeechSeedTurnPrintAndUpdateHp";
const END_TURN_PRINT_AFTER_LEECH_SEED_PRINT_ROWS = END_TURN_PRINT_AFTER_PRINT_ROWS + 2;
function endTurnPrintFollowsLeechSeedPrint(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  const previous = events[index - 1];
  return previous?.payload.kind === "message" && previous.provenance?.sourceLabel === LEECH_SEED_TURN_PRINT_SCRIPT;
}

/**
 * pso1 (ROM labs etk1-perish-*, Scene OFF rows, hcr3mProbe): the rows from the previous script's release to the Perish Song count print's first
 * glyph that the engine does not present. After a move's last print (the Splash "But nothing happened!" lab): release 368 -> MoveEnd -> PerishSongCountGoesDown+0x3 ex1 378 -> glyph 379
 * (10 rows more than the engine's one MoveEnd receipt row; seed 2741's ROM rows after a paralysis print 5 more, after "But it failed!" 12 more). After the Perish Song cast's own print (`waitmessage 64`; PerishSongLoop x4 batters, MoveEnd, the end-turn step): release
 * +0x10 3857 -> PerishSongTakesLife+0x3 3874 -> glyph 3875 (17 rows more). The second battler's count print follows the first's `waitmessage` by end2, the turn-effect
 * battler increment and the next iteration: 475 -> 479 (5 rows more).
 */
const PERISH_AFTER_MOVE_PRINT_ROWS = 10;
const PERISH_AFTER_CAST_PRINT_ROWS = 17;
const PERISH_SECOND_BATTLER_ROWS = 5;
const PERISH_AFTER_PARALYSIS_PRINT_ROWS = 5;
const PERISH_AFTER_BUT_IT_FAILED_ROWS = 12;
/**
 * prs1 (ROM labs prs1-{a-ff,b-pf,c-pf,c-ff}-{on,off}, docs/prs1-double-perish-faint.md): the second Perish tick of a double faint. `HandleWishPerishSongOnTurnEnd` runs
 * `BattleScript_PerishSongTakesLife` for ONE battler; after its "X fainted!" box releases, `HandleFaintedMonActions` (GiveExp, HandleFaintedMon, FaintedMonEnd) runs,
 * `BattleTurnPassed` re-enters the end-turn state machine and the next battler's TakesLife print follows: 19 rows after the release (ROM, press 14164 -> glyph 14184, press
 * phases shifted by 7 and 23 frames give the same), not the 10 of a move's last print (engine was 9 rows short in four shapes x both scenes). A forced party menu in between
 * (a send-in) is a different chain and is left to its own rows.
 */
const PERISH_AFTER_FAINT_PRINT_ROWS = 19;
function perishCountChainLeadRows(events: readonly BattleKernelSemanticEvent[], index: number): number {
  const event = events[index]!;
  const label = event.provenance?.sourceLabel;
  if (event.payload.kind !== "message" || (label !== "BattleScript_PerishSongCountGoesDown" && label !== "BattleScript_PerishSongTakesLife")) return 0;
  for (let back = index - 1; back >= 0; back -= 1) {
    const previous = events[back]!;
    if (previous.payload.kind === "set-battler-sprite-visibility" && previous.provenance?.opcodeName === "B_SCR_OP_MOVEEND") continue;
    if (previous.payload.kind !== "message") return 0;
    const previousLabel = previous.provenance?.sourceLabel;
    if (previousLabel === "BattleScript_PerishSongCountGoesDown" || previousLabel === "BattleScript_PerishSongTakesLife") return PERISH_SECOND_BATTLER_ROWS;
    if (previous.payload.messageId === "STRINGID_FAINTINTHREE") return PERISH_AFTER_CAST_PRINT_ROWS;
    if (label === "BattleScript_PerishSongTakesLife" && previousLabel === "BattleScript_FaintAttacker" && previous.payload.messageId === "STRINGID_ATTACKERFAINTED") return PERISH_AFTER_FAINT_PRINT_ROWS;
    if (previous.payload.messageId === "STRINGID_PKMNISPARALYZED") return PERISH_AFTER_PARALYSIS_PRINT_ROWS;
    return previous.payload.messageId === "STRINGID_BUTITFAILED" ? PERISH_AFTER_BUT_IT_FAILED_ROWS : PERISH_AFTER_MOVE_PRINT_ROWS;
  }
  return 0;
}

/**
 * etk1 (ROM labs etk1b-{lefttox,faintpsn,wraptox}-on, T2Y s4287 d10 / d11, s3887 d92, s2736 d14): the poison / burn tick's print after an hp bar of the same end turn starts later than the engine's hp tail.
 * Rows more, measured on top of whatever the earlier chain already lags: after an item heal (`BattleScript_ItemHealHP_Ret` -> End2 / MoveEnd -> the end-turn state machine) 9 (lefttox: print 2945 vs 2935 + 2 inherited -1),
 * after the previous tick's `DoTurnDmg` bar 10 (faintpsn exact), after `WrapTurnDmg`'s bar (the same `DoTurnDmg` hp, told apart by the Wrap print in front of it) 11 (wraptox: -11 with the Wrap print itself -10).
 * ptk1: Scene OFF takes only the tick / Wrap bar leads (ROM labs syn1-{toxic,willowisp}-s1-off, etk1b-{faintpsn,wraptox}-off: exact); the item-heal lead stays Scene ON (T2Y s3887 d85 / d86 OFF: +9 with it); the faint-print lead is both scenes since rpa22 (dca10-psnleech-pfirst OFF -9).
 */
const END_TURN_TICK_AFTER_ITEM_HEAL_ROWS = 9;
/** pmc2 (ROM labs pmc2-psb-s{1,7,11}-on, a Sitrus Berry at MoveEnd, T2X s6687 d12 / T2Z s1564 d11 SE 148 -8): the berry's own script (`ItemHealHP_RemoveItem`, label-split from the Leftovers / Shell Bell `_Ret`) leaves the same 9 rows before the tick print (ROM 2251 vs ENG 2242). */
const END_TURN_TICK_AFTER_BERRY_HEAL_ROWS = 9;
const END_TURN_TICK_AFTER_TICK_ROWS = 10;
const END_TURN_TICK_AFTER_WRAP_ROWS = 11;
/** tbd5 (ROM labs tbd5-ingrain-psn{,2}-s1-{on,off}): the poison tick's print behind `IngrainTurnHeal`'s hp bar opens 8 rows after the engine's bar ends, both scenes (heal print -> tick print ROM 124, engine 116). */
const END_TURN_POISON_TICK_AFTER_INGRAIN_HEAL_ROWS = 8;
/** etk2 (T2Y s2736 d16, ROM SE 148 x6 at 1164..1234 against the engine's 1155..1225): the next battler's tick right after the end-turn faint's `ATTACKERFAINTED` print (FaintAttacker -> the end-turn state machine) opens 9 rows later than the engine's print end. */
const END_TURN_TICK_AFTER_FAINT_PRINT_ROWS = 9;
/**
 * rpa22 (ROM lab dca10-sanddouble, both scenes, ROM start seeds): the second battler's Sandstorm / Hail buffet print after the first battler's end-turn "fainted!" box (press 922, printer released
 * 925, then `return`, `checkteamslost`, the two Increment jumps, `addbyte`, `copyarraywithindex`, `weatherdamage`, `jumpifword`, `printfromtable` on 926..934, glyph 935) opens 12 rows after the
 * engine's command chain ends (ROM 935, engine 923); the hit animation, SE 13, hp row and the second faint move with it.
 */
const DAMAGING_WEATHER_LOOP_AFTER_FAINT_PRINT_ROWS = 12;
/**
 * lst1 (ROM labs lst1-{rain,sun,sand,hail}-sbell-{pl,fo}-{on,off}, T2N s7298 d7 / s3771 d4 / s6479 d6 SE 127 -9; the weather print follows a Shell Bell heal of the turn's last move): the turn's first end-turn print
 * (`RainContinuesOrEnds`, the same state machine as the tick above) opens the same 9 rows after `ItemHealHP_Ret`'s hp row as the poison / burn tick does, both scenes (Sun / Sandstorm / Hail print labels too); the rain animation and every row behind it carry them.
 */
const END_TURN_WEATHER_PRINT_LABELS: ReadonlySet<string> = new Set(["BattleScript_RainContinuesOrEnds", "BattleScript_SunlightContinues", "BattleScript_DamagingWeatherContinues"]);
function endTurnTickAfterHpLeadRows(events: readonly BattleKernelSemanticEvent[], index: number): number {
  const label = events[index]!.provenance?.sourceLabel;
  const weatherPrint = END_TURN_WEATHER_PRINT_LABELS.has(label ?? "");
  if (label !== "BattleScript_PoisonTurnDmg" && label !== "BattleScript_BurnTurnDmg" && !weatherPrint) return 0;
  for (let back = index - 1; back >= 0; back -= 1) {
    const previous = events[back]!;
    if (previous.payload.kind === "set-battler-sprite-visibility" && previous.provenance?.opcodeName === "B_SCR_OP_MOVEEND") continue;
    if (previous.payload.kind === "set-battler-item" && previous.provenance?.sourceLabel === "BattleScript_ItemHealHP_RemoveItem") continue;
    if (previous.payload.kind === "message" && previous.payload.messageId === "STRINGID_ATTACKERFAINTED" && previous.provenance?.sourceLabel === "BattleScript_FaintAttacker" && !weatherPrint) return END_TURN_TICK_AFTER_FAINT_PRINT_ROWS;
    if (previous.payload.kind !== "hp-change") return 0;
    const hpLabel = previous.provenance?.sourceLabel;
    if (weatherPrint) return hpLabel === "BattleScript_ItemHealHP_Ret" ? END_TURN_TICK_AFTER_ITEM_HEAL_ROWS : 0;
    if (hpLabel === "BattleScript_ItemHealHP_Ret") {
      return END_TURN_TICK_AFTER_ITEM_HEAL_ROWS;
    }
    if (hpLabel === "BattleScript_ItemHealHP_RemoveItem") return END_TURN_TICK_AFTER_BERRY_HEAL_ROWS;
    if (hpLabel === "BattleScript_IngrainTurnHeal") return label === "BattleScript_PoisonTurnDmg" ? END_TURN_POISON_TICK_AFTER_INGRAIN_HEAL_ROWS : 0;
    if (hpLabel !== "BattleScript_DoTurnDmg") return 0;
    let front = back - 1;
    while (front >= 0 && events[front]!.provenance?.sourceLabel === "BattleScript_DoTurnDmg") front -= 1;
    return front >= 0 && events[front]!.provenance?.sourceLabel === "BattleScript_WrapTurnDmg" ? END_TURN_TICK_AFTER_WRAP_ROWS : END_TURN_TICK_AFTER_TICK_ROWS;
  }
  return 0;
}

/**
 * eti2 (ROM labs eti2-{rain-psn-pl,rain-psn-fo,rain-brn-pl,rain-brn-fo,sun-psn-pl}-on, T2V s5090 d2 / d3 / d4 `gen:148` -6 after SE 127): the end-turn poison / burn tick right after Rain's / Sun's
 * `playanimation` (BattleScript_RainContinuesOrEndsEnd: `playanimation; end2`) opens its print END_TURN_TICK_AFTER_WEATHER_ANIMATION_ROWS later than the weather command ends. ROM: the animation's end A1,
 * the playanimation / `end2` row A1 + 1, the end-turn state machine's hand-off (`PoisonTurnDmg+0x0` A1 + 4, the same 3 rows ptc2 names), the printstring A1 + 5, its first glyph A1 + 6. The rain
 * command (rnc1) ends on that `end2` row, so the whole 6 is missing: -6 on the print, SE 148 x6 and the hp row, every turn, both PSN and BRN. The Sun command (launch structure fps147: 1 + 158 + 3)
 * ends 5 rows after the `end2` row, so only 1 is missing (sun-psn-pl-on -1 on every tick row).
 */
const END_TURN_TICK_AFTER_WEATHER_ANIMATION_ROWS: Readonly<Record<string, number>> = Object.freeze({ RAIN_CONTINUES: 6, SUN_CONTINUES: 1 });
function endTurnTickAfterWeatherAnimationRows(events: readonly BattleKernelSemanticEvent[], index: number): number {
  const label = events[index]!.provenance?.sourceLabel;
  if (label !== "BattleScript_PoisonTurnDmg" && label !== "BattleScript_BurnTurnDmg") return 0;
  const previous = events[index - 1];
  if (previous?.payload.kind !== "animation") return 0;
  const weather = weatherContinuesAnimationOf(previous.payload);
  return weather === null ? 0 : END_TURN_TICK_AFTER_WEATHER_ANIMATION_ROWS[weather] ?? 0;
}

/**
 * fsl1 (ROM labs fsl1-fs-psn-pl-s{2..6}, eti2-fs-psn-{pl,fo}, both scenes): the delayed Future Sight / Doom Desire landing's print (`BattleScript_MonTookFutureAttack`, started by
 * `DoFutureAttacks` after the end-turn ticks) right after a poison / burn tick's `DoTurnDmg` bar opens END_TURN_TICK_AFTER_TICK_ROWS later than the engine's tick command ends, as the next
 * tick's print does (the end-turn state machine's hand-off); the hit's animation, SEs 189 / 184 / 13 and hp bar move with the print (-10 on every row).
 */
function futureAttackLandingAfterTickLeadRows(events: readonly BattleKernelSemanticEvent[], index: number): number {
  if (events[index]!.provenance?.sourceLabel !== MON_TOOK_FUTURE_ATTACK_SCRIPT) return 0;
  for (let back = index - 1; back >= 0; back -= 1) {
    const previous = events[back]!;
    if (previous.payload.kind === "set-battler-sprite-visibility" && previous.provenance?.opcodeName === "B_SCR_OP_MOVEEND") continue;
    return previous.payload.kind === "hp-change" && previous.provenance?.sourceLabel === "BattleScript_DoTurnDmg" ? END_TURN_TICK_AFTER_TICK_ROWS : 0;
  }
  return 0;
}
/**
 * fsg1 (ROM labs fsg1-{sand,sandi-fo,sandi-pl}-s1-{on,off}; T2L s1609 d16 -8): the Future Sight / Doom Desire landing's print right after the damaging weather's last pass
 * (`BattleScript_DamagingWeatherLoop`'s hp row) opens 4 rows after the engine's hp command ends (Increment, ContinuesEnd and the end-turn state machine's hand-off), plus 6 rows for every battler
 * still to visit in the loop's turn order (an undamaged iteration: copyarraywithindex, weatherdamage, jumpifword -> Increment). Both scenes; the hit's animation / SEs move with the print.
 */
const FUTURE_ATTACK_LANDING_AFTER_WEATHER_ROWS = 4;
function futureAttackLandingAfterWeatherLeadRows(events: readonly BattleKernelSemanticEvent[], index: number, battlerByTurnOrder: readonly number[]): number {
  if (events[index]!.provenance?.sourceLabel !== MON_TOOK_FUTURE_ATTACK_SCRIPT) return 0;
  for (let back = index - 1; back >= 0; back -= 1) {
    const previous = events[back]!;
    if (previous.payload.kind === "set-battler-sprite-visibility" && previous.provenance?.opcodeName === "B_SCR_OP_MOVEEND") continue;
    if (previous.payload.kind !== "hp-change" || previous.provenance?.sourceLabel !== DAMAGING_WEATHER_LOOP_SCRIPT) return 0;
    const slot = battlerByTurnOrder.indexOf(previous.payload.battler);
    return FUTURE_ATTACK_LANDING_AFTER_WEATHER_ROWS + WEATHER_LOOP_UNDAMAGED_ITERATION_ROWS * Math.max(0, singlesBattlerCount - 1 - slot);
  }
  return 0;
}
/**
 * eti2 (ROM labs eti2-cr-berry-{seed,drain}-{on,off}, T2U s2058 d2 / d1 head): the next action's used print after a confusion cure berry's print (`BattleScript_BerryCureConfusionRet+0xa`, no status icon, so the generic
 * MoveEnd transition has no receipt to count from) opens 8 + u rows after the engine's 118-row print box (u = the used print's own execution: Leech Seed 2 -> +10, Harden 4 -> +12; ROM print 753 -> 881 / 2237 -> 2367).
 */
const BERRY_CURE_CONFUSION_NEXT_USED_PRINT_ROWS = 8;
// mtr1: after Metronome's attackanimation the ROM runs one row per script instruction up to the called move's print (waitanimation, setbyte x2, metronome, then the called script's head: attackcanceler; attackstring = 6,
// a plain hit's goto; attackcanceler; accuracycheck; attackstring = 8); the engine's command convention (body 7 rows early) leaves the print that many + 6 rows early (6 = the 7-row lead less the row its message hold counts).
const METRONOME_TO_CALLED_PRINT_BASE_ROWS = 6;
function calledMoveUsedPrintAfterMetronomeLeadRows(events: readonly BattleKernelSemanticEvent[], index: number): number {
  const event = events[index]!;
  const used = event.provenance?.instructionExecution;
  if (event.payload.kind !== "message" || event.payload.messageId !== "STRINGID_USEDMOVE" || used === undefined) return 0;
  let animation: number | undefined;
  for (let back = index - 1; back >= 0; back -= 1) {
    const previous = events[back]!;
    if (previous.provenance?.opcodeName === "B_SCR_OP_ATTACKANIMATION" && animation === undefined) animation = previous.provenance.instructionExecution;
    if (previous.payload.kind !== "message" || previous.payload.messageId !== "STRINGID_USEDMOVE") continue;
    return previous.provenance?.sourceLabel === METRONOME_SCRIPT && animation !== undefined ? used - animation + METRONOME_TO_CALLED_PRINT_BASE_ROWS : 0;
  }
  return 0;
}
function usedPrintAfterConfusionCureBerryLeadRows(events: readonly BattleKernelSemanticEvent[], index: number): number {
  const event = events[index]!;
  const used = event.provenance?.instructionExecution;
  if (event.payload.kind !== "message" || event.payload.messageId !== "STRINGID_USEDMOVE" || used === undefined) return 0;
  for (let back = index - 1; back >= 0 && back >= index - 6; back -= 1) {
    const previous = events[back]!;
    if (previous.payload.kind !== "message") continue;
    return previous.provenance?.sourceLabel === "BattleScript_BerryCureConfusionRet" ? BERRY_CURE_CONFUSION_NEXT_USED_PRINT_ROWS + used : 0;
  }
  return 0;
}
/**
 * eti2 (ROM labs eti2-fs-psn-{pl,fo}-on, both action positions and the recast; T2U s2865 d2 `gen:148` -3 x 6): Future Sight's cast print (`BattleScript_EffectFutureSight+0xf`, STRINGID_PKMNFORESAWATTACK) opens
 * 3 rows after the move animation's end, Scene ON only (ROM 180 / 635 / 4943, the engine 177 / 632 / 4940; Scene OFF's print is exact); every later row of the turn (the Toxic print and its SEs, the tick) carried the 3.
 */
const FUTURE_SIGHT_CAST_PRINT_LEAD_ROWS = 3;
function futureSightCastPrintLeadRows(event: BattleKernelSemanticEvent, sceneOn: boolean): number {
  return sceneOn && event.payload.kind === "message" && event.payload.messageId === "STRINGID_PKMNFORESAWATTACK" && event.provenance?.sourceLabel === "BattleScript_EffectFutureSight" ? FUTURE_SIGHT_CAST_PRINT_LEAD_ROWS : 0;
}
/**
 * gdm1 (ROM lab gdm1-rainberry-on, T2S s1242 d10 SE 127 -10): the turn-end rain print (`BattleScript_RainContinuesOrEnds+0x5`) after a confusion cure berry's print
 * (`BattleScript_BerryCureConfusionRet+0xa`, no status icon) opens 10 rows after the engine's print box (ROM print 1073 -> 1197 = 124, engine 114): the berry script's
 * return and MoveEnd's remaining cases run before HandleEndTurn, the same shape as usedPrintAfterConfusionCureBerryLeadRows' 8 + u with the weather print's u = 1 plus its extra row.
 */
const BERRY_CURE_CONFUSION_NEXT_WEATHER_PRINT_ROWS = 10;
export function weatherPrintAfterConfusionCureBerryLeadRows(events: readonly BattleKernelSemanticEvent[], index: number): number {
  const event = events[index]!;
  if (event.payload.kind !== "message" || event.provenance?.sourceLabel !== "BattleScript_RainContinuesOrEnds") return 0;
  let back = index - 1;
  while (events[back]?.payload.kind === "set-battler-item") back -= 1;
  const previous = events[back];
  return previous?.payload.kind === "message" && previous.provenance?.sourceLabel === "BattleScript_BerryCureConfusionRet" ? BERRY_CURE_CONFUSION_NEXT_WEATHER_PRINT_ROWS : 0;
}
/**
 * ywn1 (ROM labs ywn1-{ko-fp,psn-pf,brn-pf}-{on,off}; T2R s2540 d25 SE 148 / SE 16 -14, the faint's cry): the poison / burn tick of the next battler after `BattleScript_YawnMakesAsleep`'s
 * `end2` (`statusanimation; printstring; waitmessage; updatestatusicon; waitstate; makevisible; end2`) opens its print 7 rows later than the engine's last Yawn command ends, both scenes:
 * the tick's print, its SEs, the hp row and the faint of a lethal tick all carry the 7 (Yawn print -> tick print ROM 96 / 92 against the engine's 89 / 85 ON, 92 against 85 OFF).
 */
const END_TURN_TICK_AFTER_YAWN_SLEEP_ROWS = 7;
function endTurnTickAfterYawnSleepRows(events: readonly BattleKernelSemanticEvent[], index: number): number {
  const label = events[index]!.provenance?.sourceLabel;
  if (label !== "BattleScript_PoisonTurnDmg" && label !== "BattleScript_BurnTurnDmg" && label !== MON_TOOK_FUTURE_ATTACK_SCRIPT) return 0;
  return index > 0 && events[index - 1]!.provenance?.sourceLabel === YAWN_MAKES_ASLEEP_SCRIPT ? END_TURN_TICK_AFTER_YAWN_SLEEP_ROWS : 0;
}
/**
 * slp2 (ROM labs slp2-nmtick-{on,off}, T2J s5641 d2 / d10, T2L s2144 d19): the end-turn Nightmare tick (`BattleScript_NightmareTurnDmg`) after the sleeper's own `BattleScript_MoveUsedIsAsleep` head
 * (print / status animation, then MoveEnd) opens its print 10 rows (Scene ON) / 8 rows (Scene OFF) after the engine's last head command ends: ON print -10 / SE 121 -10, OFF print -8.
 */
const NIGHTMARE_TICK_AFTER_ASLEEP_HEAD_ROWS_ON = 10;
const NIGHTMARE_TICK_AFTER_ASLEEP_HEAD_ROWS_OFF = 8;
function nightmareTickAfterAsleepHeadRows(events: readonly BattleKernelSemanticEvent[], index: number, sceneOn: boolean): number {
  if (events[index]!.provenance?.sourceLabel !== "BattleScript_NightmareTurnDmg") return 0;
  let back = index - 1;
  while (events[back]?.payload.kind === "set-battler-sprite-visibility") back -= 1;
  return events[back]?.provenance?.sourceLabel === "BattleScript_MoveUsedIsAsleep" ? (sceneOn ? NIGHTMARE_TICK_AFTER_ASLEEP_HEAD_ROWS_ON : NIGHTMARE_TICK_AFTER_ASLEEP_HEAD_ROWS_OFF) : 0;
}
/**
 * wtk1 (ROM labs wtk1-spikes{hail,sand}-{on,off}, T2I s9308 d18): the damaging-weather line after a faint replacement's Spikes print. `PrintHurtBySpikes`'s `waitmessage` returns through `tryfaintmon` x2,
 * `SendOutNew`'s end, `FaintedMonEnd` and the end-turn state machine into `DamagingWeatherContinues`: its glyph (and the whole hail / sandstorm tail behind it) sat 16 rows after the Spikes print's
 * hold in the ROM (both scenes, relative to the Spikes glyph) where the engine's chain presented none of them.
 */
const SPIKES_PRINT_TO_DAMAGING_WEATHER_ROWS = 16;
function endTurnWeatherAfterSpikesPrint(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  const previous = events[index - 1];
  const event = events[index]!;
  const label = event.provenance?.sourceLabel;
  const continues = label === "BattleScript_DamagingWeatherContinues"
    || ((label === "BattleScript_RainContinuesOrEnds" || label === "BattleScript_SunlightContinues") && event.payload.kind === "message" && WEATHER_CONTINUES_PRINT_IDS.has(event.payload.messageId));
  return continues && previous?.payload.kind === "message" && previous.provenance?.sourceLabel === "BattleScript_PrintHurtBySpikes";
}
function endTurnChainLeadRows(events: readonly BattleKernelSemanticEvent[], index: number, sceneOn: boolean, battlerByTurnOrder: readonly number[]): number {
  const event = events[index]!;
  const executed = event.provenance?.instructionExecution;
  if (event.payload.kind !== "message" || executed === undefined) return 0;
  const label = event.provenance?.sourceLabel;
  if (endTurnWeatherAfterSpikesPrint(events, index)) return SPIKES_PRINT_TO_DAMAGING_WEATHER_ROWS;
  const landingAfterTick = futureAttackLandingAfterTickLeadRows(events, index);
  if (landingAfterTick > 0) return landingAfterTick;
  const landingAfterWeather = futureAttackLandingAfterWeatherLeadRows(events, index, battlerByTurnOrder);
  if (landingAfterWeather > 0) return landingAfterWeather;
  const perishLead = perishCountChainLeadRows(events, index);
  if (perishLead > 0) return perishLead;
  if (label === WISH_SCRIPT) {
    const previous = events[index - 1];
    return previous?.payload.kind === "hp-change" && previous.provenance?.sourceLabel === label && event.payload.messageId === "STRINGID_PKMNREGAINEDHEALTH"
      ? END_TURN_NEXT_SCRIPT_ROWS : 0;
  }
  if (END_TURN_PRINT_SCRIPTS.has(label ?? "") && label !== DAMAGING_WEATHER_LOOP_SCRIPT && endTurnPrintFollowsDraggedOut(events, index)) return DRAGGED_OUT_END_TURN_PRINT_ROWS;
  if (END_TURN_PRINT_AFTER_PRINT_LABELS.has(label ?? "") && endTurnPrintFollowsEndTurnPrint(events, index)) return END_TURN_PRINT_AFTER_PRINT_ROWS;
  if ((label === "BattleScript_PoisonTurnDmg" || label === "BattleScript_BurnTurnDmg") && endTurnPrintFollowsLeechSeedPrint(events, index)) return END_TURN_PRINT_AFTER_LEECH_SEED_PRINT_ROWS;
  const tickAfterYawn = endTurnTickAfterYawnSleepRows(events, index);
  if (tickAfterYawn > 0) return tickAfterYawn;
  const nightmareAfterHead = nightmareTickAfterAsleepHeadRows(events, index, sceneOn);
  if (nightmareAfterHead > 0) return nightmareAfterHead;
  const tickAfterWeather = sceneOn ? endTurnTickAfterWeatherAnimationRows(events, index) : 0;
  if (tickAfterWeather > 0) return tickAfterWeather;
  const tickAfterHp = endTurnTickAfterHpLeadRows(events, index);
  if (tickAfterHp > 0) return tickAfterHp;
  if (label !== DAMAGING_WEATHER_LOOP_SCRIPT) return 0;
  for (let back = index - 1; back >= 0; back -= 1) {
    const previous = events[back]!;
    const previousExecution = previous.provenance?.instructionExecution;
    if (previousExecution === undefined) return 0;
    if (previous.payload.kind === "hp-change") return DAMAGING_WEATHER_LOOP_AFTER_HP_ROWS;
    if (previous.payload.kind === "animation" && weatherContinuesAnimationOf(previous.payload) !== null) {
      if (sceneOn) return Math.max(0, executed - previousExecution - WEATHER_CONTINUES_LAUNCH_TAIL_ROWS);
      continue;
    }
    if (previous.payload.kind === "message") {
      if (previous.payload.messageId === "STRINGID_ATTACKERFAINTED" && previous.provenance?.sourceLabel === "BattleScript_FaintAttacker") return DAMAGING_WEATHER_LOOP_AFTER_FAINT_PRINT_ROWS;
      return executed - (previousExecution + WAITMESSAGE_LONG_HOLD_FRAMES) + 1;
    }
  }
  return 0;
}

/**
 * etk1 (ROM labs etk1-tru-1 / trs-1, Scene ON and OFF; T2E s2466 d1 / d3 / d9 / d11, T2J s9724 d9 / d11): a turn whose first action is a Truant loaf (`BattleScript_MoveUsedLoafingAround`: ppreduce, then the
 * "loafing around" print). The head's print opens u - 2 rows early without a hold (u = the print's instructionExecution: Harden 5 -> -3, Shadow Ball 6 -> -4, both scenes), the way the asleep head
 * did before sac2; unlike the asleep head the walk's later stages (action-dispatch .. accuracy-check) still run, so only the u - 2 hold is added.
 */
function turnOpensWithLoafingPrint(state: BattleResolutionPresentationState): boolean {
  if (state.sourceDecision?.kind !== "use-move") return false;
  const first = state.segments[state.segmentIndex]?.events.find((event) => event.payload.kind !== "set-battler-status-data");
  return first?.payload.kind === "message" && first.payload.messageId === "STRINGID_PKMNLOAFING";
}
function turnOpensWithLoafingPrintHold(state: BattleResolutionPresentationState): number {
  if (sceneOffOf(state) || !turnOpensWithLoafingPrint(state)) return 0;
  const u = state.segments[state.segmentIndex]!.events.find((event) => event.payload.kind !== "set-battler-status-data")?.provenance?.instructionExecution;
  return u === undefined || u < USED_MOVE_LEAD_MIN_U || u > USED_MOVE_LEAD_MAX_U ? 0 : u - USED_MOVE_LEAD_MIN_U;
}
/**
 * ohr2 (Scene OFF; ROM T2 s830 / s1415 / s2230 / s5063 / s6079 / s7682, 14 turn-opening asleep windows): the next action's first used print after a
 * turn-opening "is fast asleep!" print (print -> MoveEnd receipt -> HitFromAtkString / StatUpAfterAtkCanceler printstring) is 3 rows earlier than the
 * rule's count (ROM print 8 -> next print 111 / 108 / 113 for u = 6 / 3 / 8 against the engine's 114 / 111 / 116): the asleep script's `statusanimation`
 * row is skipped in Scene OFF.
 */
const ASLEEP_ANCHOR_SCENE_OFF_ROWS = -3;
/**
 * rst2 (ROM labs rst2-subhit-rest-player-{on,off}, T2V s3878 d2): after a hit absorbed by a Substitute (`STRINGID_SUBSTITUTEDAMAGED`, a button-gated print) the next action's used print follows the press by 20 rows (press SE 5 ->
 * SE 5 + 2 the printer's release -> MoveEnd -> the next script's first row -> its print), where the engine's command chain ended 2 rows after the press (no pause at all: the anchor had no wait to count).
 */
const SUBSTITUTE_DAMAGED_RELEASE_ROWS = 3;
const ACTION_TRANSITION_WAIT_ROWS: Readonly<Record<string, number>> = Object.freeze({ B_WAIT_TIME_LONG: WAITMESSAGE_LONG_HOLD_FRAMES });

/**
 * pdc1 (ROM labs pdc1-{pd-ro,pdfirst-ro,th-ro,ou-ro}-{on,off}, T2V s4941 d12): a turn where neither side has a menu (a locked Rollout / Ice Ball / rampage on both sides) stays in ONE resolution segment, so
 * the next turn's first action reaches the transition above with no turn-end command in front. The ROM's MoveEnd -> next turn's first script row is 17 rows after a Petal Dance hit (21 after Rollout)
 * against 8 for the same battlers' second action, and the engine's in-turn chain was 9 rows short at each boundary. The boundary is read off the segment's action order: the next action's battler is the
 * previous action's (it acted twice in a row) or the segment's first action's after two actions (battler order P F P / F P F).
 */
const IN_SEGMENT_TURN_BOUNDARY_ROWS = 9;
function inSegmentTurnBoundary(events: readonly BattleKernelSemanticEvent[], receiptIndex: number, usedEvent: BattleKernelSemanticEvent): boolean {
  if (usedEvent.payload.kind !== "message" || usedEvent.payload.messageId !== "STRINGID_USEDMOVE" || !LOCKED_CONTINUATION_PRINT_LABELS.has(usedEvent.provenance?.sourceLabel ?? "")) return false;
  const attacker = usedEvent.payload.actionSnapshot?.attacker;
  if (attacker === undefined || !LOCKED_CONTINUATION_MOVES.has(usedEvent.payload.actionSnapshot?.currentMove ?? -1)) return false;
  const heads: number[] = [];
  let waiting = true;
  for (let index = 0; index < receiptIndex; index += 1) {
    const event = events[index]!;
    if (event.payload.kind === "set-battler-sprite-visibility" && event.provenance?.opcodeName === "B_SCR_OP_MOVEEND") {
      waiting = true;
    } else if (waiting && event.payload.kind === "message" && event.payload.actionSnapshot !== undefined && event.payload.actionSnapshot !== null) {
      heads.push(event.payload.actionSnapshot.attacker);
      waiting = false;
    }
  }
  if (heads.length === 0) return false;
  return heads[heads.length - 1] === attacker || (heads.length >= 2 && heads[0] === attacker);
}
/**
 * cnf2 (ROM labs cnf2-td-psychic-s{1,2}-{on,off}, T2N s5427 d4 / T2O s1034 d13 head -7): Teeter Dance's `moveendto MOVEEND_NEXT_TARGET` (BattleScript_TeeterDanceDoMoveEndIncrement) is inside its target loop, so its MoveEnd receipt is
 * not the end of the script: `addbyte; jumpifbytenotequal` (2 rows) and, for each target still to visit, the attacker's own `movevaluescleanup; setmoveeffect; jumpifbyteequal` + `addbyte; jumpifbytenotequal` (5 rows) run before `end`.
 * The confused target is the other battler, so the opponent's Teeter Dance visits the player first (7 rows after the receipt, ROM 437 -> 452 with the 6 + 4) and the player's visits the opponent last (2).
 */
const TEETER_DANCE_SCRIPT = "BattleScript_EffectTeeterDance";
const TEETER_DANCE_MOVE_END_SCRIPT = "BattleScript_TeeterDanceDoMoveEndIncrement";
const TEETER_DANCE_LOOP_INCREMENT_ROWS = 2;
const TEETER_DANCE_OWN_TARGET_ROWS = 5;
function teeterDanceLoopTailRows(events: readonly BattleKernelSemanticEvent[], receiptIndex: number): number {
  if (events[receiptIndex]!.provenance?.sourceLabel !== TEETER_DANCE_MOVE_END_SCRIPT) return 0;
  for (let back = receiptIndex - 1; back >= 0; back -= 1) {
    const event = events[back]!;
    if (event.payload.kind !== "message" || event.provenance?.sourceLabel !== TEETER_DANCE_SCRIPT) continue;
    const attacker = event.payload.actionSnapshot?.attacker;
    if (attacker === undefined) return 0;
    const target = 1 - attacker;
    return TEETER_DANCE_LOOP_INCREMENT_ROWS + (singlesBattlerCount - 1 - target) * TEETER_DANCE_OWN_TARGET_ROWS;
  }
  return 0;
}
/**
 * trn178 / trn181 (ISSUES #167 (a'), docs/trn178-action-transition-live.md, docs/trn181-action-transition-on.md; rule:
 * docs/trn176-action-transition.md; one rule for both scene modes): the draw-nothing pause
 * before an action's FIRST MoveEnd sprite-visibility receipt when only MoveEnd receipts follow and then the next action's
 * STRINGID_USEDMOVE (instructionExecution u, the kernel's count restarted). The anchor is the action's last print (E = its
 * instructionExecution + its `waitmessage B_WAIT_TIME_LONG`), HP update (`datahpupdate`) or status icon (`updatestatusicon`), whose
 * production command ends on E. Production presents each of the n receipts as one frame, so the n cancels:
 * P = d + 6 + u - (frames presented after the anchor's command), d = e1 - E - 1. Any other shape (no anchor, the anchor is the used
 * print itself (Wish: sceneOffNoHitPauseFrames), a print without that wait, a switch / faint / end of turn / pre-move print next)
 * stays unmeasured: null.
 */
/** mix3 (ROM labs mix3-bide-direct-on, mtr1-s439-on: Bide's set-up turn, `BideSetUp` print-less animation, then the foe's action): the next used print follows the animation's last active row by 16 rows (waitanimation 1, MoveEnd +4, the next head +7, print +4); the lse4 release anchor alone left it 2 early. */
const BIDE_SET_UP_NEXT_ACTION_EXTRA_ROWS = 2;
function actionTransitionPauseFrames(
  events: readonly BattleKernelSemanticEvent[],
  receiptIndex: number,
  commands: readonly BattleResolutionPresentationCommand[],
  sceneOn: boolean,
): Readonly<{ frames: number; rowsToReceipt: number }> | null {
  const isMoveEndReceipt = (event: BattleKernelSemanticEvent) =>
    event.payload.kind === "set-battler-sprite-visibility" && event.provenance?.opcodeName === "B_SCR_OP_MOVEEND";
  const e1 = events[receiptIndex]!.provenance?.instructionExecution;
  if (e1 === undefined) return null;
  let execution = e1;
  let used: number | null = null;
  let usedEvent: BattleKernelSemanticEvent | null = null;
  let statusFramesAfter = 0;
  let usedIsPreMove = false;
  let inLoveRows = 0;
  let endTurnRows = 0;
  for (let index = receiptIndex + 1; index < events.length; index += 1) {
    const event = events[index]!;
    const next = event.provenance?.instructionExecution;
    if (next === undefined) return null;
    if (next > execution && isMoveEndReceipt(event)) {
      execution = next;
      continue;
    }
    if (next < e1 && event.payload.kind === "set-battler-status-data" && used === null) {
      // sta3: the sleep counter's status write inside the next action's attackcanceler draws nothing; its 1-frame command is presented after the pause.
      const frames = sceneOn ? sceneOnStatusFrames(events, index) : sceneOffStatusFrames(events, index, null, 0);
      if (frames === null) return null;
      statusFramesAfter += frames;
      continue;
    }
    // sbm1: Solar Beam in sun runs SolarBeamOnFirstTurn's `ppreduce` (no draw) before its used print.
    if (next < e1 && event.payload.kind === "set-battler-pp-data" && used === null) continue;
    // rcg1: Struggle's `BattleScript_EffectRecoil` runs `incrementgamestat GAME_STAT_USED_STRUGGLE` (no draw) before its used print.
    if (next < e1 && event.payload.kind === "game-stat-increment" && used === null) continue;
    const endTurnWeather = event.payload.kind === "message"
      && (END_TURN_PRINT_SCRIPTS.has(event.provenance?.sourceLabel ?? "") || event.provenance?.sourceLabel === WISH_BUT_FULL_HP_SCRIPT);
    const nextActionChargeOpener = isChargeTurnOpener(event) && event.provenance?.sourceLabel === CHARGE_TURN_SCRIPT;
    if (
      (next >= e1 && !nextActionChargeOpener) || event.payload.kind !== "message"
      || !(endTurnWeather || ACTION_TRANSITION_NEXT_PRINTS.has(event.payload.messageId) || event.payload.messageId === WAKE_UP_ACTION_TRANSITION_NEXT_PRINT
        || isChargeTurnOpener(event))
    ) return null;
    if (endTurnWeather) endTurnRows = END_TURN_WEATHER_PRINT_EXTRA_ROWS;
    if (sceneOn && isChargeTurnOpener(event)) endTurnRows = CHARGE_TURN_OPENER_SCENE_ON_BASE_ROWS - instructionExecutionOf(event);
    used = next;
    usedEvent = event;
    usedIsPreMove = !endTurnWeather && event.payload.messageId !== "STRINGID_USEDMOVE";
    if (event.payload.messageId === IN_LOVE_TRANSITION_PRINT) inLoveRows = sceneOn ? IN_LOVE_TRANSITION_SCENE_ON_ROWS : IN_LOVE_TRANSITION_ROWS;
    break;
  }
  if (used === null) return null;
  execution = e1;
  let anchor: BattleKernelSemanticEvent | null = null;
  for (let index = receiptIndex - 1; index >= 0; index -= 1) {
    const event = events[index]!;
    const previous = event.provenance?.instructionExecution;
    if (previous === undefined || previous > execution || isMoveEndReceipt(event)) return null;
    execution = previous;
    const kind = event.payload.kind;
    if (kind === "message" || kind === "hp-change" || kind === "status-icon-update") {
      anchor = event;
      break;
    }
    // btn2: the Baton Pass replacement's `switchinanim` + `waitstate` straight into MoveEnd (no ability / hazard print between) is an anchor too.
    if (kind === "switch-in-animation" && event.payload.battler % 2 === 1 && index === receiptIndex - 1 && event.provenance?.sourceLabel === BATON_PASS_SCRIPT_LABEL) {
      anchor = event;
      break;
    }
    if (kind === "status-animation") {
      anchor = event;
      break;
    }
    // lse4: a lead-class Scene ON body that prints nothing after its animation (Wish): the release row is the animation's own, one row after its execution.
    if (kind === "animation" && event.payload.animationId === "MOVE_ANIMATION") {
      const presentedBody = commands.find((command) => command.type === "move-animation" && command.eventSequence === event.sequence);
      if (presentedBody?.type !== "move-animation" || ((presentedBody.timing.bodyLeadFrames ?? 0) <= 0 && !(sceneOn && presentedBody.animation?.moveId === 117))) return null;
      anchor = event;
      break;
    }
  }
  if (anchor === null) return null;
  let anchorExecution = anchor.provenance!.instructionExecution;
  let anchorRows = 0;
  if (anchor.payload.kind === "animation" || anchor.payload.kind === "status-animation") anchorExecution += 1;
  // dgs1 (Scene ON; ROM lab dgs1-wish-dig-on): Wish's charge box after its print-less animation opens one row later than the lse4 release row (the used-print next action is exact there).
  if (anchor.payload.kind === "animation" && sceneOn && isChargeTurnOpener(usedEvent!)) anchorRows += WISH_CHARGE_OPENER_EXTRA_ROWS;
  if (anchor.payload.kind === "animation" && sceneOn && commands.some((command) => command.type === "move-animation" && command.eventSequence === anchor.sequence && command.animation?.moveId === 117)) anchorRows += BIDE_SET_UP_NEXT_ACTION_EXTRA_ROWS;
  if (anchor.payload.kind === "switch-in-animation") anchorExecution += BATON_PASS_SWITCH_IN_ANCHOR_ROWS;
  if (anchor.payload.kind === "message") {
    if (anchor.payload.messageId === "STRINGID_USEDMOVE") return null;
    if (anchor.payload.messageId === "STRINGID_EMPTYSTRING3") {
      if (hitAllLoopEmptyBoxTiming(events, events.indexOf(anchor)) === null || events[receiptIndex - 1] !== anchor) return null;
      anchorExecution = e1;
    } else if (anchor.payload.messageId === "STRINGID_SUBSTITUTEDAMAGED") {
      // rst2: the print comes from `healthbarupdate`; its button gate releases into `datahpupdate`, the hit's HP-update anchor row, plus the release tail.
      anchorExecution += 1;
      anchorRows += SUBSTITUTE_DAMAGED_RELEASE_ROWS;
    } else {
      const following = BATTLE_SCRIPT_PROGRAM.instructions[anchor.provenance!.programCounter + 1];
      // rsb1: BattleScript_SubstituteFade's FADED print `return`s into the caller's critmessage `waitmessage B_WAIT_TIME_LONG` (SUBSTITUTE_FADED_MESSAGE_ID).
      const wait = following?.opcodeName === "B_SCR_OP_WAITMESSAGE" || following?.opcodeName === "B_SCR_OP_PAUSE"
        ? ACTION_TRANSITION_WAIT_ROWS[following.operands[0]?.expression ?? ""]
        : anchor.payload.messageId === SUBSTITUTE_FADED_MESSAGE_ID && following?.opcodeName === "B_SCR_OP_RETURN" ? WAITMESSAGE_LONG_HOLD_FRAMES
        : undefined;
      if (wait === undefined) return null;
      anchorExecution += wait;
      if (!sceneOn && anchor.payload.messageId === "STRINGID_PKMNFASTASLEEP") anchorRows = ASLEEP_ANCHOR_SCENE_OFF_ROWS;
      // pz1 (ROM labs wsh1-fb-off, pz1-fbcrit-s2-off, T2G s7943 d17): Scene OFF's Focus Band print holds FOCUS_BAND_OFF_HOLD_TO_PRINT_ROWS longer (the controller's MoveEnd stays exact), so the next action's head starts that late: the used print ran 5 rows late.
      if (!sceneOn && anchor.provenance?.sourceLabel === "BattleScript_FocusBandActivates") anchorRows -= FOCUS_BAND_OFF_HOLD_TO_PRINT_ROWS;
    }
  }
  let presented = 0;
  for (let index = commands.length - 1; index >= 0; index -= 1) {
    const command = commands[index]!;
    if (!("eventSequence" in command) || command.eventSequence <= anchor.sequence) break;
    const timing = (command as { timing?: { minimumFrames: number; holdFrames?: number } }).timing;
    if (timing === undefined || (timing.holdFrames ?? 0) > 0) return null;
    presented += timing.minimumFrames;
  }
  // sta3 (aud242g dreameater, ROM): before a pre-move print the status icon's second controller row (production presents one frame) is one more row.
  const iconSecondRow = anchor.payload.kind === "status-icon-update" && usedIsPreMove ? 1 : 0;
  const loopTailRows = teeterDanceLoopTailRows(events, receiptIndex);
  const boundaryRows = usedEvent !== null && inSegmentTurnBoundary(events, receiptIndex, usedEvent) ? IN_SEGMENT_TURN_BOUNDARY_ROWS : 0;
  const healBellRows = anchor.provenance?.sourceLabel === "BattleScript_PartyHealEnd" && usedEvent !== null && usedEvent.payload.kind === "message"
    ? healBellTailRows(usedEvent.payload.messageId, sceneOn, iconSecondRow) + healBellTailRowsBeforeEndTurnTick(usedEvent) : 0;
  const asleepRows = sceneOn && anchor.payload.kind === "status-animation" && anchor.provenance?.sourceLabel === "BattleScript_MoveUsedIsAsleep" ? ASLEEP_STATUS_ANIMATION_NEXT_ACTION_ROWS : 0;
  const asleepHeadRows = sceneOn && healBellRows === 0 && usedEvent !== null && usedEvent.payload.kind === "message" && usedEvent.payload.messageId === "STRINGID_PKMNFASTASLEEP" && anchor.payload.kind === "message" && !ASLEEP_HEAD_UNCHANGED_ANCHOR_LABELS.test(anchor.provenance?.sourceLabel ?? "") ? -(e1 - anchorExecution - 1)
    : sceneOn && healBellRows === 0 && usedEvent !== null && usedEvent.payload.kind === "message" && usedEvent.payload.messageId === "STRINGID_PKMNFASTASLEEP" && anchor.payload.kind === "message" && ASLEEP_HEAD_FAILURE_ANCHOR_LABELS.test(anchor.provenance?.sourceLabel ?? "") ? ASLEEP_HEAD_FAILURE_ANCHOR_ROWS : 0;
  const frames = e1 - anchorExecution - 1 + ACTION_TRANSITION_ROWS + used - presented - statusFramesAfter + iconSecondRow + inLoveRows + endTurnRows + anchorRows + boundaryRows + healBellRows + asleepRows + asleepHeadRows + loopTailRows;
  return frames > 0 ? { frames, rowsToReceipt: e1 - anchorExecution - 1 - presented } : null;
}

/**
 * ofp1 (Scene OFF; labs ofp1-sb-{splash,harden,butfail}-{player,opponent}-off, sse1-prz-{player,opponent}-s5-off): Speed Boost at the end of a turn whose last action ended in a print (a failed / no-effect /
 * stat-up / full-paralysis head print, not a hit's `datahpupdate`, which sse1's hp tail owns). ROM: the stat animation starts at the first MoveEnd row + the kernel's executions from that MoveEnd receipt to the
 * STATS_CHANGE `playanimation` + 7 (the action's `end`, the turn-end dispatch before BattleScript_SpeedBoostActivates; 6 fits the head labs exactly and the print labs -2, 7 splits it +1 / -1): 9 / 10 rows after MoveEnd+0 for 3 / 4 executions. The engine started the stats-change command
 * right after its MoveEnd sprite-visibility rows (1 row each), -9 in the labs (-7 / -8 after the paralysis head, whose two MoveEnd receipts present two rows); the missing rows are a draw-nothing hold before it.
 */
const SPEED_BOOST_AFTER_PRINT_DISPATCH_ROWS = 7;
const BERRY_AFTER_PRINT_DISPATCH_ROWS = 12;
/** oxr2 (labs mhc1-sc-{player-s1,player-s2,opponent-s1,opponent-s4}-off): Speed Boost after a multi-hit loop's last `BattleScript_MultiHitPrintStrings` print starts 4 rows later than after a head print (SE ROM +4 over the engine in all four). */
const SPEED_BOOST_AFTER_MULTIHIT_PRINT_EXTRA_ROWS = 4;
const BERRY_AFTER_SPEED_BOOST_PRINT_ROWS = 1;
const BERRY_STAT_RAISE_LABELS: ReadonlySet<string> = new Set(["BattleScript_BerryStatRaiseEnd2", "BattleScript_BerryStatRaiseDoStatUp", "BattleScript_StatUp"]);
/**
 * spb2 (labs spb2-kc-{player,opponent}-{on,off}; Scene ON): the Speed Boost stat animation after a MISSED head (`BattleScript_PrintMoveMissed` resultmessage, then `BattleScript_MoveEnd` rows) plays its SE 13 rows after
 * the first MoveEnd row (MoveEnd+0 at M, `BattleScript_SpeedBoostActivates`+0 at M+8, its `playanimation` M+9, SE 239 M+13); the engine started the stats-change command at M (SE M+7), so a pause precedes it.
 */
const SPEED_BOOST_AFTER_MISS_PAUSE_ROWS_ON = 6;
function speedBoostAfterMissHead(events: readonly BattleKernelSemanticEvent[], requestAt: number): boolean {
  let first = requestAt;
  while (first - 1 >= 0 && events[first - 1]!.payload.kind === "set-battler-sprite-visibility" && events[first - 1]!.provenance?.opcodeName === "B_SCR_OP_MOVEEND") first -= 1;
  const head = events[first - 1]?.payload;
  return head?.kind === "message" && head.messageId === "STRINGID_ATTACKMISSED";
}
/**
 * spk1 (labs spk1-se-plr-ninjask-{on,off}, spk1-endure-{plr,opp}-ninjask-{on,off}: a Speed Boost holder hit super effectively, surviving or Endure-d; T2S s237 d16): after the hit's effectiveness print the ROM
 * runs `waitmessage; HitFromAtkAnimation+0x12 / +0x13; MoveEnd+0x0 ..+0x9; SpeedBoostActivates+0x0 / +0x7`, the print's first glyph -> SE 239 being 101 rows in every lab and both scenes. The engine's was 92
 * in Scene ON (the stats-change command started right after the MoveEnd sprite rows; a pause of 9 precedes it) and 99 in Scene OFF (+2 on the ofp1 dispatch rows).
 * syn1 (lab syn1-nve-plr-ninjask-{on,off}, a Karate Chop resisted by Ninjask; T2X s4037 d20): the "not very effective" print goes through the same `resultmessage` chain: SE 239 ROM +9 (ON) / +2 (OFF) over the engine, print +11 / +2.
 */
const SPEED_BOOST_AFTER_SUPER_EFFECTIVE_PAUSE_ROWS_ON = 9;
const SPEED_BOOST_AFTER_SUPER_EFFECTIVE_EXTRA_ROWS_OFF = 2;
/** spk1: Scene ON's Speed Boost print after that chain starts 74 rows after the SE (the engine's 72; Scene OFF's is exact). */
const SPEED_BOOST_AFTER_SUPER_EFFECTIVE_PRINT_HOLD_ROWS_ON = 2;
function speedBoostAfterEffectivenessHead(events: readonly BattleKernelSemanticEvent[], requestAt: number): boolean {
  let first = requestAt;
  while (first - 1 >= 0 && events[first - 1]!.payload.kind === "set-battler-sprite-visibility" && events[first - 1]!.provenance?.opcodeName === "B_SCR_OP_MOVEEND") first -= 1;
  const head = events[first - 1];
  return head?.payload.kind === "message" && (head.payload.messageId === "STRINGID_SUPEREFFECTIVE" || head.payload.messageId === "STRINGID_NOTVERYEFFECTIVE") && head.provenance?.sourceLabel === "BattleScript_HitFromAtkAnimation";
}
/**
 * shb2 (Scene ON; labs mhc1-sc-{player,opponent}-s{1,2,3,4,6,7,8}-on): the Speed Boost after a multi-hit loop's last `BattleScript_MultiHitPrintStrings` print (HITXTIMES): ROM print first glyph (+0x1c) -> SE 239 is 96 rows,
 * the engine's stats-change command started 86 after it (the OFF twin is oxr2); the Speed Boost print then follows the SE by 74 rows (the engine's 71).
 */
const SPEED_BOOST_AFTER_MULTIHIT_PRINT_PAUSE_ROWS_ON = 10;
const SPEED_BOOST_AFTER_MULTIHIT_PRINT_PRINT_HOLD_ROWS_ON = 3;
function speedBoostAfterMultiHitPrintHead(events: readonly BattleKernelSemanticEvent[], requestAt: number): boolean {
  let first = requestAt;
  while (first - 1 >= 0 && events[first - 1]!.payload.kind === "set-battler-sprite-visibility" && events[first - 1]!.provenance?.opcodeName === "B_SCR_OP_MOVEEND") first -= 1;
  const head = events[first - 1];
  return head?.payload.kind === "message" && head.provenance?.sourceLabel === "BattleScript_MultiHitPrintStrings";
}
/**
 * sub3 (Scene ON; labs sub3-spbn-on, sub3-spbt-on, sub2-spb-on): the Speed Boost after a FAILED head (the foe's Teleport / a Growl into a doll: `BattleScript_ButItFailed` print, MoveEnd,
 * `SpeedBoostActivates`) plays its `playanimation` 10 rows after MoveEnd+0: the engine's stats-change command started 6 rows early (SE -6) and its Speed Boost print 4 more rows early (SE -> print is 74 rows, the engine's 70).
 * Behind a Substitute the table animation is skipped (TryHandleLaunchBattleTableAnimation), the print follows the script row by 2 rows: the 3-row SKIPPED_BEHIND_SUBSTITUTE placeholder then needs the same 6 plus 2.
 */
const SPEED_BOOST_AFTER_FAILED_PAUSE_ROWS_ON = 6;
const SPEED_BOOST_AFTER_FAILED_PRINT_HOLD_ROWS_ON = 4;
const SPEED_BOOST_AFTER_FAILED_BEHIND_SUBSTITUTE_EXTRA_ROWS_ON = 2;
/** sub3 (Scene OFF; labs sub3-spbn-off, sub3-spbt-off): the same failed head starts the stat animation 1 row later than the ofp1 dispatch rows (SE / print -1); behind a doll the 3-row placeholder + the dispatch pause + this row are the print's 11. */
const SPEED_BOOST_AFTER_FAILED_EXTRA_ROWS_OFF = 1;
function speedBoostAfterFailedHead(events: readonly BattleKernelSemanticEvent[], requestAt: number): boolean {
  let first = requestAt;
  while (first - 1 >= 0 && events[first - 1]!.payload.kind === "set-battler-sprite-visibility" && events[first - 1]!.provenance?.opcodeName === "B_SCR_OP_MOVEEND") first -= 1;
  const head = events[first - 1];
  return head?.payload.kind === "message" && head.payload.messageId === "STRINGID_BUTITFAILED" && head.provenance?.sourceLabel === "BattleScript_ButItFailed";
}
/**
 * sbr2 (Scene ON; labs sbr2-{absorb,giga,ingrain,lscreen,seed,yawn,protect,endure,spowder,stun,twave,toxic,wisp,leer,dig}-on): the Speed Boost after any other head starts the stat animation 6 .. 13 rows after the
 * engine's (SE 239 ROM -6 .. -11 per head, the print 2 .. 4 rows more): `MoveEnd+0 .. SpeedBoostActivates+0x7` runs the same executions but each head's last print / icon leaves the engine's command that many rows early.
 * Keyed by the head: a stat-change print (Protect / Endure / Leer: 8 + 2), the drain print (9 + 3), a status icon by its status (paralysis / poison 10, burn 8, sleep 11, each + 4), a Dig hole / "doesn't affect" (10 / 9, + 2),
 * and the status / seed / drowsy / root / Light Screen prints that finish with a row-free move-animation or failed print (6 + 4).
 */
const SPEED_BOOST_HEAD_ROWS_ON: Readonly<Record<string, readonly [number, number]>> = {
  STRINGID_DEFENDERSSTATROSE: [8, 2],
  STRINGID_DEFENDERSSTATFELL: [8, 2],
  STRINGID_PKMNENERGYDRAINED: [9, 3],
  STRINGID_PKMNPLANTEDROOTS: [6, 4],
  STRINGID_PKMNRAISEDSPDEF: [6, 4],
  STRINGID_PKMNSEEDED: [6, 4],
  STRINGID_PKMNEVADEDATTACK: [6, 4],
  STRINGID_PKMNWASMADEDROWSY: [6, 4],
  STRINGID_PKMNALREADYASLEEP: [6, 4],
  STRINGID_PKMNALREADYPOISONED: [6, 4],
  STRINGID_PKMNALREADYHASBURN: [6, 4],
  STRINGID_PKMNDUGHOLE: [10, 2],
  STRINGID_ITDOESNTAFFECT: [9, 2],
};
const SPEED_BOOST_STATUS_ICON_PAUSE_ROWS_ON: Readonly<Record<string, number>> = {
  BattleScript_MoveEffectParalysis: 10,
  BattleScript_MoveEffectToxic: 10,
  BattleScript_MoveEffectPoison: 10,
  BattleScript_MoveEffectBurn: 8,
  BattleScript_MoveEffectSleep: 11,
};
function speedBoostOtherHeadRowsOn(events: readonly BattleKernelSemanticEvent[], requestAt: number): readonly [number, number] | null {
  let first = requestAt;
  while (first - 1 >= 0 && events[first - 1]!.payload.kind === "set-battler-sprite-visibility" && events[first - 1]!.provenance?.opcodeName === "B_SCR_OP_MOVEEND") first -= 1;
  const head = events[first - 1];
  if (head === undefined) return null;
  if (head.payload.kind === "status-icon-update") {
    const pause = SPEED_BOOST_STATUS_ICON_PAUSE_ROWS_ON[events[first - 2]?.provenance?.sourceLabel ?? ""];
    return pause === undefined ? null : [pause, 4];
  }
  if (head.payload.kind !== "message") return null;
  if (head.payload.messageId === "STRINGID_BUTITFAILED" && head.provenance?.sourceLabel === "BattleScript_PrintReflectLightScreenSafeguardString") return [6, 4];
  return SPEED_BOOST_HEAD_ROWS_ON[head.payload.messageId] ?? null;
}
/**
 * sbr2 (Scene OFF; labs sbr2-*-off, the execution-anchored rows below): the Speed Boost after a status icon head (the first MoveEnd's previous event is `status-icon-update`, not a print) was 11 .. 13 rows
 * early (the formula never ran); with it the engine is still 3 .. 5 rows early after the icon (paralysis / Toxic 5, sleep 4, burn 3), and 1 .. 3 rows after the print heads below (drain / Dig hole 3, "doesn't affect" 2, a
 * Leech Seed / root / Light Screen / stat-fall / burn print 1).
 */
const SPEED_BOOST_STATUS_ICON_EXTRA_ROWS_OFF: Readonly<Record<string, number>> = {
  BattleScript_MoveEffectParalysis: 5,
  BattleScript_MoveEffectToxic: 5,
  BattleScript_MoveEffectBurn: 3,
  BattleScript_MoveEffectSleep: 4,
};
const SPEED_BOOST_HEAD_EXTRA_ROWS_OFF: Readonly<Record<string, number>> = {
  STRINGID_PKMNENERGYDRAINED: 3,
  STRINGID_PKMNDUGHOLE: 3,
  STRINGID_ITDOESNTAFFECT: 2,
  STRINGID_PKMNPLANTEDROOTS: 1,
  STRINGID_PKMNRAISEDSPDEF: 1,
  STRINGID_PKMNSEEDED: 1,
  STRINGID_PKMNEVADEDATTACK: 1,
  STRINGID_DEFENDERSSTATFELL: 1,
  STRINGID_PKMNALREADYHASBURN: 1,
  STRINGID_PKMNALREADYASLEEP: 1,
  STRINGID_PKMNALREADYPOISONED: 1,
};
function speedBoostOtherHeadExtraRowsOff(events: readonly BattleKernelSemanticEvent[], firstMoveEnd: number): number {
  const head = events[firstMoveEnd - 1];
  if (head === undefined) return 0;
  if (head.payload.kind === "status-icon-update") return SPEED_BOOST_STATUS_ICON_EXTRA_ROWS_OFF[events[firstMoveEnd - 2]?.provenance?.sourceLabel ?? ""] ?? 0;
  if (head.payload.kind !== "message") return 0;
  if (head.payload.messageId === "STRINGID_BUTITFAILED" && head.provenance?.sourceLabel === "BattleScript_PrintReflectLightScreenSafeguardString") return 1;
  return SPEED_BOOST_HEAD_EXTRA_ROWS_OFF[head.payload.messageId] ?? 0;
}
/**
 * sbr2 (ROM labs sbr2-seed-on, T2M 4963 d17-d21): Scene ON, the Leech Seed drain (`BattleScript_LeechSeedTurnDrain`) right after a Speed Boost print starts 6 rows sooner in the ROM than the
 * engine's print -> drain gap gave (drain SEs +6 late once the Speed Boost SE / print were on the ROM rows): the print's hold is that much shorter. The poison / burn tick's print after it
 * (`BattleScript_PoisonTurnDmg` / `BattleScript_BurnTurnDmg`, labs sbr2-toxic-on / sbr2-wisp-on) was 4 early: the hold 4 longer.
 */
const SPEED_BOOST_PRINT_TO_TICK_SHIFT_ROWS_ON: Readonly<Record<string, number>> = Object.freeze({
  BattleScript_LeechSeedTurnDrain: -6,
  BattleScript_PoisonTurnDmg: 4,
  BattleScript_BurnTurnDmg: 4,
});
function trimSpeedBoostPrintBeforeLeechDrainOn(events: readonly BattleKernelSemanticEvent[], commands: BattleResolutionPresentationCommand[]): void {
  const labelOf = (command: BattleResolutionPresentationCommand | undefined): string | undefined => {
    const sequence = command === undefined ? undefined : (command as { eventSequence?: number }).eventSequence;
    return sequence === undefined ? undefined : events.find((event) => event.sequence === sequence)?.provenance?.sourceLabel;
  };
  for (let index = 0; index + 1 < commands.length; index += 1) {
    const command = commands[index]!;
    if (command.type !== "message" || labelOf(command) !== "BattleScript_SpeedBoostActivates") continue;
    const shift = SPEED_BOOST_PRINT_TO_TICK_SHIFT_ROWS_ON[labelOf(commands[index + 1]) ?? ""];
    if (shift === undefined) continue;
    const hold = (command.timing as { holdFrames: number }).holdFrames;
    if (hold + shift < 0) continue;
    commands[index] = Object.freeze({ ...command, timing: Object.freeze({ ...command.timing, holdFrames: hold + shift }) }) as typeof command;
  }
}
function insertSpeedBoostAfterPrintPause(events: readonly BattleKernelSemanticEvent[], commands: BattleResolutionPresentationCommand[], sceneOn = false): void {
  for (let index = commands.length - 1; index >= 1; index -= 1) {
    const command = commands[index]!;
    const skipped = command.type === "general-animation" && command.animation === "SKIPPED_BEHIND_SUBSTITUTE";
    if (command.type !== "stats-change" && !skipped) continue;
    const at = events.findIndex((event) => event.sequence === command.eventSequence);
    const request = events[at];
    const requestLabel = request?.provenance?.sourceLabel;
    const berry = requestLabel === "BattleScript_StatUp";
    if (request === undefined || (requestLabel !== "BattleScript_SpeedBoostActivates" && !berry) || request.payload.kind !== "animation") continue;
    if (sceneOn) {
      if (berry) continue;
      if (skipped) {
        if (requestLabel !== "BattleScript_SpeedBoostActivates" || !speedBoostAfterFailedHead(events, at)) continue;
        commands.splice(index, 0, Object.freeze({
          type: "move-animation" as const,
          eventSequence: command.eventSequence,
          battler: command.battler,
          timing: Object.freeze({ minimumFrames: SPEED_BOOST_AFTER_FAILED_PAUSE_ROWS_ON + SPEED_BOOST_AFTER_FAILED_BEHIND_SUBSTITUTE_EXTRA_ROWS_ON }),
        }));
        continue;
      }
      const pauseRows = speedBoostAfterMissHead(events, at) ? SPEED_BOOST_AFTER_MISS_PAUSE_ROWS_ON : speedBoostAfterEffectivenessHead(events, at) ? SPEED_BOOST_AFTER_SUPER_EFFECTIVE_PAUSE_ROWS_ON
        : speedBoostAfterMultiHitPrintHead(events, at) ? SPEED_BOOST_AFTER_MULTIHIT_PRINT_PAUSE_ROWS_ON
        : speedBoostAfterFailedHead(events, at) ? SPEED_BOOST_AFTER_FAILED_PAUSE_ROWS_ON : 0;
      const otherHead = pauseRows === 0 ? speedBoostOtherHeadRowsOn(events, at) : null;
      if (pauseRows === 0 && otherHead === null) continue;
      if (otherHead !== null) {
        commands.splice(index, 0, Object.freeze({
          type: "move-animation" as const,
          eventSequence: command.eventSequence,
          battler: command.battler,
          timing: Object.freeze({ minimumFrames: otherHead[0] }),
        }));
        commands[index + 1] = Object.freeze({ ...command, timing: Object.freeze({ ...command.timing, holdFrames: ((command.timing as { holdFrames?: number }).holdFrames ?? 0) + otherHead[1] }) });
        continue;
      }
      commands.splice(index, 0, Object.freeze({
        type: "move-animation" as const,
        eventSequence: command.eventSequence,
        battler: command.battler,
        timing: Object.freeze({ minimumFrames: pauseRows }),
      }));
      const holdRows = pauseRows === SPEED_BOOST_AFTER_SUPER_EFFECTIVE_PAUSE_ROWS_ON ? SPEED_BOOST_AFTER_SUPER_EFFECTIVE_PRINT_HOLD_ROWS_ON
        : pauseRows === SPEED_BOOST_AFTER_MULTIHIT_PRINT_PAUSE_ROWS_ON ? SPEED_BOOST_AFTER_MULTIHIT_PRINT_PRINT_HOLD_ROWS_ON
        : speedBoostAfterFailedHead(events, at) ? SPEED_BOOST_AFTER_FAILED_PRINT_HOLD_ROWS_ON : 0;
      if (holdRows > 0) commands[index + 1] = Object.freeze({ ...command, timing: Object.freeze({ ...command.timing, holdFrames: ((command.timing as { holdFrames?: number }).holdFrames ?? 0) + holdRows }) });
      continue;
    }
    let first = at;
    if (berry) {
      while (first - 1 >= 0 && BERRY_STAT_RAISE_LABELS.has(events[first - 1]!.provenance?.sourceLabel ?? "")) first -= 1;
      if (first === at || events[first]!.provenance?.sourceLabel !== "BattleScript_BerryStatRaiseEnd2") continue;
    }
    const afterSpeedBoostPrint = berry && events[first - 1]?.payload.kind === "message" && events[first - 1]!.provenance?.sourceLabel === "BattleScript_SpeedBoostActivates";
    while (!afterSpeedBoostPrint && first - 1 >= 0 && events[first - 1]!.payload.kind === "set-battler-sprite-visibility" && events[first - 1]!.provenance?.opcodeName === "B_SCR_OP_MOVEEND") first -= 1;
    if (berry && !afterSpeedBoostPrint && events[first]!.provenance?.opcodeName !== "B_SCR_OP_MOVEEND") continue;
    const beforeMoveEnd = events[first - 1];
    if (first === at || (beforeMoveEnd?.payload.kind !== "message" && !(!berry && beforeMoveEnd?.payload.kind === "status-icon-update"))) continue;
    const moveEndExecution = berry ? 0 : events[first]!.provenance?.instructionExecution;
    const requestExecution = request.provenance?.instructionExecution;
    if (moveEndExecution === undefined || requestExecution === undefined) continue;
    let presented = 0;
    for (let back = index - 1; back >= 0; back -= 1) {
      const previous = commands[back]!;
      if (previous.type !== "sprite-visibility" && !(berry && previous.type === "stat")) break;
      presented += previous.timing?.minimumFrames ?? 0;
    }
    const rows = requestExecution - moveEndExecution + (afterSpeedBoostPrint ? BERRY_AFTER_SPEED_BOOST_PRINT_ROWS : berry ? BERRY_AFTER_PRINT_DISPATCH_ROWS : SPEED_BOOST_AFTER_PRINT_DISPATCH_ROWS + (beforeMoveEnd.provenance?.sourceLabel === "BattleScript_MultiHitPrintStrings" ? SPEED_BOOST_AFTER_MULTIHIT_PRINT_EXTRA_ROWS : 0) + (speedBoostAfterEffectivenessHead(events, at) ? SPEED_BOOST_AFTER_SUPER_EFFECTIVE_EXTRA_ROWS_OFF : 0) + (speedBoostAfterFailedHead(events, at) ? SPEED_BOOST_AFTER_FAILED_EXTRA_ROWS_OFF : 0) + speedBoostOtherHeadExtraRowsOff(events, first)) - presented;
    if (rows <= 0) continue;
    commands.splice(index, 0, Object.freeze({
      type: "move-animation" as const,
      eventSequence: command.eventSequence,
      battler: command.battler,
      timing: Object.freeze({ minimumFrames: rows }),
    }));
  }
}
/**
 * bsr1 (Scene OFF; ROM labs bsr1-rw{f,p}-*-off, bsr1-rwe-*-off; T2N s7158 d6 -40, s7298 d7 -52): a stat berry's `BattleScript_BerryStatRaiseEnd2` right after a Rain tick's print (no bar).
 * The held-item `playanimation` is `BattleScript_Pausex20` (33 rows; ofb1's constants after a bar), so the stat animation starts `RainContinuesOrEndsEnd+0x0` + 3 + 35 + 3 = 41 rows
 * after the tick's `end2`: SE 239 / the print are 40 (rain stopped) / 43 (rain continues: the engine's `stat` row starts 3 rows before the continues pause ends) rows late with no delay.
 */
const BERRY_STAT_RAISE_AFTER_RAIN_PRINT_ROWS = 40;
const BERRY_STAT_RAISE_AFTER_RAIN_CONTINUES_EXTRA_ROWS = 3;
/**
 * bsr3 (Scene OFF; ROM labs bsr3-wish-{petaya,liechi}-off, bsr3-wh-off; T2M s8103 d12 -38, T2O s9300 d7 -39): the same Pausex20 before the berry's raise when the predecessor is a Wish heal's second print
 * (`BattleScript_WishComesTrue`, no `MoveEnd` sprite rows between: ROM SE 239 -39 early; hic9: also `BattleScript_WishButFullHp`'s "HP is full" print, lab hic9-wishcharm-off SE 239 -39 -> 0) or a White Herb restore (`BattleScript_WhiteHerbRet`'s print then `set-battler-item`: -43 before the White Herb print moved 5 rows earlier: 48 now).
 */
const BERRY_STAT_RAISE_AFTER_WISH_PRINT_ROWS = 39;
const BERRY_STAT_RAISE_AFTER_WHITE_HERB_PRINT_ROWS = 48;
/**
 * rcp11b (Scene OFF; ROM labs rcp11-bsr-sun-{plr,foe}-off, rcp11-bsr-fnt-plr-off; T2F s3870 d9 -43, T2Q s4333 d2 -36, T2F s5282 d6 -34): the same Pausex20 before the berry's raise when the predecessor is
 * `BattleScript_SunlightContinues`'s print (a Sunny Day tick has no bar, like Rain's: 43 rows) or a fainted slot's replacement (`BattleScript_FaintedMonSendOutNew`'s `switchinanim`, then `BattleScript_FaintedMonEnd` and the
 * end-turn ITEMEFFECT_NORMAL berry: 34 rows after the engine's raise, which the switch-in command had already ended).
 */
const BERRY_STAT_RAISE_AFTER_SUNLIGHT_PRINT_ROWS = 43;
const BERRY_STAT_RAISE_AFTER_FAINT_SEND_OUT_ROWS = 34;
function delayBerryRaiseAfterWeatherPrint(events: readonly BattleKernelSemanticEvent[], commands: BattleResolutionPresentationCommand[]): void {
  for (let index = 1; index < commands.length - 1; index += 1) {
    const stat = commands[index]!;
    const statsChange = commands[index + 1]!;
    if (stat.type !== "stat" || statsChange.type !== "stats-change") continue;
    const at = events.findIndex((event) => event.sequence === stat.eventSequence);
    const raise = events[at];
    if (raise?.provenance?.sourceLabel !== "BattleScript_BerryStatRaiseEnd2") continue;
    const whiteHerb = events[at - 1]?.provenance?.sourceLabel === "BattleScript_WhiteHerbRet" && events[at - 1]!.payload.kind === "set-battler-item";
    const tick = events[whiteHerb ? at - 2 : at - 1];
    const sendOut = tick?.payload.kind === "switch-in-animation" && tick.provenance?.sourceLabel === "BattleScript_FaintedMonSendOutNew";
    if (tick?.payload.kind !== "message" && !sendOut) continue;
    const label = tick.provenance?.sourceLabel;
    const rows = sendOut ? BERRY_STAT_RAISE_AFTER_FAINT_SEND_OUT_ROWS
      : label === "BattleScript_SunlightContinues" ? BERRY_STAT_RAISE_AFTER_SUNLIGHT_PRINT_ROWS
      : label === "BattleScript_RainContinuesOrEnds" ? BERRY_STAT_RAISE_AFTER_RAIN_PRINT_ROWS + (weatherContinuesOffPauseRows(tick) > 0 ? BERRY_STAT_RAISE_AFTER_RAIN_CONTINUES_EXTRA_ROWS : 0)
      : label === "BattleScript_WishComesTrue" || label === "BattleScript_WishButFullHp" ? BERRY_STAT_RAISE_AFTER_WISH_PRINT_ROWS
      : label === "BattleScript_WhiteHerbRet" && whiteHerb ? BERRY_STAT_RAISE_AFTER_WHITE_HERB_PRINT_ROWS : 0;
    if (rows === 0) continue;
    commands[index] = Object.freeze({ ...stat, timing: Object.freeze({ ...stat.timing, minimumFrames: stat.timing.minimumFrames + rows }) });
    commands[index + 1] = Object.freeze({ ...statsChange, timing: Object.freeze({ ...statsChange.timing, holdFrames: (statsChange.timing.holdFrames ?? 0) + BERRY_STAT_RAISE_PRINT_HOLD_ROWS }) });
  }
}
function sceneOffNoHitPauseFrames(
  events: readonly BattleKernelSemanticEvent[],
  attackIndex: number,
  openerIndex: number | null,
  presentedSinceOpener: readonly BattleResolutionPresentationCommand[],
  // chg161: frames the opener's own command presents from G + 1 (the charge-turn empty box); 0 for a USEDMOVE (it ends on G).
  openerFrames = 0,
): number | null {
  if (openerIndex === null) return null;
  const opener = events[openerIndex]!.provenance?.instructionExecution;
  if (opener === undefined) return null;
  let execution = opener;
  for (let index = openerIndex + 1; index <= attackIndex; index += 1) {
    const next = events[index]!.provenance?.instructionExecution;
    if (next === undefined || next < execution) return null;
    execution = next;
  }
  let presented = openerFrames;
  let held = false;
  let iconSequence: number | null = null;
  for (const command of presentedSinceOpener) {
    const timing = (command as { timing?: { minimumFrames: number; holdFrames?: number } }).timing;
    if (command.type === "move-animation" || command.type === "hit-animation" || timing === undefined) return null;
    if (command.type === "message" || (timing.holdFrames ?? 0) > 0) held = true;
    if (command.type === "status-icon") iconSequence = command.eventSequence;
    // mem2: an instant-drop hp command presents its real rows (tailFrames) and has no floor.
    presented += command.type === "hp" && command.timing.instantDrop !== undefined ? command.timing.tailFrames ?? 0 : timing.minimumFrames;
  }
  // The held-message path is ROM-anchored only for Rest's shape: trysetrest's
  // status, the held print, the status icon (off108 §1 / off148 R3). Other
  // held prints before the attack receipt (Magnitude, a Magic Coat bounce)
  // are unmeasured.
  if (held && presentedSinceOpener.map((command) => command.type).join() !== "status,message,status-icon") return null;
  // rst197: the held chain's last command is Rest's `updatestatusicon` (one frame = the ROM row it executes on, the print + its
  // waitmessage being exactly L + 64 rows); the ROM runs `waitstate` (2 rows) and `goto` before attackanimation, so the pause (from the
  // frame after the icon command) is anchored on that icon's execution: P = Δ(N) - Δ(icon) + 1 + lead.
  let iconExecution: number | null = null;
  if (held) {
    iconExecution = events.find((event) => event.sequence === iconSequence)?.provenance?.instructionExecution ?? null;
    if (iconExecution === null) return null;
  }
  let skipped = 0;
  for (let index = attackIndex + 1; index < events.length; index += 1) {
    const candidate = events[index]!;
    const next = candidate.provenance?.instructionExecution;
    if (next === undefined || next < execution) return null;
    execution = next;
    const payload = candidate.payload;
    if (payload.kind === "set-battler-pp-data" || payload.kind === "play-se" || payload.kind === "game-stat-increment") continue;
    if (payload.kind === "stat-stage-change") {
      if (payload.from !== payload.to) skipped += STAT_TIMING.minimumFrames;
      continue;
    }
    // msg175 (ISSUES #167 (a), Wish): a MoveEnd sprite-visibility receipt next (its 1-frame command draws nothing), then the next
    // action's USEDMOVE at instructionExecution u (the kernel restarts the count): the ROM's next first glyph is G + Δ(moveend) +
    // SCENE_OFF_MOVEEND_NEXT_USED_GLYPH_ROWS + u (off148 OFF, both sides G + 51 = 40 + 7 + 4). Production: the pause from G + 1, the
    // sprite-visibility frame, then that print. Any other continuation (end of turn, a switch, a pre-move print) stays unmeasured.
    if (payload.kind === "set-battler-sprite-visibility" && candidate.provenance?.opcodeName === "B_SCR_OP_MOVEEND" && !held) {
      const following = events[index + 1];
      const used = following?.provenance?.instructionExecution;
      const seedTick = following?.payload.kind === "health-bar-update" && following.provenance?.sourceLabel === "BattleScript_LeechSeedTurnDrain";
      if (following === undefined || used === undefined || used >= next) return null;
      if (seedTick) {
        const rows = next - opener + WISH_CAST_NEXT_SEED_TICK_ROWS - presented - skipped;
        return rows > 0 ? rows : null;
      }
      if (following.payload.kind !== "message") return null;
      const weatherTick = following.provenance?.sourceLabel === "BattleScript_DamagingWeatherContinues"
        || following.provenance?.sourceLabel === "BattleScript_SandStormHailEnds";
      if (!weatherTick && following.payload.messageId !== "STRINGID_USEDMOVE" && !WISH_CAST_NEXT_HEAD_PRINTS.has(following.payload.messageId)) return null;
      const frames = weatherTick ? next - opener + WISH_CAST_NEXT_WEATHER_TICK_ROWS + used - presented - skipped
        : next - opener + SCENE_OFF_MOVEEND_NEXT_USED_GLYPH_ROWS + used - 1 - 1 - presented - skipped;
      return frames > 0 ? frames : null;
    }
    const lead = payload.kind === "message" || payload.kind === "set-battler-status-data"
      || (payload.kind === "animation" && payload.animationId === "STATS_CHANGE")
      ? 1
      : payload.kind === "health-bar-update"
        ? 0
        : payload.kind === "set-battler-sprite-visibility" && payload.invisible
            && candidate.provenance?.opcodeName === "B_SCR_OP_RETURNTOBALL"
          ? SCENE_OFF_RETURN_TO_BALL_LEAD
          : null;
    if (lead === null) return null;
    const frames = iconExecution !== null
      ? next - iconExecution + 1 + lead - skipped
      : next - opener + lead - presented - skipped;
    return frames > 0 ? frames : null;
  }
  return null;
}

/**
 * fix122 (docs/fix122-audit26-defects.md): the attackanimation sites whose
 * Scene ON "But it failed!" hold is ROM-proven to 0 frames (the first
 * attackanimation at or after each label; BattleScript_EffectProtect is also
 * BattleScript_EffectEndure). Other sites keep the pause-only rule.
 */
export const NO_EFFECT_ATTACKANIMATION_HOLD_LABELS = Object.freeze([
  "BattleScript_PrintReflectLightScreenSafeguardString",
  "BattleScript_MoveWeatherChange",
  "BattleScript_EffectProtect",
  "BattleScript_EffectStockpile",
  "BattleScript_DoLeechSeed",
] as const);
const noEffectAttackanimationHoldPcs = lazyOnce<ReadonlySet<number>>(
  () =>
    new Set(
      NO_EFFECT_ATTACKANIMATION_HOLD_LABELS.map((label) => {
        let programCounter = BATTLE_SCRIPT_PROGRAM.labelEntries[label]!.programCounter;
        while (BATTLE_SCRIPT_PROGRAM.instructions[programCounter]!.opcodeName !== "B_SCR_OP_ATTACKANIMATION") programCounter += 1;
        return programCounter;
      }),
    ),
);
/**
 * off108 (ISSUES #167): a `pause B_WAIT_TIME_SHORT` between the attack string
 * and the first print (BattleScript_MoveMissedPause, BattleScript_ButItFailed,
 * the not-affected / "already ..." tails) runs in BOTH scenes with no
 * controller command, so "X used Y!" stays on the box until that print. Hold
 * it for one frame per interpreter execution from the attack string, + 1 for
 * the printer. Only when the print is the first presented receipt after the
 * attack string (the PP receipt is silent) and the source puts that pause
 * within the three straight-line instructions before it.
 */
// mtr1: BattleScript_EffectMetronome is `attackstring; pause B_WAIT_TIME_SHORT; attackanimation`: the Metronome animation starts one pause (32 rows) after the print, not on it.
const METRONOME_SCRIPT = "BattleScript_EffectMetronome";
const METRONOME_USED_PAUSE_HOLD_ROWS = 25;
const STAT_DOWN_PRINT_LABEL = "BattleScript_StatDownPrintString";
const STAT_UP_PRINT_LABEL = "BattleScript_StatUpPrintString";
function sourcePauseUsedMoveHoldFrames(
  events: readonly BattleKernelSemanticEvent[],
  usedIndex: number,
  sceneOn = false,
): number | null {
  const used = events[usedIndex]!.provenance?.instructionExecution;
  if (used === undefined) return null;
  if (sceneOn && events[usedIndex]!.provenance?.sourceLabel === METRONOME_SCRIPT) return METRONOME_USED_PAUSE_HOLD_ROWS;
  let execution = used;
  for (let index = usedIndex + 1; index < events.length; index += 1) {
    const candidate = events[index]!;
    const next = candidate.provenance?.instructionExecution;
    if (next === undefined || next < execution) return null;
    execution = next;
    if (candidate.payload.kind === "set-battler-pp-data" || candidate.payload.kind === "stat-stage-change") continue;
    if (candidate.payload.kind !== "message") return null;
    const programCounter = candidate.provenance!.programCounter;
    // chg2 (s3738 Aerial Ace -39 / -79): a stat change that cannot happen (BattleScript_EffectStatDown: `pause B_WAIT_TIME_SHORT; goto BattleScript_StatDownPrintString`) reaches
    // its print through a goto, which the straight-line look-back below stops at; a print at that label with no animation receipt before it is the pause path (ROM: used print
    // -> "won't go lower" print 61 rows, the pause's 32 + 6 dispatch steps after the 23-row print).
    // lsd2: BattleScript_EffectStatUpAfterAtkCanceler's wont-increase branch is the same `pause B_WAIT_TIME_SHORT; goto BattleScript_StatUpPrintString`.
    if (candidate.provenance?.sourceLabel === STAT_DOWN_PRINT_LABEL || candidate.provenance?.sourceLabel === STAT_UP_PRINT_LABEL) return next - used + 1;
    for (let back = 1; back <= 3 && programCounter - back >= 0; back += 1) {
      const instruction = BATTLE_SCRIPT_PROGRAM.instructions[programCounter - back];
      if (
        instruction === undefined
        || instruction.opcodeName === "B_SCR_OP_GOTO"
        || instruction.opcodeName === "B_SCR_OP_END"
        || instruction.opcodeName === "B_SCR_OP_RETURN"
      ) return null;
      if (
        instruction.opcodeName === "B_SCR_OP_PAUSE"
        && (instruction.operands[0]?.expression === "B_WAIT_TIME_SHORT" || instruction.operands[0]?.expression === "B_WAIT_TIME_LONG")
      ) return next - used + 1;
      // fix122 (aud118 DEFECT B): a ROM-proven attackanimation reached with no
      // receipt took Cmd_attackanimation's MOVE_RESULT_NO_EFFECT branch, which
      // pushes BattleScript_Pausex20 in BOTH scenes (battle_script_commands.c:
      // 1793-1797): the failed set* / protect-like / stockpile / setseeded print.
      if (noEffectAttackanimationHoldPcs().has(programCounter - back)) return next - used + 1;
    }
    // eqk1 (s1914 seg21, labs eqk1-eq-imm / eqk1-tackle-imm): a damaging move's `resultmessage` ("It doesn't affect X!") reached with no
    // animation receipt took the same NO_EFFECT branch (Pausex20 in both scenes) at the `attackanimation` 9 instructions back, behind
    // waitanimation .. datahpupdate .. critmessage .. waitmessage that run without a receipt: the print comes one row per execution later.
    // cfs1 (s8108 d41 / d44 / d50, labs cfs1-digconf-levitate-{on,off}): Levitate / Wonder Guard's miss print (MOVE_RESULT_MISSED, also in
    // MOVE_RESULT_NO_EFFECT) reaches the same Pausex20: used print -> "makes Ground moves miss" 69 rows (Dig unleash, ROM 1061 -> 1130), as ITDOESNTAFFECT.
    if (
      candidate.provenance!.opcodeName === "B_SCR_OP_RESULTMESSAGE"
      && (candidate.payload.messageId === "STRINGID_ITDOESNTAFFECT"
        || candidate.payload.messageId === "STRINGID_PKMNMAKESGROUNDMISS"
        || candidate.payload.messageId === "STRINGID_AVOIDEDDAMAGE")
    ) {
      // bbk1: BattleScript_BrickBreakDoHit's resultmessage is 13 instructions after its attackanimation (s3762 d24: a Brick Break on a Ghost, labs bbk1-bb-ghost-*).
      for (let back = 1; back <= 13 && programCounter - back >= 0; back += 1) {
        const opcode = BATTLE_SCRIPT_PROGRAM.instructions[programCounter - back]?.opcodeName;
        if (opcode === "B_SCR_OP_ATTACKANIMATION") return next - used + 1;
        if (opcode === undefined || opcode === "B_SCR_OP_GOTO" || opcode === "B_SCR_OP_END" || opcode === "B_SCR_OP_RETURN") break;
      }
    }
    return null;
  }
  return null;
}
/**
 * pau2 (docs/pau1-script-pauses.md "pau2"): the script labels whose print has NO "X used Y!" anchor (an end-of-turn script
 * started by BattleScriptExecute), so sourcePauseUsedMoveHoldFrames can never see their pre-print `pause`. Each is a ROM-measured
 * label: BattleScript_SafeguardEnds = `pause B_WAIT_TIME_SHORT` 32 rows, then the print (psn4, docs/aud249-general-anim-sounds.md,
 * seeds 3738 / 499 ROM replays). The switch-in ability prints (Drizzle, Trace, Sand Stream, Drought, Intimidate) sit behind the
 * ability pop-up and are unmeasured, so they are not listed.
 * msg2: BattleScript_WishButFullHp (battle_scripts_1.s:3601-3606: WISH print, `waitmessage B_WAIT_TIME_LONG`, `pause
 * B_WAIT_TIME_SHORT`, then "X's HP is full!"), an end-turn script too: its pause was not presented (the HP-full print came 66 rows
 * after the wish print's last glyph; the ROM's comes 100 rows after, fcm1 catcher, 7 / 7 rounds in both scenes).
 */
export const ANCHORLESS_PRE_PRINT_PAUSE_LABELS = Object.freeze(["BattleScript_SafeguardEnds", "BattleScript_WishButFullHp"] as const);
/**
 * pau3: ROM-measured frames the end-turn script start adds before its pause (SafeguardEnds: the print is 10 frames later than the pause
 * alone, Scene OFF and ON, pau3-safeguard-{off,on}). msg2: WishButFullHp's pause follows the previous print's own wait inside the
 * same script, so only the pause and printstring rows are added: 32 + 2 = 34 (the 100 - 66 rows above).
 */
const ANCHORLESS_PRE_PRINT_LEAD_FRAMES: Readonly<Record<string, number>> = Object.freeze({
  BattleScript_SafeguardEnds: 10,
  BattleScript_WishButFullHp: 2,
});
// hic9's WishButFullHp-after-stat-drop lead (labs hic9-wishcharm-{on,off}) is pz1's end-turn print lead for BattleScript_WishButFullHp (END_TURN_PRINT_PREVIOUS_SCRIPTS): one rule, not two.
/**
 * hic9 (ROM lab hic9-curse-plr-{on,off}, T2Q s8373 d16 / d20 / d23): Curse's clamped stat ("Attack won't go higher!", `BattleScript_CurseTryAttack` / `CurseTryDefense`: `setstatchanger; statbuffchange ...|ALLOW_PTR; printfromtable`
 * run with no stat banner) puts the print 4 rows after the previous print's wait (ROM Speed print 7184 -> Attack 7272 -> Defense 7372, 88 / 100), the engine 4 rows short each (84 / 96). Both scenes.
 */
export const CURSE_CLAMPED_STAT_PRINT_LEAD_FRAMES = 4;
function curseClampedStatPrintLead(events: readonly BattleKernelSemanticEvent[], index: number): number | null {
  const previous = index > 0 ? events[index - 1]! : null;
  return previous !== null && previous.payload.kind === "stat-stage-change" && previous.payload.from === previous.payload.to
    && (previous.provenance?.sourceLabel === "BattleScript_CurseTryAttack" || previous.provenance?.sourceLabel === "BattleScript_CurseTryDefense")
    ? CURSE_CLAMPED_STAT_PRINT_LEAD_FRAMES : null;
}
const WAIT_TIME_FRAMES: Readonly<Record<string, number>> = Object.freeze({ B_WAIT_TIME_SHORT: 32, B_WAIT_TIME_LONG: 64 });
/** The source `pause`'s length when the print at `messageIndex` is the first print of a listed anchor-less script; else null. */
export function anchorlessPrePrintPauseFrames(event: BattleKernelSemanticEvent): number | null {
  const provenance = event.provenance;
  if (provenance === undefined || provenance.programCounter < 1) return null;
  if (!(ANCHORLESS_PRE_PRINT_PAUSE_LABELS as readonly string[]).includes(provenance.sourceLabel)) return null;
  const instruction = BATTLE_SCRIPT_PROGRAM.instructions[provenance.programCounter - 1];
  if (instruction?.opcodeName !== "B_SCR_OP_PAUSE") return null;
  const pause = WAIT_TIME_FRAMES[instruction.operands[0]?.expression ?? ""];
  return pause === undefined ? null : pause + (ANCHORLESS_PRE_PRINT_LEAD_FRAMES[provenance.sourceLabel] ?? 0);
}
/**
 * fsl1 (ROM labs fsl1-fs-psn-pl-s2, fsl1-fs-nop-pl-s4 / s10, eti2-fs-psn-{pl,fo}, both scenes): a delayed Future Sight / Doom Desire that misses (`BattleScript_MonTookFutureAttack`: printstring, waitmessage
 * B_WAIT_TIME_LONG, `accuracycheck BattleScript_FutureAttackMiss`) reaches `BattleScript_FutureAttackMiss`: `pause B_WAIT_TIME_SHORT; setbyte; orbyte; resultmessage` ("But it failed!"). The engine printed it
 * straight after the first print's hold; the ROM's glyph is 38 rows later (took-attack print 3692 -> 3834 against the engine's 3682 -> 3786): the pause's 32 + 6 script rows (the accuracycheck's jump, the pause,
 * setbyte, orbyte, resultmessage and the print's first glyph). Null for any other print.
 */
const FUTURE_ATTACK_MISS_SCRIPT = "BattleScript_FutureAttackMiss";
const FUTURE_ATTACK_MISS_PAUSE_TAIL_ROWS = 6;
export function futureAttackMissPauseFrames(event: BattleKernelSemanticEvent): number | null {
  const provenance = event.provenance;
  if (provenance === undefined || provenance.sourceLabel !== FUTURE_ATTACK_MISS_SCRIPT || provenance.opcodeName !== "B_SCR_OP_RESULTMESSAGE") return null;
  for (let back = 1; back <= 3 && provenance.programCounter - back >= 0; back += 1) {
    const instruction = BATTLE_SCRIPT_PROGRAM.instructions[provenance.programCounter - back];
    if (instruction?.opcodeName !== "B_SCR_OP_PAUSE") continue;
    const pause = WAIT_TIME_FRAMES[instruction.operands[0]?.expression ?? ""];
    return pause === undefined ? null : pause + FUTURE_ATTACK_MISS_PAUSE_TAIL_ROWS;
  }
  return null;
}
/**
 * hie1: the executions the interpreter spent on the way to `events[index]` and the lead the controller adds. A restart (the event's
 * execution is below the one before it, or it is the first event) counts from execution 0 and leads by the restart lead; a
 * continuation counts from the previous event and leads by the continue lead.
 */
function heldItemEffectExecutionsAndLead(
  events: readonly BattleKernelSemanticEvent[],
  index: number,
): { executions: number; lead: number } {
  const execution = instructionExecutionOf(events[index]!);
  const previous = index === 0 ? null : events[index - 1]!.provenance?.instructionExecution ?? null;
  return previous === null || execution < previous
    ? { executions: execution, lead: HELD_ITEM_EFFECT_RESTART_LEAD_FRAMES }
    : { executions: execution - previous, lead: HELD_ITEM_EFFECT_CONTINUE_LEAD_FRAMES };
}
/**
 * hie5 (ROM labs hie5-{yawn,curse,swordsdance}-foe-on): an item script that restarts after a move script whose last print is followed by MoveEnd
 * (`printstring`, `waitmessage`, T more script rows, MoveEnd; Yawn / Curse / Swords Dance T = 1, Recoil T = 3) starts its animation at MoveEnd + 11 rows,
 * so the controller lead is HELD_ITEM_EFFECT_AFTER_PRINT_LEAD_FRAMES + T (the engine's command starts 2 frames after the print's wait ends). The 15-row
 * restart lead fitted a hit's tail (hp update, no print). T is the kernel's execution count from the print to MoveEnd less the waitmessage's frames + 2.
 * Null when the event before the animation is not a print followed by MoveEnd receipts. Scene ON only (the caller).
 */
export const HELD_ITEM_EFFECT_AFTER_PRINT_LEAD_FRAMES = 9;
/**
 * sac2 (ROM labs sac2-berry-{persim,lum}-confuseray-foe-on, T2X s3686 d5): a cure berry's `BattleScript_BerryCure*Ret` reaches its `playanimation` row at MoveEnd + 5 (ROM s3686 MoveEnd+0x0 4692 -> `BerryCureChosenStatusRet+0x7` 4697;
 * lab 903 -> 908), where Leftovers' `ItemHealHP_End2` / `_Ret` chain is MoveEnd + 11 (914): the berry's whole chain (SE 152 x3, 228, 102, the item print) is 6 rows earlier.
 */
export const HELD_ITEM_EFFECT_BERRY_CURE_AFTER_PRINT_EARLY_ROWS = 6;
/**
 * psn4 (ROM labs psn2-{lum,pecha,fang-pecha}-on, cbr1 labs cbr1-*-on: Burn / Paralysis / Poison / Toxic / Will-O-Wisp / Thunder Wave): after the cure berry that follows a status application (the chain starts early, its SEs and print exact)
 * the next action's used print / first SE sit 2 rows later than the generic cure -> used-print rows (lum: print 805 -> icon 917 -> used print 930 / SE 238 at 1000, the engine 928 / 998).
 */
export const BERRY_CURE_AFTER_POISON_PRINT_NEXT_ACTION_ROWS = 2;
/**
 * psn4 (ROM labs psn2-{lum,pecha,fang-pecha}-off, Scene OFF): the same cure berry's `playanimation` Pausex20 ends 3 rows before the executions formula's (cure print ROM 417 vs the engine 420) and
 * its `updatestatusicon` -> next used print holds the Scene ON rows (13 = 1 + 1 + ACTION_TRANSITION_ROWS + u 3 + 2; ROM icon 531 -> print 542, the engine 1 row -> 533).
 */
export const BERRY_CURE_AFTER_POISON_PRINT_OFF_PAUSE_EARLY_ROWS = 3;
/**
 * ofs1 (ROM labs cbr1-*-off, Scene OFF): the berry's `playanimation` Pausex20 ends 3 rows early after a secondary Poison / Burn / Paralysis / Will-O-Wisp (psn4; the interpreter's executions between the status icon and the berry's animation are 42 in OFF)
 * and one row early after Toxic (44 executions; ROM print +2 vs the constant 3): early rows = 3 - (executions - 42), where the next action's used print follows the cure (the labs' shape);
 * any other print after the cure (T2V s5090: Toxic + Lum, then the weather line, exact at 3) keeps psn4's 3 after Poison / Toxic and 0 after Burn / Paralysis until it has its own lab.
 */
export const BERRY_CURE_OFF_SECONDARY_ICON_EXECUTIONS = 42;
function berryCureNextIsUsedPrint(events: readonly BattleKernelSemanticEvent[], animationIndex: number): boolean {
  let icon = animationIndex + 1;
  while (events[icon] !== undefined && events[icon]!.payload.kind !== "status-icon-update") icon += 1;
  let next = icon + 1;
  while (events[next]?.payload.kind === "set-battler-item") next += 1;
  const event = events[next];
  return event !== undefined && event.payload.kind === "message" && event.payload.messageId === "STRINGID_USEDMOVE";
}
function berryCureOffPauseEarlyRows(events: readonly BattleKernelSemanticEvent[], animationIndex: number): number {
  const executions = berryCureNextIsUsedPrint(events, animationIndex) ? berryCureAfterStatusIconExecutions(events, animationIndex) : null;
  if (executions === null) return poisonPrintBeforeBerry(events, animationIndex) ? BERRY_CURE_AFTER_POISON_PRINT_OFF_PAUSE_EARLY_ROWS : 0;
  return Math.max(0, BERRY_CURE_AFTER_POISON_PRINT_OFF_PAUSE_EARLY_ROWS - (executions - BERRY_CURE_OFF_SECONDARY_ICON_EXECUTIONS));
}
function poisonPrintBeforeBerry(events: readonly BattleKernelSemanticEvent[], animationIndex: number): boolean {
  for (let back = animationIndex - 1; back >= 0 && back >= animationIndex - 8; back -= 1) {
    if (events[back]!.payload.kind === "message") {
      const label = events[back]!.provenance?.sourceLabel;
      return label === "BattleScript_MoveEffectPoison" || label === "BattleScript_MoveEffectToxic";
    }
  }
  return false;
}
/** eti2 (ROM labs eti2-cr-berry-{seed,drain}-off): the Persim cure after Confuse Ray's print, Scene OFF: its Pausex20 ends 3 rows before the executions formula's (ROM print 235 / 1719, the engine 238 / 1722), as psn4's poison case. */
const BERRY_CURE_AFTER_CONFUSION_PRINT_OFF_PAUSE_EARLY_ROWS = 3;
function confusionPrintBefore(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  for (let back = index - 1; back >= 0 && back >= index - 8; back -= 1) {
    if (events[back]!.payload.kind === "message") return events[back]!.provenance?.sourceLabel === MOVE_EFFECT_CONFUSION_SCRIPT;
  }
  return false;
}
function poisonSecondaryPrintBefore(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  for (let back = index - 1; back >= 0 && back >= index - 8; back -= 1) {
    const label = events[back]!.provenance?.sourceLabel;
    if (events[back]!.payload.kind === "message") return label !== undefined && STATUS_ICON_CURE_BERRY_MOVE_EFFECT_SCRIPTS.has(label);
  }
  return false;
}
const CONFUSION_CURE_BERRY_SCRIPTS: ReadonlySet<string> = new Set(["BattleScript_BerryCureConfusionRet", "BattleScript_BerryCureChosenStatusRet"]);
const POISON_PRINT_CURE_BERRY_SCRIPTS: ReadonlySet<string> = new Set([
  "BattleScript_BerryCurePsnRet", "BattleScript_BerryCureBrnRet", "BattleScript_BerryCureParRet", "BattleScript_BerryCureChosenStatusRet",
]);
/**
 * cbr1 (ROM labs cbr1-{flame-rawst,flame-lum,bslam-cheri,bslam-lum,tw-cheri,tw-lum,tox-pecha,wow-rawst}[-f]-on; T2T s6096 d7, T2U s2142 d4 / s1532 d2 / s733 d24): a cure berry that fires right after a status application
 * (`BattleScript_UpdateEffectStatusIconRet`'s `updatestatusicon`) reaches its `playanimation` row (`BerryCure*Ret+0x7`) E + 2 rows after the icon's row, E = the interpreter's executions between the two:
 * a secondary Burn / Paralysis / Poison or Will-O-Wisp E = 8 (10 rows), Thunder Wave / Toxic E = 10 (12 rows); the generic restart lead put every SE of the chain (152 x3, 228, 102) 12 - E rows late
 * (+4 / +2; psn2's secondary Poison fitted the 4 as a constant, which left primary Toxic -2). Null when the berry is not that shape; Sleep (`MoveEffectSleep`, T2Z s5877 d2: Lum after Spore, E = 8 but the ROM chain is only 1 row early) keeps the generic lead until it has its own lab.
 */
export const BERRY_CURE_AFTER_STATUS_ICON_ROWS = 12;
const STATUS_ICON_CURE_BERRY_SCRIPTS: ReadonlySet<string> = new Set([
  "BattleScript_BerryCurePsnRet", "BattleScript_BerryCureBrnRet", "BattleScript_BerryCureParRet", "BattleScript_BerryCureFrzRet", "BattleScript_BerryCureChosenStatusRet",
]);
const STATUS_ICON_CURE_BERRY_MOVE_EFFECT_SCRIPTS: ReadonlySet<string> = new Set([
  "BattleScript_MoveEffectBurn", "BattleScript_MoveEffectParalysis", "BattleScript_MoveEffectPoison", "BattleScript_MoveEffectToxic",
]);
function berryCureAfterStatusIconExecutions(events: readonly BattleKernelSemanticEvent[], animationIndex: number): number | null {
  const animation = events[animationIndex];
  const execution = animation?.provenance?.instructionExecution;
  if (animation === undefined || execution === undefined || !STATUS_ICON_CURE_BERRY_SCRIPTS.has(animation.provenance?.sourceLabel ?? "")) return null;
  for (let back = animationIndex - 1; back >= 0 && back >= animationIndex - 6; back -= 1) {
    const event = events[back]!;
    if (event.payload.kind === "message") return null;
    if (event.payload.kind !== "status-icon-update") continue;
    const icon = event.provenance?.instructionExecution;
    if (event.provenance?.sourceLabel !== "BattleScript_UpdateEffectStatusIconRet" || icon === undefined || execution <= icon) return null;
    for (let message = back - 1; message >= 0 && message >= back - 4; message -= 1) {
      if (events[message]!.payload.kind === "message") return STATUS_ICON_CURE_BERRY_MOVE_EFFECT_SCRIPTS.has(events[message]!.provenance?.sourceLabel ?? "") ? execution - icon : null;
    }
    return null;
  }
  return null;
}
/** ofr1 (ROM labs hyp1-{spw,hyp}-{chesto,lum}[-f]-off, Scene OFF): the Chesto / Lum cure after a primary sleep move prints 2 rows before the generic hold's (ROM glyph 232 / 236 / 236, the engine 234 / 238 / 238; the chain after a Chesto keeps the same +2, a Lum's icon -> next print takes the Chesto's 12 rows and its print the extra hold row). */
const BERRY_CURE_AFTER_SLEEP_OFF_PAUSE_EARLY_ROWS = 2;
const BERRY_CURE_CHOSEN_STATUS_SCRIPT = "BattleScript_BerryCureChosenStatusRet";
/**
 * rcb2 (ROM labs ceh1-restchesto-ib-player-on, rcb1-restchesto-{bs,eq}-player-on, tnm1-rest-chesto-{player,opponent}-on, Scene OFF; all five: Rest heal print 1240 -> Chesto print 1367 = 127 rows, the engine 132):
 * Rest's heal print (`BattleScript_PresentHealTarget+0x12`) ends its wait on `goto BattleScript_MoveEnd` (+0x15, row 1327); the ROM then spends MoveEnd+0x0, MoveEnd+0x6 (two rows: the cure's status write is the second)
 * and `BattleScript_BerryCureSlpRet+0x0` (`playanimation` -> BattleScript_Pausex20, 32 rows, `return`) before the cure print's `printstring` (row 1365; glyph +2). The kernel counts the status write -> print rows (35, the status
 * command) but the engine's `sprite-visibility` command (1) plus the controller lead (9) in front of that print are the generic continuation's: the ROM has 3 + 2 rows there, so the cure print is 10 - 5 = 5 rows early
 * of the generic chain. The sleep move's Chesto (hyp1, `berryCureAfterSleepIconExecutions`) has its own 2.
 */
const BERRY_CURE_SLP_AFTER_REST_HEAL_OFF_PAUSE_EARLY_ROWS = 5;
function berryCureSlpAfterRestHealPrint(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  if (events[index]!.provenance?.sourceLabel !== "BattleScript_BerryCureSlpRet") return false;
  let print = index - 1;
  while (print >= 0 && events[print]!.payload.kind !== "message") print -= 1;
  return print >= 0 && events[print]!.provenance?.sourceLabel === "BattleScript_PresentHealTarget" && events.slice(print + 1, index).some((event) => event.payload.kind === "set-battler-status-data");
}
const SLEEP_BERRY_CURE_SCRIPTS: ReadonlySet<string> = new Set(["BattleScript_BerryCureSlpRet", "BattleScript_BerryCureChosenStatusRet"]);
/** hyp1: the interpreter's executions from a primary sleep move's status icon (`MoveEffectSleep` + `UpdateEffectStatusIconRet`) to a Chesto / Lum cure berry's animation, null when the berry is not that shape. */
function berryCureAfterSleepIconExecutions(events: readonly BattleKernelSemanticEvent[], animationIndex: number): number | null {
  const animation = events[animationIndex];
  const execution = animation?.provenance?.instructionExecution;
  if (animation === undefined || execution === undefined || !SLEEP_BERRY_CURE_SCRIPTS.has(animation.provenance?.sourceLabel ?? "")) return null;
  for (let back = animationIndex - 1; back >= 0 && back >= animationIndex - 6; back -= 1) {
    const event = events[back]!;
    if (event.payload.kind === "message") return null;
    if (event.payload.kind !== "status-icon-update") continue;
    const icon = event.provenance?.instructionExecution;
    if (event.provenance?.sourceLabel !== "BattleScript_UpdateEffectStatusIconRet" || icon === undefined || execution <= icon) return null;
    for (let message = back - 1; message >= 0 && message >= back - 4; message -= 1) {
      if (events[message]!.payload.kind === "message") return events[message]!.provenance?.sourceLabel === "BattleScript_MoveEffectSleep" ? execution - icon : null;
    }
    return null;
  }
  return null;
}
/** frz2 (T2R s5387 d22 ON): a held-item effect that restarts right after a freeze secondary's status icon (MoveEnd + 0, `ItemHealHP_Ret+0x7` 9 rows after the icon's row) was fitted while the chain before it ran 4 rows early; with the freeze chain on the ROM's rows its SEs are 4 late. */
export const HELD_ITEM_EFFECT_AFTER_FREEZE_ICON_EARLY_ROWS = 4;
export function heldItemEffectAfterFreezeIconEarlyRows(events: readonly BattleKernelSemanticEvent[], index: number): number {
  let icon = index - 1;
  while (icon >= 0 && events[icon]!.payload.kind === "set-battler-sprite-visibility") icon -= 1;
  if (icon < 1 || events[icon]!.payload.kind !== "status-icon-update" || events[icon]!.provenance?.sourceLabel !== "BattleScript_UpdateEffectStatusIconRet") return 0;
  for (let message = icon - 1; message >= 0 && message >= icon - 4; message -= 1) {
    if (events[message]!.payload.kind === "message") return events[message]!.provenance?.sourceLabel === FREEZE_SECONDARY_SCRIPT ? HELD_ITEM_EFFECT_AFTER_FREEZE_ICON_EARLY_ROWS : 0;
  }
  return 0;
}
export function berryCureAfterStatusIconEarlyRows(events: readonly BattleKernelSemanticEvent[], animationIndex: number): number {
  const executions = berryCureAfterStatusIconExecutions(events, animationIndex);
  return executions === null ? 0 : Math.max(0, BERRY_CURE_AFTER_STATUS_ICON_ROWS - executions);
}
function berryCureAfterConfusePrintRows(events: readonly BattleKernelSemanticEvent[], index: number, print: number): number {
  return CONFUSION_CURE_BERRY_SCRIPTS.has(events[index]!.provenance?.sourceLabel ?? "") && events[print]!.provenance?.sourceLabel === MOVE_EFFECT_CONFUSION_SCRIPT
    ? HELD_ITEM_EFFECT_BERRY_CURE_AFTER_PRINT_EARLY_ROWS : 0;
}
// ark1 (labs ark1-eqleft-on, T2Y s3887 d40-42 / s9709 d11): a hit-all loop ends on printstring EMPTYSTRING3 + waitmessage 1 then its own MoveEnd; the item heal that follows starts 3 rows earlier than the named-wait formula gives.
const HELD_ITEM_AFTER_EMPTY_BOX_ROWS = 3;
function heldItemEffectAfterPrintLead(events: readonly BattleKernelSemanticEvent[], index: number, undergroundMissTail = false): number | null {
  let print = index - 1;
  while (print >= 0 && (events[print]!.provenance?.sourceLabel === "BattleScript_MoveEnd" || (undergroundMissTail && isUndergroundMissSpriteReceipt(events[print]!)))) print -= 1;
  const ownMoveEnd = print >= 0 && print === index - 1 && events[print]!.provenance?.opcodeName === "B_SCR_OP_MOVEEND" ? events[print]!.provenance!.sourceLabel : undefined;
  if (ownMoveEnd !== undefined) {
    while (print >= 0 && events[print]!.provenance?.sourceLabel === ownMoveEnd && events[print]!.provenance?.opcodeName === "B_SCR_OP_MOVEEND") print -= 1;
    if (print >= 0 && events[print]!.provenance?.sourceLabel !== ownMoveEnd) return null;
  }
  if (print < 0 || print === index - 1 || events[print]!.payload.kind !== "message") return null;
  const programCounter = events[print]!.provenance?.programCounter;
  const printExecution = events[print]!.provenance?.instructionExecution;
  const moveEndExecution = events[print + 1]!.provenance?.instructionExecution;
  if (programCounter === undefined || printExecution === undefined || moveEndExecution === undefined) return null;
  const wait = BATTLE_SCRIPT_PROGRAM.instructions[programCounter + 1];
  if (wait?.opcodeName !== "B_SCR_OP_WAITMESSAGE") return null;
  const waitOperand = wait.operands[0]?.expression ?? "";
  const waitFrames = WAIT_TIME_FRAMES[waitOperand] ?? (/^\d+$/.test(waitOperand) ? Number(waitOperand) + HELD_ITEM_AFTER_EMPTY_BOX_ROWS : undefined);
  if (waitFrames === undefined) return null;
  return HELD_ITEM_EFFECT_AFTER_PRINT_LEAD_FRAMES + moveEndExecution - printExecution - waitFrames - 2 - confuseResultMessageTailRows(events, print) - berryCureAfterConfusePrintRows(events, index, print);
}
/**
 * hih1 (T2 ON s1415 d1, ROM probe t2k12 pd/p/on/1415-d1): an end-turn item script that restarts right after `BattleScript_BerryCure*Ret`'s `updatestatusicon` (the engine's
 * `status-icon` command, 12 rows) reaches `BattleScript_ItemHealHP_Ret+0x7` 8 rows after the icon's row (ROM `BerryCureSlpRet+0xf` 1379 -> `BerryCureSlpEnd2+0x5` 1382 ->
 * `ItemHealHP_End2+0x0` 1385 -> `_Ret+0x0` 1386 -> `_Ret+0x7` 1387), 4 rows before the icon command ends: the 15-row restart lead put every SE of the chain +19 late.
 * The command's lead is the 8 rows less the icon command's own rows (-4). Scene ON only (the caller).
 */
export const HELD_ITEM_EFFECT_AFTER_BERRY_CURE_ICON_ROWS = 8;
/** tsb1 (lab tsb1-lpt-s8-on, T2V s5090 d9): a cure berry called from a move's MoveEnd returns into MoveEnd (+0x6, +0x9 x5) before End2, so the next item heal's `_Ret+0x7` is 12 rows after the icon row (ROM BerryCureChosenStatusRet+0xf 2458 -> ItemHealHP_Ret+0x7 2470), not the end-turn path's 8. */
export const HELD_ITEM_EFFECT_AFTER_MOVE_END_BERRY_CURE_ICON_ROWS = 12;
/**
 * hic6 (labs hic6-{burn,psn}-{plr,foe}-on; T2M s4742 d35 Will-O-Wisp, T2N s403 d18 Sludge Bomb, +3 late): an end-turn item heal that follows a burn / poison move's `UpdateEffectStatusIconRet`
 * reaches `ItemHealHP_Ret+0x7` 16 rows after the icon's row (icon -> `MoveEnd+0` 5 -> `ItemHealHP_End2+0` 14 -> `_Ret+0x0` -> `_Ret+0x7`), the 15-row restart lead gave 19. Toxic's primary script
 * (`EffectToxic`) runs 2 more rows before its MoveEnd, so its lead is 14. Scene ON only (the caller).
 * hic9 (lab hic9-para-plr-on; T2G s5663 d40, s9420 d6, +3 late): the paralysis secondary effect (`BattleScript_MoveEffectParalysis` -> `UpdateEffectStatusIconRet`) has the same tail
 * (ROM icon 871 -> `MoveEnd+0` 876 -> `ItemHealHP_End2+0` 885 -> `_Ret+0x7` 887, SE 152 895), so it takes the burn / poison lead.
 */
export const HELD_ITEM_EFFECT_AFTER_BURN_POISON_ICON_LEAD_FRAMES = 12;
export const HELD_ITEM_EFFECT_AFTER_TOXIC_ICON_LEAD_FRAMES = 14;
/**
 * hic9 (T2O s9300 d7, T2J s4649 d0, +6 late; the hic8 Left): a White Herb restore (`BattleScript_WhiteHerbRet`'s `removeitem`, `return` into `MoveEnd+0x6`) on the turn's last move is followed by the end-turn
 * stat berry / Sitrus (ENDTURN_ITEMS1, `ItemBattleEffects(ITEMEFFECT_NORMAL)`; `BerryStatRaiseEnd2+0x7` / `ItemHealHP_RemoveItem+0x7`) 7 rows after `MoveEnd+0x6`, so its SE 152 is 15 rows after `MoveEnd+0x6`
 * (ROM 1362 -> 1377, 1256 -> 1271), 8 rows after the engine's command (the wait end + 64), not the restart lead's 15. Scene ON only (the caller).
 */
export const HELD_ITEM_EFFECT_AFTER_WHITE_HERB_ITEM_LEAD_FRAMES = 8;
function heldItemEffectAfterWhiteHerbItemLead(events: readonly BattleKernelSemanticEvent[], index: number): number | null {
  const previous = index > 0 ? events[index - 1]! : null;
  return previous !== null && previous.payload.kind === "set-battler-item" && previous.provenance?.sourceLabel === "BattleScript_WhiteHerbRet"
    ? HELD_ITEM_EFFECT_AFTER_WHITE_HERB_ITEM_LEAD_FRAMES : null;
}
function heldItemEffectAfterBurnPoisonIconLead(events: readonly BattleKernelSemanticEvent[], index: number): number | null {
  let icon = index - 1;
  while (icon >= 0 && events[icon]!.payload.kind === "set-battler-sprite-visibility") icon -= 1;
  if (icon < 1 || events[icon]!.payload.kind !== "status-icon-update" || events[icon]!.provenance?.sourceLabel !== "BattleScript_UpdateEffectStatusIconRet") return null;
  for (let message = icon - 1; message >= 0 && message >= icon - 4; message -= 1) {
    if (events[message]!.payload.kind !== "message") continue;
    const label = events[message]!.provenance?.sourceLabel;
    if (label === "BattleScript_MoveEffectBurn" || label === "BattleScript_MoveEffectPoison" || label === "BattleScript_MoveEffectParalysis") return HELD_ITEM_EFFECT_AFTER_BURN_POISON_ICON_LEAD_FRAMES;
    return label === "BattleScript_MoveEffectToxic" ? HELD_ITEM_EFFECT_AFTER_TOXIC_ICON_LEAD_FRAMES : null;
  }
  return null;
}
function heldItemEffectAfterStatusIconLead(
  events: readonly BattleKernelSemanticEvent[], index: number, previous: BattleResolutionPresentationCommand | undefined,
): number | null {
  const label = index > 0 ? events[index - 1]!.provenance?.sourceLabel : undefined;
  if (previous?.type !== "status-icon" || label === undefined || !label.startsWith("BattleScript_BerryCure") || !label.endsWith("Ret")) return null;
  let cure = index - 1;
  while (cure >= 0 && events[cure]!.provenance?.sourceLabel === label) cure -= 1;
  const rows = cure >= 0 && events[cure]!.provenance?.sourceLabel === "BattleScript_MoveEnd"
    ? HELD_ITEM_EFFECT_AFTER_MOVE_END_BERRY_CURE_ICON_ROWS : HELD_ITEM_EFFECT_AFTER_BERRY_CURE_ICON_ROWS;
  return rows - previous.timing.minimumFrames;
}
/**
 * hih1 (T2 ON s648 d6, ROM probe t2k12 pg/p/on/648-d6): an item script that restarts after an end-turn print whose script runs `printstring`, `waitmessage` and then only
 * instructions that never wait (`tryfaintmon`) up to `end2` (`BattleScript_LeechSeedTurnPrintAndUpdateHp`) reaches `ItemHealHP_Ret+0x7` 7 rows after the wait ends: `end2`
 * returns to the end-turn loop (ROM `+0x12 ex0` 757 + the 64-row wait = 821 -> `ItemHealHP_End2+0x0` 826 -> `_Ret+0x0` 827 -> `_Ret+0x7` 828); the engine's command starts 2 rows
 * after the wait (823), so the lead is 5, not 15 (every SE of the chain +10). A script that reaches MoveEnd first (hie5, `heldItemEffectAfterPrintLead`) is not this shape.
 * Scene ON only (the caller).
 */
export const HELD_ITEM_EFFECT_AFTER_END2_PRINT_LEAD_FRAMES = 5;
// ark1 (T2X s4037 d33, after the Scene ON Speed Boost chain above): the stat berry that follows the Speed Boost print starts 12 rows earlier than the restart lead gives (ROM SE 152 650, engine 662).
const HELD_ITEM_EFFECT_AFTER_SPEED_BOOST_PRINT_EARLY_ROWS = 12;
function heldItemEffectAfterEnd2PrintLead(events: readonly BattleKernelSemanticEvent[], index: number): number | null {
  const print = index > 0 ? events[index - 1]! : null;
  if (print === null || print.payload.kind !== "message" || print.provenance === undefined) return null;
  const instructions = BATTLE_SCRIPT_PROGRAM.instructions;
  const wait = instructions[print.provenance.programCounter + 1];
  if (wait?.opcodeName !== "B_SCR_OP_WAITMESSAGE") return null;
  let at = print.provenance.programCounter + 2;
  while (instructions[at]?.opcodeName === "B_SCR_OP_TRYFAINTMON") at += 1;
  return instructions[at]?.opcodeName === "B_SCR_OP_END2" ? HELD_ITEM_EFFECT_AFTER_END2_PRINT_LEAD_FRAMES : null;
}
/**
 * hic1 (ROM probes t2k23 T2S s372 d13 / d17 / d21 / d22 -5, s372 d5 -3, T2V s5090 d7 -3): three script tails that end the visible predecessor earlier than the generic
 * 15-row hit tail (4 rows from the hp bar to MoveEnd + 11 to the exec) assumes. Scene ON only (the caller).
 * - Burn tick (`BattleScript_BurnTurnDmg` only: the Toxic / poison tick of T2T s2882 d5 is exact at 15, T2V s5090 is not, so poison is not fitted): the bar ends, `datahpupdate` +0xd, `tryfaintmon`, `checkteamslost`, `DoTurnDmgEnd: end2` (+3) -> `ItemHealHP_End2` -> `_Ret` -> `_Ret+0x7`
 *   is 10 rows after the engine's hp command ends (bar done 840 -> exec 848 in s372 d21; the engine command ends 2 rows before the ROM bar).
 * - hic9 (labs hic9-wrap-{plr,foe}-on; T2M s1698 d13, T2Q s1921 d28, +5 late): a Wrap tick (`WrapTurnDmg` -> `DoTurnDmg`) shares the Burn tick's `DoTurnDmg` -> `DoTurnDmgEnd: end2` tail, so the berry after it (`ItemHealHP_RemoveItem`) takes the same lead 10.
 * - `FaintAttacker` print (`printstring`, `waitmessage`, then `end2`-side returns): ROM `FaintAttacker+0xc` 1035 -> `ItemHealHP_End2+0x0` 1040 -> `_Ret+0x7` 1042, engine
 *   command 1033, first SE 1053 = start + 8 + 12.
 * - `RainContinuesOrEnds` stop print (`printfromtable`, `waitmessage`, `jumpifbyte` to `RainContinuesOrEndsEnd: end2`): wait end 751 -> End 752 -> `ItemHealHP_End2` 755 ->
 *   `_Ret+0x7` 757, first SE 765 = start + 8 + 6 (the same 6 as an item after the RAIN_CONTINUES animation, `HELD_ITEM_EFFECT_IDLE_CONTROLLER_EARLY_ROWS`).
 */
export const HELD_ITEM_EFFECT_AFTER_TURN_DMG_LEAD_FRAMES = 10;
export const HELD_ITEM_EFFECT_AFTER_TURN_DMG_BAR_FLOOR_ROWS = 25;
export const HELD_ITEM_EFFECT_AFTER_FAINT_ATTACKER_PRINT_LEAD_FRAMES = 12;
export const HELD_ITEM_EFFECT_AFTER_RAIN_STOP_PRINT_LEAD_FRAMES = 6;
function heldItemEffectAfterEndTurnTailLead(events: readonly BattleKernelSemanticEvent[], index: number, tickBarRows: number | null = null): number | null {
  const previous = index > 0 ? events[index - 1]! : null;
  if (previous === null) return null;
  const label = previous.provenance?.sourceLabel;
  if (previous.payload.kind === "hp-change" && label === "BattleScript_DoTurnDmg") {
    for (let at = index - 2; at >= 0 && at >= index - 5; at -= 1) {
      const sourceLabel = events[at]!.provenance?.sourceLabel;
      if (sourceLabel === "BattleScript_BurnTurnDmg" || sourceLabel === "BattleScript_WrapTurnDmg") return HELD_ITEM_EFFECT_AFTER_TURN_DMG_LEAD_FRAMES;
      if (sourceLabel === "BattleScript_PoisonTurnDmg") {
        return tickBarRows === null ? null : Math.max(HELD_ITEM_EFFECT_AFTER_TURN_DMG_LEAD_FRAMES, HELD_ITEM_EFFECT_AFTER_TURN_DMG_BAR_FLOOR_ROWS - tickBarRows);
      }
      if (sourceLabel !== "BattleScript_DoTurnDmg" && sourceLabel !== "BattleScript_DoStatusTurnDmg") return null;
    }
    return null;
  }
  if (previous.payload.kind !== "message") return null;
  if (label === "BattleScript_FaintAttacker") return HELD_ITEM_EFFECT_AFTER_FAINT_ATTACKER_PRINT_LEAD_FRAMES;
  if (label === "BattleScript_RainContinuesOrEnds") {
    const instructions = BATTLE_SCRIPT_PROGRAM.instructions;
    const pc = previous.provenance!.programCounter;
    return instructions[pc + 1]?.opcodeName === "B_SCR_OP_WAITMESSAGE" && instructions[pc + 2]?.opcodeName === "B_SCR_OP_JUMPIFBYTE" ? HELD_ITEM_EFFECT_AFTER_RAIN_STOP_PRINT_LEAD_FRAMES : null;
  }
  return null;
}
/**
 * hic2 (ROM probes t2k4 T2W s1397 d10, T2V s2746 d5-class; the weather-end prints are `printstring` / `printfromtable`, `waitmessage LONG`, `end2`, the End2 shape above): an item chain
 * after a Sunlight-faded / sandstorm- or hail-ends print is a CONTINUE chain the generic 9-row lead started 4 rows late; its `_Ret+0x7` is 5 rows after the wait like
 * `HELD_ITEM_EFFECT_AFTER_END2_PRINT_LEAD_FRAMES`. Scene ON only (the caller).
 */
export const WEATHER_END_PRINT_SCRIPTS: ReadonlySet<string> = new Set(["BattleScript_SunlightFaded", "BattleScript_SandStormHailEnds"]);
function heldItemEffectAfterWeatherEndPrintLead(events: readonly BattleKernelSemanticEvent[], index: number): number | null {
  const label = index > 0 ? events[index - 1]!.provenance?.sourceLabel : undefined;
  return label !== undefined && WEATHER_END_PRINT_SCRIPTS.has(label) ? heldItemEffectAfterEnd2PrintLead(events, index) : null;
}
/**
 * hic2 (ROM labs hic2-thrash-persim-s{1,2,3}-on, a Thrash holder's confusion cured by its own Persim / Lum Berry; T2S s6683 d5 / T2P s7640 d15 class): `BattleScript_ThrashConfuses`
 * (`chosenstatus2animation`, `printstring`, `waitmessage LONG`, `end2`) -> `BerryCureConfusionRet+0x7` is 4 rows sooner than the after-print formula gives (ROM print 1976 -> SE 152 2095 = 119 rows, engine 123): lead 6.
 */
export const HELD_ITEM_EFFECT_AFTER_THRASH_CONFUSES_LEAD_FRAMES = 6;
function heldItemEffectAfterThrashConfusesLead(events: readonly BattleKernelSemanticEvent[], index: number): number | null {
  if (!CONFUSION_CURE_BERRY_SCRIPTS.has(events[index]!.provenance?.sourceLabel ?? "")) return null;
  return index > 0 && events[index - 1]!.payload.kind === "message" && events[index - 1]!.provenance?.sourceLabel === THRASH_CONFUSES_SCRIPT ? HELD_ITEM_EFFECT_AFTER_THRASH_CONFUSES_LEAD_FRAMES : null;
}
/**
 * hic6 (ROM lab hic6-woreoff-{foe,plr}-on, Reflect's turn-5 expiry then the holder's Leftovers; T2M s4742 d6 / d34, T2O s5928 d50, s8960 d13 / d39, SE 152 +3 / +4 late): `BattleScript_SideStatusWoreOff` is
 * `printstring`, `waitmessage LONG`, `end2` with nothing between the wait and the end-turn loop's item script, so the heal's `_Ret+0x7` follows the wait like the End2 shape above (lead 5). The kernel's
 * execution counter continues across that `end2`, which made the generic chain take the 9-row CONTINUE lead (4 rows late). Scene ON only (the caller).
 */
function heldItemEffectAfterSideStatusWoreOffLead(events: readonly BattleKernelSemanticEvent[], index: number): number | null {
  const previous = index > 0 ? events[index - 1]! : null;
  return previous?.payload.kind === "message" && previous.provenance?.sourceLabel === "BattleScript_SideStatusWoreOff" ? HELD_ITEM_EFFECT_AFTER_END2_PRINT_LEAD_FRAMES : null;
}
function heldItemEffectAfterSpeedBoostPrintLead(events: readonly BattleKernelSemanticEvent[], index: number): number | null {
  const print = index > 0 ? events[index - 1]! : null;
  return print?.payload.kind === "message" && print.provenance?.sourceLabel === "BattleScript_SpeedBoostActivates"
    ? HELD_ITEM_EFFECT_RESTART_LEAD_FRAMES - HELD_ITEM_EFFECT_AFTER_SPEED_BOOST_PRINT_EARLY_ROWS : null;
}
/**
 * hic8 (ROM lab bsr3-sbell-on, T2L s8996 d8 .. d10, T2O s7361 d3, T2J s1156: Icy Wind's Shell Bell heal, SE 152 +4 late): the MoveEnd item chain (`ItemHealHP_Ret`) behind `BattleScript_StatDown`'s print
 * (MoveEnd receipts skipped) runs 4 rows sooner than the continue lead 9 gives (ROM SE 152 982 = StatDown print 878 + 104, engine 986), the Scene ON analogue of bsr3's OFF hold. Scene ON only (the caller).
 */
export const HELD_ITEM_EFFECT_AFTER_STAT_DOWN_PRINT_LEAD_FRAMES = HELD_ITEM_EFFECT_CONTINUE_LEAD_FRAMES - 4;
function heldItemEffectAfterStatDownPrintLead(events: readonly BattleKernelSemanticEvent[], index: number): number | null {
  if (events[index]!.provenance?.sourceLabel !== "BattleScript_ItemHealHP_Ret") return null;
  let before = index - 1;
  while (before >= 0 && events[before]!.provenance?.sourceLabel === "BattleScript_MoveEnd") before -= 1;
  return before >= 0 && events[before]!.payload.kind === "message" && events[before]!.provenance?.sourceLabel === "BattleScript_StatDown"
    ? HELD_ITEM_EFFECT_AFTER_STAT_DOWN_PRINT_LEAD_FRAMES : null;
}
/**
 * hic8 (ROM lab hic8-bpass-on, T2J s7700 d14: the foe's end-turn Leftovers after the player's Baton Pass send-in, SE 152 +19 late): the replacement's `switch-in-animation` is followed by the
 * MoveEnd sprite receipts, then `ItemHealHP_End2`. ROM `BatonPass+0x33` -> MoveEnd+0x0 3 rows -> `ItemHealHP_Ret+0x7` 10 rows later: SE 152 is MoveEnd + 18, the engine's chain with the restart lead 15 sits 19 rows after that.
 * Scene ON only (the caller).
 */
export const HELD_ITEM_EFFECT_AFTER_BATON_PASS_LEAD_FRAMES = HELD_ITEM_EFFECT_RESTART_LEAD_FRAMES - 19;
function heldItemEffectAfterBatonPassLead(events: readonly BattleKernelSemanticEvent[], index: number): number | null {
  let before = index - 1;
  while (before >= 0 && events[before]!.provenance?.sourceLabel === "BattleScript_MoveEnd") before -= 1;
  return before >= 0 && before < index - 1 && events[before]!.payload.kind === "switch-in-animation" && events[before]!.provenance?.sourceLabel === "BattleScript_EffectBatonPass"
    ? HELD_ITEM_EFFECT_AFTER_BATON_PASS_LEAD_FRAMES : null;
}
/**
 * hic1 (lab hic1-yawn-leftovers-on; T2 ON s1415 d1 / d11 / d15 / d18, s2230 d2, s310 d3): the end-turn `BattleScript_YawnMakesAsleep` (`statusanimation; printstring;
 * waitmessage LONG; updatestatusicon; waitstate; makevisible; end2`) is entered 8 rows after `BattleScript_MoveEnd`'s row (ROM MoveEnd+0x0 874 -> Yawn+0x0 882, SLP SE 886 =
 * MoveEnd + 12; the engine's SLP command started on the MoveEnd row, SE at +4): the animation (and the print after it) starts that much later. Scene ON only (Scene OFF has no
 * status-animation command). A real SE gate (the sandstorm path, seg127 `yawn`) already holds the animation and replaces the lead.
 */
export const YAWN_SLEEP_ANIMATION_LEAD_ROWS = 8;
/** slp3: Scene ON, YawnMakesAsleep's sleep print is the SE + 96 rows in every ROM Yawn lab (sbr2-yawn, hic1-yawn-leftovers, slp3-ywx / ywy), 2 more than the animation's table rows (the script's waitstate row, then the print's ex1). */
export const YAWN_SLEEP_PRINT_EXTRA_ROWS = 2;
const YAWN_MAKES_ASLEEP_SCRIPT = "BattleScript_YawnMakesAsleep";
function yawnSleepAnimationLeadRows(event: BattleKernelSemanticEvent): number {
  return event.provenance?.sourceLabel === YAWN_MAKES_ASLEEP_SCRIPT ? YAWN_SLEEP_ANIMATION_LEAD_ROWS : 0;
}
/**
 * hic1: the item script (Leftovers / Sitrus ...) that restarts right after `BattleScript_YawnMakesAsleep`'s `makevisible` begins its animation 6 rows earlier than the
 * 15-row restart lead places it (T2 ON s1415 d11 / d15 / d18: item SEs +6 against the SLP SE; the lab's +8; ROM `end2` -> ItemHealHP_End2 5 rows, SEs at the Ret+0x7 row + 8).
 * Scene ON only (the caller).
 */
export const HELD_ITEM_EFFECT_AFTER_YAWN_SLEEP_LEAD_FRAMES = 7;
function heldItemEffectAfterYawnSleepLead(events: readonly BattleKernelSemanticEvent[], index: number): number | null {
  return index > 0 && events[index - 1]!.provenance?.sourceLabel === YAWN_MAKES_ASLEEP_SCRIPT ? HELD_ITEM_EFFECT_AFTER_YAWN_SLEEP_LEAD_FRAMES : null;
}
/**
 * fpr1 (lab fpr1-rest-leftovers-on; T2 s310 d4 / d5, s1415, s2230): an item script that restarts after `BattleScript_MoveUsedIsAsleep`'s SLP status
 * animation (playanimation, then the 3-row jump to MoveEnd) begins its animation 5 rows earlier than the 15-row restart lead places it: the lab's
 * ItemHealHP_Ret+0x7 SEs are ROM +16 from the engine command start, the engine +23. Scene ON only (the caller).
 */
export const HELD_ITEM_EFFECT_AFTER_ASLEEP_LEAD_FRAMES = 10;
function heldItemEffectAfterAsleepLead(events: readonly BattleKernelSemanticEvent[], index: number): number | null {
  let animation = index - 1;
  while (animation >= 0 && events[animation]!.provenance?.sourceLabel === "BattleScript_MoveEnd") animation -= 1;
  if (animation < 0 || animation === index - 1) return null;
  const event = events[animation]!;
  return event.payload.kind === "status-animation" && event.provenance?.sourceLabel === "BattleScript_MoveUsedIsAsleep"
    ? HELD_ITEM_EFFECT_AFTER_ASLEEP_LEAD_FRAMES : null;
}
/**
 * opr1 (lab fpr1-rest-leftovers-off, ISSUES #219): Scene OFF's Leftovers print after `BattleScript_MoveUsedIsAsleep` (no status animation is drawn; the 3-row jump to MoveEnd, then the
 * item script restarts) is ROM MoveEnd+0x0 1627 -> `ItemHealHP_Ret+0xa` print 1672 = 45 rows; the 15-row restart lead put it 53 after (+8), so the hold's lead is 7. Scene OFF only (the caller).
 */
export const HELD_ITEM_EFFECT_AFTER_ASLEEP_OFF_LEAD_FRAMES = 7;
/**
 * opr1 (lab hic1-yawn-leftovers-off): Scene OFF has no SLP status animation, so `BattleScript_YawnMakesAsleep`'s print is the engine's MoveEnd row + 1 where the ROM's is MoveEnd + 12
 * (ROM MoveEnd+0x0 1638, Yawn+0x0 1647, print 1650; the 8-row YAWN_SLEEP_ANIMATION_LEAD_ROWS plus the skipped animation command's 3 rows), -11 / -12 in every OFF Yawn lab: a pause before the print.
 * The Leftovers print after it then comes 9 rows too late, so its hold lead is 6.
 */
export const YAWN_SLEEP_OFF_PRINT_LEAD_FRAMES = 11;
export const HELD_ITEM_EFFECT_AFTER_YAWN_SLEEP_OFF_LEAD_FRAMES = 6;
function yawnSleepOffPrintLeadFrames(event: BattleKernelSemanticEvent): number {
  const provenance = event.provenance;
  if (provenance === undefined || provenance.sourceLabel !== YAWN_MAKES_ASLEEP_SCRIPT || provenance.programCounter < 1) return 0;
  return BATTLE_SCRIPT_PROGRAM.instructions[provenance.programCounter - 1]?.opcodeName === "B_SCR_OP_STATUSANIMATION" ? YAWN_SLEEP_OFF_PRINT_LEAD_FRAMES : 0;
}
/**
 * slp3: Scene OFF, a sandstorm tick that is the loop's first damaged iteration and is followed by undamaged ones (the sand-immune battler after it) delays ENDTURN_YAWN's print by
 * those iterations' 6 rows each (ROM slp3-ywy-off: print 1764 vs 1758); a tick after another battler's tick is the loop's last (slp3-ywx-off, exact).
 */
function yawnSleepOffUndamagedIterationRows(events: readonly BattleKernelSemanticEvent[], index: number, turnOrder: readonly number[]): number {
  let tick = index - 1;
  while (tick >= 0 && events[tick]!.payload.kind === "status-animation") tick -= 1;
  const hp = events[tick];
  if (hp === undefined || hp.payload.kind !== "hp-change" || hpTickKind(hp) !== "weather") return 0;
  const battler = hp.payload.battler;
  if (events.slice(0, tick).some((earlier) => hpTickKind(earlier) === "weather" && earlier.payload.kind === "hp-change" && earlier.payload.battler !== battler)) return 0;
  return WEATHER_LOOP_UNDAMAGED_ITERATION_ROWS * Math.max(0, singlesBattlerCount - 1 - turnOrder.indexOf(battler));
}
function heldItemEffectAfterAsleepOffLead(events: readonly BattleKernelSemanticEvent[], index: number): number | null {
  if (heldItemEffectAfterYawnSleepLead(events, index) !== null) return HELD_ITEM_EFFECT_AFTER_YAWN_SLEEP_OFF_LEAD_FRAMES;
  let print = index - 1;
  while (print >= 0 && events[print]!.provenance?.sourceLabel === "BattleScript_MoveEnd") print -= 1;
  if (print < 0 || print === index - 1) return null;
  const event = events[print]!;
  return event.payload.kind === "message" && event.provenance?.sourceLabel === "BattleScript_MoveUsedIsAsleep"
    ? HELD_ITEM_EFFECT_AFTER_ASLEEP_OFF_LEAD_FRAMES : null;
}
/**
 * hie1: Scene OFF's presented hold for an item print whose source is `playanimation ..., B_ANIM_HELD_ITEM_EFFECT` right before it
 * (battle_script_commands.c:4014-4018 -> BattleScript_Pausex20, `pause B_WAIT_TIME_SHORT` = 32 frames). Every instruction from the
 * previous receipt to the print runs once per frame (the pause's own blocked retries included), so the hold is that execution count
 * plus the controller lead. When the status command of a cure berry's status-data receipt (off121) already presents those executions
 * (`executionsPresented`: the last command is that `status`), only the lead remains. Null when the print is not preceded by that
 * instruction or has no provenance.
 */
/** wsh1: the controller lead replacing the held-item leads (15 / 9) for the other two print-after-playanimation sites (ROM-measured: Wish 36 = its 36 executions, Focus Band 40 = 38 + 2). */
/** fbd2: Scene OFF Focus Band: ROM FocusBandActivates+0x0 -> print first glyph is 35 rows (Pausex20 33 + the print's ex2 + 1), not 40; the print's hold is 5 longer (ROM glyph -> MoveEnd 105 = 36 typed + 64 + 5), so the next command stays where it was. Labs wsh1-fb-off / fbd3-rs-s17-off print +5 -> 0. */
export const FOCUS_BAND_OFF_HOLD_TO_PRINT_ROWS = 5;
/** fbd2: Scene ON, ROM Focus Band print -> the hit chain's effectiveness / crit message (HitFromAtkAnimation+0xf) is 3 rows longer than the engine's (T2 s4235 d2: print exact at the 125 command, next print ENG 465 / ROM 468; lab fbd3-rs-s17-on -3 after the 125; wsh1-fb-on's next action is exact, not touched). */
export const FOCUS_BAND_ON_PRINT_HOLD_ROWS = 3;
const WSH1_OFF_HOLD_LEAD: Readonly<Record<string, number>> = { B_ANIM_WISH_HEAL: 0, B_ANIM_FOCUS_BAND: 2 - FOCUS_BAND_OFF_HOLD_TO_PRINT_ROWS, B_ANIM_INGRAIN_HEAL: 0, B_ANIM_TURN_TRAP: 0 };
/** wsh1: Scene OFF's Pausex20 before the hit, ROM-measured on tools/battle-lab/wsh1-fs-off.json (the previous message's own wait is already presented). */
const FUTURE_SIGHT_HIT_OFF_HOLD_FRAMES = 42;
/** BattleScript_DoFutureAttackHit's `effectivenesssound` right after the shared PLAYANIMATION slot (Future Sight's jumps over Doom Desire's; both take Pausex20 in Scene OFF). */
function futureSightHitPlayanimationBefore(programCounter: number | undefined): boolean {
  if (programCounter === undefined) return false;
  return BATTLE_SCRIPT_PROGRAM.instructions[programCounter - 1]?.opcodeName === "B_SCR_OP_EFFECTIVENESSSOUND"
    && BATTLE_SCRIPT_PROGRAM.instructions[programCounter - 2]?.operands.some((operand) => operand.expression === "B_ANIM_DOOM_DESIRE_HIT") === true;
}
/**
 * sbx3 (docs/sbx1-end-turn-box-clear.md "sbx3"): Scene OFF's Rain / Sun continues. `BattleScript_RainContinuesOrEnds` /
 * `BattleScript_SunlightContinues` end with `playanimation BS_ATTACKER, B_ANIM_RAIN_CONTINUES / B_ANIM_SUN_CONTINUES` then `end2`.
 * Cmd_playanimation (battle_script_commands.c:4005-4050) tests HITMARKER_NO_ANIMATIONS before its weather branch, so Scene OFF pushes a
 * return and runs BattleScript_Pausex20 (`pause B_WAIT_TIME_SHORT` = 32 rows + `return`) with the print's text still on screen, and
 * nothing else is presented (no animation command, wth236). The print's hold therefore runs on by the pause's rows, and the box clear,
 * the action menu and the input-ready row follow it. ROM-measured on etp1-sun-off / etp1-rain5-off (sbx2, dense): Sun 30 rows past
 * where the engine ended the text (ours text to 433, menu 440; ROM 463 / 470); Rain 31, one more than Sun for the
 * `jumpifbyte B_MSG_RAIN_STOPPED` row between the wait and the `playanimation`. Sandstorm / Hail use `playanimation_var`, which has no
 * pause (`+= 10` skip): those turns already match and are not touched. "The rain stopped." jumps over the `playanimation` and has no hold.
 */
export const WEATHER_CONTINUES_OFF_PAUSE_ROWS = 30;
const WEATHER_CONTINUES_PRINT_IDS = new Set(["STRINGID_SUNLIGHTSTRONG", "STRINGID_RAINCONTINUES", "STRINGID_DOWNPOURCONTINUES"]);
const WEATHER_CONTINUES_PLAYANIMATION_IDS = new Set(["B_ANIM_RAIN_CONTINUES", "B_ANIM_SUN_CONTINUES"]);
function weatherContinuesOffPauseRows(event: BattleKernelSemanticEvent): number {
  const payload = event.payload;
  if (payload.kind !== "message") return 0;
  if (!WEATHER_CONTINUES_PRINT_IDS.has(payload.messageId)) return 0;
  const programCounter = event.provenance?.programCounter;
  if (programCounter === undefined) return 0;
  let at = programCounter + 1;
  let skipped = 0;
  while (BATTLE_SCRIPT_PROGRAM.instructions[at]?.opcodeName === "B_SCR_OP_WAITMESSAGE" || BATTLE_SCRIPT_PROGRAM.instructions[at]?.opcodeName === "B_SCR_OP_JUMPIFBYTE") {
    if (BATTLE_SCRIPT_PROGRAM.instructions[at]!.opcodeName === "B_SCR_OP_JUMPIFBYTE") skipped += 1;
    at += 1;
  }
  const instruction = BATTLE_SCRIPT_PROGRAM.instructions[at];
  if (instruction?.opcodeName !== "B_SCR_OP_PLAYANIMATION" || !instruction.operands.some((operand) => WEATHER_CONTINUES_PLAYANIMATION_IDS.has(operand.expression))) return 0;
  return WEATHER_CONTINUES_OFF_PAUSE_ROWS + skipped;
}
/** trp1: the animType operand of the `playanimation` right before the print at `messageIndex` (null when the print does not follow one). */
function playanimationBeforePrint(events: readonly BattleKernelSemanticEvent[], messageIndex: number): string | null {
  const programCounter = events[messageIndex]!.provenance?.programCounter;
  if (programCounter === undefined || programCounter < 1) return null;
  const instruction = BATTLE_SCRIPT_PROGRAM.instructions[programCounter - 1];
  return instruction?.opcodeName === "B_SCR_OP_PLAYANIMATION" ? instruction.operands[1]?.expression ?? null : null;
}
/**
 * ihm1 (docs/aud251-s11-scoreboard-refresh.md "ihm1"): in Scene OFF the continue lead (9) is fitted on hp-preceded item chains. After a
 * hit-effectiveness message (`BattleScript_HitFromAtkAnimation`) the ROM's gap to `MoveEnd+0x0` is 2 rows, not 7, so the lead is 4 (Shell Bell
 * s2 d2 / lab ihm1-sbell-nve-off, ROM MoveEnd+0x0 = message wait end + 91). bcm1 extends it to the `BattleScript_MoveMissed` print (Leftovers after a Bounce miss: lab ROM `ItemHealHP_Ret+0xa` 1113 = MoveEnd+0x0 1068 + 45, T2 s2230 d5).
 * A KO / "fainted!" message keeps 9 (s2 res6 / res12).
 */
export const HELD_ITEM_AFTER_MESSAGE_LEAD_DELTA = 5;
/**
 * t13a (labs t13a-sbell-nve-on / t13a-sbell-neutral-on, T2 ON s2 d2 / s1914 d2 / s319 d4): the Scene ON analogue of the delta above. After a hit-effectiveness message
 * the ROM's item chain (SE 152 x3, 228, 102, the item print) runs 4 rows earlier than the hp-preceded lead 9 gives (ROM SE 152 = MoveEnd row + 13, engine + 17; the neutral hit's hp-preceded chain is exact).
 */
export const HELD_ITEM_AFTER_MESSAGE_LEAD_DELTA_ON = 4;
/** The message's script label -> the lead the item chain starts from there (a hit message continues the chain: 9; a miss message restarts it: 15). */
const HELD_ITEM_LEAD_DELTA_MESSAGE_LEADS: Readonly<Record<string, number>> = {
  BattleScript_HitFromAtkAnimation: HELD_ITEM_EFFECT_CONTINUE_LEAD_FRAMES,
  BattleScript_MoveMissed: HELD_ITEM_EFFECT_RESTART_LEAD_FRAMES,
  BattleScript_ButItFailed: HELD_ITEM_EFFECT_RESTART_LEAD_FRAMES,
};
function itemHealAfterResultMessage(events: readonly BattleKernelSemanticEvent[], messageIndex: number, lead: number): boolean {
  let before = messageIndex - 1;
  while (before >= 0 && events[before]!.provenance?.sourceLabel === "BattleScript_MoveEnd") before -= 1;
  if (before < 0 || before === messageIndex - 1 || events[before]!.payload.kind !== "message") return false;
  return HELD_ITEM_LEAD_DELTA_MESSAGE_LEADS[events[before]!.provenance?.sourceLabel ?? ""] === lead;
}
/**
 * shb1 (ROM labs t2k16-recoil-on, t2k16-drain-on; t2k16 Next 1, 11 windows in all six tuning corpora): a Shell Bell chain that continues the move script after an
 * effect message (recoil, drain, Brick Break: `printstring`, `waitmessage`, T more script rows, MoveEnd) reaches its animation
 * (`ItemHealHP_Ret+0x7`) a fixed number of rows after MoveEnd, so the controller lead is the T script rows between the wait and MoveEnd, +1 (Scene ON,
 * HELD_ITEM_AFTER_EFFECT_MESSAGE_LEAD_ROWS) or +0 (Scene OFF's print): the hit-effectiveness message (T = 4) is the fitted case above (ON lead 5, OFF 4); recoil is T = 5
 * (ON 6, OFF 5; ROM SE 152 = MoveEnd + 13 as after the hit message). shb2 (ROM labs shb2-{bslp,dbrp,bslf,dbrf}-s*, T2V s2746 d5 / s5090 d7, T2Y s4287 d15, T2 s1914 d4: the chain was 3 rows late):
 * a paralysis secondary's `BattleScript_MoveEffectParalysis` (`printfromtable`, `waitmessage`, `goto UpdateEffectStatusIconRet`: `updatestatusicon`, `waitstate`, `return`) is the same shape,
 * with the engine's status-icon command (MOVE_INFLICTED_STATUS_ICON_FRAMES rows) already holding the icon's script rows the kernel's count includes. Only the listed scripts (recoil, drain, Brick Break: T = 5 in every corpus window); BattleScript_PresentHealTarget (T = 3) keeps the lead 9 (exact in T2 s319 / s5063 / s6079 / s8612), a hit / miss message its own delta above.
 */
function heldItemEffectMessageToMoveEndRows(events: readonly BattleKernelSemanticEvent[], index: number): number | null {
  let print = index - 1;
  while (print >= 0 && (events[print]!.provenance?.sourceLabel === "BattleScript_MoveEnd" || events[print]!.provenance?.sourceLabel === STATUS_ICON_RET_SCRIPT)) print -= 1;
  if (print < 0 || print === index - 1 || events[print]!.payload.kind !== "message") return null;
  if (!HELD_ITEM_AFTER_EFFECT_MESSAGE_SCRIPTS.has(events[print]!.provenance?.sourceLabel ?? "")) return null;
  // shb2: only the Shell Bell's item script; Cheri Berry's cure after the same message keeps its own lead (hie1-cheri)
  if (events[print]!.provenance?.sourceLabel === PARALYSIS_SCRIPT && events[index]!.provenance?.sourceLabel !== "BattleScript_ItemHealHP_Ret" && events[index]!.provenance?.sourceLabel !== ITEM_HEAL_REMOVE_ITEM_SCRIPT) return null;
  let moveEnd = print + 1;
  while (moveEnd < index && events[moveEnd]!.provenance?.sourceLabel !== "BattleScript_MoveEnd") moveEnd += 1;
  const programCounter = events[print]!.provenance?.programCounter;
  const printExecution = events[print]!.provenance?.instructionExecution;
  const moveEndExecution = events[moveEnd]!.provenance?.instructionExecution;
  if (programCounter === undefined || printExecution === undefined || moveEndExecution === undefined) return null;
  const wait = BATTLE_SCRIPT_PROGRAM.instructions[programCounter + 1];
  if (wait?.opcodeName !== "B_SCR_OP_WAITMESSAGE") return null;
  const waitFrames = WAIT_TIME_FRAMES[wait.operands[0]?.expression ?? ""];
  if (waitFrames === undefined) return null;
  const iconCommandRows = events.slice(print + 1, moveEnd).some((event) => event.payload.kind === "status-icon-update") ? MOVE_INFLICTED_STATUS_ICON_FRAMES : 0;
  return moveEndExecution - printExecution - waitFrames - iconCommandRows;
}
export const HELD_ITEM_AFTER_EFFECT_MESSAGE_LEAD_ROWS = 1;
const STATUS_ICON_RET_SCRIPT = "BattleScript_UpdateEffectStatusIconRet";
const PARALYSIS_SCRIPT = "BattleScript_MoveEffectParalysis";
/**
 * hic2 (ROM labs hic2-bsfoe-sitrus-s{1,5}-on, a Sitrus Berry holder's own Body Slam paralysing: `printfromtable`, `waitmessage`, `updatestatusicon`, MoveEnd; T2S s6683 d5 / s9289 d1): the berry's
 * `BattleScript_ItemHealHP_RemoveItem+0x7` follows the paralysis print (ROM s5: first SE 152 800 = command 781 + 8 + 11; the restart lead 15 was 4 rows late; the Shell Bell's message-to-MoveEnd formula gives 6, not this).
 */
export const HELD_ITEM_EFFECT_AFTER_PARALYSIS_REMOVE_ITEM_LEAD_FRAMES = 11;
const ITEM_HEAL_REMOVE_ITEM_SCRIPT = "BattleScript_ItemHealHP_RemoveItem";
function heldItemEffectAfterParalysisRemoveItemLead(events: readonly BattleKernelSemanticEvent[], index: number): number | null {
  if (events[index]!.provenance?.sourceLabel !== ITEM_HEAL_REMOVE_ITEM_SCRIPT) return null;
  return heldItemEffectMessageToMoveEndRows(events, index) === null ? null : HELD_ITEM_EFFECT_AFTER_PARALYSIS_REMOVE_ITEM_LEAD_FRAMES;
}
const HELD_ITEM_AFTER_EFFECT_MESSAGE_SCRIPTS: ReadonlySet<string> = new Set(["BattleScript_DoRecoil", "BattleScript_AbsorbUpdateHp", "BattleScript_BrickBreakDoHit", "BattleScript_MoveEffectParalysis"]);
/**
 * shb1 (ROM labs t2k16-mirror-on vs t2k16-mirrornone-on, T2X s4774 d4 / d12, T2V s3878 d6): the item chain after Mirror Coat's hit starts HELD_ITEM_AFTER_MIRROR_COAT_LEAD_ROWS rows
 * later than the plain hit's hp-preceded lead 9 gives. The same `BattleScript_HitFromAtkAnimation` tail runs, but the ROM's healthbarupdate row
 * (`HitFromAtkAnimation+0x5`) opens 6 rows after the engine's hp command (ROM 412 -> bar end `+0x8` 490 -> MoveEnd 497 -> SE 152 510; engine hp 441 -> 485 -> 504); the
 * control without the item (mirrornone) has no scored row after the hit. Scene ON only (the caller).
 * dbk1: 6 -> 1: Mirror Coat's ON body now carries a 5-row tail (LIVE_MOVE_LEADLESS_TAIL_ROWS 243), so its hit / hp commands sit on the ROM's healthbarupdate row (hp 476) and only the 1 row remains.
 */
export const HELD_ITEM_AFTER_MIRROR_COAT_LEAD_ROWS = 1;
function itemHealAfterMirrorCoatHit(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  for (let back = index - 1; back >= 0; back -= 1) {
    const label = events[back]!.provenance?.sourceLabel;
    if (label === "BattleScript_MoveEnd" || label === "BattleScript_HitFromAtkAnimation") continue;
    return label === "BattleScript_EffectMirrorCoat";
  }
  return false;
}
/**
 * hyp1 (ROM labs hyp1-eqsb-on / hyp1-eqsb-f-on, a Shell Bell holder's Earthquake; T2V s7770 d54): the bell's `ItemHealHP_Ret` runs nested in the hit-all loop
 * (`DoHitAllWithUndergroundBonus+0x20`), not from MoveEnd. Its animation opens at the script's own `+0x7` row (the engine's command start is exact, 759 / 759) and the first
 * SE 152 follows by 8 rows, so the continue lead 9 is 9 rows too long (ROM SE 152 / 228 / 102 and the print 767 .. 973, engine 776 .. 982: +9 on both sides). Scene ON only (the caller); the OFF print's own 10 rows are HIT_ALL_LOOP_ITEM_HEAL_OFF_PRINT_EARLY_ROWS.
 */
export const HELD_ITEM_AFTER_HIT_ALL_LEAD_DELTA = 9;
/** ofr1 (ROM labs hyp1-eqsb-{,f-,none-,none-f-}off, T2V s7770 d54): Scene OFF, the bell's print starts 10 rows before the engine's 45-row hold ends; its bar and the turn end are exact, so the message hold takes the 10 rows back. */
const HIT_ALL_LOOP_ITEM_HEAL_OFF_PRINT_EARLY_ROWS = 10;
function itemHealAfterHitAllLoop(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  for (let back = index - 1; back >= 0; back -= 1) {
    const label = events[back]!.provenance?.sourceLabel;
    if (label === "BattleScript_ItemHealHP_Ret" || label === "BattleScript_MoveEnd") continue;
    return HIT_ALL_LOOP_SCRIPTS.has(label ?? "");
  }
  return false;
}
/**
 * lfo2 (Scene OFF; labs lsk1-leechuse2-foe-on, hie5-{curse,swordsdance}-foe-on, nve2-fwlo-{se,nve}-off, lfo1-fo-s{1,3}-off, bcm1-bounce-leftovers-plr-off): the end-turn `ItemHealHP_End2` after a message
 * whose script runs `printstring`, `waitmessage`, T more script rows, `MoveEnd` prints `ItemHealHP_Ret+0xa` a fixed 44 + (the MoveEnd receipts between them) rows after `MoveEnd+0x0`
 * (ROM: 45 after a Curse / Swords Dance, 46 after Leech Seed / a hit's effectiveness message; one row per sprite-visibility case the engine's MoveEnd receipts present), so the
 * restart lead is `heldItemEffectAfterPrintLead` (the same T the Scene ON hie5 chain leads by) less one. It replaces the per-script rules for recoil (lfo1), Leech Seed (lsk1), a hit
 * effectiveness message (lfl1) and a miss print (bcm1): each was this lead for its own T (recoil 11, Leech Seed 9, a hit message 10); Curse, Swords Dance, Yawn and Sonic Boom-free chains need nothing of their own.
 */
/** tbd5 (Scene OFF, lab tbd5-lefty-psn-s1-off): after Earthquake's own miss print (`HitAllWithUndergroundBonusMissed`, its sprite-visibility receipt instead of MoveEnd's) the heal print is 1 row later than the MoveEnd chain's: ROM miss print 2524 -> heal print 2657, 133 rows. */
const ITEM_HEAL_AFTER_UNDERGROUND_MISS_OFF_EXTRA_ROWS = 1;
function itemHealAfterMessageMoveEndOffLead(events: readonly BattleKernelSemanticEvent[], itemIndex: number): number | null {
  if (events[itemIndex]!.provenance?.sourceLabel !== "BattleScript_ItemHealHP_Ret") return null;
  let before = itemIndex - 1;
  while (before >= 0 && (events[before]!.provenance?.sourceLabel === "BattleScript_MoveEnd" || isUndergroundMissSpriteReceipt(events[before]!))) before -= 1;
  if (before < 0 || before === itemIndex - 1 || events[before]!.payload.kind !== "message") return null;
  const afterPrint = heldItemEffectAfterPrintLead(events, itemIndex, true);
  return afterPrint === null ? null : afterPrint - 1 + (isUndergroundMissSpriteReceipt(events[itemIndex - 1]!) ? ITEM_HEAL_AFTER_UNDERGROUND_MISS_OFF_EXTRA_ROWS : 0);
}
/** lfo2 (Scene OFF, lab lsk1-leechuse-foe-on): the end-turn print -> waitmessage -> end2 shape of the Scene ON hih1 rule; ROM `ItemHealHP_Ret+0xa` glyph is 42 rows after the wait ends, one more than the ON lead's 5. */
function itemHealAfterEnd2PrintOffLead(events: readonly BattleKernelSemanticEvent[], itemIndex: number): number | null {
  if (events[itemIndex]!.provenance?.sourceLabel !== "BattleScript_ItemHealHP_Ret") return null;
  const lead = heldItemEffectAfterEnd2PrintLead(events, itemIndex);
  return lead === null ? null : lead + 1;
}
/**
 * snd8 (ROM labs snd8-pl-q0-s1 / snd8-wl-q0-s1, Scene OFF; T2E s9629 / s9842, T2J s9724, T2M s5532, T2N s4715, T2S s372: the player's Leftovers after the foe's poison / burn tick faint, the foe first in the turn order):
 * the end-turn `ItemHealHP_Ret` print right behind a `BattleScript_FaintAttacker` print (`tryfaintmon` returns into the end-turn loop, `end2`, no MoveEnd) is 44 rows after the faint print's `+0xc` SE, the
 * restart lead 15 gave 51: lead 8. The tray after it keeps its own rows (ROM heal print -> SE 114 140 rows in both). Scene ON runs the same chain on `HELD_ITEM_EFFECT_AFTER_FAINT_ATTACKER_PRINT_LEAD_FRAMES`.
 */
export const HELD_ITEM_EFFECT_AFTER_FAINT_ATTACKER_PRINT_OFF_LEAD_FRAMES = 8;
function heldItemEffectAfterFaintAttackerPrintOffLead(events: readonly BattleKernelSemanticEvent[], index: number): number | null {
  const previous = index > 0 ? events[index - 1]! : null;
  return events[index]!.provenance?.sourceLabel === "BattleScript_ItemHealHP_Ret" && previous?.payload.kind === "message" && previous.provenance?.sourceLabel === "BattleScript_FaintAttacker"
    ? HELD_ITEM_EFFECT_AFTER_FAINT_ATTACKER_PRINT_OFF_LEAD_FRAMES : null;
}
function heldItemEffectAfterItemHealOffLead(events: readonly BattleKernelSemanticEvent[], index: number): number | null {
  const previous = events[index - 1];
  if (previous?.payload.kind !== "hp-change") return null;
  if (previous.provenance?.sourceLabel === "BattleScript_ItemHealHP_Ret") return HELD_ITEM_EFFECT_AFTER_ITEM_HEAL_OFF_LEAD_FRAMES;
  return previous.provenance?.sourceLabel === "BattleScript_DoTurnDmg" ? HELD_ITEM_EFFECT_AFTER_TURN_TICK_OFF_LEAD_FRAMES : null;
}
/**
 * sid4 (Scene OFF, lab sid3-bp-lefto-off, ROM Trace print 585 -> `ItemHealHP_Ret+0x0` 695 -> Pausex20 696 .. 728 -> `+0x7` 729 -> heal print 731): a heal item's `playanimation` after the Trace print of a send-in is the plain
 * 35 rows from the Pausex20 row to the print (the engine's command opens on the Pausex20 row); the kernel's 3 executions + the continue lead 9 left it 23 short.
 */
export const HELD_ITEM_EFFECT_AFTER_TRACE_PRINT_OFF_HOLD_FRAMES = 35;
function itemHealAfterTracePrint(events: readonly BattleKernelSemanticEvent[], itemIndex: number): boolean {
  const label = events[itemIndex]!.provenance?.sourceLabel;
  if (label !== "BattleScript_ItemHealHP_Ret" && label !== ITEM_HEAL_REMOVE_ITEM_SCRIPT) return false;
  let before = itemIndex - 1;
  while (before >= 0 && events[before]!.provenance?.sourceLabel === "BattleScript_MoveEnd") before -= 1;
  return before >= 0 && events[before]!.payload.kind === "message" && events[before]!.provenance?.sourceLabel === "BattleScript_TraceActivates";
}
/** rcp6 (Scene OFF, lab rcp6-intimplr-on.off: ROM Intimidate print 1059 -> heal print 1217): the player's heal item behind a foe Intimidate send-in print, 1 row less than Scene ON's lead 0. */
export const HELD_ITEM_EFFECT_AFTER_INTIMIDATE_PLAYER_HEAL_OFF_LEAD_FRAMES = -1;
function heldItemEffectAfterIntimidatePlayerHealOffLead(events: readonly BattleKernelSemanticEvent[], index: number): number | null {
  const previous = events[index - 1];
  return events[index]!.provenance?.sourceLabel === "BattleScript_ItemHealHP_Ret" && previous?.payload.kind === "message"
    && previous.provenance?.sourceLabel === "BattleScript_IntimidateActivatesLoop" && intimidateTargetBattler(events, index - 1) === 0
    ? HELD_ITEM_EFFECT_AFTER_INTIMIDATE_PLAYER_HEAL_OFF_LEAD_FRAMES : null;
}
/**
 * bsr3 (ROM labs bsr3-whhit-off, bsr3-sbell-off, T2N s3937 d0, T2L s8996 d10): Scene OFF, a White Herb restore / a MoveEnd heal (`WhiteHerbRet`, `ItemHealHP_Ret`) right behind a stat-drop print
 * (`BattleScript_SAtkDown2` Overheat's own drop, `BattleScript_StatDown` Icy Wind's secondary): MoveEnd+0 -> the item's print is 40 rows in the ROM (item script +0 at +4, Pausex20 33, print +0xa),
 * the executions + continue lead's 45 were 5 late (print 438 vs 443; the next action's head and SE 13 +5).
 */
const HELD_ITEM_AFTER_STAT_DROP_OFF_PAUSE_EARLY_ROWS = 5;
const HELD_ITEM_AFTER_STAT_DROP_OFF_ITEM_SCRIPTS: ReadonlySet<string> = new Set(["BattleScript_WhiteHerbRet", "BattleScript_ItemHealHP_Ret"]);
function heldItemAfterStatDropPrintOffEarlyRows(events: readonly BattleKernelSemanticEvent[], index: number): number {
  if (!HELD_ITEM_AFTER_STAT_DROP_OFF_ITEM_SCRIPTS.has(events[index]!.provenance?.sourceLabel ?? "")) return 0;
  let before = index - 1;
  while (before >= 0 && events[before]!.provenance?.sourceLabel === "BattleScript_MoveEnd") before -= 1;
  const label = before >= 0 && events[before]!.payload.kind === "message" ? events[before]!.provenance?.sourceLabel : undefined;
  return label === "BattleScript_SAtkDown2" || label === "BattleScript_StatDown" ? HELD_ITEM_AFTER_STAT_DROP_OFF_PAUSE_EARLY_ROWS : 0;
}
/**
 * pz1 (ROM lab pz1-fbcrit-s2-off, T2G s7065 d7 Brick Break's own critmessage / s7943 d17; Scene OFF): a Focus Band activation right behind a critical-hit print (`critmessage; waitmessage LONG`, then Cmd_resultmessage's
 * BattleScript_FocusBandActivates) prints 116 rows after the crit print (battle_script_commands.c:2047, battle_scripts_1.s:4390: the script's Pausex20 is 35 rows). The crit's message command already holds
 * its waitmessage retries (WAITMESSAGE_LONG_HOLD_FRAMES), which the kernel's executions since the crit print count again: the hold ran 60 rows long (lab FB print 1091 vs ROM 1031; the windows' second animation).
 */
export const FOCUS_BAND_AFTER_CRIT_OFF_PAUSE_EARLY_ROWS = 60;
function focusBandAfterCritMessage(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  if (events[index]!.provenance?.sourceLabel !== "BattleScript_FocusBandActivates") return false;
  for (let back = index - 1; back >= 0; back -= 1) {
    const payload = events[back]!.payload;
    if (payload.kind === "message") return events[back]!.provenance?.opcodeName === "B_SCR_OP_CRITMESSAGE" && payload.messageId === "STRINGID_CRITICALHIT";
    if (payload.kind === "hp-change" || payload.kind === "animation" || payload.kind === "status-animation") return false;
  }
  return false;
}
function heldItemEffectOffHoldFrames(
  events: readonly BattleKernelSemanticEvent[],
  messageIndex: number,
  executionsPresented: boolean,
): number | null {
  const programCounter = events[messageIndex]!.provenance?.programCounter;
  if (programCounter === undefined || programCounter < 1) return null;
  const instruction = BATTLE_SCRIPT_PROGRAM.instructions[programCounter - 1];
  if (
    instruction?.opcodeName !== "B_SCR_OP_PLAYANIMATION"
    || !instruction.operands.some((operand) => operand.expression === "B_ANIM_HELD_ITEM_EFFECT" || operand.expression === "B_ANIM_ITEM_KNOCKOFF" || operand.expression === "B_ANIM_ITEM_STEAL" || operand.expression in WSH1_OFF_HOLD_LEAD)
  ) return null;
  if (instruction.operands.some((operand) => operand.expression === "B_ANIM_ITEM_STEAL")) return ITEM_STEAL_OFF_HOLD_FRAMES;
  if (instruction.operands.some((operand) => operand.expression === "B_ANIM_ITEM_KNOCKOFF")) return ITEM_KNOCKOFF_OFF_HOLD_FRAMES;
  const { executions, lead } = heldItemEffectExecutionsAndLead(events, messageIndex);
  if (itemHealAfterTracePrint(events, messageIndex)) return HELD_ITEM_EFFECT_AFTER_TRACE_PRINT_OFF_HOLD_FRAMES;
  const afterMessageLead = lead === HELD_ITEM_EFFECT_RESTART_LEAD_FRAMES
    ? itemHealAfterMessageMoveEndOffLead(events, messageIndex) ?? itemHealAfterEnd2PrintOffLead(events, messageIndex) : null;
  const leadFrames = instruction.operands.map((operand) => WSH1_OFF_HOLD_LEAD[operand.expression]).find((value) => value !== undefined)
    ?? (lead === HELD_ITEM_EFFECT_RESTART_LEAD_FRAMES ? heldItemEffectAfterAsleepOffLead(events, messageIndex) ?? heldItemEffectAfterFaintAttackerPrintOffLead(events, messageIndex) ?? heldItemEffectAfterItemHealOffLead(events, messageIndex) ?? heldItemEffectAfterIntimidatePlayerHealOffLead(events, messageIndex) : null)
    ?? afterMessageLead ?? lead;
  const effectMessageRows = lead === HELD_ITEM_EFFECT_CONTINUE_LEAD_FRAMES ? heldItemEffectMessageToMoveEndRows(events, messageIndex) : null;
  const afterResultDelta = afterMessageLead === null && itemHealAfterResultMessage(events, messageIndex, lead) ? HELD_ITEM_AFTER_MESSAGE_LEAD_DELTA : 0;
  return (executionsPresented ? 0 : executions) + (effectMessageRows ?? leadFrames) - afterResultDelta;
}
/**
 * off121 (docs/off121-status-command.md): in Scene OFF `Cmd_statusanimation` is skipped (HITMARKER_NO_ANIMATIONS,
 * battle_script_commands.c:5753), so nothing is drawn between a status-data receipt (BtlController_EmitSetMonData
 * REQUEST_STATUS_BATTLE: SetMoveEffect, the attack canceler's sleep / freeze turns, trysetrest, cleareffectsonfaint) and the
 * print after it: every instruction in between runs once per frame (Rest's `pause B_WAIT_TIME_SHORT` once per blocked
 * retry). The status command ends where the print's command starts. Commands start `instructionExecution + lead` after
 * the anchor with lead 1 for both receipts (off108), so the command lasts delta(print) - delta(status). When the status
 * command is the first command after "X used Y!" in the same execution (Rest's trysetrest), it starts on the frame after
 * that print's final glyph (idle98's G + 1), before the ROM's status row, so it lasts delta(print) - delta(used) + 1.
 * Anything else between the two receipts, or no provenance: null (the 32-frame command stays).
 */
function sceneOffStatusFrames(
  events: readonly BattleKernelSemanticEvent[],
  statusIndex: number,
  usedIndex: number | null,
  presentedSinceUsed: number,
): number | null {
  const status = events[statusIndex]!.provenance?.instructionExecution;
  if (status === undefined) return null;
  let print: number | null = null;
  let execution = status;
  for (let index = statusIndex + 1; index < events.length; index += 1) {
    const candidate = events[index]!;
    const next = candidate.provenance?.instructionExecution;
    if (next === undefined || next < execution) return null;
    execution = next;
    if (candidate.payload.kind === "set-battler-pp-data" || candidate.payload.kind === "play-se") continue;
    if (candidate.payload.kind !== "message") return null;
    print = next;
    break;
  }
  if (print === null || print <= status) return null;
  const usedEvent = usedIndex === null ? undefined : events[usedIndex];
  const used = usedEvent?.provenance?.instructionExecution;
  if (
    usedIndex === null || usedEvent === undefined || used === undefined || presentedSinceUsed !== 0
    || usedEvent.payload.kind !== "message" || usedEvent.payload.messageId !== "STRINGID_USEDMOVE"
  ) return print - status;
  execution = used;
  for (let index = usedIndex + 1; index <= statusIndex; index += 1) {
    const next = events[index]!.provenance?.instructionExecution;
    if (next === undefined || next < execution) return print - status;
    execution = next;
  }
  return print - used + 1;
}
/**
 * gsp2 (docs/aud251-s11-scoreboard-refresh.md "gsp2"; ROM per-frame probe on the 25 Scene ON seeds): `BattleScript_MoveUsedWokeUp`
 * (`bicword; printfromtable gWokeUpStringIds; waitmessage B_WAIT_TIME_LONG; updatestatusicon BS_ATTACKER; return`) is entered by
 * attackcanceler's sleep check, which writes the cleared status (the `status` receipt) and prints two rows later. The status write
 * draws nothing in Scene ON (no status animation follows).
 */
const WAKE_UP_SCRIPT = "BattleScript_MoveUsedWokeUp";
/** ftp1: `BattleScript_MoveUsedUnfroze` is the wake-up script without the `bicword`: print, `waitmessage B_WAIT_TIME_LONG`, `updatestatusicon`, `return` (ROM print -> icon 91 = the wake-up's hold + 2). */
const THAW_SCRIPT = "BattleScript_MoveUsedUnfroze";
/** The wake-up print's instructionExecution when `events[statusIndex]` is attackcanceler's sleep-clearing status write, else null. */
function wakeUpPrintExecution(events: readonly BattleKernelSemanticEvent[], statusIndex: number): number | null {
  const status = events[statusIndex]!;
  if (status.payload.kind !== "set-battler-status-data" || status.provenance?.opcodeName !== "B_SCR_OP_ATTACKCANCELER") return null;
  const print = events[statusIndex + 1];
  const icon = events[statusIndex + 2];
  if (
    print === undefined || icon === undefined || print.payload.kind !== "message" || print.provenance?.sourceLabel !== WAKE_UP_SCRIPT
    || icon.payload.kind !== "status-icon-update" || icon.provenance?.sourceLabel !== WAKE_UP_SCRIPT
  ) return null;
  return print.provenance.instructionExecution ?? null;
}
/**
 * gsp2: rows from commit to the first action's first print: the action dispatch (`SpecialStatusesClear` ...: the script starts on row 6)
 * plus the print's instructionExecution u (one row each, the first print on 6 + u: ROM 9 / 12 / 17 for u = 3 / 6 / 11). The turn's
 * first command starts on commit + 9 (u = 3), so a wake-up's status command lasts u - 3 and its print starts on the ROM's row.
 */
const TURN_START_PRINT_BASE_U = 3;
/**
 * gsp2: the wake-up print's `waitmessage B_WAIT_TIME_LONG` completes, `updatestatusicon` executes and the box returns two rows after
 * the 64-row hold (ROM print -> icon rows 82 against the 80 of the plain `WAITMESSAGE_LONG_TIMING` for every wake-up, both prints'
 * glyph counts alike).
 */
const WAKE_UP_MESSAGE_TAIL_ROWS = 2;
const WAKE_UP_MESSAGE_TIMING = Object.freeze({
  minimumFrames: 0,
  holdFrames: WAITMESSAGE_LONG_HOLD_FRAMES + WAKE_UP_MESSAGE_TAIL_ROWS,
} as const);
/**
 * gsp2: the wake-up's `updatestatusicon` row to the next print: `return` and the move script's rows up to its first print run one per
 * frame (ROM icon -> next print = instructionExecution delta + 1 on 22 of 23 wake-ups; the icon command's own 1 frame is that +1).
 */
function wakeUpStatusIconFrames(events: readonly BattleKernelSemanticEvent[], iconIndex: number): number | null {
  const icon = events[iconIndex]!;
  if ((icon.provenance?.sourceLabel !== WAKE_UP_SCRIPT && icon.provenance?.sourceLabel !== THAW_SCRIPT) || icon.payload.kind !== "status-icon-update") return null;
  const next = events[iconIndex + 1];
  const from = icon.provenance.instructionExecution;
  const to = next?.provenance?.instructionExecution;
  if (next === undefined || next.payload.kind !== "message" || from === undefined || to === undefined || to <= from) return null;
  return to - from + 1;
}

/**
 * ftp1: attackcanceler's natural thaw (the status write, then `BattleScript_MoveUsedUnfroze` = printfromtable, waitmessage,
 * updatestatusicon with no pre-hold and no status animation) prints one row after the write in both scenes (off121: thaw 1), so the
 * Scene ON status command lasts delta(print) - delta(status) instead of the 32-frame status pause. Returns the thaw print's
 * instructionExecution, else null.
 */
function thawPrintExecution(events: readonly BattleKernelSemanticEvent[], statusIndex: number): number | null {
  const status = events[statusIndex]!;
  if (status.payload.kind !== "set-battler-status-data" || status.provenance?.opcodeName !== "B_SCR_OP_ATTACKCANCELER") return null;
  for (let index = statusIndex + 1; index < events.length; index += 1) {
    const payload = events[index]!.payload;
    if (payload.kind === "set-battler-pp-data" || payload.kind === "play-se") continue;
    if (payload.kind !== "message" || (payload.messageId !== "STRINGID_PKMNWASDEFROSTED2" && payload.messageId !== "STRINGID_PKMNWASDEFROSTEDBY")) return null;
    return events[index]!.provenance?.instructionExecution ?? null;
  }
  return null;
}
/**
 * sa125 SA3 (docs/sa125-status-animation-command.md): in Scene ON a status-data receipt whose battler's statusanimation runs
 * in the same execution -- right before the print (move / ability infliction: status, statusanimation, print) or right
 * after it (sleep / frozen turns: status, print, waitmessage, statusanimation) -- draws nothing itself either: the ROM
 * status write -> animation -> print timeline is the Scene OFF one plus the animation's controller rows, which the
 * `status-animation` command owns. So the status command lasts delta(print) - delta(status) (off121's rule) and the
 * status-animation command follows it. Anything else between the receipts, or no status animation: null (32 stays).
 */
/**
 * syn1 (docs/aud251-s11-scoreboard-refresh.md "syn1"; labs syn1-{thunderwave,toxic,willowisp}-*, T2W s5281 d87, T2Z s235 d0): a Synchronize reflection
 * (`BattleScript_SynchronizeActivates`: seteffectprimary after the first status's `UpdateEffectStatusIconRet`) runs the rest of the first script, MoveEnd and the
 * ability script before the second `MoveEffect*` animation / print: ROM rows from the icon request to the reflected print = the instruction-execution gap + 1 (Scene OFF)
 * or to the animation row + 1 (Scene ON, the animation's own minimum already carries its two extra rows). The `status` command between the two is 2 rows in the engine.
 */
function synchronizeStatusLeadRows(events: readonly BattleKernelSemanticEvent[], statusIndex: number, sceneOff: boolean): number {
  const status = events[statusIndex]!;
  const icon = events[statusIndex - 1];
  const execution = status.provenance?.instructionExecution;
  const iconExecution = icon?.provenance?.instructionExecution;
  if (status.provenance?.sourceLabel !== SYNCHRONIZE_ACTIVATES_SCRIPT || icon?.payload.kind !== "status-icon-update") return 0;
  if (execution === undefined || iconExecution === undefined || execution <= iconExecution) return 0;
  return execution - iconExecution + (sceneOff ? 1 : -1);
}
function sceneOnStatusFrames(events: readonly BattleKernelSemanticEvent[], statusIndex: number): number | null {
  const statusEvent = events[statusIndex]!;
  const status = statusEvent.provenance?.instructionExecution;
  if (status === undefined || statusEvent.payload.kind !== "set-battler-status-data") return null;
  const battler = statusEvent.payload.battler;
  const wakeUpPrint = wakeUpPrintExecution(events, statusIndex);
  if (wakeUpPrint !== null) return wakeUpPrint - status;
  const thawPrint = thawPrintExecution(events, statusIndex);
  if (thawPrint !== null) return thawPrint - status;
  let print: number | null = null;
  let animated = false;
  let execution = status;
  for (let index = statusIndex + 1; index < events.length; index += 1) {
    const candidate = events[index]!;
    const next = candidate.provenance?.instructionExecution;
    if (next === undefined || next < execution) return null;
    execution = next;
    const payload = candidate.payload;
    if (payload.kind === "set-battler-pp-data" || payload.kind === "play-se") continue;
    if (payload.kind === "status-animation" && print === null) {
      if (payload.battler !== battler) return null;
      animated = true;
      continue;
    }
    if (print === null) {
      if (payload.kind !== "message") return null;
      print = next;
      if (animated) break;
      continue;
    }
    animated = payload.kind === "status-animation" && payload.battler === battler;
    break;
  }
  return animated && print !== null && print > status ? print - status : null;
}
/**
 * pft1 (T2T s8651 d8 Scene ON, labs pft1-synfaint-pp1-on): the faint print's waitmessage ends the faint script; the same `BattleScript_FaintTarget` run then goes
 * `MoveEnd+0x0` (+1 row) -> `ApplySecondaryEffect+0x0` (+3) -> `MoveEffectPoison+0x0` (+5) -> `statusanimation` (+6) -> the script's first row `loopsewithpan SE 148` (+9),
 * a Poison Point / contact-ability poison on the attacker whose hit fainted the target. The engine's `status` command between the faint print and the animation was 2 rows (the
 * status write -> print delta) and the animation started at the dismissal: 9 short. The faint print's dismissal -> SE 148 is then max(9, SE_FAINT + 53) (heldItemFaintSeGate.ts: the controller's IsBattleSEPlaying wait).
 */
export const FAINT_POISON_POINT_LEAD_ROWS = 9;
/**
 * snd4 (Static / Poison Point / Flame Body / Effect Spore on the attacker whose hit fainted the holder; battle_util.c:2821 ABILITYEFFECT_ON_DAMAGE -> BattleScript_ApplySecondaryEffect):
 * the same `BattleScript_FaintTarget` return chain (MoveEnd+0 / ApplySecondaryEffect+0 / MoveEffect*+0 / statusanimation) runs for every status the ability can inflict, and
 * PlayerHandleStatusAnimation / OpponentHandleStatusAnimation hold for IsBattleSEPlaying (battle_controller_player.c:2770): the PSN rule of pft1 holds for PRZ / BRN / SLP.
 */
export const FAINT_CONTACT_STATUS_SCRIPTS: ReadonlySet<string> = new Set([
  "BattleScript_MoveEffectPoison", "BattleScript_MoveEffectToxic", "BattleScript_MoveEffectParalysis", "BattleScript_MoveEffectBurn", "BattleScript_MoveEffectSleep",
]);
/** The commands so far end with [faint, status?, message, status?]: a faint print is the last thing presented before the next script step. */
export function endsAfterFaintPrint(commands: readonly BattleResolutionPresentationCommand[]): boolean {
  let at = commands.length - 1;
  while (at >= 0 && (commands[at]!.type === "status" || commands[at]!.type === "sprite-visibility")) at -= 1;
  if (commands[at]?.type !== "message") return false;
  at -= 1;
  while (at >= 0 && (commands[at]!.type === "status" || commands[at]!.type === "sprite-visibility")) at -= 1;
  return commands[at]?.type === "faint";
}
/**
 * sag130 SA2 (docs/sag130-status-se-gate-live.md): the controller's IsBattleSEPlaying rows before the status animation of
 * `events[index]` (seg127's rule over the segment's kernel events). HP-bar rows = |from - to| (MoveBattleBar's 1 HP per row: every
 * Factory mon has max HP >= 48 but Shedinja, whose hit faints it, and the faint print closes the gate). A path with no measured
 * fixed rows (null; none on census seeds 0..999) presents gate 0 (counted by sag130CensusDelta.py).
 */
function statusAnimationSeGate(events: readonly BattleKernelSemanticEvent[], index: number): number {
  return seg127StatusSeGateFromEvents(events.map((e) => e.payload), index)?.gate ?? 0;
}

/** rcl1: the `playstatchangeanimation` of BattleScript_AllStatsUpAtk (the first of the five per-stat blocks; Ancient Power / Silver Wind / Ominous Wind). */
const allStatsUpAnimationPc = lazyOnce<number>(() => {
  let programCounter = BATTLE_SCRIPT_PROGRAM.labelEntries["BattleScript_AllStatsUpAtk"]!.programCounter;
  while (BATTLE_SCRIPT_PROGRAM.instructions[programCounter]!.opcodeName !== "B_SCR_OP_PLAYSTATCHANGEANIMATION") programCounter += 1;
  return programCounter;
});
/** rcl1: effectivenesssound row -> the stat-animation request's first poll = 45 + the bar's rows (|from - to| + 1) = 46 + |from - to|: lab 23 HP / 24-row bar 69 rows, T2 s7295 d0 98 HP / 99 rows 144 rows; both scenes. */
const ALL_STATS_UP_SE_FIXED_ROWS = 46;
const SPEED_BOOST_SE_FIXED_ROWS_OFF = 55;
/**
 * sgs134 (docs/sgs134-se-gate-other-requests.md): the controller's IsBattleSEPlaying rows before the OTHER gated requests, seg127's rule
 * clamp(seRows[songId] - (fixedRows + HP-bar rows), 0, 29) over the segment's kernel events with the ROM-measured fixed rows
 * (fixtures/sgs134/receipts/rom-r1.json / rom-off-r1.json, both sides): 44 for B_ANIM_STATS_CHANGE from a hit's secondary, both scenes
 * (HandleBattleAnimation; SetMoveEffect's ChangeStatBuffs = the `stat-stage-change` right before the request, then BattleScript_StatDown
 * -> DEFENDERSSTATFELL / BattleScript_StatUp -> ATTACKERSSTATROSE; the playstatchangeanimation paths — Overheat / Superpower /
 * AncientPower — animate before their stat change and are unmeasured: 0) and 62 for a multi-hit move's 2nd+ MOVE_ANIMATION, Scene ON
 * (BattleScript_DoMultiHit: HandleMoveAnimation; Scene OFF skips the attackanimation request). The SE is
 * closed (0) by any print but the multi-hit loop's EMPTYSTRING3 (waitmessage 1) and by any animation script in between (its Cmd_end
 * drains the SE); HIT_ANIMATION is a sprite blink. kno3: B_ANIM_ITEM_KNOCKOFF waits the same way (43 fixed rows, kno2). Every other request (Speed Boost, held items, ...) presents 0.
 */
/** rcp5 (labs rcp2-tkp-on*, six labs; T2 s8108 d44): Triple Kick's hit 2 / 3 launch 2 rows after the script's exec row even when the previous hit's SE is gone (SE 12 is 18 rows, SE 13 with a long bar): the engine gate was 0 there, 2 rows per hit short. */
const TRIPLE_KICK_MOVE_ID = 167;
const TRIPLE_KICK_LATER_HIT_SE_GATE_FLOOR_ROWS = 2;
/**
 * chg5 (labs chg5-{razorwind,skyattack,solarbeam}-foefirst-wg-on): the first charging turn's `attackanimation` request waits in the controller's IsBattleSEPlaying like every other request while the
 * previous hit's effectivenesssound SE (SE 13: 73 rows) still plays; the seg127 rule clamp(73 - seAge, 0, 29) with seAge = 54 + E (the opener's execution: Razor Wind 6, Solar Beam 9) + the
 * bar's rows (ROM Razor Wind after Water Gun: A0 270 = the SE's 195 + 73 + 2; Scratch's longer bar closes the SE first: 0).
 */
const CHARGE_TURN_SE_FIXED_BASE_ROWS = 54;
function sgs134RequestSeGate(events: readonly BattleKernelSemanticEvent[], index: number, sceneOff = false, silentCheckRows = 0): number {
  const payloads = events.map((e) => e.payload);
  const request = payloads[index]!;
  if (request.kind !== "animation") return 0;
  let se = -1;
  for (let i = index - 1; i >= 0; i -= 1) {
    if (payloads[i]!.kind === "play-se") { se = i; break; }
  }
  if (se < 0) return 0;
  let drain = 0;
  let emptyBetween = false;
  for (const q of payloads.slice(se + 1, index)) {
    if (q.kind === "message") {
      if (q.messageId !== "STRINGID_EMPTYSTRING3") return 0;
      emptyBetween = true;
    } else if (q.kind === "status-animation" || (q.kind === "animation" && q.animationId !== "HIT_ANIMATION")) {
      return 0;
    } else if (q.kind === "hp-change") {
      drain += Math.abs(q.from - q.to);
    }
  }
  // The hit that played the SE: its MOVE_ANIMATION (Scene ON) / SCENE_OFF_ATTACK_PAUSE (Scene OFF).
  let move: (typeof payloads)[number] | null = null;
  for (let i = se - 1; i >= 0; i -= 1) {
    const q = payloads[i]!;
    if (q.kind === "animation" && (q.animationId === "MOVE_ANIMATION" || q.animationId === "SCENE_OFF_ATTACK_PAUSE")) { move = q; break; }
  }
  // pz1 (T2G s8246 d6): the weather loop's own `effectivenesssound` has no move animation before it in a turn whose actions drew none; the wait is the same.
  const weatherSe = events[se]!.provenance?.sourceLabel === DAMAGING_WEATHER_LOOP_SCRIPT;
  if (move === null && !(weatherSe && request.animationId === "TURN_TRAP")) return 0;
  if (move !== null && move.kind !== "animation") return 0;
  const moveId = move !== null && move.kind === "animation" && move.animationId === "MOVE_ANIMATION" ? String(move.arguments[0]) : null;
  const next = payloads.slice(index + 1).find((q) => q.kind === "message");
  const nextId = next?.kind === "message" ? next.messageId : null;
  const songId = (payloads[se] as Extract<(typeof payloads)[number], { kind: "play-se" }>).songId;
  let fixedRows: number | null = null;
  if (request.animationId === "STATS_CHANGE") {
    let previous: (typeof payloads)[number] | undefined;
    for (let i = index - 1; i > se && previous === undefined; i -= 1) {
      if (payloads[i]!.kind !== "set-battler-pp-data" && payloads[i]!.kind !== "game-stat-increment") previous = payloads[i];
    }
    if (previous?.kind === "stat-stage-change"
      && (nextId === "STRINGID_DEFENDERSSTATFELL" || nextId === "STRINGID_ATTACKERSSTATROSE")) fixedRows = 44;
    // rcl1: AllStatsUp's own `playstatchangeanimation` straight after the hit's `datahpupdate` (no stat change in front of it): 46 + the bar's |from - to| (rca1-ap-*-on, both scenes: SE row to the exec row 69 for a 23-HP bar).
    else if (previous?.kind === "hp-change" && events[index]!.provenance?.programCounter === allStatsUpAnimationPc()) fixedRows = ALL_STATS_UP_SE_FIXED_ROWS;
    // sse1: Speed Boost's `playanimation` after the last hit's MoveEnd rows, Scene OFF (labs sse1-sb-hit-*: SE 13 -> the script's exec row 55 + the bar's rows).
    else if (sceneOff && events[index]!.provenance?.sourceLabel === "BattleScript_SpeedBoostActivates" && previous?.kind === "set-battler-sprite-visibility") fixedRows = SPEED_BOOST_SE_FIXED_ROWS_OFF;
  } else if (request.animationId === "ITEM_KNOCKOFF" || request.animationId === "ITEM_STEAL") {
    fixedRows = ITEM_KNOCKOFF_SE_FIXED_ROWS;
  } else if (request.animationId === "TURN_TRAP") {
    fixedRows = TURN_TRAP_SE_FIXED_ROWS + silentCheckRows;
  } else if (request.animationId === "MOVE_ANIMATION") {
    if (emptyBetween && moveId !== null && String(request.arguments[0]) === moveId && !(nextId ?? "").startsWith("STRINGID_PKMN")) {
      fixedRows = 62;
    } else if (emptyBetween && events[index]!.provenance?.sourceLabel === CHARGE_TURN_SCRIPT) {
      const opener = events.slice(se + 1, index).find((e) => isChargeTurnOpener(e));
      if (opener !== undefined) fixedRows = CHARGE_TURN_SE_FIXED_BASE_ROWS + instructionExecutionOf(opener);
    }
  }
  const gate = fixedRows === null ? 0 : seg127StatusSeGateRows({ songId, seAgeRows: fixedRows + drain });
  return fixedRows === 62 && moveId === String(TRIPLE_KICK_MOVE_ID) ? Math.max(TRIPLE_KICK_LATER_HIT_SE_GATE_FLOOR_ROWS, gate) : gate;
}
/**
 * fbd1 (ISSUES #219; ROM T2O s6314 d5 hp 1 > 1, T2M s5712 d16 confusion 4 > 1, T2V s7770 d53 28 > 1, T2W s5281 d2): Scene ON, `playanimation B_ANIM_FOCUS_BAND` waits in the controller's
 * IsBattleSEPlaying while the hit's effectivenesssound SE is still playing, like every other request (seg127's rule clamp(seRows - seAge, 0, 29)): SE 171 is the script's first row + 1 + gate
 * (ROM 226 = 197 + 29, 369 = 340 + 29, 227 = 223 + 4). seAge = the rows from the SE to the script's row + 1 = FOCUS_BAND_SE_FIXED_ROWS + the bar's rows (battleHealthBarAnimationFrames; the
 * ROM bar is that + 1 rows, 190 -> 218 for 27 hp; from === to is 0): 42 + 0 (6314), 42 + 27 (7770). A bar of 30+ rows (every survive from a high hp) closes the SE before the poll: 0.
 */
export const FOCUS_BAND_SE_FIXED_ROWS = 42;
export function focusBandSeGate(events: readonly BattleKernelSemanticEvent[], index: number, field: BattleResolutionDisplayedField): number {
  const payloads = events.map((e) => e.payload);
  let se = -1;
  for (let i = index - 1; i >= 0; i -= 1) {
    if (payloads[i]!.kind === "play-se") { se = i; break; }
  }
  if (se < 0) return 0;
  let barRows = 0;
  for (const q of payloads.slice(se + 1, index)) {
    if (q.kind === "message" || q.kind === "status-animation" || (q.kind === "animation" && q.animationId !== "HIT_ANIMATION")) return 0;
    if (q.kind === "hp-change") barRows += battleHealthBarAnimationFrames({ maxHp: (q.battler === 0 ? field.player : field.opponent).maxHP, from: q.from, to: q.to });
  }
  const song = payloads[se] as Extract<(typeof payloads)[number], { kind: "play-se" }>;
  return seg127StatusSeGateRows({ songId: song.songId, seAgeRows: FOCUS_BAND_SE_FIXED_ROWS + barRows });
}
function moveAnimationSeGateTiming(events: readonly BattleKernelSemanticEvent[], index: number): { seGateFrames?: number } {
  const seGate = sgs134RequestSeGate(events, index);
  return seGate > 0 ? { seGateFrames: seGate } : {};
}

/**
 * sub183 (ISSUES #153): `attackstring; waitstate` holds the script until the controller releases the used print (its release row is the
 * waitstate's), so every instruction up to `attackanimation` runs AFTER the print: BattleScript_EffectSubstitute's jumpifstatus2,
 * setsubstitute and jumpifbyte, then attackanimation (ROM G+2..G+5 against the release row G+1: 5 / 5 windows, both scenes and sides).
 * An ordinary script runs its post-attackstring instructions while the print types, so `attackanimation` is the release row itself
 * (production's body starts there) and the lead is 0. The lead is the kernel's instructionExecution(MOVE_ANIMATION) - (waitstate's).
 */
/**
 * hpd4: the live bodies whose ROM windows (attackanimation exec -> gAnimScriptActive -> hit controller, tools/integration/hpd2Probe.py) show the
 * accepted live window does not contain the script lead: Sonic Boom, Dragon Rage, Defense Curl, Rollout. Seismic Toss is audited but held out (docs/hpd1-hp-hold.md, hpd4). Their lead is presented as
 * the command's first rows (`bodyLeadFrames`); every other body keeps the lead in its script tail (its accepted window was fitted without an audit).
 */
const HPD4_BODY_LEAD_MOVE_IDS: readonly number[] = [49, 82, 111, 205, 301, 69];
/**
 * hpd8: the "shape A" bodies of hpd7 / hpd7c (docs/hpd1-hp-hold.md): the accepted live window is the ROM's gAnimScriptActive length + 1, the ROM gap after it is 4.
 * Their lead is the kernel's instruction count (no table), and the rows after the body are 6 - pre - post (`liveMoveHitTailRows`). Aerial Ace, Psychic,
 * Thunderbolt, Double-Edge, Quick Attack, Body Slam, Ancient Power, Giga Drain, Ice Beam, Surf, Dig (the attack turn only: the charge turn is shape C),
 * Struggle, Rock Slide, Bubble Beam, Fire Blast, Magical Leaf, Fly (mmc1: second turn, s165 d11).
 */
const HPD8_SHAPE_A_MOVE_IDS: ReadonlySet<number> = new Set([332, 94, 85, 38, 98, 34, 246, 202, 58, 57, 91, 165, 157, 61, 126, 345, 53, 76, 44, 188, 89, 185, 56, 59, 19]);
/**
 * sta5 (docs/aud249-general-anim-sounds.md): the move-inflicted status bodies of sta4 (Flatter 260, Swagger 207, Spore 147, Toxic 92): the rows after the
 * body that put the next command (`stat` / `status`, then the stat or status animation) on the ROM row, net of the 2-row `stat` / `status` command.
 */
export const STA5_STATUS_BODY_TAIL_ROWS: ReadonlyMap<number, number> = new Map([[260, 4], [207, 5], [147, 0], [92, 7], [95, 0]]);
/**
 * lead2 (B1, docs/lead1m-rule-lead-design.md): the nine unaudited bodies the ROM measured as shape A (live + idle = len + 1, gap 4, counter lead = ROM lead):
 * Double Kick 24 (hit 1: lead 16; hit 2+ has no used-print anchor, so no lead and no tail), Icy Wind 196, Water Pulse 352, Facade 263, Mega Kick 25, Counter 68 (lead 4),
 * Comet Punch 4 and Doubleslap 3 (hit 1: lead 15), Mega Drain 72.
 */
const LEAD2_SHAPE_A_MOVE_IDS: ReadonlySet<number> = new Set([24, 196, 352, 263, 25, 68, 4, 72, 3]);
/**
 * lead3 (B2, docs/lead1m-rule-lead-design.md): the unmeasured plain hits ("A?") and +-1 bodies ("A~") of the appendix. LEAD3_MEASURED: the bodies whose ROM window (first HP-drain frame, Scene ON lab)
 * and matched frames improved with the rule: Shadow Ball 247, Rock Tomb 317, Psybeam 60, Crunch 242, Knock Off 282, Ice Punch 8, Headbutt 29, Slam 21, Flail 175, Metal Claw 232, Slash 163,
 * Mud-Slap 189, Fire Punch 7, and the non-5 counters Fury Swipes 154 (hit 1, lead 15), Low Kick 67 (8), Fury Cutter 210 (9), Psywave 149 (6), Horn Drill 32 (7).
 * LEAD3_PREDICTED: the other single-hit A? / A~ bodies with the plain counter 5, joined by the class (gap 4 by the next-event chain), not measured one by one.
 * Out: Night Shade 101 (no HP drain in either arm to compare), Signal Beam 324 / Mud Shot 341 / Dynamic Punch 223 / Covet 343 / Gust 16 (their pan-sweep SE rows score `extra` in the T1 census with the shifted clock), the trap / charge / flinch-turn bodies (Focus Punch, Fake Out, Whirlpool, Wrap, Fire Spin, Bind, Sand Tomb), and every multi-hit or variant-counter body not measured.
 */
const LEAD3_MEASURED_MOVE_IDS: readonly number[] = [247, 317, 60, 242, 282, 8, 29, 21, 175, 232, 163, 189, 7, 154, 67, 210, 149, 32];
const LEAD3_PREDICTED_MOVE_IDS: readonly number[] = [337, 315, 124, 51, 93, 52, 224, 290, 129, 231, 309, 306, 238, 211, 138, 161, 55, 348, 228, 314, 183, 87, 65, 62, 23, 323, 179, 172, 136, 75, 36, 326, 229, 152, 351, 327, 310, 299, 284, 190, 162, 158, 146, 122, 66, 330, 325, 257, 123, 27, 305, 304, 245];
const LEAD3_SHAPE_A_MOVE_IDS: ReadonlySet<number> = new Set([...LEAD3_MEASURED_MOVE_IDS, ...LEAD3_PREDICTED_MOVE_IDS]);
/**
 * lse2 (docs/hpd1-hp-hold.md): the no-hit status / stat bodies whose script lead (ROM `exec` rise -> `gAnimScriptActive`) is put in front of the body instead of
 * in the script tail: Leech Seed (lead 36), Cosmic Power (2), Calm Mind (2), Encore (2, turn 2). Their body SEs keep the move-body sound clock (calibrated on a 7-row lead; Encore 3),
 * so the sound clock is moved by `bodyLead - calibrated lead` (`lse2BodySoundAgeShift`).
 */
const LSE2_BODY_LEAD_MOVE_IDS: ReadonlySet<number> = new Set([73, 322, 347, 227]);
/** The lead each lse2 body's sound clock was calibrated on (Encore's 220-row body SEs sit 4 rows closer to the print release). */
const LSE2_SOUND_CLOCK_LEADS: ReadonlyMap<number, number> = new Map([[73, 7], [322, 7], [347, 7], [227, 3]]);
/**
 * lead4 (B3, docs/lead1m-rule-lead-design.md): the "S" status / stat bodies (Double Team, Protect, Light Screen, Rain Dance, Agility, Swords Dance, ...) whose script lead
 * (ROM `exec` rise -> `gAnimScriptActive`) is put in front of the body instead of after it. The row total is unchanged (the new script tail is the old one less the lead, the lead is
 * added in front), so only the body position and its sound clock move by `lead`. Only ids whose tail is presented (a post-row side, or a `LIVE_MOVE_SCRIPT_TAIL_TRAIL_ROWS` entry) are in:
 * for the others the lead would add frames. Held out (no presented tail): Growth 74, Recycle 278, 248, 244, 285, 144, 110. bwf1 added Fake Tears 313 (window 87 -> 84, idle lead row became the presented lead). ztl1 added Spikes 191, Foresight 193, Destiny Bond 194 and Feather Dance 297 (labs ztl1-*-player-on; Psych Up 244 is exact in its first-mover lab but 5 rows early as a second mover in T2 seed 7295, so it stays out).
 */
const LEAD4_S_LEAD_MOVE_IDS: ReadonlySet<number> = new Set([
  104, 182, 113, 240, 184, 108, 201, 204, 219, 266, 28, 241, 213, 97, 334, 230, 151, 133, 258, 14, 203, 197, 349, 254, 215, 312, 287, 107, 281, 180, 288, 195, 115, 103,
  277, 178, 43, 39, 148, 106, 275, 112, 321, 259, 319, 271, 339, 294, 272, 50, 269, 116, 191, 193, 194, 297, 313, 244, 285, 45, 81, 134, 159, 96, 150, 293, 54, 160,
]);
/**
 * lse4 (docs/hpd1-hp-hold.md lse3 table): Revenge 279 and Absorb 71 join the shape-A class (lead 5, gap 4). Absorb's accepted window is 2 rows short of the ROM's len + 1 (`LSE4_WINDOW_SHORT_ROWS`).
 */
const MAGNITUDE_MOVE_ID = 222;
const LSE4_SHAPE_A_MOVE_IDS: ReadonlySet<number> = new Set([279, 71, 222, 253]);
/**
 * hit1 (docs/hit1-move-hit-timing.md): Thunder Punch, lead1m's class B body (counter lead 5 = the ROM's, gap 4, s = +32: "fix the adapter window
 * first"). Its window is now the ROM's: the 10 idle lead rows (idle94) + 104 body rows + Cmd_end's 22 SE-wait rows = len 135 + 1 (liveMoveEndSeWaitRows),
 * so it is shape A: the lead in front, tail 6 - pre - post. ROM (frame catcher, t3 x 33): the body and the hit blink on the ROM's rows.
 */
// fpf1: Focus Punch (264), counter lead 5 in front as for Thunder Punch (T2 s310 d2 / s1415 d47: the post-hit clock was 9 rows ahead of the ROM, SE 152 -9 -> -5).
const HIT1_SHAPE_A_MOVE_IDS: ReadonlySet<number> = new Set([9, 264]);
// hsw1: Karate Chop (2), Mega Punch (5), Vice Grip (11), Gust (16), Rock Throw (88), Smelling Salt (265), Needle Arm (302), Mud Shot (341), Poison Tail (342), Covet (343):
// the one-hit bodies whose live window is the ROM's gAnimScriptActive length + 6 (labs hsw1-*-pfirst-on, bht1-*: window - A = 6) and whose hit SE was +1 / hp start -6
// = the shape-A signature (lead 5 in front + hit tail 1 close it exactly).
// Then Night Shade (101), Superpower (276), Luster Purge (295), Mist Ball (296), Silver Wind (318), Signal Beam (324): hp start -7..-9 -> 0 / -1 (Luster Purge, Signal Beam were -1: their body is 1 row short of A + 1, now carried as 1 short row in LSE4_WINDOW_SHORT_ROWS: lpm1 / mhl1). bwf2: Spark (209) / Dragon Breath (225) joined once their bodies were fixed to the ROM length (windows 117 / 87).
const HSW1_SHAPE_A_MOVE_IDS: ReadonlySet<number> = new Set([2, 5, 11, 16, 88, 265, 302, 341, 342, 343, 101, 276, 295, 296, 318, 324, 209, 225, 218, 216, 340, 291]);
// mhs1: Triple Kick (167), Bonemerang (155), Spike Cannon (131): hit 1 of the DoMultiHit / DoTripleKickAttack loops is shape A (labs mhs1-*-pfirst-on, aud242r spikecannon-player ROM trace). mhl1 (mhm1): Twineedle (41), Pin Missile (42), Rock Blast (350) joined (labs mhm1-*-pfirst-on, trim 7). mhm1: Fury Attack (31) and Icicle Spear (333) joined (labs mtr12-{furyattack,iciclespear}-next-*-on: hit 2 SEs +0 with trim 7). Bullet Seed stays out (no live adapter).
const MHS1_SHAPE_A_MOVE_IDS: ReadonlySet<number> = new Set([167, 155, 131, 42, 350, 41, 154, 31, 333]);
// wfb1: the trapping moves' first hit (Bind 20, Wrap 35, Fire Spin 83, Whirlpool 250, Sand Tomb 328, Clamp 128 (clp1: its live adapter's window is the ROM's len + 1, no window term)).
const WFB1_SHAPE_A_MOVE_IDS: ReadonlySet<number> = new Set([20, 35, 83, 250, 328, 128]);
const RMP1_SHAPE_A_MOVE_IDS: ReadonlySet<number> = new Set([37, 80, 200]);
// flc1: Fake Out (252), the first-turn flinch hit (labs fsl1-fo-{pl,fo,sand}-s1-on: A 65 -> 150, effectiveness SE 153, hit controller 154 = A end + 4, hp 188). The window was the ROM's A length + 3 rows, so the hit controller,
// its hp bar and everything after it (the flinched action's print) ran 7 rows early with the hit SE already exact.
const FLC1_SHAPE_A_MOVE_IDS: ReadonlySet<number> = new Set([252]);
const PFT1_SHAPE_A_MOVE_IDS: ReadonlySet<number> = new Set([283]);
// prs1: Present (217), the damage branch (presentdamagecalculation -> HitFromAtkAnimation): the hit's 7-row script lead (attackstring exec 3 -> attackanimation exec 11) and its gap 4 are the plain hit's.
const PRS1_SHAPE_A_MOVE_IDS: ReadonlySet<number> = new Set([217]);
// rcp6: Hyper Beam (63), the hit's script lead and gap 4 are the plain hit's (the body had no lead: its hit-animation command opened 5..8 rows early, every later row early with it).
const RCP6_SHAPE_A_MOVE_IDS: ReadonlySet<number> = new Set([63]);
// mtr5: the Metronome-reachable hit bodies of mtr4's live adapters join the plain-hit shape-A class (lead = the kernel counter, gap 4, hit tail 6 - pre - post): Pound 1, Cut 15, Tackle 33, Poison Sting 40, Strength 70, Bone Club 125, Horn Attack 30, Jump Kick 26.
const MTR5_SHAPE_A_MOVE_IDS: ReadonlySet<number> = new Set([1, 15, 33, 40, 70, 125, 30, 26]);
// mtr6: the Metronome-reachable hit bodies of mtr6's live adapters join the plain-hit shape-A class: Constrict 132, Scratch 10, Vine Whip 22.
const MTR6_SHAPE_A_MOVE_IDS: ReadonlySet<number> = new Set([132, 10, 22]);
// mtr8: the Metronome-reachable hit bodies of mtr8's live adapters join the plain-hit shape-A class: Arm Thrust 292, Vital Throw 233; mtr12: Rage 99, Fury Attack 31, Wing Attack 17, Icicle Spear 333; mtr13: Thundershock 84.
const MTR8_SHAPE_A_MOVE_IDS: ReadonlySet<number> = new Set([292, 233, 99, 31, 17, 333, 84, 274, 286, 354, 170, 268, 199, 221, 307, 308, 338, 141, 177, 344, 181, 311, 130]);
/**
 * msc1: the shape-A multi-hit bodies (every hit) move their audible SEs with the presented lead: the table clock (calibrated on a 7-row lead) is shifted by `lead - 6`, so the SE is
 * emitted 1 tick after its stamped ROM row, as the hit / effectiveness SE is (`MHS1_BODY_SOUND_TICK_LEAD`, `USED_MOVE_SOUND_LEAD`). Before, the stamp alone carried the `lead - 7` and play heard
 * the SE `lead - 6` rows early against its hit (Twineedle seed 363: effectiveness 65 / 62 rows after SE 160, ROM 56 / 56).
 */
const MHS1_BODY_SOUND_CLOCK_LEAD = 6;
const MHS1_BODY_SOUND_TICK_LEAD = 1;
/**
 * lse4 "gap-print": the lead is the kernel counter, the rows after the body are `T = 2 + gap - pre - post + s` with the ROM gap of the next command: a print (`printfromtable` / `printstring`) is
 * Delta + 1 (Recycle 3, the Razor Wind charge turn 7), any other next command is shape A (gap 4). Recycle 278, Razor Wind 13 (both turns).
 */
const LSE4_GAP_PRINT_MOVE_IDS: ReadonlySet<number> = new Set([278, 13]);
/** lse4 "lead-only": a body with no visible print after it (the ROM's gap is the generic action transition, played by `actionTransitionPauseFrames`): Wish 273. */
const LSE4_LEAD_ONLY_MOVE_IDS: ReadonlySet<number> = new Set([273]);
/** lse4: rows the accepted adapter window is short of the ROM's `len + 1` (`s`): Absorb (script runs 2 rows past the window), Razor Wind (len = live, both turns), Luster Purge 295 and Signal Beam 324 (lpm1: one row short of A + 1). Added to the rows after the body. */
export const LSE4_WINDOW_SHORT_ROWS: ReadonlyMap<number, number> = new Map([[71, 2], [13, 1], [295, 1], [324, 1], [20, -3], [328, 1], [247, 3]]);
/**
 * b4l "c-lead" (docs/aud251-s11-scoreboard-refresh.md b4m / b4l): the B4 status / hit bodies whose kernel lead (the instruction rows from the used print's release to `attackanimation`,
 * ROM L = A0 - R - 3: 9 / 9 / 7 / 7 / 7 / 7 / 4 / 6 / 8 / 9 / 7) is presented in front of the body, with the lead-only class's tail plus a per-id window adjust: the rows after the body the
 * ROM's next command (the status animation, stat, or hit animation) is off by once the lead is in (`C_LEAD_WINDOW_ADJUST`, ROM next command - engine next command). Thunder Wave 86, Stun Spore 78,
 * Sleep Powder 79, Sing 47, Grasswhistle 320, Confuse Ray 109, Curse 174, Lovely Kiss 142, Will-O-Wisp 261, Glare 137, Brick Break 280, Sweet Kiss 186 (cfs1: window adjust 2,
 * labs mechanic-sweet-kiss-{player,opponent}-luvdisc-*: every Confusion SE -2 -> +0). ssl1: Supersonic 48 = adjust 28 + sound clock lead 4 (the rows from the last ring's SE to the ROM's status animation: ring life 30, Cmd_end's SE wait 9, ...; labs ttf1-supersonic-*-on; docs/aud251-s11-scoreboard-refresh.md ssm1).
 */
export const C_LEAD_WINDOW_ADJUST: ReadonlyMap<number, number> = new Map([[47, 3], [142, 3], [280, 3], [186, 2], [261, 2], [137, 2], [109, 2], [174, 4], [320, -2], [86, 0], [78, 0], [79, 0], [77, 2], [48, 28], [298, 3], [139, 2]]);
/** The lead a c-lead body's sound table was fitted on when it is not the generic 7 (Confuse Ray's table was fitted on its own L = 6 lab, so its SEs already sit on the ROM frames). */
const C_LEAD_SOUND_CLOCK_LEADS: ReadonlyMap<number, number> = new Map([[109, 6], [48, 4]]);
/** The lead the S bodies' sound clock was calibrated on (the generic move-body clock, AGE_TO_SOUND_ROWS = 7). */
const LEAD4_SOUND_CLOCK_LEAD = 7;
/** Per-body clock leads (ROM minus ours on the 7 clock: Smokescreen / Metal Sound -2 (Scary Face: kse1, 184 = the 7 clock after its SE-wait window, labs exact), Sweet Scent -3 in the aud242 fixtures; Double Team, 98 of 190 T2 SEs, +2 before the shift is -4): their SEs sit closer to the print release. pmc1: Smokescreen 5 -> 7 (lab aud242k-smokescreen-player-on SE 135 / 159 +2 -> 0, T2 3 windows +2). */
const LEAD4_SOUND_CLOCK_LEADS: ReadonlyMap<number, number> = new Map([[108, 7], [184, 7], [319, 5], [230, 6], [104, 5], [191, 6], [193, 6], [159, 3], [96, 3], [150, 1]]);
/** `precedingRows`: the rows of the `stat` commands presented between the used print and the body (the S bodies' counter lead is those plus `bodyLeadFrames`). */
export function lse2BodySoundAgeShift(moveId: number, bodyLeadFrames: number | undefined, precedingRows = 0): number {
  if ((bodyLeadFrames ?? 0) <= 0) return 0;
  const calibrated = LSE2_SOUND_CLOCK_LEADS.get(moveId);
  if (calibrated !== undefined) return bodyLeadFrames! - calibrated;
  if (C_LEAD_WINDOW_ADJUST.has(moveId)) return bodyLeadFrames! - (C_LEAD_SOUND_CLOCK_LEADS.get(moveId) ?? LEAD4_SOUND_CLOCK_LEAD);
  if (MHS1_SHAPE_A_MOVE_IDS.has(moveId) && bodyLeadFrames! >= PLAIN_BODY_SOUND_LEAD_MIN_L) return bodyLeadFrames! - MHS1_BODY_SOUND_CLOCK_LEAD;
  return LEAD4_S_LEAD_MOVE_IDS.has(moveId) ? bodyLeadFrames! + precedingRows - (LEAD4_SOUND_CLOCK_LEADS.get(moveId) ?? LEAD4_SOUND_CLOCK_LEAD) : 0;
}
/**
 * lead2 (docs/lead1m-rule-lead-design.md): the move-body lead RULE. A body that matches a rule class presents the kernel's instruction-counter lead as its first
 * rows (`bodyLeadFrames`); the class says where the rows after the body come from. "shape-a": ROM window = live + idle - 1, gap 4, tail `6 - pre - post`
 * (`liveMoveHitTailRows`); "status-tail": the sta5 script-tail table; "lse2": the lse2 lead-first status bodies; "lead-table": the hpd4 bodies with explicit tails.
 * Every consumer asks one of the predicates below instead of testing its own id set, so a batch widens one class.
 */
export type BodyLeadRule = "lead-table" | "shape-a" | "status-tail" | "lse2" | "s-lead" | "gap-print" | "lead-only" | "c-lead";
const BODY_LEAD_RULE: ReadonlyMap<number, BodyLeadRule> = new Map<number, BodyLeadRule>([
  ...HPD4_BODY_LEAD_MOVE_IDS.map((id): [number, BodyLeadRule] => [id, "lead-table"]),
  ...[...HPD8_SHAPE_A_MOVE_IDS, ...LEAD2_SHAPE_A_MOVE_IDS, ...LEAD3_SHAPE_A_MOVE_IDS, ...LSE4_SHAPE_A_MOVE_IDS, ...HIT1_SHAPE_A_MOVE_IDS, ...HSW1_SHAPE_A_MOVE_IDS, ...MHS1_SHAPE_A_MOVE_IDS, ...WFB1_SHAPE_A_MOVE_IDS, ...RMP1_SHAPE_A_MOVE_IDS, ...FLC1_SHAPE_A_MOVE_IDS, ...PFT1_SHAPE_A_MOVE_IDS, ...PRS1_SHAPE_A_MOVE_IDS, ...RCP6_SHAPE_A_MOVE_IDS, ...MTR5_SHAPE_A_MOVE_IDS, ...MTR6_SHAPE_A_MOVE_IDS, ...MTR8_SHAPE_A_MOVE_IDS].map((id): [number, BodyLeadRule] => [id, "shape-a"]),
  ...[...STA5_STATUS_BODY_TAIL_ROWS.keys()].map((id): [number, BodyLeadRule] => [id, "status-tail"]),
  ...[...LSE2_BODY_LEAD_MOVE_IDS].map((id): [number, BodyLeadRule] => [id, "lse2"]),
  ...[...LEAD4_S_LEAD_MOVE_IDS].map((id): [number, BodyLeadRule] => [id, "s-lead"]),
  ...[...LSE4_GAP_PRINT_MOVE_IDS].map((id): [number, BodyLeadRule] => [id, "gap-print"]),
  ...[...LSE4_LEAD_ONLY_MOVE_IDS].map((id): [number, BodyLeadRule] => [id, "lead-only"]),
  ...[...C_LEAD_WINDOW_ADJUST.keys()].map((id): [number, BodyLeadRule] => [id, "c-lead"]),
]);
/** The body's lead is presented as `bodyLeadFrames` (not carried in `scriptTailRows`). */
export function bodyLeadRuleApplies(moveId: number): boolean {
  return BODY_LEAD_RULE.has(moveId);
}
/** The rows after the body are the shape-A hit tail `6 - pre - post`. */
export function bodyHitTailRuleApplies(moveId: number): boolean {
  return BODY_LEAD_RULE.get(moveId) === "shape-a";
}
/** The lead-first body keeps the audited hit-tail / status-tail composition (the render effect's age hold). */
export function bodyLeadTailCompositionApplies(moveId: number): boolean {
  const rule = BODY_LEAD_RULE.get(moveId);
  return rule === "shape-a" || rule === "status-tail" || rule === "s-lead" || rule === "gap-print" || rule === "c-lead";
}
export function bodyGapPrintRuleApplies(moveId: number): boolean {
  return BODY_LEAD_RULE.get(moveId) === "gap-print";
}
export function bodyCLeadRuleApplies(moveId: number): boolean {
  return BODY_LEAD_RULE.get(moveId) === "c-lead";
}
export function bodyLeadOnlyRuleApplies(moveId: number): boolean {
  return BODY_LEAD_RULE.get(moveId) === "lead-only";
}
export function bodySLeadRuleApplies(moveId: number): boolean {
  return BODY_LEAD_RULE.get(moveId) === "s-lead";
}
export function bodyStatusTailRuleApplies(moveId: number): boolean {
  return BODY_LEAD_RULE.get(moveId) === "status-tail";
}
export function bodyLse2RuleApplies(moveId: number): boolean {
  return BODY_LEAD_RULE.get(moveId) === "lse2";
}

/** cfa1: the per-hit lead of hits 2+ of a shape-A loop move (see MULTI_HIT_LOOP_LEAD_TRIM_ROWS); 0 for hit 1 (the used-print lead below) and every other move. */
function multiHitLoopHitLead(events: readonly BattleKernelSemanticEvent[], index: number, moveId: number): number {
  const label = events[index]!.provenance?.sourceLabel;
  const baseTrim = label === undefined ? undefined : MULTI_HIT_LOOP_LEAD_TRIM_ROWS.get(label);
  const trim = baseTrim !== undefined && label === "BattleScript_DoMultiHit" && MULTI_HIT_LOOP_LEAD_TRIM_7_MOVE_IDS.has(moveId) ? 7 : baseTrim;
  const plainTrim = baseTrim !== undefined && label === "BattleScript_DoMultiHit" && MULTI_HIT_LOOP_PLAIN_TRIM_7_MOVE_IDS.has(moveId) ? 7 : trim;
  if (trim === undefined || !MHS1_SHAPE_A_MOVE_IDS.has(moveId)) return 0;
  let nestedEnd: number | null = null;
  for (let i = index - 1; i >= 0; i -= 1) {
    const payload = events[i]!.payload;
    if (events[i]!.provenance?.sourceLabel === MULTI_HIT_LOOP_NESTED_ITEM_HEAL) { nestedEnd ??= instructionExecutionOf(events[i]!); continue; }
    if (payload.kind !== "message") continue;
    if (payload.messageId !== "STRINGID_EMPTYSTRING3" || events[i]!.provenance?.sourceLabel !== label) return 0;
    // mhc1: after a Shell Bell heal the rows count from the chain's last receipt (its controller waits are not rows), 5 rows more than the plain loop (ROM labs mhc1-sc-{player,opponent}-s*-on: hit 2+ SEs step 0).
    if (nestedEnd !== null) return Math.max(0, instructionExecutionOf(events[index]!) - (nestedEnd + 1) - trim + MULTI_HIT_LOOP_NESTED_LEAD_ROWS);
    return Math.max(0, instructionExecutionOf(events[index]!) - (instructionExecutionOf(events[i]!) + 1) - (multiHitLoopNestedEnd(events, index, events[i]!) === null ? plainTrim! : trim));
  }
  return 0;
}
function moveAnimationScriptLeadTiming(
  events: readonly BattleKernelSemanticEvent[],
  index: number,
  presentedSinceUsed: number | null,
  moveId: number,
): { scriptLeadFrames?: number; bodyLeadFrames?: number } {
  const animation = instructionExecutionOf(events[index]!);
  const loopLead = multiHitLoopHitLead(events, index, moveId);
  if (loopLead > 0) return { bodyLeadFrames: loopLead };
  for (let i = index - 1; i >= 0; i -= 1) {
    const candidate = events[i]!;
    const payload = candidate.payload;
    const chargeOpener = payload.kind === "message" && payload.messageId === "STRINGID_EMPTYSTRING3"
      && events[index]!.provenance?.sourceLabel === CHARGE_TURN_SCRIPT && candidate.provenance?.sourceLabel === CHARGE_TURN_SCRIPT;
    if (payload.kind !== "message" || (payload.messageId !== "STRINGID_USEDMOVE" && !chargeOpener)) continue;
    const used = instructionExecutionOf(candidate);
    const programCounter = candidate.provenance?.programCounter;
    if (programCounter === undefined || animation <= used) return {};
    if (BATTLE_SCRIPT_PROGRAM.instructions[programCounter + 1]?.opcodeName === "B_SCR_OP_WAITSTATE") {
      const waitLead = animation - (used + 1);
      return waitLead > 0 ? { scriptLeadFrames: waitLead } : {};
    }
    if (moveId === MAGNITUDE_MOVE_ID) {
      // mxp1: the body's script lead is counted from the Magnitude print's waitmessage (ROM: goto .. attackanimation 10 rows, A at +13 from the command).
      const magnitudePrint = events.slice(i + 1, index).find((e) => e.payload.kind === "message" && e.payload.messageId === "STRINGID_MAGNITUDESTRENGTH");
      if (magnitudePrint === undefined) return {};
      const magnitudeLead = animation - (instructionExecutionOf(magnitudePrint) + 1 + WAITMESSAGE_LONG_HOLD_FRAMES);
      return magnitudeLead > 0 ? { bodyLeadFrames: magnitudeLead } : {};
    }
    if (presentedSinceUsed === null || !bodyLeadRuleApplies(moveId) || (events[index]!.provenance?.sourceLabel === CHARGE_TURN_SCRIPT && !bodyGapPrintRuleApplies(moveId))) return {};
    const lead = animation - (used + 1) - presentedSinceUsed;
    return lead > 0 ? { bodyLeadFrames: lead } : {};
  }
  return {};
}

/**
 * bdt1 / chg2 (Scene ON): the attack turn of a two-turn move is a locked continuation with no move menu, so the engine's first command is the print. The ROM
 * runs the effect script first (EffectSemiInvulnerable -> SecondTurnSemiInvulnerable -> TryHit -> HitFromAtkString, or EffectSolarBeam / EffectRazorWind /
 * EffectSkyAttack -> TwoTurnMovesSecondTurn -> HitFromAccCheck), its `printstring` row at press + 6 + u (u = the print's kernel execution count: Dig / Fly /
 * Bounce / Dive 11, Solar Beam 12, Razor Wind 9; ROM labs bdt1-dig-{player,opponent}-on: 1043 press -> 1060 printstring ex2, the glyphs release 1081 ->
 * `attackanimation` 1087, A0 1089). The rows are typed as the message's scroll lead, so the print and the body's sounds start where the ROM's do. A one-turn use
 * (Solar Beam in sun) has no STATUS2_MULTIPLETURNS at the action's start and keeps its menu press.
 * chg3: a player-charger's turn has no press and its command starts 10 rows later than the ROM's effect-script row (turn-end command + 22 against the ROM's
 * MoveEnd + 19 / 20, with the charge turn now ending on the ROM): the player lead is 6 + u - 10 (chg2-{fly,dive,solarbeam,razorwind,skyattack,bounce}-player-on and
 * bdt1-dig-player-on, attack-turn SEs +10 .. +11 before, 0 .. -2 after).
 */
const TWO_TURN_MOVES: ReadonlySet<number> = new Set([13, 19, 76, 91, 130, 143, 291, 340]);
const MOVE_SOLAR_BEAM = 76;
const TWO_TURN_SECOND_PRINT_PRESS_ROWS = 6;
const TWO_TURN_PLAYER_NO_PRESS_ROWS = 10;
export const TWO_TURN_MISS_PRINT_EXTRA_ROWS = 1;
/**
 * ftp1 (s8108 d12 gen:219 +48 once cfs1's Levitate hold landed): a second-turn used print right after the "snapped out of its confusion" print
 * (`BattleScript_MoveUsedIsConfusedNoMore`, a separate presented command with its own hold) carries that script's wait rows in its instruction
 * execution (3 -> 78), which the lead above would count again (lead 84 against the ROM's 35: used glyph row 285 = ROM 285 after the change, the
 * Levitate print and the weather tick -1). The rows past the confusion print's execution that the lead does not owe are measured at 46 (one window); mmc1: 57 once a miss / status print before it runs the 11-row confirm walk (s8108 d12).
 * hih1: 68 once the confusion print itself opens on the action-transition rule (ACTION_TRANSITION_NEXT_PRINTS above; the 57 had absorbed that missing head transition): s8108 d12 keeps the ROM used glyph row 285
 * (ROM re-probe .integration/evidence/hih1/p3: window back at the +6 it had before the change).
 */
const CONFUSION_ENDED_SCRIPT = "BattleScript_MoveUsedIsConfusedNoMore";
export const TWO_TURN_AFTER_CONFUSION_PRINT_ROWS = 68;
/** cnf4: the foe's confusion-ended head that opens the turn (no MoveEnd before it): the head itself now sits on its ROM row (+10), so the gap to the used print owes 6 rows more (lab dig2-confend-dig-on, both scenes). */
export const TWO_TURN_AFTER_FIRST_CONFUSION_PRINT_ROWS = 74;
/**
 * dig5b (Scene ON; lab dig5b-bp-dig-on, T2J s3431 d1 / d19): bodies with no BODY_LEAD_RULE whose rows are already the ROM's up to the MoveEnd, so a locked release after them owes no placeholder
 * cover (twoTurnSecondPrintLead): Baton Pass (its switch chain runs `goto BattleScript_MoveEnd`; lab: the player's Dig release print ROM 980 after the foe's second Baton Pass, engine 981 = the turn's
 * own -5 start + the 7 cover rows -> 974 + 7 lead; turn-1 body rows -1 / +0) and Future Sight (lab dig5b-fs-dig-on turn 1: print, SE 189 / 184 and the next print exact; T2J s3431 d19 release print
 * ROM 816: the cover put it and every later row 7 late).
 */
const RELEASE_PREVIOUS_MODELLED_BODIES: ReadonlySet<number> = new Set([226, 248]);
function previousActionBodyIsPlaceholder(events: readonly BattleKernelSemanticEvent[], index: number, restIsModelled = false): boolean {
  let i = index - 1;
  while (i >= 0 && events[i]!.provenance?.sourceLabel === "BattleScript_MoveEnd") i -= 1;
  for (; i >= 0; i -= 1) {
    const e = events[i]!;
    if (e.provenance?.sourceLabel === "BattleScript_MoveEnd") return false;
    const payload = e.payload;
    if (payload.kind === "animation" && payload.animationId === "MOVE_ANIMATION") {
      const previousMove = battleMoveAnimationRequest(singlesBattler(payload.battler ?? -1, "two-turn previous body"), payload.target, payload.arguments).moveId;
      return !(restIsModelled && (previousMove === MOVE_REST || RELEASE_PREVIOUS_MODELLED_BODIES.has(previousMove))) && !bodyLeadRuleApplies(previousMove);
    }
  }
  return false;
}
/**
 * dgt1 (Scene ON; chg4-dig-lightscreen-on, T2 s3738 d47): the PLAYER's first charging turn of Dig / Fly / Dive / Bounce / Skull Bash / Sky Attack after another action with a
 * modelled body is 13 rows short from the charge print to the next action's used print (ROM: `BattleScriptFirstChargingTurn` animation end 468 -> print glyph 476 (the
 * orword / setmoveeffect / seteffectprimary / copybyte / printfromtable rows, 10 with the chg4 opener's 2 early rows), glyph -> `FirstTurnSemiInvulnerable+0x5` 560 (84
 * against the engine's 83), `MoveEnd` 562 -> the next turn's used print 585 (25 against 23)). The player's second-turn press lead (`twoTurnSecondPrintLead`) was cover for it;
 * the rows now sit where the ROM has them (a lead before the glyph, the hold after it) and the second turn drops the lead like the foe's (mmc1).
 */
// t13b: the FOE's charge print after a modelled action takes the same 8-row lead (Scene ON; lab t13b-dig-foe-sand-on: weather SE 219 734, SE 13 1006; T2 s8108 d6 / d14 / d19 / d22); the hold below stays player-only.
// nve1: 10 -> 8 with the opener's 2 rows moved back to the ROM (chg4-dig-lightscreen-on: glyph 476, strike-turn SE 141 808 / 1756, SE 13 846 / 1794 all exact).
const CHARGE_TURN_PLAYER_AFTER_ACTION_LEAD_ROWS = 8;
const CHARGE_TURN_PLAYER_AFTER_ACTION_HOLD_ROWS = 3;
/** tbd3: the 8-row lead is Dig's (opener execution 10); the glyph row sits E rows after the effect script start, so a shorter opener (Fly 7) opens the player's print that many rows earlier and the hold carries them (the foe's print has no ROM lab for it: unchanged). */
const CHARGE_TURN_AFTER_ACTION_LEAD_OPENER_EXECUTION = 10;
function nextMessageIsWrapTick(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  for (let i = index + 1; i < events.length; i += 1) {
    if (events[i]!.payload.kind === "message") return events[i]!.provenance?.sourceLabel === "BattleScript_WrapTurnDmg";
  }
  return false;
}
function chargeAfterActionOpenerShortfall(events: readonly BattleKernelSemanticEvent[], index: number): number {
  const opener = chargeTurnOpenerExecution(events, index);
  return opener === null ? 0 : Math.max(0, CHARGE_TURN_AFTER_ACTION_LEAD_OPENER_EXECUTION - opener);
}
/**
 * mix3 (Scene ON; lab mix3-dighail-plr-on, T2O 4669 d4): the hold above is the charge print's glyph -> `FirstTurnSemiInvulnerable+0x5` run into the next ACTION's used print. When the print is the turn's
 * last action the end-turn chain follows (`BattleScript_MoveEnd` + 8 rows -> `BattleScript_DamagingWeatherContinues+0x0`, pz1 / wtk1), which the ROM reaches 3 rows earlier than that action-to-action path
 * (print ROM 2399, engine 2402; SE 242 ROM 2520, engine 2523). Only when no action follows the tick in the same segment (census seed 14: the foe's next action prints right after it, there is no next segment to take the rows).
 */
function nextMessageIsDamagingWeatherTick(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  for (let i = index + 1; i < events.length; i += 1) {
    const event = events[i]!;
    if (event.payload.kind !== "message") continue;
    if (event.provenance?.sourceLabel !== "BattleScript_DamagingWeatherContinues") return false;
    return events.slice(i + 1).every((later) => later.payload.kind !== "message" || later.payload.messageId !== "STRINGID_USEDMOVE");
  }
  return false;
}
/**
 * tbd3 (Scene ON; ROM labs tbd2-{psn,brn,pp}-{dig,fly}-on): the same 3 rows are absent before the poison / burn tick that ends the turn (charge print -> tick print ROM 96 / 97, the hold gave 99 / 100). Unlike the
 * weather tick the locked turn behind it starts 3 rows earlier too (print -> next print unchanged, 117 / 121 / 124), so no handoff rows come back.
 */
function nextMessageIsStatusTick(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  for (let i = index + 1; i < events.length; i += 1) {
    const event = events[i]!;
    if (event.payload.kind !== "message") continue;
    const label = event.provenance?.sourceLabel;
    if (label !== "BattleScript_PoisonTurnDmg" && label !== "BattleScript_BurnTurnDmg") return false;
    return events.slice(i + 1).every((later) => later.payload.kind !== "message" || later.payload.messageId !== "STRINGID_USEDMOVE");
  }
  return false;
}
/**
 * sbs2 (Scene ON; ROM lab sbs2-digfoefirst-speedboost-on, score9 T2J ON seeds 4456 res19 / 3431 res1): a Speed Boost activation that ends the turn after the player's charge print is the same end-turn chain
 * as the weather tick: the ROM's `SpeedBoostActivates+0x7` SE 239 is 3 rows earlier than the action-to-action hold put it (ROM 543, engine 546), and the locked strike turn behind it starts on the same row.
 */
function nextMessageIsSpeedBoostTick(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  for (let i = index + 1; i < events.length; i += 1) {
    const event = events[i]!;
    if (event.payload.kind !== "message") continue;
    if (event.provenance?.sourceLabel !== "BattleScript_SpeedBoostActivates") return false;
    return events.slice(i + 1).every((later) => later.payload.kind !== "message" || later.payload.messageId !== "STRINGID_USEDMOVE");
  }
  return false;
}
function playerChargeTailMove(moveId: number | undefined): boolean {
  return moveId !== undefined && TWO_TURN_MOVES.has(moveId) && moveId !== MOVE_SOLAR_BEAM && !bodyGapPrintRuleApplies(moveId);
}
function playerChargePrintAfterModelledAction(
  events: readonly BattleKernelSemanticEvent[],
  index: number,
  beforeRules: BattleScriptRulesContext,
  actionSnapshot: BattleScriptActionMessageSnapshot | null | undefined,
  attacker = 0,
): boolean {
  const event = events[index]!;
  if (actionSnapshot?.attacker !== attacker || !playerChargeTailMove(actionSnapshot.currentMove) || (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0) return false;
  if (event.provenance?.sourceLabel !== CHARGE_TURN_SCRIPT || event.payload.kind !== "message" || event.payload.messageId === "STRINGID_EMPTYSTRING3") return false;
  for (let i = index - 1; i >= 0; i -= 1) {
    const candidate = events[i]!;
    if (candidate.provenance?.sourceLabel !== CHARGE_TURN_SCRIPT) return false;
    if (candidate.payload.kind === "message" && candidate.payload.messageId === "STRINGID_EMPTYSTRING3") {
      return events[i - 1]?.provenance?.sourceLabel === "BattleScript_MoveEnd" && !previousActionBodyIsPlaceholder(events, i);
    }
  }
  return false;
}
/**
 * lkc1 (Scene ON): a FOE's locked multi-turn move (Rollout, Ice Ball; Thrash, Petal Dance, Outrage) on a continuation turn has no menu of its own, and when it is the turn's first action the
 * ROM runs the effect script from the player's confirm press (press + 6 rows to `attackcanceler`, then the used print at `printstring` after u = 3 executions for EffectRollout, 4 for
 * EffectRampage's `accuracycheck`): the same 6 + u as the two-turn moves' second turn. The engine's print started at the press, so every row of the turn was 9 (Rollout / Ice Ball) or 10
 * (Rampage) early (ROM labs lkc1-iceball-d / lkc1-rollout-d / lkc1-outrage-d: print 691 -> 700, SE 137 +9; T2Y s8865 d2 / d4 / d6 / d7, Ice Ball -9 at every continuation start). After another
 * action's MoveEnd the transition already carries the row (lkc1-*-b: +2 exact) and the player's own locked turn has no press (a different term, lkc1-*-a / -c).
 */
const LOCKED_CONTINUATION_EXTRA_ROWS = 1;
const LOCKED_CONTINUATION_MOVES: ReadonlySet<number> = new Set([37, 80, 200, 205, 301]);
const LOCKED_CONTINUATION_PRINT_LABELS: ReadonlySet<string> = new Set(["BattleScript_EffectRollout", "BattleScript_EffectRampage"]);
function lockedContinuationPrintLead(
  event: BattleKernelSemanticEvent,
  beforeRules: BattleScriptRulesContext,
  actionSnapshot: BattleScriptActionMessageSnapshot | null | undefined,
  previous?: BattleKernelSemanticEvent,
): { leadFrames: number } | null {
  const currentMove = actionSnapshot?.currentMove;
  if (currentMove === undefined || (!LOCKED_CONTINUATION_MOVES.has(currentMove) && !TWO_TURN_MOVES.has(currentMove)) || actionSnapshot!.attacker !== 1 || (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0) return null;
  const head = event.payload.kind === "message" && event.payload.messageId === "STRINGID_PKMNISCONFUSED" && event.provenance?.sourceLabel === CONFUSION_HEAD_SCRIPT;
  if (!LOCKED_CONTINUATION_MOVES.has(currentMove) && !head) return null;
  const missAfterSunTick = !head && event.provenance?.sourceLabel === "BattleScript_PrintMoveMissed" && previous?.provenance?.sourceLabel === "BattleScript_SunlightContinues";
  if (!head && (event.payload.kind !== "message" || event.payload.messageId !== "STRINGID_USEDMOVE" || !(LOCKED_CONTINUATION_PRINT_LABELS.has(event.provenance?.sourceLabel ?? "") || missAfterSunTick))) return null;
  if (!missAfterSunTick && (beforeRules.battlers[1]!.status2 & BATTLE_SCRIPT_STATUS2_MASKS.STATUS2_MULTIPLETURNS) === 0) return null;
  if (previous?.provenance?.sourceLabel === "BattleScript_MoveEnd" || event.provenance?.instructionExecution === undefined) return null;
  // rlc1 (T2P s7640 d27, labs rlc1-rollout-sh-s9): the "snapped out of confusion" head's own hold already runs to the ROM's used print (head glyph 1260 -> EffectRollout glyph 1364 = the engine's 105 rows), and the
  // used print's execution u (69) counts that script's wait rows: 6 + u + 1 would count them twice (glyph and every later row +77).
  if (previous?.payload.kind === "message" && previous.provenance?.sourceLabel === CONFUSION_ENDED_SCRIPT) return null;
  if (head) return { leadFrames: TWO_TURN_SECOND_PRINT_PRESS_ROWS + event.provenance.instructionExecution + LOCKED_CONTINUATION_EXTRA_ROWS };
  // fpr1: no menu press here, so no extra row on top of the 6 + u (ROM labs fpr1-pdsun-s1-on; T2M s7921 d14: tick end -> `PrintMoveMissed+0x1` print is 14 rows, the engine's message opens 5 after the tick end).
  if (missAfterSunTick) return { leadFrames: TWO_TURN_SECOND_PRINT_PRESS_ROWS + event.provenance.instructionExecution };
  return { leadFrames: TWO_TURN_SECOND_PRINT_PRESS_ROWS + event.provenance.instructionExecution + LOCKED_CONTINUATION_EXTRA_ROWS };
}
/**
 * cnf4 (Scene ON; lab dig2-confend-dig-on, T2L 1489 d14): the foe's locked continuation turn (the Dig / Fly / ... strike) has no menu of its own, so the engine's first command opens on the
 * press while the ROM runs the effect script 6 rows later and the confusion-ended head (`BattleScript_MoveUsedIsConfusedNoMore+0x3`, execution 3) at +3 more, +1 for the print:
 * the head opened 10 rows early (the same 6 + u + 1 as lkc1's confused head). The turn's used print then follows the head's own hold (TWO_TURN_AFTER_CONFUSION_PRINT_ROWS).
 */
function confusionEndedHeadOfLockedTurnLead(
  event: BattleKernelSemanticEvent,
  beforeRules: BattleScriptRulesContext,
  actionSnapshot: BattleScriptActionMessageSnapshot | null | undefined,
  previous?: BattleKernelSemanticEvent,
): { leadFrames: number } | null {
  if (actionSnapshot?.attacker !== 1 || event.payload.kind !== "message" || event.payload.messageId !== "STRINGID_PKMNHEALEDCONFUSION" || event.provenance?.sourceLabel !== CONFUSION_ENDED_SCRIPT) return null;
  if ((beforeRules.battlers[1]!.status2 & BATTLE_SCRIPT_STATUS2_MASKS.STATUS2_MULTIPLETURNS) === 0) return null;
  if (previous?.provenance?.sourceLabel === "BattleScript_MoveEnd" || event.provenance.instructionExecution === undefined) return null;
  return { leadFrames: TWO_TURN_SECOND_PRINT_PRESS_ROWS + event.provenance.instructionExecution + LOCKED_CONTINUATION_EXTRA_ROWS };
}
// cnf7a: the player's locked second turn behind the head takes the same two leads (labs cnf7-{rw,dig,fly,solar}-p1-on).
const TWO_TURN_USED_PRINT_AFTER_CONFUSED_HEAD_ROWS = 5;
const TWO_TURN_USED_PRINT_AFTER_UNHURT_CONFUSED_HEAD_ROWS = 13;
function twoTurnUsedPrintAfterConfusedHead(event: BattleKernelSemanticEvent, previous?: BattleKernelSemanticEvent): boolean {
  return event.payload.kind === "message" && event.payload.messageId === "STRINGID_USEDMOVE" && event.provenance?.sourceLabel === "BattleScript_HitFromAtkString"
    && (previous?.payload.kind === "status-animation" || previous?.payload.kind === "message") && previous.provenance?.sourceLabel === CONFUSION_HEAD_SCRIPT;
}
/**
 * dgo1 (Scene OFF; ROM lab dig3-rwmiss-off, T2J s3431 d15): the foe's Razor Wind release that misses the digger (`BattleScript_PrintMoveMissed`) right after the player's Dig charge turn prints its used string u rows
 * after the effect script starts (u = 9: lab miss print 350 against the engine's 341, every later row of the turn, the Dig strike's print and SE included, 9 early), while the transition after another action's MoveEnd carries no row in OFF.
 */
const RAZOR_WIND_MOVE_ID = 13;
function foeRazorWindMissPrintLeadSceneOff(
  event: BattleKernelSemanticEvent,
  actionSnapshot: BattleScriptActionMessageSnapshot | null | undefined,
  previous: BattleKernelSemanticEvent | undefined,
): { leadFrames: number } | null {
  if (actionSnapshot?.attacker !== 1 || actionSnapshot.currentMove !== RAZOR_WIND_MOVE_ID || event.payload.kind !== "message" || event.provenance?.sourceLabel !== "BattleScript_PrintMoveMissed") return null;
  if (previous?.provenance?.sourceLabel !== "BattleScript_MoveEnd" || event.provenance.instructionExecution === undefined) return null;
  return { leadFrames: event.provenance.instructionExecution };
}
/**
 * sth1 (Scene ON; lab sth1-sbeam-shellbell-on, T2G s2594 d14: ROM print 707 against the engine's 708, release SE +17): the previous action's held-item heal (battle_scripts/ItemHealHP_Ret, called from
 * BattleScript_MoveEnd, whose `MoveEnd+0x6` runs before the next effect script) is the action's last event, so the release print is the one that follows another action's MoveEnd and already sits on its ROM row.
 */
function endsAtMoveEndItemHealTail(previous?: BattleKernelSemanticEvent): boolean {
  return (previous?.payload.kind === "hp-change" && (previous.provenance?.sourceLabel === "BattleScript_ItemHealHP_Ret" || previous.provenance?.sourceLabel === ITEM_HEAL_REMOVE_ITEM_SCRIPT))
    || endsAtMoveEndSleepCureBerryTail(previous);
}
/**
 * tbd4 (Scene ON; ROM lab tbd4-sand-rest-dive-on, T2G s3356 res4: a Rest turn's Chesto Berry cure, then the locked Dive strike's used print): the berry cure (`BattleScript_BerryCureSlpRet`, MoveEnd's item
 * effect, its `removeitem` the action's last event) is the same MoveEnd tail as the item heal above: the strike's print sat on its ROM row (ROM message -> print 130 rows, the engine's 147: the press lead 17 not owed after another action).
 */
function endsAtMoveEndSleepCureBerryTail(previous?: BattleKernelSemanticEvent): boolean {
  return previous?.payload.kind === "set-battler-item" && previous.provenance?.sourceLabel === BERRY_CURE_SLP_SCRIPT;
}
/**
 * dig5 (Scene ON; labs dig5-eqmiss-{fly,bounce}-on, T2D s48 d10 / T2Q s4333 d27: the foe's Fly release print and every row after it +15 .. +16): a spread move that misses a semi-invulnerable target
 * (`BattleScript_HitAllWithUndergroundBonusMissed`: `resultmessage; moveendto MOVEEND_NEXT_TARGET; end`) leaves no `BattleScript_MoveEnd` receipt, so the foe's locked release after it kept the press lead
 * that the transition already carries after a MoveEnd (bht1); the ROM's miss print -> release print gap is 107, the engine's 123.
 */
const UNDERGROUND_BONUS_MISSED_SCRIPT = "BattleScript_HitAllWithUndergroundBonusMissed";
/**
 * sbs3 (Scene ON; ROM lab mtr17-skullbash-next-player-on): the player's Skull Bash strike print (`BattleScript_HitFromAtkString+0x1`, no menu press) opens 2 rows after the ROM's with the generic 6 - 10 + u lead
 * (print 590 against the engine's 592); every SE of the strike turn follows it.
 */
const SKULL_BASH_STRIKE_PRINT_TRIM_ROWS = 2;
/** sbs3 (ROM lab chg5-skullbash-foefirst-wg-on): the strike's print after the foe's action (its MoveEnd) is 1 row later than the transition puts it (ROM 916, engine 915). */
const SKULL_BASH_STRIKE_AFTER_ACTION_LEAD_ROWS = 1;
function twoTurnSecondPrintLead(
  events: readonly BattleKernelSemanticEvent[],
  index: number,
  event: BattleKernelSemanticEvent,
  beforeRules: BattleScriptRulesContext,
  actionSnapshot: BattleScriptActionMessageSnapshot | null | undefined,
  previous?: BattleKernelSemanticEvent,
): { leadFrames: number } | null {
  const lockedLead = lockedContinuationPrintLead(event, beforeRules, actionSnapshot, previous);
  if (lockedLead !== null) return lockedLead;
  const currentMove = actionSnapshot?.currentMove;
  const sceneOff = (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0;
  if (!sceneOff && currentMove !== undefined && (TWO_TURN_MOVES.has(currentMove) || LOCKED_CONTINUATION_MOVES.has(currentMove))) {
    const confusionEndedHead = confusionEndedHeadOfLockedTurnLead(event, beforeRules, actionSnapshot, previous);
    if (confusionEndedHead !== null) return confusionEndedHead;
  }
  if (currentMove === undefined || !TWO_TURN_MOVES.has(currentMove)) return null;
  if (!sceneOff && twoTurnUsedPrintAfterConfusedHead(event, previous)) return { leadFrames: previous?.payload.kind === "message" ? TWO_TURN_USED_PRINT_AFTER_UNHURT_CONFUSED_HEAD_ROWS : TWO_TURN_USED_PRINT_AFTER_CONFUSED_HEAD_ROWS };
  // cnf7b (Scene OFF; labs cnf7-{rw,dig,fly}-f1-s1-off: the used print 5 / 7 / 7 rows late, every later row of the turn too): the foe's press lead, and 2 more rows when the head runs on an invisible attacker (no confusion animation). The player's OFF turn is exact without it.
  if (sceneOff && actionSnapshot!.attacker === 1 && twoTurnUsedPrintAfterConfusedHead(event, previous) && previous?.payload.kind === "message") {
    return { leadFrames: TWO_TURN_USED_PRINT_AFTER_CONFUSED_HEAD_ROWS + ((beforeRules.battlers[1]!.status3 & BATTLE_SCRIPT_STATUS3_SEMI_INVULNERABLE) !== 0 ? 2 : 0) };
  }
  const firstInTurnConfusionEndedHead = actionSnapshot!.attacker === 1 && previous?.payload.kind === "message" && previous.provenance?.sourceLabel === CONFUSION_ENDED_SCRIPT
    && events[index - 2]?.provenance?.sourceLabel !== "BattleScript_MoveEnd";
  if (sceneOff && !firstInTurnConfusionEndedHead) return foeRazorWindMissPrintLeadSceneOff(event, actionSnapshot, previous);
  if (event.payload.kind !== "message" || event.payload.messageId !== "STRINGID_USEDMOVE"
    || (event.provenance?.sourceLabel !== "BattleScript_HitFromAtkString" && event.provenance?.sourceLabel !== "BattleScript_HitFromAccCheck" && event.provenance?.sourceLabel !== "BattleScript_PrintMoveMissed")) return null;
  if ((beforeRules.battlers[actionSnapshot!.attacker]!.status2 & BATTLE_SCRIPT_STATUS2_MASKS.STATUS2_MULTIPLETURNS) === 0) return null;
  // rcp1 (T2Z s6395 d13 / d17 / d20, labs rcp1-flymiss{,ls}-on): the FOE's locked second turn that misses (SemiInvulnerableMiss -> PrintMoveMissed) prints its used string at press + 6 + u + 1 like the hit path;
  // the player's miss after a Focus Punch pre-pass (T2 s1415) is not measured (+9 worse), so it keeps no lead.
  if (event.provenance?.sourceLabel === "BattleScript_PrintMoveMissed" && actionSnapshot!.attacker !== 1) return null;
  const exec = event.provenance.instructionExecution;
  // ttb1 / mmc1: the press lead is a locked continuation's (mmc1: for the foe's Dig / Fly / Bounce too, once the miss / status continuation runs the confirm walk; dgt1: for the player's too, its charge tail now carrying the rows); after another action's MoveEnd the transition already carries the print's ROM row (bht1: residual 0 after KC / Slash / super effective / asleep). A placeholder previous body (a move with no live adapter and no body-lead rule, e.g. Growl) is 21 .. 27 rows short and keeps the lead as cover; Tackle is a live body since mtr4 (mtr5: in `MTR5_SHAPE_A_MOVE_IDS`, so the lead is dropped: ttf1-solarbeam-slowfoe-tackle-on SE 201 ROM 1288, engine 1286).
  if (currentMove === MOVE_SKULL_BASH_ID && actionSnapshot!.attacker === 0 && previous?.provenance?.sourceLabel === "BattleScript_MoveEnd" && !previousActionBodyIsPlaceholder(events, index, true)) return { leadFrames: SKULL_BASH_STRIKE_AFTER_ACTION_LEAD_ROWS };
  // chg6 (round replay 2180135 T2 Scene ON, ROM `gBattlescriptCurrInstr` per frame): Razor Wind too. The foe's super-effective print's waitmessage end W -> MoveEnd, `moveend` (two sprite calls), `end`,
  // `EffectRazorWind` + `TwoTurnMovesSecondTurn` + `HitFromAccCheck` up to `attackstring` (9 executions) -> the strike glyph at W + 20, which the transition already gives; the press lead 6 - 10 + 9 = 5 put it at
  // W + 25. Its lse4 gap-print body rule (why `playerChargeTailMove` leaves it out) is the body's, not this print's.
  if ((currentMove === MOVE_SOLAR_BEAM || currentMove === RAZOR_WIND_MOVE_ID || actionSnapshot!.attacker === 1 || playerChargeTailMove(currentMove)) && (previous?.provenance?.sourceLabel === "BattleScript_MoveEnd" || endsAtMoveEndItemHealTail(previous) || previous?.provenance?.sourceLabel === UNDERGROUND_BONUS_MISSED_SCRIPT) && !previousActionBodyIsPlaceholder(events, index, true)) return null;
  const afterConfusionPrint = previous?.payload.kind === "message" && previous.provenance?.sourceLabel === CONFUSION_ENDED_SCRIPT && previous.provenance.instructionExecution !== undefined
    ? previous.provenance.instructionExecution + (firstInTurnConfusionEndedHead ? TWO_TURN_AFTER_FIRST_CONFUSION_PRINT_ROWS : TWO_TURN_AFTER_CONFUSION_PRINT_ROWS) : 0;
  return { leadFrames: TWO_TURN_SECOND_PRINT_PRESS_ROWS - (actionSnapshot!.attacker === 0 ? TWO_TURN_PLAYER_NO_PRESS_ROWS : 0) + exec - afterConfusionPrint + (event.provenance.sourceLabel === "BattleScript_PrintMoveMissed" ? TWO_TURN_MISS_PRINT_EXTRA_ROWS : 0) - (currentMove === MOVE_SKULL_BASH_ID && actionSnapshot!.attacker === 0 ? SKULL_BASH_STRIKE_PRINT_TRIM_ROWS : 0) };
}
/**
 * chg2 (Scene ON; generalizes bdt1's Dig value): a charge-turn body (BattleScriptFirstChargingTurn) plays its sounds on the ROM's own script rows, but the
 * generic sound clock assumes the used print's release reaches `gAnimScriptActive` (A0) 10 rows later (R -> A0 = 10). The presented box command always starts at
 * the same row while the ROM reaches the charge script's opener (STRINGID_EMPTYSTRING3, kernel instruction execution E) E rows after the effect script's first
 * row, so R -> A0 = E - 6: bdt1-dig / chg2-{fly,bounce,dive,solarbeam,razorwind,skyattack}-{player,opponent}-on, ROM first SE exactly (E 10 / 7 / 10 / 9 / 9 / 6 / 6
 * -> R -> A0 4 / 1 / 4 / 3 / 3 / 0 / 0 on the ROM). The sound clock moves by 10 - (E - 6) rows; the command's duration and pixels are untouched (the Fly
 * charge turn's pixels match the ROM at the present duration, a 3-row earlier body made it worse).
 */
const CHARGE_TURN_SOUND_LEAD_BASE_ROWS = 16;
/**
 * chg3 (Scene ON): after the charge print the ROM's chain to the next action is E - 2 rows longer than the presented one (opener execution E: the next action's SEs
 * were 4 .. 8 rows early on chg2-{fly,dive,solarbeam,skyattack,bounce}-{player,opponent}-on and bdt1-dig-player-on; E - 2 = 4 + (E - 6), the ROM's A0 lies E - 6 rows
 * after the command start and the release -> next row gap is 4 more). The charge print's glyph row is exact (chg161), so the rows are the print's hold. Razor Wind
 * (gap-print class) already carries them before its glyph.
 */
const CHARGE_TURN_CHAIN_BASE_ROWS = 2;
/**
 * ttb1 (Scene ON; stm1 item 2): a confused charger's first turn returns from BattleScript_MoveUsedIsConfused to `FirstChargingTurn+0` and its SE sits 25 rows after
 * that row (T2 s8108 d11: ROM 512 -> 5 x SE 175 at 537 ..., the same +25 as the clean turn), while the engine's opener message (min 8) starts the animation command 8
 * rows after it: 28 - (25 - 8) = 11.
 */
const CHARGE_TURN_AFTER_CONFUSION_SOUND_LEAD_ROWS = 11;
/**
 * dig5 (Scene ON; T2C s3753 d22 Dig SE 175 +10, T2J s9065 d5 Fly SE 132 +10): the same detour through `BattleScript_MoveUsedIsConfusedNoMore` (the confusion ended on the charger's own turn,
 * `return` to `FirstChargingTurn+0`) is presented as its own command too, so the opener's animation clock ran the generic 28 rows late instead of the ROM's +25 from that row; lead 10 puts both SEs on the ROM row.
 */
const CHARGE_TURN_AFTER_CONFUSION_ENDED_SOUND_LEAD_ROWS = 10;
/**
 * dgt1 (Scene ON): the same detour after a wake-up / thaw (`BattleScript_MoveUsedWokeUp` returns to `FirstChargingTurn+0`; T2 s2230 d5, the only ROM window: SE 203 ROM 116 against
 * engine 129 after the commit, every later row of the turn within 1). The clock runs 13 rows late there.
 */
const CHARGE_TURN_AFTER_WAKE_UP_SOUND_LEAD_ROWS = 13;
/**
 * dvd1 (Scene ON; labs dvd1-dig2-on / dvd1-dig2slow-on, T2R s1333 d20): a charge turn whose target is itself semi-invulnerable emits no MoveEnd sprite-visibility receipt, so the
 * action-transition gap never fires and the next action's `PrintMoveMissed` used print opens 30 rows (script resume -> glyph: MoveEnd chain, SemiInvulnerableTryHit / Miss) too early.
 * The chain carry (chb3) that would otherwise lengthen that print's hold is part of those rows (ROM used -> miss gap 52, not 60).
 */
const CHARGE_CHAIN_SEMI_INVULNERABLE_MISS_LEAD_ROWS = 30;
function chargeChainMissLeadApplies(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  if (events[index]!.provenance?.sourceLabel !== "BattleScript_PrintMoveMissed") return false;
  for (let i = index - 1; i >= 0; i -= 1) {
    const candidate = events[i]!;
    if (candidate.payload.kind === "set-battler-sprite-visibility" && candidate.provenance?.opcodeName === "B_SCR_OP_MOVEEND") return false;
    if (candidate.provenance?.sourceLabel === CHARGE_TURN_SCRIPT) return true;
  }
  return false;
}
/**
 * sth1 (Scene ON; labs sth1-dig-{thrash,rollout}-on, T2I s2704 d5 / T2M s4963 d16): the foe's locked continuation that misses the digger (`PrintMoveMissed`, or Rollout's `EffectRollout` head into `MoveMissed`) after the player's Dig / Fly /
 * Dive / Bounce charge turn: the ROM's used -> `MoveMissed` print gap is 59 (63 for Rollout) with or without the charge MoveEnd receipt before it (dvd1 lab: 52 with the 30-row lead), so the
 * chain carry of the charge turn (8 rows) is not added to that print's hold (the engine held 67 / 71, every later row of the turn +8).
 */
function chargeChainCarryAbsorbedByMiss(carried: { attacker: number | undefined; semiInvulnerable: boolean }, events: readonly BattleKernelSemanticEvent[], index: number, attacker: number | undefined): boolean {
  if (!carried.semiInvulnerable || carried.attacker === attacker || attacker !== 1) return false;
  if (events[index]!.provenance?.sourceLabel === "BattleScript_PrintMoveMissed") return true;
  for (let i = index + 1; i < events.length; i += 1) {
    const next = events[i]!;
    if (next.payload.kind === "message" && next.payload.messageId === "STRINGID_USEDMOVE") return false;
    if (next.provenance?.sourceLabel === "BattleScript_MoveMissed") return true;
  }
  return false;
}
/** dig2: the turn's Focus Punch set-up (`BattleScript_FocusPunchSetUp`, run before action 1) precedes a charger's opener without being a head detour of that action. */
function chargeOpenerDetourBefore(before: BattleKernelSemanticEvent | undefined, opener: BattleKernelSemanticEvent): before is BattleKernelSemanticEvent {
  return before !== undefined && instructionExecutionOf(before) < instructionExecutionOf(opener) && before.provenance?.sourceLabel !== FOCUS_PUNCH_SETUP_SCRIPT;
}
function chargeTurnOpenerExecution(events: readonly BattleKernelSemanticEvent[], index: number): number | null {
  for (let i = index - 1; i >= 0; i -= 1) {
    const candidate = events[i]!;
    if (candidate.provenance?.sourceLabel !== CHARGE_TURN_SCRIPT) return null;
    if (candidate.payload.kind === "message" && candidate.payload.messageId === "STRINGID_EMPTYSTRING3") {
      const before = events[i - 1];
      if (chargeOpenerDetourBefore(before, candidate)) return null;
      return instructionExecutionOf(candidate);
    }
  }
  return null;
}
function chargeTurnChainRows(events: readonly BattleKernelSemanticEvent[], index: number, moveId: number | undefined): number {
  if (moveId === undefined || !TWO_TURN_MOVES.has(moveId) || bodyGapPrintRuleApplies(moveId)) return 0;
  const opener = chargeTurnOpenerExecution(events, index);
  return opener === null ? 0 : Math.max(0, opener - CHARGE_TURN_CHAIN_BASE_ROWS);
}
/**
 * chb2 (Scene ON; labs chg2-{bounce,dive,solarbeam,fly,skyattack}-{player,opponent}-on, bdt1-dig-*-on, ISSUES #219): a first charging turn that is the turn's first action presents the E - 2 rows
 * the ROM spends between the effect script's start and the opener's print (EMPTYSTRING3: the box clears E - 2 rows after the engine's box, ppreduce / attackanimation / waitanimation / the
 * glyph keep their box-relative rows, chg161) as a plain pause BEFORE the box (chb1 had them after the body: glyph exact, box E - 2 early). The rows after another modelled action are the
 * print's `leadFrames` (CHARGE_TURN_PLAYER_AFTER_ACTION_LEAD_ROWS), so they are not added again.
 */
function chargeTurnBoxLeadRows(
  events: readonly BattleKernelSemanticEvent[],
  index: number,
  beforeRules: BattleScriptRulesContext,
): number {
  const box = events[index]!;
  if (box.provenance?.sourceLabel !== CHARGE_TURN_SCRIPT || (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0) return 0;
  let moveId: number | undefined;
  for (let i = index + 1; i < events.length; i += 1) {
    const candidate = events[i]!;
    if (candidate.provenance?.sourceLabel !== CHARGE_TURN_SCRIPT) break;
    if (candidate.payload.kind === "animation" && candidate.payload.animationId === "MOVE_ANIMATION" && moveId === undefined) {
      moveId = battleMoveAnimationRequest(singlesBattler(candidate.payload.battler ?? -1, "charge turn"), candidate.payload.target, candidate.payload.arguments).moveId;
      continue;
    }
    if (candidate.payload.kind !== "message" || candidate.payload.messageId === "STRINGID_EMPTYSTRING3") continue;
    const snapshot = candidate.payload.actionSnapshot ?? null;
    if (playerChargePrintAfterModelledAction(events, i, beforeRules, snapshot) || playerChargePrintAfterModelledAction(events, i, beforeRules, snapshot, 1)) return 0;
    break;
  }
  const opener = moveId === undefined || !TWO_TURN_MOVES.has(moveId) ? null : chargeTurnOpenerExecution(events, index + 1);
  return opener === null ? 0 : Math.max(0, opener - CHARGE_TURN_CHAIN_BASE_ROWS);
}
/** chb2: the body command starts `rows` later than it did before the pause, so its sound clock runs that much further ahead of the presented rows. */
function chargeBoxLeadSoundLead(lead: { soundAgeLeadFrames?: number }, rows: number, boxRowsMoved = 0): { soundAgeLeadFrames?: number } {
  return rows > 0 && lead.soundAgeLeadFrames !== undefined ? { soundAgeLeadFrames: lead.soundAgeLeadFrames + rows - boxRowsMoved } : lead;
}
/**
 * dgh3 (Scene ON): a charge turn that opens the resolution keeps the Fight menu up until the ROM's empty box (A + 10 + E - 2 rows, labs dgh3-bounce-plr / dgh3-fly-foe),
 * so chb2's pre-box rows are the confirm handoff's hold (the menu stays drawn), not a blank pause command. Returns those rows (0 = the pause command presents them).
 */
function firstActionChargeMenuHoldRows(
  events: readonly BattleKernelSemanticEvent[],
  beforeRules: BattleScriptRulesContext,
  sourceDecision: BattleResolutionPresentationState["sourceDecision"],
  handoff: { forced?: unknown } | null | undefined,
): number {
  if (sourceDecision.kind !== "use-move" || handoff === null || handoff === undefined || handoff.forced !== undefined
    || (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0) return 0;
  const index = events.findIndex((event) => event.payload.kind !== "set-battler-pp-data");
  const box = events[index];
  if (box === undefined || box.payload.kind !== "message" || box.payload.messageId !== "STRINGID_EMPTYSTRING3"
    || box.provenance?.sourceLabel !== CHARGE_TURN_SCRIPT || battleResolutionOpensWithFocusPunchPrePass(events)) return 0;
  return chargeTurnBoxLeadRows(events, index, beforeRules);
}
function chargeTurnSoundLead(events: readonly BattleKernelSemanticEvent[], index: number): { soundAgeLeadFrames?: number } {
  if (events[index]!.provenance?.sourceLabel !== CHARGE_TURN_SCRIPT) return {};
  for (let i = index - 1; i >= 0; i -= 1) {
    const candidate = events[i]!;
    if (candidate.provenance?.sourceLabel !== CHARGE_TURN_SCRIPT) return {};
    if (candidate.payload.kind === "message" && candidate.payload.messageId === "STRINGID_EMPTYSTRING3") {
      // A charger that woke up / thawed first (s2230 Bounce, E = 79) reaches the opener after a detour presented as its own commands: E is no longer the rows to the animation.
      const before = events[i - 1];
      if (chargeOpenerDetourBefore(before, candidate) && before.provenance?.sourceLabel !== "BattleScript_MoveEnd") {
        if (before.provenance?.sourceLabel === CONFUSION_HEAD_SCRIPT) return { soundAgeLeadFrames: CHARGE_TURN_AFTER_CONFUSION_SOUND_LEAD_ROWS };
        if (before.provenance?.sourceLabel === CONFUSION_ENDED_SCRIPT) return { soundAgeLeadFrames: CHARGE_TURN_AFTER_CONFUSION_ENDED_SOUND_LEAD_ROWS };
        return before.provenance?.sourceLabel === WAKE_UP_SCRIPT ? { soundAgeLeadFrames: CHARGE_TURN_AFTER_WAKE_UP_SOUND_LEAD_ROWS } : {};
      }
      return { soundAgeLeadFrames: CHARGE_TURN_SOUND_LEAD_BASE_ROWS - instructionExecutionOf(candidate) };
    }
  }
  return {};
}
/**
 * bdt1 / rhp1 (Scene ON): Rest's body (move 156: its SE_M_SNORE) plays on the ROM row (A0 + 1 = 1312 on rst1-pl-dig-s1-on). Once the second print and the status-icon sit on the
 * ROM rows (rhp1: the status pause is the 38-row OFF value) the body's script lead is 3 (A0 - R - 3) and the pmc1 formula 7 - L gives soundAgeLeadFrames +4 (bdt1's -2 fitted the 6-row early print).
 */
const MOVE_REST = 156;
const MOVE_FOCUS_PUNCH = 264;
const REST_SOUND_LEAD_ROWS = 4;
/**
 * pmc1: the opposite case, bodies whose script lead L is shorter than the clock's 7 (soundAgeLeadFrames = 7 - L; every SE of the body late by the same rows in the ROM labs and T2):
 * Wish 273 +5 (aud242k-wish-player-on, SE_M_REFLECT 91 / 96), Future Sight 248 +5 (etp1-futuresight-on), Soft Boiled 135 +5 (aud242r-softboiled-player-on),
 * Belly Drum 187 +4 (species-audit-golem-prep5-belly-drum-player), Mean Look 212 +3 (species-audit-golbat-prep4-mean-look-player), Swagger 207 +3 (aud242f-swagger-player-on).
 * sdb1: the same shape for the stat bodies whose first SE is the script's first or second command (Defense Curl 111: `loadspritegfx; loopsewithpan SE_M_TRI_ATTACK`, Growth 74: `blend_color_cycle; playsewithpan SE_M_TAKE_DOWN`):
 * every body SE +4 in the ROM labs (aud242o-rollout5, hpd1-{sonicboom,dragonrage,a-toss90}, hpf1-{pc-dragonrage,pa-sonicboom}, out2-knockoffrev, hcr2-defensecurl-foe, aud242f-growth-player; later offsets there equal the stat SE's own).
 * fpr1: the opposite sign for Focus Punch 264 (-2, like Struggle / Rest): `Move_FOCUS_PUNCH` reaches its first `playsewithpan` after two loadspritegfx, `delay 1`, the IsContest / IsTargetPlayerSide task + jump pairs, waitbgfadein, monbg and setalpha;
 * the four body SEs are 2 rows early on the clock in the mechanic-focus-punch-*-on labs and T2 s1415 (every strike window -2).
 * ctr1: Mirror Coat 243 +1 (`Move_MIRROR_COAT`: setalpha, createsprite, `delay 10`, SE_M_REFLECT; its one body SE ran 1 row later than the ROM in dbk1-mc-{foe,plr}-on 371 / 379 and T2T s2882 d3).
 * mix2: Memento 262 +7 (`Move_MEMENTO`: `setalpha; delay 1; createvisualtask; delay 1; createvisualtask; playsewithpan SE_M_PSYBEAM`: the first SE is script row 2; the ROM puts SE 189 / 200 / 189 9 rows after the attackanimation row, the engine 16; aud262-memento*-on labs, T2W s1397 d54).
 * dd1: Doom Desire 353 +2 (`Move_DOOM_DESIRE`'s one SE_M_PSYBEAM at script frame 19 with the no-pre-row window: dd1-dd-{on,opp-on} ROM 79, ENG 81 before).
 * btp1: Baton Pass 226 +4 (SE_M_BATON_PASS: attackstring -> ppreduce -> jumpifcantswitch -> attackanimation is a 3-instruction lead; every Baton Pass lab, either side: body SE ROM +0, was +4; T2U / T2V / T2X: 7 windows exactly +4).
 */
const BODY_SOUND_LEAD_ROWS: ReadonlyMap<number, number> = new Map([[273, 5], [248, 5], [135, 5], [187, 4], [212, 3], [207, 3], [165, -2], [220, 4], [111, 4], [74, 4], [264, 2], [335, 3], [278, 5], [226, 4], [243, 1], [262, 7], [171, 2], [353, 2]]);
/**
 * bdy1: Double Kick 24 / Comet Punch 4 hit 2+ body SE (`DoMultiHit`'s attackanimation after the previous loop box, no used-print anchor so no lead) played 2 rows after the ROM's
 * (labs mechanic-double-kick-*-on damage-matched: hit 1 body = hit SE offset, hit 2 body +2 against its hit SE; lead3-{doublekick,cometpunch}-player-on likewise once the hp bar length
 * difference is taken out; T2 corpora: Double Kick 8 seeds, Comet Punch t2x 7778 / t2v 192, the hit SEs exact).
 */
const MULTI_HIT_LATER_HIT_BODY_SOUND_LEAD_ROWS: ReadonlyMap<number, number> = new Map([[24, 2], [4, 2]]);
function bdt1BodySoundLead(events: readonly BattleKernelSemanticEvent[], index: number, moveId: number, handoffHeld: boolean): { soundAgeLeadFrames?: number } {
  if (events[index]!.provenance?.sourceLabel === CHARGE_TURN_SCRIPT) return chargeTurnSoundLead(events, index);
  const laterHitLead = MULTI_HIT_LATER_HIT_BODY_SOUND_LEAD_ROWS.get(moveId);
  if (laterHitLead !== undefined && events[index]!.provenance?.sourceLabel === "BattleScript_DoMultiHit" && multiHitLoopPreviousBox(events, index) !== null) return { soundAgeLeadFrames: laterHitLead };
  const lead = moveId === MOVE_REST ? REST_SOUND_LEAD_ROWS : BODY_SOUND_LEAD_ROWS.get(moveId);
  if (lead === undefined) return {};
  return { soundAgeLeadFrames: moveId === MOVE_FOCUS_PUNCH ? lead - unheldPrePassRows(handoffHeld) : lead };
}
const SCRIPT_TAIL_BETWEEN_OPCODES: ReadonlySet<string> = new Set(["B_SCR_OP_WAITANIMATION", "B_SCR_OP_SETBYTE", "B_SCR_OP_SETGRAPHICALSTATCHANGEVALUES"]);
// lse4: the first-charging-turn script (orword HITMARKER_CHARGING, setbyte, seteffectprimary, copyarray) between the animation and its print.
const CHARGE_TURN_BETWEEN_OPCODES: ReadonlySet<string> = new Set([...SCRIPT_TAIL_BETWEEN_OPCODES, "B_SCR_OP_ORWORD", "B_SCR_OP_SETEFFECTPRIMARY", "B_SCR_OP_COPYARRAY"]);
const CHARGE_TURN_PRINT_ROWS = 3;
// cnf3: Nightmare's `attackanimation; waitanimation; setbyte; seteffectprimary; printstring` (BattleScript_NightmareWorked).
const MOVE_NIGHTMARE_ID = 171;
const NIGHTMARE_BETWEEN_OPCODES: ReadonlySet<string> = new Set([...SCRIPT_TAIL_BETWEEN_OPCODES, "B_SCR_OP_SETEFFECTPRIMARY"]);
// mtr10: Splash's `attackanimation; waitanimation; incrementgamestat; printstring` (BattleScript_EffectSplash).
const MOVE_SPLASH_ID = 150;
const SPLASH_BETWEEN_OPCODES: ReadonlySet<string> = new Set([...SCRIPT_TAIL_BETWEEN_OPCODES, "B_SCR_OP_INCREMENTGAMESTAT"]);
const SCRIPT_TAIL_NEXT_OPCODES: ReadonlySet<string> = new Set([
  "B_SCR_OP_PLAYSTATCHANGEANIMATION", "B_SCR_OP_PLAYANIMATION", "B_SCR_OP_PRINTFROMTABLE", "B_SCR_OP_PRINTSTRING",
]);
/**
 * ont193 (ISSUES #167 (a')): a Scene ON no-hit live body (`attackanimation; waitanimation; [setbyte;] <next receipt>`: the stat / protect /
 * status scripts) ends on the ROM's `waitanimation` release row, but the next script instruction runs `Δ(N) − Δ(attack)` rows later and the next
 * receipt's controller work starts one row after that. The body starts on the used print's release row (G + 1) and the script reaches
 * `attackanimation` k rows later (k = Δ(attack) − Δ(used) − 1 less the rows presented in between: Sand-Attack's 2-row `stat` command); the
 * ROM release row is `attackanimation + (P + N + D + trail + 1)`. Returns Δ(N) − Δ(attack) + 1 + k + 1 (the caller's pre + lead + live
 * excluded); null when the script shape differs (a hit body, a charge turn, a Substitute, an unpresented command between).
 */
function moveAnimationScriptTailTiming(
  events: readonly BattleKernelSemanticEvent[],
  index: number,
  usedExecution: number | null,
  presentedSinceUsed: number | null,
  moveId: number,
): { scriptTailRows?: number } {
  const attack = events[index]!;
  const attackExecution = attack.provenance?.instructionExecution;
  const attackPc = attack.provenance?.programCounter;
  const chargeTurn = attack.provenance?.sourceLabel === CHARGE_TURN_SCRIPT;
  if (chargeTurn && bodyGapPrintRuleApplies(moveId)) {
    for (let i = index - 1; i >= 0; i -= 1) {
      const candidate = events[i]!;
      if (candidate.payload.kind === "message" && candidate.payload.messageId === "STRINGID_EMPTYSTRING3" && candidate.provenance?.sourceLabel === CHARGE_TURN_SCRIPT) {
        usedExecution = instructionExecutionOf(candidate);
        break;
      }
    }
  }
  if (usedExecution === null || presentedSinceUsed === null || attackExecution === undefined || attackPc === undefined
    || (chargeTurn && !bodyGapPrintRuleApplies(moveId))) return {};
  let next: BattleKernelSemanticEvent | undefined;
  for (let following = index + 1; following < events.length; following += 1) {
    const candidate = events[following]!;
    if (candidate.payload.kind === "set-battler-pp-data" || candidate.payload.kind === "game-stat-increment") continue;
    next = candidate;
    break;
  }
  if (next === undefined) return {};
  const isStatsChange = next.payload.kind === "animation" && next.payload.animationId === "STATS_CHANGE";
  if (next.payload.kind !== "message" && !isStatsChange) return {};
  const nextExecution = next.provenance?.instructionExecution;
  const nextPc = next.provenance?.programCounter;
  if (nextExecution === undefined || nextPc === undefined || nextExecution <= attackExecution) return {};
  const instructions = BATTLE_SCRIPT_PROGRAM.instructions;
  if (nextPc - attackPc !== nextExecution - attackExecution || instructions[attackPc + 1]?.opcodeName !== "B_SCR_OP_WAITANIMATION"
    || !SCRIPT_TAIL_NEXT_OPCODES.has(instructions[nextPc]?.opcodeName ?? "")) return {};
  for (let pc = attackPc + 1; pc < nextPc; pc += 1) {
    if (!(chargeTurn ? CHARGE_TURN_BETWEEN_OPCODES : moveId === MOVE_NIGHTMARE_ID ? NIGHTMARE_BETWEEN_OPCODES : moveId === MOVE_SPLASH_ID ? SPLASH_BETWEEN_OPCODES : SCRIPT_TAIL_BETWEEN_OPCODES).has(instructions[pc]?.opcodeName ?? "")) return {};
  }
  const lead = attackExecution - usedExecution - 1 - presentedSinceUsed;
  if (lead < 0) return {};
  // lse4: a charge turn's print rows (measured against the ROM glyph row, 3 rows) belong to the message, not to the body tail.
  return { scriptTailRows: nextExecution - attackExecution + 1 + 1 + (bodyLeadRuleApplies(moveId) ? 0 : lead) - (chargeTurn ? CHARGE_TURN_PRINT_ROWS : 0) };
}

/**
 * ctp1 (fix74, labs sdt1-foedig-on / sdt1-foefly-on, Scene ON): the player's Light Screen at a semi-invulnerable foe ends its body 2 rows sooner on the ROM
 * (the age-68 / 69 lag frames drop), so the "Light Screen raised" print and everything after it is 2 rows early; the controls (foe visible, the foe's own
 * Light Screen) stay 0.
 * dig3 (Scene ON; lab dig3-spikes-on, T2L s1489 d19 +4): the player's Spikes at a semi-invulnerable (digging) foe ends its body 4 rows sooner (animation end -> the "scattered" print 54 against
 * 58 on layers cast at a visible foe), so the print and the foe's strike after it were 4 rows late. Scene OFF has no animation (lab exact).
 */
const HIDDEN_FOE_LIGHT_SCREEN_SHORT_ROWS = 2;
const HIDDEN_FOE_SPIKES_SHORT_ROWS = 4;
const MOVE_SPIKES = 191;
/** dcf2: the scripts `Cmd_switchineffects` calls for a switch-in's Spikes damage (battle_script_commands.c:5249-5255). */
const SWITCH_IN_SPIKES_SCRIPTS: ReadonlySet<string> = new Set(["BattleScript_SpikesOnTarget", "BattleScript_SpikesOnAttacker", "BattleScript_SpikesOnFaintedBattler"]);
function hiddenFoeLightScreenTail(tail: { scriptTailRows?: number }, moveId: number, attacker: 0 | 1, foeHidden: boolean, gapPrintBoxLeadRows = 0): { scriptTailRows?: number } {
  if (gapPrintBoxLeadRows > 0 && tail.scriptTailRows !== undefined) return { scriptTailRows: tail.scriptTailRows - gapPrintBoxLeadRows };
  if ((moveId !== 113 && moveId !== MOVE_SPIKES) || attacker !== 0 || !foeHidden || tail.scriptTailRows === undefined) return tail;
  return { scriptTailRows: tail.scriptTailRows - (moveId === MOVE_SPIKES ? HIDDEN_FOE_SPIKES_SHORT_ROWS : HIDDEN_FOE_LIGHT_SCREEN_SHORT_ROWS) };
}

/** ont193: the rows presented since the used print's release (silent-RAM `stat` commands and snd6's Refresh cure `status` command are accepted), else null. */
function commandsPresentedSinceUsedPrint(
  events: readonly BattleKernelSemanticEvent[],
  openerIndex: number | null,
  since: readonly BattleResolutionPresentationCommand[],
  field: BattleResolutionDisplayedField,
): number | null {
  const opener = openerIndex === null ? undefined : events[openerIndex];
  if (opener?.payload.kind !== "message"
    || (opener.payload.messageId !== "STRINGID_USEDMOVE"
      && !(opener.payload.messageId === "STRINGID_EMPTYSTRING3" && opener.provenance?.sourceLabel === CHARGE_TURN_SCRIPT))) return null;
  let rows = 0;
  for (const command of since) {
    if (command.type !== "stat" && !(command.type === "status" && events.find((e) => e.sequence === command.eventSequence)?.provenance?.opcodeName === "B_SCR_OP_CUREIFBURNEDPARALYZEDORPOISONED")) return null;
    rows += battleResolutionCommandDuration(command, field);
  }
  return rows;
}

/** sa125 SA1: the presented B_ANIM_STATUS_* of a kernel `status-animation` receipt, or null (WRAPPED / none: no table entry). */
function statusAnimationPresented(isStatus2: number, status: number): BattleStatusAnimationName | null {
  const name = spriteOrderStatusAnimationName(isStatus2 !== 0, status);
  return name !== null && Object.hasOwn(STATUS_ANIMATION_ADDED_ROWS, name) ? name as BattleStatusAnimationName : null;
}
const HP_TIMING = Object.freeze({ minimumFrames: 28 } as const);

/**
 * mem2 (docs/aud242-move-anim-sounds.md section 29, mem1 / exp1): `Cmd_trymemento` (battle_script_commands.c:9086) and `Cmd_tryexplosion` (:6555) emit
 * `BtlController_EmitHealthBarUpdate(INSTANT_HP_BAR_DROP)`; the controller runs `SetBattleBarStruct(maxHP, 0, 0x7FFF)` and empties the bar at its
 * first step (battle_controller_player.c:2708, _opponent.c:1690), so the exec flag is held 2 rows and the script moves on to `attackanimation`.
 * The hp command then spans the rows from its start to the move command's first row: `scriptRows` (the opcode rows from the bar update to
 * `attackanimation`) + the rows from the command start to the bar update (measured, 4 + 4 ROM windows, both sides: 3 after the shorter
 * "used MEMENTO!" message, 2 after "used EXPLOSION!" / "used SELF-DESTRUCT!"). The move command's own `pre` 3 follows. The same rows are the HP text's
 * empty row (the ROM writes `0/105` on the bar update's controller row and empties the bar graphic the row after, both sides).
 */
const INSTANT_HP_BAR_DROP = 0x7fff;
const INSTANT_HP_DROP_LEAD_ROWS = Object.freeze<Record<string, number>>({ B_SCR_OP_TRYMEMENTO: 3, B_SCR_OP_TRYEXPLOSION: 2 });
function instantHpDropTiming(events: readonly BattleKernelSemanticEvent[], healthEventSequence: number): BattleHpTiming {
  const healthIndex = events.findIndex((event) => event.sequence === healthEventSequence);
  const healthEvent = events[healthIndex];
  const opcodeName = healthEvent?.provenance?.opcodeName ?? "";
  const lead = INSTANT_HP_DROP_LEAD_ROWS[opcodeName];
  const bar = healthEvent?.provenance?.instructionExecution;
  const animation = events.slice(healthIndex + 1).find((event) => event.provenance?.opcodeName === "B_SCR_OP_ATTACKANIMATION")?.provenance?.instructionExecution;
  if (lead === undefined || bar === undefined || animation === undefined) {
    throw new Error(`battle resolution INSTANT_HP_BAR_DROP from ${opcodeName || "no opcode"} has no ROM-measured route to attackanimation`);
  }
  return Object.freeze({ minimumFrames: 0, tailFrames: lead + animation - bar, instantDrop: lead } as const);
}

/**
 * sub183 (ISSUES #153): BattleScript_EffectSubstitute's `datahpupdate; printfromtable; waitmessage`. The ROM's datahpupdate run is the
 * bar's frames + 2 where the HP command is bar + 1 (1 row), and the print's first glyph follows the printfromtable and waitmessage
 * rows (2 rows): 3 rows, 45 + 1 + 1 = G+97..G+143 then the glyph at G+144, both scenes, both sides (4 / 4 dense windows, 0 px).
 * Only the Substitute script is measured, so the rule requires its `attackanimation; waitanimation; healthbarupdate` lead-in (the
 * other `datahpupdate; printfromtable`, Leech Seed's turn-end drain, has no ROM window here).
 * stm1 / ssl1: BattleScript_EffectBellyDrum's `attackanimation; waitanimation; healthbarupdate; datahpupdate; printstring` is the same controller flow with a printstring follower
 * (lab stm1-bd-rockslide-on, both scenes: the print was 3 rows early, 231 vs 228).
 */
const HP_PRINT_TAIL_FRAMES = 3;
/** hpf5 S1 (hpf4m, both scenes): E 27 -> next exec +29, but cost bars E >= 28 are ROM-exact at tail 3 (sub183 dense windows, E 44 -> +47), so the tail stays 3 and only the 28 floor goes (a short bar was E 27 -> 31, now 30 = ROM + 1). */
const SUBSTITUTE_COST_HP_TIMING = Object.freeze({ minimumFrames: 0, tailFrames: HP_PRINT_TAIL_FRAMES } as const);
/**
 * wtk1 (ROM labs wtk1-spikes{hail,sand}-{on,off}, T2I s9308 d18): `BattleScript_SpikesOnFaintedBattler`'s `orword; healthbarupdate; datahpupdate; call PrintHurtBySpikes` has no `attackanimation` in front, so
 * the legacy 28-row floor does not apply: the ROM's "hurt by spikes" glyph is the bar's frames + 1 + 11 rows after the command start (a short lab bar was 9 rows late, a long corpus bar 11 early).
 */
const SPIKES_FAINT_HP_TAIL_FRAMES = 11;
const SPIKES_FAINT_HP_TIMING = Object.freeze({ minimumFrames: 0, tailFrames: SPIKES_FAINT_HP_TAIL_FRAMES } as const);
/**
 * wtk1 (ROM lab wtk1-absorbrain-on, T2I s2704 d16): `BattleScript_MoveHPDrain`'s `attackstring; pause B_WAIT_TIME_SHORT; orword; healthbarupdate; datahpupdate; printstring` runs the bar only after the pause: the
 * "restored its HP" glyph is the pause's 34 rows + the bar + 3 after the attack print's release (ROM 3595 -> bar 3629 -> `datahpupdate` 3680 -> glyph 3683; the engine's hp command had the bar + 3 and no pause).
 */
const MOVE_HP_DRAIN_PAUSE_ROWS = 34;
const MOVE_HP_DRAIN_HP_TIMING = Object.freeze({ minimumFrames: 0, tailFrames: HP_PRINT_TAIL_FRAMES + MOVE_HP_DRAIN_PAUSE_ROWS } as const);
function hpPrintTailTiming(event: BattleKernelSemanticEvent, events?: readonly BattleKernelSemanticEvent[], index?: number): BattleHpTiming {
  const programCounter = event.provenance?.programCounter;
  if (programCounter === undefined) return HP_TIMING;
  if (event.provenance?.sourceLabel === "BattleScript_SpikesOnFaintedBattler" && BATTLE_SCRIPT_PROGRAM.instructions[programCounter + 1]?.opcodeName === "B_SCR_OP_CALL") return SPIKES_FAINT_HP_TIMING;
  const at = (offset: number) => BATTLE_SCRIPT_PROGRAM.instructions[programCounter + offset]?.opcodeName;
  if (event.provenance?.sourceLabel === "BattleScript_MoveHPDrain" && at(0) === "B_SCR_OP_DATAHPUPDATE" && at(1) === "B_SCR_OP_PRINTSTRING") return MOVE_HP_DRAIN_HP_TIMING;
  if (at(0) === "B_SCR_OP_DATAHPUPDATE" && at(-1) === "B_SCR_OP_HEALTHBARUPDATE") {
    if (at(-2) === "B_SCR_OP_ORWORD" && at(-3) === "B_SCR_OP_WAITANIMATION" && at(-4) === "B_SCR_OP_ATTACKANIMATION" && at(1) === "B_SCR_OP_COPYARRAY") return PAIN_SPLIT_ATTACKER_HP_TIMING;
    if (at(-2) === "B_SCR_OP_COPYARRAY" && at(-3) === "B_SCR_OP_DATAHPUPDATE" && at(1) === "B_SCR_OP_PRINTSTRING") return PAIN_SPLIT_TARGET_HP_TIMING;
  }
  return at(0) === "B_SCR_OP_DATAHPUPDATE" && (at(1) === "B_SCR_OP_PRINTFROMTABLE" || at(1) === "B_SCR_OP_PRINTSTRING") && at(-1) === "B_SCR_OP_HEALTHBARUPDATE"
    && at(-2) === "B_SCR_OP_WAITANIMATION" && at(-3) === "B_SCR_OP_ATTACKANIMATION"
    ? SUBSTITUTE_COST_HP_TIMING
    : at(0) === "B_SCR_OP_DATAHPUPDATE" && at(-1) === "B_SCR_OP_HEALTHBARUPDATE" && at(-2) === "B_SCR_OP_ORWORD"
      && at(-3) === "B_SCR_OP_WAITMESSAGE" && at(-4) === "B_SCR_OP_PRINTSTRING"
      ? (at(1) === "B_SCR_OP_RETURN" && events !== undefined && index !== undefined && healContinuesMoveScript(events, index)
        ? (shellBellNextUsedPrint(events, index) ?? SHELL_BELL_HP_TIMING) : ITEM_HEAL_HP_TIMING) : HP_TIMING;
}
/** swi1: BattleScript_EffectPainSplit's two `healthbarupdate; datahpupdate` runs, ROM exec rows (aud261 labs, s648 d10): the attacker's bar holds bar + 1 + 3 rows to the target's bar, the target's (0 bar) 1 + 6 rows to the printstring's first glyph; no 28 floor. */
const PAIN_SPLIT_ATTACKER_HP_TIMING = Object.freeze({ minimumFrames: 0, tailFrames: 3 } as const);
const PAIN_SPLIT_TARGET_HP_TIMING = Object.freeze({ minimumFrames: 0, tailFrames: 3 } as const);
const PARALYSIS_HEAD_SCRIPT = "BattleScript_MoveUsedIsParalyzed";
const PRE_MOVE_PARALYSIS_AFTER_HEAL_EXTRA_ROWS = -1;
const shellBellNextUsedTimings = new Map<number, BattleHpTiming>();
/**
 * shb1: the Shell Bell heal's `datahpupdate; return` falls into the first action's MoveEnd and straight into the next action's used print with no MoveEnd
 * sprite-visibility receipt (so actionTransitionPauseFrames has no row to count from). Same rows as trn176's E + 1 + d + n + 6 + u with d = 1 (`return`) and
 * the receipts absent: the heal's hp command holds bar + 1 + 3 (SHELL_BELL_HP_TIMING) + 1 + ACTION_TRANSITION_ROWS + u.
 * prz3: the same when the next action's first print is the paralysis head (`BattleScript_MoveUsedIsParalyzed`, t2k27 lead 2), 1 row less (the head's own hold).
 */
function shellBellNextUsedPrint(events: readonly BattleKernelSemanticEvent[], hpChangeIndex: number): BattleHpTiming | null {
  const next = events[hpChangeIndex + 1];
  const heal = events[hpChangeIndex]!.provenance?.instructionExecution;
  const used = next?.provenance?.instructionExecution;
  const paralysisHead = next?.provenance?.sourceLabel === PARALYSIS_HEAD_SCRIPT;
  if (next === undefined || next.payload.kind !== "message" || (next.payload.messageId !== "STRINGID_USEDMOVE" && !paralysisHead) || used === undefined || heal === undefined || used >= heal) return null;
  const tail = SHELL_BELL_HP_TIMING.tailFrames + 1 + ACTION_TRANSITION_ROWS + used + (paralysisHead ? PRE_MOVE_PARALYSIS_AFTER_HEAL_EXTRA_ROWS : 0);
  let timing = shellBellNextUsedTimings.get(tail);
  if (timing === undefined) {
    timing = Object.freeze({ minimumFrames: 0, tailFrames: tail } as const);
    shellBellNextUsedTimings.set(tail, timing);
  }
  return timing;
}
/**
 * oxr1 (Scene OFF, labs mhc1-sc-*-s1-off, T2X s5654 d23 / d24): the nested Shell Bell heal of the loop's LAST hit falls through `ItemHealHP_Ret`'s return into `BattleScript_MultiHitPrintStrings`: ROM
 * heal print 677 -> HITXTIMES print 802 (125 rows), the heal's hp command (bar + 1 + 3) left it 11 short; the chain's `datahpupdate` execution to the print's is 10 rows (+1 for the print's own row).
 * shb2 (Scene ON, labs mhc1-sc-*-on, T2X s5654 d24): the same 11 rows in Scene ON (ROM heal print 1177 -> HITXTIMES print 1302 = 125, the engine 114; the next chain's SEs were -8).
 */
function loopFinalHealHpTiming(events: readonly BattleKernelSemanticEvent[], hpChangeIndex: number): BattleHpTiming | null {
  const heal = events[hpChangeIndex]!;
  const next = events[hpChangeIndex + 1];
  const healExecution = heal.provenance?.instructionExecution;
  const printExecution = next?.provenance?.instructionExecution;
  if (heal.provenance?.sourceLabel !== MULTI_HIT_LOOP_NESTED_ITEM_HEAL || next === undefined || next.payload.kind !== "message" || healExecution === undefined || printExecution === undefined
    || printExecution <= healExecution || !(next.provenance?.sourceLabel ?? "").endsWith("PrintStrings") || !(next.provenance?.sourceLabel ?? "").startsWith("BattleScript_MultiHit")) return null;
  return Object.freeze({ minimumFrames: 0, tailFrames: SHELL_BELL_HP_TIMING.tailFrames + printExecution - healExecution + 1 } as const);
}
/** The move effect's own attacker self-drop scripts, which open with `setbyte; playstatchangeanimation` (Overheat / Psycho Boost `BattleScript_SAtkDown2`, Superpower `BattleScript_AtkDefDown`). */
function isAttackerSelfDropScript(label: string | undefined): boolean {
  return label === "BattleScript_SAtkDown2" || label === "BattleScript_AtkDefDown";
}
/**
 * oxr1 (Scene OFF, T2X s520 d0 / d4 OVERHEAT; ROM rows from the probe): a hit's `datahpupdate` falls straight into `BattleScript_SAtkDown2`'s `playstatchangeanimation` (the move's own two-stage drop, no
 * MoveEnd between; not rcl1's AllStatsUp, whose rows the old path already fits): ROM bar end 164, `datahpupdate` row 165, SAtkDown2+0 170, the animation row 172 = the kernel's execution gap (7) + 1 after the bar. The 28-row floor stays; the engine started the stats-change at the bar's end (-8).
 * ark1: Scene ON is the same (lab ark1-ohdrop2-on SE 245 -7 -> +1, T2X s520 d0 / d4).
 */
function hitSelfStatChangeHpTiming(events: readonly BattleKernelSemanticEvent[], hpChangeIndex: number): BattleHpTiming | null {
  const hp = events[hpChangeIndex]!;
  const next = events[hpChangeIndex + 1];
  const hpExecution = hp.provenance?.instructionExecution;
  const animationExecution = next?.provenance?.instructionExecution;
  if (hp.provenance?.sourceLabel !== "BattleScript_HitFromAtkAnimation" || next?.payload.kind !== "animation" || next.provenance?.opcodeName !== "B_SCR_OP_PLAYSTATCHANGEANIMATION" || !isAttackerSelfDropScript(next.provenance.sourceLabel)
    || hpExecution === undefined || animationExecution === undefined || animationExecution <= hpExecution) return null;
  return Object.freeze({ minimumFrames: HP_TIMING.minimumFrames, tailFrames: animationExecution - hpExecution + 1 } as const);
}
/** hie4: the heal's script (its `playanimation` event on Scene ON, else its print) runs in the same script run as the event before it (its execution count did not restart). */
function healContinuesMoveScript(events: readonly BattleKernelSemanticEvent[], hpChangeIndex: number): boolean {
  for (let i = hpChangeIndex - 1; i > 0; i -= 1) {
    const payload = events[i]!.payload;
    if (payload.kind !== "message") continue;
    const animation = events[i - 1]!.payload;
    const start = animation.kind === "animation" && animation.animationId === "HELD_ITEM_EFFECT" && i > 1 ? i - 1 : i;
    const execution = events[start]!.provenance?.instructionExecution;
    const before = events[start - 1]!.provenance?.instructionExecution;
    return execution !== undefined && before !== undefined && execution > before;
  }
  return false;
}
/**
 * hie4 (ISSUES #220 post-heal tail): `BattleScript_ItemHealHP_Ret` / `_RemoveItem` / `BerryConfuseHealEnd2` (and Wish's heal) run `printstring; waitmessage;
 * orword; healthbarupdate; datahpupdate` with no `attackanimation; waitanimation` in front: the 28-row floor belongs to the ordinary hit's script (lsd194 §2.1), so
 * the bar is its own `battleHealthBarAnimationFrames + 1` (a Leftovers / Shell Bell heal is a few pixels, 21 rows shorter than the floor). Bars longer than 27 rows are unchanged.
 */
const ITEM_HEAL_HP_TIMING = Object.freeze({ minimumFrames: 0 } as const);
/**
 * hie4: Shell Bell's `ItemHealHP_Ret` is a `call` out of the move script's `moveend`, so the heal returns into `moveend; end` and the turn-action machine
 * (Leftovers / the berries restart a script that `end2`s straight back into the end-turn loop): 3 rows more before the action prompt, measured in both scenes
 * (hie1-shellbell-{off,on}: ROM text run 82 vs the end2 path's 79).
 */
const SHELL_BELL_HP_TIMING = Object.freeze({ minimumFrames: 0, tailFrames: 3 } as const);
/**
 * frc1 (Scene ON; labs frc1-shellbell-ko-sendin-*, T2 s2 d6 / d12, T2X s4774 d5 / d13, s4827 d1, T2Y s4287 d13): the holder's Shell Bell heal after a KO falls from `ItemHealHP_Ret` through `MoveEnd` into
 * `BattleScript_GiveExp` and the foe's `FaintedMonSendOutNew` (the draw-party-status-summary event right after the heal's hp-change). The ROM's hp row is `ItemHealHP_Ret+0x18` ex1 + 2 rows of the bar
 * (the heal's own length) and GiveExp 5 rows after its last execution; the engine's hp command starts 2 rows before that ex1 row (the same -2 as the non-KO heal), so the summary command, which leads 19 from
 * the GiveExp row (ROM GiveExp -> SE 114 = 19, both scenes), came 4 rows early (ROM GiveExp 682 vs summary command 678). Scene OFF's chain fits (its message path runs 4 rows later) and is untouched.
 */
const SHELL_BELL_KO_SEND_IN_ON_EXTRA_ROWS = 4;
const SHELL_BELL_KO_SEND_IN_ON_HP_TIMING = Object.freeze({ minimumFrames: 0, tailFrames: SHELL_BELL_HP_TIMING.tailFrames + SHELL_BELL_KO_SEND_IN_ON_EXTRA_ROWS } as const);
function shellBellKoSendInHpTiming(events: readonly BattleKernelSemanticEvent[], hpChangeIndex: number): BattleHpTiming | null {
  const heal = events[hpChangeIndex]!;
  return heal.provenance?.sourceLabel === "BattleScript_ItemHealHP_Ret" && events[hpChangeIndex + 1]?.payload.kind === "draw-party-status-summary"
    ? SHELL_BELL_KO_SEND_IN_ON_HP_TIMING : null;
}
/** hie4: ... and the blank box run before the prompt is 1 row longer than the end2 path's (ROM 7 vs 6, both scenes): turn-end 9 after a Shell Bell heal. */
const SHELL_BELL_TURN_END_TIMING = Object.freeze({ minimumFrames: 9 } as const);
/**
 * hpd1 (docs/hpd1-hp-hold.md): the ordinary hit's `hp` command has NO 28-frame floor where the shape is measured. The ROM's hold after `healthbarupdate` is the
 * bar's frames + 2 (Cmd_datahpupdate blocks on the controller, battle_script_commands.c:1932-1960) and then the script rows to the
 * next presented event, so the command is the bar's frames + 1 plus `tailFrames`, measured in 14 / 12 ROM windows (7 damages, both
 * scenes; 0 frames ROM - app across bars of 9..90 frames):
 *   - hit -> next action's USEDMOVE (the action-transition pause below already presents the d rows after `datahpupdate`): +1, the
 *     `datahpupdate` row itself;
 *   - hit -> only MoveEnd receipts then the turn end (nothing else presented): + d = the rows from `datahpupdate` to the first
 *     MoveEnd receipt (`critmessage`, `waitmessage`, `resultmessage`, `waitmessage`, `seteffectwithchance`, `tryfaintmon`, `moveendall`).
 * Any other shape (an effectiveness / crit print, a faint, a heal, a held item next) and every hit ON THE PLAYER (all 20 ROM labs hit the foe; the off108
 * Rest window's foe-Tackle-on-player anchor moves -3 -> -14 without the floor) has no ROM window yet: it keeps the legacy 28-frame floor.
 */
const HP_DATAHPUPDATE_ROW_FRAMES = 1;
/** hcr3: a hit whose secondary effect is a stat change (Icy Wind, seed 1914, ROM): bar 12, then `datahpupdate` .. `BattleScript_StatDown`'s playanimation 6 rows; the stat command takes the last 2 (no 28-row floor). */
const HP_STAT_NEXT_TAIL_FRAMES = 4;
/**
 * stc2: the ROM's hp -> stat interval is scene-free (stc1-icywind-{foe,plr} / stc1-rocktomb-foe labs, both scenes: the hp row to `datahpupdate`'s change is the bar's drop + 2, then 6 rows to
 * BattleScript_StatDown's `playanimation`, = drop + 8; the stat SE is that exec + 4). Scene OFF's stats-change command starts ON the exec (stc1 secondary shift 2, SE age 4), which is
 * hp (bar + 1) + tail + the 2-row stat command = bar + 8 at tail 5. Scene ON's command keeps the hcr3 tail 4 (measured exact on aud252 seed 1914 with its own age convention).
 */
const HP_STAT_NEXT_TAIL_FRAMES_OFF = 5;
/**
 * rcl1 (rca1 section, docs/aud251-s11-scoreboard-refresh.md): a hit straight into AllStatsUp's `playstatchangeanimation` (Ancient Power / Silver Wind / Ominous Wind; allStatsUpNext). ROM, both scenes,
 * T2 s7295 d0 / d1 and the rca1-ap-* labs: hp bar's last row E, exec row E + 9, stat SE exec + 4 (+ IsBattleSEPlaying's wait, sgs134RequestSeGate), animation end exec + 76, first stat-print glyph exec + 80.
 * The engine's hp command is bar + 1 + tail, so the stats-change command starts at E + tail and plays the SE at command age 5 (ON) / age 4 on the OFF secondary convention (stc1): tail 8 ON (start exec - 1) /
 * 9 OFF (start exec) gives E + 13; the 28-row floor goes away. The labs' extra 4 rows (SE E + 17) are the SE wait, not a tail.
 */
const HP_STATS_CHANGE_TAIL_FRAMES = 8;
const HP_STATS_CHANGE_TAIL_FRAMES_OFF = 9;
/** The tail at which the stats-change command starts on the ROM's exec row (Scene OFF's); Scene ON's command starts (this - tail) rows before it. */
const HP_STATS_CHANGE_EXEC_TAIL_FRAMES = 9;
/** exec -> the first stat print's glyph (rows) minus what the command (start + 76 + the generic hold) and the `stat` command's 2 rows present when it starts on the exec row (T2 s7295 d0: 80 vs 79). */
const ALL_STATS_UP_PRINT_EXTRA_HOLD_ROWS = 1;
/**
 * nve1 (docs/aud251-s11-scoreboard-refresh.md "nve1"): the same `playstatchangeanimation` after the hit's `resultmessage` print ("It's not very effective..." / "It's super effective!";
 * `BattleScript_HitFromAtkAnimation` `resultmessage; waitmessage LONG`, then `seteffectwithchance`). ROM labs nve1-ap-{player,foe}-nve-on and T2 s310 d7 / s1415 d5 / s499 res3: the print's first glyph
 * G -> the exec row is G + 92 in both scenes, the engine's message -> stats-change command gap lands the exec 4 rows early on the OFF convention (command start = exec) and 3 on the ON one
 * (start = exec - 1), so the command starts (4 - exec lead) rows later; the first stat print keeps rcl1's hold (1 + the same exec lead).
 */
const ALL_STATS_UP_AFTER_RESULT_MESSAGE_EXEC_ROWS = 4;
/**
 * fmh1 (docs/aud251-s11-scoreboard-refresh.md "fmh1"): Overheat / Superpower's `BattleScript_SAtkDown2` after the hit's super-effective / not-very-effective print. ROM labs fmh1-pl-{noheal,lefko}-on
 * (A press at the "It's super effective!" print's first glyph G): exec G + 96 against the engine's G + 94, the SE 245 2 rows early and the following stat print's first glyph 4 rows early (the engine's
 * ends of the `stat` command and print hold were exact on the neutral labs). The command starts 2 rows later and the print holds 2 rows more after it.
 */
const SATK_DOWN2_AFTER_RESULT_SE_ROWS = 2;
const SATK_DOWN2_AFTER_RESULT_PRINT_ROWS = 4;
/**
 * sdn1: BattleScript_StatDown's `playanimation` (a hit's secondary stat drop: Shadow Ball, Psychic, Crunch, Icy Wind ...) -> `printfromtable` is SE + 74 (the animation's 76 rows from exec, SE exec + 4, then the print), the same as
 * StatDownPrintString after an S-lead body: the stats-change command (start exec - 1 ON / exec OFF, SE at command age 5 / 4) closes 2 rows (ON) / 1 row (OFF) early, so the print and every later row were early by the same rows
 * (pml1-sb-phit-on with ENGINE_RNG_SEED 122: ROM SE 677 / print 751, engine 678 / 750).
 */
const STAT_DOWN_SECONDARY_PRINT_HOLD_ROWS = 2;
const STAT_DOWN_SECONDARY_PRINT_HOLD_ROWS_OFF = 1;
/**
 * shb2 (ISSUES #219, T2Z s235 d2 ON + OFF; Overheat after a neutral crit hit): `critmessage; waitmessage LONG` hands `BattleScript_SAtkDown2` its `playstatchangeanimation` 85 rows after the crit
 * print's `waitmessage` row (the rcp2 83 rows to `SAtkDown2+0` plus its 2); the stats-change command opened 5 rows early in both scenes (SE 245 -5, the stat print -5, then the same rows after).
 */
const SATK_DOWN2_AFTER_CRIT_ROWS = 5;
export function satkDown2AfterCritMessage(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  if (!isAttackerSelfDropScript(events[index]!.provenance?.sourceLabel)) return false;
  for (let back = index - 1; back >= 0; back -= 1) {
    const payload = events[back]!.payload;
    if (payload.kind === "message") return events[back]!.provenance?.sourceLabel === "BattleScript_HitFromAtkAnimation" && payload.messageId === "STRINGID_CRITICALHIT";
    if (payload.kind === "hp-change" || payload.kind === "animation" || payload.kind === "status-animation") return false;
  }
  return false;
}
function satkDown2AfterResultMessage(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  if (!isAttackerSelfDropScript(events[index]!.provenance?.sourceLabel)) return false;
  return precededByResultMessage(events, index);
}
function allStatsUpAfterResultMessage(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  if (events[index]!.provenance?.programCounter !== allStatsUpAnimationPc()) return false;
  return precededByResultMessage(events, index);
}
function precededByResultMessage(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  for (let back = index - 1; back >= 0; back -= 1) {
    const payload = events[back]!.payload;
    if (payload.kind === "message") {
      return events[back]!.provenance?.sourceLabel === "BattleScript_HitFromAtkAnimation"
        && (payload.messageId === "STRINGID_SUPEREFFECTIVE" || payload.messageId === "STRINGID_NOTVERYEFFECTIVE");
    }
    if (payload.kind === "hp-change" || payload.kind === "animation" || payload.kind === "status-animation") return false;
  }
  return false;
}
/**
 * chs1 (docs/aud251-s11-scoreboard-refresh.md chs1 section): a hit into its confusion secondary (Confusion / Psybeam / Water Pulse / Dynamic Punch). ROM (T2 s8108 d8, lab chs1-conf-short-on): the hp row E0 (exec), the bar's last row E0 + drain,
 * `chosenstatus2animation` of BattleScript_MoveEffectConfusion executes at E0 + drain + 8, the status SE 3 rows later (+ IsBattleSEPlaying's wait, seg127). The hp command is bar + 1 + tail, so tail 7; no 28-row floor.
 */
const HP_CONFUSION_SECONDARY_TAIL_FRAMES = 7;
/**
 * lov1 (Scene ON, labs lov1-cutecharm-s*-on, T2Z s6454 d16): a contact hit into the target's Cute Charm. ROM: `BattleScript_CuteCharmActivates` (the MoveEnd contact-ability row) starts its `status2animation` 10 rows after the bar's end
 * (lab: bar end 237 -> first SE 212 at 250 = command start 247 + 3; the engine's INFATUATION command opened at the bar's end, 10 rows early), and its print follows the animation after 99 rows (the in-love head's is 100).
 */
const HP_CUTE_CHARM_TAIL_FRAMES = 10;
const CUTE_CHARM_SCRIPT = "BattleScript_CuteCharmActivates";
const CUTE_CHARM_ANIMATION_PRINT_EXTRA_ROWS = 2;
/**
 * syn2 (labs syn2-charmrecoil-s5-on, T2Z s6454 d0, Scene ON): a recoil hit into Cute Charm. The recoil print's box ends, then DoRecoil's tail (RecoilEnd) and the MoveEnd
 * dispatch run 6 script rows (RecoilEnd -> MoveEnd+0 -> CuteCharmActivates+0..) before the status2animation starts: the INFATUATION animation, its SE and every later row are 6 rows later than the plain hit's.
 */
const CUTE_CHARM_AFTER_RECOIL_ROWS = 6;
/** Scene OFF (lab syn2-charmrecoil-s5-off): the same gap is 8 rows, ahead of the Cute Charm print. */
const CUTE_CHARM_AFTER_RECOIL_ROWS_OFF = 8;
function cuteCharmAfterRecoilRows(events: readonly BattleKernelSemanticEvent[], index: number, sceneOff = false): number {
  if (events[index]!.provenance?.sourceLabel !== CUTE_CHARM_SCRIPT) return 0;
  for (let back = index - 1; back >= Math.max(0, index - 3); back -= 1) {
    const prior = events[back]!;
    if (prior.payload.kind === "message" && prior.provenance?.sourceLabel === "BattleScript_DoRecoil") return sceneOff ? CUTE_CHARM_AFTER_RECOIL_ROWS_OFF : CUTE_CHARM_AFTER_RECOIL_ROWS;
  }
  return 0;
}
/**
 * hic7 (Scene ON; ROM labs bcm1-bounce-leftovers-plr-on, hic7-fpbounce-on, T2 s1415 d50): the Leftovers heal of a semi-invulnerable holder (a Bounce charge turn) after the foe's
 * `BattleScript_MoveMissed` print has no HELD_ITEM_EFFECT animation event, but the script still runs `MoveEnd+0x0` -> `ItemHealHP_End2+0x0` (8 rows) -> `_Ret+0x0` -> `+0xa`: the print's
 * first glyph is MoveEnd + 12 (2331 -> 2343), the engine's message command started on the MoveEnd row.
 */
const ITEM_HEAL_PRINT_AFTER_MISS_NO_ANIMATION_ROWS = 12;
/** rcp10b (ROM lab slp2-digheal-on, T2J s4456 d15 .. d29): the same animation-less heal after a semi-invulnerable charge turn's print (`BattleScriptFirstChargingTurn+0x26`, MoveEnd): glyph ROM 2200 = engine command 2189 + 11. */
const ITEM_HEAL_PRINT_AFTER_CHARGE_NO_ANIMATION_ROWS = 11;
/** Lab rcp10-digheal-foe-on: a foe holder's heal (Dig charge turn, Leftovers) opens 3 rows later than the player's (ROM glyph 716 = charge print 614 + 102, the player's +98). */
const ITEM_HEAL_PRINT_AFTER_CHARGE_FOE_EXTRA_ROWS = 3;
function itemHealPrintAfterChargeRows(events: readonly BattleKernelSemanticEvent[], index: number): number {
  for (let next = index + 1; next < events.length && next <= index + 4; next += 1) {
    const event = events[next]!;
    if (event.payload.kind === "hp-change" && event.provenance?.sourceLabel === "BattleScript_ItemHealHP_Ret") {
      return ITEM_HEAL_PRINT_AFTER_CHARGE_NO_ANIMATION_ROWS + (event.payload.battler === 0 ? 0 : ITEM_HEAL_PRINT_AFTER_CHARGE_FOE_EXTRA_ROWS);
    }
  }
  return 0;
}
/** `HitAllWithUndergroundBonusMissed`'s own sprite-visibility receipt (the miss script's `moveendto` tail), the MoveEnd receipts' stand-in. */
function isUndergroundMissSpriteReceipt(event: BattleKernelSemanticEvent): boolean {
  return event.payload.kind === "set-battler-sprite-visibility" && event.provenance?.sourceLabel === UNDERGROUND_BONUS_MISSED_SCRIPT;
}
function itemHealPrintPreviousMessageLabel(events: readonly BattleKernelSemanticEvent[], index: number): string | undefined {
  const event = events[index]!;
  if (event.payload.kind !== "message" || event.provenance?.sourceLabel !== "BattleScript_ItemHealHP_Ret") return undefined;
  let before = index - 1;
  while (before >= 0 && (events[before]!.provenance?.sourceLabel === "BattleScript_MoveEnd" || isUndergroundMissSpriteReceipt(events[before]!))) before -= 1;
  if (before < 0 || before === index - 1) return undefined;
  if (events[before]!.payload.kind !== "message") return undefined;
  return events[before]!.provenance?.sourceLabel;
}
function itemHealPrintAfterMissNoAnimationRows(events: readonly BattleKernelSemanticEvent[], index: number): number {
  const label = itemHealPrintPreviousMessageLabel(events, index);
  return label === "BattleScript_MoveMissed" ? ITEM_HEAL_PRINT_AFTER_MISS_NO_ANIMATION_ROWS : label === "BattleScriptFirstChargingTurn" ? itemHealPrintAfterChargeRows(events, index) : 0;
}
/**
 * tbd5 (Scene ON; ROM lab tbd5-lefty-psn-s1-on, fcs7 t13611 b3): the same animation-less heal of a hidden holder (the foe's Dive charge turn) after the player's Earthquake / Magnitude misses it
 * (`HitAllWithUndergroundBonusMissed`, its own miss print, not `MoveMissed`): glyph ROM 2707 = miss print 2607 + 100, the engine's 88.
 */
function itemHealPrintAfterUndergroundMissNoAnimationRows(events: readonly BattleKernelSemanticEvent[], index: number): number {
  return itemHealPrintPreviousMessageLabel(events, index) === UNDERGROUND_BONUS_MISSED_SCRIPT ? ITEM_HEAL_PRINT_AFTER_MISS_NO_ANIMATION_ROWS : 0;
}
/**
 * tbd3b (ROM lab tbd3b-dd-dive-psnfoe-bd-lefty-on, T2G s3356 d4): the animation-less Leftovers print of a hidden (Dive / Dig / Fly charge turn) holder directly behind a poison / Toxic tick's
 * `DoTurnDmg` bar: ROM glyph 3985 against the engine command 3973 (the tick print and its bar are exact), so the print opens 12 rows after the engine's command, as after a MoveMissed above.
 */
const ITEM_HEAL_PRINT_AFTER_POISON_TICK_NO_ANIMATION_ROWS = 12;
function itemHealPrintAfterPoisonTickNoAnimationRows(events: readonly BattleKernelSemanticEvent[], index: number): number {
  const event = events[index]!;
  if (event.payload.kind !== "message" || event.provenance?.sourceLabel !== "BattleScript_ItemHealHP_Ret" || index < 1) return 0;
  const previous = events[index - 1]!;
  if (previous.payload.kind !== "hp-change" || previous.provenance?.sourceLabel !== "BattleScript_DoTurnDmg") return 0;
  for (let back = index - 2; back >= Math.max(0, index - 5); back -= 1) {
    const label = events[back]!.provenance?.sourceLabel;
    if (label === "BattleScript_PoisonTurnDmg") return ITEM_HEAL_PRINT_AFTER_POISON_TICK_NO_ANIMATION_ROWS;
    if (label !== "BattleScript_DoTurnDmg" && label !== "BattleScript_DoStatusTurnDmg") return 0;
  }
  return 0;
}
/**
 * hic7 (Scene ON; ROM lab hic7-sleepwo-plr-on, T2O s8960 d32): a screen's turn-end expiry print (`BattleScript_SideStatusWoreOff`) directly after a sleep move's `UpdateEffectStatusIconRet` chain starts 16 rows
 * after the icon's row (icon 5329 -> `MoveEnd+0x0` 5334 -> `SideStatusWoreOff+0x0` 5343 -> glyph 5345); the engine's icon, tail and two sprite commands give 15.
 */
const SIDE_STATUS_WORE_OFF_PRINT_AFTER_SLEEP_ICON_ROWS = 1;
function sideStatusWoreOffPrintAfterSleepIconRows(events: readonly BattleKernelSemanticEvent[], index: number): number {
  if (events[index]!.payload.kind !== "message" || events[index]!.provenance?.sourceLabel !== "BattleScript_SideStatusWoreOff") return 0;
  let icon = index - 1;
  while (icon >= 0 && events[icon]!.payload.kind !== "status-icon-update" && events[icon]!.payload.kind !== "message") icon -= 1;
  if (icon < 1 || events[icon]!.payload.kind !== "status-icon-update" || events[icon]!.provenance?.sourceLabel !== "BattleScript_UpdateEffectStatusIconRet") return 0;
  for (let message = icon - 1; message >= 0 && message >= icon - 4; message -= 1) {
    if (events[message]!.payload.kind !== "message") continue;
    return events[message]!.provenance?.sourceLabel === "BattleScript_MoveEffectSleep" ? SIDE_STATUS_WORE_OFF_PRINT_AFTER_SLEEP_ICON_ROWS : 0;
  }
  return 0;
}
/**
 * trb1 (Scene ON; ROM labs rcp2tri-{burn,freeze}-*, fbs1-{flamethrower,fireblast,icebeam,blizzard}-*, T2Z s3815 d14 Tri Attack): a neutral hit (no effectiveness message) into its Burn / Freeze secondary.
 * ROM: after `datahpupdate` (the bar's last row) `BattleScript_HitFromAtkAnimation` runs critmessage, waitmessage, resultmessage, waitmessage and `seteffectwithchance` as five one-row commands (nothing prints on a neutral non-crit hit),
 * then `BattleScript_MoveEffectBurn` / `MoveEffectFreeze` (reached through the Tri Attack random-status branch of SetMoveEffect or through the move's own BRN / FRZ effect byte) starts its `statusanimation` row: the engine's
 * `status` command (2 rows) already covers the two rows from `+0x0`, so the hp tail is the five seteffectwithchance-chain rows. (Paralysis keeps its own tail: it has no `status` command in front of the animation.)
 */
export const HP_SETEFFECTWITHCHANCE_BURN_FREEZE_TAIL_FRAMES = 5;
/**
 * ldl1: Poison Point (BattleScript_ApplySecondaryEffect -> MoveEffectPoison) runs from the hp row's `HitFromAtkAnimation+0xa` through `MoveEnd+0x0` (6 rows later) and `ApplySecondaryEffect+0x0` (2) to `MoveEffectPoison+0x0` (2):
 * 10 rows (ROM window T2Y s4287 d10: 162 -> 172), 5 more than the seteffectwithchance chain's 5 (T2Z s5897 d2: 334 -> 339).
 * psn4 (ROM lab psn2-point-eff-on, Cross Chop, not very effective: message end 289 -> `MoveEnd+0x0` 291 -> `ApplySecondaryEffect+0x0` 293 -> `MoveEffectPoison+0x0` 295 -> SE 148 at 296): with an effectiveness / crit message between the hp row and the status the same 5 extra rows ride on the `status` command after the message.
 */
export const HP_APPLY_SECONDARY_EFFECT_POISON_TAIL_FRAMES = HP_SETEFFECTWITHCHANCE_BURN_FREEZE_TAIL_FRAMES + 5;
/**
 * psn3 (landing psn2's Scene OFF recipe; ROM labs psn2-{sludge-neutral,sludge-se,fang-neutral,point,point-eff}-off): the secondary Poison's `status` -> print is 2 rows longer than the engine's 2
 * (BattleScript_MoveEffectPoison+0x0 280 -> +0x7 print 283 on psn2-sludge-neutral-off), after the same 5-row seteffectwithchance tail (HitFromAtkAnimation+0xf -> MoveEffectPoison+0x0) the Scene ON chain has;
 * before, the print was 7 rows early. sa125 / sag130 name this PSN / TOX OFF exception to the 2-row OFF status command.
 */
const SCENE_OFF_POISON_STATUS_EXTRA_ROWS = 2;
/**
 * rcp2 (ROM labs rcp2t-{thrash,petaldance,outrage}-{s,f,m}-{player,opponent}-on, T2Z s1564 d17): the rampage-end `BattleScript_ThrashConfuses` after the turn's last hit.
 * From the bar's last row the ROM runs MoveEnd +7, ThrashConfuses +9 more, the status animation launch +1 and its SE +3 = 20 rows (the engine's two sprite rows + command gave 5):
 * the hp tail is the MoveEnd rows, the status animation's SE gate the remaining 8 (and its print 2 rows later than the animation's 100). When the thrasher's own hit is the last one
 * (the hp victim is not the confused mon; labs rcp2t-{thrash,petaldance,outrage}-m-player-on) the hp tail is 2 rows shorter than the MoveEnd rows: rmp1 put the rampage's hit start on the ROM row
 * (shape-A lead, the 7-row compensation rcp2 carried here is gone), and what is left of that hit's SE -> bar end is -2 (SE 176 residual 0 after the bar's own excess on all three m-player labs).
 */
const THRASH_CONFUSES_SCRIPT = "BattleScript_ThrashConfuses";
const SYNCHRONIZE_ACTIVATES_SCRIPT = "BattleScript_SynchronizeActivates";
const THRASH_CONFUSES_SE_LEAD_ROWS = 8;
/**
 * cnf9: a decision window can start at the forced send-in (T2M s4963 d16: the faint is the previous decision's), so the send-out script itself counts as the faint between the last hit and the animation.
 * cnf10: only when it is the script right before the animation (its `switchinanim` / `waitstate` end, battle_scripts_1.s:2890-2897). Another end-turn script in between (T2G s7177: the field's
 * ENDTURN_WISH, battle_util.c:1323-1328, runs before the battler's ENDTURN_THRASH and `BattleScript_WishButFullHp` ends on a print's `waitmessage`) keeps the hit-tail 8.
 */
const FAINTED_MON_SEND_OUT_SCRIPT = "BattleScript_FaintedMonSendOutNew";
const THRASH_CONFUSES_PRINT_EXTRA_ROWS = 2;
/** cnf5 (lab cnf5-thr-s2-on, T2M s4963 d16): a faint (its print, the send-in) between the last hit's hp change and the animation puts the ROM's launch on the script's own rows, not rcp2's + 8; a hit's own crit / effectiveness print keeps the 8 (T2S s6683, T2O s6299 / s7658). */
export function thrashConfusesAfterFaint(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  for (let i = index - 1; i >= 0; i -= 1) {
    const kind = events[i]!.payload.kind;
    if (kind === "hp-change") return false;
    if (kind === "faint-animation" || (i === index - 1 && events[i]!.provenance?.sourceLabel === FAINTED_MON_SEND_OUT_SCRIPT)) return true;
  }
  return false;
}
/**
 * cnf9 (labs cnf9-wfo-{1,3}-on rain, cnf9-wfs-1-on sun; T2M s6261 d4 +3, s7921 d15 +4): when the turn's weather tick (`RainContinuesOrEnds` / `SunlightContinues` end `playanimation`) is
 * the presented command right before the ThrashConfuses animation, the rcp2 hit-tail 8 does not apply (the tick's own rows replace the MoveEnd rows). The ROM's SE 176 is the tick SE + 3 rows
 * later than the engine's (rain: its RAIN_CONTINUES command ends 5 rows before the ROM's next exec row, lst3) so rain keeps 5 of the 8, sun (SUN_CONTINUES is exact) none.
 */
const THRASH_CONFUSES_AFTER_WEATHER_TICK_SE_LEAD_ROWS: Readonly<Record<string, number>> = Object.freeze({ RAIN_CONTINUES: 5, SUN_CONTINUES: 0 });
const THRASH_CONFUSES_OWN_HIT_EXTRA_ROWS = -2;
/**
 * sse1 (Scene OFF; T2X s4037 d6 / d20 / d29 / d33, s7289 d6; labs sse1-sb-* / sse1-bry-*): a hit's `datahpupdate`, the two MoveEnd rows, then a stat raise that is the turn's next script: Speed Boost's
 * `BattleScript_SpeedBoostActivates` (end of turn right after the last hit) or a stat berry's `BattleScript_BerryStatRaiseEnd2` (Scene OFF: its held-item `playanimation` is a 33-row Pausex20, then
 * `statbuffchange` -> `BattleScript_StatUp`). ROM: the stat animation (the stats-change command's start) is the `datahpupdate` row + 17 (Speed Boost) / + 54 (berry) in every window and lab (bars 8 .. 64);
 * the engine's hp command (28-row floor) + the MoveEnd sprite rows (+ the berry's `stat` row) put it ~16 / ~50 rows earlier, by the bar length less the floor. The tail replaces the floor and the
 * stats-change command's first print lands one row later (the ROM's print is the animation start + 78 rows, the command's 76 + hold 1 = 77, as rcl1's AllStatsUp).
 */
const HP_MOVEEND_SPEED_BOOST_TAIL_FRAMES_OFF = 16;
const HP_MOVEEND_BERRY_STAT_RAISE_TAIL_FRAMES_OFF = 50;
/** ark1 (Scene ON, lab ark1-sbhit2-on, T2X s4037 d29 / d31 / d33): the same chain, animation start = the `datahpupdate` row + 16 (ROM 517 -> 533), SE 239 + 4, print + 78 - 1. */
const HP_MOVEEND_SPEED_BOOST_TAIL_FRAMES_ON = 13;
const HP_MOVEEND_SPEED_BOOST_PRINT_HOLD_ROWS_ON = 3;
const MOVEEND_STAT_RAISE_PRINT_EXTRA_HOLD_ROWS = 1;
function hpMoveEndStatRaise(events: readonly BattleKernelSemanticEvent[], index: number): "speed-boost" | "berry" | null {
  if (BATTLE_SCRIPT_PROGRAM.instructions[events[index]!.provenance?.programCounter ?? -1]?.opcodeName !== "B_SCR_OP_DATAHPUPDATE") return null;
  if (events[index + 1]?.provenance?.opcodeName !== "B_SCR_OP_MOVEEND" || events[index + 2]?.provenance?.opcodeName !== "B_SCR_OP_MOVEEND") return null;
  const label = events[index + 3]?.provenance?.sourceLabel;
  return label === "BattleScript_SpeedBoostActivates" ? "speed-boost" : label === "BattleScript_BerryStatRaiseEnd2" ? "berry" : null;
}
/** ofb1: a stat berry's `BerryStatRaiseEnd2` raise right after a weather tick's bar, or after an item heal's bar (Shell Bell: the MoveEnd rows are not events). */
function hpBerryStatRaiseNext(events: readonly BattleKernelSemanticEvent[], index: number): "weather" | "item-heal" | null {
  const isBerry = (event: BattleKernelSemanticEvent | undefined): boolean => event?.payload.kind === "stat-stage-change" && event.provenance?.sourceLabel === "BattleScript_BerryStatRaiseEnd2";
  // Scene ON also emits the held-item `playanimation` of BerryStatRaiseEnd2 between the bar and the raise.
  const heldItemAnimation = events[index + 1]?.payload.kind === "animation" && events[index + 1]!.provenance?.sourceLabel === "BattleScript_BerryStatRaiseEnd2";
  if (!isBerry(events[index + (heldItemAnimation ? 2 : 1)])) return null;
  return hpTickKind(events[index]!) === "weather" ? "weather" : events[index]!.provenance?.sourceLabel === MULTI_HIT_LOOP_NESTED_ITEM_HEAL ? "item-heal" : null;
}
/**
 * cab1 (ROM labs cab1-lf-* / cab1-nx-*, mix2 Left (a)): after a hit into a Static / Poison Point / Flame Body / Effect Spore / Cute Charm holder whose roll
 * passes but whose effect is silent (the attacker is already statused or immune: SetMoveEffect prints nothing), MoveEnd +0x6 runs
 * `BattleScript_ApplySecondaryEffect` (`waitstate; seteffectsecondary; return`, battle_scripts_1.s) and re-enters MoveEnd: 4 script rows with no event.
 * The kernel's executions already carry them (the receipt sits 4 rows later than the plain datahpupdate -> MoveEnd gap of 7), but the constant-lead followers
 * (the end-turn item heal chain, the TURN_TRAP tick) open at the command end and miss them.
 */
export const SILENT_CONTACT_CHECK_ROWS = 4;
const MOVEEND_PLAIN_RECEIPT_ROWS = 7;
const CONTACT_CHECK_ABILITIES: ReadonlySet<number> = new Set([9, 27, 38, 49, 56]);
/** SILENT_CONTACT_CHECK_ROWS when the hit whose `datahpupdate` is events[hpIndex] ran the silent check against a holder with `ability`, else 0. */
function silentContactCheckRows(events: readonly BattleKernelSemanticEvent[], hpIndex: number, ability: number | undefined): number {
  return hpMoveEndLeadRows(events, hpIndex) === MOVEEND_PLAIN_RECEIPT_ROWS + SILENT_CONTACT_CHECK_ROWS && CONTACT_CHECK_ABILITIES.has(ability ?? -1) ? SILENT_CONTACT_CHECK_ROWS : 0;
}
/** The silent check rows of the hit whose bar the TURN_TRAP animation at events[index] follows (the nearest earlier `datahpupdate`; 0 once an SE sits between). */
function turnTrapSilentCheckRows(events: readonly BattleKernelSemanticEvent[], index: number, rules: BattleScriptRulesContext): number {
  for (let back = index - 1; back >= 0; back -= 1) {
    const previous = events[back]!;
    if (previous.payload.kind === "play-se") return 0;
    if (previous.payload.kind !== "hp-change") continue;
    return silentContactCheckRows(events, back, rules.battlers[previous.payload.battler]?.ability);
  }
  return 0;
}
/** The rows between this `datahpupdate` and the next event when that is a MoveEnd receipt (d), or null. */
function hpMoveEndLeadRows(events: readonly BattleKernelSemanticEvent[], index: number): number | null {
  const event = events[index]!;
  const programCounter = event.provenance?.programCounter;
  if (programCounter === undefined || BATTLE_SCRIPT_PROGRAM.instructions[programCounter]?.opcodeName !== "B_SCR_OP_DATAHPUPDATE") return null;
  const next = events[index + 1];
  if (next?.payload.kind !== "set-battler-sprite-visibility" || next.provenance?.opcodeName !== "B_SCR_OP_MOVEEND") return null;
  const hpExecution = event.provenance?.instructionExecution;
  const receiptExecution = next.provenance.instructionExecution;
  return hpExecution === undefined || receiptExecution === undefined || receiptExecution <= hpExecution ? null : receiptExecution - hpExecution - 1;
}
/**
 * kno3: the hit's bar is followed by `datahpupdate` and the script rows to BattleScript_KnockedOff's `playanimation` (the move script's
 * MoveEnd steps; 6 rows from the `datahpupdate` row to the instruction's row, both scenes: Scene ON's ITEM_KNOCKOFF receipt, Scene OFF's
 * knocked-off print minus its 34-row Pausex20). The bar has no 28-row floor there (out2: the ROM bar is 5 / 26 rows, the floor presented 28):
 * bar + 1 + (rows to the instruction - 1), then the animation command starts on the instruction's row. Null when anything else follows.
 */
function knockoffHpTailRows(events: readonly BattleKernelSemanticEvent[], index: number, sceneOff: boolean): number | null {
  const event = events[index]!;
  const hpExecution = event.provenance?.instructionExecution;
  if (hpExecution === undefined || BATTLE_SCRIPT_PROGRAM.instructions[event.provenance?.programCounter ?? -1]?.opcodeName !== "B_SCR_OP_DATAHPUPDATE") return null;
  let next: BattleKernelSemanticEvent | undefined;
  for (let following = index + 1; following < events.length && next === undefined; following += 1) {
    const kind = events[following]!.payload.kind;
    if (kind !== "set-battler-pp-data" && kind !== "game-stat-increment") next = events[following]!;
  }
  const execution = next?.provenance?.instructionExecution;
  if (next === undefined || execution === undefined) return null;
  if (next.payload.kind === "set-battler-item") {
    // cvt1: the hit's MOVE_EFFECT_STEAL_ITEM item moves (two events) sit between the bar and BattleScript_ItemSteal's request / print.
    let steal: BattleKernelSemanticEvent | undefined;
    for (let following = events.indexOf(next); following < events.length && steal === undefined; following += 1) {
      if (events[following]!.payload.kind !== "set-battler-item") steal = events[following]!;
    }
    const stealExecution = steal?.provenance?.instructionExecution;
    if (steal === undefined || stealExecution === undefined) return null;
    if (sceneOff && steal.payload.kind === "message" && steal.payload.messageId === "STRINGID_PKMNSTOLEITEM") {
      const rows = stealExecution - hpExecution - ITEM_KNOCKOFF_OFF_PAUSE_EXECUTIONS;
      return rows > 0 ? rows - 1 : null;
    }
    if (!sceneOff && steal.payload.kind === "animation" && steal.payload.animationId === "ITEM_STEAL" && stealExecution > hpExecution) return stealExecution - hpExecution - 1 + ITEM_STEAL_MOVEEND_BLOCKED_ROWS;
    return null;
  }
  if (sceneOff) {
    const programCounter = next.provenance?.programCounter;
    if (next.payload.kind !== "message" || next.payload.messageId !== "STRINGID_PKMNKNOCKEDOFF" || programCounter === undefined
      || !BATTLE_SCRIPT_PROGRAM.instructions[programCounter - 1]?.operands.some((operand) => operand.expression === "B_ANIM_ITEM_KNOCKOFF")) return null;
    const rows = execution - hpExecution - ITEM_KNOCKOFF_OFF_PAUSE_EXECUTIONS;
    return rows > 0 ? rows - 1 : null;
  }
  if (next.payload.kind !== "animation" || next.payload.animationId !== "ITEM_KNOCKOFF" || execution <= hpExecution) return null;
  return execution - hpExecution - 1 + ITEM_KNOCKOFF_MOVEEND_BLOCKED_ROWS;
}
/** `BattleScript_Pausex20`'s executions (`pause B_WAIT_TIME_SHORT` = 32 blocked rows + the instruction and the `return`). */
const ITEM_KNOCKOFF_OFF_PAUSE_EXECUTIONS = 34;
const ITEM_KNOCKOFF_MOVEEND_BLOCKED_ROWS = 2;
/** cvt1: the steal animation command's own rise row is counted in ITEM_STEAL_COMMAND_FRAMES, so one blocked row less than the knock-off's. */
const ITEM_STEAL_MOVEEND_BLOCKED_ROWS = 1;
function knockoffHpTiming(events: readonly BattleKernelSemanticEvent[], index: number, beforeRules: BattleScriptRulesContext): BattleHpTiming | null {
  const tailFrames = knockoffHpTailRows(events, index, (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0);
  return tailFrames === null ? null : Object.freeze({ minimumFrames: 0, tailFrames } as const);
}
/**
 * hpf1: the hit's own effect print (`critmessage` / `resultmessage`) right after `datahpupdate`. The ROM's hp-to-print hold is the same
 * `datahpupdate` row + the script rows to the print + 2 (the print's setup before its first glyph; Substitute's `datahpupdate; printfromtable`
 * is Delta 1 -> 3, Rolling Kick's `critmessage; waitmessage; resultmessage` is Delta 3 -> 5), with no 28-row floor (the floor is 5 short of it on a 32-row bar and
 * 13 long on a 9-row bar). Returns the tail, or null when the next event is not that print.
 */
const HP_MESSAGE_SETUP_ROWS = 2;
/**
 * hpf2: the hpf1 hp -> print hold (`datahpupdate` row + script rows to the print + 2) also holds for a heal (Rest / Recover / Soft-Boiled / Milk Drink /
 * Moonlight / Curse), a recoil and a drain's `printfromtable`: all `healthbarupdate; datahpupdate; <print>`, so the rule is the opcode's, not the move's.
 */
const HP_HIT_EFFECT_OPCODES: ReadonlySet<string> = new Set(["B_SCR_OP_CRITMESSAGE", "B_SCR_OP_RESULTMESSAGE"]);
const COLOR_CHANGE_ACTIVATES_SCRIPT = "BattleScript_ColorChangeActivates";
/** mhm1: Rage's MoveEnd print follows the hit's `datahpupdate` like the crit / result prints (hp -> print = script rows + 2, no 28-row floor: lab mtr12-rage-next-*-on, 11 hp bar 13 rows, ROM glyph hp + 23, the floor ran +5). */
const RAGE_IS_BUILDING_SCRIPT = "BattleScript_RageIsBuilding";
const HP_MESSAGE_OPCODES: ReadonlySet<string> = new Set(["B_SCR_OP_CRITMESSAGE", "B_SCR_OP_RESULTMESSAGE", "B_SCR_OP_PRINTSTRING", "B_SCR_OP_PRINTFROMTABLE"]);
/** hpf2: a hit's bar then the turn end's first print (hail / sandstorm / poison): the ROM's bar -> print rise is the bar's rows + 17 = MoveEnd rows 7 + 2 sprite rows + 8. */
const HP_END_TURN_PRINT_LEAD_ROWS = 8;
/**
 * hpb3: a Focus Band survival (`BattleScript_FocusBandActivates` right after the hit's `datahpupdate`; drv2 OFF s4235 d2, 8 -> 1): the ROM's bar is 7 rows,
 * `datahpupdate` is bar + 2 after the bar row and the Focus Band script's first row 3 later, so the 28-row floor held the next command 15 rows late.
 * The tail is the stat-next convention (the next command starts on the script's `playanimation` / Pausex20 row).
 */
const focusBandPc = lazyOnce<number>(() => BATTLE_SCRIPT_PROGRAM.labelEntries["BattleScript_FocusBandActivates"]!.programCounter);
const FOCUS_BAND_SCRIPT_ROWS = 12;
/**
 * hpb3: a hit whose attacker's Shell Bell heals right after it (`BattleScript_ItemHealHP_Ret`; T2 ON s97 d11 / d12 / d13 and hie1-shellbell-on, ROM): `datahpupdate` is the bar + 2 after the bar row,
 * the MoveEnd rows run, and the item's `playanimation` sits 11 executions after `datahpupdate` in every window (bars 20, 25 and 40): the animation starts bar + 13 after the bar row, with no 28-row floor
 * (the floor was 8 rows early on a 25-row bar, 3 early on 20). The animation command follows the two MoveEnd sprite-visibility rows, so the tail is those executions - 1, less the 9 rows
 * the engine's HELD_ITEM_EFFECT command leads its script row (its first SE is at command + 17, the ROM's at the script row + 8: hie3 / hie1-shellbell-on, a 40-row bar: ROM SE 766 = command 758 + 8).
 */
const HP_ITEM_ANIMATION_COMMAND_LEAD_ROWS = 9;
const itemHealRetPc = lazyOnce<number>(() => BATTLE_SCRIPT_PROGRAM.labelEntries["BattleScript_ItemHealHP_Ret"]!.programCounter);
const ITEM_HEAL_RET_SCRIPT_ROWS = 10;
const HP_WISH_ANIMATION_TAIL_ROWS = 10;
const HP_WISH_SE_FIXED_ROWS = 55;
const HP_WISH_OFF_TAIL_ROWS = 15;
const WISH_HEAL_AFTER_HIT_COMMAND_EARLY_ROWS = 1;
/** wsh4: the ordinary hit's `datahpupdate`, the two MoveEnd receipts, then BattleScript_WishComesTrue's first presented row: its `playanimation` (Scene ON) or its print (Scene OFF, after Pausex20). */
function hitWishHealFollows(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  const next = events[index + 3];
  return events[index]?.payload.kind === "hp-change" && events[index]?.provenance?.sourceLabel === "BattleScript_HitFromAtkAnimation"
    && events[index + 1]?.provenance?.opcodeName === "B_SCR_OP_MOVEEND" && events[index + 2]?.provenance?.opcodeName === "B_SCR_OP_MOVEEND"
    && next?.provenance?.sourceLabel === WISH_SCRIPT && (next.payload.kind === "message" || (next.payload.kind === "animation" && next.payload.animationId === "WISH_HEAL"));
}
/**
 * rcp7a (ROM labs ibl1-ib-a-wish-{on,off}, lst2-wish-{on,off}): BattleScript_WishComesTrue directly after a failed Wish cast (`BattleScript_ButItFailed` print, MoveEnd, no hit between) starts its heal
 * 4 rows (Scene ON animation) / 14 rows (Scene OFF Pausex20 hold) later than the engine: the end-turn rows between MoveEnd and the script are not covered by an hp tail.
 */
const WISH_HEAL_AFTER_FAILED_PRINT_ON_ROWS = 4;
const WISH_HEAL_AFTER_FAILED_PRINT_OFF_ROWS = 14;
/** etk1 (A1, ROM lab etk1-wsf-{on,off}): a Wish heal behind ANY move's last print + MoveEnd (a stat-up / Leech Seed tail, T2O s5928 d20..d38 SE 180 -4 behind the heal) takes the recoil shape's 4 ON rows; Scene OFF's heal print is 9 rows late (the failed-print shape keeps its 14). */
const WISH_HEAL_AFTER_MESSAGE_OFF_ROWS = 9;
const WISH_HEAL_FAILED_PRINT_LABELS: ReadonlySet<string> = new Set(["BattleScript_ButItFailed"]);
function wishHealAfterFailedPrint(events: readonly BattleKernelSemanticEvent[], index: number, labels: ReadonlySet<string> | null = WISH_HEAL_FAILED_PRINT_LABELS): boolean {
  if (events[index]?.provenance?.sourceLabel !== WISH_SCRIPT) return false;
  let before = index - 1;
  while (before >= 0 && events[before]!.provenance?.sourceLabel === "BattleScript_MoveEnd") before -= 1;
  if (before < 0 || before >= index - 1 || events[before]!.payload.kind !== "message") return false;
  if (labels !== null) return labels.has(events[before]!.provenance?.sourceLabel ?? "");
  const hit = events[before - 1];
  return !(hit?.payload.kind === "hp-change" && hit.provenance?.sourceLabel === "BattleScript_HitFromAtkAnimation");
}
/**
 * tbd6 (ROM labs hic9-ingr-plr-off, hic9-ingr-foe-off, tbd5-ingrain-psn-s1-off, tbd5-ingrain-psn2-s1-off): `BattleScript_IngrainTurnHeal` right behind a non-hit move's last print + MoveEnd
 * (Ingrain's own "planted its roots", Focus Energy, a failed move's `ButItFailed` / `AlreadyPoisoned`; no hp change before the print) has the same end-turn rows as Wish's script above:
 * MoveEnd -> heal print is 44 rows in the ROM, the engine's Pausex20 hold gave 35 (-9) after a status print and 30 (-14) after `ButItFailed`. Scene OFF only here.
 */
const INGRAIN_HEAL_SCRIPT = "BattleScript_IngrainTurnHeal";
/** tbd6 (Scene ON, labs hic9-ingr-plr-on, tbd5-ingrain-psn-s1-on): the same shape opens the heal animation (SE 142 x7, 179) and its print 2 rows after the engine's command; the after-a-hit labs (ing1, etp1) are exact. */
const INGRAIN_HEAL_AFTER_PRINT_ON_ROWS = 2;
function ingrainHealAfterPrint(events: readonly BattleKernelSemanticEvent[], index: number): "failed" | "message" | null {
  if (events[index]?.provenance?.sourceLabel !== INGRAIN_HEAL_SCRIPT) return null;
  let before = index - 1;
  while (before >= 0 && events[before]!.provenance?.sourceLabel === "BattleScript_MoveEnd") before -= 1;
  if (before < 0 || before >= index - 1 || events[before]!.payload.kind !== "message") return null;
  if (events[before - 1]?.payload.kind === "hp-change") return null;
  return events[before]!.provenance?.sourceLabel === "BattleScript_ButItFailed" ? "failed" : "message";
}
/**
 * tbd7 (ROM labs tbd7-faint-ingrain-s1-off, tbd7-faint-ingrain-atk-s10-off; fcs8 t15024 / t15013 / t15081, 6 turns): `BattleScript_IngrainTurnHeal` as the first print after a faint replacement's
 * `BattleScript_FaintedMonSendOutNew` (`switchinanim`, the end of "X fainted! | Go for it, Y!") prints 12 rows after the engine's command in the ROM: SE ball 15 -> heal print ROM 89 rows, engine 77.
 * Scene OFF: the heal's Pausex20 hold gets those 12 rows. Scene ON (same labs): the INGRAIN_HEAL animation (its SEs and its print) is 8 rows LATER in the engine, so its launch gate is -8.
 */
const INGRAIN_HEAL_AFTER_SEND_OUT_OFF_ROWS = 12;
const INGRAIN_HEAL_AFTER_SEND_OUT_ON_ROWS = -8;
function ingrainHealAfterSendOut(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  return events[index]?.provenance?.sourceLabel === INGRAIN_HEAL_SCRIPT
    && events[index - 1]?.payload.kind === "switch-in-animation" && events[index - 1]?.provenance?.sourceLabel === "BattleScript_FaintedMonSendOutNew";
}
/**
 * tbd7 (ROM labs tbd7-psn-ingrain-s2-off / -s4-off; fcs8 t15449 st296 / st298): `BattleScript_IngrainTurnHeal` right behind a poison tick (the other battler's `BattleScript_PoisonTurnDmg` hp bar)
 * prints 144 rows after the tick's print in the ROM, 135 in the engine (-9): Scene OFF's Pausex20 hold gets those rows. Scene ON (tbd7-psn-ingrain-s2-on): the animation and its print are 8 rows early, +8.
 */
const INGRAIN_HEAL_AFTER_POISON_TICK_OFF_ROWS = 9;
/**
 * tbd7b (ROM labs tbd7b-psn{25,30,33,40,60}-s2-on, tick 10..24; T2D s9234 res12-15, tick 10 / 20 / 30 / 40): the `playanimation` launch (PlayerHandleBattleAnimation) first waits for the tick's last SE 148 to
 * end (IsBattleSEPlaying), so the SE 148 -> first SE 142 gap is max(53, 38 + tick) in the ROM against 36 + tick in the engine: the early-launch rows are 17 - tick while the tick's bar (tick + 1 rows) is shorter
 * than that wait (tick 9 -> 8, tick 10 -> 7), and a constant 2 once the bar dominates (the ROM gap is 38 + tick, the engine 36 + tick). OFF has no such floor (ROM gap 135 + tick at tick 9..20) and keeps the constant hold.
 */
const INGRAIN_HEAL_AFTER_POISON_TICK_SE_WAIT_ROWS = 17;
const INGRAIN_HEAL_AFTER_POISON_TICK_BAR_FLOOR_ROWS = 2;
function ingrainHealAfterPoisonTickOnRows(events: readonly BattleKernelSemanticEvent[], index: number): number {
  const tick = statusTickBeforeTurnTrap(events, index);
  return tick === null ? 0 : Math.max(INGRAIN_HEAL_AFTER_POISON_TICK_BAR_FLOOR_ROWS, INGRAIN_HEAL_AFTER_POISON_TICK_SE_WAIT_ROWS - Math.max(0, tick.from - tick.to));
}
function ingrainHealAfterPoisonTick(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  if (events[index]?.provenance?.sourceLabel !== INGRAIN_HEAL_SCRIPT || statusTickBeforeTurnTrap(events, index) === null) return false;
  for (let back = index - 1; back >= Math.max(0, index - 8); back -= 1) {
    if (events[back]!.provenance?.sourceLabel === "BattleScript_PoisonTurnDmg") return true;
    if (events[back]!.provenance?.sourceLabel === "BattleScript_BurnTurnDmg") return false;
  }
  return false;
}
function hpItemAnimationRows(events: readonly BattleKernelSemanticEvent[], index: number): number | null {
  const event = events[index]!;
  const hpExecution = event.provenance?.instructionExecution;
  if (hpExecution === undefined || BATTLE_SCRIPT_PROGRAM.instructions[event.provenance?.programCounter ?? -1]?.opcodeName !== "B_SCR_OP_DATAHPUPDATE") return null;
  const first = events[index + 1];
  const second = events[index + 2];
  const animation = events[index + 3];
  const programCounter = animation?.provenance?.programCounter;
  const wish = hitWishHealFollows(events, index);
  if (first?.provenance?.opcodeName !== "B_SCR_OP_MOVEEND" || second?.provenance?.opcodeName !== "B_SCR_OP_MOVEEND" || (animation?.payload.kind !== "animation" && animation?.payload.kind !== "message")
    || programCounter === undefined || (!wish && (programCounter < itemHealRetPc() || programCounter >= itemHealRetPc() + ITEM_HEAL_RET_SCRIPT_ROWS))) return null;
  if (wish) return HP_WISH_ANIMATION_TAIL_ROWS;
  const execution = animation.provenance?.instructionExecution;
  return execution === undefined || execution - hpExecution - 1 <= HP_ITEM_ANIMATION_COMMAND_LEAD_ROWS ? null : execution - hpExecution - 1 - HP_ITEM_ANIMATION_COMMAND_LEAD_ROWS;
}
// hic3: the holder's Sitrus RemoveItem and a hit target's stat berry End2 restart after the hit's MoveEnds like ItemHeal_Ret (bar = |hp change| + 1, no 28 floor).
export const HIT_ITEM_RESTART_SCRIPTS: ReadonlySet<string> = new Set(["BattleScript_ItemHealHP_RemoveItem", "BattleScript_BerryStatRaiseEnd2"]);
function hpItemRestartAfterHit(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  const event = events[index]!;
  const hpExecution = event.provenance?.instructionExecution;
  if (hpExecution === undefined || BATTLE_SCRIPT_PROGRAM.instructions[event.provenance?.programCounter ?? -1]?.opcodeName !== "B_SCR_OP_DATAHPUPDATE") return false;
  const animation = events[index + 3];
  return events[index + 1]?.provenance?.opcodeName === "B_SCR_OP_MOVEEND" && events[index + 2]?.provenance?.opcodeName === "B_SCR_OP_MOVEEND"
    && animation?.payload.kind === "animation" && (animation.provenance?.programCounter === itemHealRetPc() || (animation.provenance?.sourceLabel !== undefined && HIT_ITEM_RESTART_SCRIPTS.has(animation.provenance.sourceLabel)))
    && (animation.provenance?.instructionExecution ?? Infinity) <= hpExecution;
}
/**
 * shb1 (Scene ON only; T2 s97 d11 / d12 / d13): the Shell Bell's `playanimation` is HandleBattleAnimation's IsBattleSEPlaying wait like the other gated requests
 * (sgs134RequestSeGate): the hit's effectiveness SE (73 rows for SE 13) is still playing when the script row arrives if the bar was short. ROM: hit SE -> the item's
 * script row is 49 fixed rows + the bar (d12 / d13: bar 20, SE 192, exec 261 = 69, the launch 4 rows late and the item's SEs +12 from the exec instead of +8; d11: bar 25, 74 rows,
 * no wait; every lab: bars >= 40). Scene OFF has no animation script to wait: its `playanimation` row is bar + 13 with no gate (T2 OFF s97 d13, exec 146 = datahpupdate 135 + 11).
 */
const HP_ITEM_ANIMATION_SE_FIXED_ROWS = 49;
/** ark1 (Scene ON, lab ark1-hitleft-on bar 8, T2Y s9709 d12 bar 15; both: ROM item SE = hit SE 13 + 81): the end-turn item heal that restarts after the hit's MoveEnd rows is 5 rows further from the hit SE than the Shell Bell's same-script one. */
const HP_ITEM_RESTART_SE_FIXED_ROWS = 54;
/**
 * sep1: the battle SE a controller request would still wait on (HandleBattleAnimation / HandleMoveAnimation / HandleStatusAnimation poll IsBattleSEPlaying): the
 * song of the last `play-se` before events[index] when nothing between starts an animation script (Cmd_end drains its own SEs) or prints (a print's 64-row
 * waitmessage outlasts every effectiveness SE). A hit's HIT_ANIMATION receipt does not end it. Null: nothing playing.
 */
function pendingBattleSeSong(events: readonly BattleKernelSemanticEvent[], index: number): number | null {
  for (let i = index - 1; i >= 0; i -= 1) {
    const payload = events[i]!.payload;
    if (payload.kind === "play-se") return payload.songId;
    if (payload.kind === "message" || payload.kind === "status-animation" || (payload.kind === "animation" && payload.animationId !== "HIT_ANIMATION")) return null;
  }
  return null;
}
/**
 * lfh1 (Scene ON, labs lfh1-sandself / sandother / confself, T2W s1397 d6 / d7 / d8, s4083 d6): the end-turn Leftovers heal (`BattleScript_ItemHealHP_End2`) after an end-turn hit
 * (sandstorm tick, confusion self-hit) waits on the hit's effectiveness SE like the other gated requests: first item SE = hit SE 13 + 81 (73 gate + 8), not End2 + 10 (14 rows early).
 * The engine's hp command -> item SE age is 53 + the bar (+ the self-confusion tail extra).
 */
const END_TURN_ITEM_HEAL_SE_AGE_ROWS = 53;
function endTurnItemHealSeGate(songId: number | null, command: Extract<BattleResolutionPresentationCommand, { type: "hp" }>, extraRows: number): number {
  return songId === null ? 0 : seg127StatusSeGateRows({ songId, seAgeRows: END_TURN_ITEM_HEAL_SE_AGE_ROWS + Math.abs(command.from - command.to) + extraRows });
}
function hpItemAnimationSeGate(events: readonly BattleKernelSemanticEvent[], index: number): number {
  const hp = events[index]!.payload;
  if (hp.kind !== "hp-change") return 0;
  const songId = pendingBattleSeSong(events, index);
  const wish = hitWishHealFollows(events, index);
  return songId === null ? 0 : seg127StatusSeGateRows({ songId, seAgeRows: (wish ? HP_WISH_SE_FIXED_ROWS : hpItemRestartAfterHit(events, index) ? HP_ITEM_RESTART_SE_FIXED_ROWS : HP_ITEM_ANIMATION_SE_FIXED_ROWS) + Math.abs(hp.from - hp.to) });
}
/**
 * sep1: the turn-end Leech Seed drain's `playanimation` is the same IsBattleSEPlaying wait (etp1-leechseed-on / -leechseedc-on, ROM): hit SE 13 at 597 / 604, the
 * script's exec row (BattleScript_LeechSeedTurnDrain+0x7) at 663 / 708 = hit hp start + (bar + 1) + 17, the animation's first row at 670 / 708 = max(exec, SE + 73).
 * The launch lag of 7 rows the labs fitted is the short bar's remainder of the SE (73 - 66), 0 on the long bar. SE -> hp start is the hit animation's rows + 1;
 * after the bar the script runs 17 rows (HIT_TO_SEED_DRAIN_TAIL_ROWS beyond the bar's own + the two MoveEnd sprite-visibility rows) to the exec row.
 */
const HIT_TO_SEED_DRAIN_TAIL_ROWS = 15;
/** rcv1: Scene OFF, a drain after a hit: the ROM's Pausex20 -> seeded healthbarupdate runs 35 rows, the print-preceded 36 (44 = 8 + 36 fits the latter). */
const OFF_HIT_SEED_DRAIN_EARLY_ROWS = 9;
const SEED_DRAIN_PRESENTED_ROWS_BEFORE_EXEC = 2;
/** The lag the drain command's minimumFrames was fitted with (battleResolutionPresentationRender.ts LEECH_SEED_DRAIN_SCRIPT_AGE; a test pins them equal). */
const LEECH_SEED_DRAIN_LEGACY_LAG = 7;
/**
 * ldw1: a drain right after a weather-continues animation (Sun / Rain; the damaging weathers end in their own hp / print rows) or the opponent's send-in.
 * The previous script's Cmd_end drained its own SE, so IsBattleSEPlaying is false when the drain's playanimation runs and the controller is idle: the command
 * starts on the script's exec row (ROM SunlightContinues+0xd -> LeechSeedTurnDrain+0x7 ex2; FaintedMonEnd+0x0 -> LeechSeedTurnDrain+0x0 -> +0x7 one row later) instead of
 * LEECH_SEED_DRAIN_LEGACY_LAG + 2 rows before it. launchLagFrames 0, and the command is those 9 rows shorter (ROM exec -> "drained" print is 229 / 235 rows in
 * the Sun / foe-send-in labs against the 238 of a command that starts 9 rows before its exec, etp3-recoverls4).
 */
const LEECH_SEED_DRAIN_IDLE_CONTROLLER_EARLY_ROWS = 9;
/**
 * ldl1 (ROM labs t2k15-seedself-on / -seedfoe-on, T2Z s1571 d8 .. d18, T2 s648 d7): the end-turn drain right after the victim's Leftovers heal starts its script one row sooner than
 * after a print + two MoveEnd rows. `BattleScript_ItemHealHP_End2` is `call ItemHealHP_Ret; end2` and Ret ends with `datahpupdate; return`: the ROM goes datahpupdate +0x18 (1984, bar) ->
 * `return` (1991) -> End2+0x5 `end2` (1993) -> LeechSeedTurnDrain+0x0 (1996) -> +0x7 `playanimation` (1997) = the bar's row + 13, with no MoveEnd sprite-visibility rows in between,
 * 1 row less than the engine's hp command + LEGACY_LAG + 2 (SE 180 ROM 2024 / ENG 2025, SE 142 x8, 179 and the print all +1 before this).
 */
const LEECH_SEED_DRAIN_AFTER_ITEM_HEAL_EARLY_ROWS = 1;
/**
 * lsd3 (ROM lab lsd3-wore-on, T2X s4827 d12 / d23): the drain right after `BattleScript_SideStatusWoreOff`'s print (the screen's turn-end message, first in the end-turn chain) is
 * END_TURN_PRINT_AFTER_PRINT_ROWS early like the chained one: ROM printstring (+0x3 ex1) -> LeechSeedTurnDrain+0x7 is 96 rows in both windows, the engine's command and every SE after it were 5 late.
 */
function endTurnWoreOffPrintCommand(events: readonly BattleKernelSemanticEvent[], command: Extract<BattleResolutionPresentationCommand, { type: "message" }>): boolean {
  return events.find((candidate) => candidate.sequence === command.eventSequence)?.provenance?.sourceLabel === "BattleScript_SideStatusWoreOff";
}
/**
 * gdl1 (ROM labs gdl1-{plgd,fogd}{,5}-{on,off}, T2Z s5877 d4 / s6395): the end-turn drain right after a drain move's heal print (Absorb / Mega Drain / Giga Drain: `BattleScript_AbsorbUpdateHp`'s
 * printfromtable + waitmessage, then `BattleScript_AbsorbTryFainting` = tryfaintmon x2 + `goto MoveEnd`) runs 2 rows later than the engine's two MoveEnd sprite-visibility rows + the launch lag:
 * ROM AbsorbTryFainting+0 -> MoveEnd+0 is 3 rows and -> LeechSeedTurnDrain+0x7 is 13 in every turn of the four labs, the engine's command (2 rows after tryfaint) + 9 reached it in 11.
 * SE 180 / 142 x8 / 179 and the "drained" print (both scenes) were all 2 early.
 */
const LEECH_SEED_DRAIN_AFTER_DRAIN_HEAL_LATE_ROWS = 2;
function afterDrainHealPrint(events: readonly BattleKernelSemanticEvent[], commands: readonly BattleResolutionPresentationCommand[]): boolean {
  const heal = commands[commands.length - 3];
  return commands[commands.length - 1]?.type === "sprite-visibility" && commands[commands.length - 2]?.type === "sprite-visibility" && heal?.type === "message"
    && events.find((candidate) => candidate.sequence === heal.eventSequence)?.provenance?.sourceLabel === "BattleScript_AbsorbUpdateHp";
}
/**
 * lst2 (ROM labs lst2-{spore,twave,recoil1}-{on,off}, T2L s7102 d15 / d19 -5, T2O s5928 recoil rows -2 / -3): the end-turn drain after the move the other battler used last.
 * Sleep (Spore / Sleep Powder; `BattleScript_MoveEffectSleep` -> `UpdateEffectStatusIconRet` -> `EffectSleep+0x3e` -> MoveEnd): ROM icon request -> LeechSeedTurnDrain+0x7 is 14 rows, the engine's
 * icon + two MoveEnd receipts + lag 12 (SE 180 -5 ON, the "drained" print -3 OFF; the sleep print itself is 2 early in both). Paralysis (`EffectParalyze+0x4c .. 0x50` between icon and MoveEnd): -4 in
 * both scenes. Recoil (`BattleScript_DoRecoil` print, then MoveEnd): -2 in both scenes. Presentation timing only.
 */
const LEECH_SEED_DRAIN_AFTER_SLEEP_ICON_LATE_ROWS_ON = 5;
const LEECH_SEED_DRAIN_AFTER_SLEEP_ICON_LATE_ROWS_OFF = 3;
const LEECH_SEED_DRAIN_AFTER_PARALYSIS_ICON_LATE_ROWS = 4;
const LEECH_SEED_DRAIN_AFTER_RECOIL_LATE_ROWS = 2;
function leechDrainAfterMoveLateRows(events: readonly BattleKernelSemanticEvent[], commands: readonly BattleResolutionPresentationCommand[], sceneOn: boolean): number {
  let last = commands.length - 1;
  while (last >= 0 && commands[last]!.type === "sprite-visibility") last -= 1;
  const previous = commands[last];
  if (previous === undefined || last === commands.length - 1) return 0;
  const eventIndex = events.findIndex((candidate) => candidate.sequence === (previous as { eventSequence?: number }).eventSequence);
  if (eventIndex < 0) return 0;
  const label = events[eventIndex]!.provenance?.sourceLabel;
  if (previous.type === "message") return label === "BattleScript_DoRecoil" ? LEECH_SEED_DRAIN_AFTER_RECOIL_LATE_ROWS : 0;
  if (previous.type !== "status-icon" || label !== "BattleScript_UpdateEffectStatusIconRet") return 0;
  let message = eventIndex - 1;
  while (message >= 0 && events[message]!.payload.kind !== "message") message -= 1;
  const moveEffect = events[message]?.provenance?.sourceLabel;
  if (moveEffect === "BattleScript_MoveEffectSleep") return sceneOn ? LEECH_SEED_DRAIN_AFTER_SLEEP_ICON_LATE_ROWS_ON : LEECH_SEED_DRAIN_AFTER_SLEEP_ICON_LATE_ROWS_OFF;
  return moveEffect === "BattleScript_MoveEffectParalysis" ? LEECH_SEED_DRAIN_AFTER_PARALYSIS_ICON_LATE_ROWS : 0;
}
/**
 * lst3 (ROM labs lst3-rain5-{on,off}, lst3-sun5-{on,off}; T2I s4993 d9 .. d26, T2N s7158 d3 / s3143 d17): the end-turn drain after a weather tick, three shapes.
 * Rain continues (Scene ON; `RainContinuesOrEndsEnd` playanimation, then the idle controller starts the drain): the engine's RAIN_CONTINUES command ends 5 rows before the ROM's exec
 * row (SE 127 exact, SE 180 / 142 x8 / 179 and the "drained" print -5; Sun's command is 5 rows longer and is exact). "The rain stopped." / "The sunlight faded." (no animation; both scenes,
 * the "drained" print too): the drain opens 4 / 5 rows late (SE 180 +4 rain, +5 sun; OFF print +4 / +5).
 */
const LEECH_SEED_DRAIN_AFTER_RAIN_CONTINUES_LATE_ROWS = 5;
const LEECH_SEED_DRAIN_AFTER_WEATHER_END_EARLY_ROWS: ReadonlyMap<string, number> = new Map([["STRINGID_RAINSTOPPED", 4], ["BattleScript_SunlightFaded", 5]]);
function leechDrainAfterWeatherEndEarlyRows(events: readonly BattleKernelSemanticEvent[], previous: BattleResolutionPresentationCommand | undefined): number {
  if (previous?.type !== "message") return 0;
  const event = events.find((candidate) => candidate.sequence === previous.eventSequence);
  if (event === undefined) return 0;
  const messageId = event.payload.kind === "message" ? event.payload.messageId : "";
  return LEECH_SEED_DRAIN_AFTER_WEATHER_END_EARLY_ROWS.get(messageId) ?? LEECH_SEED_DRAIN_AFTER_WEATHER_END_EARLY_ROWS.get(event.provenance?.sourceLabel ?? "") ?? 0;
}
const DAMAGING_WEATHER_CONTINUES: ReadonlySet<string> = new Set(["SANDSTORM_CONTINUES", "HAIL_CONTINUES"]);
/**
 * kse1: a held item's animation right after a Rain / Sun tick (the non-damaging weathers; T2 ON s2 d10 +10, kse1-rainleftovers-on +9 on every SE and the print): the weather
 * script's Cmd_end drained its own SE, so the controller is idle when the item's `playanimation` arrives and launches on the script's exec row, 9 rows before the
 * restart lead's launch (the same idle-controller start as ldw1's drain). Sun's is 9 + 5: its command (SUN_CONTINUES, 1 + 158 + 3) ends 5 rows later than the ROM's idle point
 * (kse1-sunleftovers-on: item SEs and print +14 with the Rain's 9, exact with 14 in both turns).
 */
const HELD_ITEM_EFFECT_IDLE_CONTROLLER_EARLY_ROWS: ReadonlyMap<string, number> = new Map([["RAIN_CONTINUES", 9], ["SUN_CONTINUES", 14]]);
const singlesBattlerCount = 2;
function hitSeDrainLaunchLag(songId: number | null, hitAnimationRows: number, barRows: number): number | null {
  if (songId === null) return null;
  return seg127StatusSeGateRows({ songId, seAgeRows: 1 + hitAnimationRows + barRows + HIT_TO_SEED_DRAIN_TAIL_ROWS + SEED_DRAIN_PRESENTED_ROWS_BEFORE_EXEC });
}
function focusBandNext(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  const programCounter = events[index + 1]?.provenance?.programCounter;
  return programCounter !== undefined && programCounter >= focusBandPc() && programCounter < focusBandPc() + FOCUS_BAND_SCRIPT_ROWS;
}
function hpMessageLeadRows(events: readonly BattleKernelSemanticEvent[], index: number): number | null {
  const event = events[index]!;
  const programCounter = event.provenance?.programCounter;
  if (programCounter === undefined || BATTLE_SCRIPT_PROGRAM.instructions[programCounter]?.opcodeName !== "B_SCR_OP_DATAHPUPDATE") return null;
  const next = events[index + 1];
  const opcodeName = next?.provenance?.opcodeName;
  if (next?.payload.kind !== "message" || !HP_MESSAGE_OPCODES.has(opcodeName ?? "")) return null;
  const hpExecution = event.provenance?.instructionExecution;
  const messageExecution = next.provenance?.instructionExecution;
  return hpExecution === undefined || messageExecution === undefined || messageExecution <= hpExecution
    ? null : messageExecution - hpExecution + HP_MESSAGE_SETUP_ROWS;
}
/**
 * hpf1: the hit that faints its target runs `datahpupdate; ... tryfaintmon` into the faint chain's `playfaintcry` with nothing presented between: the ROM's hp
 * command is the bar's own frames + 1 and the chain follows (aud241b lowhp-faint ON / OFF: the 11 -> 0 bar is 12 rows, the 28-row floor put the stop / cry /
 * faint sounds 16 late; hpf1-pk-dragonrage ON / OFF: a 48-row bar is followed by the faint at +0).
 */
function hpFaintNext(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  const programCounter = events[index]!.provenance?.programCounter;
  return programCounter !== undefined && BATTLE_SCRIPT_PROGRAM.instructions[programCounter]?.opcodeName === "B_SCR_OP_DATAHPUPDATE"
    && events[index + 1]?.payload.kind === "play-faint-cry";
}
/**
 * hpf5 (docs/hpd1-hp-hold.md "hpf5", measured in hpf4m): the end-of-turn damage ticks. `BattleScript_DoTurnDmg` (poison / toxic / burn / Curse / Nightmare /
 * wrap family) and `BattleScript_DamagingWeatherLoop` (sandstorm / hail) run `healthbarupdate; datahpupdate; tryfaintmon` with no 28-row floor: the ROM's
 * next controller exec after a tick bar is E + 8 (E = bar frames + 1 = the hp command; the 8 rows are TURN_END_TIMING) for every bar length E = 4..27.
 * T1: the tick is the bar's own frames. T4: a tick that faints starts the faint chain at E + 2. T3: a weather tick's next print sits 10 rows after the bar
 * (a following battler's damage message), the last battler's tick leaves through `cbf..cc8` 4 rows later than the status ticks before the turn end's 8.
 */
const TICK_HP_TIMING = Object.freeze({ minimumFrames: 0 } as const);
/**
 * eti1 (ROM labs eti1-td-{pf,ff}-on: one battler's poison tick, then the other's Leech Seed drain; tick bars of 6 / 12 / 18 / 24 rows): the drain's animation starts at max(E, S + 26), E = the
 * `LeechSeedTurnDrain+0x7` exec row (the engine's launch lag 9 from the command start) and S = the tick's last SE 148 row (its hp row - 1): `LaunchAnimation` waits on IsBattleSEPlaying (seg127).
 * With D = the tick's hp command rows (bar frames + 1) the launch lag is max(9, 25 - D): ENG - ROM -9 / -3 / 0 / 0 before on D = 7 / 13 / 19 / 25.
 */
const LEECH_SEED_DRAIN_AFTER_TICK_ANIMATION_LAG_ROWS = 25;
const TICK_FAINT_TAIL_FRAMES = 2;
const WEATHER_TICK_MESSAGE_TAIL_FRAMES = 10;
const WEATHER_TICK_LAST_TAIL_FRAMES = 4;
/**
 * tbd8 (ROM labs tbd8-sd-{dig,splash,slow,foe,foeslow}-s1-{on,off}, tbd8-sd-splash-l{10..80}-s1-{on,off}; fcs9 t17226 st90 / st96 / st300, ROM +24 / +26 on the stat SE): the Speed Boost tick behind the battler's own
 * sandstorm / hail tick (`BattleScript_DamagingWeatherLoop`'s `effectivenesssound` SE 13 + `hitanimation` + bar). `BattleScript_SpeedBoostActivates`' `playanimation` (PlayerHandleBattleAnimation) first waits for the
 * hit SE (IsBattleSEPlaying), so its print comes a constant 153 rows after the hit animation's start in both scenes whatever the bar (ticks 2..13, either loop order, player or foe), while the engine's
 * hit 35 + (bar + 1) + 4 + stat animation sum varied with the bar (-23 .. -33). The hp command's tail takes the difference; Scene ON's print also holds 2 rows longer (SE -> print 74 in the ROM, 70 here).
 */
const SPEED_BOOST_AFTER_WEATHER_TICK_PRINT_ROWS = 153;
const SPEED_BOOST_AFTER_WEATHER_TICK_PRINT_HOLD_ROWS_ON = 2;
/**
 * slp3 (S11, ISSUES #219; ROM slp3-ywx-on / slp3-ywy-on, T2L 1609 d21, T2Q 8373 d26): the end-turn sandstorm tick's last bar is followed by ENDTURN_YAWN: bar end -> the status controller's
 * first IsBattleSEPlaying poll is 11 rows (the loop's remaining script rows through BattleScript_YawnMakesAsleep+0; 7 more than the plain last tick's 4) plus 6 per undamaged loop iteration
 * after the hit (ywy: 2087 = 2020 + 35 + 16 + 17). The poll then waits out the hit's SE 13 (73 rows: SE at 2185, animation launch 2258).
 */
export const WEATHER_TICK_YAWN_TAIL_FRAMES = 11;
/** ldw2: the weather hit's effectiveness SE (Cmd_effectivenesssound) plays this many rows after its hit-animation command starts (ROM etp3-sandls3-on: command 1158, SE 13 at 1160). */
const WEATHER_HIT_SE_AFTER_COMMAND_ROWS = 2;
/** ldw2: BattleScript_DamagingWeatherLoop's undamaged iteration (weatherdamage -> 0, `jumpifword ... Increment`, then Increment -> Loop): 3 + 3 rows (ROM etp3-haills3b-on 875 -> 878 -> 881). */
const WEATHER_LOOP_UNDAMAGED_ITERATION_ROWS = 6;
/** ldw2: after the last iteration `Increment` -> `ContinuesEnd` 3, -> LeechSeedTurnDrain+0x0 4, -> +0x7 1 (ROM etp3-haills3b-on 881 -> 884 -> 888 -> 889). */
const WEATHER_LOOP_END_TO_DRAIN_EXEC_ROWS = 8;
/**
 * ofb1 (Scene OFF; ROM labs ofb1-sw{p,f}-*-off, ofb1-sb{p,f}-*-off; T2U s8905 d11, T2V s7770 d59): a stat berry whose raise is the next script after an hp bar. `BattleScript_BerryStatRaiseEnd2` waits a `Pausex20`
 * (33 rows) before `StatUp`: the stats-change command's start (`StatUp+0x7`) is the bar's `datahpupdate` row + 47 after the Sandstorm tick (ROM 756 -> 803; the engine's `stat` command puts it 3 rows after the bar) and
 * + 45 after a Shell Bell / Leftovers `ItemHealHP_Ret` heal (ROM 497 -> 542, T2V 548 -> 593; engine + 2). A battler after the holder in the weather loop adds its undamaged iteration (6 rows each: T2U 662 -> 715 = 53).
 * The raise's print is one row later than the command's hold, as sse1's.
 */
const BERRY_STAT_RAISE_AFTER_WEATHER_TICK_ROWS = 44;
const BERRY_STAT_RAISE_AFTER_ITEM_HEAL_ROWS = 43;
const BERRY_STAT_RAISE_PRINT_HOLD_ROWS = 1;
/** ofb2 (Scene ON): the print after a berry raise on the ROM row is one row later than the command's hold (labs ofb1-sw{p,f}-*-on: ROM SE 239 -> print 74, engine 73). */
const BERRY_STAT_RAISE_PRINT_HOLD_ROWS_ON = 1;
const WRAP_SECONDARY_TAIL_FRAMES = 8;
const turnDamagePc = lazyOnce<number>(() => datahpupdatePcAfter("BattleScript_DoTurnDmg"));
export const weatherDamagePc = lazyOnce<number>(() => datahpupdatePcAfter("BattleScript_DamagingWeatherLoop"));
/** hpf5 T2: `BattleScript_MoveEffectWrap`'s `printfromtable` is the wrap hit's secondary message (E + 8 after the hit's bar once the hit command starts on the ROM row (wfb1: the trp1 / etp1 labs), E 8..17 by move). */
/**
 * hcr3: `BattleScript_DoRecoil` after the hit's effectiveness / crit print (aud252 seed 2230, Double-Edge, ROM): the print's `waitmessage` ends 7 script rows before the recoil bar
 * (`MoveEffectRecoil`, `DoRecoil`'s `orword`; the print's box stays up), and the bar's `healthbarupdate` -> the recoil print is E + 1 rows (E = bar + 1; messageRows - 1), with no 28-row floor.
 */
const recoilPc = lazyOnce<number>(() => datahpupdatePcAfter("BattleScript_DoRecoil"));
const HP_RECOIL_LEAD_ROWS = 7;
/**
 * psm1 (ROM labs psm1-roughskin-foe-on / -off, T2U s5084 d0 held out): `BattleScript_RoughSkinActivates`'s `healthbarupdate; datahpupdate` (the passive-hp recoil, no 28-row floor): the hp
 * command starts 7 rows before the bar (MoveEnd -> RoughSkinActivates+0xb, ROM 383 -> 390), the bar is E rows (390 -> 397) and the "is hurt by" print's first glyph follows E + 3 rows
 * (printstring +0x10, 399 -> 400): E + 10 from the command start where the generic 28-row floor made it 11 rows late.
 */
const roughSkinPc = lazyOnce<number>(() => datahpupdatePcAfter("BattleScript_RoughSkinActivates"));
const HP_ROUGH_SKIN_TAIL_ROWS = 10;
/** rsk1 (labs flc1-hb-rough-pl-s1-{on,off}): right after the hit's own bar (no effectiveness / crit print between) the hit's tail already ends on `RoughSkinActivates+0xb`, so the 7-row lead above is spent: the print follows the bar by E + 3 from the command start. */
const ROUGH_SKIN_AFTER_HIT_BAR_LEAD_ROWS = 7;
/**
 * fnt2 (ROM lab fnt2-absorb-se, both KO seeds 830 s2 / s6, 1415 s53): the drain's heal bar (`BattleScript_AbsorbUpdateHp`'s `healthbarupdate; datahpupdate`) after the hit's
 * effectiveness / crit print. The print's `waitmessage` ends and the script runs `resultmessage` 's tail `negativedamage; orword; jumpifability; setbyte; goto` + the
 * `healthbarupdate` row before the bar: 6 rows the print's box stays up (the recoil's 7 above, same shape). A neutral hit has no print and the target bar's `bars` tail already holds them.
 */
const drainPc = lazyOnce<number>(() => datahpupdatePcAfter("BattleScript_AbsorbUpdateHp"));
const HP_DRAIN_LEAD_ROWS = 6;
/**
 * chn1 (ROM lab chn1-abs-sub-on, T2R s5211 d20: Absorb into the foe's Substitute, then its Recover; ON): the drain's heal bar after the hit's "The SUBSTITUTE took damage" print, a `\p` button piece (a hold added to it is
 * dropped on the press). The ROM runs press -> print ex0 2 rows -> `AbsorbUpdateHp+0x0` 10 rows -> the "energy drained" print 5 rows later; the engine's bar started on the press and its print 5 rows after it:
 * a separate automatic hold piece of 12 rows after the press. Every row after it (the next action's used print, Recover's SEs) was 10 .. 13 early.
 */
const HP_DRAIN_AFTER_SUBSTITUTE_DAMAGED_HOLD_ROWS = 12;
/**
 * dre1 (ROM labs dre1-p{n,s,r}{f,d}l / -sfk, T2V s2746 d9 / d23): `BattleScript_DreamEaterWorked`'s attacker `healthbarupdate; datahpupdate` (+0x2b) after the hit's
 * effectiveness print is the drain shape (the print's box stays up through `negativedamage; orword`, then the bar), 4 rows (the drain's 6 are 2 late here); the heal
 * bar of a full-hp user (from == to) is not a floor-28 bar: the "dreams were eaten" print follows it by the drain's messageRows, like the neutral-hit lab.
 */
const dreamEaterHealPc = lazyOnce<number>(() => {
  let programCounter = datahpupdatePcAfter("BattleScript_DreamEaterWorked") + 1;
  while (BATTLE_SCRIPT_PROGRAM.instructions[programCounter]!.opcodeName !== "B_SCR_OP_DATAHPUPDATE") programCounter += 1;
  return programCounter;
});
const HP_DREAM_EATER_LEAD_ROWS = 4;
const wrapSecondaryPc = lazyOnce<number>(() => BATTLE_SCRIPT_PROGRAM.labelEntries["BattleScript_MoveEffectWrap"]!.programCounter);
const uproarSecondaryPc = lazyOnce<number>(() => BATTLE_SCRIPT_PROGRAM.labelEntries["BattleScript_MoveEffectUproar"]!.programCounter);
/**
 * wfb2 (ROM labs wfb2-{firespin-nve,firespin-se,wrap-nve,whirlpool-nve}-{on,off}; wsd1 (a), T2U ON s2058 d9): the hit's effectiveness line (`resultmessage` of BattleScript_HitFromAtkAnimation) before the trapping move's
 * `BattleScript_MoveEffectWrap` print holds 3 rows more than the plain wait, both scenes (print -> print ROM 91 NVE / 88 SE, engine 88 / 85): the ROM's `waitmessage` completes, `seteffectwithchance`
 * pushes `MoveEffectWrap`, and its `printfromtable` starts the new print, the same text + 64 + 3 rows as dbk1's print -> print. A neutral hit has no line and goes hp -> print through WRAP_SECONDARY_TAIL_FRAMES (exact).
 */
export const RESULT_MESSAGE_TO_WRAP_SECONDARY_ROWS = 3;
function resultMessageBeforeWrapSecondaryRows(events: readonly BattleKernelSemanticEvent[], index: number): number {
  const event = events[index]!;
  if (event.payload.kind !== "message" || event.provenance?.sourceLabel !== "BattleScript_HitFromAtkAnimation") return 0;
  if (event.payload.messageId !== "STRINGID_SUPEREFFECTIVE" && event.payload.messageId !== "STRINGID_NOTVERYEFFECTIVE") return 0;
  const next = events[index + 1];
  return next?.payload.kind === "message" && next.provenance?.programCounter === wrapSecondaryPc() ? RESULT_MESSAGE_TO_WRAP_SECONDARY_ROWS : 0;
}
const UPROAR_SECONDARY_TAIL_FRAMES = 7;
type HpTick = "turn-damage" | "weather";
function hpTickKind(event: BattleKernelSemanticEvent): HpTick | null {
  const programCounter = event.provenance?.programCounter;
  return programCounter === turnDamagePc() ? "turn-damage" : programCounter === weatherDamagePc() ? "weather" : null;
}
function hpAfterSubstituteDamagedPrint(events: readonly BattleKernelSemanticEvent[], healthSequence: number): boolean {
  const message = events[events.findIndex((candidate) => candidate.sequence === healthSequence) - 1]?.payload;
  return message?.kind === "message" && message.messageId === "STRINGID_SUBSTITUTEDAMAGED";
}
interface HpLeadRows {
  readonly tick: HpTick | null;
  /** The next kernel event is the wrap hit's secondary message (hpf5 T2). */
  readonly wrapSecondary: boolean;
  /** upr1: the next kernel event is `BattleScript_MoveEffectUproar`'s print (the Uproar hit's secondary message). */
  readonly uproarSecondary: boolean;
  readonly moveEndRows: number | null; readonly messageRows: number | null; readonly faintNext: boolean;
  readonly selfConfusionKo: boolean;
  /** The print after `datahpupdate` is the hit's own effect message (critmessage / resultmessage). */
  readonly hitEffectMessage: boolean;
  /** The `healthbarupdate` instruction's execution (the bar's own row). */
  readonly barExecution: number | undefined;
  /** The `datahpupdate` of `BattleScript_DoRecoil` (a recoil bar). */
  readonly recoil: boolean;
  readonly roughSkin: boolean;
  /** The `datahpupdate` of `BattleScript_AbsorbUpdateHp` (a drain's heal bar). */
  readonly drain: boolean; readonly dreamEater: boolean;
  /** chn1: the drain's heal bar follows the hit's `STRINGID_SUBSTITUTEDAMAGED` print (the health-bar-update event sits between). */
  readonly drainAfterSubstituteDamaged: boolean;
  /** The next kernel event is `BattleScript_FocusBandActivates` (hpb3). */
  readonly focusBand: boolean;
  /** rcl1: the next kernel event is AllStatsUp's `playstatchangeanimation` (straight after `datahpupdate`). */
  readonly allStatsUpNext: boolean;
  /** sse1: a Speed Boost / stat berry raise follows the hit's two MoveEnd rows. */
  readonly moveEndStatRaise: "speed-boost" | "berry" | null;
  /** ofb1: the next kernel event is a stat berry's `BattleScript_BerryStatRaiseEnd2` raise straight after this weather tick / item-heal bar. */
  readonly berryStatRaiseNext: "weather" | "item-heal" | null;
  /** ofb1: another battler's weather tick precedes this one in the loop (the engine's `battlerByTurnOrder` here is the turn-start default, not the loop's order). */
  readonly weatherTickBefore: boolean;
  /** chs1: the next kernel event is the hit's confusion secondary (`BattleScript_MoveEffectConfusion`'s status animation). */
  readonly confusionSecondaryNext: boolean;
  readonly cuteCharmNext: boolean;
  readonly paralysisSecondaryNext: boolean;
  readonly burnFreezeSecondaryNext: boolean;
  readonly poisonSecondaryNext: boolean;
  readonly statusIconSecondaryNext: boolean;
  readonly poisonContactAbilityNext: boolean;
  /** rcp2: a `BattleScript_ThrashConfuses` status animation follows within the hit's MoveEnd / end-turn rows. */
  readonly thrashConfusesNext: boolean;
  /** hpb3: the rows from `datahpupdate` to a healing berry's `playanimation` after the MoveEnd rows, or null. */
  readonly itemAnimationRows: number | null; readonly wishHealNext: boolean;
  readonly itemAnimationSeGate: number;
  /** ark1: the two MoveEnd rows are followed by the end-turn item heal script (`BattleScript_ItemHealHP_Ret`, a restarted script: its own execution count). */
  readonly itemRestartAfterHit: boolean;
  /** cab1: SILENT_CONTACT_CHECK_ROWS when this hit's MoveEnd ran a silent contact-ability check, else 0. */
  readonly contactCheckRows: number;
  /** sep1: the battle SE still playing when the hit's bar starts, and the bar's rows (battleHealthBarAnimationFrames + 1). */
  readonly pendingSeSong: number | null;
  readonly barRows: number;
  /** ldw2: a damaging-weather tick: the loop iterations after this battler's (each undamaged one runs 6 rows before the loop's end). */
  readonly weatherIterationsAfter: number;
  /** slp3: the next kernel event is BattleScript_YawnMakesAsleep's status animation, and this weather tick's bar rows (battleHealthBarAnimationFrames). */
  readonly yawnNext: boolean;
  readonly weatherBarFrames: number;
  /** tbd8 / tbd9: a Speed Boost activation (the ticked battler's own, or the other battler's behind this last tick) is the next kernel event. */
  readonly speedBoostNext: boolean;
  /** HITMARKER_NO_ANIMATIONS (Scene OFF) when the hp command was projected. */
  readonly sceneOff: boolean;
}
/** ofb1: Scene OFF's stat berry raise after a bar waits the ROM's Pausex20 (see BERRY_STAT_RAISE_AFTER_WEATHER_TICK_ROWS): the `stat` command starts later and the print holds one row more. */
function delayBerryStatRaise(commands: BattleResolutionPresentationCommand[], rest: readonly BattleResolutionPresentationCommand[], leads: HpLeadRows): void {
  if (!leads.sceneOff) {
    const raise = rest.findIndex((command) => command.type === "stats-change");
    const onStatsChange = rest[raise];
    if (leads.berryStatRaiseNext === null || onStatsChange?.type !== "stats-change" || rest[raise - 1]?.type !== "stat") return;
    commands[commands.indexOf(onStatsChange)] = Object.freeze({ ...onStatsChange, timing: Object.freeze({ ...onStatsChange.timing, holdFrames: (onStatsChange.timing.holdFrames ?? 0) + BERRY_STAT_RAISE_PRINT_HOLD_ROWS_ON }) });
    return;
  }
  const berryStat = rest[0];
  const berryStatsChange = rest[1];
  if (leads.berryStatRaiseNext === null || berryStat?.type !== "stat" || berryStatsChange?.type !== "stats-change") return;
  const rows = leads.berryStatRaiseNext === "item-heal" ? BERRY_STAT_RAISE_AFTER_ITEM_HEAL_ROWS
    : BERRY_STAT_RAISE_AFTER_WEATHER_TICK_ROWS + (leads.weatherTickBefore ? 0 : WEATHER_LOOP_UNDAMAGED_ITERATION_ROWS * leads.weatherIterationsAfter);
  commands[commands.indexOf(berryStat)] = Object.freeze({ ...berryStat, timing: Object.freeze({ ...berryStat.timing, minimumFrames: berryStat.timing.minimumFrames + rows }) });
  commands[commands.indexOf(berryStatsChange)] = Object.freeze({ ...berryStatsChange, timing: Object.freeze({
    ...berryStatsChange.timing,
    holdFrames: (berryStatsChange.timing.holdFrames ?? 0) + BERRY_STAT_RAISE_PRINT_HOLD_ROWS,
  }) });
}
/** Applies the hpd1 / hpf1 tail to the plain hp commands of a finished command list (see hpMoveEndLeadRows, hpMessageLeadRows). */
function applyHpHitTails(
  commands: BattleResolutionPresentationCommand[],
  leadRows: ReadonlyMap<number, HpLeadRows>,
): void {
  for (let index = 0; index < commands.length; index += 1) {
    const command = commands[index]!;
    const leads = command.type === "hp" ? leadRows.get(command.eventSequence) : undefined;
    if (command.type === "hp" && leads?.berryStatRaiseNext === "item-heal") delayBerryStatRaise(commands, commands.slice(index + 1), leads);
    if (command.type !== "hp" || leads === undefined || command.timing !== HP_TIMING) continue;
    // trp1: a TURN_TRAP animation (Scene ON) or its Pausex20 hold (Scene OFF) sits right before its "X is hurt by Y!" print and is the
    // next controller exec the tails measured (their lead ends where the print's command used to start); the rules read past it.
    const rest = commands.slice(index + 1).filter((next) => !(next.type === "general-animation" && next.animation === "TURN_TRAP")
      && !(next.type === "move-animation" && next.turnTrapHold === true));
    if (leads.berryStatRaiseNext === "weather") delayBerryStatRaise(commands, rest, leads);
    if (leads.tick !== null && rest[0]?.type === "faint" && leads.faintNext) {
      commands[index] = Object.freeze({ ...command, timing: Object.freeze({ minimumFrames: 0, tailFrames: TICK_FAINT_TAIL_FRAMES }) });
      continue;
    }
    if (leads.tick === "turn-damage") {
      commands[index] = Object.freeze({ ...command, timing: TICK_HP_TIMING });
      const tickAnimation = commands[index - 1];
      const tickDrain = rest[0];
      if (tickAnimation?.type === "status-animation" && tickAnimation.animation === "PSN" && tickAnimation.battler === command.battler && leads.barRows > 0
        && tickDrain?.type === "general-animation" && tickDrain.animation === "LEECH_SEED_DRAIN" && tickDrain.animated === true && tickDrain.afterPlayerSendIn !== true
        && tickDrain.timing.launchLagFrames === undefined) {
        const lag = Math.max(LEECH_SEED_DRAIN_LEGACY_LAG + 2, LEECH_SEED_DRAIN_AFTER_TICK_ANIMATION_LAG_ROWS - leads.barRows);
        const at = commands.indexOf(tickDrain);
        commands[at] = Object.freeze({ ...tickDrain, timing: Object.freeze({
          minimumFrames: tickDrain.timing.minimumFrames - LEECH_SEED_DRAIN_LEGACY_LAG - 2 + lag,
          launchLagFrames: lag,
        }) });
      }
      continue;
    }
    if (leads.tick === "weather") {
      const itemHealNext = !leads.sceneOff && rest[0]?.type === "general-animation" && rest[0].animation === "HELD_ITEM_EFFECT";
      const yawnSleep = !leads.sceneOff && leads.yawnNext && rest[0]?.type === "status-animation" && commands[index - 1]?.type === "hit-animation" ? rest[0] : null;
      const beforeTick = commands[index - 1];
      const hitBefore = beforeTick?.type === "hit-animation" ? beforeTick : undefined;
      const speedBoost = leads.speedBoostNext && rest[0]?.type === "stats-change" && hitBefore !== undefined ? rest[0] : null;
      const tailFrames = speedBoost !== null && hitBefore !== undefined ? Math.max(WEATHER_TICK_LAST_TAIL_FRAMES, SPEED_BOOST_AFTER_WEATHER_TICK_PRINT_ROWS - hitBefore.timing.minimumFrames - (leads.weatherBarFrames + 1) - speedBoost.timing.minimumFrames
          - (speedBoost.timing.holdFrames ?? 0) - (leads.sceneOff ? 0 : SPEED_BOOST_AFTER_WEATHER_TICK_PRINT_HOLD_ROWS_ON))
        : (yawnSleep !== null ? WEATHER_TICK_YAWN_TAIL_FRAMES + (leads.weatherTickBefore ? 0 : WEATHER_LOOP_UNDAMAGED_ITERATION_ROWS * leads.weatherIterationsAfter)
        : rest[0]?.type === "message" ? WEATHER_TICK_MESSAGE_TAIL_FRAMES : WEATHER_TICK_LAST_TAIL_FRAMES)
        + (itemHealNext ? endTurnItemHealSeGate(leads.pendingSeSong, command, 0) : 0);
      commands[index] = Object.freeze({ ...command, timing: Object.freeze({ minimumFrames: 0, tailFrames }) });
      if (speedBoost !== null && !leads.sceneOff) {
        commands[commands.indexOf(speedBoost)] = Object.freeze({ ...speedBoost, timing: Object.freeze({ ...speedBoost.timing, holdFrames: (speedBoost.timing.holdFrames ?? 0) + SPEED_BOOST_AFTER_WEATHER_TICK_PRINT_HOLD_ROWS_ON }) });
      }
      if (yawnSleep !== null) {
        const hit = commands[index - 1] as Extract<BattleResolutionPresentationCommand, { type: "hit-animation" }>;
        // The controller polls one row after the script's statusanimation row (seg127 receipts: poll = X + 1).
        const gate = seg127StatusSeGateRows({ songId: leads.pendingSeSong, seAgeRows: hit.timing.minimumFrames + leads.weatherBarFrames + tailFrames + 1 });
        const previousGate = yawnSleep.timing.seGateFrames ?? YAWN_SLEEP_ANIMATION_LEAD_ROWS;
        const newGate = gate > 0 ? gate : YAWN_SLEEP_ANIMATION_LEAD_ROWS;
        commands[commands.indexOf(yawnSleep)] = Object.freeze({ ...yawnSleep, timing: Object.freeze({
          minimumFrames: yawnSleep.timing.minimumFrames - previousGate + newGate,
          ...(gate > 0 ? { seGateFrames: gate } : {}),
        }) });
      }
      const weatherDrain = rest[0];
      const weatherHit = commands[index - 1];
      if (weatherDrain?.type === "general-animation" && weatherDrain.animation === "LEECH_SEED_DRAIN" && weatherDrain.animated === true && weatherDrain.afterPlayerSendIn !== true
        && weatherHit?.type === "hit-animation" && weatherHit.battler === command.battler && leads.barRows > 0) {
        const undamagedRows = WEATHER_LOOP_UNDAMAGED_ITERATION_ROWS * leads.weatherIterationsAfter;
        const gate = seg127StatusSeGateRows({
          songId: leads.pendingSeSong,
          seAgeRows: weatherHit.timing.minimumFrames - WEATHER_HIT_SE_AFTER_COMMAND_ROWS + leads.barRows + tailFrames + LEECH_SEED_DRAIN_LEGACY_LAG + 2 + undamagedRows,
        });
        const at = commands.indexOf(weatherDrain);
        const extra = undamagedRows + gate;
        commands[at] = Object.freeze({ ...weatherDrain, timing: Object.freeze({
          minimumFrames: weatherDrain.timing.minimumFrames + extra,
          launchLagFrames: (weatherDrain.timing.launchLagFrames ?? LEECH_SEED_DRAIN_LEGACY_LAG + 2) + extra,
        }) });
      }
      continue;
    }
    const recoilPrevious = commands[index - 1];
    if (leads.roughSkin && rest[0]?.type === "message") {
      const afterHitBar = recoilPrevious?.type === "hp";
      commands[index] = Object.freeze({ ...command, timing: Object.freeze({ minimumFrames: 0, tailFrames: HP_ROUGH_SKIN_TAIL_ROWS - (afterHitBar ? ROUGH_SKIN_AFTER_HIT_BAR_LEAD_ROWS : 0) }) });
      continue;
    }
    if (leads.recoil && leads.messageRows !== null && rest[0]?.type === "message" && recoilPrevious?.type === "message") {
      commands[index - 1] = Object.freeze({ ...recoilPrevious, timing: Object.freeze({ ...recoilPrevious.timing, holdFrames: recoilPrevious.timing.holdFrames + HP_RECOIL_LEAD_ROWS }) });
      commands[index] = Object.freeze({ ...command, timing: Object.freeze({ minimumFrames: 0, tailFrames: leads.messageRows - 1 }) });
      continue;
    }
    if (leads.drain && recoilPrevious?.type === "message") {
      commands[index - 1] = Object.freeze({ ...recoilPrevious, timing: Object.freeze({ ...recoilPrevious.timing, holdFrames: recoilPrevious.timing.holdFrames + (leads.dreamEater ? HP_DREAM_EATER_LEAD_ROWS : HP_DRAIN_LEAD_ROWS) }) });
      if (leads.drainAfterSubstituteDamaged && recoilPrevious.advance === "button") {
        const { promptClear: _promptClear, leadFrames: _leadFrames, ...damagedPrint } = recoilPrevious;
        commands.splice(index, 0, Object.freeze({ ...damagedPrint, advance: "automatic" as const, startChars: battleStringPrintableLength(recoilPrevious.lines), timing: Object.freeze({ minimumFrames: 0, holdFrames: HP_DRAIN_AFTER_SUBSTITUTE_DAMAGED_HOLD_ROWS }) }));
        index += 1;
      }
    }
    if (leads.uproarSecondary && rest[0]?.type === "message") {
      commands[index] = Object.freeze({ ...command, timing: Object.freeze({ minimumFrames: 0, tailFrames: UPROAR_SECONDARY_TAIL_FRAMES }) });
      continue;
    }
    if (leads.wrapSecondary && rest[0]?.type === "message") {
      commands[index] = Object.freeze({ ...command, timing: Object.freeze({ minimumFrames: 0, tailFrames: WRAP_SECONDARY_TAIL_FRAMES }) });
      continue;
    }
    const seedDrain = rest[2];
    if (recoilPrevious?.type === "hit-animation" && recoilPrevious.battler === command.battler && rest[0]?.type === "sprite-visibility" && rest[1]?.type === "sprite-visibility"
      && seedDrain?.type === "general-animation" && seedDrain.animation === "LEECH_SEED_DRAIN" && seedDrain.afterPlayerSendIn !== true && leads.moveEndRows !== null && !leads.sceneOff) {
      commands[index] = Object.freeze({ ...command, timing: Object.freeze({ minimumFrames: 0, tailFrames: HIT_TO_SEED_DRAIN_TAIL_ROWS }) });
      const lag = hitSeDrainLaunchLag(leads.pendingSeSong, recoilPrevious.timing.minimumFrames, leads.barRows);
      if (lag !== null && seedDrain.animated === true) {
        const at = commands.indexOf(seedDrain);
        commands[at] = Object.freeze({ ...seedDrain, timing: Object.freeze({ minimumFrames: seedDrain.timing.minimumFrames - LEECH_SEED_DRAIN_LEGACY_LAG + lag, launchLagFrames: lag }) });
      }
      continue;
    }
    if (leads.sceneOff && recoilPrevious?.type === "hit-animation" && recoilPrevious.battler === command.battler && rest[0]?.type === "sprite-visibility" && rest[1]?.type === "sprite-visibility"
      && seedDrain?.type === "general-animation" && seedDrain.animation === "LEECH_SEED_DRAIN" && seedDrain.afterPlayerSendIn !== true && seedDrain.animated !== true) {
      commands[index] = Object.freeze({ ...command, timing: Object.freeze({ minimumFrames: 0, tailFrames: HIT_TO_SEED_DRAIN_TAIL_ROWS }) });
      const at = commands.indexOf(seedDrain);
      commands[at] = Object.freeze({ ...seedDrain, timing: Object.freeze({ minimumFrames: seedDrain.timing.minimumFrames - OFF_HIT_SEED_DRAIN_EARLY_ROWS }) });
    }
    const transition = rest[0]?.type === "move-animation" && rest[1]?.type === "sprite-visibility";
    const endsTurn = rest.length > 0 && rest.every((c) => c.type === "sprite-visibility" || c.type === "turn-end");
    const previous = commands[index - 1];
    const hit = previous?.type === "hit-animation" && previous.battler === command.battler;
    const next = rest[0];
    const nextLeads = next?.type === "hp" && next.timing === HP_TIMING ? leadRows.get(next.eventSequence) : undefined;
    const bars = hit && leads.barExecution !== undefined && nextLeads?.barExecution !== undefined && nextLeads.barExecution > leads.barExecution
      ? nextLeads.barExecution - leads.barExecution : 0;
    const endTurnPrint = hit && leads.moveEndRows !== null && rest[0]?.type === "sprite-visibility" && rest[1]?.type === "sprite-visibility" && rest[2]?.type === "message";
    const heal = command.to > command.from;
    const afterHp = previous?.type === "hp";
    const printHold = next?.type === "message" && leads.messageRows !== null && ((hit && leads.hitEffectMessage) || heal || afterHp || leads.drain);
    if (!hit && !printHold && command.battler === 0) continue;
    const faint = hit && rest[0]?.type === "faint" && leads.faintNext;
    const statsChangeNext = hit && leads.allStatsUpNext && rest[0]?.type === "stats-change";
    const confusionNext = hit && leads.confusionSecondaryNext && rest[0]?.type === "status-animation";
    const cuteCharmNext = hit && !leads.sceneOff && leads.cuteCharmNext && rest[0]?.type === "status-animation";
    const poisonOffNext = hit && leads.sceneOff && leads.statusIconSecondaryNext && rest[0]?.type === "status" && rest[1]?.type === "message";
    const paralysisNext = hit && !leads.sceneOff && leads.paralysisSecondaryNext && (rest[0]?.type === "status-animation" || (rest[0]?.type === "status" && rest[1]?.type === "status-animation"));
    const burnFreezeNext = hit && !leads.sceneOff && rest[0]?.type === "status" && rest[1]?.type === "status-animation" && ((leads.burnFreezeSecondaryNext && (rest[1].animation === "BRN" || rest[1].animation === "FRZ")) || (leads.paralysisSecondaryNext && rest[1].animation === "PRZ") || (leads.poisonSecondaryNext && rest[1].animation === "PSN"));
    const thrashConfuses = hit && leads.thrashConfusesNext && rest[0]?.type === "sprite-visibility" && rest[1]?.type === "sprite-visibility" && rest[2]?.type === "status-animation";
    const thrashConfusesOwnHit = thrashConfuses && (rest[2] as Extract<BattleResolutionPresentationCommand, { type: "status-animation" }>).battler !== command.battler;
    const statNext = (hit && rest[0]?.type === "stat") || (hit && leads.focusBand);
    const itemAnimation = hit && leads.itemAnimationRows !== null && rest[0]?.type === "sprite-visibility" && rest[1]?.type === "sprite-visibility" && rest[2]?.type === "general-animation";
    if (hit && leads.sceneOff && leads.wishHealNext && rest[0]?.type === "sprite-visibility" && rest[1]?.type === "sprite-visibility" && rest[2]?.type === "move-animation") {
      commands[index] = Object.freeze({ ...command, timing: Object.freeze({ minimumFrames: 0, tailFrames: HP_WISH_OFF_TAIL_ROWS }) });
      continue;
    }
    if (hit && leads.sceneOff && leads.itemAnimationRows !== null && rest[0]?.type === "sprite-visibility" && rest[1]?.type === "sprite-visibility" && rest[2]?.type === "move-animation") {
      commands[index] = Object.freeze({ ...command, timing: Object.freeze({ minimumFrames: 0 }) });
      continue;
    }
    // ark1 (Scene ON, lab ark1-hitleft-on, T2Y s9709 d12): a hit's bar is floor-free before the end-turn item heal; the ROM bar is |hp change| + 1 rows (28-row floor was 12 rows late on a 15-hp bar).
    if (hit && !leads.sceneOff && leads.itemRestartAfterHit && rest[0]?.type === "sprite-visibility" && rest[1]?.type === "sprite-visibility" && rest[2]?.type === "general-animation") {
      const itemTail = leads.itemAnimationSeGate + leads.contactCheckRows;
      commands[index] = Object.freeze({ ...command, timing: Object.freeze(itemTail > 0 ? { minimumFrames: 0, tailFrames: itemTail } : { minimumFrames: 0 }) });
      continue;
    }
    const moveEndStatRaise = hit && (leads.sceneOff || leads.moveEndStatRaise === "speed-boost") && leads.moveEndStatRaise !== null && rest[0]?.type === "sprite-visibility" && rest[1]?.type === "sprite-visibility"
      && (rest[2]?.type === "stats-change" || (rest[2]?.type === "stat" && rest[3]?.type === "stats-change")) ? leads.moveEndStatRaise : null;
    if (moveEndStatRaise !== null) {
      const statsChange = (rest[2]!.type === "stats-change" ? rest[2] : rest[3]) as Extract<BattleResolutionPresentationCommand, { type: "stats-change" }>;
      const at = commands.indexOf(statsChange);
      commands[at] = Object.freeze({ ...statsChange, timing: Object.freeze({ ...statsChange.timing, holdFrames: (statsChange.timing.holdFrames ?? 0) + (leads.sceneOff ? MOVEEND_STAT_RAISE_PRINT_EXTRA_HOLD_ROWS : HP_MOVEEND_SPEED_BOOST_PRINT_HOLD_ROWS_ON) }) });
      commands[index] = Object.freeze({ ...command, timing: Object.freeze({ minimumFrames: 0, tailFrames: moveEndStatRaise === "berry" ? HP_MOVEEND_BERRY_STAT_RAISE_TAIL_FRAMES_OFF : leads.sceneOff ? HP_MOVEEND_SPEED_BOOST_TAIL_FRAMES_OFF : HP_MOVEEND_SPEED_BOOST_TAIL_FRAMES_ON }) });
      continue;
    }
    const tailFrames = statsChangeNext ? (leads.sceneOff ? HP_STATS_CHANGE_TAIL_FRAMES_OFF : HP_STATS_CHANGE_TAIL_FRAMES)
      : burnFreezeNext || poisonOffNext ? (leads.poisonContactAbilityNext ? HP_APPLY_SECONDARY_EFFECT_POISON_TAIL_FRAMES : HP_SETEFFECTWITHCHANCE_BURN_FREEZE_TAIL_FRAMES)
      : cuteCharmNext ? HP_CUTE_CHARM_TAIL_FRAMES
      : confusionNext || paralysisNext ? HP_CONFUSION_SECONDARY_TAIL_FRAMES
      : thrashConfuses ? (leads.moveEndRows ?? 0) + (thrashConfusesOwnHit ? THRASH_CONFUSES_OWN_HIT_EXTRA_ROWS : 0)
      : statNext ? (leads.sceneOff ? HP_STAT_NEXT_TAIL_FRAMES_OFF : HP_STAT_NEXT_TAIL_FRAMES) : transition ? (leads.moveEndRows === null ? 0 : HP_DATAHPUPDATE_ROW_FRAMES)
      : endsTurn ? leads.moveEndRows ?? 0 : bars > 0 ? bars : endTurnPrint ? leads.moveEndRows! + HP_END_TURN_PRINT_LEAD_ROWS
      : itemAnimation ? leads.itemAnimationRows! + (leads.sceneOff ? 0 : leads.itemAnimationSeGate) : printHold ? leads.messageRows! : 0;
    const selfConfusionHit = hit && previous.timing.selfConfusion === true;
    const selfConfusionItemHeal = selfConfusionHit && !leads.sceneOff && rest[0]?.type === "sprite-visibility" && rest[1]?.type === "general-animation" && rest[1].animation === "HELD_ITEM_EFFECT";
    const heldTailFrames = tailFrames + (selfConfusionHit ? SELF_CONFUSION_HP_TAIL_EXTRA_ROWS : 0)
      + (selfConfusionItemHeal ? endTurnItemHealSeGate(leads.pendingSeSong, command, 1) : 0);
    if (statsChangeNext) {
      const statsChange = rest[0] as Extract<BattleResolutionPresentationCommand, { type: "stats-change" }>;
      const at = commands.indexOf(statsChange);
      commands[at] = Object.freeze({ ...statsChange, timing: Object.freeze({
        ...statsChange.timing,
        holdFrames: (statsChange.timing.holdFrames ?? 0) + ALL_STATS_UP_PRINT_EXTRA_HOLD_ROWS + HP_STATS_CHANGE_EXEC_TAIL_FRAMES - tailFrames,
      }) });
    }
    if (hit && leads.sceneOff && leads.statusIconSecondaryNext && next?.type === "message" && rest[1]?.type === "status" && rest[2]?.type === "message") {
      const at = commands.indexOf(rest[1]);
      commands[at] = Object.freeze({ ...rest[1], timing: Object.freeze({ ...rest[1].timing, minimumFrames: rest[1].timing.minimumFrames + (leads.poisonContactAbilityNext ? HP_APPLY_SECONDARY_EFFECT_POISON_TAIL_FRAMES - HP_SETEFFECTWITHCHANCE_BURN_FREEZE_TAIL_FRAMES : 0) + SCENE_OFF_POISON_STATUS_EXTRA_ROWS }) });
    }
    if (poisonOffNext) {
      const status = rest[0] as Extract<BattleResolutionPresentationCommand, { type: "status" }>;
      const at = commands.indexOf(status);
      commands[at] = Object.freeze({ ...status, timing: Object.freeze({ ...status.timing, minimumFrames: status.timing.minimumFrames + SCENE_OFF_POISON_STATUS_EXTRA_ROWS }) });
    }
    if (hit && !leads.sceneOff && leads.poisonContactAbilityNext && next?.type === "message" && rest[1]?.type === "status" && rest[2]?.type === "status-animation" && rest[2].animation === "PSN") {
      const at = commands.indexOf(rest[1]);
      commands[at] = Object.freeze({ ...rest[1], timing: Object.freeze({ ...rest[1].timing, minimumFrames: rest[1].timing.minimumFrames + HP_APPLY_SECONDARY_EFFECT_POISON_TAIL_FRAMES - HP_SETEFFECTWITHCHANCE_BURN_FREEZE_TAIL_FRAMES }) });
    }
    if (faint) commands[index] = Object.freeze({ ...command, timing: Object.freeze(leads.selfConfusionKo ? { minimumFrames: 0, tailFrames: leads.sceneOff ? SELF_CONFUSION_KO_BAR_TAIL_ROWS_OFF : SELF_CONFUSION_KO_BAR_TAIL_ROWS_ON } : { minimumFrames: 0 }) });
    else if (heldTailFrames > 0) commands[index] = Object.freeze({ ...command, timing: Object.freeze({ minimumFrames: 0, tailFrames: heldTailFrames }) });
  }
}
/**
 * lsd194 (docs/lsd194-print-floor-and-drain.md; lsd186 receipts, 6 ROM cases: 3 scenarios x both scenes, twice-fresh): the turn-end Leech
 * Seed drain, `BattleScript_LeechSeedTurnDrain` (`playanimation; orword; healthbarupdate; datahpupdate; copyword; jumpifability;
 * manipulatedamage; setbyte; goto`) then `BattleScript_LeechSeedTurnPrintAndUpdateHp` (`orword; healthbarupdate; datahpupdate;
 * printfromtable; waitmessage`). HITMARKER_PASSIVE_HP_UPDATE only gates Counter / Mirror Coat / Shell Bell records
 * (Cmd_datahpupdate, battle_script_commands.c:1932-1960), never a wait: each `datahpupdate` blocks on the preceding `healthbarupdate`'s
 * controller exactly like any other, so a bar's ROM run is the bar's frames + 2 with no 28-row floor.
 *   - Lead (from the last presented MoveEnd row to the seeded bar): the print's `goto` + MoveEnd rows beyond the two presented
 *     sprite-visibility rows (LEECH_SEED_DRAIN_PRE_ROWS) + the script's own executions through the seeded `healthbarupdate`
 *     (`instructionExecution`: `playanimation`, Scene OFF's Pausex20 33 rows, `orword`, `healthbarupdate` = 36) + Scene ON's
 *     animation rows beyond the `orword` row its 208-row run already holds (LEECH_SEED_DRAIN_ANIMATION_ROWS: `delay 0` = 2 ticks
 *     + Move_ABSORB's 206 rows, the 10-row window lead + 194 window + 2 to the script end).
 *   - Seeded bar: no floor; tail = the executions to the receiver's `datahpupdate` (8 = the run's `datahpupdate` row + 7 script rows).
 *   - Receiver bar: no floor; tail = HP_PRINT_TAIL_FRAMES (the `datahpupdate` row, `printfromtable`, the `waitmessage` row).
 * Only the ordinary path is measured (no Liquid Ooze: its `jumpifability` skips rows, so the tail would not be 8 and the rule is off).
 */
const LEECH_SEED_DRAIN_PRE_ROWS = 8;
export const LEECH_SEED_DRAIN_ANIMATION_ROWS = 208;
const LEECH_SEED_DRAIN_SEEDED_TAIL = 8;
function datahpupdatePcAfter(label: string): number {
  let programCounter = BATTLE_SCRIPT_PROGRAM.labelEntries[label]!.programCounter;
  while (BATTLE_SCRIPT_PROGRAM.instructions[programCounter]!.opcodeName !== "B_SCR_OP_DATAHPUPDATE") programCounter += 1;
  return programCounter;
}
const leechSeedDrainSeededPc = lazyOnce<number>(() => datahpupdatePcAfter("BattleScript_LeechSeedTurnDrain"));
const leechSeedDrainReceiverPc = lazyOnce<number>(() => datahpupdatePcAfter("BattleScript_LeechSeedTurnPrintAndUpdateHp"));
/** The drain role of the hp-change at events[index], or null (not a measured ordinary drain). */
function leechSeedDrainRole(events: readonly BattleKernelSemanticEvent[], index: number): "seeded" | "receiver" | null {
  const event = events[index]!;
  const pc = event.provenance?.programCounter;
  if (pc === leechSeedDrainReceiverPc()) {
    const seeded = events.slice(0, index).reverse().find((e) => e.payload.kind === "hp-change");
    return seeded?.provenance?.programCounter === leechSeedDrainSeededPc()
      && event.provenance!.instructionExecution! - seeded.provenance.instructionExecution! === LEECH_SEED_DRAIN_SEEDED_TAIL ? "receiver" : null;
  }
  if (pc !== leechSeedDrainSeededPc()) return null;
  const receiver = events.slice(index + 1).find((e) => e.payload.kind === "hp-change");
  return receiver?.provenance?.programCounter === leechSeedDrainReceiverPc()
    && receiver.provenance.instructionExecution! - event.provenance!.instructionExecution! === LEECH_SEED_DRAIN_SEEDED_TAIL ? "seeded" : null;
}
export const LEECH_SEED_DRAIN_SEEDED_HP_TIMING = Object.freeze({ minimumFrames: 0, tailFrames: LEECH_SEED_DRAIN_SEEDED_TAIL } as const);
const LEECH_SEED_DRAIN_RECEIVER_HP_TIMING = Object.freeze({ minimumFrames: 0, tailFrames: HP_PRINT_TAIL_FRAMES } as const);
const STAT_TIMING = Object.freeze({ minimumFrames: 2 } as const);
/**
 * sbs1 (Scene ON; ROM labs mtr17-skullbash-next-{player,opp}-on): Skull Bash's Defense boost after its charge box. The stats animation's A0 is 5 rows after the script reaches
 * setgraphicalstatchangevalues (the generic stat row is 2 and the stats-change command starts on A0 + 1 with its SE on age 3): the `stat` row is 3 (the box's typed rows run 1 short
 * of the ROM's), and the print after the animation is the ROM's A1 + 3 only with STATS_CHANGE_AFTER_CHARGE_BOX_HOLD_ROWS more rows (the generic command ends 4 earlier here).
 */
const CHARGE_TURN_STAT_ON_TIMING = Object.freeze({ minimumFrames: 3, chargeBox: true as const });
const STATS_CHANGE_AFTER_CHARGE_BOX_HOLD_ROWS = 4;
/**
 * sbs2: the Defense raise after the charge box is Skull Bash's own (battle_scripts_1.s:1811-1822: `call BattleScriptFirstChargingTurn` returns into BattleScript_EffectSkullBash, whose
 * `playanimation B_ANIM_STATS_CHANGE` is the next STATS_CHANGE). Any other STATS_CHANGE after a charge box (Dig's "dug a hole" then the end-of-turn Speed Boost, BattleScript_SpeedBoostActivates)
 * is not that chain; sbs1's gate matched only the preceding charge-script message and gave T2J ON seeds 4456 res19 / 3431 res1 the Skull Bash rows (+6 mass).
 */
const SKULL_BASH_EFFECT_SCRIPT = "BattleScript_EffectSkullBash";
/**
 * chg1: Skull Bash's Defense boost after its charge box (Scene OFF): STATS_CHANGE's `playanimation` executes on row A, the box's
 * print on row P with its waitmessage's 64 rows after it; the animation's first drawn frame is A - P - 63 frames after the held box (fitted on
 * the Skull Bash lab, 7 frames; the generic 2-frame stat command is 5 short: setstatchanger .. playanimation).
 */
function chargeTurnStatTiming(
  events: readonly BattleKernelSemanticEvent[],
  index: number,
  beforeRules: BattleScriptRulesContext,
): BattleStatTiming | null {
  const sceneOn = (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) === 0;
  const box = events[index - 1];
  const animation = events[index + 1];
  if (box === undefined || animation === undefined || box.payload.kind !== "message" || box.provenance?.sourceLabel !== CHARGE_TURN_SCRIPT) return null;
  if (animation.payload.kind !== "animation" || animation.payload.animationId !== "STATS_CHANGE") return null;
  if (sceneOn) return animation.provenance?.sourceLabel === SKULL_BASH_EFFECT_SCRIPT ? CHARGE_TURN_STAT_ON_TIMING : null;
  const printExecution = box.provenance?.instructionExecution;
  const animationExecution = animation.provenance?.instructionExecution;
  if (printExecution === undefined || animationExecution === undefined) return null;
  return Object.freeze({ minimumFrames: Math.max(STAT_TIMING.minimumFrames, animationExecution - printExecution - WAITMESSAGE_LONG_HOLD_FRAMES + 1) });
}
const STATUS_TIMING = Object.freeze({ minimumFrames: 32 } as const);
/**
 * rcp11a (ROM labs rcp11-refresh-{psn,brn,par}-{foe,plr}-on, aud261-refresh-*-on): Scene ON Refresh's `cureifburnedparalyzedorpoisoned` only writes the status and queues the
 * controller transfer (battle_script_commands.c:9119-9133); `attackanimation` follows with no hold (the icon is `updatestatusicon` after the cure print), so the animation's first SE was
 * 37 rows late behind the 32-row `status` hold (ROM: used print -> SE 239 = 36 rows).
 */
const REFRESH_CURE_STATUS_TIMING = Object.freeze({ minimumFrames: 1 } as const);
/**
 * Cmd_updatestatusicon emits one controller request and waits for it
 * (battle_script_commands.c:7699-7730). Its player/opponent controller
 * handlers copy the healthbox status tile on that callback, then install the
 * ordinary completion callback (battle_controller_{player,opponent}.c:
 * 1712-1722 / 2755-2765). The display edge is therefore the receipt's own
 * one callback, independent of any skipped Scene-OFF status animation.
 */
const STATUS_ICON_TIMING = Object.freeze({ minimumFrames: 1 } as const);
const MOVE_INFLICTED_STATUS_ICON_TIMING = Object.freeze({ minimumFrames: MOVE_INFLICTED_STATUS_ICON_FRAMES } as const);
/**
 * rcb1 (ROM labs tnm1-rest-chesto-player-on exact, ceh1-restchesto-ib-player-on: Chesto cure print exact, the next action's used print ROM 1625 -> 1750 where Seismic Toss's is 1634 -> 1756 = 122):
 * the cure's icon returns into the next action's MoveEnd and on into its used print like every berry cure (berryCureNextUsedPrintIconTiming: 1 + 1 + ACTION_TRANSITION_ROWS + u), where u is the used
 * print's own `instructionExecution` (Seismic Toss `attackcanceler; accuracycheck; attackstring` 3, Ice Beam `setmoveeffect; goto; goto; attackcanceler; accuracycheck; attackstring` 6); the sleep cure's
 * row is one longer. The old constant 12 is u = 3. No used print next (a cure at the end of the turn): the constant. Both scenes (rcb2: the ROM OFF gap print -> used print is the same u term once Rest's Chesto print is on its row, BERRY_CURE_SLP_AFTER_REST_HEAL_OFF_PAUSE_EARLY_ROWS).
 */
const BERRY_CURE_SLP_ICON_NEXT_USED_PRINT_U_EXTRA_ROWS = 1;
/**
 * lst2 (ROM labs lst2-rest-{on,off}: Rest holding a Chesto Berry, then the end-turn Leech tick; T2L s8070 d21 +11): the cure's icon returns into MoveEnd and the seeded drain's
 * script opens 1 + 9 rows after the icon request (ROM icon 1123 -> MoveEnd 1126 -> LeechSeedTurnDrain+0x7 1133), not after the 12 rows the print-less constant spends.
 */
export const BERRY_CURE_SLP_ICON_BEFORE_LEECH_DRAIN_FRAMES = 1;
function leechDrainFollowsIcon(events: readonly BattleKernelSemanticEvent[], iconIndex: number): boolean {
  for (let next = iconIndex + 1; next < events.length; next += 1) {
    const kind = events[next]!.payload.kind;
    const following = events[next]!.payload;
    if (kind === "set-battler-item" || kind === "health-bar-update" || kind === "set-battler-sprite-visibility" || (following.kind === "animation" && following.animationId === "LEECH_SEED_DRAIN")) continue;
    return kind === "hp-change" && leechSeedDrainRole(events, next) === "seeded";
  }
  return false;
}
function berryCureSlpIconFrames(events: readonly BattleKernelSemanticEvent[], iconIndex: number, sceneOff: boolean): number {
  let next = iconIndex + 1;
  while (events[next]?.payload.kind === "set-battler-item") next += 1;
  const event = events[next];
  if (leechDrainFollowsIcon(events, iconIndex)) return BERRY_CURE_SLP_ICON_BEFORE_LEECH_DRAIN_FRAMES;
  const used = event?.provenance?.instructionExecution;
  const icon = events[iconIndex]!.provenance?.instructionExecution;
  // tbd5 (lab tbd4-rest-dive-off): Scene OFF's charge-turn empty box is the next action's used print here too (icon -> box 17 rows, the engine's fixed 12 opened it 5 early).
  if (event?.payload.kind !== "message" || (event.payload.messageId !== "STRINGID_USEDMOVE" && !(sceneOff && isChargeTurnOpener(event))) || used === undefined || icon === undefined || used >= icon) return BERRY_CURE_SLP_ICON_FRAMES;
  return 1 + 1 + ACTION_TRANSITION_ROWS + BERRY_CURE_SLP_ICON_NEXT_USED_PRINT_U_EXTRA_ROWS + used;
}
function moveInflictedStatusIconTiming(events: readonly BattleKernelSemanticEvent[], iconIndex: number, sceneOff: boolean) {
  if (
    sceneOff && events[iconIndex]!.provenance?.sourceLabel === BERRY_CURE_CHOSEN_STATUS_SCRIPT
    && events[iconIndex - 1]?.payload.kind === "message" && berryCureAfterSleepIconExecutions(events, iconIndex - 1) !== null
  ) return Object.freeze({ minimumFrames: BERRY_CURE_SLP_ICON_FRAMES } as const);
  if (
    events[iconIndex]!.provenance?.sourceLabel === BERRY_CURE_SLP_SCRIPT
    && events[iconIndex - 1]?.payload.kind === "message" && events[iconIndex - 1]!.provenance?.sourceLabel === BERRY_CURE_SLP_SCRIPT
  ) return Object.freeze({ minimumFrames: berryCureSlpIconFrames(events, iconIndex, sceneOff) } as const);
  const moveInflicted = events[iconIndex]!.provenance?.sourceLabel === "BattleScript_UpdateEffectStatusIconRet"
    && events[iconIndex - 1]?.payload.kind === "message" && isMoveInflictedStatusIconScript(events[iconIndex - 1]);
  if (!moveInflicted) return null;
  const preventionRows = synchronizePreventionLeadRows(events, iconIndex);
  return preventionRows > 0 ? Object.freeze({ minimumFrames: MOVE_INFLICTED_STATUS_ICON_FRAMES + preventionRows } as const) : MOVE_INFLICTED_STATUS_ICON_TIMING;
}
/**
 * syn2 (docs/aud251-s11-scoreboard-refresh.md "syn2"; labs syn2-{toxicpsn,wispfire}-s1-{on,off}): a Synchronize reflection the attacker cannot take (a Poison / Steel type vs poison, a Fire type vs burn, Limber / Immunity / Water Veil)
 * reaches `BattleScript_{PSN,BRN,PRLZ}Prevention` (`pause B_WAIT_TIME_SHORT; printfromtable; waitmessage`) from `BattleScript_SynchronizeActivates` after the first script's rest and MoveEnd. ROM rows from the first status's icon
 * request to that print (first glyph) = the interpreter's executions between the two receipts + 1 (the kernel counts the pause's 32 rows as executions): 45 / 43 vs the engine's 2 (ROM 387 / 389, both scenes). The icon command carries the gap.
 */
const SYNCHRONIZE_PREVENTION_SCRIPTS: ReadonlySet<string> = new Set(["BattleScript_PSNPrevention", "BattleScript_BRNPrevention", "BattleScript_PRLZPrevention"]);
function synchronizePreventionLeadRows(events: readonly BattleKernelSemanticEvent[], iconIndex: number): number {
  const icon = events[iconIndex]!.provenance?.instructionExecution;
  const print = events[iconIndex + 1];
  const execution = print?.provenance?.instructionExecution;
  if (icon === undefined || execution === undefined || print?.payload.kind !== "message" || !SYNCHRONIZE_PREVENTION_SCRIPTS.has(print.provenance?.sourceLabel ?? "") || execution <= icon) return 0;
  return execution - icon + 1;
}
/** gdm1 (ROM lab gdm1-rainlum-on, T2S s1242 d10 SE 127 -10): a cure berry's icon row returns into MoveEnd and the turn-end rain print opens 10 rows after it (ROM 1186 -> 1196), the engine's 1 (both scenes: gdm1-rainlum-off 523 / 523). */
const BERRY_CURE_ICON_NEXT_WEATHER_PRINT_FRAMES = 10;
/**
 * hih1 (T2 ON s8612 d1, ROM probe t2k12 pe/p/on/8612-d1): a berry cure's `updatestatusicon; removeitem; return` (`BattleScript_BerryCureChosenStatusRet+0x11`, ROM row 666)
 * returns into the first action's MoveEnd (+0x6, 668) and on into the next action's used print (`BattleScript_EffectRainDance+0x2`, exec 675) with no MoveEnd sprite-visibility
 * receipt in front, so actionTransitionPauseFrames has nothing to count from (the engine's print started at 667, -9). The same rows as trn176's E + 1 + d + n + 6 + u with
 * d = 1 (`return`), n = 0 and u = the print's execution (2): the icon holds 1 + 1 + ACTION_TRANSITION_ROWS + u rows (shb1's Shell Bell shape). Scene ON only (the caller).
 */
export function berryCureNextUsedPrintIconTiming(events: readonly BattleKernelSemanticEvent[], iconIndex: number, sceneOff = false) {
  const label = events[iconIndex]!.provenance?.sourceLabel;
  let nextIndex = iconIndex + 1;
  while (events[nextIndex]?.payload.kind === "set-battler-item") nextIndex += 1;
  const next = events[nextIndex];
  const icon = events[iconIndex]!.provenance?.instructionExecution;
  const used = next?.provenance?.instructionExecution;
  if (label === undefined || !label.startsWith("BattleScript_BerryCure") || !label.endsWith("Ret")) return null;
  if (next?.payload.kind === "message" && next.provenance?.sourceLabel === "BattleScript_RainContinuesOrEnds") return Object.freeze({ minimumFrames: BERRY_CURE_ICON_NEXT_WEATHER_PRINT_FRAMES } as const);
  if (next === undefined || next.payload.kind !== "message" || next.payload.messageId !== "STRINGID_USEDMOVE" || used === undefined || icon === undefined || used >= icon) return null;
  let curePrint = iconIndex - 1;
  while (curePrint >= 0 && events[curePrint]!.payload.kind !== "message") curePrint -= 1;
  const afterPoisonPrint = curePrint >= 0 && POISON_PRINT_CURE_BERRY_SCRIPTS.has(label) && poisonSecondaryPrintBefore(events, curePrint);
  if (sceneOff && !afterPoisonPrint) return null;
  let animation = iconIndex - 1;
  while (animation >= 0 && !(events[animation]!.payload.kind === "animation" && events[animation]!.provenance?.sourceLabel === label)) animation -= 1;
  const nextActionRows = sceneOff ? (afterPoisonPrint ? BERRY_CURE_AFTER_POISON_PRINT_NEXT_ACTION_ROWS : 0) : (berryCureAfterStatusIconEarlyRows(events, animation) > 0 ? BERRY_CURE_AFTER_POISON_PRINT_NEXT_ACTION_ROWS : 0);
  return Object.freeze({ minimumFrames: 1 + 1 + ACTION_TRANSITION_ROWS + used + nextActionRows } as const);
}
function wakeUpIconTiming(events: readonly BattleKernelSemanticEvent[], iconIndex: number) {
  const frames = wakeUpStatusIconFrames(events, iconIndex);
  return frames === null ? null : Object.freeze({ minimumFrames: frames });
}
/**
 * ISSUES #78: the mid-battle voluntary switch-in span. `Cmd_switchinanim`
 * (`reference/pokeemerald/data/battle_scripts_1.s:3122`) starts the
 * `CONTROLLER_SWITCHINANIM` send-out at frame 1140 of the staged OFF fixture
 * and its `waitstate` releases at ~1230 (`docs/mid-battle-switch-presentation-
 * ground-truth.md` §2) -- a 91-frame controller lifetime. The opponent's next
 * move message waits for the whole send-in (first glyph 1241), so the app's
 * `switch-in` command must hold ~91 frames while "Go! ...!" persists on the
 * box -- NOT the old 1-frame instant swap. The visible sub-phases (ball
 * throw 45f, ball-release emerge 12f, healthbox slide 23f) are modeled by
 * the renderer inside this span; the command duration covers the whole
 * cadence either way. With the app's 24-frame SWITCHINMON message + 1-frame
 * party-summary hide, the 91-frame span lands the opponent's move at the
 * source's 116-frame gap exactly.
 */
export const SWITCH_IN_SPAN_FRAMES = 91;
/**
 * ISSUES #78 slice 4: the 11-frame `waitstate` release + move-load hold
 * (`switchinanim`'s `waitstate` releases 1231-1238, the opponent's move is
 * loaded 1239-1240, and the "used" printstring dispatches at 1241 --
 * docs/mid-battle-switch-presentation-ground-truth.md §2). The send-in
 * sprite/healthbox stay settled on field through this hold, so the switch-in
 * command's duration carries it on top of the 91-frame controller span.
 */
export const SWITCH_IN_WAITSTATE_HOLD_FRAMES = 11;
/**
 * snd145 (ISSUES #146 remainder): a Scene ON opponent faint replacement that ends the turn. The ROM blanks the message box 10 frames after
 * the species' send-in tail (where a forced switch prints "dragged out!") and draws the action menu at +17 (dense Scene ON windows,
 * 5 / 5 species without a switch-in effect; docs/snd145-send-in-tail-live.md); production's next-command handoff shows 6 blank
 * frames, so the switch-in holds 11 more frames: menu exact, the blank one frame late.
 */
export const OPPONENT_FAINT_REPLACEMENT_TURN_END_FRAMES = 11;
export const OPPONENT_SEND_IN_NEXT_PRINT_FRAMES = 9;
/**
 * spk1 (ROM labs spk1-{foe,plr}-spikes-intimidate-{on,off}): a faint replacement that lands on Spikes. BattleScript_SpikesOnFaintedBattler's first row (`orword`, the
 * healthbarupdate) is 72 rows after the send-in's SE 15 (the 91-row controller span + 0 hold + 3 handoff rows for the player, SE 15 -> script row 72 for both sides); the
 * 11-row waitstate release (SWITCH_IN_WAITSTATE_HOLD_FRAMES) and the swt1 9-row next-print hold both belong to a printstring that is not next here. The player's send-in
 * clock is the forced selector's (playerFaintReplacementSendOutTimingOfSegment), which resumes this script `spikesLanding` rows earlier than a generic script.
 */
export const OPPONENT_SPIKES_SEND_IN_SETTLE_HOLD_FRAMES = 6;
/**
 * csw1 (ROM labs csw1-aif{,-bs,-sb}-{on,off}; T2Z s5877 d1, T2W s2299 d1, T2T s5779 d1 / s8033 d1 first hits -3 / -4): the "used" print that follows an opponent send-in is the ROM `printstring` row u rows
 * after the effect script's entry (u = the USEDMOVE print's `instructionExecution`: Earthquake 2, Body Slam / Sludge Bomb 6: `setmoveeffect; goto; goto; attackcanceler; accuracycheck; attackstring`),
 * one frame per command like the commit -> used print rule (`usedMovePrintLeadU`); the swt1 constant above was fitted on u = 2.
 */
function switchInUsedPrintExtraRows(events: readonly BattleKernelSemanticEvent[], next: BattleResolutionPresentationCommand): number {
  if (next.type !== "message") return 0;
  const event = events.find((candidate) => candidate.sequence === next.eventSequence);
  if (event?.payload.kind !== "message" || event.payload.messageId !== "STRINGID_USEDMOVE") return 0;
  const u = event.provenance?.instructionExecution;
  return u === undefined || u <= USED_MOVE_LEAD_MIN_U || u > USED_MOVE_LEAD_MAX_U ? 0 : u - USED_MOVE_LEAD_MIN_U;
}
/**
 * sdt1 (ROM labs sdt1-{hailko,sandko}-on, T2 s2741 d9): after the foe's faint replacement the damaging-weather line (BattleScript_DamagingWeatherContinues+0x5) is
 * the swt1 chain's T+13 (Scene OFF) / T+14 (Scene ON) where the plain end-turn prints (poison / burn / rain) sit at T+12: the lab's whole weather tail (print, the 10 hail SEs / sandstorm SE,
 * both damage prints and their hit SEs) was 1 (OFF) / 2 (ON) rows early after the 9-frame next-print hold.
 */
export const OPPONENT_SEND_IN_WEATHER_PRINT_EXTRA_ROWS_OFF = 1;
export const OPPONENT_SEND_IN_WEATHER_PRINT_EXTRA_ROWS_ON = 2;
/**
 * snd145 (ISSUES #146 remainder): in Scene ON the opponent's send-in tail is species-keyed (the healthbox slide waits for the front
 * animation, the next printstring for the controller end; src/engine/switchInTail.ts), so its controller span is the species' whole
 * duration minus the shared waitstate hold. The player side keeps the calibrated 91-frame span (its message is cry-bound, not
 * modelled). offs152: Scene OFF skips the front animation (HITMARKER_NO_ANIMATIONS -> SKIP_FRONT_ANIM): the opponent's span is the
 * slide- or cry-bound Scene OFF tail (`sceneOffOpponentSwitchInDuration`, keyed by species and the incoming nickname's length).
 */
export function switchInTiming(
  battler: 0 | 1, species: number, sceneOn = true, nickname = "", forcedPlayer = false, personality = 0, weakCry = false,
): BattleSwitchInTiming {
  // plr162 / snd182: a forced (Roar / Whirlwind) player send-in lasts its cry- or floor-bound tail, plus the back animation's wait in
  // Scene ON (src/engine/switchInTail.ts; `personality` supplies the nature that picks the back animation).
  if (battler === 0 && forcedPlayer) {
    const duration = sceneOn
      ? sceneOnPlayerForcedSwitchInDuration(species, personality, weakCry)
      : sceneOffPlayerForcedSwitchInDuration(species, weakCry);
    return Object.freeze({ minimumFrames: duration - SWITCH_IN_WAITSTATE_HOLD_FRAMES });
  }
  // vis243a: the voluntary player send-in waits for the same ROM chain as the forced one (back animation in Scene ON, then the cry:
  // SwitchIn_CleanShinyAnimShowSubstitute -> SwitchIn_HandleSoundAndEnd); its next print follows the usual 11-frame waitstate hold.
  if (battler === 0) {
    const duration = sceneOn
      ? sceneOnPlayerForcedSwitchInDuration(species, personality, weakCry)
      : sceneOffPlayerForcedSwitchInDuration(species, weakCry);
    return Object.freeze({ minimumFrames: duration });
  }
  const duration = sceneOn ? opponentSwitchInDuration(species, weakCry) : sceneOffOpponentSwitchInDuration(species, nickname, weakCry);
  return Object.freeze({ minimumFrames: duration - SWITCH_IN_WAITSTATE_HOLD_FRAMES });
}
/** The ball-open elapsed of a `switch-in` command (battleStartSounds.emitMidBattleSwitchSounds: 17 for the opponent + the visual delay, + 1 for a Scene ON drag). */
export function switchInBallOpenElapsed(command: Pick<Extract<BattleResolutionPresentationCommand, { type: "switch-in" }>, "battler" | "sendInVisualDelay" | "forcedSceneOnDrag">): number {
  return (command.battler === 0 ? 47 : 17) + (command.sendInVisualDelay ?? 0) + (command.forcedSceneOnDrag === true ? 1 : 0);
}
export const SHINY_FOE_HEALTHBOX_SLIDE_AFTER_SE_SHINY = 35;
/** shn1: the command elapsed of the SE_SHINY row (`Task_ShinyStars`' first star, shinyStars.ts age 0). */
export function switchInShinySeElapsed(command: Pick<Extract<BattleResolutionPresentationCommand, { type: "switch-in" }>, "battler" | "sendInVisualDelay" | "forcedSceneOnDrag">): number {
  return switchInBallOpenElapsed(command) + (command.battler === 0 ? SHINY_SE_AFTER_BALL_OPEN_PLAYER : SHINY_SE_AFTER_BALL_OPEN);
}
function shinySendIn(
  command: Extract<BattleResolutionPresentationCommand, { type: "switch-in" }>,
  sceneOn: boolean,
  minimumAfterBallOpen?: number,
): Extract<BattleResolutionPresentationCommand, { type: "switch-in" }> {
  const after = minimumAfterBallOpen !== undefined ? minimumAfterBallOpen
    : command.battler === 0 ? PLAYER_SHINY_SEND_IN_MINIMUM_AFTER_BALL_OPEN
    : sceneOn ? SCENE_ON_SHINY_SEND_IN_MINIMUM_AFTER_BALL_OPEN : SCENE_OFF_SHINY_SEND_IN_MINIMUM_AFTER_BALL_OPEN;
  const minimum = Math.max(command.timing.minimumFrames, switchInBallOpenElapsed(command) + after);
  // shn1: `SwitchIn_ShowHealthbox` waits for `finishedShinyMonAnim` (the diagonal star task's end), so the foe's healthbox slide starts
  // SHINY_FOE_HEALTHBOX_SLIDE_AFTER_SE_SHINY rows after SE_SHINY (ROM msp1-rat-shiny-off: SE 1179, first slide row 1214), later than the species' own slide start.
  const healthboxSlide = command.battler === 1 && command.healthboxSlideElapsed !== undefined
    ? { healthboxSlideElapsed: Math.max(command.healthboxSlideElapsed, switchInShinySeElapsed(command) + SHINY_FOE_HEALTHBOX_SLIDE_AFTER_SE_SHINY) }
    : {};
  return Object.freeze({
    ...command,
    ...healthboxSlide,
    shiny: true as const,
    timing: minimum === command.timing.minimumFrames ? command.timing : Object.freeze({ ...command.timing, minimumFrames: minimum }),
  });
}
/**
 * ISSUES #78 slice 4: the real `CONTROLLER_RETURNMONTOBALL` receipt's
 * 32-frame lifetime (`returnatktoball` -> `PlayerHandleReturnMonToBall` ->
 * `DoSwitchOutAnimation`, battle_controller_player.c:2227-2259). The outgoing
 * mon's switch-out animation (affine scale-up 256->736 over the span's
 * relative frames 14-24, sprite freed from ~25) is modeled by the switch-out
 * command's renderer.
 */
export const RETURN_TO_BALL_SPAN_FRAMES = 32;
const SWITCH_OUT_TIMING = Object.freeze({ minimumFrames: RETURN_TO_BALL_SPAN_FRAMES } as const);
/**
 * Scene ON forced switch-out after a Roar/Whirlwind body (docs/forced-switch-continuation.md §1, §6): `Cmd_returntoball`
 * passes skipAnim = TRUE, so `OpponentHandleReturnMonToBall`/`PlayerHandleReturnMonToBall` destroy the sprite and hide
 * the healthbox in one step (RAM: body end E -> E+4), and `switchinanim` starts the send-in 6 frames later (RAM E+10).
 * Both reach the framebuffer one OAM latch later (direct-mGBA frames: healthbox gone from E+5, ball from E+13 = el 2 of a
 * send-in starting at E+11; tools/integration/forcedSwitchContinuationCompare.ts). The body's final dense row is E, so
 * the hold covers E+1..E+4 and the recall receipt E+5..E+10.
 */
export const FORCED_RETURN_TO_BALL_HOLD_FRAMES = 4;
export const FORCED_RETURN_TO_BALL_SEND_IN_GAP_FRAMES = 6;
const FORCED_SWITCH_OUT_TIMING = Object.freeze({ minimumFrames: FORCED_RETURN_TO_BALL_HOLD_FRAMES } as const);
/**
 * offs152 (ISSUES #146 items 4/5, docs/offs152-scene-off-send-in-tail.md §R0): Scene OFF reaches the same `Cmd_returntoball`
 * (skipAnim = TRUE, `battle_script_commands.c:5346-5353`) with no body: Roar / Whirlwind (`returntoball BS_TARGET`) and Baton Pass
 * (`returntoball BS_ATTACKER`, `battle_scripts_1.s:1706`) remove the sprite + healthbox in ONE row, returntoball row + 2 (off148 OFF
 * probes: Roar G+44 -> G+46, opponent Baton Pass G+43 -> G+45), so Scene OFF uses the forced hold (4) with the target at rest.
 * Roar's `switchinanim` follows 6 rows later (the Scene ON gap: send-in ball at removal + 8, G+54); Baton Pass prints
 * STRINGID_SWITCHINMON first (getswitchedmondata, switchindataupdate's 2-row wait, hpthresholds): first glyph G+50 = removal + 5.
 */
export const SCENE_OFF_BATON_PASS_RETURN_TO_BALL_PRINT_GAP_FRAMES = 5;
/**
 * btp1 (Scene ON, ISSUES #219): after the Baton Pass body the foe's `openpartyscreen` / `switchoutabilities` / `returntoball` rows run before the print:
 * ROM labs s10a-baton-opponent-* / prep27-baton-opponent-ninjask-* / mechanic-baton-pass-opponent-aipom-player-onix: body end E (gAnimScriptActive's first inactive row),
 * `BattleScript_EffectBatonPass+0x30` first glyph E + 14 (the switch-out hold 4 + this gap 10), the print's 36 rows, `switchinanim` exec on the row after, SE 15 at exec + 18
 * (engine: print E + 9, text 35, SE 15 at command + 17: SE 15 -7 in every lab, -8 in T2U s733 d5). BATON_PASS_SWITCH_IN_PRINT_HOLD_FRAMES: the print's rows to the exec
 * (text 36 vs 35) and the exec -> SE 15 row (18 vs 17).
 */
export const BATON_PASS_SCENE_ON_RETURN_TO_BALL_PRINT_GAP_FRAMES = 10;
/**
 * btp3 / rec3: the foe's Scene OFF Baton Pass, removal -> SWITCHINMON gap 6 (with the +2 print hold the ball-open SE 15 / cry land +3 later than gap 5).
 * ROM `BattleScript_EffectBatonPass+0x18` -> `+0x29` takes 8 rows in the btn2 / btp3 labs (6 labs, T2 / T2X / T2V / T2U foe rows: SE 15 -3 -> 0), 7 in
 * `off148-baton-pass-opp` (the removal + 5 recording; T2W s5281 res41 too) and 9 behind a Ninjask: a one-row controller wait that depends on state the engine
 * does not model. 6 is the mode; the 7-row samples sit at +1 / +2, the 9-row at -1.
 */
export const BATON_PASS_SCENE_OFF_FOE_RETURN_TO_BALL_PRINT_GAP_FRAMES = 6;
export const BATON_PASS_SWITCH_IN_PRINT_HOLD_FRAMES = 2;
const SCENE_OFF_FORCED_SWITCH_OUT = Object.freeze({
  timing: FORCED_SWITCH_OUT_TIMING, skipAnimation: true as const, targetAtRest: true as const,
});
/**
 * lrc1 (docs/lrc1-loss-recall.md): the loss tail's `returnopponentmon1toball BS_ATTACKER` + `waitstate`
 * (BattleScript_LocalBattleLostPrintTrainersWinText, battle_scripts_1.s:2962-2963). `VARIOUS_RETURN_OPPONENT_MON1`
 * (battle_script_commands.c:6455-6461) sends `BtlController_EmitReturnMonToBall(..., FALSE)` while the opponent has HP, so
 * `OpponentHandleReturnMonToBall` runs `DoSwitchOutAnimation` -> B_ANIM_SWITCH_OUT_OPPONENT_MON (battle_controller_opponent.c:1200-1235;
 * Special_SwitchOutOpponentMon: AnimTask_SwitchOutBallEffect, delay 10, AnimTask_SwitchOutShrinkMon) -> FreeMonSpriteAfterSwitchOutAnim,
 * the same return to ball as an AI switch (ais1 / ais2): a `switch-out` (SE_BALL_OPEN at recall elapsed 2), then the healthbox-hiding
 * recall receipt. ROM frames (fcs1 sweep, 8 lost battles, both scenes; DUSCLOPS loss lab, docs/terminal-seam-loss-path-ground-truth.md):
 * dispatch D, SE_BALL_OPEN D + 2, healthbox gone D + 32, trainer slide (this model's el 0) D + 45 (lab: 2951 -> 2996), slide settled D + 83,
 * the win text's first row D + 86 (every lost battle: SE_BALL_OPEN + 84).
 * - LOSS_RECALL_LEAD_FRAMES: the script rows from the `switch-out` command's start (the row after the last "fainted!" box's A and the
 *   turn's remaining commands) to D, for a target faint (command at A + 2, SE_BALL_OPEN at A + 28) and the end-of-turn faint (A + 0,
 *   SE at A + 26; lrm1: ROM `BattleScript_GiveExp+0` + 19 = SE, GiveExp A + 9 after `BattleScript_MoveEnd`, A + 7 after `DoTurnDmgEnd`).
 *   LOSS_RECALL_EXPLOSION_LEAD_FRAMES: the attacker faint of Explosion / Self-Destruct (GiveExp A + 5 after `ExplosionMissed`'s `end`,
 *   command at A + 0, SE at A + 24: the aud241c / aud252 lab).
 * - LOSS_RECALL_TRAINER_SLIDE_GAP_FRAMES: D + 32 -> D + 45 (FreeMonSpriteAfterSwitchOutAnim's completion, waitstate,
 *   returnopponentmon2toball, waitstate, trainerslidein, the slide sprite's off-screen rows before this model's el 0).
 * - LOSS_TRAINER_SLIDE_PRINT_GAP_FRAMES: the slide settles (el 38) and printstring's first row shows 3 rows later
 *   (docs/terminal-seam-antecedent-boundary-probe.md §3: exec-flag sampling lag, waitstate's own row, the printer's render lag).
 */
export const LOSS_RECALL_LEAD_FRAMES = 24;
export const LOSS_RECALL_EXPLOSION_LEAD_FRAMES = 22;
export const LOSS_RECALL_ITEM_CHAIN_LEAD_FRAMES = 20;
export const LOSS_RECALL_ITEM_HEAL_LEAD_FRAMES = 17;
export const LOSS_RECALL_TRAINER_SLIDE_GAP_FRAMES = 13;
export const LOSS_TRAINER_SLIDE_PRINT_GAP_FRAMES = 3;
export const LOSS_TAIL_SCRIPT_LABEL = "BattleScript_LocalBattleLostPrintTrainersWinText";
const lossRecallSwitchOutAt = (leadFrames: number) => Object.freeze({
  timing: Object.freeze({ minimumFrames: leadFrames + RETURN_TO_BALL_SPAN_FRAMES }),
  leadFrames,
});
const LOSS_RECALL_SWITCH_OUT = lossRecallSwitchOutAt(LOSS_RECALL_LEAD_FRAMES);
const LOSS_RECALL_EXPLOSION_SWITCH_OUT = lossRecallSwitchOutAt(LOSS_RECALL_EXPLOSION_LEAD_FRAMES);
const LOSS_RECALL_ITEM_CHAIN_SWITCH_OUT = lossRecallSwitchOutAt(LOSS_RECALL_ITEM_CHAIN_LEAD_FRAMES);
const LOSS_RECALL_ITEM_HEAL_SWITCH_OUT = lossRecallSwitchOutAt(LOSS_RECALL_ITEM_HEAL_LEAD_FRAMES);
/**
 * lrm1: which loss recall lead applies. The last faint came from the player's own Explosion / Self-Destruct (`FaintAttacker` after
 * `tryexplosion`: 22), or a held-item chain (`general-animation`) runs between the faint and the recall (aud252: that chain has its own
 * lead, 20), else the target / end-of-turn faint (24).
 */
function lossRecallSwitchOut(events: readonly BattleKernelSemanticEvent[], index: number) {
  let faint = index - 1;
  while (faint >= 0 && events[faint]!.payload.kind !== "faint-animation") faint -= 1;
  if (faint < 0) return LOSS_RECALL_SWITCH_OUT;
  if (events.slice(faint + 1, index).some((event) => event.payload.kind === "animation")) return LOSS_RECALL_ITEM_CHAIN_SWITCH_OUT;
  if (events.slice(faint + 1, index).some((event) => event.provenance?.sourceLabel === "BattleScript_ItemHealHP_Ret")) return LOSS_RECALL_ITEM_HEAL_SWITCH_OUT;
  return events[faint]!.provenance?.sourceLabel === "BattleScript_FaintAttacker"
    && events.slice(0, faint).some((event) => event.provenance?.opcodeName === "B_SCR_OP_TRYEXPLOSION")
    ? LOSS_RECALL_EXPLOSION_SWITCH_OUT
    : LOSS_RECALL_SWITCH_OUT;
}
const LOSS_TAIL_TRAINER_SLIDE_TIMING = Object.freeze({ minimumFrames: 38, holdFrames: LOSS_TRAINER_SLIDE_PRINT_GAP_FRAMES } as const);
/**
 * prs1 (ROM labs prs1-{b-pf,c-pf,c-ff}-{on,off}): a lost / drawn battle whose foe's active Pokemon already fainted (the double Perish Song faint): `returnopponentmon1toball`
 * is skipped (the opponent has no HP), so the loss tail has no recall receipt and no recall lead. The rows from the last "fainted!" box's release are GiveExp,
 * HandleFaintedMon x2, FaintedMonEnd x2 (the second faint's HandleFaintedActions), LocalBattleLost (+30) and the script's rows to the slide's el 0 (+18): the first glyph
 * is 89 rows after the release, the engine's slide sat 3 rows after it (41 to the glyph): 48 rows more.
 */
export const LOSS_TAIL_NO_RECALL_SLIDE_LEAD_FRAMES = 48;
const LOSS_TAIL_NO_RECALL_TRAINER_SLIDE_TIMING = Object.freeze({
  minimumFrames: 38, leadFrames: LOSS_TAIL_NO_RECALL_SLIDE_LEAD_FRAMES, holdFrames: LOSS_TRAINER_SLIDE_PRINT_GAP_FRAMES,
} as const);
function lossTailHasRecall(events: readonly BattleKernelSemanticEvent[], index: number): boolean {
  for (let back = index - 1; back >= 0; back -= 1) {
    const event = events[back]!;
    if (event.provenance?.sourceLabel !== LOSS_TAIL_SCRIPT_LABEL) return false;
    if (event.payload.kind === "set-battler-sprite-visibility" && event.payload.invisible && event.payload.battler === 1) return true;
  }
  return false;
}
/**
 * wtl1 (docs/wtl1-win-tail-timing.md): the win tail, `BattleScript_FrontierTrainerBattleWon` (battle_scripts_1.s:3027-3048).
 * - "Player defeated ...!" itself is the box's wtl1 (WIN_TAIL_PRE_RECEIPT_ROWS / WIN_TAIL_POST_RECEIPT_ROWS, winTailHoldRows): P + 26, which
 *   is also the frame catcher's victory BGM + 4.
 * - WIN_TAIL_TRAINER_SLIDE_LEAD_FRAMES: from the press on "Player defeated ...!" to the slide model's el 0 (the printer's release, the
 *   controller's completion, `trainerslidein`'s dispatch, and the slide sprite's off-screen rows, as the loss tail's
 *   LOSS_RECALL_TRAINER_SLIDE_GAP_FRAMES). Then the 38 rows of the slide and the 3 rows to the lose text's first glyph
 *   (LOSS_TRAINER_SLIDE_PRINT_GAP_FRAMES; `waitstate`, the printer). ROM: the press to the lose text's first glyph 55 frames in 22 of 22
 *   wins; ours 38 before.
 */
export const WIN_TAIL_TRAINER_SLIDE_LEAD_FRAMES = 14;
export const WIN_TAIL_SCRIPT_LABEL = "BattleScript_FrontierTrainerBattleWon_LoseTexts";
const WIN_TAIL_TRAINER_SLIDE_TIMING = Object.freeze({
  minimumFrames: 38, leadFrames: WIN_TAIL_TRAINER_SLIDE_LEAD_FRAMES, holdFrames: LOSS_TRAINER_SLIDE_PRINT_GAP_FRAMES,
} as const);
/** The `switch-out` command's recall clock (lrc1 `leadFrames`): negative while the battler still waits at rest for the dispatch. */
export function switchOutRecallElapsed(
  command: Extract<BattleResolutionPresentationCommand, { type: "switch-out" }>,
  phaseElapsed: number,
): number {
  return phaseElapsed - (command.leadFrames ?? 0);
}
const TURN_END_TIMING = Object.freeze({ minimumFrames: 8 } as const);

/**
 * btn2 (ROM, subp1m labs, both scenes): the rows from a button gate's release (the engine's next command starts on press + 1) to the
 * script's `moveendall`, which the 8-row turn-end follows: the printer's release (resume on press + 3) plus the instructions the
 * script still runs, one row each.  Dragged out: 2 (press + 5); Substitute damaged: 7 (press + 10); Substitute faded: the instructions
 * after the 64-row `waitmessage` hold (4) + the 5 before it.  Only a print directly before the turn-end (the fade case has its own lead).
 * msw2: after a Substitute release the ROM clears the box one row before the totals below end (subhit lab 520 of a turn-end ending 521 and a
 * menu on 527, faded 883 / 884 / 890, both scenes), so those two keep their totals and draw the last `RELEASE_TAIL_BLANK_ROWS` row cleared.
 * Dragged out stays msg2's 4 (ROM catcher: clear press + 14 in 33 / 33, menu press + 20 in 20 of 35; the lab's 7-row gap before the menu is 5 to 8
 * across catcher runs, so the roar lab's menu stays 1 row early).
 */
export const RELEASE_TAIL_BLANK_ROWS = 1;
export const RELEASE_TO_MOVEEND_ROWS: Readonly<Record<string, number>> = Object.freeze({
  STRINGID_PKMNWASDRAGGEDOUT: 4,
  STRINGID_SUBSTITUTEDAMAGED: 10,
  STRINGID_PKMNSUBSTITUTEFADED: 9,
});

/**
 * chg1: Scene OFF, a turn that ends on the `resultmessage` "attack missed!" print (BattleScript_MoveMissed: resultmessage, waitmessage,
 * `goto BattleScript_MoveEnd`, moveendall) clears its box one row after the generic 8-frame turn end (Dig lab, ROM 340 vs 339). Only a
 * turn with a semi-invulnerable battler (at its start, or hidden by a MoveEnd receipt in it; the unleash turn's miss): a plain accuracy miss (ais2 seed 2741) stays on the generic 8.
 */
const SCENE_OFF_MISS_TURN_END_ROWS = 1;
function sceneOffMissTurnEnd(
  commands: readonly BattleResolutionPresentationCommand[],
  events: readonly BattleKernelSemanticEvent[],
  beforeRules: BattleScriptRulesContext,
): boolean {
  if ((beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) === 0) return false;
  const semiInvulnerable = beforeRules.battlers.some((battler) => (battler.status3 & BATTLE_SCRIPT_STATUS3_SEMI_INVULNERABLE) !== 0)
    || events.some((event) => event.payload.kind === "set-battler-sprite-visibility" && event.payload.invisible);
  if (!semiInvulnerable) return false;
  let index = commands.length - 1;
  while (index >= 0 && commands[index]!.type === "sprite-visibility") index -= 1;
  const printed = commands[index];
  if (printed?.type !== "message") return false;
  const payload = events.find((event) => event.sequence === printed.eventSequence)?.payload;
  return payload?.kind === "message" && payload.messageId === "STRINGID_ATTACKMISSED";
}
/**
 * spl2 (ROM labs ais5-*-off and spl2-perish-menu-odd-off, Scene OFF): a turn that ends on the Perish Song count print (BattleScript_PerishSongCountGoesDown:
 * printstring, waitmessage, end2) opens its action menu 3 rows before the generic 8-row turn end does. The lab's A mash accepts the action-menu press on
 * frame 586 (presses on even frames) / 587 (odd frames) after the last count print's first glyph 477 (sp1-52: engine 590 / 589 before), so the menu is ready on 586.
 * Measured only after Splash's print or the cast's "faint in three" print; the paralysis / "But it failed!" / recoil / not-affected tails (seed 2741's ROM
 * frames, psw2) keep the generic row count.
 */
const SCENE_OFF_PERISH_COUNT_TURN_END_TRIM_ROWS = 3;
function sceneOffPerishCountTurnEnd(
  commands: readonly BattleResolutionPresentationCommand[],
  events: readonly BattleKernelSemanticEvent[],
  beforeRules: BattleScriptRulesContext,
): boolean {
  if ((beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) === 0) return false;
  let index = commands.length - 1;
  while (index >= 0 && commands[index]!.type === "sprite-visibility") index -= 1;
  const printed = commands[index];
  if (printed?.type !== "message") return false;
  const last = events.findIndex((event) => event.sequence === printed.eventSequence);
  if (events[last]?.provenance?.sourceLabel !== "BattleScript_PerishSongCountGoesDown") return false;
  let first = last;
  while (first > 0 && events[first - 1]!.provenance?.sourceLabel === "BattleScript_PerishSongCountGoesDown") first -= 1;
  for (let back = first - 1; back >= 0; back -= 1) {
    const previous = events[back]!;
    if (previous.payload.kind === "set-battler-sprite-visibility" && previous.provenance?.opcodeName === "B_SCR_OP_MOVEEND") continue;
    if (previous.payload.kind !== "message") return false;
    return previous.provenance?.sourceLabel === "BattleScript_EffectSplash" || previous.payload.messageId === "STRINGID_FAINTINTHREE";
  }
  return false;
}
/**
 * spb2 (T2X seed 4037, ROM probes): a turn that ends on the Speed Boost print after a missed head clears its box sooner than the generic 8-row turn end plus the stat animation's row count: ROM MoveEnd+0x9 -> the next
 * action's first row is 11 rows after the 13-row-late SE in Scene ON (the engine's SE moved 6 rows by the pause above, so its chain end trims 3 net) and 6 rows shorter in Scene OFF (SE 239 exact; the next
 * turn's first hit was +5..+7). The Dig labs' boundary is 3 rows longer in both scenes (the opponent AI's choose-move exchange, ex2 flips at MoveEnd+0x9) and keeps that residual.
 */
const SPEED_BOOST_MISS_TURN_END_TRIM_ROWS_ON = 3;
const SPEED_BOOST_MISS_TURN_END_TRIM_ROWS_OFF = 6;
function speedBoostMissTurnEndTrim(
  commands: readonly BattleResolutionPresentationCommand[],
  events: readonly BattleKernelSemanticEvent[],
  sceneOn: boolean,
): number {
  const printed = commands[commands.length - 1];
  if (printed?.type !== "message") return 0;
  const at = events.findIndex((event) => event.sequence === printed.eventSequence);
  if (events[at]?.provenance?.sourceLabel !== "BattleScript_SpeedBoostActivates" || events[at]!.payload.kind !== "message") return 0;
  const request = events[at - 1];
  if (request?.provenance?.sourceLabel !== "BattleScript_SpeedBoostActivates" || request.payload.kind !== "animation" || !speedBoostAfterMissHead(events, at - 1)) return 0;
  return sceneOn ? SPEED_BOOST_MISS_TURN_END_TRIM_ROWS_ON : SPEED_BOOST_MISS_TURN_END_TRIM_ROWS_OFF;
}
/**
 * tbd8 (b) (ROM labs tbd8-pv-{splash,slow,foe,foeslow,dig,tackle}-s1-{on,off}: 2-frame A pulses, so the next turn starts the row the menu is ready; fcs9 "Speed Boost tick tail ours ~5 longer", t17516 OFF / t17226 ON): a turn that
 * ends on the Speed Boost print after a Splash / a charge turn's first print (`BattleScriptFirstChargingTurn`: Dig / Dive / Fly ...) has its next action's first print 125 / 129 rows after the Speed Boost print (order-dependent) in both scenes;
 * the generic 8-row turn-end handoff gave 130 / 134 (OFF, +5; the Dig charge +6) and 131 / 135 (ON, +6). A hit-ending turn (the Dig strike, the foe's Tackle) is within +1 .. +2 and keeps the generic rows.
 */
const SPEED_BOOST_PLAIN_TURN_END_TRIM_ROWS_ON = 6;
const SPEED_BOOST_PLAIN_TURN_END_TRIM_ROWS_OFF = 5;
const SPEED_BOOST_PLAIN_HEAD_LABELS: ReadonlySet<string> = new Set(["BattleScript_EffectSplash", "BattleScriptFirstChargingTurn"]);
function speedBoostPlainTurnEndTrim(
  commands: readonly BattleResolutionPresentationCommand[],
  events: readonly BattleKernelSemanticEvent[],
  sceneOn: boolean,
): number {
  const printed = commands[commands.length - 1];
  if (printed?.type !== "message") return 0;
  const at = events.findIndex((event) => event.sequence === printed.eventSequence);
  if (events[at]?.provenance?.sourceLabel !== "BattleScript_SpeedBoostActivates" || events[at]!.payload.kind !== "message") return 0;
  const request = events[at - 1];
  if (request?.provenance?.sourceLabel !== "BattleScript_SpeedBoostActivates" || request.payload.kind !== "animation") return 0;
  let first = at - 1;
  while (first - 1 >= 0 && events[first - 1]!.payload.kind === "set-battler-sprite-visibility" && events[first - 1]!.provenance?.opcodeName === "B_SCR_OP_MOVEEND") first -= 1;
  const head = events[first - 1];
  if (head?.payload.kind !== "message" || !SPEED_BOOST_PLAIN_HEAD_LABELS.has(head.provenance?.sourceLabel ?? "")) return 0;
  return sceneOn ? SPEED_BOOST_PLAIN_TURN_END_TRIM_ROWS_ON : SPEED_BOOST_PLAIN_TURN_END_TRIM_ROWS_OFF;
}
/**
 * tbd8 (c) (ROM labs tbd8-ih-l{30,50,80,100}-s1-off, tbd8-ih-l{50,80}-s1-on: the player's Tackle on a Lileep with only Ingrain, 1-frame A pulses so the next turn starts the row the menu is ready): a turn that ends on
 * `BattleScript_IngrainTurnHeal`'s hp bar hands over 3 rows (OFF, 20 turns, +1 .. +4) / 2 rows (ON, 8 turns, +1 .. +3) sooner than the generic 8-row turn end after that bar: the heal print -> the next action's first print is
 * ROM 142 .. 148, engine 145 .. 150, whatever the head (Ingrain's own print, `ButItFailed`, the hit) and the foe's level (30 .. 100: the bar length does not move it).
 */
const INGRAIN_HEAL_TURN_END_TRIM_ROWS_ON = 2;
const INGRAIN_HEAL_TURN_END_TRIM_ROWS_OFF = 3;
function ingrainHealTurnEndTrim(
  commands: readonly BattleResolutionPresentationCommand[],
  events: readonly BattleKernelSemanticEvent[],
  sceneOn: boolean,
): number {
  const last = commands[commands.length - 1];
  if (last?.type !== "hp") return 0;
  const event = events.find((candidate) => candidate.sequence === last.eventSequence);
  if (event?.provenance?.sourceLabel !== "BattleScript_IngrainTurnHeal") return 0;
  return sceneOn ? INGRAIN_HEAL_TURN_END_TRIM_ROWS_ON : INGRAIN_HEAL_TURN_END_TRIM_ROWS_OFF;
}
/**
 * rpa15 (ROM round replays 2179995 t1 / t3, 2179919 t2, 2179924 t10, 2180104 t15 at challengeNum 0, Scene OFF; 2179608 t0, 2179987 t10 Scene ON; battle script pointer traced per frame): a turn that ends on
 * `BattleScript_LeechSeedTurnPrintAndUpdateHp`'s print (`waitmessage; tryfaintmon BS_ATTACKER; tryfaintmon BS_TARGET; end2`) reaches the next action menu 11 rows after the wait completes (10 at challengeNum 0, which has
 * no AI pass), the engine's 8 + 6 gave 14: the ROM's last script row is 9 rows (8 at challengeNum 0) before the menu and sits 2 rows after the wait, while the hp-tick scripts the 8 was fitted on (`healthbarupdate;
 * datahpupdate; tryfaintmon; checkteamslost; end2`, the command ending 2 rows before the bar's end) have it 5 rows after the command's end. The same arithmetic trims Speed Boost (`waitmessage; end2`, 0 rows) by 5. Scene ON measures 1 row longer (2179608 t0, 2179987 t10: the engine's turn end starts 1 row before the ROM's wait end), so 3 OFF / 2 ON like the Ingrain heal.
 */
const LEECH_SEED_PRINT_TURN_END_TRIM_ROWS_OFF = 3;
const LEECH_SEED_PRINT_TURN_END_TRIM_ROWS_ON = 2;
function leechSeedPrintTurnEndTrim(
  commands: readonly BattleResolutionPresentationCommand[],
  events: readonly BattleKernelSemanticEvent[],
  sceneOn: boolean,
): number {
  const printed = commands[commands.length - 1];
  if (printed?.type !== "message") return 0;
  const event = events.find((candidate) => candidate.sequence === printed.eventSequence);
  return event?.payload.kind === "message" && event.provenance?.sourceLabel === LEECH_SEED_TURN_PRINT_SCRIPT
    ? (sceneOn ? LEECH_SEED_PRINT_TURN_END_TRIM_ROWS_ON : LEECH_SEED_PRINT_TURN_END_TRIM_ROWS_OFF) : 0;
}
/**
 * rpa17 (ROM round replays, battle script pointer traced per frame; Scene OFF 2179201 t4, 2179213 t19, 2179601 t35, 2179926 t7, 2179935 t23, 2179807 t47 (Hail), 2179605 t12 (rain); Scene ON 2179201 t4, 2179808 t6, 2179608 t5):
 * a turn that ends on a weather END print (`BattleScript_SandStormHailEnds`: `printfromtable; waitmessage; end2`, `BattleScript_SunlightFaded`: `printstring; waitmessage; end2`) reaches the next action menu 8 .. 9 rows after
 * the wait completes (`end2` runs on the wait's own row), the engine's 8 + 6 gave 14: the same 5 rows as the Speed Boost / Leech Seed ends (`waitmessage; end2`, no script row after the wait). Rain's `RainContinuesOrEnds` takes
 * one more row (`jumpifbyte` to `RainContinuesOrEndsEnd`: the ROM tail is 9 against the sandstorm's 8 at challengeNum 0), so 4. Both scenes (Scene ON: the engine's turn end starts on the ROM's wait end too).
 * The other turn end: `BattleScript_DamagingWeatherContinues` with no hit (both battlers immune) runs `playanimation_var` (1 row), `setbyte`, two undamaged loop iterations (6 rows each), the ContinuesEnd `bicword` and `end2`:
 * `end2` sits 15 rows after the wait (Scene ON: 14 after the animation's last row), so the menu is 24 rows after the print (23 after the animation), the engine's 14: 10 rows more in Scene OFF (2179201 t6 +10, +11, 2179926 t6 +9 at
 * challengeNum 1). Scene ON measures 5 (+5, +4, +6: the engine's animation command, 1 + 168 + 3 rows, ends 4 rows after the ROM's; 9 - 4).
 */
const WEATHER_END_PRINT_TURN_END_TRIM_ROWS = 5;
const WEATHER_END_RAIN_TURN_END_TRIM_ROWS = 4;
const WEATHER_CONTINUES_NO_HIT_TURN_END_ROWS_OFF = 10;
const WEATHER_CONTINUES_NO_HIT_TURN_END_ROWS_ON = 5;
function weatherTurnEndTrim(
  commands: readonly BattleResolutionPresentationCommand[],
  events: readonly BattleKernelSemanticEvent[],
  sceneOn: boolean,
): number {
  const last = commands[commands.length - 1];
  if (last?.type !== "message" && last?.type !== "general-animation") return 0;
  const event = events.find((candidate) => candidate.sequence === last.eventSequence);
  const label = event?.provenance?.sourceLabel;
  if (last.type === "message" && event?.payload.kind === "message") {
    if (label === "BattleScript_SandStormHailEnds" || label === "BattleScript_SunlightFaded") return WEATHER_END_PRINT_TURN_END_TRIM_ROWS;
    if (label === "BattleScript_RainContinuesOrEnds" && event.payload.messageId === "STRINGID_RAINSTOPPED") return WEATHER_END_RAIN_TURN_END_TRIM_ROWS;
    if (!sceneOn && label === "BattleScript_DamagingWeatherContinues") return -WEATHER_CONTINUES_NO_HIT_TURN_END_ROWS_OFF;
    return 0;
  }
  if (sceneOn && last.type === "general-animation" && label === "BattleScript_DamagingWeatherContinues" && event?.payload.kind === "animation"
    && (last.animation === "SANDSTORM_CONTINUES" || last.animation === "HAIL_CONTINUES")) return -WEATHER_CONTINUES_NO_HIT_TURN_END_ROWS_ON;
  return 0;
}
export function turnEndTimingAfterRelease(
  commands: readonly BattleResolutionPresentationCommand[], events: readonly BattleKernelSemanticEvent[],
): BattleTurnEndTiming {
  let index = commands.length - 1;
  while (index >= 0 && commands[index]!.type === "sprite-visibility") index -= 1;
  const printed = commands[index];
  if (printed?.type !== "message" || printed.promptGate !== true) return TURN_END_TIMING;
  const payload = events.find((event) => event.sequence === printed.eventSequence)?.payload;
  const messageId = payload?.kind === "message" ? payload.messageId : undefined;
  const rows = messageId === undefined ? undefined : RELEASE_TO_MOVEEND_ROWS[messageId];
  return rows === undefined ? TURN_END_TIMING
    : Object.freeze({
      minimumFrames: TURN_END_TIMING.minimumFrames + rows,
      ...(messageId === "STRINGID_PKMNWASDRAGGEDOUT" ? {} : { blankTailFrames: RELEASE_TAIL_BLANK_ROWS }),
    });
}
/**
 * ISSUES #73 rung B correction (2026-08-04): the prior port (53, from
 * `battleScene.ts`'s `TURN17_TRAINER_SLIDE_SETTLE_DELAY` doc comment) had two
 * independent errors -- (1) it was never fit-verified against pixels, and
 * (2) even its own arithmetic was wrong: source `OpponentHandleTrainerSlide`
 * (`reference/pokeemerald/src/battle_controller_opponent.c:1385-1390`)
 * creates the trainer sprite at `x2=96` with `sSpeedX=-2`, and the shared
 * `SpriteCB_TrainerSlideIn` (`battle_gfx_sfx_util.c:396-409`) adds `sSpeedX`
 * per callback until `x2==0` -- that is 96/2=48 callbacks, not 53.
 *
 * Fresh oracle pixel evidence settles the question directly (not just the
 * source math): `docs/terminal-seam-loss-path-ground-truth.md`'s committed
 * twice-identical fixture (`tools/battle-lab/loss-terminal-explosion-
 * dusclops-off.json`) has the opponent-controller command dispatch the slide
 * at tick 2996 (`opponentControllerCommand` 6->8) and the trainer sprite's
 * on-screen bounding box stop moving at tick 3034 -- **38 ticks**, re-derived
 * this session via a dense per-tick re-probe (frame 2994-3059) of that same
 * fixture. The observed leading edge fits `offscreenX2 = 2*(38-age)` exactly
 * at every sampled tick from first visibility (age 13, x=239) through settle
 * (age 38, x=189) -- not merely close, bit-exact against 8 independent
 * sample points. The remaining ~10-tick gap between dispatch and the sprite's
 * first visible pixel (age 0-12) is invisible either way (still fully
 * off-screen under this formula), so it does not distinguish a literal `x2`
 * register replay from this observable-motion model; the model is pinned to
 * what pixels can actually prove.
 */
export const TRAINER_SLIDE_TIMING = Object.freeze({ minimumFrames: 38 } as const);
/**
 * The three terminal win/loss-text STRINGIDs are printed by
 * `BattleScript_FrontierTrainerBattleWon(_LoseTexts)`/
 * `BattleScript_LocalBattleLost(PrintTrainersWinText)`, each followed by a
 * real `PAUSE_UNTIL_PRESS`-gated wait for input (oracle-confirmed dismiss:
 * `docs/terminal-seam-loss-path-ground-truth.md` §2 frame ~3230, the same
 * "A" dismiss shape already modeled for `STRINGID_TARGETFAINTED`/
 * `STRINGID_ATTACKERFAINTED`).
 */
const TERMINAL_SEAM_BUTTON_MESSAGE_IDS: ReadonlySet<string> = new Set([
  "STRINGID_PLAYERDEFEATEDTRAINER1",
  "STRINGID_TRAINER1LOSETEXT",
  "STRINGID_TRAINER1WINTEXT",
]);

type MessageCommand = Extract<BattleResolutionPresentationCommand, { type: "message" }>;

/** btn1: rows a message piece spends printing: its scroll lead plus the glyphs not yet on screen. */
export function messageCommandTypedRows(command: MessageCommand): number {
  return (command.leadFrames ?? 0) + battleStringPrintableLength(command.lines) - (command.startChars ?? 0);
}

/** btn1: glyphs of a message piece on screen at its printer age (0 = the first printer callback). */
export function messageCommandVisibleCharacters(command: MessageCommand, age: number): number {
  return Math.min(
    battleStringPrintableLength(command.lines),
    (command.startChars ?? 0) + Math.max(0, age + 1 - (command.leadFrames ?? 0)),
  );
}

/**
 * fsk1 lead B / cnp1 (ROM labs tnt1-taunt-sand-foe-{on,off}, dit1-dis-sand-plr-{on,off}; tnt1 Left 1): `BattleScript_MoveUsedIsTaunted` / `BattleScript_MoveUsedIsDisabled` print a string that ends in `\p`, so the `waitmessage B_WAIT_TIME_LONG` starts after the press: the ROM's
 * printer releases 2 rows after the press-accept before the 64-row wait (press SE 5 exact 3065; the weather tick print ROM 3142 / ENG 3140 for Taunt, ROM 3122 / ENG 3120 for Disabled, SE 219 -2, both scenes).
 * sbc1: `BattleScript_SubstituteFade`'s FADED print (`...SUBSTITUTE faded!\p`) has the same release (ROM gate -> `return` 2 rows later than the engine's in every rsb1 / sbc1 lab and T2R s5211 d11 / d15). Torment is a menu-selection reject
 * (no canceler print); Sealed (Imprison) shares the shape (ROM press -> tick print 78 vs Taunt's 77) and is listed (imp1: Imprison is Metronome-reachable; cnp1-imprison-sand-foe-off ROM rows 1745 / 3143).
 */
const PRESS_RELEASE_BLOCKED_PRINT_IDS: ReadonlySet<string> = new Set(["STRINGID_PKMNCANTUSEMOVETAUNT", "STRINGID_PKMNCANTUSEMOVESEALED", "STRINGID_PKMNMOVEISDISABLED", "STRINGID_PKMNSUBSTITUTEFADED"]);
const BLOCKED_PRINT_PRESS_RELEASE_ROWS = 2;
/** fpr1: rows from the hit's hp-bar start to the first glyph of the `STRINGID_SUBSTITUTEDAMAGED` print (ROM print 383 vs engine 382 in hpf4m-subhit-off, the accept 420 vs 419). */
const SUBSTITUTE_DAMAGED_PRINT_LEAD_ROWS = 1;
/** btn1: rows the `\l` scroll takes after the press (Static's `\l`: press + 33 = the scroll + the 25-glyph second line + 3). */
export const PROMPT_SCROLL_ROWS = 5;

/**
 * btn1 (docs/subp1m-battle-text-pause.md): a Factory battle prints with `autoScroll` off, so every `\p` / `\l` in a battle string
 * holds the printer until a NEW A or B press.  The gates are read from the string's template (`battleStringPromptGates`): the
 * message becomes one piece per gate -- a piece types its page, then (`advance: "button"`) waits for the press; the page after a
 * `\p` is cleared, after a `\l` it scrolls (the last line stays, `startChars`, then `PROMPT_SCROLL_ROWS` rows).  A trailing gate
 * keeps the source's post-print `waitmessage` as a separate hold piece (the source runs it after the printer releases).  The faint
 * and terminal-seam ids are unchanged: their button message ends the segment (no `turn-end`).
 */
export function promptGatedMessageCommands(base: MessageCommand, messageId: string): readonly MessageCommand[] {
  const gates = battleStringPromptGates(messageId);
  if (messageId === "STRINGID_TARGETFAINTED" || messageId === "STRINGID_ATTACKERFAINTED" || TERMINAL_SEAM_BUTTON_MESSAGE_IDS.has(messageId)) {
    // fnt1: "{X} fainted!\p" / "Player defeated ...!\p" end on a `\p`; the two quote ids wait on PAUSE_UNTIL_PRESS (no gate here).
    const last = gates[gates.length - 1];
    const promptClear = !base.noCursor && last?.kind === "clear" && last.afterLines >= base.lines.length;
    return [Object.freeze({ ...base, advance: "button" as const, ...(promptClear ? { promptClear: true as const } : {}) })];
  }
  if (gates.length === 0) return [base];
  const lines = base.lines;
  const chars = (window: readonly string[]) => battleStringPrintableLength(window);
  const pieces: MessageCommand[] = [];
  let start = 0;
  let previous: BattleStringPromptGate["kind"] | null = null;
  const windowFrom = (first: number, end: number): readonly string[] => Object.freeze(lines.slice(Math.max(first, end - 2), end));
  for (const gate of gates) {
    const end = Math.min(gate.afterLines, lines.length);
    if (end <= start) continue;
    const kept = previous === "scroll" ? 1 : 0;
    const window = windowFrom(start - kept, end);
    pieces.push(Object.freeze({
      ...base,
      lines: window,
      advance: "button" as const,
      promptGate: true as const,
      timing: Object.freeze({ minimumFrames: 0, holdFrames: 0 }),
      ...(kept === 1 ? { startChars: chars(window.slice(0, 1)), leadFrames: PROMPT_SCROLL_ROWS } : {}),
    }));
    start = end;
    previous = gate.kind;
  }
  if (start >= lines.length && previous === "clear" && pieces.length > 0) {
    // fnt1: the string's last marker is a `\p` with nothing after it: its last page is a `promptClear` piece.
    pieces[pieces.length - 1] = Object.freeze({ ...pieces[pieces.length - 1]!, promptClear: true as const });
  }
  if (start < lines.length) {
    const kept = previous === "scroll" ? 1 : 0;
    const window = windowFrom(start - kept, lines.length);
    pieces.push(Object.freeze({
      ...base,
      lines: window,
      advance: "automatic" as const,
      promptGate: true as const,
      timing: Object.freeze({ minimumFrames: 0, holdFrames: base.timing.holdFrames }),
      ...(kept === 1 ? { startChars: chars(window.slice(0, 1)), leadFrames: PROMPT_SCROLL_ROWS } : {}),
    }));
  } else if (base.timing.holdFrames > 0) {
    const window = pieces[pieces.length - 1]!.lines;
    pieces.push(Object.freeze({
      ...base,
      lines: window,
      advance: "automatic" as const,
      promptGate: true as const,
      startChars: chars(window),
      timing: Object.freeze({ minimumFrames: 0, holdFrames: base.timing.holdFrames + (PRESS_RELEASE_BLOCKED_PRINT_IDS.has(messageId) ? BLOCKED_PRINT_PRESS_RELEASE_ROWS : 0) }),
    }));
  }
  return pieces;
}
/**
 * Only 2 of the 3 button ids above are wait-cursor-less -- this is NOT
 * uniform across `TERMINAL_SEAM_BUTTON_MESSAGE_IDS` (source-read for
 * ISSUES #73's LOSS-window cursor-gating step):
 *
 * `STRINGID_TRAINER1WINTEXT`/`STRINGID_TRAINER1LOSETEXT`'s own static
 * templates are bare placeholders with no literal pause code at all
 * (`reference/pokeemerald/src/battle_message.c:1424`
 * `sText_Trainer1WinText[] = _("{B_TRAINER1_WIN_TEXT}")`; `:55`
 * `sText_Trainer1LoseText[] = _("{B_TRAINER1_LOSE_TEXT}")`). Their wait
 * comes entirely from `BufferStringBattle`'s placeholder substitution
 * (`battle_message.c:2600-2748`): for exactly the 4
 * `B_TXT_TRAINER{1,2}_{WIN,LOSE}_TEXT` cases (`:2741-2748`), after copying
 * the resolved Easy Chat text it appends `EXT_CTRL_CODE_BEGIN` +
 * `EXT_CTRL_CODE_PAUSE_UNTIL_PRESS` -- an *extended* control code that
 * `text.c`'s render loop (`:1018-1022`) resolves to `RENDER_STATE_WAIT`,
 * serviced every tick by `TextPrinterWait` (`text.c:884-900`): waits for
 * `JOY_NEW(A_BUTTON|B_BUTTON)` and nothing else -- it never calls
 * `TextPrinterDrawDownArrow`.
 *
 * `STRINGID_PLAYERDEFEATEDTRAINER1` is different: its static template
 * (`battle_message.c:371` `sText_PlayerDefeatedLinkTrainerTrainer1[] =
 * _("Player defeated\n{B_TRAINER1_CLASS} {B_TRAINER1_NAME}!\p")`) ends in a
 * literal `\p` (`CHAR_PROMPT_CLEAR`, byte 0xFB per `charmap.txt:1088`,
 * *not* an extended code). `text.c`'s render loop resolves that byte
 * directly to `RENDER_STATE_CLEAR` (`:1102-1105`), serviced by
 * `TextPrinterWaitWithDownArrow` (`text.c:865-882`), which *does* call
 * `TextPrinterDrawDownArrow` every tick while waiting -- the exact
 * `sDownArrowYCoords`/8-tick-delay shape `CURSOR_Y_OFFSETS` in
 * `battleScene.ts` already ports. So the down-arrow/wait-cursor task is
 * genuinely spawned for this id; gating it off would be a regression, not a
 * fix. (This id is LOSS-window-inapplicable -- `BattleScript_LocalBattleLost`
 * never prints it, only `BattleScript_FrontierTrainerBattleWon` does -- so
 * it does not appear in this window's own compare, but the set membership
 * must still stay correct for the future WIN-side wiring, ISSUES #73.)
 *
 * `STRINGID_TRAINER2WINTEXT`/`STRINGID_TRAINER2LOSETEXT` share the identical
 * bare-placeholder-plus-`EXT_CTRL_CODE_PAUSE_UNTIL_PRESS` shape (same
 * `BufferStringBattle` cases) but aren't modeled at all yet (no two-opponent
 * Factory battle support) -- not added here since there is no command site
 * to gate.
 */
const TERMINAL_SEAM_QUOTE_MESSAGE_IDS: ReadonlySet<string> = new Set([
  "STRINGID_TRAINER1LOSETEXT",
  "STRINGID_TRAINER1WINTEXT",
]);

/**
 * `{B_BUFF1}`'s real source for every stat-change message, oracle-confirmed
 * (`tools/battle-lab/swords-dance-cap-wontincrease-off.json`): `ChangeStatBuffs`'s
 * `PREPARE_STAT_BUFFER(gBattleTextBuff1, statId)` (battle_script_commands.c:6958)
 * copies `gStatNamesTable` (battle_message.c:425-443) -- "ATTACK"/"DEFENSE"/
 * "SPEED"/"SP. ATK"/"SP. DEF" capitalized, "accuracy"/"evasiveness" lowercase --
 * not `lastStatChange.stat`'s own internal lowercase-always enum string.
 */
const STAT_DISPLAY_NAME: Readonly<Record<string, string>> = Object.freeze({
  "attack": "ATTACK",
  "defense": "DEFENSE",
  "speed": "SPEED",
  "special-attack": "SP. ATK",
  "special-defense": "SP. DEF",
  "accuracy": "accuracy",
  "evasion": "evasiveness",
});

/**
 * The move's own target battler, for the several presentation ids
 * (ISSUES #70 batch 1) whose source template's only nickname placeholder is
 * {B_DEF_NAME_WITH_PREFIX} -- Cmd_resultmessage/Cmd_healthbarupdate print
 * these while rulesContext.selectorRoles.target (== the opposite singles
 * battler of the attacker) is still the current action's target, the same
 * relationship STRINGID_ITDOESNTAFFECT/STRINGID_PKMNSUBJECTEDTOTORMENT above
 * already rely on.
 */
function requireMoveDefender(lastMoveAttacker: 0 | 1 | null, context: string): 0 | 1 {
  if (lastMoveAttacker === null) {
    throw new Error(`battle resolution ${context} has no preceding used-move event`);
  }
  return lastMoveAttacker === 0 ? 1 : 0;
}

function requireMoveAttacker(lastMoveAttacker: 0 | 1 | null, context: string): 0 | 1 {
  if (lastMoveAttacker === null) {
    throw new Error(`battle resolution ${context} has no preceding used-move event`);
  }
  return lastMoveAttacker;
}

function nameWithPrefixResolver(
  field: BattleResolutionDisplayedField,
  battler: 0 | 1,
): () => string {
  const displayed = fieldBattler(field, battler);
  return () => resolveBattleNameWithPrefix({
    side: battler === 0 ? "player" : "opponent",
    isTrainerBattle: true,
    nickname: displayed.name,
  });
}

function singlesBattler(battler: number, context: string): 0 | 1 {
  if (battler === 0 || battler === 1) return battler;
  throw new Error(`${context} cannot present non-singles battler ${battler}`);
}

function fieldBattler(
  field: BattleResolutionDisplayedField,
  battler: 0 | 1,
): BattleCommandFieldBattler {
  return battler === 0 ? field.player : field.opponent;
}

function factoryItemDisplayName(itemId: number): string {
  const name = FACTORY_ITEM_NAME_BY_ID.get(itemId);
  if (name === undefined) {
    throw new Error(`battle resolution cannot resolve Factory held item ${itemId}`);
  }
  return name;
}

/**
 * ISSUES #72 scout §2.2 option (b): the 4 still-unresolved
 * `printselectionstring` STRINGIDs (`docs/selection-rejection-subsystem-scout.md`
 * §1.5) -- `battleStringResolver`'s completeness guard has zero coverage for
 * these today, because no `messageLines` caller can ever reach them: this
 * engine's `submitBattleDecision` pre-filters every illegal move slot out of
 * `legalDecisions` before it could ever be selected and rejected
 * (`battleDecisionBoundary.ts:678-680`). Exported so the advisory
 * `describeIllegalMoveSelection` query (`battleScriptActionAdmission.ts`,
 * surfaced as `rejectionReasonBySlot` in `battleCommandPresentation.ts`) can
 * render source-exact flavor text for a greyed-out slot directly, without
 * threading a synthetic kernel event through the whole resolution pipeline.
 * `STRINGID_PKMNCANTUSEMOVESEALED` (Imprison) is absent here: it is not a menu-selection
 * rejection (the seal blocks at CANCELER_IMPRISONED, resolved in the message-id branch
 * below; imp1).
 */
export function resolveMoveSelectionRejectionMessageLines(
  rejection: BattleScriptSelectionRejection,
  field: BattleResolutionDisplayedField,
): readonly string[] {
  const { stringId, battler, currentMove, heldItem } = rejection;
  if (stringId === "STRINGID_NOPPLEFT") {
    // sText_NoPPLeft (battle_message.c:360): no placeholders at all.
    return resolveBattleStringLines(stringId);
  }
  if (stringId === "STRINGID_PKMNCANTUSEMOVETORMENT") {
    // sText_PkmnCantUseMoveTorment (battle_message.c:260): only
    // {B_ACTIVE_NAME_WITH_PREFIX} -- the rejected move never appears in the
    // message text, unlike Disabled/Taunt's sibling branches.
    return resolveBattleStringLines(stringId, {
      B_ACTIVE_NAME_WITH_PREFIX: nameWithPrefixResolver(
        field,
        singlesBattler(battler, `${stringId} selection rejection`),
      ),
    });
  }
  if (stringId === "STRINGID_ITEMALLOWSONLYYMOVE") {
    // sText_ItemAllowsOnlyYMove (battle_message.c:496): {B_LAST_ITEM} is the
    // holder's own Choice Band; {B_CURRENT_MOVE} is gCurrentMove, which
    // TrySetCantSelectMoveBattleScript (:1057) points at the still-allowed
    // *choicedMove -- describeIllegalMoveSelection already threads that
    // through `currentMove` for this cause.
    return resolveBattleStringLines(stringId, {
      B_LAST_ITEM: () => factoryItemDisplayName(heldItem),
      B_CURRENT_MOVE: () => resolveMoveName(currentMove),
    });
  }
  if (
    stringId === "STRINGID_PKMNCANTUSEMOVETAUNT"
    || stringId === "STRINGID_PKMNMOVEISDISABLED"
  ) {
    // Soak signature 4 (docs/soak-crash-catalog.md §4) -- the two live
    // rejection ids the scout doc's §1.5 named as still-unresolved.
    // sText_PkmnCantUseMoveTaunt (battle_message.c:261) /
    // sText_PkmnMoveIsDisabled (battle_message.c:259):
    // {B_ACTIVE_NAME_WITH_PREFIX} is the rejected battler;
    // {B_CURRENT_MOVE} is gCurrentMove, which TrySetCantSelectMoveBattleScript
    // sets to the rejected move itself for both causes (battle_util.c:1016
    // Taunt, :986 Disabled) -- describeIllegalMoveSelection threads that
    // through `currentMove`.
    return resolveBattleStringLines(stringId, {
      B_ACTIVE_NAME_WITH_PREFIX: nameWithPrefixResolver(
        field,
        singlesBattler(battler, `${stringId} selection rejection`),
      ),
      B_CURRENT_MOVE: () => resolveMoveName(currentMove),
    });
  }
  throw new Error(
    `battle resolution ${stringId} has no move-selection-rejection message resolver`,
  );
}

/**
 * `AreAllMovesUnusable`'s own selection script (`battle_util.c:1125-1140`,
 * `BattleScript_NoMovesLeft`) -- a different, battler-level cause from
 * `describeIllegalMoveSelection`'s six (scout §1.2b), sharing only the
 * `printselectionstring`/STRINGID-blind-spot shape. Source gates this
 * *before* the move menu is shown at all, so it has no per-slot rejection
 * object to carry -- just the battler whose turn it is.
 */
export function resolveNoMovesLeftMessageLines(
  field: BattleResolutionDisplayedField,
  battler: 0 | 1,
): readonly string[] {
  return resolveBattleStringLines("STRINGID_PKMNHASNOMOVESLEFT", {
    B_ACTIVE_NAME_WITH_PREFIX: nameWithPrefixResolver(field, battler),
  });
}

/**
 * `resolveBattleStringLines`-style segment splice for `battleIntroStrings.ts`'s
 * hand-mapped ids 0/1/2/5 (ISSUES #70's `STRINGID_INTROSENDOUT` extractor-gap
 * fix) -- those ids sit below the extracted table's own scoped range, so they
 * are never in `resolveBattleStringLines`'s `BY_SYMBOL` map. `battleIntroStrings.ts`'s
 * own segment shape is a strict subset of the extracted table's (text/
 * placeholder/linebreak only, no `{CONTROL ...}` segments), so this mirrors
 * `resolveBattleStringLines`'s walk exactly for that subset.
 */
function resolveIntroStringEntry(
  entry: BattleIntroStringEntry,
  resolvers: Record<string, () => string>,
): readonly string[] {
  const lines: string[] = [];
  let current = "";
  for (const segment of entry.segments) {
    if (segment.type === "text") {
      current += segment.value;
    } else if (segment.type === "placeholder") {
      const resolve = resolvers[segment.token];
      if (!resolve) {
        throw new Error(
          `battle resolution ${entry.symbol} references placeholder {${segment.token}} with no resolver supplied`,
        );
      }
      current += resolve();
    } else {
      lines.push(current);
      current = "";
    }
  }
  if (current !== "") lines.push(current);
  return Object.freeze(lines);
}

function findIntroStringEntry(
  id: BattleIntroStringEntry["id"],
  cSymbol: string,
): BattleIntroStringEntry {
  const entry = BATTLE_INTRO_STRINGS.find((e) => e.id === id && e.source.cSymbol === cSymbol);
  if (!entry) throw new Error(`battle resolution: no battleIntroStrings entry for id ${id} / ${cSymbol}`);
  return entry;
}

function sourceLabelOf(event: BattleKernelSemanticEvent): string {
  if (!event.provenance) {
    throw new Error(
      `battle resolution event ${event.sequence}/${event.payload.kind} has no interpreter provenance`,
    );
  }
  return event.provenance.sourceLabel;
}

function instructionExecutionOf(event: BattleKernelSemanticEvent): number {
  sourceLabelOf(event);
  return event.provenance!.instructionExecution;
}

/**
 * The `Cmd_hitanimation` receipt that pairs with this attack animation.
 * Source pairs the two inside ONE script execution: `attackanimation` /
 * `waitanimation` / `effectivenesssound` / `hitanimation BS_TARGET` are four
 * consecutive instructions of `BattleScript_HitFromAtkAnimation`
 * (`data/battle_scripts_1.s:253-258`), and Scene OFF only substitutes the
 * first with `BattleScript_Pausex20`.
 *
 * So the scan must stop at that execution's end. A non-damaging move has an
 * attack animation and NO hit animation at all (`BattleScript_
 * MoveWeatherChange` -- Hail, Rain Dance), while a LATER execution in the
 * same turn receipt can own a wholly unrelated `hitanimation`: the
 * end-of-turn `BattleScript_DamagingWeatherLoop` hail/sandstorm tick is
 * exactly that. `instructionExecution` counts within one execution and
 * restarts at the next (`instructionsExecuted: 0`), so a drop in it IS the
 * execution boundary. Pairing across it claimed a hit that had "executed"
 * before its own move-use receipt -- ISSUES #95's fatal negative span.
 */
/**
 * bbk1: Scene OFF Brick Break through a screen (labs bbk1-brickbreak-{lightscreen,reflect}-off, ROM rows used print 208 -> `BrickBreakAnim+0x10` print 278 -> SE 14 363):
 * the body ends one row after the print's execution (print = used + 70), and typecalc2 / effectivenesssound / hitanimation run 3 rows after the print's waitmessage hold (print -> SE 85).
 */
const BRICK_BREAK_WALL_PRINT_BODY_ROWS = 1;
const BRICK_BREAK_WALL_PRINT_TAIL_ROWS = 3;

/** bbk1: Brick Break through a screen runs `printstring STRINGID_THEWALLSHATTERED` between attackanimation and hitanimation; the message command presents that print and its waitmessage, so the body ends at the print (ROM BrickBreakAnim+0x0 -> +0x10). */
function brickBreakWallShatteredPrint(
  events: readonly BattleKernelSemanticEvent[],
  moveIndex: number,
): BattleKernelSemanticEvent | null {
  const next = events[moveIndex + 1];
  return next !== undefined && next.payload.kind === "message" && next.payload.messageId === "STRINGID_THEWALLSHATTERED" ? next : null;
}

function nextHitAnimation(
  events: readonly BattleKernelSemanticEvent[],
  moveIndex: number,
): BattleKernelSemanticEvent | null {
  // Staged/synthetic fixtures without interpreter provenance keep the plain
  // forward scan; the caller's own ordering invariant stays their guard.
  let execution = events[moveIndex]!.provenance?.instructionExecution ?? null;
  for (let index = moveIndex + 1; index < events.length; index += 1) {
    const candidate = events[index]!;
    const candidateExecution = candidate.provenance?.instructionExecution ?? null;
    if (execution !== null && candidateExecution !== null) {
      if (candidateExecution < execution) break;
      execution = candidateExecution;
    }
    if (
      candidate.payload.kind === "animation"
      && candidate.payload.animationId === "HIT_ANIMATION"
    ) return candidate;
    if (
      candidate.payload.kind === "animation"
      && (
        candidate.payload.animationId === "MOVE_ANIMATION"
        || candidate.payload.animationId === "SCENE_OFF_ATTACK_PAUSE"
      )
    ) break;
  }
  return null;
}

/**
 * Compatibility only for staged/synthetic message receipts that intentionally
 * lack the production Cmd_printstring action snapshot. Real full-turn
 * STRINGID_USEDMOVE receipts never need to discover a later PP controller
 * event, which is absent for a locked continuation.
 */
function ppEventAfter(
  events: readonly BattleKernelSemanticEvent[],
  messageIndex: number,
): Extract<BattleScriptSemanticEventPayload, { kind: "set-battler-pp-data" }> {
  for (let index = messageIndex + 1; index < events.length; index += 1) {
    const payload = events[index]!.payload;
    if (payload.kind === "message" && payload.messageId === "STRINGID_USEDMOVE") break;
    if (payload.kind === "set-battler-pp-data") return payload;
  }
  throw new Error("battle resolution used-move event has no same-action PP event");
}

function messageLines(
  event: BattleKernelSemanticEvent,
  eventIndex: number,
  events: readonly BattleKernelSemanticEvent[],
  field: BattleResolutionDisplayedField,
  switchInBattler: 0 | 1 | null,
  /** The switch-in's own source-boundary display snapshot, non-null exactly when `switchInBattler` is. */
  switchInIncoming: BattleCommandFieldBattler | null,
  lastStatChange: Extract<
    BattleScriptSemanticEventPayload,
    { kind: "stat-stage-change" }
  > | null,
  lastFaintBattler: 0 | 1 | null,
  pendingStatusMessageBattler: 0 | 1 | null,
  lastMoveAttacker: 0 | 1 | null,
  pendingHeldItemEffectBattler: 0 | 1 | null,
  heldItems: readonly [number, number],
  actionSnapshot: BattleScriptActionMessageSnapshot | null,
  opponentTrainer: BattleResolutionOpponentTrainer | null,
  /** pic9: the opponent battler's HP as the kernel's events stand at this print (Cmd_hpthresholds reads gBattleMons). */
  opposingHp: Readonly<{ hp: number; maxHP: number }> = { hp: field.opponent.hp, maxHP: field.opponent.maxHP },
): readonly string[] {
  if (event.payload.kind !== "message") {
    throw new Error("battle resolution message resolver received a non-message event");
  }
  const { messageId } = event.payload;
  // Keep this scalar outside resolver callbacks: TypeScript deliberately
  // drops a discriminated-union narrowing through a captured property read.
  const lastItemAtPrint = event.payload.lastItem;
  // BattleStringExpandPlaceholders reads these two name selectors from
  // independent globals at the print receipt: gEffectBattler and
  // gBattleScripting.battler (battle_message.c:2444-2452). Build the shared
  // overlay from the extracted source/charmap template instead of inferring a
  // role from a nearby animation, status write, or a particular STRINGID.
  // Branches below still own their extra substitution data; the fallback uses
  // this overlay for every sibling whose only missing information is one of
  // these source selectors.
  const sourceSelectorResolvers: Record<string, () => string> = {};
  if (
    battleStringReferencesToken(messageId, "B_EFF_NAME_WITH_PREFIX")
    && event.payload.effectBattler !== undefined
  ) {
    const effectBattler = singlesBattler(
      event.payload.effectBattler,
      `${messageId} effect battler`,
    );
    sourceSelectorResolvers.B_EFF_NAME_WITH_PREFIX = nameWithPrefixResolver(field, effectBattler);
  }
  if (
    battleStringReferencesToken(messageId, "B_SCR_ACTIVE_NAME_WITH_PREFIX")
    && event.payload.scriptingBattler !== undefined
  ) {
    const scriptingBattler = singlesBattler(
      event.payload.scriptingBattler,
      `${messageId} scripting battler`,
    );
    sourceSelectorResolvers.B_SCR_ACTIVE_NAME_WITH_PREFIX = nameWithPrefixResolver(field, scriptingBattler);
  }
  const itemNameAtPrint = (fallbackBattler: 0 | 1): string =>
    factoryItemDisplayName(lastItemAtPrint ?? heldItems[fallbackBattler]);
  if (messageId === "STRINGID_USEDMOVE") {
    const pp = actionSnapshot === null ? ppEventAfter(events, eventIndex) : null;
    const battler = actionSnapshot === null
      ? singlesBattler(pp!.battler, "used-move message")
      : singlesBattler(actionSnapshot.attacker, "used-move action snapshot");
    const displayed = fieldBattler(field, battler);
    return resolveBattleStringLines(messageId, {
      B_ATK_NAME_WITH_PREFIX: () => resolveBattleNameWithPrefix({
        side: battler === 0 ? "player" : "opponent",
        isTrainerBattle: true,
        nickname: displayed.name,
      }),
      // Cmd_attackstring/Cmd_printstring sees gCurrentMove, not the move in
      // the PP-owning slot. This distinction is observable for Assist-called
      // FLY: the source slot is Assist, while the locked continuation prints
      // FLY and emits no second PP update.
      B_BUFF2: () => resolveMoveNameExclaim(
        actionSnapshot?.currentMove ?? displayed.moveIds[pp!.movePosition]!,
      ),
    });
  }
  if (messageId === "STRINGID_ITDOESNTAFFECT") {
    if (lastMoveAttacker === null) {
      throw new Error(
        "battle resolution no-effect message has no preceding used-move event",
      );
    }
    const defender = lastMoveAttacker === 0 ? 1 : 0;
    const displayed = fieldBattler(field, defender);
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: () => resolveBattleNameWithPrefix({
        side: defender === 0 ? "player" : "opponent",
        isTrainerBattle: true,
        nickname: displayed.name,
      }),
    });
  }
  if (messageId === "STRINGID_ATTACKMISSED") {
    if (lastMoveAttacker === null) {
      throw new Error(
        "battle resolution attack-missed message has no preceding used-move event",
      );
    }
    const displayed = fieldBattler(field, lastMoveAttacker);
    return resolveBattleStringLines(messageId, {
      B_ATK_NAME_WITH_PREFIX: () => resolveBattleNameWithPrefix({
        side: lastMoveAttacker === 0 ? "player" : "opponent",
        isTrainerBattle: true,
        nickname: displayed.name,
      }),
    });
  }
  if (messageId === "STRINGID_PKMNSUBJECTEDTOTORMENT") {
    if (lastMoveAttacker === null) {
      throw new Error(
        "battle resolution subjected-to-torment message has no preceding used-move event",
      );
    }
    const target = lastMoveAttacker === 0 ? 1 : 0;
    const displayed = fieldBattler(field, target);
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: () => resolveBattleNameWithPrefix({
        side: target === 0 ? "player" : "opponent",
        isTrainerBattle: true,
        nickname: displayed.name,
      }),
    });
  }
  // ISSUES #70 batch 1 (docs/issue70-stringid-reachability.md, ranked rows
  // 1-8): the STRINGIDs below hit battleStringResolver's completeness guard
  // whenever a currently-wired opcode reached them, because the generic
  // fallback (below) never supplied their placeholders.
  if (messageId === "STRINGID_PKMNENERGYDRAINED") {
    // gAbsorbDrainStringIds[0] (battle_message.c:441-444), Cmd_printfromtable
    // -- Absorb/Mega Drain/Giga Drain landing on a non-Liquid-Ooze target.
    const defender = requireMoveDefender(lastMoveAttacker, "energy-drained message");
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
    });
  }
  if (messageId === "STRINGID_PKMNPROTECTEDITSELF") {
    // MISS_STRING_ID_BY_TYPE[B_MSG_PROTECTED], Cmd_resultmessage -- any
    // attack a Protect/Detect use blocks.
    const defender = requireMoveDefender(lastMoveAttacker, "protected-itself message");
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
    });
  }
  if (messageId === "STRINGID_PKMNAVOIDEDATTACK") {
    // MISS_STRING_ID_BY_TYPE[B_MSG_AVOIDED_ATK], Cmd_resultmessage --
    // Wonder-Guard-style double-avoid tail (battleScriptHitChainOpcode.ts:1224).
    const defender = requireMoveDefender(lastMoveAttacker, "avoided-attack message");
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
    });
  }
  if (messageId === "STRINGID_PKMNFELLFORTAUNT") {
    // BattleScript_EffectTaunt (reference/pokeemerald/data/battle_scripts_1.s:
    // 2308-2318): Cmd_settaunt operates on gBattlerTarget directly (no
    // gBattlerTarget reassignment precedes it, unlike Helping Hand), so
    // {B_DEF_NAME_WITH_PREFIX} is the taunted battler -- the move's own
    // (opposite-of-attacker) target, same relationship as
    // STRINGID_PKMNSUBJECTEDTOTORMENT/STRINGID_PKMNAVOIDEDATTACK above.
    const defender = requireMoveDefender(lastMoveAttacker, "fell-for-taunt message");
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
    });
  }
  if (messageId === "STRINGID_PKMNCANTUSEMOVETAUNT") {
    // BattleScript_MoveUsedIsTaunted (battle_scripts_1.s:3580-3583), reached
    // from advanceBattleScriptAttackCancelerTaunted's CANCELER_TAUNTED phase
    // (battleScriptActionAdmission.ts) *instead of* STRINGID_USEDMOVE for a
    // taunted battler's own blocked status-move action -- lastMoveAttacker
    // (tied to the last completed used-move message) is the wrong battler
    // here, sourced from the frozen action snapshot's own attacker/currentMove
    // like STRINGID_PKMNRAISEDDEF's {B_CURRENT_MOVE} above. {B_ACTIVE_NAME_
    // WITH_PREFIX} reads gActiveBattler == gBattlerAttacker at this print
    // (battle_message.c:2447), the taunted battler picking the blocked move.
    if (actionSnapshot === null) {
      throw new Error(`battle resolution ${messageId} message has no preceding action snapshot`);
    }
    const battler = singlesBattler(actionSnapshot.attacker, `${messageId.toLowerCase()} action snapshot`);
    return resolveBattleStringLines(messageId, {
      B_ACTIVE_NAME_WITH_PREFIX: nameWithPrefixResolver(field, battler),
      B_CURRENT_MOVE: () => resolveMoveName(actionSnapshot.currentMove),
    });
  }
  if (messageId === "STRINGID_PKMNCANTUSEMOVESEALED") {
    // BattleScript_MoveUsedIsImprisoned (battle_scripts_1.s:3649-3652), reached from
    // advanceBattleScriptAttackCancelerImprisoned's CANCELER_IMPRISONED phase instead of
    // STRINGID_USEDMOVE; the same action-snapshot sourcing as STRINGID_PKMNCANTUSEMOVETAUNT
    // (imp1: Imprison is Metronome-reachable, so this is live, not a dead carrier).
    if (actionSnapshot === null) {
      throw new Error(`battle resolution ${messageId} message has no preceding action snapshot`);
    }
    const battler = singlesBattler(actionSnapshot.attacker, `${messageId.toLowerCase()} action snapshot`);
    return resolveBattleStringLines(messageId, {
      B_ACTIVE_NAME_WITH_PREFIX: nameWithPrefixResolver(field, battler),
      B_CURRENT_MOVE: () => resolveMoveName(actionSnapshot.currentMove),
    });
  }
  // ISSUES #72 batch 1 (docs/issue72-reachability-triage.md, ranked rows
  // 1-13): the same Taunt-pair idiom extended to the highest-carrier-weight
  // REACHABLE printstring gaps -- the "already status" family, a few
  // standalone defender-only ids, and the ability-blocks-the-move's-own-
  // effect cluster.
  if (
    messageId === "STRINGID_PKMNALREADYASLEEP"
    || messageId === "STRINGID_PKMNALREADYCONFUSED"
    || messageId === "STRINGID_PKMNALREADYHASBURN"
    || messageId === "STRINGID_PKMNALREADYPOISONED"
    || messageId === "STRINGID_PKMNISALREADYPARALYZED"
  ) {
    // BattleScript_AlreadyAsleep/AlreadyConfused(+TeeterDance sibling)/
    // AlreadyBurned/AlreadyPoisoned/AlreadyParalyzed: each of EffectSleep/
    // EffectConfuse/EffectWillOWisp/EffectToxic/EffectParalyze's own
    // `jumpifstatus(2) BS_TARGET, STATUS1/2_X, BattleScript_AlreadyX` --
    // purely generic jumpifstatus+printstring opcodes (zero TS references to
    // any of these labels), so BS_TARGET is still the move's own target,
    // same relationship as STRINGID_PKMNFELLFORTAUNT above.
    const defender = requireMoveDefender(lastMoveAttacker, `${messageId.toLowerCase()} message`);
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
    });
  }
  if (messageId === "STRINGID_PKMNWASCONFUSED") {
    // BattleScript_MoveEffectConfusion (battle_scripts_1.s:3932-3936), the
    // success tail of every direct EFFECT_CONFUSE move (Confuse Ray/Swagger/
    // Flatter/Teeter Dance): `setmoveeffect MOVE_EFFECT_CONFUSION` +
    // `seteffectprimary` then print this. {B_EFF_NAME_WITH_PREFIX} reads
    // gEffectBattler (charmap.txt:368), which applySetMoveEffect set to the
    // move's own target (battleScriptHitChainOpcode.ts:2841-2848,
    // applyConfusionMoveEffect) -- so the message event carries that battler
    // via prepareMessage's scoped effectBattler attach
    // (factoryBattleScriptFullTurnDecision.ts). Unlike the status1 infliction
    // quartet, confusion is a STATUS2 write with no set-battler-status-data
    // receipt, so the generic fallback's pendingStatusMessageBattler bridge
    // never fires -- this branch is the only route to resolve it.
    if (event.payload.effectBattler === undefined) {
      throw new Error(`battle resolution ${messageId} message has no effect-battler substitution`);
    }
    const effectBattler = singlesBattler(event.payload.effectBattler, `${messageId} effect battler`);
    return resolveBattleStringLines(messageId, {
      B_EFF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, effectBattler),
    });
  }
  if (
    messageId === "STRINGID_PKMNISCONFUSED"
    || messageId === "STRINGID_PKMNHEALEDCONFUSION"
    || messageId === "STRINGID_PKMNFATIGUECONFUSION"
  ) {
    // BattleScript_MoveUsedIsConfused / MoveUsedIsConfusedNoMore
    // (battle_scripts_1.s:3796-3822, the CANCELER_CONFUSED_ACTION_CHECK
    // admission handoffs) and BattleScript_ThrashConfuses (:3790-3794, the
    // end-turn Thrash fatigue infliction). Each prints {B_ATK_NAME_WITH_PREFIX}
    // reading gBattlerAttacker -- the confused battler trying to act / just
    // snapped out / the thrashing battler -- which the frozen action
    // snapshot's own attacker is (the acting battler owns the admission; the
    // end-turn tick reassigns the attacker role per tick battler,
    // battleEndTurnOrchestration.ts's enterTickBattlerContext).
    if (actionSnapshot === null) {
      throw new Error(`battle resolution ${messageId} message has no preceding action snapshot`);
    }
    const battler = singlesBattler(actionSnapshot.attacker, `${messageId.toLowerCase()} action snapshot`);
    return resolveBattleStringLines(messageId, {
      B_ATK_NAME_WITH_PREFIX: nameWithPrefixResolver(field, battler),
    });
  }
  if (messageId === "STRINGID_PKMNWASDEFROSTED") {
    // executeDefrost (battleScriptMoveEndControllers.ts:133-168): a special
    // Fire-type hit thawing its own (still-current) target.
    const defender = requireMoveDefender(lastMoveAttacker, "defrosted message");
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
    });
  }
  if (messageId === "STRINGID_PKMNWASDEFROSTEDBY") {
    // BattleScript_MoveUsedUnfroze (data/battle_scripts_1.s:3761-3765):
    // Cmd_attackcanceler's own frozen+EFFECT_THAW_HIT branch
    // (battleScriptActionAdmission.ts:3790-3850) hands off here -- before
    // attackstring ever runs -- when the attacker itself is frozen and
    // self-thaws by using a Thaw Hit move (Flame Wheel/Sacred Fire); distinct
    // from STRINGID_PKMNWASDEFROSTED above, which is the *target* thawed by
    // an ordinary Fire-type hit. gGotDefrostedStringIds' sibling row,
    // STRINGID_PKMNWASDEFROSTED2 (the plain 20%-roll natural thaw, no move
    // named), needs no dedicated case: its only placeholder,
    // {B_ATK_NAME_WITH_PREFIX}, is already supplied correctly by this
    // function's generic tail fallback below, sourced from the same
    // actionSnapshot-derived `lastMoveAttacker`.
    if (actionSnapshot === null) {
      throw new Error(`battle resolution ${messageId} message has no preceding action snapshot`);
    }
    const attacker = singlesBattler(actionSnapshot.attacker, `${messageId} action snapshot`);
    return resolveBattleStringLines(messageId, {
      B_ATK_NAME_WITH_PREFIX: nameWithPrefixResolver(field, attacker),
      B_CURRENT_MOVE: () => resolveMoveName(actionSnapshot.currentMove),
    });
  }
  if (messageId === "STRINGID_PKMNFELLINLOVE") {
    // BattleScript_EffectAttract's own success tail, right after
    // Cmd_tryinfatuating's success branch (battleScriptTryinfatuatingOpcode.ts)
    // leaves gBattlerTarget unchanged -- the attracted battler.
    const defender = requireMoveDefender(lastMoveAttacker, "fell-in-love message");
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
    });
  }
  if (messageId === "STRINGID_PKMNPREVENTSSTATLOSSWITH") {
    // BattleScript_AbilityNoStatLoss (battleScriptStatBuffs.ts:265-271,
    // Clear Body/White Smoke) -- blockedMessage freezes scriptingBattler to
    // the battler about to lose the stat before the call-explicit transfer,
    // same shape as the STRINGID_PKMNPOISONEDBY family's scriptingBattler
    // read above. {B_SCR_ACTIVE_ABILITY} is engine-supplied via
    // prepareMessage (factoryBattleScriptFullTurnDecision.ts).
    if (event.payload.scriptingBattler === undefined || event.payload.substitutions.length === 0) {
      throw new Error(`battle resolution ${messageId} message has no scripting-battler/ability substitution`);
    }
    const battler = singlesBattler(event.payload.scriptingBattler, `${messageId} scripting battler`);
    const ability = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_SCR_ACTIVE_NAME_WITH_PREFIX: nameWithPrefixResolver(field, battler),
      B_SCR_ACTIVE_ABILITY: () => ability,
    });
  }
  if (
    messageId === "STRINGID_PKMNSXCUREDITSYPROBLEM"
    || messageId === "STRINGID_PKMNSXCUREDYPROBLEM"
  ) {
    // BattleScript_AbilityCuredStatus, MOVEEND_IMMUNITY_ABILITIES's quiet
    // scan (battleScriptMoveEndOpcode.ts:650-709) -- scriptingBattler is the
    // just-cured battler; {B_BUFF1} is the cured status's own display name
    // (battleTextBuff1Status, same source STRINGID_PKMNSITEMCUREDPROBLEM's
    // {B_BUFF1} above reads), engine-supplied alongside {B_SCR_ACTIVE_ABILITY}.
    // ISSUES #72 batch 6: STRINGID_PKMNSXCUREDYPROBLEM (Shed Skin's own
    // end-turn tick, runShedSkinTick) shares this identical template text and
    // substitution shape byte-for-byte.
    if (event.payload.scriptingBattler === undefined || event.payload.substitutions.length < 2) {
      throw new Error(`battle resolution ${messageId} message has no scripting-battler/ability/status substitution`);
    }
    const battler = singlesBattler(event.payload.scriptingBattler, `${messageId} scripting battler`);
    const ability = event.payload.substitutions[0]!;
    const statusName = event.payload.substitutions[1]!;
    return resolveBattleStringLines(messageId, {
      B_SCR_ACTIVE_NAME_WITH_PREFIX: nameWithPrefixResolver(field, battler),
      B_SCR_ACTIVE_ABILITY: () => ability,
      B_BUFF1: () => statusName,
    });
  }
  if (
    messageId === "STRINGID_PKMNPREVENTSCONFUSIONWITH"
    || messageId === "STRINGID_PKMNPREVENTSROMANCEWITH"
  ) {
    // BattleScript_OwnTempoPrevents/ObliviousPreventsAttraction -- both read
    // the ability off the move's own (still-current) target role, so
    // {B_DEF_ABILITY} is engine-supplied via prepareMessage keyed on
    // rules.selectorRoles.target, same battler requireMoveDefender resolves.
    if (event.payload.substitutions.length === 0) {
      throw new Error(`battle resolution ${messageId} message has no ability substitution`);
    }
    const defender = requireMoveDefender(lastMoveAttacker, `${messageId.toLowerCase()} message`);
    const ability = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
      B_DEF_ABILITY: () => ability,
    });
  }
  // ISSUES #72 batch 2 (docs/issue72-reachability-triage.md, ranked rows
  // 14-25 starting from STRINGID_PKMNSXWOREOFF): the Taunt-pair idiom
  // continued -- EFFECT_ROAR's Ingrain/Suction Cups pair, the trainer-battle
  // force-out tail, the Intimidate switch-in loop, Damp/Volt Absorb/Water
  // Absorb/Inner Focus's ability-blocks-the-move's-own-effect shapes, Keen
  // Eye/Hyper Cutter's specific-stat-loss block, and Reflect/Light Screen/
  // Mist's end-of-turn wear-off.
  if (messageId === "STRINGID_PKMNANCHOREDITSELF") {
    // BattleScript_PrintMonIsRooted: EffectRoar's own `jumpifstatus3
    // BS_TARGET, STATUS3_ROOTED` -- a purely generic opcode (zero TS
    // references), so BS_TARGET is still the move's own target.
    const defender = requireMoveDefender(lastMoveAttacker, "anchored-itself message");
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
    });
  }
  if (messageId === "STRINGID_PKMNANCHORSITSELFWITH") {
    // BattleScript_AbilityPreventsPhasingOut: EffectRoar's own `jumpifability
    // BS_TARGET, ABILITY_SUCTION_CUPS` -- same purely generic shape as
    // ANCHOREDITSELF above, plus the ability substitution engine-supplied
    // via prepareMessage keyed on rules.selectorRoles.target.
    if (event.payload.substitutions.length === 0) {
      throw new Error(`battle resolution ${messageId} message has no ability substitution`);
    }
    const defender = requireMoveDefender(lastMoveAttacker, "anchors-itself-with message");
    const ability = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
      B_DEF_ABILITY: () => ability,
    });
  }
  if (messageId === "STRINGID_PKMNWASDRAGGEDOUT") {
    // BattleScript_TrainerBattleForceOut's unconditional printstring, reached
    // from EffectRoar's forcerandomswitch success tail -- the move's own
    // (still-current) target, the battler that got switched out.
    const defender = requireMoveDefender(lastMoveAttacker, "dragged-out message");
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
    });
  }
  if (messageId === "STRINGID_PKMNCUTSATTACKWITH") {
    // BattleScript_IntimidateActivatesLoop: scriptingBattler is the
    // switching-in Intimidate holder (frozen before the loop starts,
    // factoryBattleStart.ts/battleScriptFaintedActionsOrchestration.ts);
    // targetBattler is the loop's own BS_TARGET, cycled per opposing battler
    // by trygetintimidatetarget -- NOT the generic requireMoveDefender
    // shape, since this isn't a move's own target relationship.
    if (
      event.payload.scriptingBattler === undefined
      || event.payload.targetBattler === undefined
      || event.payload.substitutions.length === 0
    ) {
      throw new Error(`battle resolution ${messageId} message has no scripting/target-battler or ability substitution`);
    }
    const scriptingBattler = singlesBattler(event.payload.scriptingBattler, `${messageId} scripting battler`);
    const targetBattler = singlesBattler(event.payload.targetBattler, `${messageId} target battler`);
    const ability = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_SCR_ACTIVE_NAME_WITH_PREFIX: nameWithPrefixResolver(field, scriptingBattler),
      B_SCR_ACTIVE_ABILITY: () => ability,
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, targetBattler),
    });
  }
  if (messageId === "STRINGID_PREVENTEDFROMWORKING") {
    // BattleScript_IntimidatePrevented: BS_TARGET at this print is whichever
    // battler's Clear Body/Hyper Cutter/White Smoke just blocked the loop's
    // current Intimidate application; scriptingBattler is still the
    // Intimidate holder. {B_BUFF1} is fixed -- this label is only ever
    // reached from the Intimidate loop.
    if (
      event.payload.scriptingBattler === undefined
      || event.payload.targetBattler === undefined
      || event.payload.substitutions.length === 0
    ) {
      throw new Error(`battle resolution ${messageId} message has no scripting/target-battler or ability substitution`);
    }
    const scriptingBattler = singlesBattler(event.payload.scriptingBattler, `${messageId} scripting battler`);
    const targetBattler = singlesBattler(event.payload.targetBattler, `${messageId} target battler`);
    const ability = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, targetBattler),
      B_DEF_ABILITY: () => ability,
      B_SCR_ACTIVE_NAME_WITH_PREFIX: nameWithPrefixResolver(field, scriptingBattler),
      B_BUFF1: () => "INTIMIDATE",
    });
  }
  if (messageId === "STRINGID_PKMNSXPREVENTSFLINCHING") {
    // BattleScript_FlinchPrevention: applyFlinchMoveEffect's own
    // effectBattler param (Fake Out's real target for the certain-flinch,
    // non-affectsUser case) is applySetMoveEffect's selectorRoles.effectBattler
    // write, same field the ability-prevention family above already reads.
    if (event.payload.effectBattler === undefined || event.payload.substitutions.length === 0) {
      throw new Error(`battle resolution ${messageId} message has no effect-battler/ability substitution`);
    }
    const effectBattler = singlesBattler(event.payload.effectBattler, `${messageId} effect battler`);
    const ability = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_EFF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, effectBattler),
      B_EFF_ABILITY: () => ability,
    });
  }
  if (messageId === "STRINGID_PKMNSXPREVENTSYLOSS") {
    // BattleScript_AbilityNoSpecificStatLoss: ChangeStatBuffs's blockedMessage
    // freezes scriptingBattler to the battler about to lose the stat (Keen
    // Eye/Hyper Cutter's own holder), same shape STRINGID_PKMNPREVENTSSTATLOSSWITH
    // (batch 1) already uses.
    if (event.payload.scriptingBattler === undefined || event.payload.substitutions.length < 2) {
      throw new Error(`battle resolution ${messageId} message has no scripting-battler/ability/stat substitution`);
    }
    const battler = singlesBattler(event.payload.scriptingBattler, `${messageId} scripting battler`);
    const ability = event.payload.substitutions[0]!;
    const statName = event.payload.substitutions[1]!;
    return resolveBattleStringLines(messageId, {
      B_SCR_ACTIVE_NAME_WITH_PREFIX: nameWithPrefixResolver(field, battler),
      B_SCR_ACTIVE_ABILITY: () => ability,
      B_BUFF1: () => statName,
    });
  }
  if (messageId === "STRINGID_PKMNPREVENTSUSAGE") {
    // BattleScript_DampStopsExplosion: Cmd_tryexplosion re-points
    // selectorRoles.target to the Damp holder before jumping here. That holder
    // can be the attacker itself, so its print receipt must not infer the
    // ordinary opposing defender. {B_CURRENT_MOVE} is the actionSnapshot's
    // own currentMove, same idiom STRINGID_PKMNCANTUSEMOVETAUNT uses.
    if (
      actionSnapshot === null
      || event.payload.targetBattler === undefined
      || event.payload.substitutions.length === 0
    ) {
      throw new Error(`battle resolution ${messageId} message has no action snapshot/target-battler/ability substitution`);
    }
    const attacker = requireMoveAttacker(lastMoveAttacker, "prevents-usage message");
    const dampBattler = singlesBattler(event.payload.targetBattler, `${messageId} target battler`);
    const ability = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, dampBattler),
      B_DEF_ABILITY: () => ability,
      B_ATK_NAME_WITH_PREFIX: nameWithPrefixResolver(field, attacker),
      B_CURRENT_MOVE: () => resolveMoveName(actionSnapshot.currentMove),
    });
  }
  if (messageId === "STRINGID_PKMNRESTOREDHPUSING") {
    // BattleScript_MoveHPDrain: Volt Absorb/Water Absorb below-full-HP branch
    // -- selectorRoles.target unchanged from the move's own real target.
    if (event.payload.substitutions.length === 0) {
      throw new Error(`battle resolution ${messageId} message has no ability substitution`);
    }
    const defender = requireMoveDefender(lastMoveAttacker, "restored-hp message");
    const ability = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
      B_DEF_ABILITY: () => ability,
    });
  }
  if (messageId === "STRINGID_PKMNSXMADEYUSELESS") {
    // BattleScript_MonMadeMoveUseless: same Volt Absorb/Water Absorb branch
    // at full HP; {B_CURRENT_MOVE} is the actionSnapshot's own currentMove.
    if (actionSnapshot === null || event.payload.substitutions.length === 0) {
      throw new Error(`battle resolution ${messageId} message has no action snapshot/ability substitution`);
    }
    const defender = requireMoveDefender(lastMoveAttacker, "made-useless message");
    const ability = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
      B_DEF_ABILITY: () => ability,
      B_CURRENT_MOVE: () => resolveMoveName(actionSnapshot.currentMove),
    });
  }
  if (messageId === "STRINGID_PKMNSXWOREOFF") {
    // BattleScript_SideStatusWoreOff: runTickScript's own enterTickBattlerContext
    // sets selectorRoles.attacker to the affected side's own representative
    // battler (reflectBattlerId/lightscreenBattlerId/mistBattlerId), matching
    // real source's `gActiveBattler = gBattlerAttacker = gSideTimers[side].*BattlerId`
    // (battle_util.c:1224/1256/1276) -- {B_ATK_PREFIX1} is that battler's own
    // side ("Ally"/"Foe", battle_message.c:2649-2653), not a nickname.
    if (actionSnapshot === null || event.payload.substitutions.length === 0) {
      throw new Error(`battle resolution ${messageId} message has no action snapshot/move substitution`);
    }
    const battler = singlesBattler(actionSnapshot.attacker, `${messageId} action snapshot`);
    const moveName = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_ATK_PREFIX1: () => (battler === 0 ? "Ally" : "Foe"),
      B_BUFF1: () => moveName,
    });
  }
  // ISSUES #72 batch 4 (docs/issue72-reachability-triage.md): the plain-idiom
  // tail starting at STRINGID_PKMNLAIDCURSE.
  if (messageId === "STRINGID_PKMNLAIDCURSE") {
    // BattleScript_DoGhostCurse: a Ghost-type Curse always targets the
    // opponent (MOVE_TARGET_SELECTED), so gBattlerAttacker != gBattlerTarget
    // and the label's own jumpifbytenotequal skips getmovetarget -- the
    // move's own (still-current) attacker/target roles are unchanged.
    const attacker = requireMoveAttacker(lastMoveAttacker, "laid-curse message");
    const defender = requireMoveDefender(lastMoveAttacker, "laid-curse message");
    return resolveBattleStringLines(messageId, {
      B_ATK_NAME_WITH_PREFIX: nameWithPrefixResolver(field, attacker),
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
    });
  }
  if (messageId === "STRINGID_PKMNCOPIEDSTATCHANGES") {
    // BattleScript_EffectPsychUp: Cmd_copyfoestats reads/writes the move's own
    // (still-current) attacker/target roles unconditionally -- zero TS
    // references to this label (a purely generic printstring), same shape as
    // STRINGID_PKMNPREVENTSUSAGE's attacker+defender pair.
    const attacker = requireMoveAttacker(lastMoveAttacker, "copied-stat-changes message");
    const defender = requireMoveDefender(lastMoveAttacker, "copied-stat-changes message");
    return resolveBattleStringLines(messageId, {
      B_ATK_NAME_WITH_PREFIX: nameWithPrefixResolver(field, attacker),
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
    });
  }
  if (messageId === "STRINGID_PKMNWASMADEDROWSY") {
    // BattleScript_EffectYawn's own unconditional success tail (after the
    // Insomnia/Vital Spirit/Safeguard/accuracy/jumpifcantmakeasleep gates all
    // pass) prints against the move's own (still-current) attacker/target
    // roles -- no role-changing opcode runs between setyawn and this print.
    const attacker = requireMoveAttacker(lastMoveAttacker, "made-drowsy message");
    const defender = requireMoveDefender(lastMoveAttacker, "made-drowsy message");
    return resolveBattleStringLines(messageId, {
      B_ATK_NAME_WITH_PREFIX: nameWithPrefixResolver(field, attacker),
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
    });
  }
  if (messageId === "STRINGID_PKMNSXBLOCKSY") {
    // BattleScript_SoundproofProtected: the attack-canceler's own moves-block
    // Soundproof check (battleScriptAbilityMovesBlock.ts) reads
    // selectorRoles.target without reassigning it -- the move's own
    // (still-current) target is the Soundproof holder; {B_CURRENT_MOVE} is
    // the actionSnapshot's own currentMove, same idiom
    // STRINGID_PKMNSXMADEYUSELESS uses.
    if (actionSnapshot === null || event.payload.substitutions.length === 0) {
      throw new Error(`battle resolution ${messageId} message has no action snapshot/ability substitution`);
    }
    const defender = requireMoveDefender(lastMoveAttacker, "blocks-move message");
    const ability = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
      B_DEF_ABILITY: () => ability,
      B_CURRENT_MOVE: () => resolveMoveName(actionSnapshot.currentMove),
    });
  }
  // ISSUES #72 batch 5 (docs/issue72-reachability-triage.md): the
  // plain-idiom tail continued from STRINGID_PKMNFREEDFROM.
  if (messageId === "STRINGID_PKMNFREEDFROM") {
    // BattleScript_WrapEnds: runWrapTick's own release branch
    // (WRAP_ENDS_LABEL, battleEndTurnOrchestration.ts), sibling of
    // STRINGID_PKMNHURTBY's WRAP_TURN_DMG_LABEL branch -- same
    // enterTickBattlerContext reassignment, same wrappedMove substitution.
    if (actionSnapshot === null || event.payload.substitutions.length === 0) {
      throw new Error(`battle resolution ${messageId} message has no action snapshot/move substitution`);
    }
    const battler = singlesBattler(actionSnapshot.attacker, `${messageId} action snapshot`);
    const trappingMoveName = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_ATK_NAME_WITH_PREFIX: nameWithPrefixResolver(field, battler),
      B_BUFF1: () => trappingMoveName,
    });
  }
  if (messageId === "STRINGID_PKMNGOTFREE") {
    // BattleScript_WrapFree: Cmd_rapidspinfree's own Wrap branch
    // (battleScriptIngrainLeechSeedWrapOpcode.ts:495-526) -- the Rapid Spin
    // user's attacker role is never reassigned (only target/scriptingBattler
    // are, and both land on the same battler as requireMoveDefender in this
    // engine's singles-only scope), so {B_ATK_NAME_WITH_PREFIX} is the freed
    // battler and {B_DEF_NAME_WITH_PREFIX} is the wrap's original caster.
    if (actionSnapshot === null || event.payload.substitutions.length === 0) {
      throw new Error(`battle resolution ${messageId} message has no action snapshot/move substitution`);
    }
    const attacker = requireMoveAttacker(lastMoveAttacker, "got-free message");
    const defender = requireMoveDefender(lastMoveAttacker, "got-free message");
    const trappingMoveName = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_ATK_NAME_WITH_PREFIX: nameWithPrefixResolver(field, attacker),
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
      B_BUFF1: () => trappingMoveName,
    });
  }
  if (
    messageId === "STRINGID_PKMNDREAMEATEN"
    || messageId === "STRINGID_PKMNWASNTAFFECTED"
    || messageId === "STRINGID_PKMNGOTENCORE"
    || messageId === "STRINGID_TARGETCANTESCAPENOW"
  ) {
    // BattleScript_DreamEaterWorked/WasntAffected (EffectDreamEater's own
    // jumpifstatus-positive/negative branches), BattleScript_EffectEncore,
    // BattleScript_EffectMeanLook (Mean Look/Spider Web/Block share this
    // label) -- all zero-TS-reference move-effect entry scripts, so BS_TARGET
    // is still the move's own (still-current) target.
    const defender = requireMoveDefender(lastMoveAttacker, `${messageId.toLowerCase()} message`);
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
    });
  }
  if (messageId === "STRINGID_PKMNIDENTIFIED") {
    // BattleScript_EffectForesight: another zero-TS-reference move-effect
    // entry script, attacker/target both still the move's own unchanged
    // roles.
    const attacker = requireMoveAttacker(lastMoveAttacker, "identified message");
    const defender = requireMoveDefender(lastMoveAttacker, "identified message");
    return resolveBattleStringLines(messageId, {
      B_ATK_NAME_WITH_PREFIX: nameWithPrefixResolver(field, attacker),
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
    });
  }
  if (messageId === "STRINGID_PKMNTOOKAIM") {
    // BattleScript_EffectLockOn (data/battle_scripts_1.s:1286-1297,
    // EFFECT_LOCK_ON/Lock-On/Mind Reader): attackcanceler + accuracycheck +
    // setalwayshitflag (Cmd_setalwayshitflag is ported --
    // battleScriptSetalwayshitflagOpcode.ts) all run before this printstring,
    // none of which reassign gBattlerAttacker/gBattlerTarget -- same
    // zero-TS-reference-outside-AI-scoring, unchanged-roles shape as
    // STRINGID_PKMNIDENTIFIED above.
    const attacker = requireMoveAttacker(lastMoveAttacker, "took-aim message");
    const defender = requireMoveDefender(lastMoveAttacker, "took-aim message");
    return resolveBattleStringLines(messageId, {
      B_ATK_NAME_WITH_PREFIX: nameWithPrefixResolver(field, attacker),
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
    });
  }
  if (
    messageId === "STRINGID_PKMNSXINFATUATEDY"
    || messageId === "STRINGID_PKMNHURTSWITH"
    || messageId === "STRINGID_PKMNCOPIEDFOE"
  ) {
    // Cute Charm/Rough Skin (executeOnDamageAbilities, battleScriptMoveEndOpcode.ts:
    // 507-521,562-586) and Role Play (a zero-TS-reference move-effect entry
    // script) all read the ability holder off the move's own unchanged
    // target -- same battler requireMoveDefender resolves, {B_DEF_ABILITY}
    // engine-supplied via prepareMessage the same way STRINGID_PKMNRESTOREDHPUSING's
    // family already is.
    if (event.payload.substitutions.length === 0) {
      throw new Error(`battle resolution ${messageId} message has no ability substitution`);
    }
    const attacker = requireMoveAttacker(lastMoveAttacker, `${messageId.toLowerCase()} message`);
    const defender = requireMoveDefender(lastMoveAttacker, `${messageId.toLowerCase()} message`);
    const ability = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_ATK_NAME_WITH_PREFIX: nameWithPrefixResolver(field, attacker),
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
      B_DEF_ABILITY: () => ability,
    });
  }
  if (messageId === "STRINGID_PKMNKNOCKEDOFF") {
    // MOVE_EFFECT_KNOCK_OFF handler (battleScriptHitChainOpcode.ts:3198-3239):
    // effectBattler === target here (Knock Off is not an affects-user
    // effect), and neither selectorRoles.attacker/target is ever reassigned
    // -- the item is cleared from rules state before the script runs, but
    // {B_LAST_ITEM} reads the already-owned `heldItems` snapshot, which still
    // holds the pre-removal name at this same print (the typed removeitem
    // controller receipt that would advance it comes later).
    const attacker = requireMoveAttacker(lastMoveAttacker, "knocked-off message");
    const defender = requireMoveDefender(lastMoveAttacker, "knocked-off message");
    return resolveBattleStringLines(messageId, {
      B_ATK_NAME_WITH_PREFIX: nameWithPrefixResolver(field, attacker),
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
      B_LAST_ITEM: () => itemNameAtPrint(defender),
    });
  }
  if (messageId === "STRINGID_PKMNSXMADEITINEFFECTIVE") {
    // BattleScript_PrintAbilityMadeIneffective: reached by unlabeled
    // fallthrough from BattleScript_PrintBankAbilityMadeIneffective, whose own
    // `copybyte sBATTLER, sBATTLER_WITH_ABILITY` (battleScriptIngrainLeechSeed
    // WrapOpcode.ts:297-306) already writes scriptingBattler to the Insomnia/
    // Vital Spirit holder recorded by EffectYawn's own jumpifability checks --
    // the exact same scriptingBattler idiom STRINGID_PKMNSXCUREDITSYPROBLEM
    // already uses.
    if (event.payload.scriptingBattler === undefined || event.payload.substitutions.length === 0) {
      throw new Error(`battle resolution ${messageId} message has no scripting-battler/ability substitution`);
    }
    const battler = singlesBattler(event.payload.scriptingBattler, `${messageId} scripting battler`);
    const ability = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_SCR_ACTIVE_NAME_WITH_PREFIX: nameWithPrefixResolver(field, battler),
      B_SCR_ACTIVE_ABILITY: () => ability,
    });
  }
  if (
    messageId === "STRINGID_AVOIDEDDAMAGE"
    || messageId === "STRINGID_PKMNMAKESGROUNDMISS"
  ) {
    // MISS_STRING_ID_BY_TYPE[B_MSG_AVOIDED_DMG]/[B_MSG_GROUND_MISS],
    // Cmd_resultmessage -- Wonder Guard / Levitate, the same defending
    // battler checkWonderGuardAndLevitate/typecalc/typecalc2 tested
    // (battleScriptHitChainOpcode.ts:958-959,986-989,1617-1622,1672-1677,
    // 1778-1783,1818-1823). {B_DEF_ABILITY} is prepareMessage's own
    // substitution (factoryBattleScriptFullTurnDecision.ts), sourced from
    // that same target's rulesContext.battlers[target].ability.
    if (event.payload.substitutions.length === 0) {
      throw new Error(`battle resolution ${messageId} message has no ability substitution`);
    }
    const defender = requireMoveDefender(lastMoveAttacker, `${messageId.toLowerCase()} message`);
    const ability = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
      B_DEF_ABILITY: () => ability,
    });
  }
  if (
    messageId === "STRINGID_PKMNPOISONEDBY"
    || messageId === "STRINGID_PKMNBURNEDBY"
    || messageId === "STRINGID_PKMNWASPARALYZEDBY"
    || messageId === "STRINGID_PKMNFROZENBY"
    || messageId === "STRINGID_PKMNMADESLEEP"
  ) {
    // gGotPoisonedStringIds[1]/gGotBurnedStringIds[1]/gGotParalyzedStringIds[1]
    // (battle_message.c:387-390) -- Poison Point/Flame Body/Static/Effect
    // Spore's on-contact status block (battleScriptMoveEndOpcode.ts:447-608).
    // B_SCR_ACTIVE_* is the ability holder (applySetMoveEffect's
    // scriptingBattler, battleScriptHitChainOpcode.ts:2841-2848); B_EFF_* is
    // the attacker who got statused. Prefer the print-time gEffectBattler
    // snapshot, retaining the old status-controller bridge only for staged
    // receipts that predate it. ISSUES #70 batch 2 (docs/issue70-
    // stringid-reachability.md rows 4/23): gGotFrozenStringIds[1]/
    // gFellAsleepStringIds[1] share this exact template shape and the same
    // generic applySetMoveEffect(abilityEffectHitmarkerSet) dispatch tail
    // (battleScriptHitChainOpcode.ts:3410-3413) -- wired and real, but no
    // rental ability drives MOVE_EFFECT_FREEZE/SLEEP through it in vanilla
    // Gen3 (zero-incidence per the doc's own sum-check).
    if (event.payload.scriptingBattler === undefined || event.payload.substitutions.length === 0) {
      throw new Error(`battle resolution ${messageId} message has no scripting-battler/ability substitution`);
    }
    const scriptingBattler = singlesBattler(event.payload.scriptingBattler, `${messageId} scripting battler`);
    const effectBattler = event.payload.effectBattler !== undefined
      ? singlesBattler(event.payload.effectBattler, `${messageId} effect battler`)
      : pendingStatusMessageBattler;
    if (effectBattler === null) {
      throw new Error(`battle resolution ${messageId} message has no effect-battler/preceding status event`);
    }
    const ability = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_SCR_ACTIVE_NAME_WITH_PREFIX: nameWithPrefixResolver(field, scriptingBattler),
      B_SCR_ACTIVE_ABILITY: () => ability,
      B_EFF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, effectBattler),
    });
  }
  if (messageId === "STRINGID_PKMNSITEMCUREDPROBLEM") {
    // gBerryEffectStringIds[0] (battle_message.c:437-441),
    // BattleScript_BerryCureChosenStatusRet (Lum Berry/Mental Herb -- the
    // "any status" cure items; per-status berries print their own distinct
    // fixed-text STRINGIDs and never reach this template). {B_BUFF1} is
    // prepareMessage's substitution of rulesContext.battleTextBuff1Status,
    // captured pre-clear at both live call sites (battleScriptMoveEndOpcode.ts:
    // 793,811; battleEndTurnOrchestration.ts's HOLD_EFFECT_CURE_STATUS/
    // CURE_ATTRACT branches).
    if (event.payload.substitutions.length === 0) {
      throw new Error("battle resolution item-cured-problem message has no status substitution");
    }
    const scriptingBattler = event.payload.scriptingBattler !== undefined
      ? singlesBattler(event.payload.scriptingBattler, `${messageId} scripting battler`)
      : pendingHeldItemEffectBattler;
    if (scriptingBattler === null) {
      throw new Error("battle resolution item-cured-problem message has no scripting battler/preceding held-item effect");
    }
    const statusName = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_SCR_ACTIVE_NAME_WITH_PREFIX: nameWithPrefixResolver(field, scriptingBattler),
      B_LAST_ITEM: () => itemNameAtPrint(scriptingBattler),
      B_BUFF1: () => statusName,
    });
  }
  if (
    messageId === "STRINGID_PKMNSITEMRESTOREDHEALTH"
    || messageId === "STRINGID_PKMNSITEMRESTOREDHPALITTLE"
  ) {
    // BattleScript_ItemHealHP_RemoveItem / BattleScript_ItemHealHP_Ret
    // (data/battle_scripts_1.s:4356-4364,4377-4384) -- the end-turn berry
    // heal, Leftovers, and Shell Bell. The print owner is print-time
    // gBattleScripting.battler (battle_util.c:3604-3606 stamps the holder for
    // every fired ITEMEFFECT_NORMAL effect; battle_message.c:2450 reads it),
    // NOT the B_ANIM_HELD_ITEM_EFFECT receipt: Scene OFF's whole-battle
    // HITMARKER_NO_ANIMATIONS (factoryBattleStart.ts:405-407) routes
    // Cmd_playanimation into its BattleScript_Pausex20 branch
    // (battle_script_commands.c:4014-4018), so the generated route never
    // emits that animation event at all. {B_LAST_ITEM} is source's
    // gLastUsedItem (battle_util.c:3266, the holder's item read before the
    // effect switch); printstring runs BEFORE removeitem in both scripts, so
    // the tracked heldItems entry still holds the fired item at print time.
    const scriptingBattler = event.payload.scriptingBattler !== undefined
      ? singlesBattler(event.payload.scriptingBattler, `${messageId} scripting battler`)
      : pendingHeldItemEffectBattler;
    if (scriptingBattler === null) {
      throw new Error(
        `battle resolution ${messageId} message has no scripting battler/preceding held-item effect`,
      );
    }
    return resolveBattleStringLines(messageId, {
      B_SCR_ACTIVE_NAME_WITH_PREFIX: nameWithPrefixResolver(field, scriptingBattler),
      B_LAST_ITEM: () => itemNameAtPrint(scriptingBattler),
    });
  }
  if (messageId === "STRINGID_PKMNENDUREDHIT") {
    // classifyResultMessage's MOVE_RESULT_FOE_ENDURED case
    // (battleScriptHitChainOpcode.ts:2611-2612) -- an Endure carrier takes a
    // hit that would otherwise KO it.
    const defender = requireMoveDefender(lastMoveAttacker, "endured-hit message");
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
    });
  }
  if (messageId === "STRINGID_SUBSTITUTEDAMAGED") {
    // Cmd_healthbarupdate direct literal (battleScriptHitChainOpcode.ts:2354)
    // -- any damaging hit landing on a battler with an active Substitute.
    const defender = requireMoveDefender(lastMoveAttacker, "substitute-damaged message");
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
    });
  }
  if (
    messageId === "STRINGID_PKMNRAISEDDEF"
    || messageId === "STRINGID_PKMNRAISEDSPDEF"
    || messageId === "STRINGID_PKMNCOVEREDBYVEIL"
    || messageId === "STRINGID_PKMNRAISEDDEFALITTLE"
    || messageId === "STRINGID_PKMNRAISEDSPDEFALITTLE"
  ) {
    // createSetSideStatusHandler's REFLECT_CONFIG/LIGHTSCREEN_CONFIG/
    // SAFEGUARD_CONFIG success choosers (battleScriptSetSideStatusOpcode.ts).
    // {B_ATK_PREFIX2} is the literal "Ally"/"Foe" side label (battle_message.c:
    // 2637-2641, sText_AllyPkmnPrefix2/sText_FoePkmnPrefix3), not a nicknamed
    // battler -- the attacking side that cast Reflect/Light Screen/Safeguard.
    // {B_CURRENT_MOVE} is gMoveNames[gBattleMsgDataPtr->currentMove]
    // (battle_message.c:2453-2456), the frozen action snapshot's own move.
    // ISSUES #70 batch 2 (docs/issue70-stringid-reachability.md rows 35/37):
    // gReflectLightScreenSafeguardStringIds[2]/[4] (the doubles-only "a
    // little" choosers) share this exact template shape; structurally
    // unreachable in this engine's singles-only scope
    // (battleScriptSetSideStatusOpcode.ts:14-19's own header comment).
    if (lastMoveAttacker === null || actionSnapshot === null) {
      throw new Error(`battle resolution ${messageId} message has no preceding used-move action snapshot`);
    }
    const prefix2 = lastMoveAttacker === 0 ? "Ally" : "Foe";
    return resolveBattleStringLines(messageId, {
      B_ATK_PREFIX2: () => prefix2,
      B_CURRENT_MOVE: () => resolveMoveName(actionSnapshot.currentMove),
    });
  }
  if (messageId === "STRINGID_PKMNSHROUDEDINMIST") {
    // MIST_CONFIG's own successChooser (B_MSG_SET_MIST), the same
    // createSetSideStatusHandler family as Reflect/Light Screen/Safeguard
    // above, but gText_PkmnShroudedInMist (battle_message.c:151) has no
    // {B_CURRENT_MOVE} placeholder -- Mist's own name is implied.
    if (lastMoveAttacker === null) {
      throw new Error(`battle resolution ${messageId} message has no preceding used-move event`);
    }
    const prefix2 = lastMoveAttacker === 0 ? "Ally" : "Foe";
    return resolveBattleStringLines(messageId, {
      B_ATK_PREFIX2: () => prefix2,
    });
  }
  if (messageId === "STRINGID_PKMNCHOSEXASDESTINY") {
    // gFutureMoveUsedStringIds[1], battleScriptTrysetfutureattackOpcode.ts:
    // 129-165 -- multistringChooser=1 iff currentMove === MOVE_DOOM_DESIRE,
    // never a legal Factory L50 rental move (Jirachi-exclusive).
    if (lastMoveAttacker === null || actionSnapshot === null) {
      throw new Error(`battle resolution ${messageId} message has no preceding used-move action snapshot`);
    }
    return resolveBattleStringLines(messageId, {
      B_ATK_NAME_WITH_PREFIX: nameWithPrefixResolver(field, lastMoveAttacker),
      B_CURRENT_MOVE: () => resolveMoveName(actionSnapshot.currentMove),
    });
  }
  if (
    messageId === "STRINGID_PKMNSQUEEZEDBYBIND"
    || messageId === "STRINGID_PKMNWRAPPEDBY"
    || messageId === "STRINGID_PKMNTRAPPEDINVORTEX"
    || messageId === "STRINGID_PKMNCLAMPED"
    || messageId === "STRINGID_PKMNTRAPPEDBYSANDTOMB"
  ) {
    // gWrappedStringIds, applyWrapMoveEffect (battleScriptHitChainOpcode.ts:
    // 3692-3727) -- indexed by the move's own position in TRAPPING_MOVES
    // (Bind/Wrap/Fire Spin/Clamp/Whirlpool/Sand Tomb; Fire Spin and
    // Whirlpool share idx2's text, matching vanilla gWrappedStringIds).
    const attacker = requireMoveAttacker(lastMoveAttacker, `${messageId.toLowerCase()} message`);
    const defender = requireMoveDefender(lastMoveAttacker, `${messageId.toLowerCase()} message`);
    return resolveBattleStringLines(messageId, {
      B_ATK_NAME_WITH_PREFIX: nameWithPrefixResolver(field, attacker),
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
    });
  }
  if (messageId === "STRINGID_PKMNHURTBY") {
    // BattleScript_WrapTurnDmg (reference/pokeemerald/data/battle_scripts_1.s:
    // 3829-3833), fired from ENDTURN_WRAP (battle_util.c:1592-1621,
    // runWrapTick/WRAP_TURN_DMG_LABEL, battleEndTurnOrchestration.ts) -- the
    // trap's own recurring damage tick, reachable the same turn a wrap-family
    // move (Bind/Wrap/Fire Spin/Clamp/Whirlpool/Sand Tomb) first lands.
    // BS_ATTACKER is reassigned to the trapped battler itself for this tick
    // (battle_util.c:1471, enterTickBattlerContext), not the last move's real
    // attacker, so this reads the print-time action snapshot rather than
    // lastMoveAttacker. {B_BUFF1} is the trapping move's own name --
    // prepareMessage's own battlers[...].wrappedMove substitution
    // (factoryBattleScriptFullTurnDecision.ts).
    if (actionSnapshot === null || event.payload.substitutions.length === 0) {
      throw new Error(`battle resolution ${messageId} message has no preceding action snapshot/substitution`);
    }
    const battler = singlesBattler(actionSnapshot.attacker, `${messageId.toLowerCase()} action snapshot`);
    const trappingMoveName = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_ATK_NAME_WITH_PREFIX: nameWithPrefixResolver(field, battler),
      B_BUFF1: () => trappingMoveName,
    });
  }
  if (
    messageId === "STRINGID_PKMNEVADEDATTACK"
    || messageId === "STRINGID_PKMNSEEDED"
  ) {
    // gLeechSeedStringIds[1]/[0], Cmd_setseeded
    // (battleScriptIngrainLeechSeedWrapOpcode.ts:87-120) -- Leech Seed
    // missing (already-seeded/accuracy-missed) or landing.
    const defender = requireMoveDefender(lastMoveAttacker, `${messageId.toLowerCase()} message`);
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
    });
  }
  if (
    messageId === "STRINGID_PKMNOBTAINEDX"
    || messageId === "STRINGID_PKMNOBTAINEDX2"
    || messageId === "STRINGID_PKMNOBTAINEDXYOBTAINEDZ"
  ) {
    // gItemSwapStringIds, Cmd_tryswapitems (battleScriptTryswapitemsOpcode.ts:
    // 119-215, Trick) -- {B_BUFF1}/{B_BUFF2} are prepareMessage's own
    // battleTextBuff1Item/battleTextBuff2Item substitutions (already wired).
    if (event.payload.substitutions.length === 0) {
      throw new Error(`battle resolution ${messageId} message has no item substitution`);
    }
    const attacker = requireMoveAttacker(lastMoveAttacker, `${messageId.toLowerCase()} message`);
    const defender = requireMoveDefender(lastMoveAttacker, `${messageId.toLowerCase()} message`);
    const buff1 = event.payload.substitutions[0]!;
    const buff2 = messageId === "STRINGID_PKMNOBTAINEDXYOBTAINEDZ"
      ? event.payload.substitutions[1]!
      : event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_ATK_NAME_WITH_PREFIX: nameWithPrefixResolver(field, attacker),
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
      B_BUFF1: () => buff1,
      B_BUFF2: () => buff2,
    });
  }
  if (messageId === "STRINGID_PKMNUNAFFECTED") {
    // gKOFailedStringIds[1], Cmd_tryKO (battleScriptTryKOOpcode.ts:170-175) --
    // B_MSG_KO_UNAFFECTED iff targetLevel > attackerLevel, never true in this
    // engine's mirror-level L50 singles scope.
    const defender = requireMoveDefender(lastMoveAttacker, "unaffected message");
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
    });
  }
  if (
    messageId === "STRINGID_PKMNRAISEDFIREPOWERWITH"
    || messageId === "STRINGID_PKMNSXMADEYINEFFECTIVE"
  ) {
    // gFlashFireStringIds, advancePastAccuracyCheck
    // (battleScriptHitChainOpcode.ts:908-925) -- first activation vs an
    // already-boosted re-activation. {B_DEF_ABILITY} is prepareMessage's own
    // substitution, sourced from that same target's rulesContext.battlers[
    // target].ability (same shape as AVOIDEDDAMAGE/PKMNMAKESGROUNDMISS above).
    if (event.payload.substitutions.length === 0) {
      throw new Error(`battle resolution ${messageId} message has no ability substitution`);
    }
    const defender = requireMoveDefender(lastMoveAttacker, `${messageId.toLowerCase()} message`);
    const ability = event.payload.substitutions[0]!;
    const resolvers: Record<string, () => string> = {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
      B_DEF_ABILITY: () => ability,
    };
    if (messageId === "STRINGID_PKMNSXMADEYINEFFECTIVE") {
      if (actionSnapshot === null) {
        throw new Error(`battle resolution ${messageId} message has no preceding used-move action snapshot`);
      }
      resolvers.B_CURRENT_MOVE = () => resolveMoveName(actionSnapshot.currentMove);
    }
    return resolveBattleStringLines(messageId, resolvers);
  }
  if (messageId === "STRINGID_HITXTIMES") {
    // BattleScript_MultiHitPrintStrings's printstring, real script data
    // right after `copyarray gBattleTextBuff1, sMULTIHIT_STRING, 6`
    // (battleScriptIngrainLeechSeedWrapOpcode.ts:308-323). {B_BUFF1} is
    // prepareMessage's substitution of rulesContext.multiHitStringCounter,
    // the multi-hit family's own hits-landed counter.
    if (event.payload.substitutions.length === 0) {
      throw new Error("battle resolution hit-x-times message has no hit-count substitution");
    }
    const hitCount = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_BUFF1: () => hitCount,
    });
  }
  // ISSUES #70 batch 3 (docs/issue70-stringid-reachability.md rows 6-14,
  // 21-22, 40): the ability-prevention family, the Uproar family, Stockpile/
  // Swallow, and Transform.
  if (
    messageId === "STRINGID_PKMNPREVENTSPOISONINGWITH"
    || messageId === "STRINGID_PKMNSXPREVENTSBURNS"
    || messageId === "STRINGID_PKMNPREVENTSPARALYSISWITH"
  ) {
    // gPSNPreventionStringIds[0]/gBRNPreventionStringIds[0]/
    // gPRLZPreventionStringIds[0] (battle_message.c:391-405) -- the
    // direct-status-move context (Toxic/Will-O-Wisp/Thunder Wave-family vs
    // Immunity/Water Veil/Limber), reached via BattleScript_ImmunityProtected/
    // WaterVeilPrevents/LimberProtected's own `copybyte gEffectBattler,
    // gBattlerTarget` (battle_scripts_1.s:715,1035,2191), already ported as
    // Cmd_copyarray's gEffectBattler<-gBattlerTarget tuple
    // (battleScriptIngrainLeechSeedWrapOpcode.ts:277-290). Both template
    // variants ({B_DEF_ABILITY} for PSN/PRLZ, {B_EFF_ABILITY} for BRN) name
    // the same battler here, since this context never swaps effectBattler
    // away from the real move's target.
    if (event.payload.effectBattler === undefined || event.payload.substitutions.length === 0) {
      throw new Error(`battle resolution ${messageId} message has no effect-battler/ability substitution`);
    }
    const effectBattler = singlesBattler(event.payload.effectBattler, `${messageId} effect battler`);
    const ability = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_EFF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, effectBattler),
      B_DEF_ABILITY: () => ability,
      B_EFF_ABILITY: () => ability,
    });
  }
  if (messageId === "STRINGID_PKMNSXPREVENTSYSZ") {
    // idx1 of all three prevention tables (battle_message.c:391-405) -- only
    // reachable via Synchronize's own seteffectprimary re-application
    // (executeSynchronize, battleScriptMoveEndOpcode.ts), which sets
    // HITMARKER_STATUS_ABILITY_EFFECT before applySetMoveEffect runs.
    // {B_ATK_NAME_WITH_PREFIX}/{B_DEF_NAME_WITH_PREFIX} are the real, fixed
    // attacker/target (unaffected by Synchronize's own effectBattler/
    // scriptingBattler swap) -- lastMoveAttacker already tracks them.
    if (event.payload.substitutions.length < 2) {
      throw new Error(`battle resolution ${messageId} message has no ability substitutions`);
    }
    const attacker = requireMoveAttacker(lastMoveAttacker, "prevents-ability message");
    const defender = requireMoveDefender(lastMoveAttacker, "prevents-ability message");
    const attackerAbility = event.payload.substitutions[0]!;
    const defenderAbility = event.payload.substitutions[1]!;
    return resolveBattleStringLines(messageId, {
      B_ATK_NAME_WITH_PREFIX: nameWithPrefixResolver(field, attacker),
      B_ATK_ABILITY: () => attackerAbility,
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
      B_DEF_ABILITY: () => defenderAbility,
    });
  }
  if (messageId === "STRINGID_PKMNSXHADNOEFFECTONY") {
    // idx2 of all three prevention tables -- same Synchronize-only
    // reachability as above, but the type-immune (not ability-block) tail:
    // {B_SCR_ACTIVE_*} is the ability holder (scriptingBattler, always
    // Synchronize in practice), {B_EFF_NAME_WITH_PREFIX} is the type-immune
    // battler (effectBattler).
    if (
      event.payload.scriptingBattler === undefined
      || event.payload.effectBattler === undefined
      || event.payload.substitutions.length === 0
    ) {
      throw new Error(`battle resolution ${messageId} message has no scripting/effect-battler or ability substitution`);
    }
    const scriptingBattler = singlesBattler(event.payload.scriptingBattler, `${messageId} scripting battler`);
    const effectBattler = singlesBattler(event.payload.effectBattler, `${messageId} effect battler`);
    const ability = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_SCR_ACTIVE_NAME_WITH_PREFIX: nameWithPrefixResolver(field, scriptingBattler),
      B_SCR_ACTIVE_ABILITY: () => ability,
      B_EFF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, effectBattler),
    });
  }
  if (
    messageId === "STRINGID_PKMNCANTSLEEPINUPROAR2"
    || messageId === "STRINGID_UPROARKEPTPKMNAWAKE"
  ) {
    // gUproarAwakeStringIds[0]/[1] (battle_message.c:426-431),
    // createJumpifcantmakeasleepOpcodeHandler -- both choosers only differ in
    // wording on whose Uproar it is; the displayed battler is always the
    // sleep move's own real target either way.
    const target = requireMoveDefender(lastMoveAttacker, `${messageId.toLowerCase()} message`);
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, target),
    });
  }
  if (messageId === "STRINGID_PKMNSTAYEDAWAKEUSING") {
    // gUproarAwakeStringIds[2] -- the Insomnia/Vital Spirit branch,
    // independent of any Uproar carrier.
    if (event.payload.substitutions.length === 0) {
      throw new Error(`battle resolution ${messageId} message has no ability substitution`);
    }
    const target = requireMoveDefender(lastMoveAttacker, "stayed-awake message");
    const ability = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, target),
      B_DEF_ABILITY: () => ability,
    });
  }
  if (messageId === "STRINGID_USINGITEMSTATOFPKMNROSE") {
    // gStatUpStringIds[4] (battle_message.c:1006-1015), BattleScript_
    // BerryStatRaiseDoStatUp -- the same statbuffchange/BattleScript_StatUp
    // mechanism as ATTACKERSSTATROSE/DEFENDERSSTATROSE below, just a
    // different chooser index; {B_BUFF1}/{B_BUFF2} reuse that same
    // lastStatChange tracking. {B_SCR_ACTIVE_NAME_WITH_PREFIX}/{B_LAST_ITEM}
    // are the berry holder (scriptingBattler, battleEndTurnOrchestration.ts's
    // STAT_UP_BERRIES tick).
    if (event.payload.scriptingBattler === undefined || !lastStatChange) {
      throw new Error(`battle resolution ${messageId} message has no scripting-battler/stat event`);
    }
    const scriptingBattler = singlesBattler(event.payload.scriptingBattler, `${messageId} scripting battler`);
    const statName = STAT_DISPLAY_NAME[lastStatChange.stat];
    if (statName === undefined) {
      throw new Error(`battle resolution ${messageId} message has unknown stat ${lastStatChange.stat}`);
    }
    return resolveBattleStringLines(messageId, {
      B_LAST_ITEM: () => itemNameAtPrint(scriptingBattler),
      B_SCR_ACTIVE_NAME_WITH_PREFIX: nameWithPrefixResolver(field, scriptingBattler),
      B_BUFF1: () => statName,
      B_BUFF2: () => (lastStatChange.requestedMagnitude === 2 ? "sharply rose!" : "rose!"),
    });
  }
  if (messageId === "STRINGID_PKMNSTOCKPILED") {
    // gStockpileUsedStringIds[0] (battle_message.c:341-345),
    // stockpileHandler -- {B_BUFF1} is the post-increment stockpile counter
    // (rulesContext.battleTextBuff1ByteNumber), the same shape as HITXTIMES.
    if (event.payload.substitutions.length === 0) {
      throw new Error(`battle resolution ${messageId} message has no stockpile-count substitution`);
    }
    const attacker = requireMoveAttacker(lastMoveAttacker, "stockpiled message");
    const count = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_ATK_NAME_WITH_PREFIX: nameWithPrefixResolver(field, attacker),
      B_BUFF1: () => count,
    });
  }
  if (messageId === "STRINGID_PKMNHPFULL") {
    // gSwallowFailStringIds[1] (battle_message.c:351-355) -- Swallow at full
    // HP self-targets (stockpileToHpHealHandler reassigns
    // selectorRoles.target to the attacker itself), so {B_DEF_NAME_WITH_PREFIX}
    // is the attacker, not the generic opposite-singles-battler defender.
    const attacker = requireMoveAttacker(lastMoveAttacker, "hp-full message");
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, attacker),
    });
  }
  if (messageId === "STRINGID_PKMNTRANSFORMEDINTO") {
    // gTransformUsedStringIds[0] (battle_message.c:331-335) -- {B_BUFF1} is
    // the species Transform just copied (rulesContext.battleTextBuff1Species).
    if (event.payload.substitutions.length === 0) {
      throw new Error(`battle resolution ${messageId} message has no species substitution`);
    }
    const attacker = requireMoveAttacker(lastMoveAttacker, "transformed-into message");
    const speciesName = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_ATK_NAME_WITH_PREFIX: nameWithPrefixResolver(field, attacker),
      B_BUFF1: () => speciesName,
    });
  }
  if (
    messageId === "STRINGID_DEFENDERSSTATROSE"
    || messageId === "STRINGID_DEFENDERSSTATFELL"
  ) {
    if (!lastStatChange) {
      throw new Error(
        "battle resolution stat-change message has no preceding stat event",
      );
    }
    const battler = singlesBattler(lastStatChange.battler, "stat-fell message");
    const displayed = fieldBattler(field, battler);
    // ChangeStatBuffs's {B_BUFF2} "sharply"/"harshly" selection reads the
    // pre-clamp requested magnitude, not the post-clamp from/to delta
    // (battle_script_commands.c:7038,7061; docs/issue66b-preclamp-magnitude-verdict.md).
    const magnitude = lastStatChange.requestedMagnitude;
    const rose = messageId === "STRINGID_DEFENDERSSTATROSE";
    // {B_BUFF1} is ChangeStatBuffs's own PREPARE_STAT_BUFFER(gBattleTextBuff1,
    // statId) (battle_script_commands.c:6958), which copies gStatNamesTable
    // ("ATTACK" etc, not lastStatChange.stat's lowercase-always enum string) --
    // oracle-confirmed pixel mismatch, docs/issue66b-stat-name-capitalization-verdict.md.
    const statName = STAT_DISPLAY_NAME[lastStatChange.stat];
    if (statName === undefined) {
      throw new Error(`battle resolution stat-change message has unknown stat ${lastStatChange.stat}`);
    }
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: () => resolveBattleNameWithPrefix({
        side: battler === 0 ? "player" : "opponent",
        isTrainerBattle: true,
        nickname: displayed.name,
      }),
      B_BUFF1: () => statName,
      B_BUFF2: () =>
        rose
          ? magnitude === 2 ? "sharply rose!" : "rose!"
          : magnitude === 2 ? "harshly fell!" : "fell!",
    });
  }
  if (
    messageId === "STRINGID_ATTACKERSSTATROSE"
    || messageId === "STRINGID_ATTACKERSSTATFELL"
  ) {
    if (!lastStatChange) {
      throw new Error(
        "battle resolution stat-change message has no preceding stat event",
      );
    }
    const battler = singlesBattler(lastStatChange.battler, "stat-fell message");
    const displayed = fieldBattler(field, battler);
    const magnitude = lastStatChange.requestedMagnitude;
    const rose = messageId === "STRINGID_ATTACKERSSTATROSE";
    const statName = STAT_DISPLAY_NAME[lastStatChange.stat];
    if (statName === undefined) {
      throw new Error(`battle resolution stat-change message has unknown stat ${lastStatChange.stat}`);
    }
    return resolveBattleStringLines(messageId, {
      B_ATK_NAME_WITH_PREFIX: () => resolveBattleNameWithPrefix({
        side: battler === 0 ? "player" : "opponent",
        isTrainerBattle: true,
        nickname: displayed.name,
      }),
      B_BUFF1: () => statName,
      B_BUFF2: () =>
        rose
          ? magnitude === 2 ? "sharply rose!" : "rose!"
          : magnitude === 2 ? "harshly fell!" : "fell!",
    });
  }
  if (
    messageId === "STRINGID_STATSWONTINCREASE"
    || messageId === "STRINGID_STATSWONTDECREASE"
  ) {
    if (!lastStatChange) {
      throw new Error(
        "battle resolution stat-change message has no preceding stat event",
      );
    }
    const battler = singlesBattler(lastStatChange.battler, "stat-wont-change message");
    const displayed = fieldBattler(field, battler);
    const nameWithPrefix = () => resolveBattleNameWithPrefix({
      side: battler === 0 ? "player" : "opponent",
      isTrainerBattle: true,
      nickname: displayed.name,
    });
    const statName = STAT_DISPLAY_NAME[lastStatChange.stat];
    if (statName === undefined) {
      throw new Error(`battle resolution stat-wont-change message has unknown stat ${lastStatChange.stat}`);
    }
    if (messageId === "STRINGID_STATSWONTINCREASE") {
      return resolveBattleStringLines(messageId, {
        B_ATK_NAME_WITH_PREFIX: nameWithPrefix,
        B_BUFF1: () => statName,
      });
    }
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefix,
      B_BUFF1: () => statName,
    });
  }
  if (messageId === "STRINGID_TARGETFAINTED") {
    if (lastFaintBattler === null) {
      throw new Error("battle resolution target-fainted message has no faint event");
    }
    const displayed = fieldBattler(field, lastFaintBattler);
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: () => resolveBattleNameWithPrefix({
        side: lastFaintBattler === 0 ? "player" : "opponent",
        isTrainerBattle: true,
        nickname: displayed.name,
      }),
    });
  }
  if (messageId === "STRINGID_ATTACKERFAINTED") {
    if (lastFaintBattler === null) {
      throw new Error("battle resolution attacker-fainted message has no faint event");
    }
    const displayed = fieldBattler(field, lastFaintBattler);
    return resolveBattleStringLines(messageId, {
      B_ATK_NAME_WITH_PREFIX: () => resolveBattleNameWithPrefix({
        side: lastFaintBattler === 0 ? "player" : "opponent",
        isTrainerBattle: true,
        nickname: displayed.name,
      }),
    });
  }
  if (messageId === "STRINGID_SWITCHINMON") {
    if (switchInBattler === null || switchInIncoming === null) {
      throw new Error(
        "battle resolution switch-in message has no preceding switch/post-switch field",
      );
    }
    const incoming = switchInIncoming;
    if (switchInBattler === 0) {
      // pic9: `hpthresholds` before the print scales the OPPOSING battler's HP at that moment (it used to be "Go!" always).
      const lines = [
        [`Go! ${incoming.name}!`],
        [`Do it! ${incoming.name}!`],
        [`Go for it, ${incoming.name}!`],
        ["Your foe’s weak!", `Get ’em, ${incoming.name}!`],
      ] as const;
      return Object.freeze([...lines[switchInMonHpScale(opposingHp.hp, opposingHp.maxHP)]]);
    }
    if (opponentTrainer === null) {
      throw new Error(
        "battle resolution opponent switch-in message requires a frozen trainer-name substitution",
      );
    }
    return Object.freeze([
      `${opponentTrainer.className} ${opponentTrainer.name} sent`,
      `out ${incoming.name}!`,
    ]);
  }
  // ISSUES #70's STRINGID_INTROSENDOUT extractor gap: ids 0/1/2/5 sit below
  // the extracted table's own scoped range (src/data/battleIntroStrings.ts's
  // own header), so they read that hand-mapped table instead of
  // resolveBattleStringLines, the same way STRINGID_SWITCHINMON (id 3, just
  // above) hand-builds its own lines. No engine path emits any of these 4
  // ids yet (ISSUES #71 owns the live send-out seam); this is resolver
  // completeness only, so a future emitter resolves instead of crashing.
  if (messageId === "STRINGID_INTROMSG") {
    if (opponentTrainer === null) {
      throw new Error(
        "battle resolution intro message requires a frozen trainer-name substitution",
      );
    }
    return resolveIntroStringEntry(
      findIntroStringEntry(0, "sText_Trainer1WantsToBattle"),
      {
        B_TRAINER1_CLASS: () => opponentTrainer.className,
        B_TRAINER1_NAME: () => opponentTrainer.name,
      },
    );
  }
  if (messageId === "STRINGID_INTROSENDOUT") {
    if (event.payload.introBattler === undefined) {
      throw new Error("battle resolution intro-sendout message has no intro battler");
    }
    const battler = singlesBattler(event.payload.introBattler, "intro-sendout message");
    if (battler === 0) {
      return resolveIntroStringEntry(findIntroStringEntry(1, "sText_GoPkmn"), {
        B_PLAYER_MON1_NAME: () => fieldBattler(field, 0).name,
      });
    }
    if (opponentTrainer === null) {
      throw new Error(
        "battle resolution opponent intro-sendout message requires a frozen trainer-name substitution",
      );
    }
    return resolveIntroStringEntry(findIntroStringEntry(1, "sText_Trainer1SentOutPkmn"), {
      B_TRAINER1_CLASS: () => opponentTrainer.className,
      B_TRAINER1_NAME: () => opponentTrainer.name,
      B_OPPONENT_MON1_NAME: () => fieldBattler(field, 1).name,
    });
  }
  if (messageId === "STRINGID_RETURNMON") {
    if (event.payload.introBattler === undefined) {
      throw new Error("battle resolution return-mon message has no intro battler");
    }
    const battler = singlesBattler(event.payload.introBattler, "return-mon message");
    const returning = fieldBattler(field, battler);
    if (battler === 0) {
      const hpScale = event.payload.introHpScale;
      if (hpScale === undefined) {
        throw new Error("battle resolution player return-mon message has no hp scale");
      }
      const cSymbolByHpScale: Readonly<Record<0 | 1 | 2 | 3, string>> = {
        0: "sText_PkmnThatsEnough",
        1: "sText_PkmnComeBack",
        2: "sText_PkmnOkComeBack",
        3: "sText_PkmnGoodComeBack",
      };
      return resolveIntroStringEntry(findIntroStringEntry(2, cSymbolByHpScale[hpScale]), {
        B_BUFF1: () => returning.name,
      });
    }
    if (opponentTrainer === null) {
      throw new Error(
        "battle resolution opponent return-mon message requires a frozen trainer-name substitution",
      );
    }
    return resolveIntroStringEntry(findIntroStringEntry(2, "sText_Trainer1WithdrewPkmn"), {
      B_TRAINER1_CLASS: () => opponentTrainer.className,
      B_TRAINER1_NAME: () => opponentTrainer.name,
      B_BUFF1: () => returning.name,
    });
  }
  if (messageId === "STRINGID_BATTLEEND") {
    if (event.payload.introOutcome === undefined) {
      throw new Error("battle resolution battle-end message has no outcome");
    }
    if (opponentTrainer === null) {
      throw new Error(
        "battle resolution battle-end message requires a frozen trainer-name substitution",
      );
    }
    const cSymbolByOutcome: Readonly<Record<BattleOutcome, string>> = {
      "player-win": "sText_PlayerDefeatedLinkTrainer",
      "trainer-win": "sText_PlayerLostAgainstLinkTrainer",
      draw: "sText_PlayerBattledToDrawLinkTrainer",
    };
    return resolveIntroStringEntry(
      findIntroStringEntry(5, cSymbolByOutcome[event.payload.introOutcome]),
      { B_LINK_OPPONENT1_NAME: () => opponentTrainer.name },
    );
  }
  // Terminal-seam increment (ii) (docs/terminal-seam-round-flow-scout.md §3,
  // ISSUES #72's Taunt-pair idiom extended to the win-side terminal ids):
  // BattleScript_FrontierTrainerBattleWon's own two printstrings, reachable
  // only now that increment (i) resumes the interpreter past checkteamslost's
  // end2 into that script.
  if (messageId === "STRINGID_PLAYERDEFEATEDTRAINER1") {
    // data/battle_scripts_1.s:3029-3030 -- {B_TRAINER1_CLASS}/{B_TRAINER1_NAME}
    // are the plain per-round opponent identity, same idiom as
    // STRINGID_INTROMSG/STRINGID_SWITCHINMON above.
    if (opponentTrainer === null) {
      throw new Error(
        "battle resolution player-defeated-trainer message requires a frozen trainer-name substitution",
      );
    }
    return resolveBattleStringLines(messageId, {
      B_TRAINER1_CLASS: () => opponentTrainer.className,
      B_TRAINER1_NAME: () => opponentTrainer.name,
    });
  }
  if (messageId === "STRINGID_TRAINER1LOSETEXT") {
    // data/battle_scripts_1.s:3035-3038 -- unlike every other id in this
    // file, the extracted template is a single bare {B_TRAINER1_LOSE_TEXT}
    // placeholder with no line-break segment of its own: the source's line
    // split lives entirely inside CopyFrontierTrainerText's Easy-Chat-word
    // buffer, already formatted into its fixed 2-line shape by
    // factoryTrainerPresentationForOpponent (formatFactoryEasyChatSpeech).
    // So this hand-builds the 2-line result directly, the same shape
    // STRINGID_SWITCHINMON's opponent branch uses above, rather than routing
    // through resolveBattleStringLines (which only knows how to split on the
    // template's own line-break segments).
    if (opponentTrainer === null) {
      throw new Error(
        "battle resolution trainer-lose-text message requires a frozen trainer-name substitution",
      );
    }
    return opponentTrainer.speechLose;
  }
  if (messageId === "STRINGID_TRAINER1WINTEXT") {
    // data/battle_scripts_1.s:2968 (BattleScript_LocalBattleLostPrintTrainersWinText)
    // -- the LOSS-side mirror of STRINGID_TRAINER1LOSETEXT just above: same
    // bare {B_TRAINER1_WIN_TEXT} placeholder with no line-break segment of
    // its own, same CopyFrontierTrainerText Easy-Chat-word buffer, just the
    // opposite per-trainer speech field (speechWin instead of speechLose).
    // docs/terminal-seam-loss-path-ground-truth.md §2(b): DESTIN's speechWin
    // ("I AM ABOUT TO OVERHEAT") pixel-confirmed against this exact field.
    if (opponentTrainer === null || opponentTrainer.speechWin === undefined) {
      throw new Error(
        "battle resolution trainer-win-text message requires a frozen trainer-name substitution",
      );
    }
    return opponentTrainer.speechWin;
  }
  // ISSUES #72 batch 6 (docs/issue72-reachability-triage.md): the plain-idiom
  // tail continued from STRINGID_PKMNSXCUREDYPROBLEM.
  if (messageId === "STRINGID_PKMNWISHCAMETRUE") {
    // BattleScript_WishComesTrue/WishButFullHp: Cmd_trywish's heal-effect state
    // PREPARE_MON_NICK_WITH_PREFIX_BUFFERs gWishFutureKnock.wishMonId[target]
    // into {B_BUFF1} (battle_script_commands.c:9309): the party member that
    // made the wish, with the slot's side prefix -- not the battler now in the
    // slot (msg2: fcm1 s89-on-wc battle 9 "Foe ILLUMISE's WISH" with DRAGONAIR
    // in). Resolved by prepareMessage from rules.party, like Beat Up's member.
    if (event.payload.substitutions.length === 0) {
      throw new Error(`battle resolution ${messageId} message has no wisher substitution`);
    }
    const wisherName = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_BUFF1: () => wisherName,
    });
  }
  if (messageId === "STRINGID_PKMNUSEDSAFEGUARD") {
    // BattleScript_SafeguardProtected/TeeterDanceSafeguardProtected: the
    // jumpifsideaffecting check reads BS_TARGET without reassigning it -- the
    // move's own (still-current) target, same plain shape
    // STRINGID_TARGETCANTESCAPENOW already uses.
    const defender = requireMoveDefender(lastMoveAttacker, "used-safeguard message");
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
    });
  }
  if (messageId === "STRINGID_PKMNSXRESTOREDHPALITTLE2") {
    // BattleScript_RainDishActivates: runAbilitiesTick's own Rain Dish branch
    // never reassigns scriptingBattler (unlike Shed Skin/Speed Boost) --
    // {B_ATK_NAME_WITH_PREFIX}/{B_ATK_ABILITY} read gBattlerAttacker, set
    // generically by enterTickBattlerContext for every end-turn tick
    // (battle_util.c:2604's own unconditional gBattlerAttacker = battler).
    if (actionSnapshot === null || event.payload.substitutions.length === 0) {
      throw new Error(`battle resolution ${messageId} message has no action snapshot/ability substitution`);
    }
    const battler = singlesBattler(actionSnapshot.attacker, `${messageId} action snapshot`);
    const ability = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_ATK_NAME_WITH_PREFIX: nameWithPrefixResolver(field, battler),
      B_ATK_ABILITY: () => ability,
    });
  }
  if (messageId === "STRINGID_PKMNMOVEISDISABLED") {
    // BattleScript_MoveUsedIsDisabled: same {B_ACTIVE_NAME_WITH_PREFIX}/
    // {B_CURRENT_MOVE} shape STRINGID_PKMNCANTUSEMOVETAUNT already uses -- the
    // attack-canceler's own handoff (battleScriptActionAdmission.ts:2192) is
    // wired the same Taunt/Imprison idiom.
    if (actionSnapshot === null) {
      throw new Error(`battle resolution ${messageId} message has no preceding action snapshot`);
    }
    const battler = singlesBattler(actionSnapshot.attacker, `${messageId} action snapshot`);
    return resolveBattleStringLines(messageId, {
      B_ACTIVE_NAME_WITH_PREFIX: nameWithPrefixResolver(field, battler),
      B_CURRENT_MOVE: () => resolveMoveName(actionSnapshot.currentMove),
    });
  }
  if (messageId === "STRINGID_PKMNMOVEWASDISABLED") {
    // BattleScript_EffectDisable: disablelastusedattack and this printstring
    // run back-to-back with no role change in between
    // (data/battle_scripts_1.s:1183-1193) -- BS_TARGET is still the move's
    // own (still-current) defender, whose own disabledMove field
    // Cmd_disablelastusedattack just wrote.
    if (event.payload.substitutions.length === 0) {
      throw new Error(`battle resolution ${messageId} message has no move substitution`);
    }
    const defender = requireMoveDefender(lastMoveAttacker, "move-was-disabled message");
    const moveName = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
      B_BUFF1: () => moveName,
    });
  }
  if (messageId === "STRINGID_PKMNPERISHCOUNTFELL") {
    // BattleScript_PerishSongCountGoesDown/PerishSongTakesLife share this
    // printstring (data/battle_scripts_1.s:3438-3450); runPerishSongAfterFutureAttacks
    // freezes selectorRoles.attacker to the counting battler and stamps the
    // pre-decrement count into battleTextBuff1ByteNumber (battle_util.c:1846's
    // own PREPARE_BYTE_NUMBER_BUFFER call, captured before the decrement).
    if (actionSnapshot === null || event.payload.substitutions.length === 0) {
      throw new Error(`battle resolution ${messageId} message has no action snapshot/count substitution`);
    }
    const battler = singlesBattler(actionSnapshot.attacker, `${messageId} action snapshot`);
    const count = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_ATK_NAME_WITH_PREFIX: nameWithPrefixResolver(field, battler),
      B_BUFF1: () => count,
    });
  }
  if (messageId === "STRINGID_PKMNMOVEBOUNCED") {
    // BattleScript_MagicCoatBounce: the Magic Coat attack-canceler handoff
    // never reassigns attacker/target (battleScriptMagicCoat.ts:470-506) --
    // BS_ATTACKER/{B_CURRENT_MOVE} are still the original caster and their
    // own blocked status move.
    if (actionSnapshot === null) {
      throw new Error(`battle resolution ${messageId} message has no preceding action snapshot`);
    }
    const attacker = requireMoveAttacker(lastMoveAttacker, "move-bounced message");
    return resolveBattleStringLines(messageId, {
      B_ATK_NAME_WITH_PREFIX: nameWithPrefixResolver(field, attacker),
      B_CURRENT_MOVE: () => resolveMoveName(actionSnapshot.currentMove),
    });
  }
  if (messageId === "STRINGID_NATUREPOWERTURNEDINTO") {
    // BattleScript_EffectNaturePower (data/battle_scripts_1.s:2286-2293):
    // callenvironmentattack overwrites gCurrentMove to the terrain-selected
    // move (Cmd_callenvironmentattack, battle_script_commands.c:9108-9115)
    // and continues straight into this printstring in the same script frame
    // (battleScriptEnvironmentAttackOpcode.ts's call-stack transition defers
    // the *called* move's effect script until the trailing `return`), so
    // {B_CURRENT_MOVE} names the called move (e.g. SWIFT in the Factory's
    // BATTLE_ENVIRONMENT_BUILDING), never NATURE POWER itself.
    if (actionSnapshot === null) {
      throw new Error(`battle resolution ${messageId} message has no preceding action snapshot`);
    }
    return resolveBattleStringLines(messageId, {
      B_CURRENT_MOVE: () => resolveMoveName(actionSnapshot.currentMove),
    });
  }
  if (messageId === "STRINGID_PKMNRAISEDSPEED") {
    // BattleScript_SpeedBoostActivates: runAbilitiesTick's own Speed Boost
    // branch now sets scriptingBattler the same way Shed Skin's own tick
    // already does (battle_util.c:2649's gBattleScripting.battler = battler).
    if (event.payload.scriptingBattler === undefined || event.payload.substitutions.length === 0) {
      throw new Error(`battle resolution ${messageId} message has no scripting-battler/ability substitution`);
    }
    const battler = singlesBattler(event.payload.scriptingBattler, `${messageId} scripting battler`);
    const ability = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_SCR_ACTIVE_NAME_WITH_PREFIX: nameWithPrefixResolver(field, battler),
      B_SCR_ACTIVE_ABILITY: () => ability,
    });
  }
  if (messageId === "STRINGID_PKMNSHROUDEDITSELF") {
    // BattleScript_EffectMagicCoat's own success tail -- a zero-TS-reference
    // move-effect entry script, attacker/target both still the move's own
    // unchanged roles.
    if (actionSnapshot === null) {
      throw new Error(`battle resolution ${messageId} message has no preceding action snapshot`);
    }
    const attacker = requireMoveAttacker(lastMoveAttacker, "shrouded-itself message");
    return resolveBattleStringLines(messageId, {
      B_ATK_NAME_WITH_PREFIX: nameWithPrefixResolver(field, attacker),
      B_CURRENT_MOVE: () => resolveMoveName(actionSnapshot.currentMove),
    });
  }
  if (messageId === "STRINGID_STATSWONTDECREASE2") {
    // BattleScript_CantLowerMultipleStats (EffectTickle's own compound
    // both-stats-already-at-minimum gate) -- BS_TARGET unchanged, plain
    // defender-only shape.
    const defender = requireMoveDefender(lastMoveAttacker, "stats-wont-decrease message");
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
    });
  }
  if (messageId === "STRINGID_PKMNFELLINTONIGHTMARE") {
    // BattleScript_NightmareWorked (EffectNightmare's own compound
    // already-asleep gate) -- BS_TARGET unchanged, plain defender-only shape.
    const defender = requireMoveDefender(lastMoveAttacker, "fell-into-nightmare message");
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
    });
  }
  if (messageId === "STRINGID_PKMNHEALEDPARALYSIS") {
    // MOVE_EFFECT_REMOVE_PARALYSIS handler (Smelling Salt's sole carrier) --
    // BS_TARGET unchanged, plain defender-only shape.
    const defender = requireMoveDefender(lastMoveAttacker, "healed-paralysis message");
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
    });
  }
  // ISSUES #105: BattleScript_EffectConversion/Conversion2/Camouflage all
  // print this same STRINGID after tryconversiontypechange/
  // settypetorandomresistance/settypetoenvironment (battle_scripts_1.s:664,
  // 1282, 2805) -- none of the three reassign selectorRoles, so BS_ATTACKER
  // stays the move's own still-current user, the same battler whose types[]
  // just changed.
  if (messageId === "STRINGID_PKMNCHANGEDTYPE") {
    if (event.payload.substitutions.length < 1) {
      throw new Error(`battle resolution ${messageId} message has no type substitution`);
    }
    const attacker = requireMoveAttacker(lastMoveAttacker, "changed-type message");
    const typeName = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_ATK_NAME_WITH_PREFIX: nameWithPrefixResolver(field, attacker),
      B_BUFF1: () => typeName,
    });
  }
  // ISSUES #72 batch 7: the small-plumbing + known-staging cluster of the
  // remaining REACHABLE-15 list (docs/issue72-reachability-triage.md,
  // PROGRESS 904's own classification).
  if (messageId === "STRINGID_PKMNCHANGEDTYPEWITH") {
    // BattleScript_ColorChangeActivates: executeOnDamageAbilities's own
    // Color Change branch never reassigns selectorRoles -- BS_TARGET stays
    // the move's own still-current target, the same battler whose types[]
    // just changed.
    if (event.payload.substitutions.length < 2) {
      throw new Error(`battle resolution ${messageId} message has no ability/type substitution`);
    }
    const defender = requireMoveDefender(lastMoveAttacker, "changed-type-with message");
    const ability = event.payload.substitutions[0]!;
    const typeName = event.payload.substitutions[1]!;
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
      B_DEF_ABILITY: () => ability,
      B_BUFF1: () => typeName,
    });
  }
  if (messageId === "STRINGID_PKMNREDUCEDPP") {
    // Cmd_tryspiteppreduce (Spite): reads rules.selectorRoles.target
    // directly (requireBattlerRole), never reassigned -- the move's own
    // still-current target, whose last-used move/PP this reduces.
    if (event.payload.substitutions.length < 2) {
      throw new Error(`battle resolution ${messageId} message has no move/pp substitution`);
    }
    const defender = requireMoveDefender(lastMoveAttacker, "reduced-pp message");
    const moveName = event.payload.substitutions[0]!;
    const ppAmount = event.payload.substitutions[1]!;
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
      B_BUFF1: () => moveName,
      B_BUFF2: () => ppAmount,
    });
  }
  if (messageId === "STRINGID_PKMNSITEMRESTOREDPP") {
    // BattleScript_BerryPPHealEnd2 (Leppa Berry): runItemsTick's own
    // HOLD_EFFECT_RESTORE_PP branch sets scriptingBattler to the berry
    // holder, same shape STRINGID_USINGITEMSTATOFPKMNROSE already uses for
    // {B_SCR_ACTIVE_NAME_WITH_PREFIX}/{B_LAST_ITEM}.
    if (event.payload.scriptingBattler === undefined || event.payload.substitutions.length === 0) {
      throw new Error(`battle resolution ${messageId} message has no scripting-battler/move substitution`);
    }
    const scriptingBattler = singlesBattler(event.payload.scriptingBattler, `${messageId} scripting battler`);
    const moveName = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_SCR_ACTIVE_NAME_WITH_PREFIX: nameWithPrefixResolver(field, scriptingBattler),
      B_LAST_ITEM: () => itemNameAtPrint(scriptingBattler),
      B_BUFF1: () => moveName,
    });
  }
  if (messageId === "STRINGID_PKMNSTOLEITEM") {
    // MOVE_EFFECT_STEAL_ITEM handler (Thief/Covet): unlike Knock Off, this
    // handler's own set-battler-item events (attacker gains the stolen item,
    // target loses it) fire in the SAME transition that calls into
    // BattleScript_ItemSteal, i.e. strictly before this print in event
    // order -- so by print time heldItems[attacker] already holds the
    // transferred item (heldItems[defender] would read ITEM_NONE here).
    const attacker = requireMoveAttacker(lastMoveAttacker, "stole-item message");
    const defender = requireMoveDefender(lastMoveAttacker, "stole-item message");
    return resolveBattleStringLines(messageId, {
      B_ATK_NAME_WITH_PREFIX: nameWithPrefixResolver(field, attacker),
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
      B_LAST_ITEM: () => itemNameAtPrint(attacker),
    });
  }
  if (messageId === "STRINGID_PKMNTRACED") {
    // ABILITYEFFECT_TRACE (battle_util.c:3017-3069): scriptingBattler is the
    // tracer itself; {B_BUFF1} is the traced-FROM battler's own
    // name-with-prefix (PREPARE_MON_NICK_WITH_PREFIX_BUFFER, a distinct
    // battler from scriptingBattler, threaded via prepareMessage's new
    // monNickBattler field since name resolution needs `field`); {B_BUFF2}
    // is the copied ability, engine-supplied via prepareMessage.
    if (
      event.payload.scriptingBattler === undefined
      || event.payload.monNickBattler === undefined
      || event.payload.substitutions.length === 0
    ) {
      throw new Error(`battle resolution ${messageId} message has no scripting/mon-nick-battler or ability substitution`);
    }
    const scriptingBattler = singlesBattler(event.payload.scriptingBattler, `${messageId} scripting battler`);
    const nickBattler = singlesBattler(event.payload.monNickBattler, `${messageId} mon-nick battler`);
    const ability = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_SCR_ACTIVE_NAME_WITH_PREFIX: nameWithPrefixResolver(field, scriptingBattler),
      B_BUFF1: nameWithPrefixResolver(field, nickBattler),
      B_BUFF2: () => ability,
    });
  }
  // ISSUES #72 batch 8 (docs/issue72-hard-tail-scout.md): the REACHABLE-10
  // hard tail.
  if (messageId === "STRINGID_PKMNPROTECTEDBY") {
    // Cmd_tryKO (battleScriptTryKOOpcode.ts:117-134): the Sturdy check never
    // reassigns selectorRoles -- the move's own (still-current) target is
    // the Sturdy holder, matching real source's unconditional
    // gBattlerTarget check (battle_script_commands.c:7511-7518) ahead of
    // any accuracy/hit roll -- deterministic, not RNG-gated.
    if (event.payload.substitutions.length === 0) {
      throw new Error(`battle resolution ${messageId} message has no ability substitution`);
    }
    const defender = requireMoveDefender(lastMoveAttacker, "protected-by message");
    const ability = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
      B_DEF_ABILITY: () => ability,
    });
  }
  if (messageId === "STRINGID_PKMNSXWHIPPEDUPSANDSTORM") {
    // BattleScript_SandstreamActivates: Cmd_switchineffects's own Sand
    // Stream branch freezes scriptingBattler to the switching-in battler
    // (battleScriptSwitchinOpcode.ts:973-981), same shape
    // STRINGID_PKMNPREVENTSSTATLOSSWITH already uses.
    if (event.payload.scriptingBattler === undefined || event.payload.substitutions.length === 0) {
      throw new Error(`battle resolution ${messageId} message has no scripting-battler/ability substitution`);
    }
    const battler = singlesBattler(event.payload.scriptingBattler, `${messageId} scripting battler`);
    const ability = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_SCR_ACTIVE_NAME_WITH_PREFIX: nameWithPrefixResolver(field, battler),
      B_SCR_ACTIVE_ABILITY: () => ability,
    });
  }
  if (messageId === "STRINGID_PKMNSXBLOCKSY2") {
    // BattleScript_PerishSongNotAffected: EffectPerishSong's own per-battler
    // Soundproof loop (setbyte/addbyte sBATTLER) -- scriptingBattler is
    // already the generic sBATTLER field (battleScriptSetByte.ts:267,304),
    // {B_CURRENT_MOVE} is the actionSnapshot's own currentMove, same idiom
    // STRINGID_PKMNSXBLOCKSY uses.
    if (event.payload.scriptingBattler === undefined || event.payload.substitutions.length === 0 || actionSnapshot === null) {
      throw new Error(`battle resolution ${messageId} message has no scripting-battler/ability/action-snapshot`);
    }
    const battler = singlesBattler(event.payload.scriptingBattler, `${messageId} scripting battler`);
    const ability = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_SCR_ACTIVE_NAME_WITH_PREFIX: nameWithPrefixResolver(field, battler),
      B_SCR_ACTIVE_ABILITY: () => ability,
      B_CURRENT_MOVE: () => resolveMoveName(actionSnapshot.currentMove),
    });
  }
  if (messageId === "STRINGID_PKMNTOOKFOE") {
    // BattleScript_DestinyBondTakesLife: Cmd_tryfaintmon's nested
    // call-stack transition never reassigns selectorRoles.attacker/.target
    // (battleScriptHitChainOpcode.ts:4295-4340) -- the plain
    // attacker/defender pair from the original hit, unchanged. Destiny
    // Bond/Grudge can only ever fire off a BS_TARGET/BS_FAINTED
    // tryfaintmon call site (docs/issue72-hard-tail-scout.md §1b) since
    // both require the attacker role's own battler to still be alive.
    const attacker = requireMoveAttacker(lastMoveAttacker, "took-foe message");
    const defender = requireMoveDefender(lastMoveAttacker, "took-foe message");
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
      B_ATK_NAME_WITH_PREFIX: nameWithPrefixResolver(field, attacker),
    });
  }
  if (messageId === "STRINGID_PKMNLOSTPPGRUDGE") {
    // BattleScript_GrudgeTakesPP: scheduleGrudge (battleScriptHitChainOpcode.ts:
    // 4354-4376) captures battleTextBuff1Move off the ATTACKER role's own
    // chosen move (the battler that just landed the killing hit, real
    // source's gBattleMons[gBattlerAttacker].moves[moveIndex] --
    // battle_script_commands.c:3030), not the Grudge caster's own move --
    // same plain attacker/defender pair STRINGID_PKMNTOOKFOE above uses.
    if (event.payload.substitutions.length === 0) {
      throw new Error(`battle resolution ${messageId} message has no move substitution`);
    }
    const attacker = requireMoveAttacker(lastMoveAttacker, "lost-pp-grudge message");
    const moveName = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_ATK_NAME_WITH_PREFIX: nameWithPrefixResolver(field, attacker),
      B_BUFF1: () => moveName,
    });
  }
  if (messageId === "STRINGID_PKMNREGAINEDHEALTH") {
    // The 3-label split (docs/issue72-hard-tail-scout.md §3): the correct
    // battler differs per emitting label, since BattleScript_EffectRestoreHp/
    // the self-heal family reassign selectorRoles.target = attacker
    // (battleScriptTryhealhalfhealthOpcode.ts:47) while
    // BattleScript_PresentHealTarget's own Present sub-path never reassigns
    // (a genuinely opposing battler) and BattleScript_WishComesTrue is a
    // tick-scoped actionSnapshot.attacker read, same shape
    // STRINGID_PKMNWISHCAMETRUE already uses.
    if (actionSnapshot === null) {
      throw new Error(`battle resolution ${messageId} message has no action snapshot`);
    }
    const MOVE_PRESENT = 217;
    const label = sourceLabelOf(event);
    if (label === "BattleScript_WishComesTrue") {
      const battler = singlesBattler(actionSnapshot.attacker, `${messageId} action snapshot`);
      return resolveBattleStringLines(messageId, {
        B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, battler),
      });
    }
    if (label === "BattleScript_PresentHealTarget" && actionSnapshot.currentMove === MOVE_PRESENT) {
      const defender = requireMoveDefender(lastMoveAttacker, "regained-health message (Present)");
      return resolveBattleStringLines(messageId, {
        B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
      });
    }
    // BattleScript_EffectRestoreHp, or PresentHealTarget reached via the
    // self-heal family (Rest/Moonlight/Synthesis/Swallow/Softboiled/MilkDrink).
    const attacker = requireMoveAttacker(lastMoveAttacker, "regained-health message (self-heal)");
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, attacker),
    });
  }
  if (messageId === "STRINGID_PKMNHUNGONWITHX") {
    // BattleScript_FocusBandActivates: Cmd_adjustnormaldamage's own Focus
    // Band branch (battleScriptHitChainOpcode.ts:1978-1996) never removes
    // the item (unlike Knock Off/Thief) -- heldItems[defender] already
    // holds it unchanged at print time, the plain requireMoveDefender +
    // item-name idiom STRINGID_PKMNSTOLEITEM's own B_LAST_ITEM read already
    // established.
    const defender = requireMoveDefender(lastMoveAttacker, "hung-on-with message");
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
      B_LAST_ITEM: () => itemNameAtPrint(defender),
    });
  }
  if (messageId === "STRINGID_PKMNSAFEGUARDEXPIRED") {
    // BattleScript_SafeguardEnds: runScreenFieldCase's own tick
    // (battleEndTurnOrchestration.ts:1916-1924) shares the identical
    // enterTickBattlerContext-set selectorRoles.attacker shape
    // STRINGID_PKMNSXWOREOFF already uses. {B_ATK_PREFIX3} resolves through
    // the identical "Ally"/"Foe" side text as {B_ATK_PREFIX1}
    // (battle_message.c:2649-2668: sText_AllyPkmnPrefix/AllyPkmnPrefix3 are
    // both literally "Ally", sText_FoePkmnPrefix2/FoePkmnPrefix4 both
    // literally "Foe" -- distinct string constants, identical text).
    if (actionSnapshot === null) {
      throw new Error(`battle resolution ${messageId} message has no action snapshot`);
    }
    const battler = singlesBattler(actionSnapshot.attacker, `${messageId} action snapshot`);
    return resolveBattleStringLines(messageId, {
      B_ATK_PREFIX3: () => (battler === 0 ? "Ally" : "Foe"),
    });
  }
  if (messageId === "STRINGID_PKMNTOOKATTACK") {
    // BattleScript_MonTookFutureAttack: runFutureAttacksAfterFaints's own
    // tick (battleEndTurnOrchestration.ts:2246-2264) reassigns selectorRoles
    // to the ORIGINAL caster (attacker) and the delayed hit's own recipient
    // (target) -- in this engine's singles-only scope the recipient is
    // always the singles-opposite of the caster, the same requireMoveDefender
    // relationship every other plain-idiom id already uses.
    if (actionSnapshot === null || event.payload.substitutions.length === 0) {
      throw new Error(`battle resolution ${messageId} message has no action snapshot/move substitution`);
    }
    const caster = singlesBattler(actionSnapshot.attacker, `${messageId} action snapshot`);
    const defender = requireMoveDefender(caster, "took-attack message");
    const moveName = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
      B_BUFF1: () => moveName,
    });
  }
  if (messageId === "STRINGID_PKMNSUBSTITUTEFADED") {
    // BattleScript_SubstituteFade (data/battle_scripts_1.s:4257-4260, `playanimation
    // BS_TARGET`): reached from Cmd_datahpupdate's substitute-HP path, which
    // never reassigns selectorRoles -- the move's own still-current defender
    // (the Substitute holder) is BS_TARGET, the same plain idiom
    // STRINGID_TARGETFAINTED/STRINGID_PKMNHUNGONWITHX already use.
    const defender = requireMoveDefender(lastMoveAttacker, "substitute-faded message");
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
    });
  }
  if (messageId === "STRINGID_PKMNATTACK") {
    // BattleScript_BeatUpLoop (data/battle_scripts_1.s:1946-1951): the
    // looping party member's own name-with-prefix, already resolved
    // presentation-side by prepareMessage (ISSUES #106 --
    // factoryBattleScriptFullTurnDecision.ts's own STRINGID_PKMNATTACK case,
    // full `rules.party` access needed since the member need not be the
    // active battler).
    if (event.payload.substitutions.length === 0) {
      throw new Error(`battle resolution ${messageId} message has no beat-up party-member substitution`);
    }
    const memberName = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_BUFF1: () => memberName,
    });
  }
  // STRINGID_PKMNMADEITRAIN/STRINGID_PKMNSXINTENSIFIEDSUN (Drizzle/Drought
  // switch-in) are deliberately absent -- ISSUES #108's re-trace found both
  // DEAD in Factory Level-50 singles: Kyogre/Groudon are the only Gen 3
  // Drizzle/Drought carriers and neither is a `FRONTIER_MON_*` eligible
  // rental (absent from every extracted frontier trainer mon set), so the
  // completeness guard below stays fatal for them precisely because they
  // should never actually be reached (same DEAD-carrier precedent as
  // the Kyogre/Groudon-only carriers of those two ids).
  if (messageId === "STRINGID_PKMNRAGEBUILDING") {
    // BattleScript_RageIsBuilding (data/battle_scripts_1.s:3349-3352):
    // executeRage's own moveend check (battleScriptMoveEndOpcode.ts) calls
    // this label with the current move's `target` (the STATUS2_RAGE holder
    // just hit) still current -- the same plain requireMoveDefender idiom
    // STRINGID_PKMNSUBSTITUTEFADED/STRINGID_PKMNFELLINLOVE already use.
    const defender = requireMoveDefender(lastMoveAttacker, "rage-building message");
    return resolveBattleStringLines(messageId, {
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, defender),
    });
  }
  if (messageId === "STRINGID_PKMNSNATCHEDMOVE") {
    // BattleScript_SnatchedMove (data/battle_scripts_1.s:3677-3686):
    // Cmd_snatchsetbattlers (battleScriptSnatchOpcode.ts) already reassigns
    // scriptingBattler to the original attacker (the move's victim) and
    // selectorRoles.target to the snatcher. NOT the requireMoveDefender
    // idiom: for a self-targeted victim move, snatchsetbattlers *also*
    // aliases selectorRoles.attacker to the snatcher (so
    // actionSnapshot-derived lastMoveAttacker is the snatcher, not the
    // victim, and requireMoveDefender's opposite-of-attacker would name the
    // victim twice) -- selectorRoles.target is the only source that is
    // uniformly the snatcher regardless of self-targeting, engine-supplied
    // via prepareMessage's own targetBattler field (ISSUES #108).
    if (event.payload.scriptingBattler === undefined || event.payload.targetBattler === undefined) {
      throw new Error(`battle resolution ${messageId} message has no scripting/target battler`);
    }
    const victim = singlesBattler(event.payload.scriptingBattler, `${messageId} scripting battler`);
    const snatcher = singlesBattler(event.payload.targetBattler, `${messageId} target battler`);
    return resolveBattleStringLines(messageId, {
      B_SCR_ACTIVE_NAME_WITH_PREFIX: nameWithPrefixResolver(field, victim),
      B_DEF_NAME_WITH_PREFIX: nameWithPrefixResolver(field, snatcher),
    });
  }
  if (messageId === "STRINGID_MAGNITUDESTRENGTH") {
    // BattleScript_EffectMagnitude (data/battle_scripts_1.s:1683-1692):
    // magnitudedamagecalculation runs (and prints) BEFORE the actual hit
    // lands (goto BattleScript_HitsAllWithUndergroundBonusLoop). Cmd_magnitude
    // damagecalculation (battle_script_commands.c:8670-8710) writes the
    // rolled tier straight into gBattleTextBuff1 via PREPARE_BYTE_NUMBER_BUFFER
    // -- the same battleTextBuff1ByteNumber shape STOCKPILE/PERISHCOUNTFELL
    // already use (magnitudeHandler, battleScriptRankedBatch1Opcode.ts:130).
    // {B_BUFF1} is the only placeholder; no attacker/defender name needed.
    if (event.payload.substitutions.length === 0) {
      throw new Error(`battle resolution ${messageId} message has no magnitude substitution`);
    }
    const magnitude = event.payload.substitutions[0]!;
    return resolveBattleStringLines(messageId, {
      B_BUFF1: () => magnitude,
    });
  }
  const resolvers: Record<string, () => string> = { ...sourceSelectorResolvers };
  if (
    battleStringReferencesToken(messageId, "B_LAST_ITEM")
    && lastItemAtPrint !== undefined
  ) {
    // gLastUsedItem is frozen at Cmd_printstring. It is intentionally not
    // reconstructed from a held-item animation: Scene OFF can skip that
    // presentation receipt while the source string still prints the item.
    resolvers.B_LAST_ITEM = () => factoryItemDisplayName(lastItemAtPrint);
  }
  if (lastMoveAttacker !== null) {
    const displayed = fieldBattler(field, lastMoveAttacker);
    // Some effect scripts print their action-specific result after a
    // controller PP receipt without STRINGID_USEDMOVE (two-turn charge is
    // one source example). Supplying the already-owned attacker token is
    // generic; templates that do not reference it ignore it.
    resolvers.B_ATK_NAME_WITH_PREFIX = () => resolveBattleNameWithPrefix({
      side: lastMoveAttacker === 0 ? "player" : "opponent",
      isTrainerBattle: true,
      nickname: displayed.name,
    });
  }
  if (
    pendingStatusMessageBattler !== null
    && resolvers.B_EFF_NAME_WITH_PREFIX === undefined
  ) {
    const displayed = fieldBattler(field, pendingStatusMessageBattler);
    // SetMoveEffect's raw REQUEST_STATUS_BATTLE receipt precedes its result
    // text. Keep that target only until the next text receipt, so a
    // B_EFF_NAME_WITH_PREFIX template is sourced from the status write—not
    // inferred from a move, species, or later battle state.
    resolvers.B_EFF_NAME_WITH_PREFIX = () => resolveBattleNameWithPrefix({
      side: pendingStatusMessageBattler === 0 ? "player" : "opponent",
      isTrainerBattle: true,
      nickname: displayed.name,
    });
  }
  if (pendingHeldItemEffectBattler !== null) {
    const displayed = fieldBattler(field, pendingHeldItemEffectBattler);
    // Every source held-item result script presents B_ANIM_HELD_ITEM_EFFECT
    // for the same BS_ATTACKER/BS_SCRIPTING battler before printing its text.
    // Preserve that typed controller receipt as gBattleScripting.battler's
    // presentation owner; do not rediscover the owner from a move or species.
    if (resolvers.B_SCR_ACTIVE_NAME_WITH_PREFIX === undefined) {
      resolvers.B_SCR_ACTIVE_NAME_WITH_PREFIX = () => resolveBattleNameWithPrefix({
        side: pendingHeldItemEffectBattler === 0 ? "player" : "opponent",
        isTrainerBattle: true,
        nickname: displayed.name,
      });
    }
    // gLastUsedItem is the item which fired, before the later removeitem
    // controller receipt consumes it. `heldItems` starts at the segment's
    // reducer boundary and follows any typed item writes in event order.
    if (resolvers.B_LAST_ITEM === undefined) {
      resolvers.B_LAST_ITEM = () => factoryItemDisplayName(
        heldItems[pendingHeldItemEffectBattler],
      );
    }
  }
  return resolveBattleStringLines(messageId, resolvers);
}

function partyBallStates(
  rules: BattleScriptRulesContext,
  battler: 0 | 1,
): readonly PartyBallState[] {
  const party = battler === 0
    ? rules.party.player
    : rules.party.opponent;
  return Object.freeze(party.map((member): PartyBallState => {
    if (member.species === 0 || member.isEgg) return "empty";
    if (member.hp === 0) return "fainted";
    if (member.status1 !== 0) return "status";
    return "healthy";
  }));
}

/**
 * The incoming battler's source-boundary snapshot. Prefer the genuine next
 * command field when it exists, because a returning party member can carry
 * earlier HP/status/PP history that the reducer materializes while switching.
 * Then rewind only mutations proven by later ordered receipts: the first
 * post-switch HP command's `from` is the healthbox at switch time, and a later
 * status-controller write means the party record owns the prior icon. This
 * keeps a same-turn 153->66 hit from being applied before its command (ISSUES
 * #85 seed 0), while retaining earlier damage/status on a returning battler
 * (seed 6). With no command boundary, the pre-transition party is the only
 * source snapshot (the incoming mon can faint in the same turn; signature 6).
 */
function switchInIncomingSnapshot(
  beforeRules: BattleScriptRulesContext,
  afterRules: BattleScriptRulesContext,
  afterField: BattleResolutionDisplayedField | null,
  events: readonly BattleKernelSemanticEvent[],
  eventIndex: number,
  battler: 0 | 1,
  toPartyIndex: BattlePartyIndex,
): Readonly<{ field: BattleCommandFieldBattler; status1: number }> {
  const party = battler === 0
    ? beforeRules.party.player
    : beforeRules.party.opponent;
  const member = party[toPartyIndex]!;
  const partyField = battleCommandFieldBattlerFromPartyMember(
    battler === 0 ? "player" : "trainer",
    battler,
    toPartyIndex,
    member,
  );
  const settled = afterField === null ? null : fieldBattler(afterField, battler);
  const hasSettledIncoming = settled?.partyIndex === toPartyIndex;
  const later = events.slice(eventIndex + 1);
  const firstHp = later.find(({ payload }) =>
    payload.kind === "hp-change" && payload.battler === battler
  )?.payload;
  const hasLaterStatusWrite = later.some(({ payload }) =>
    (payload.kind === "set-battler-status-data"
      || payload.kind === "status-icon-update")
    && payload.battler === battler
  );
  const status1 = hasSettledIncoming && !hasLaterStatusWrite
    ? afterRules.battlers[battler]!.status1
    : member.status1;
  const field = hasSettledIncoming
    ? Object.freeze({
        ...settled,
        hp: firstHp?.kind === "hp-change" ? firstHp.from : settled.hp,
        status: hasLaterStatusWrite ? partyField.status : settled.status,
      })
    : partyField;
  return Object.freeze({
    field,
    status1,
  });
}

function fieldAfter(
  transition: BattleDecisionTransitionResult<FactoryFullTurnDecisionRules>,
): BattleResolutionDisplayedField | null {
  if (
    transition.state.boundary.kind !== "decision-required"
    || transition.state.boundary.request.kind !== "command"
  ) return null;
  return createBattleCommandDisplayedField(transition.state.rules.rulesContext);
}

/** sc106: Double Team (104), whose accepted live window (liveMoveAnimation.ts, 230 rows) already contains its stats change. */
const STATS_CHANGE_OWNING_LIVE_MOVE_IDS: ReadonlySet<number> = new Set([104]);

/**
 * sc106: whether a STATS_CHANGE of `battler` presents a stats-change command after the commands `before` it.
 * - Not behind a Substitute: the ROM's controller skips the animation while the battler is behind its Substitute
 *   (battle_gfx_sfx_util.c TryHandleLaunchBattleTableAnimation, stat101 receipt harden-behind-sub: 1 row). The fact used is
 *   the displayed Substitute doll at the command's start (BattleCommandFieldBattler.substituteDoll after the preceding
 *   commands: the segment field's doll, set after a Substitute body, cleared at the fade / faint / switch-out, a switch-in's
 *   incoming snapshot), the same fact the renderer draws the doll from.
 * - Not right after a Double Team body of the same battler that has a live duration (Scene ON; Scene OFF has no such command):
 *   its window already presents the stats change through the row before the next message (docs/sc106-stats-change-command.md).
 */
/**
 * sub2: Scene ON Leech Seed drain of a battler behind its Substitute. TryHandleLaunchBattleTableAnimation skips
 * B_ANIM_LEECH_SEED_DRAIN there (battle_gfx_sfx_util.c: not in ShouldAnimBeDoneRegardlessOfSubstitute), so the controller
 * completes at once: no sound, no 207-row animation hold. The command stays the script-only (not `animated`) drain.
 */
function leechDrainBehindSubstitute(
  field: BattleResolutionDisplayedField,
  before: readonly BattleResolutionPresentationCommand[],
  command: BattleResolutionPresentationCommand,
): BattleResolutionPresentationCommand {
  if (command.type !== "general-animation" || command.animation !== "LEECH_SEED_DRAIN" || command.animated !== true) return command;
  const atStart = battleResolutionFieldBeforeCommand(field, before, before.length);
  if ((command.battler === 0 ? atStart.player : atStart.opponent).substituteDoll !== true) return command;
  const { animated: _animated, ...rest } = command;
  return Object.freeze({
    ...rest,
    timing: Object.freeze({ minimumFrames: Math.max(1, command.timing.minimumFrames - (LEECH_SEED_DRAIN_ANIMATION_ROWS - 1)) }),
  });
}

function statsChangeOwnedByLiveMove(
  field: BattleResolutionDisplayedField,
  before: readonly BattleResolutionPresentationCommand[],
  battler: 0 | 1,
): boolean {
  const previous = before[before.length - 1];
  return previous?.type === "move-animation"
    && previous.battler === battler
    && previous.animation !== undefined
    && STATS_CHANGE_OWNING_LIVE_MOVE_IDS.has(previous.animation.moveId)
    && liveMoveAnimationDuration(previous.animation, battleResolutionFieldBeforeCommand(field, before, before.length - 1)) !== null;
}

function statsChangePresented(
  field: BattleResolutionDisplayedField,
  before: readonly BattleResolutionPresentationCommand[],
  battler: 0 | 1,
): boolean {
  const atStart = battleResolutionFieldBeforeCommand(field, before, before.length);
  if ((battler === 0 ? atStart.player : atStart.opponent).substituteDoll === true) return false;
  return !statsChangeOwnedByLiveMove(field, before, battler);
}

/**
 * scf117 (ISSUES #166, docs/scf117-stats-change-finish.md; olnd113's joint-target fix shape): the stats-change command
 * covers rel 1 .. 76 / 90, so the next command starts on rel 77 / 91, the row of the animation's next script instruction.
 * The ROM shows the first glyph of the following print one row after the print executes, `delta(print) - delta(STATS_CHANGE)
 * - 1` interpreter executions (one row each) after rel 77 / 91: Bulk Up's setstatchanger + statbuffchange + jumpifbyte, or
 * AllStatsUp's two (issue69: write 283, box clear 285). The `stat` commands in between draw nothing; their frames are
 * subtracted (the off108 pause convention). Anything else in between, or no provenance: 0.
 */
function statsChangeNextReceiptHoldFrames(
  events: readonly BattleKernelSemanticEvent[],
  statsChangeSequence: number,
  following: readonly BattleResolutionPresentationCommand[],
): number {
  const statsChange = events.find((event) => event.sequence === statsChangeSequence)?.provenance?.instructionExecution;
  if (statsChange === undefined) return 0;
  let presented = 0;
  for (const command of following) {
    if (command.type === "stat") {
      presented += command.timing.minimumFrames;
      continue;
    }
    if (command.type !== "message") return 0;
    const print = events.find((event) => event.sequence === command.eventSequence)?.provenance?.instructionExecution;
    if (print === undefined || print <= statsChange) return 0;
    const lead = 1;
    return Math.max(0, print - statsChange - 1 + lead - presented);
  }
  return 0;
}

/**
 * lsd196: a `stat` between two prints (Bulk Up's ATTACK -> DEFENSE: `printfromtable; waitmessage` ... `setstatchanger; statbuffchange;
 * jumpifbyte; printfromtable`). The first print's `waitmessage B_WAIT_TIME_LONG` hold is `previous.timing.holdFrames` executions of the
 * kernel's count; every further execution up to the next print is one single-row instruction (ROM off108 Bulk Up: 4 rows, then the next
 * print's first glyph one row later). Rows = those instructions + the first-glyph lead; the `stat` command presents all of them.
 */
function statBetweenPrintsFrames(
  events: readonly BattleKernelSemanticEvent[],
  previous: BattleResolutionPresentationCommand,
  stat: Extract<BattleResolutionPresentationCommand, { type: "stat" }>,
  following: BattleResolutionPresentationCommand,
): number {
  if (previous.type !== "message" || following.type !== "message") return 0;
  const first = events.find((event) => event.sequence === previous.eventSequence)?.provenance?.instructionExecution;
  const second = events.find((event) => event.sequence === following.eventSequence)?.provenance?.instructionExecution;
  if (first === undefined || second === undefined || second <= first) return 0;
  const lead = 1;
  return Math.max(stat.timing.minimumFrames, second - first - previous.timing.holdFrames + lead);
}

export function projectBattleResolutionCommands(
  events: readonly BattleKernelSemanticEvent[],
  beforeRules: BattleScriptRulesContext,
  afterRules: BattleScriptRulesContext,
  field: BattleResolutionDisplayedField,
  afterField: BattleResolutionDisplayedField | null,
  opponentTrainer: BattleResolutionOpponentTrainer | null = null,
  usedMessageHoldFrames = 0,
  prePassHandoffHeld = true,
  chargePauseInHandoff = false,
): readonly BattleResolutionPresentationCommand[] {
  const commands: BattleResolutionPresentationCommand[] = [];
  const pendingHealth = new Map<0 | 1, { eventSequence: number; healthValue: number; instructionExecution: number | undefined }>();
  const hpLeadRows = new Map<number, HpLeadRows>();
  let leechDrainAnimated = false;
  const seedDrainInSegment = events.some((e) => e.provenance?.programCounter === leechSeedDrainSeededPc() && e.payload.kind === "hp-change");
  const pendingSwitch = new Map<
    0 | 1,
    { eventSequence: number; fromPartyIndex: BattlePartyIndex; toPartyIndex: BattlePartyIndex }
  >();
  // -3 so the ISSUES #78 voluntary-switch seam's synthesized recall receipts
  // (sequences -2/-1) sort ahead of every real kernel event (sequence 0+).
  let lastSequence = -3;
  let lastStatChange: Extract<
    BattleScriptSemanticEventPayload,
    { kind: "stat-stage-change" }
  > | null = null;
  let lastFaintBattler: 0 | 1 | null = null;
  let pendingStatusMessageBattler: 0 | 1 | null = null;
  let lastMoveAttacker: 0 | 1 | null = null;
  let lastUsedCurrentMove: number | null = null;
  // Target of the latest Scene ON MOVE_ANIMATION receipt (Scene OFF has none): its `returntoball` is the forced removal.
  let sceneOnMoveTarget: 0 | 1 | null = null;
  // sta5 step 2 holds are Scene ON rows (the launch follows a Scene ON MOVE_ANIMATION receipt; Scene OFF has none and keeps its commands).
  let sceneOnMoveAnimationSeen = false;
  // plr162 / snd182: battlers whose forced `returntoball BS_TARGET` (Roar / Whirlwind) removal awaits its send-in (both scenes).
  const forcedDraggedOut = new Set<0 | 1>();
  let pendingHeldItemEffectBattler: 0 | 1 | null = null;
  const heldItems = [
    beforeRules.battlers[0]!.item,
    beforeRules.battlers[1]!.item,
  ] as [number, number];
  let usedMoveInstructionExecution: number | null = null;
  // off108: the opener print's event index and the command count after it.
  let chargeChainCarry: { rows: number; attacker: number | undefined; semiInvulnerable: boolean } | null = null;
  let chargeTailPresented = false;
  // dig5b: the charger whose missing MoveEnd receipt the next used print owes (dvd1), kept whether or not chb2 presented the chain rows before the box (then `presented` of the 30 are already on the clock).
  let chargeMissCharger: { attacker: number | undefined; presented: number } | null = null;
  let chargeBoxLeadRows = 0;
  let chargeBoxDeferredRows = 0;
  let chargeBoxShortened = false;
  let pauseOpenerIndex: number | null = null;
  let pauseOpenerCommands = 0;
  let pauseOpenerFrames = 0;
  const zeroHpBattlers = new Set<0 | 1>();
  const fieldArt = createBattleCommandFieldArtView(field);
  // `gBattlerPartyIndexes[battler]` (battle_message.c's `BufferStringBattle`
  // name source) updates at `Cmd_getswitchedmondata`, before the incoming
  // mon's own STRINGID_SWITCHINMON print -- and stays updated for every later
  // print in the same segment (a post-switch-in weather tick, ability
  // activation, etc). `field` is this segment's pre-resolution snapshot;
  // `currentField` tracks the same shape but is replaced per-battler at each
  // switch-in below, so `messageLines` and the faint command always resolve
  // the battler slot's CURRENT occupant, never a stale pre-switch one
  // (ISSUES #115).
  let currentField: BattleResolutionDisplayedField = field;
  // pic9: each battler's HP as the kernel's hp-change events stand (the switch-in line's hpthresholds reads the foe's).
  const liveHp: [number, number] = [field.player.hp, field.opponent.hp];
  const substituteFades: { at: number; battler: 0 | 1; sequence: number }[] = [];
  const statsChanges: { at: number; battler: 0 | 1; sequence: number; argument: number; frames: number; seGate: number; extraHold: number }[] = [];
  let playerSendInEnd = -1;
  let foeSendInEnd = -1;
  const heldItemEffects: { at: number; battler: 0 | 1; sequence: number; frames: number; afterStatus: boolean; berryCureSlp?: boolean; seGate?: number; trapMove?: number; animation: "HELD_ITEM_EFFECT" | "WISH_HEAL" | "FUTURE_SIGHT_HIT" | "DOOM_DESIRE_HIT" | "FOCUS_BAND" | "ITEM_KNOCKOFF" | "ITEM_STEAL" | "INGRAIN_HEAL" | "TURN_TRAP" }[] = [];

  for (let index = 0; index < events.length; index += 1) {
    const event = events[index]!;
    const synthesized = event.provenance?.dispatcher === SYNTHESIZED_SWITCH_DISPATCHER
      || event.provenance?.dispatcher === SYNTHESIZED_AI_SWITCH_DISPATCHER;
    if (!Number.isSafeInteger(event.sequence) || (event.sequence <= lastSequence && !synthesized)) {
      throw new Error(
        `battle resolution event sequence ${event.sequence} is not strictly increasing after ${lastSequence}`,
      );
    }
    if (!synthesized) lastSequence = event.sequence;
    const payload = event.payload;
    if (payload.kind === "animation" && payload.animationId === "LEECH_SEED_DRAIN") leechDrainAnimated = true;
    if (payload.kind === "set-battler-pp-data") {
      lastMoveAttacker = singlesBattler(payload.battler, "PP update");
      continue;
    }
    if (payload.kind === "message") {
      sourceLabelOf(event);
      const actionSnapshot = payload.actionSnapshot ?? null;
      if (actionSnapshot !== null) lastUsedCurrentMove = actionSnapshot.currentMove;
      if (actionSnapshot !== null) {
        // The full-turn receipt is frozen at Cmd_printstring time. Keeping
        // this current message's source owner also makes generic subsequent
        // attacker templates independent of controller PP timing.
        lastMoveAttacker = singlesBattler(
          actionSnapshot.attacker,
          "message action snapshot",
        );
      }
      if (payload.messageId === "STRINGID_USEDMOVE") {
        usedMoveInstructionExecution = instructionExecutionOf(event);
        if (actionSnapshot === null) {
          // Synthetic fixtures that predate the frozen snapshot retain the
          // former PP-receipt bridge deliberately.
          lastMoveAttacker = singlesBattler(
            ppEventAfter(events, index).battler,
            "used-move message",
          );
        }
      }
      const switchInBattler = payload.messageId === "STRINGID_SWITCHINMON"
        ? ([...pendingSwitch.keys()].at(-1) ?? null)
        : null;
      const switchInIncoming = switchInBattler === null
        ? null
        : switchInIncomingSnapshot(
          beforeRules,
          afterRules,
          afterField,
          events,
          index,
          switchInBattler,
          pendingSwitch.get(switchInBattler)!.toPartyIndex,
        ).field;
      if (
        pendingHeldItemEffectBattler === null
        && (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0
      ) {
        let heldItemHold = heldItemEffectOffHoldFrames(events, index, commands[commands.length - 1]?.type === "status");
        const loopHealBox = heldItemHold === null ? null : multiHitLoopOffNestedBox(events, index);
        if (loopHealBox !== null) {
          const boxExecution = loopHealBox.provenance?.instructionExecution;
          const printExecution = event.provenance?.instructionExecution;
          if (boxExecution !== undefined && printExecution !== undefined && printExecution > boxExecution) {
            heldItemHold = Math.max(1, printExecution - boxExecution + 1 - presentedFramesSinceMessage(commands, loopHealBox.sequence));
          }
        }
        if (heldItemHold !== null && loopHealBox === null && event.provenance?.sourceLabel !== "BattleScript_FocusBandActivates" && itemHealAfterHitAllLoop(events, index)) {
          heldItemHold = Math.max(1, heldItemHold - HIT_ALL_LOOP_ITEM_HEAL_OFF_PRINT_EARLY_ROWS);
        }
        if (heldItemHold !== null && POISON_PRINT_CURE_BERRY_SCRIPTS.has(event.provenance?.sourceLabel ?? "") && poisonSecondaryPrintBefore(events, index)) {
          heldItemHold = Math.max(1, heldItemHold - berryCureOffPauseEarlyRows(events, index));
        }
        if (heldItemHold !== null && heldItemEffectExecutionsAndLead(events, index).lead === HELD_ITEM_EFFECT_CONTINUE_LEAD_FRAMES && heldItemAfterStatDropPrintOffEarlyRows(events, index) > 0) {
          heldItemHold = Math.max(1, heldItemHold - heldItemAfterStatDropPrintOffEarlyRows(events, index));
        }
        if (heldItemHold !== null && berryCureAfterSleepIconExecutions(events, index) !== null) {
          heldItemHold = Math.max(1, heldItemHold - BERRY_CURE_AFTER_SLEEP_OFF_PAUSE_EARLY_ROWS);
        }
        if (heldItemHold !== null && focusBandAfterCritMessage(events, index)) {
          heldItemHold = Math.max(1, heldItemHold - FOCUS_BAND_AFTER_CRIT_OFF_PAUSE_EARLY_ROWS);
        }
        if (heldItemHold !== null && playanimationBeforePrint(events, index) === "B_ANIM_TURN_TRAP" && turnTrapAfterWeatherHit(events, index)) {
          heldItemHold += TURN_TRAP_OFF_AFTER_WEATHER_HIT_LATE_ROWS;
        }
        if (heldItemHold !== null && playanimationBeforePrint(events, index) === "B_ANIM_TURN_TRAP") {
          const before = messageBeforeTurnTrapTick(events, index);
          if (before !== null) heldItemHold += TURN_TRAP_AFTER_PRINT_LEAD_ROWS + (before.provenance?.sourceLabel === CHARGE_TURN_SCRIPT ? TURN_TRAP_OFF_AFTER_CHARGE_PRINT_EXTRA_ROWS : 0);
          else if (turnTrapAfterStatusTick(events, index)) heldItemHold += TURN_TRAP_AFTER_STATUS_TICK_LEAD_ROWS;
          heldItemHold += turnTrapWeatherLoopTailRows(events, index, beforeRules.battlerByTurnOrder, true);
        }
        if (heldItemHold !== null && wishHealAfterFailedPrint(events, index)) {
          heldItemHold += WISH_HEAL_AFTER_FAILED_PRINT_OFF_ROWS;
        } else if (heldItemHold !== null && wishHealAfterFailedPrint(events, index, null)) {
          heldItemHold += WISH_HEAL_AFTER_MESSAGE_OFF_ROWS;
        }
        if (heldItemHold !== null) {
          const ingrainAfter = ingrainHealAfterPrint(events, index);
          if (ingrainAfter !== null) heldItemHold += ingrainAfter === "failed" ? WISH_HEAL_AFTER_FAILED_PRINT_OFF_ROWS : WISH_HEAL_AFTER_MESSAGE_OFF_ROWS;
          else if (ingrainHealAfterSendOut(events, index)) heldItemHold += INGRAIN_HEAL_AFTER_SEND_OUT_OFF_ROWS;
          else if (ingrainHealAfterPoisonTick(events, index)) heldItemHold += INGRAIN_HEAL_AFTER_POISON_TICK_OFF_ROWS;
        }
        if (heldItemHold !== null && berryCureSlpAfterRestHealPrint(events, index)) {
          heldItemHold = Math.max(1, heldItemHold - BERRY_CURE_SLP_AFTER_REST_HEAL_OFF_PAUSE_EARLY_ROWS);
        }
        if (heldItemHold !== null && event.provenance?.sourceLabel === "BattleScript_BerryCureConfusionRet" && confusionPrintBefore(events, index)) {
          heldItemHold = Math.max(1, heldItemHold - BERRY_CURE_AFTER_CONFUSION_PRINT_OFF_PAUSE_EARLY_ROWS);
        }
        if (heldItemHold !== null) {
          commands.push(Object.freeze({
            type: "move-animation",
            ...(playanimationBeforePrint(events, index) === "B_ANIM_TURN_TRAP" ? { turnTrapHold: true as const } : {}),
            eventSequence: event.sequence,
            battler: lastMoveAttacker ?? 0,
            timing: Object.freeze({ minimumFrames: heldItemHold }),
          }));
        }
      }
      if ((beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) === 0 && playanimationBeforePrint(events, index) === "B_ANIM_TURN_TRAP" && messageBeforeTurnTrapTick(events, index) !== null) {
        commands.push(Object.freeze({
          type: "move-animation",
          actionTransition: true as const,
          eventSequence: event.sequence,
          battler: lastMoveAttacker ?? 0,
          timing: Object.freeze({ minimumFrames: TURN_TRAP_AFTER_PRINT_LEAD_ROWS }),
        }));
      }
      const selfConfusionOff = payload.messageId === SELF_CONFUSION_HIT_MESSAGE_ID && (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0;
      const yawnOffLead = (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0 ? yawnSleepOffPrintLeadFrames(event) + (yawnSleepOffPrintLeadFrames(event) > 0 ? yawnSleepOffUndamagedIterationRows(events, index, beforeRules.battlerByTurnOrder) : 0) : 0;
      if (yawnOffLead > 0) {
        commands.push(Object.freeze({
          type: "move-animation",
          eventSequence: event.sequence,
          battler: lastMoveAttacker ?? 0,
          timing: Object.freeze({ minimumFrames: yawnOffLead }),
        }));
      }
      const prePrintPause = anchorlessPrePrintPauseFrames(event) ?? futureAttackMissPauseFrames(event) ?? curseClampedStatPrintLead(events, index);
      if (prePrintPause !== null) {
        commands.push(Object.freeze({
          type: "move-animation",
          ...((beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) === 0 ? { actionTransition: true as const } : {}),
          eventSequence: event.sequence,
          battler: lastMoveAttacker ?? 0,
          timing: Object.freeze({ minimumFrames: prePrintPause }),
        }));
      }
      const endTurnWinHold = payload.messageId === "STRINGID_PLAYERDEFEATEDTRAINER1" ? endTurnWinHoldFrames(events, index) : null;
      if (endTurnWinHold !== null) {
        commands.push(Object.freeze({
          type: "move-animation",
          endTurnWinHold: true as const,
          ...((beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) === 0 ? { actionTransition: true as const } : {}),
          eventSequence: event.sequence,
          battler: lastMoveAttacker ?? 0,
          timing: Object.freeze({ minimumFrames: endTurnWinHold }),
        }));
      }
      if (event.provenance?.sourceLabel === CHARGE_TURN_SCRIPT && (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) === 0) {
        const rows = chargeTurnChainRows(events, index, actionSnapshot?.currentMove);
        if (rows > 0 && !chargeTailPresented) chargeChainCarry = { rows, attacker: actionSnapshot?.attacker, semiInvulnerable: SEMI_INVULNERABLE_STRIKE_MOVE_IDS.has(actionSnapshot?.currentMove ?? -1) };
        if (rows > 0) chargeMissCharger = { attacker: actionSnapshot?.attacker, presented: chargeTailPresented ? rows : 0 };
        chargeTailPresented = false;
      }
      if (payload.messageId === "STRINGID_EMPTYSTRING3" && event.provenance?.sourceLabel === CHARGE_TURN_SCRIPT) {
        const leadRows = chargeTurnBoxLeadRows(events, index, beforeRules);
        if (leadRows > 0) {
          chargeTailPresented = true;
          chargeBoxLeadRows = leadRows;
          chargeBoxDeferredRows = 0;
          chargeBoxShortened = chargePauseInHandoff && index === events.findIndex((candidate) => candidate.payload.kind !== "set-battler-pp-data");
          if (!chargeBoxShortened) {
            commands.push(Object.freeze({
              type: "move-animation",
              actionTransition: true as const,
              eventSequence: event.sequence,
              battler: lastMoveAttacker ?? 0,
              timing: Object.freeze({ minimumFrames: leadRows }),
            }));
          }
        }
      }
      const carriedRows = payload.messageId === "STRINGID_USEDMOVE" ? chargeChainCarry : null;
      if (carriedRows !== null) chargeChainCarry = null;
      const missCharger = payload.messageId === "STRINGID_USEDMOVE" ? chargeMissCharger : null;
      if (missCharger !== null) chargeMissCharger = null;
      // dig5b (Scene ON; T2D s7048 d13: the foe's Dig charge opens the player's locked turn, chb2's 8 box-lead rows before it, the player's Dig release misses): with no carry (the rows were
      // presented before the box) the miss print still owes dvd1's missing-receipt rows less those 8, unless its own locked press lead already carries them (the foe's, twoTurnSecondPrintLead).
      const presentedChargeMissLead = carriedRows === null && missCharger !== null && missCharger.presented > 0 && missCharger.attacker !== actionSnapshot?.attacker
        && chargeChainMissLeadApplies(events, index) && twoTurnSecondPrintLead(events, index, event, beforeRules, actionSnapshot, events[index - 1]) === null;
      const chargeChainMissLead = (carriedRows !== null && carriedRows.attacker !== actionSnapshot?.attacker && chargeChainMissLeadApplies(events, index)) || presentedChargeMissLead;
      const carryAbsorbedByMiss = carriedRows !== null && chargeChainCarryAbsorbedByMiss(carriedRows, events, index, actionSnapshot?.attacker);
      const carryAfterGlyph = !chargeChainMissLead && !carryAbsorbedByMiss && carriedRows !== null && carriedRows.attacker !== actionSnapshot?.attacker ? carriedRows.rows : 0;
      const carryBeforeGlyph = carriedRows !== null && carryAfterGlyph === 0 && !chargeChainMissLead && !carryAbsorbedByMiss ? carriedRows.rows : 0;
      const messageLinesNow = messageLines(
        event,
        index,
        events,
        currentField,
        switchInBattler,
        switchInIncoming,
        lastStatChange,
        lastFaintBattler,
        pendingStatusMessageBattler,
        lastMoveAttacker,
        pendingHeldItemEffectBattler,
        heldItems,
        actionSnapshot,
        opponentTrainer,
        { hp: liveHp[1], maxHP: currentField.opponent.maxHP },
      );
      commands.push(...promptGatedMessageCommands(Object.freeze({
        type: "message",
        eventSequence: event.sequence,
        lines: messageLinesNow,
        advance: "automatic",
        ...(selfConfusionOff ? { leadFrames: SELF_CONFUSION_OFF_PRE_PRINT_ROWS } : {}),
        ...(event.provenance?.sourceLabel === FOCUS_PUNCH_LOST_FOCUS_SCRIPT ? { leadFrames: focusPunchLostFocusPrePrintRows(commands, prePassHandoffHeld) } : {}),
        ...(playerChargePrintAfterModelledAction(events, index, beforeRules, actionSnapshot) || playerChargePrintAfterModelledAction(events, index, beforeRules, actionSnapshot, 1) ? { leadFrames: CHARGE_TURN_PLAYER_AFTER_ACTION_LEAD_ROWS - (actionSnapshot?.attacker === 0 ? chargeAfterActionOpenerShortfall(events, index) : 0) } : {}),
        ...(prePassHandoffHeld && followsFocusPunchPrePassPrint(events, index) ? {} : twoTurnSecondPrintLead(events, index, event, beforeRules, actionSnapshot, events[index - 1]) ?? {}),
        ...(chargeChainMissLead ? { leadFrames: CHARGE_CHAIN_SEMI_INVULNERABLE_MISS_LEAD_ROWS - (presentedChargeMissLead ? missCharger!.presented : 0) } : {}),
        ...(carryBeforeGlyph > 0 ? { leadFrames: (twoTurnSecondPrintLead(events, index, event, beforeRules, actionSnapshot, events[index - 1])?.leadFrames ?? 0) + carryBeforeGlyph } : {}),
        ...(endTurnChainLeadRows(events, index, (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) === 0, beforeRules.battlerByTurnOrder) > 0
          ? { leadFrames: endTurnChainLeadRows(events, index, (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) === 0, beforeRules.battlerByTurnOrder) } : {}),
        ...((beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0 && cuteCharmAfterRecoilRows(events, index, true) > 0 ? { leadFrames: cuteCharmAfterRecoilRows(events, index, true) } : {}),
        ...((beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) === 0 && itemHealPrintAfterMissNoAnimationRows(events, index) > 0 ? { leadFrames: itemHealPrintAfterMissNoAnimationRows(events, index) } : {}),
        ...((beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) === 0 && itemHealPrintAfterUndergroundMissNoAnimationRows(events, index) > 0 ? { leadFrames: itemHealPrintAfterUndergroundMissNoAnimationRows(events, index) } : {}),
        ...((beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) === 0 && itemHealPrintAfterPoisonTickNoAnimationRows(events, index) > 0 ? { leadFrames: itemHealPrintAfterPoisonTickNoAnimationRows(events, index) } : {}),
        ...((beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) === 0 && sideStatusWoreOffPrintAfterSleepIconRows(events, index) > 0 ? { leadFrames: sideStatusWoreOffPrintAfterSleepIconRows(events, index) } : {}),
        ...(usedPrintAfterConfusionCureBerryLeadRows(events, index) > 0 ? { leadFrames: usedPrintAfterConfusionCureBerryLeadRows(events, index) } : {}),
        ...((beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) === 0 && calledMoveUsedPrintAfterMetronomeLeadRows(events, index) > 0 ? { leadFrames: calledMoveUsedPrintAfterMetronomeLeadRows(events, index) } : {}),
        ...(weatherPrintAfterConfusionCureBerryLeadRows(events, index) > 0 ? { leadFrames: weatherPrintAfterConfusionCureBerryLeadRows(events, index) } : {}),
        ...(destinyBondTookFoePrintLeadRows(events, index) > 0 ? { leadFrames: destinyBondTookFoePrintLeadRows(events, index) } : {}),
        ...(futureSightCastPrintLeadRows(event, (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) === 0) > 0 ? { leadFrames: FUTURE_SIGHT_CAST_PRINT_LEAD_ROWS } : {}),
        ...(chargeBoxDeferredRows > 0 && payload.messageId !== "STRINGID_EMPTYSTRING3" && event.provenance?.sourceLabel === CHARGE_TURN_SCRIPT ? { leadFrames: chargeBoxDeferredRows } : {}),
        ...(payload.messageId === "STRINGID_TARGETFAINTED"
          || payload.messageId === "STRINGID_ATTACKERFAINTED"
          ? { faintBattler: lastFaintBattler! }
          : {}),
        ...(payload.messageId === "STRINGID_ATTACKERFAINTED" && (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0 && explosionAttackerFaintPrint(events, index) ? { explosionAttackerFaint: true as const } : {}),
        noCursor: TERMINAL_SEAM_QUOTE_MESSAGE_IDS.has(payload.messageId),
        // rar1: Scene ON accepts its press 1 row later (print + glyph count, as the ROM; labs rar1-roar[b]-{onix,pikachu,butterfree}-on: base -2 on the odd press grid, 0 after; T2 s2 d11 -17);
        // Scene OFF is exact at the old row (the same labs -off: +2 with the lead), so it keeps it.
        ...(payload.messageId === "STRINGID_PKMNWASDRAGGEDOUT" && sceneOnMoveAnimationSeen ? { leadFrames: 1 } : {}),
        // fpr1: the hit's Substitute print comes from Cmd_healthbarupdate (battle_script_commands.c:1818), whose controller exec starts one row after the
        // hp-bar start row the engine's message command inherits: the first glyph (and so the `\p` accept) is 1 row after the engine's (labs fpr1-sub*, both scenes).
        ...(payload.messageId === "STRINGID_SUBSTITUTEDAMAGED" ? { leadFrames: SUBSTITUTE_DAMAGED_PRINT_LEAD_ROWS } : {}),
        // msg175 (docs/msg175-used-message-duration.md): the attackstring print runs one glyph per row, first glyph -> final
        // glyph G in exactly its printable length L (line breaks cost no row; 67 / 67 ROM uses, both scenes), and the next
        // presented event starts on G + 1. So the typing term is L itself, never the 24-frame `MESSAGE_TIMING` floor: the
        // route-scoped hold (`docs/battle-message-pacing-ground-truth.md` §3.3, the 23-glyph "…used\nSPLASH!" clears at
        // +62) and off108's source-pause hold both count from G.
        timing: payload.messageId === "STRINGID_USEDMOVE"
          ? Object.freeze({
            minimumFrames: 0,
            holdFrames: (usedMessageHoldFrames > 0
              ? usedMessageHoldFrames
              : sourcePauseUsedMoveHoldFrames(events, index, (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) === 0) ?? 0) + carryAfterGlyph,
          })
          : payload.messageId === "STRINGID_RETURNMON"
            ? returnMonPursuitPause(events, index)
              ? Object.freeze({ minimumFrames: PURSUIT_RETURN_MON_MINIMUM_FRAMES, holdFrames: RETURN_MON_TIMING.holdFrames + PURSUIT_INTERCEPT_PAUSE_ROWS })
              : RETURN_MON_TIMING
            : payload.messageId === "STRINGID_SWITCHINMON"
              ? switchInBattler === 0 && event.provenance?.sourceLabel === "BattleScript_DoSwitchOut"
                ? voluntaryPlayerSwitchInMessageTiming(messageLinesNow)
                : switchInBattler === 1 && event.provenance?.sourceLabel === "BattleScript_EffectBatonPass"
                  ? Object.freeze({ minimumFrames: SWITCH_IN_MESSAGE_TIMING.minimumFrames, holdFrames: SWITCH_IN_MESSAGE_TIMING.holdFrames + BATON_PASS_SWITCH_IN_PRINT_HOLD_FRAMES })
                  : SWITCH_IN_MESSAGE_TIMING
              : (() => {
                const base = selfConfusionOff
                  ? SELF_CONFUSION_OFF_HIT_MESSAGE_TIMING
                  : ((beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0 || event.provenance?.sourceLabel === CONFUSION_NO_MORE_HEAD_SCRIPT)
                    && preMoveOffUsedPrintTiming(events, index) !== null
                  ? preMoveOffUsedPrintTiming(events, index)!
                  : (moveInflictedStatusFailed(events, index) ? ((beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0 ? WAITMESSAGE_LONG_TIMING : MOVE_INFLICTED_STATUS_FAILED_SCENE_ON_TIMING) : null)
                  ?? messageTimingFromSourceProvenance(event, sceneOnMoveAnimationSeen, (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0, events[index - 1]?.payload.kind === "switch-in-animation")
                  ?? (WAITMESSAGE_LONG_MESSAGE_IDS.has(payload.messageId) || payload.messageId === SUBSTITUTE_FADED_MESSAGE_ID
                  ? WAITMESSAGE_LONG_TIMING
                  : MESSAGE_TIMING);
                const critHandoff = (tripleKickCritBeforeContinuingBox(events, index) ? TRIPLE_KICK_CRIT_HANDOFF_EXTRA_ROWS : 0) + (critMessageBeforeResultMessage(events, index) || dreamEaterCritMessage(events, index) || multiHitLoopCritBeforeBox(events, index) ? CRIT_TO_RESULT_MESSAGE_HANDOFF_ROWS : critMessageBeforeKnockOff(events, index) || critMessageBeforeUproarSecondary(events, index) ? CRIT_TO_KNOCKOFF_HANDOFF_ROWS : substituteFadedBeforeResultMessage(events, index) ? SUBSTITUTE_FADED_TO_RESULT_MESSAGE_ROWS : enduredMessageBeforeResultMessage(events, index) ? ENDURED_TO_RESULT_MESSAGE_HANDOFF_ROWS : hitAllResultMessageBeforeBox(events, index) ? HIT_ALL_RESULT_TO_BOX_HANDOFF_ROWS : hitAllCritMessageBeforeBox(events, index) ? HIT_ALL_CRIT_TO_BOX_HANDOFF_ROWS : multiHitResultBeforeHitsPrint(events, index) ? MULTI_HIT_RESULT_TO_HITS_PRINT_ROWS : tripleKickResultBeforeHitsPrint(events, index) ? TRIPLE_KICK_RESULT_TO_HITS_PRINT_ROWS : 0);
                const timing = substituteFadedBeforeCritMessage(events, index) ? Object.freeze({ minimumFrames: base.minimumFrames, holdFrames: SUBSTITUTE_FADED_TO_CRIT_MESSAGE_ROWS }) : focusPunchPrePassMessageTiming(events, index, base, prePassHandoffHeld) ?? safeguardProtectedMessageTiming(events, index, base) ?? tripleKickEndMessageTiming(events, index, base) ?? chargeBoxShortTiming(events, index, chargeBoxShortened ? chargeBoxLeadRows : 0, (rows) => { chargeBoxDeferredRows = rows; }) ?? chargeTurnEmptyBoxTiming(events, index) ?? hitAllLoopEmptyBoxTiming(events, index)
                  ?? (critHandoff > 0 ? Object.freeze({ minimumFrames: base.minimumFrames, holdFrames: base.holdFrames + critHandoff }) : base);
                if ((beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0 && event.provenance?.sourceLabel === BERRY_CURE_CHOSEN_STATUS_SCRIPT && berryCureAfterSleepIconExecutions(events, index) !== null) {
                  return Object.freeze({ minimumFrames: timing.minimumFrames, holdFrames: timing.holdFrames + BERRY_CURE_SLP_PRINT_HOLD_EXTRA_ROWS });
                }
                if ((beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0 && event.provenance?.sourceLabel === MULTI_HIT_LOOP_NESTED_ITEM_HEAL && multiHitLoopOffNestedBox(events, index) === null && itemHealAfterHitAllLoop(events, index)
                  && heldItemEffectOffHoldFrames(events, index, false) !== null) {
                  return Object.freeze({ minimumFrames: timing.minimumFrames, holdFrames: timing.holdFrames + HIT_ALL_LOOP_ITEM_HEAL_OFF_PRINT_EARLY_ROWS });
                }
                if ((beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0) {
                  const confusionToInLove = preMoveOffConfusionToInLoveHeadExtraRows(events, index);
                  if (confusionToInLove > 0) return Object.freeze({ minimumFrames: timing.minimumFrames, holdFrames: timing.holdFrames + confusionToInLove });
                }
                const whiteHerbTail = whiteHerbNextUsedPrintTailRows(events, index);
                if (whiteHerbTail > 0) return Object.freeze({ minimumFrames: timing.minimumFrames, holdFrames: timing.holdFrames + whiteHerbTail });
                const confuseTail = confuseResultMessageTailRows(events, index);
                if (confuseTail > 0) return Object.freeze({ minimumFrames: timing.minimumFrames, holdFrames: timing.holdFrames + confuseTail });
                const resultToConfusion = (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) === 0 ? resultMessageBeforeConfusionSecondaryRows(events, index) : 0;
                if (resultToConfusion > 0) return Object.freeze({ minimumFrames: timing.minimumFrames, holdFrames: timing.holdFrames + resultToConfusion });
                const resultToWrap = resultMessageBeforeWrapSecondaryRows(events, index);
                if (resultToWrap > 0) return Object.freeze({ minimumFrames: timing.minimumFrames, holdFrames: timing.holdFrames + resultToWrap });
                const noMoreToInLove = (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) === 0 ? confusedNoMoreToInLoveHeadRows(events, index) : 0;
                if (noMoreToInLove > 0) return Object.freeze({ minimumFrames: timing.minimumFrames, holdFrames: timing.holdFrames + noMoreToInLove });
                if (payload.messageId === "STRINGID_THEWALLSHATTERED") {
                  return Object.freeze({ minimumFrames: timing.minimumFrames, holdFrames: timing.holdFrames + BRICK_BREAK_WALL_PRINT_TAIL_ROWS });
                }
                if (actionSnapshot?.attacker === 0 && playerChargePrintAfterModelledAction(events, index, beforeRules, actionSnapshot) && chargeTurnStatTiming(events, index + 1, beforeRules)?.chargeBox !== true && !nextMessageIsDamagingWeatherTick(events, index) && !nextMessageIsStatusTick(events, index) && !nextMessageIsSpeedBoostTick(events, index)) {
                  return Object.freeze({ minimumFrames: timing.minimumFrames, holdFrames: timing.holdFrames + CHARGE_TURN_PLAYER_AFTER_ACTION_HOLD_ROWS + (nextMessageIsWrapTick(events, index) ? 0 : chargeAfterActionOpenerShortfall(events, index)) });
                }
                if ((beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0) {
                  const weatherPause = weatherContinuesOffPauseRows(event);
                  if (weatherPause > 0) return Object.freeze({ minimumFrames: timing.minimumFrames, holdFrames: timing.holdFrames + weatherPause });
                }
                if (payload.messageId === "STRINGID_HITXTIMES" && multiHitResultBeforeHitsPrint(events, index - 1) && multiHitLoopSceneOff(events, index) && !nextMessageIsActionHead(events, index)) {
                  return Object.freeze({ minimumFrames: timing.minimumFrames, holdFrames: Math.max(0, timing.holdFrames - MULTI_HIT_RESULT_TO_HITS_PRINT_ROWS) });
                }
                if (event.provenance?.sourceLabel === "BattleScript_FocusBandActivates") {
                  const sceneOff = (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0;
                  return Object.freeze({ minimumFrames: timing.minimumFrames, holdFrames: timing.holdFrames + (sceneOff ? FOCUS_BAND_OFF_HOLD_TO_PRINT_ROWS : events[index + 1]?.provenance?.sourceLabel === "BattleScript_HitFromAtkAnimation" && events[index + 1]!.payload.kind === "message" ? FOCUS_BAND_ON_PRINT_HOLD_ROWS : 0) });
                }
                if (payload.messageId === "STRINGID_PKMNTOOKFOE" && event.provenance?.sourceLabel === "BattleScript_DestinyBondTakesLife") {
                  return Object.freeze({ minimumFrames: timing.minimumFrames, holdFrames: timing.holdFrames + DESTINY_BOND_PRINT_HOLD_ROWS });
                }
                return timing;
              })(),
      }), payload.messageId));
      if (payload.messageId !== "STRINGID_EMPTYSTRING3" && event.provenance?.sourceLabel === CHARGE_TURN_SCRIPT) chargeBoxDeferredRows = 0;
      if (payload.messageId === "STRINGID_USEDMOVE" || payload.messageId === "STRINGID_EMPTYSTRING3") {
        pauseOpenerIndex = index;
        pauseOpenerCommands = commands.length;
        // chg161: the charge-turn box starts on off108's G + 1 (a USEDMOVE ends on G), so the Scene OFF pause counts it.
        pauseOpenerFrames = chargeTurnEmptyBoxTiming(events, index)?.minimumFrames ?? 0;
      }
      pendingStatusMessageBattler = null;
      pendingHeldItemEffectBattler = null;
      continue;
    }
    if (payload.kind === "trainer-slide-in" || payload.kind === "trainer-slide-out") {
      commands.push(Object.freeze({
        type: "trainer-slide",
        eventSequence: event.sequence,
        battler: singlesBattler(payload.battler, "trainer slide"),
        direction: payload.kind === "trainer-slide-in" ? "in" as const : "out" as const,
        // lrc1: the loss tail's printstring shows 3 rows after the slide settles (LOSS_TRAINER_SLIDE_PRINT_GAP_FRAMES). wtl1: the win
        // tail's slide (BattleScript_FrontierTrainerBattleWon_LoseTexts) has the same 3 rows and a 14-row lead from the press.
        timing: payload.kind === "trainer-slide-in" && event.provenance?.sourceLabel === LOSS_TAIL_SCRIPT_LABEL
          ? (lossTailHasRecall(events, index) ? LOSS_TAIL_TRAINER_SLIDE_TIMING : LOSS_TAIL_NO_RECALL_TRAINER_SLIDE_TIMING)
          : payload.kind === "trainer-slide-in" && event.provenance?.sourceLabel === WIN_TAIL_SCRIPT_LABEL
            ? WIN_TAIL_TRAINER_SLIDE_TIMING
            : TRAINER_SLIDE_TIMING,
      }));
      continue;
    }
    if (payload.kind === "animation") {
      const weather = weatherContinuesAnimationOf(payload);
      if (weather !== null) {
        // wth236: Scene ON draws the weather body (battleResolutionPresentationRender.ts weatherContinuesBodyEffect); Scene OFF
        // skips the animation entirely (HITMARKER_NO_ANIMATIONS precedes the weather branch of Cmd_playanimation_var); Rain / Sun's
        // Pausex20 is the print's hold (sbx3).
        if ((beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) === 0) {
          commands.push(Object.freeze({
            type: "general-animation",
            eventSequence: event.sequence,
            battler: 0,
            animation: weather,
            animated: true,
            // sst1's "buffeted" rows are etp1's print lead (damagingWeatherLoopLeadRows), not this command's tail.
            timing: Object.freeze({ minimumFrames: weatherContinuesCommandFrames(weather) }),
          }));
        }
        continue;
      }
    }
    if (payload.kind === "animation" && payload.animationId === "FOCUS_PUNCH_SETUP") {
      const battler = singlesBattler(payload.battler ?? -1, "focus punch setup");
      // gBattleSpritesDataPtr->battlerData[].behindSubstitute at the turn's start = the battler's STATUS2_SUBSTITUTE.
      const behindSubstitute = (beforeRules.battlers[battler]!.status2 & FOCUS_PUNCH_STATUS2_SUBSTITUTE) !== 0;
      commands.push(Object.freeze({
        type: "general-animation",
        eventSequence: event.sequence,
        battler,
        animation: "FOCUS_PUNCH_SETUP",
        ...(prePassHandoffHeld ? {} : { unheldPrePass: true as const }),
        timing: Object.freeze({
          minimumFrames: behindSubstitute ? FOCUS_PUNCH_SETUP_BEHIND_SUBSTITUTE_COMMAND_FRAMES : FOCUS_PUNCH_SETUP_COMMAND_FRAMES,
        }),
      }));
      continue;
    }
    if (payload.kind === "animation" && payload.animationId === "CASTFORM_CHANGE") {
      // cff230 / cff232: General_CastformChange plays in both scenes (Cmd_docastformchangeanimation has no NO_ANIMATIONS test and the
      // oracle shows the same 117 rows with Scene OFF); behind a Substitute the ROM skips it.
      const argument = Number(payload.arguments[0]);
      if (
        Number.isInteger(argument) && (argument & CASTFORM_CHANGE_SUBSTITUTE) === 0
        && (payload.battler === 0 || payload.battler === 1)
      ) {
        // cff232: the weather loop's battler-1 iteration (the weather print is the event right before; a send-in's is not) costs 3 rows.
        const extra = payload.battler === 1 && events[index - 1]?.payload.kind === "message" ? CASTFORM_CHANGE_WEATHER_LOOP_FRAMES : 0;
        commands.push(Object.freeze({
          type: "general-animation",
          eventSequence: event.sequence,
          battler: payload.battler,
          animation: "CASTFORM_CHANGE",
          castformForm: argument,
          ...(extra === 0 ? {} : { castformLeadExtra: extra }),
          timing: Object.freeze({ minimumFrames: CASTFORM_CHANGE_COMMAND_FRAMES + extra }),
        }));
      }
      continue;
    }
    if (payload.kind === "animation" && payload.animationId === "SUBSTITUTE_FADE") {
      substituteFades.push({
        at: commands.length, battler: singlesBattler(payload.battler ?? -1, "substitute fade"), sequence: event.sequence,
      });
      continue;
    }
    if (payload.kind === "animation" && payload.animationId === "STATS_CHANGE") {
      const params = statsChangeParams(Number(payload.arguments[0]));
      if (params !== null) {
        const afterResult = allStatsUpAfterResultMessage(events, index);
        const execLead = (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) === 0 ? HP_STATS_CHANGE_EXEC_TAIL_FRAMES - HP_STATS_CHANGE_TAIL_FRAMES : 0;
        const satkDown2 = satkDown2AfterResultMessage(events, index);
        const satkDown2Crit = satkDown2AfterCritMessage(events, index);
        const resultLead = afterResult ? ALL_STATS_UP_AFTER_RESULT_MESSAGE_EXEC_ROWS - execLead : satkDown2 ? SATK_DOWN2_AFTER_RESULT_SE_ROWS : satkDown2Crit ? SATK_DOWN2_AFTER_CRIT_ROWS : 0;
        const seGate = sgs134RequestSeGate(events, index, (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0) + resultLead;
        const afterChargeBox = chargeTurnStatTiming(events, index - 1, beforeRules)?.chargeBox === true;
        statsChanges.push({
          at: commands.length, battler: singlesBattler(payload.battler ?? -1, "stats change"), sequence: event.sequence,
          argument: params.animArg, frames: seGate + statsChangeSpan(params).addedRows, seGate,
          extraHold: afterResult ? ALL_STATS_UP_PRINT_EXTRA_HOLD_ROWS + execLead : satkDown2 ? SATK_DOWN2_AFTER_RESULT_PRINT_ROWS - SATK_DOWN2_AFTER_RESULT_SE_ROWS
            : event.provenance?.sourceLabel === "BattleScript_StatDown" ? ((beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) === 0 ? STAT_DOWN_SECONDARY_PRINT_HOLD_ROWS : STAT_DOWN_SECONDARY_PRINT_HOLD_ROWS_OFF) : afterChargeBox ? STATS_CHANGE_AFTER_CHARGE_BOX_HOLD_ROWS : 0,
        });
      }
      continue;
    }
    if (
      payload.kind === "animation"
      && payload.animationId === "HELD_ITEM_EFFECT"
    ) {
      pendingHeldItemEffectBattler = singlesBattler(
        payload.battler ?? -1,
        "held-item effect animation",
      );
      const { lead: baseLead } = heldItemEffectExecutionsAndLead(events, index);
      const weatherPrevious = commands[commands.length - 1];
      const tickPrevious = events[index - 1]?.payload;
      const tickBarRows = tickPrevious?.kind === "hp-change" && tickPrevious.battler !== undefined
        ? battleHealthBarAnimationFrames({ maxHp: (tickPrevious.battler === 0 ? currentField.player : currentField.opponent).maxHP, from: tickPrevious.from, to: tickPrevious.to }) + 1 : null;
      const idleWeatherEarlyRows = (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) === 0 && weatherPrevious?.type === "general-animation"
        ? HELD_ITEM_EFFECT_IDLE_CONTROLLER_EARLY_ROWS.get(weatherPrevious.animation) : undefined;
      const lead = commands.length === playerSendInEnd ? HELD_ITEM_EFFECT_AFTER_SEND_IN_LEAD_FRAMES
        : commands.length === foeSendInEnd && baseLead === HELD_ITEM_EFFECT_RESTART_LEAD_FRAMES ? HELD_ITEM_EFFECT_AFTER_FOE_SEND_IN_LEAD_FRAMES
        : idleWeatherEarlyRows !== undefined && baseLead === HELD_ITEM_EFFECT_RESTART_LEAD_FRAMES ? baseLead - idleWeatherEarlyRows
        : heldItemEffectAfterWeatherEndPrintLead(events, index) !== null ? heldItemEffectAfterWeatherEndPrintLead(events, index)!
        : heldItemEffectAfterThrashConfusesLead(events, index) !== null ? heldItemEffectAfterThrashConfusesLead(events, index)!
        : heldItemEffectAfterSideStatusWoreOffLead(events, index) !== null ? heldItemEffectAfterSideStatusWoreOffLead(events, index)!
        : heldItemEffectAfterNonPrintPredecessorLead(events, index, baseLead) !== null ? heldItemEffectAfterNonPrintPredecessorLead(events, index, baseLead)!
        : baseLead === HELD_ITEM_EFFECT_RESTART_LEAD_FRAMES && heldItemEffectAfterParalysisRemoveItemLead(events, index) !== null ? heldItemEffectAfterParalysisRemoveItemLead(events, index)!
        : baseLead === HELD_ITEM_EFFECT_RESTART_LEAD_FRAMES
          ? heldItemEffectAfterBatonPassLead(events, index) ?? heldItemEffectAfterWhiteHerbItemLead(events, index) ?? heldItemEffectAfterIngrainHealLead(events, index) ?? heldItemEffectAfterBurnPoisonIconLead(events, index) ?? heldItemEffectAfterStatusIconLead(events, index, weatherPrevious) ?? heldItemEffectAfterSpeedBoostPrintLead(events, index) ?? heldItemEffectAfterEnd2PrintLead(events, index)
            ?? heldItemEffectAfterEndTurnTailLead(events, index, tickBarRows) ?? heldItemEffectAfterPrintLead(events, index) ?? heldItemEffectAfterAsleepLead(events, index) ?? heldItemEffectAfterYawnSleepLead(events, index) ?? heldItemEffectAfterItemHealLead(events, index) ?? baseLead
        : baseLead === HELD_ITEM_EFFECT_CONTINUE_LEAD_FRAMES && events[index - 1]?.provenance?.sourceLabel === "BattleScript_RainContinuesOrEnds" && heldItemEffectAfterEndTurnTailLead(events, index) !== null
          ? heldItemEffectAfterEndTurnTailLead(events, index)!
        : baseLead === HELD_ITEM_EFFECT_CONTINUE_LEAD_FRAMES && CONFUSION_CURE_BERRY_SCRIPTS.has(event.provenance?.sourceLabel ?? "") && heldItemEffectAfterPrintLead(events, index) !== null
          ? heldItemEffectAfterPrintLead(events, index)!
        : baseLead === HELD_ITEM_EFFECT_CONTINUE_LEAD_FRAMES && heldItemEffectAfterStatDownPrintLead(events, index) !== null ? heldItemEffectAfterStatDownPrintLead(events, index)!
        : baseLead === HELD_ITEM_EFFECT_CONTINUE_LEAD_FRAMES && itemHealAfterMirrorCoatHit(events, index) ? baseLead + HELD_ITEM_AFTER_MIRROR_COAT_LEAD_ROWS
        : baseLead === HELD_ITEM_EFFECT_CONTINUE_LEAD_FRAMES && itemHealAfterHitAllLoop(events, index) ? baseLead - HELD_ITEM_AFTER_HIT_ALL_LEAD_DELTA
        : baseLead === HELD_ITEM_EFFECT_CONTINUE_LEAD_FRAMES && itemHealAfterResultMessage(events, index, baseLead)
          ? baseLead - HELD_ITEM_AFTER_MESSAGE_LEAD_DELTA_ON
        : baseLead === HELD_ITEM_EFFECT_CONTINUE_LEAD_FRAMES && heldItemEffectMessageToMoveEndRows(events, index) !== null
          ? heldItemEffectMessageToMoveEndRows(events, index)! + HELD_ITEM_AFTER_EFFECT_MESSAGE_LEAD_ROWS
        : baseLead;
            heldItemEffects.push({
        at: commands.length, battler: pendingHeldItemEffectBattler, sequence: event.sequence,
        frames: HELD_ITEM_EFFECT_COMMAND_FRAMES + lead - berryCureAfterStatusIconEarlyRows(events, index) - heldItemEffectAfterFreezeIconEarlyRows(events, index),
        afterStatus: events[index - 1]?.payload.kind === "set-battler-status-data" && commands[commands.length - 1]?.type === "status",
        animation: "HELD_ITEM_EFFECT",
        ...(event.provenance?.sourceLabel === BERRY_CURE_SLP_SCRIPT ? { berryCureSlp: true } : {}),
      });
      continue;
    }
    if (payload.kind === "animation" && payload.animationId === "ITEM_STEAL") {
      const seGate = sgs134RequestSeGate(events, index);
      heldItemEffects.push({
        at: commands.length, battler: singlesBattler(payload.battler ?? -1, "item steal animation"), sequence: event.sequence,
        frames: itemStealCommandFrames(seGate), afterStatus: false, animation: "ITEM_STEAL", ...(seGate > 0 ? { seGate } : {}),
      });
      continue;
    }
    if (payload.kind === "animation" && payload.animationId === "ITEM_KNOCKOFF") {
      const battler = singlesBattler(payload.battler ?? -1, "item knocked off animation");
      const seGate = sgs134RequestSeGate(events, index);
      heldItemEffects.push({
        at: commands.length, battler, sequence: event.sequence, frames: itemKnockoffCommandFrames(battler, seGate),
        afterStatus: false, animation: "ITEM_KNOCKOFF", ...(seGate > 0 ? { seGate } : {}),
      });
      continue;
    }
    if (payload.kind === "animation" && (payload.animationId === "WISH_HEAL" || payload.animationId === "FUTURE_SIGHT_HIT" || payload.animationId === "DOOM_DESIRE_HIT" || payload.animationId === "FOCUS_BAND" || payload.animationId === "INGRAIN_HEAL")) {
      const bandGate = payload.animationId === "FOCUS_BAND" ? focusBandSeGate(events, index, currentField) : 0;
      const ingrainHealOnGate = payload.animationId !== "INGRAIN_HEAL" ? 0
        : ingrainHealAfterPrint(events, index) !== null ? INGRAIN_HEAL_AFTER_PRINT_ON_ROWS
        : ingrainHealAfterSendOut(events, index) ? INGRAIN_HEAL_AFTER_SEND_OUT_ON_ROWS
        : ingrainHealAfterPoisonTick(events, index) ? ingrainHealAfterPoisonTickOnRows(events, index) : 0;
      heldItemEffects.push({
        at: commands.length, battler: singlesBattler(payload.battler ?? -1, "general animation"), sequence: event.sequence,
        frames: payload.animationId === "WISH_HEAL" ? WISH_HEAL_COMMAND_FRAMES - (hitWishHealFollows(events, index - 3) ? WISH_HEAL_AFTER_HIT_COMMAND_EARLY_ROWS : 0) + (wishHealAfterFailedPrint(events, index, null) ? WISH_HEAL_AFTER_FAILED_PRINT_ON_ROWS : 0)
          : payload.animationId === "INGRAIN_HEAL" ? INGRAIN_HEAL_COMMAND_FRAMES + ingrainHealOnGate
          : payload.animationId === "FUTURE_SIGHT_HIT" ? FUTURE_SIGHT_HIT_COMMAND_FRAMES : payload.animationId === "DOOM_DESIRE_HIT" ? DOOM_DESIRE_HIT_COMMAND_FRAMES : FOCUS_BAND_COMMAND_FRAMES + bandGate,
        afterStatus: false, animation: payload.animationId, ...(bandGate + ingrainHealOnGate !== 0 ? { seGate: bandGate + ingrainHealOnGate } : {}),
      });
      continue;
    }
    if (payload.kind === "animation" && payload.animationId === "TURN_TRAP") {
      // trp1: Scene ON only (the kernel emits the receipt past Cmd_playanimation's HITMARKER_NO_ANIMATIONS / semi-invulnerable branches;
      // Scene OFF's Pausex20 is the WSH1_OFF_HOLD_LEAD hold on the print). Behind a Substitute the ROM skips it (the insert below).
      const trapMove = Number(payload.arguments[0] ?? 0);
      const trapGate = sgs134RequestSeGate(events, index, false, turnTrapSilentCheckRows(events, index, beforeRules));
      const statusTick = statusTickBeforeTurnTrap(events, index);
      const statusTickLead = statusTick === null ? 0 : Math.max(
        TURN_TRAP_AFTER_STATUS_TICK_LEAD_ROWS,
        TURN_TRAP_AFTER_STATUS_TICK_SE_GATE_ROWS - 1 - battleHealthBarAnimationFrames({ maxHp: (statusTick.battler === 0 ? currentField.player : currentField.opponent).maxHP, from: statusTick.from, to: statusTick.to }),
      );
      const trapLead = (statusTick === null ? turnTrapAfterPrintLeadRows(events, index) : statusTickLead) + turnTrapWeatherLoopTailRows(events, index, beforeRules.battlerByTurnOrder, false);
      const trapLaunchRows = trapGate > 0 && turnTrapAfterWeatherHit(events, index) ? Math.max(trapLead, trapGate + TURN_TRAP_AFTER_WEATHER_HIT_SCRIPT_ROWS) : trapGate + trapLead;
      heldItemEffects.push({
        at: commands.length, battler: singlesBattler(payload.battler ?? -1, "turn trap animation"), sequence: event.sequence,
        frames: trapLaunchRows + TURN_TRAP_COMMAND_FRAMES[turnTrapBranchOf(trapMove)], afterStatus: false, animation: "TURN_TRAP", trapMove,
        ...(trapLaunchRows > 0 ? { seGate: trapLaunchRows } : {}),
      });
      continue;
    }
    if (
      payload.kind === "animation"
      && (
        payload.animationId === "MOVE_ANIMATION"
        || payload.animationId === "SCENE_OFF_ATTACK_PAUSE"
      )
    ) {
      const battler = singlesBattler(payload.battler ?? -1, "attack pause");
      if (payload.animationId === "MOVE_ANIMATION") {
        const animation = battleMoveAnimationRequest(battler, payload.target, payload.arguments);
        sceneOnMoveTarget = animation.target === battler ? null : animation.target;
        sceneOnMoveAnimationSeen = true;
        const presentedSinceUsedAtAttack = commandsPresentedSinceUsedPrint(events, pauseOpenerIndex, commands.slice(pauseOpenerCommands), field);
        commands.push(Object.freeze({
          type: "move-animation",
          eventSequence: event.sequence,
          battler,
          animation,
          // An unadapted move retains a bounded pause, explicitly reported by
          // the readiness registry. No substitute effect receives exact credit.
          timing: Object.freeze({
            minimumFrames: SCENE_OFF_MOVE_PAUSE_FRAMES + (animation.moveId === MOVE_GROWL ? growlCryWaitFrames(fieldBattler(field, battler).species) : 0), ...moveAnimationSeGateTiming(events, index), ...moveAnimationScriptLeadTiming(events, index, presentedSinceUsedAtAttack, animation.moveId),
            ...hiddenFoeLightScreenTail(moveAnimationScriptTailTiming(events, index, usedMoveInstructionExecution, presentedSinceUsedAtAttack, animation.moveId), animation.moveId, battler, hitTargetSpriteInvisible(events, index, beforeRules, afterRules, 1), chargeBoxLeadRows),
            ...chargeBoxLeadSoundLead(bdt1BodySoundLead(events, index, animation.moveId, prePassHandoffHeld), chargeBoxLeadRows, chargeBoxDeferredRows),
            ...(chargeBoxLeadRows > 0 ? { chargeBodyPostTrim: true as const } : {}),
          }),
        }));
        chargeBoxLeadRows = 0;
        continue;
      }
      const hit = nextHitAnimation(events, index);
      if (hit === null) {
        // An attack receipt without a hit receipt has no target hit/drain
        // choreography. Existing typed effect/status commands own its
        // controller-specific presentation; Scene OFF still runs
        // BattleScript_Pausex20 for it (off108, ISSUES #167).
        const pause = payload.animationId === "SCENE_OFF_ATTACK_PAUSE"
          ? sceneOffNoHitPauseFrames(events, index, pauseOpenerIndex, commands.slice(pauseOpenerCommands), pauseOpenerFrames)
          : null;
        if (pause !== null) {
          commands.push(Object.freeze({
            type: "move-animation",
            eventSequence: event.sequence,
            battler,
            timing: Object.freeze({ minimumFrames: pause }),
          }));
        }
        continue;
      }
      if (usedMoveInstructionExecution === null) continue;
      const hitExecution = instructionExecutionOf(hit);
      // The interpreter provenance counts Cmd_pause's initial execution plus
      // each of B_WAIT_TIME_SHORT's blocked retries. The visual command owns
      // that source pause below, so exclude those callback executions before
      // applying the same attack-string-to-hit formula used by the controller
      // MOVE_ANIMATION receipt.
      // eqk1: Magnitude's pause SHORT, print and `waitmessage B_WAIT_TIME_LONG` (used print -> print + 64 rows) are presented by the message commands (ROM first SE was +36 OFF otherwise).
      const magnitudePrint = events[index - 1];
      const magnitudeWaitRows = magnitudePrint?.payload.kind === "message" && magnitudePrint.payload.messageId === "STRINGID_MAGNITUDESTRENGTH"
        ? instructionExecutionOf(magnitudePrint) - usedMoveInstructionExecution + WAITMESSAGE_LONG_HOLD_FRAMES
        : 0;
      const executedPauseCallbacks =
        payload.animationId === "SCENE_OFF_ATTACK_PAUSE"
          ? SCENE_OFF_MOVE_PAUSE_FRAMES + 1 + magnitudeWaitRows
          : 0;
      // mxp1: Self-Destruct / Explosion run `tryexplosion; setatkhptozero; waitstate` before the animation; the user's `hp` command presents those rows, so the
      // body spans only the animation instruction to the hit (ROM labs eqk1-{expl,sd}-{p,f}-off: attackanimation -> hitanimation 43 rows, was 48).
      const explosionFamily = payload.animationId === "SCENE_OFF_ATTACK_PAUSE" && (lastUsedCurrentMove === 120 || lastUsedCurrentMove === 153);
      const wallShatteredPrint = brickBreakWallShatteredPrint(events, index);
      // mho1: a hit 2+ of a DoMultiHit / DoTripleKickAttack loop counts from the previous iteration's `printstring STRINGID_EMPTYSTRING3` (the loop point
      // BattleScript_MultiHitLoop / TripleKickLoop restarts after it), not from the move's USEDMOVE print: the ROM's hit spacing is constant per hit.
      const loopBox = payload.animationId === "SCENE_OFF_ATTACK_PAUSE" && MULTI_HIT_LOOP_BOX_EXTRA_ROWS.has(event.provenance?.sourceLabel ?? "") ? multiHitLoopPreviousBox(events, index) : null;
      // A script the loop called in between (the item-heal chain after a hit) has controller waits that are not instruction rows, so the pause counts from that chain's last receipt;
      // a plain loop counts from the box, less the frames its box and sprite commands already present (ROM: the same rows, one frame each).
      const loopNested = loopBox === null ? null : multiHitLoopNestedEnd(events, index, loopBox);
      const intervalStart = loopNested !== null ? instructionExecutionOf(loopNested) : loopBox === null ? usedMoveInstructionExecution : instructionExecutionOf(loopBox);
      const loopPresentedFrames = loopBox === null || loopNested !== null ? 0 : presentedFramesSinceMessage(commands, loopBox.sequence);
      const interveningInstructions = explosionFamily
        ? hitExecution - instructionExecutionOf(event) - executedPauseCallbacks + EXPLOSION_OFF_BODY_ROWS
        : (wallShatteredPrint === null ? hitExecution : instructionExecutionOf(wallShatteredPrint) + BRICK_BREAK_WALL_PRINT_BODY_ROWS) - intervalStart - executedPauseCallbacks - loopPresentedFrames;
      if (interveningInstructions <= 0) {
        throw new Error("battle resolution move/hit provenance is not ordered");
      }
      commands.push(Object.freeze({
        type: "move-animation",
        eventSequence: event.sequence,
        battler,
        // The attack-string text printer releases one callback after the
        // final displayed glyph. Then every source instruction through
        // Cmd_hitanimation runs once, while Scene OFF substitutes the
        // attackanimation command with BattleScript_Pausex20.
        timing: Object.freeze({
          minimumFrames:
            1 + interveningInstructions + SCENE_OFF_MOVE_PAUSE_FRAMES,
        }),
      }));
      continue;
    }
    if (
      payload.kind === "animation"
      && payload.animationId === "HIT_ANIMATION"
    ) {
      if ((beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0 && futureSightHitPlayanimationBefore(events[index]!.provenance?.programCounter)) {
        commands.push(Object.freeze({
          type: "move-animation",
          eventSequence: event.sequence,
          battler: lastMoveAttacker ?? 0,
          timing: Object.freeze({ minimumFrames: FUTURE_SIGHT_HIT_OFF_HOLD_FRAMES }),
        }));
      }
      const hitBattler = singlesBattler(payload.battler ?? -1, "hit animation");
      commands.push(Object.freeze({
        type: "hit-animation",
        eventSequence: event.sequence,
        battler: hitBattler,
        timing: hitTargetSpriteInvisible(events, index, beforeRules, afterRules, hitBattler) ? HIT_ANIMATION_INVISIBLE_TIMING
          : selfConfusionHitPrinted(commands, events) && (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) === 0 ? SELF_CONFUSION_HIT_ANIMATION_TIMING : HIT_ANIMATION_TIMING,
      }));
      continue;
    }
    if (payload.kind === "health-bar-update") {
      const battler = singlesBattler(payload.battler, "health-bar update");
      if (pendingHealth.has(battler)) {
        throw new Error(`battle resolution has two unpaired HP updates for battler ${battler}`);
      }
      pendingHealth.set(battler, {
        eventSequence: event.sequence,
        healthValue: payload.healthValue,
        instructionExecution: event.provenance?.instructionExecution,
      });
      continue;
    }
    if (payload.kind === "hp-change") {
      const battler = singlesBattler(payload.battler, "HP change");
      liveHp[battler] = payload.to;
      const health = pendingHealth.get(battler);
      if (!health) {
        throw new Error(`battle resolution HP change for battler ${battler} has no health-bar update`);
      }
      pendingHealth.delete(battler);
      const drainRole = leechSeedDrainRole(events, index);
      if (drainRole === "seeded") {
        const drainPrevious = commands[commands.length - 1];
        const afterIdleController = leechDrainAnimated && (
          (drainPrevious?.type === "general-animation" && isWeatherContinuesAnimation(drainPrevious.animation))
          || (drainPrevious?.type === "switch-in" && drainPrevious.battler === 1));
        const idleLoopRows = afterIdleController && drainPrevious?.type === "general-animation" && DAMAGING_WEATHER_CONTINUES.has(drainPrevious.animation)
          ? WEATHER_LOOP_UNDAMAGED_ITERATION_ROWS * (singlesBattlerCount - 1) + WEATHER_LOOP_END_TO_DRAIN_EXEC_ROWS : 0;
        const afterRainContinues = afterIdleController && drainPrevious?.type === "general-animation" && drainPrevious.animation === "RAIN_CONTINUES" ? LEECH_SEED_DRAIN_AFTER_RAIN_CONTINUES_LATE_ROWS : 0;
        const afterWeatherEndRows = afterIdleController ? 0 : leechDrainAfterWeatherEndEarlyRows(events, drainPrevious);
        const afterChainedEndTurnPrint = !afterIdleController && afterWeatherEndRows === 0 && drainPrevious?.type === "message"
          && ((leechDrainAnimated && drainPrevious.leadFrames === END_TURN_PRINT_AFTER_PRINT_ROWS) || endTurnWoreOffPrintCommand(events, drainPrevious));
        const afterDrainHeal = !afterIdleController && afterWeatherEndRows === 0 && !afterChainedEndTurnPrint && afterDrainHealPrint(events, commands);
        const afterItemHeal = !afterIdleController && afterWeatherEndRows === 0 && leechDrainAnimated && drainPrevious?.type === "hp"
          && events.find((candidate) => candidate.sequence === drainPrevious.eventSequence)?.provenance?.sourceLabel === MULTI_HIT_LOOP_NESTED_ITEM_HEAL;
        const afterMoveLateRows = !afterIdleController && afterWeatherEndRows === 0 && !afterChainedEndTurnPrint && !afterDrainHeal && !afterItemHeal
          ? leechDrainAfterMoveLateRows(events, commands, leechDrainAnimated) : 0;
        const drainMinimumFrames = LEECH_SEED_DRAIN_PRE_ROWS + health.instructionExecution!
          + (leechDrainAnimated ? LEECH_SEED_DRAIN_ANIMATION_ROWS - 1 : 0);
        commands.push(Object.freeze({
          type: "general-animation",
          eventSequence: health.eventSequence,
          battler,
          animation: "LEECH_SEED_DRAIN",
          ...(leechDrainAnimated ? { animated: true as const } : {}),
          ...(commands.length === playerSendInEnd ? { afterPlayerSendIn: true as const } : {}),
          timing: Object.freeze(afterIdleController
            ? { minimumFrames: drainMinimumFrames - LEECH_SEED_DRAIN_IDLE_CONTROLLER_EARLY_ROWS + idleLoopRows + afterRainContinues, launchLagFrames: idleLoopRows + afterRainContinues }
            : afterWeatherEndRows > 0
              ? { minimumFrames: drainMinimumFrames - afterWeatherEndRows, ...(leechDrainAnimated ? { launchLagFrames: LEECH_SEED_DRAIN_LEGACY_LAG + 2 - afterWeatherEndRows } : {}) }
              : afterChainedEndTurnPrint
              ? { minimumFrames: drainMinimumFrames - END_TURN_PRINT_AFTER_PRINT_ROWS, launchLagFrames: LEECH_SEED_DRAIN_LEGACY_LAG + 2 - END_TURN_PRINT_AFTER_PRINT_ROWS }
              : afterItemHeal
                ? { minimumFrames: drainMinimumFrames - LEECH_SEED_DRAIN_AFTER_ITEM_HEAL_EARLY_ROWS, launchLagFrames: LEECH_SEED_DRAIN_LEGACY_LAG + 2 - LEECH_SEED_DRAIN_AFTER_ITEM_HEAL_EARLY_ROWS }
                : afterDrainHeal
                  ? { minimumFrames: drainMinimumFrames + LEECH_SEED_DRAIN_AFTER_DRAIN_HEAL_LATE_ROWS, ...(leechDrainAnimated ? { launchLagFrames: LEECH_SEED_DRAIN_LEGACY_LAG + 2 + LEECH_SEED_DRAIN_AFTER_DRAIN_HEAL_LATE_ROWS } : {}) }
                  : afterMoveLateRows > 0
                    ? { minimumFrames: drainMinimumFrames + afterMoveLateRows, ...(leechDrainAnimated ? { launchLagFrames: LEECH_SEED_DRAIN_LEGACY_LAG + 2 + afterMoveLateRows } : {}) }
                    : { minimumFrames: drainMinimumFrames }),
        }));
      }
      leechDrainAnimated = false;
      const moveEndRows = drainRole === null ? hpMoveEndLeadRows(events, index) : null;
      const messageRows = drainRole === null ? hpMessageLeadRows(events, index) : null;
      const faintNext = drainRole === null && hpFaintNext(events, index);
      const hitEffectMessage = HP_HIT_EFFECT_OPCODES.has(events[index + 1]?.provenance?.opcodeName ?? "") || events[index + 1]?.provenance?.sourceLabel === ENDURED_MSG_SCRIPT || events[index + 1]?.provenance?.sourceLabel === COLOR_CHANGE_ACTIVATES_SCRIPT || events[index + 1]?.provenance?.sourceLabel === RAGE_IS_BUILDING_SCRIPT || hitAllLoopEmptyBoxTiming(events, index + 1) !== null;
      hpLeadRows.set(health.eventSequence, { selfConfusionKo: faintNext && event.provenance?.sourceLabel === "BattleScript_DoSelfConfusionDmg", tick: hpTickKind(event), wrapSecondary: events[index + 1]?.provenance?.programCounter === wrapSecondaryPc(), uproarSecondary: events[index + 1]?.provenance?.programCounter === uproarSecondaryPc(), moveEndRows, messageRows, faintNext, hitEffectMessage, barExecution: health.instructionExecution, recoil: event.provenance?.programCounter === recoilPc(), roughSkin: event.provenance?.programCounter === roughSkinPc(), drain: event.provenance?.programCounter === drainPc() || event.provenance?.programCounter === dreamEaterHealPc(), dreamEater: event.provenance?.programCounter === dreamEaterHealPc(), drainAfterSubstituteDamaged: event.provenance?.programCounter === drainPc() && hpAfterSubstituteDamagedPrint(events, health.eventSequence), focusBand: focusBandNext(events, index), allStatsUpNext: events[index + 1]?.provenance?.programCounter === allStatsUpAnimationPc(), moveEndStatRaise: hpMoveEndStatRaise(events, index), berryStatRaiseNext: hpBerryStatRaiseNext(events, index), weatherTickBefore: hpTickKind(event) === "weather" && events.slice(0, index).some((earlier) => hpTickKind(earlier) === "weather" && earlier.payload.kind === "hp-change" && earlier.payload.battler !== battler), confusionSecondaryNext: events[index + 1]?.payload.kind === "status-animation" && events[index + 1]!.provenance?.sourceLabel === MOVE_EFFECT_CONFUSION_SCRIPT, cuteCharmNext: events[index + 1]?.payload.kind === "status-animation" && events[index + 1]!.provenance?.sourceLabel === CUTE_CHARM_SCRIPT, thrashConfusesNext: events.slice(index + 1, index + 8).some((next) => next.payload.kind === "status-animation" && next.provenance?.sourceLabel === THRASH_CONFUSES_SCRIPT), paralysisSecondaryNext: events.slice(index + 1, index + 3).some((next) => next.payload.kind === "status-animation" && next.provenance?.sourceLabel === "BattleScript_MoveEffectParalysis"), poisonContactAbilityNext: events.slice(index + 1, index + 6).some((next) => next.payload.kind === "message" && next.payload.messageId === "STRINGID_PKMNPOISONEDBY"), statusIconSecondaryNext: events.slice(index + 1, index + 4).some((next) => (next.payload.kind === "status-animation" || next.payload.kind === "message") && isMoveInflictedStatusIconScript(next)), poisonSecondaryNext: events.slice(index + 1, index + 4).some((next) => (next.payload.kind === "status-animation" || next.payload.kind === "message") && (next.provenance?.sourceLabel === "BattleScript_MoveEffectPoison" || next.provenance?.sourceLabel === "BattleScript_MoveEffectToxic")), burnFreezeSecondaryNext: events.slice(index + 1, index + 3).some((next) => next.payload.kind === "status-animation" && (next.provenance?.sourceLabel === "BattleScript_MoveEffectBurn" || next.provenance?.sourceLabel === "BattleScript_MoveEffectFreeze")), itemAnimationRows: drainRole === null ? hpItemAnimationRows(events, index) : null, wishHealNext: hitWishHealFollows(events, index), itemAnimationSeGate: drainRole === null ? hpItemAnimationSeGate(events, index) : 0, itemRestartAfterHit: drainRole === null && hpItemRestartAfterHit(events, index), contactCheckRows: moveEndRows === MOVEEND_PLAIN_RECEIPT_ROWS + SILENT_CONTACT_CHECK_ROWS && CONTACT_CHECK_ABILITIES.has(beforeRules.battlers[battler]?.ability ?? -1) ? SILENT_CONTACT_CHECK_ROWS : 0, pendingSeSong: drainRole === null ? pendingBattleSeSong(events, index) : null, weatherIterationsAfter: hpTickKind(event) === "weather" ? Math.max(0, singlesBattlerCount - 1 - beforeRules.battlerByTurnOrder.indexOf(battler)) : 0, yawnNext: events[index + 1]?.payload.kind === "status-animation" && events[index + 1]!.provenance?.sourceLabel === YAWN_MAKES_ASLEEP_SCRIPT, speedBoostNext: hpTickKind(event) === "weather" && events[index + 1]?.provenance?.sourceLabel === "BattleScript_SpeedBoostActivates" && events[index + 1]!.payload.kind === "animation", weatherBarFrames: hpTickKind(event) === "weather" ? battleHealthBarAnimationFrames({ maxHp: (battler === 0 ? currentField.player : currentField.opponent).maxHP, from: payload.from, to: payload.to }) : 0, barRows: seedDrainInSegment ? battleHealthBarAnimationFrames({ maxHp: (battler === 0 ? currentField.player : currentField.opponent).maxHP, from: payload.from, to: payload.to }) + 1 : 0, sceneOff: (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0 });
      commands.push(Object.freeze({
        type: "hp",
        eventSequence: health.eventSequence,
        battler,
        from: payload.from,
        to: payload.to,
        healthValue: health.healthValue,
        timing: health.healthValue === INSTANT_HP_BAR_DROP ? instantHpDropTiming(events, health.eventSequence)
          : drainRole === "seeded" ? LEECH_SEED_DRAIN_SEEDED_HP_TIMING
          : drainRole === "receiver" ? LEECH_SEED_DRAIN_RECEIVER_HP_TIMING : knockoffHpTiming(events, index, beforeRules)
            ?? loopFinalHealHpTiming(events, index) ?? ((beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0 ? null : shellBellKoSendInHpTiming(events, index)) ?? hitSelfStatChangeHpTiming(events, index) ?? hpPrintTailTiming(event, events, index),
        ...(SWITCH_IN_SPIKES_SCRIPTS.has(event.provenance?.sourceLabel ?? "") ? { switchInSpikes: true as const } : {}),
      }));
      if (payload.to === 0) zeroHpBattlers.add(battler);
      continue;
    }
    if (payload.kind === "stat-stage-change") {
      const battler = singlesBattler(payload.battler, "stat change");
      lastStatChange = payload;
      // Soak signature 7 (docs/soak-crash-catalog.md §7): a clamped change
      // (stage already at +-6, B_MSG_STAT_WONT_CHANGE) draws NO stat banner
      // in source -- BattleScript_EffectStatUp/StatDown route AROUND
      // setgraphicalstatchangevalues + playanimation B_ANIM_STATS_CHANGE
      // straight to the print (data/battle_scripts_1.s:495-497 StatUp,
      // :541-544 StatDown), so only STRINGID_STATSWONTINCREASE/DECREASE
      // shows (the canonical turn-11 ATK-floor window renders exactly this
      // way). Keep lastStatChange: that following wont-change message's
      // battler/stat resolve from this event.
      if (payload.from !== payload.to) {
        commands.push(Object.freeze({
          type: "stat",
          eventSequence: event.sequence,
          battler,
          stat: payload.stat,
          from: payload.from,
          to: payload.to,
          timing: chargeTurnStatTiming(events, index, beforeRules) ?? STAT_TIMING,
        }));
      }
      continue;
    }
    if (payload.kind === "set-battler-status-data") {
      const battler = singlesBattler(payload.battler, "status change");
      pendingStatusMessageBattler = battler;
      // fnt201: BattleScript_Faint* `cleareffectsonfaint` -> `printstring` is one instruction row in both scenes (no animation).
      // ohr2: a turn-opening wake-up's print is the ROM row 6 + u in both scenes (OFF s5063 / s7682 / s1415: 9 / 10 / 12 for u = 3 / 4 / 6).
      const openingWakeUpPrint = index === 0 ? wakeUpPrintExecution(events, index) : null;
      const sceneOffStatus = openingWakeUpPrint !== null
        ? Math.max(0, openingWakeUpPrint - TURN_START_PRINT_BASE_U)
        : (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0
          || event.provenance?.opcodeName === "B_SCR_OP_CLEAREFFECTSONFAINT"
          || event.provenance?.opcodeName === "B_SCR_OP_TRYSETREST"
          ? sceneOffStatusFrames(events, index, pauseOpenerIndex, commands.length - pauseOpenerCommands)
          : sceneOnStatusFrames(events, index);
      const faintPoisonLead = sceneOffStatus !== null && (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) === 0 && events.slice(index + 1, index + 4).some((next) => next.payload.kind === "status-animation" && FAINT_CONTACT_STATUS_SCRIPTS.has(next.provenance?.sourceLabel ?? "")) && endsAfterFaintPrint(commands) ? FAINT_POISON_POINT_LEAD_ROWS : 0;
      commands.push(Object.freeze({
        type: "status",
        eventSequence: event.sequence,
        battler,
        before: beforeRules.battlers[battler]!.status1,
        after: payload.status1,
        timing: sceneOffStatus !== null ? Object.freeze({ minimumFrames: sceneOffStatus + faintPoisonLead + synchronizeStatusLeadRows(events, index, (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0) })
          : events[index + 1]?.payload.kind === "animation" && events[index + 1]!.provenance?.sourceLabel === BERRY_CURE_SLP_SCRIPT && berryCureAfterSleepIconExecutions(events, index + 1) === null
            ? Object.freeze({ minimumFrames: BERRY_CURE_SLP_STATUS_FRAMES })
            : event.provenance?.opcodeName === "B_SCR_OP_CUREIFBURNEDPARALYZEDORPOISONED" ? REFRESH_CURE_STATUS_TIMING : STATUS_TIMING,
      }));
      continue;
    }
    if (payload.kind === "status-animation") {
      const animation = statusAnimationPresented(payload.isStatus2, payload.status);
      if (animation !== null) {
        const gate = statusAnimationSeGate(events, index);
        const thrashConfusesAnimation = event.provenance?.sourceLabel === THRASH_CONFUSES_SCRIPT;
        const thrashPrevious = thrashConfusesAnimation ? commands[commands.length - 1] : undefined;
        const thrashAfterWeatherTick = thrashPrevious?.type === "general-animation" ? THRASH_CONFUSES_AFTER_WEATHER_TICK_SE_LEAD_ROWS[thrashPrevious.animation] : undefined;
        const seGate = gate > 0 ? gate : yawnSleepAnimationLeadRows(event) + (thrashConfusesAnimation ? (thrashAfterWeatherTick ?? (thrashConfusesAfterFaint(events, index) ? 0 : THRASH_CONFUSES_SE_LEAD_ROWS)) : 0) + cuteCharmAfterRecoilRows(events, index) + swaggerNoStatPrintConfusionRows(events, index);
        const faintPoison = FAINT_CONTACT_STATUS_SCRIPTS.has(event.provenance?.sourceLabel ?? "") && endsAfterFaintPrint(commands);
        commands.push(Object.freeze({
          type: "status-animation",
          eventSequence: event.sequence,
          battler: singlesBattler(payload.battler, "status animation"),
          animation,
          timing: ((statusTiming: { minimumFrames: number; seGateFrames?: number }) => faintPoison ? statusTiming : Object.freeze(statusTiming))({
            minimumFrames: seGate + STATUS_ANIMATION_ADDED_ROWS[animation] + preMoveConfusionToUsedPrintRows(events, index) + (thrashConfusesAnimation ? THRASH_CONFUSES_PRINT_EXTRA_ROWS : 0)
              + (event.provenance?.sourceLabel === CUTE_CHARM_SCRIPT ? CUTE_CHARM_ANIMATION_PRINT_EXTRA_ROWS : 0)
              + (isMoveInflictedStatusIconScript(event) || event.provenance?.sourceLabel === MOVE_EFFECT_CONFUSION_SCRIPT ? MOVE_INFLICTED_STATUS_ANIMATION_PRINT_EXTRA_ROWS : 0)
              + (END_TURN_STATUS2_DAMAGE_LEAD_ROWS[event.provenance?.sourceLabel ?? ""] !== undefined ? END_TURN_STATUS2_GOTO_ROWS : 0)
              + (event.provenance?.sourceLabel === YAWN_MAKES_ASLEEP_SCRIPT ? YAWN_SLEEP_PRINT_EXTRA_ROWS : 0),
            ...(seGate > 0 ? { seGateFrames: seGate } : {}),
          }),
        }));
      }
      continue;
    }
    if (payload.kind === "set-battler-item") {
      const battler = singlesBattler(payload.battler, "held-item update");
      heldItems[battler] = payload.item;
      continue;
    }
    if (payload.kind === "status-icon-update") {
      pendingStatusMessageBattler = null;
      commands.push(Object.freeze({
        type: "status-icon",
        eventSequence: event.sequence,
        battler: singlesBattler(payload.battler, "status icon update"),
        status1: payload.status1,
        status2: payload.status2,
        timing: wakeUpIconTiming(events, index) ?? moveInflictedStatusIconTiming(events, index, (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0)
          ?? berryCureNextUsedPrintIconTiming(events, index, (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0) ?? STATUS_ICON_TIMING,
      }));
      continue;
    }
    if (payload.kind === "set-battler-sprite-visibility") {
      const battler = singlesBattler(payload.battler, "sprite visibility");
      // ISSUES #78 slice 4: the synthesized voluntary-switch return-atk-to-ball
      // receipt is the real `CONTROLLER_RETURNMONTOBALL` round-trip -- a
      // 32-frame span, not the 1-frame visibility toggle. Emit a switch-out
      // command (the outgoing mon's scale-up + teardown, rendered from the
      // switch-out view) ahead of the recall receipt that commits the hidden
      // sprite/healthbox after the span.
      // Scene ON: Roar/Whirlwind's `returntoball BS_TARGET` after a MOVE_ANIMATION receipt on that target, and Baton Pass's
      // `returntoball BS_ATTACKER` (snd3: its body already hid the attacker, AnimBatonPassPokeball; the receipt is the same instant
      // removal with no recall animation and no SE_BALL_OPEN, OpponentHandleReturnMonToBall / PlayerHandleReturnMonToBall skipAnim);
      // Scene OFF: every `returntoball` (offs152).
      // offs152: in Scene OFF every `returntoball` receipt is the forced removal (no body; the target is drawn at rest).
      const returnToBall = event.provenance?.opcodeName === "B_SCR_OP_RETURNTOBALL" && payload.invisible;
      const sceneOffRemoval = returnToBall && (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0;
      const batonPassRemoval = returnToBall && returnToBallOperand(event) === "BS_ATTACKER";
      const forcedRemoval = returnToBall && (sceneOffRemoval || batonPassRemoval || sceneOnMoveTarget === battler);
      if (forcedRemoval) sceneOnMoveTarget = null;
      if (forcedRemoval && returnToBallOperand(event) === "BS_TARGET") forcedDraggedOut.add(battler);
      const removalGap = batonPassRemoval
        ? sceneOffRemoval && battler === 1 ? BATON_PASS_SCENE_OFF_FOE_RETURN_TO_BALL_PRINT_GAP_FRAMES
          : sceneOffRemoval || battler !== 1 ? SCENE_OFF_BATON_PASS_RETURN_TO_BALL_PRINT_GAP_FRAMES : BATON_PASS_SCENE_ON_RETURN_TO_BALL_PRINT_GAP_FRAMES
        : FORCED_RETURN_TO_BALL_SEND_IN_GAP_FRAMES;
      const interceptedRecall = event.provenance?.opcodeName === "B_SCR_OP_RETURNATKTOBALL"
        && events.slice(0, index).some((earlier) => earlier.provenance?.sourceLabel === "BattleScript_PursuitDmgOnSwitchOut");
      if (
        event.provenance?.opcodeName === "B_SCR_OP_RETURNATKTOBALL"
        || event.provenance?.opcodeName === "B_SCR_OP_RETURNTOBALL"
      ) {
        commands.push(Object.freeze({
          type: "switch-out",
          eventSequence: event.sequence,
          battler,
          ...(sceneOffRemoval
            ? SCENE_OFF_FORCED_SWITCH_OUT
            : forcedRemoval
              ? { timing: FORCED_SWITCH_OUT_TIMING, skipAnimation: true as const }
              : interceptedRecall
                ? interceptedRecallSwitchOut(battler, (beforeRules.battlers[battler]!.status2 & FOCUS_PUNCH_STATUS2_SUBSTITUTE) !== 0)
                : (battler === 0 || event.provenance?.dispatcher === SYNTHESIZED_AI_SWITCH_DISPATCHER)
                    && (beforeRules.battlers[battler]!.status2 & FOCUS_PUNCH_STATUS2_SUBSTITUTE) !== 0
                  ? { timing: Object.freeze({ minimumFrames: SWITCH_OUT_TIMING.minimumFrames + ASR1_SUBSTITUTE_TO_MON_ROWS[battler] }), leadFrames: ASR1_SUBSTITUTE_TO_MON_ROWS[battler], substituteSwapLead: true as const }
                  : { timing: SWITCH_OUT_TIMING }),
        }));
      }
      // lrc1: the loss tail's `returnopponentmon1toball` (VARIOUS_RETURN_OPPONENT_MON1, skipAnim FALSE) is the opponent's animated
      // return to ball, both scenes: lead + switch-out, then the recall receipt held to the trainer slide (LOSS_RECALL_* above).
      const lossRecall = payload.invisible && battler === 1
        && event.provenance?.opcodeName === "B_SCR_OP_VARIOUS"
        && event.provenance.sourceLabel === LOSS_TAIL_SCRIPT_LABEL;
      if (lossRecall) {
        commands.push(Object.freeze({
          type: "switch-out", eventSequence: event.sequence, battler,
          ...lossRecallSwitchOut(events, index),
        }));
      }
      const transition = event.provenance?.opcodeName === "B_SCR_OP_MOVEEND"
        ? actionTransitionPauseFrames(events, index, commands, (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) === 0)
        : null;
      const sceneOffNoAnimations = (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0;
      // chg1: a Scene OFF semi-invulnerable hide (Dig / Fly / Bounce / Dive MoveEnd receipt) is drawn on the receipt's own row, not at the
      // end of the action transition: the pause splits into the rows to the receipt and the transition rows after it.
      const hideAtReceipt = transition !== null && sceneOffNoAnimations && payload.invisible;
      const winTail = event.provenance?.opcodeName === "B_SCR_OP_MOVEEND" ? winTailHoldRows(events, index) : null;
      const pauseBefore = winTail !== null ? winTail.before : transition === null ? 0
        : hideAtReceipt ? Math.min(transition.frames, Math.max(0, transition.rowsToReceipt + SCENE_OFF_SEMI_INVULNERABLE_HIDE_LEAD))
          : transition.frames;
      const pause = (minimumFrames: number) => Object.freeze({
        type: "move-animation" as const,
        ...(sceneOffNoAnimations ? {} : { actionTransition: true as const }),
        eventSequence: event.sequence,
        battler,
        timing: Object.freeze({ minimumFrames }),
      });
      if (pauseBefore > 0) commands.push(pause(pauseBefore));
      commands.push(Object.freeze({
        type: "sprite-visibility",
        eventSequence: event.sequence,
        battler,
        visible: !payload.invisible,
        // Each of BtlController_EmitReturnMonToBall/EmitSpriteInvisibility is
        // one controller callback; the receipt itself owns the relative
        // display edge. The forced removal holds until `switchinanim`.
        timing: Object.freeze({
          minimumFrames: forcedRemoval ? removalGap : lossRecall ? LOSS_RECALL_TRAINER_SLIDE_GAP_FRAMES : 1 as const,
        }),
        // See the "sprite-visibility" command type's own doc comment: the
        // real CONTROLLER_RETURNMONTOBALL receipts are Cmd_various's
        // VARIOUS_RETURN_OPPONENT_MON1/MON2 case and the voluntary-switch
        // `Cmd_returnatktoball` sibling (PlayerHandleReturnMonToBall,
        // battle_controller_player.c:2227-2242 -- both free the sprite AND
        // SetHealthboxSpriteInvisible). The synthesized voluntary-switch
        // receipt (ISSUES #78 seam) carries the returnatktoball provenance.
        recall: event.provenance?.opcodeName === "B_SCR_OP_VARIOUS"
          || event.provenance?.opcodeName === "B_SCR_OP_RETURNATKTOBALL"
          || event.provenance?.opcodeName === "B_SCR_OP_RETURNTOBALL",
      }));
      if (transition !== null && hideAtReceipt && transition.frames - pauseBefore > 0) commands.push(pause(transition.frames - pauseBefore));
      if (winTail !== null && winTail.after > 0) commands.push(pause(winTail.after));
      continue;
    }
    if (payload.kind === "faint-animation") {
      const battler = singlesBattler(payload.battler, "faint animation");
      if (!zeroHpBattlers.has(battler)) {
        throw new Error(
          `battle resolution faint animation for battler ${battler} has no zero-HP event`,
        );
      }
      const leadFrames = FAINT_SCRIPT_LEAD_FRAMES + faintScriptPreCryFrames(events, index, commands);
      const attackerFaintPrintRows = (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) === 0 && attackerFaintAfterTargetFaintPrint(events, index) ? ATTACKER_FAINT_AFTER_TARGET_FAINT_PRINT_ROWS : 0;
      const timing: BattleFaintTiming = battler === 1
        ? (() => {
            const steps = 8 - Math.floor(fieldArt.opponent.coords.yOffset / 8);
            const healthboxVanishFrame = 2 * steps + 3;
            return Object.freeze({
              minimumFrames: leadFrames + healthboxVanishFrame + 2 + attackerFaintPrintRows,
              sink: "opponent-tile-rows" as const,
              steps,
              leadFrames,
              healthboxVanishFrame,
            });
          })()
        : (() => {
            const spriteRows = fieldArt.player.picGeometry.rows * 8;
            // PlayerHandleFaintAnimation: sSpeedY 5 per frame from the sprite's y (GetBattlerSpriteDefault_Y = 80 + the back pic
            // y_offset, battle_anim_mons.c:112-170, :269-292) until FreeMonSpriteAfterFaintAnim sees y + y2 > DISPLAY_HEIGHT (160)
            // and frees it with the healthbox: floor((80 - y_offset) / 5) + 1 callback frames, + 1 controller-completion row
            // (ROM dofaintanimation busy rows: ABRA 15, PRIMEAPE 16; an offset-0 sprite gives the previous 18).
            const healthboxVanishFrame = Math.floor((80 - fieldArt.player.coords.yOffset) / 5) + 2;
            return Object.freeze({
              minimumFrames: leadFrames + healthboxVanishFrame + 2 + attackerFaintPrintRows,
              sink: "player-pixel-rows" as const,
              pixelsPerFrame: 5 as const,
              spriteRows,
              leadFrames,
              healthboxVanishFrame,
            });
          })();
      commands.push(Object.freeze({
        type: "faint",
        eventSequence: event.sequence,
        battler,
        partyIndex: fieldBattler(currentField, battler).partyIndex,
        timing,
      }));
      lastFaintBattler = battler;
      continue;
    }
    if (
      payload.kind === "draw-party-status-summary"
      || payload.kind === "hide-party-status-summary"
    ) {
      const battler = singlesBattler(payload.battler, "party summary");
      const afterPlayerReplacement = battler === 1 && lastFaintBattler !== 1 && event.provenance?.sourceLabel === "BattleScript_FaintedMonSendOutNew";
      commands.push(Object.freeze({
        type: "party-summary",
        eventSequence: event.sequence,
        battler,
        visible: payload.kind === "draw-party-status-summary",
        states: partyBallStates(afterRules, battler),
        timing: payload.kind === "draw-party-status-summary"
          ? battler === 0
            ? PARTY_SUMMARY_DRAW_TIMING
            : opponentPartySummaryDrawTiming(lastFaintBattler === 1, event.provenance?.sourceLabel === "BattleScript_DoSwitchOut", (() => {
              const work = lastFaintBattler === 1 ? faintReplacementChoiceWork(beforeRules, currentField, events, index) : null;
              return work === null ? 0 : aiReplacementChoiceExtraFrames(work);
            })(), commands[commands.length - 1]?.type === "hp" && (commands[commands.length - 1]!.timing === SHELL_BELL_HP_TIMING || commands[commands.length - 1]!.timing === SHELL_BELL_KO_SEND_IN_ON_HP_TIMING), lastFaintBattler === 1 ? weatherKoTailRows(events, index, afterRules) + futureAttackKoTailRows(events, index) : 0, afterPlayerReplacement)
          : undefined,
      }));
      continue;
    }
    if (payload.kind === "switch") {
      const battler = payload.side === "player" ? 0 : 1;
      const fromPartyIndex = payload.fromPartyIndex as BattlePartyIndex;
      const toPartyIndex = payload.toPartyIndex as BattlePartyIndex;
      if (
        fromPartyIndex < 0 || fromPartyIndex > 5
        || toPartyIndex < 0 || toPartyIndex > 5
      ) {
        throw new Error("battle resolution switch party index is outside 0..5");
      }
      pendingSwitch.set(battler, {
        eventSequence: event.sequence,
        fromPartyIndex,
        toPartyIndex,
      });
      continue;
    }
    if (payload.kind === "switch-in-animation") {
      const battler = singlesBattler(payload.battler, "switch-in animation");
      const switched = pendingSwitch.get(battler);
      if (!switched) {
        throw new Error(
          `battle resolution switch-in marker for battler ${battler} has no preceding switch event`,
        );
      }
      if (payload.partyIndex !== switched.toPartyIndex) {
        throw new Error(
          `battle resolution switch-in marker for battler ${battler} does not match its switch receipt`,
        );
      }
      const incoming = switchInIncomingSnapshot(
        beforeRules,
        afterRules,
        afterField,
        events,
        index,
        battler,
        switched.toPartyIndex,
      );
      pendingSwitch.delete(battler);
      // This battler slot's occupant just committed (mirrors
      // `gBattlerPartyIndexes[battler]`); every subsequent name resolution in
      // this segment must see the incoming mon, not the one it replaced.
      currentField = battler === 0
        ? Object.freeze({ ...currentField, player: incoming.field })
        : Object.freeze({ ...currentField, opponent: incoming.field });
      liveHp[battler] = incoming.field.hp;
      const sceneOn = (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) === 0;
      const speciesTail = battler === 1 && sceneOn;
      const forcedPlayer = battler === 0 && forcedDraggedOut.has(0);
      const forcedSceneOnDrag = sceneOn && forcedDraggedOut.has(battler);
      const forcedFoe = battler === 1 && forcedDraggedOut.has(1);
      forcedDraggedOut.delete(battler);
      const sendInLabel = event.provenance?.sourceLabel;
      const faintReplacement = battler === 1 && sendInLabel === "BattleScript_FaintedMonSendOutNew";
      const aiSwitchLead = battler === 1 && (sendInLabel === "BattleScript_DoSwitchOut" || faintReplacement) ? AI_SWITCH_SEND_IN_LEAD_FRAMES : 0;
      const incomingWeakCry = cryModeFor(incoming.field.hp, incoming.field.maxHP, incoming.status1 !== 0) === CRY_MODE_WEAK;
      const sendIn: Extract<BattleResolutionPresentationCommand, { type: "switch-in" }> = Object.freeze({
        type: "switch-in" as const,
        eventSequence: event.sequence,
        battler,
        fromPartyIndex: switched.fromPartyIndex,
        toPartyIndex: switched.toPartyIndex,
        incoming: incoming.field,
        incomingStatus1: incoming.status1,
        timing: switchInTiming(battler, incoming.field.species, sceneOn, incoming.field.name, forcedPlayer, incoming.field.personality, incomingWeakCry),
        settleHoldFrames: SWITCH_IN_WAITSTATE_HOLD_FRAMES,
        ...(battler === 0 && sendInLabel === "BattleScript_EffectBatonPass" ? { batonPass: true as const } : {}),
        ...(forcedSceneOnDrag ? { forcedSceneOnDrag: true as const } : {}),
        ...(forcedPlayer ? {
          // plr162 / snd182: the forced player tail (slide 65; CASTFORM's whole send-in +1).
          healthboxSlideElapsed: sceneOffPlayerForcedSwitchInHealthboxSlideElapsed(incoming.field.species),
          sendInVisualDelay: sceneOffPlayerForcedSwitchInVisualDelay(incoming.field.species),
        } : battler === 0 && incoming.field.species === SEND_IN_TAIL_CASTFORM ? {
          // vis243a: a voluntary CASTFORM send-in runs one frame late as a whole (the forced path's CASTFORM shift, ball at elapsed 4).
          healthboxSlideElapsed: MID_BATTLE_SWITCH_HEALTHBOX_SLIDE_ELAPSED + 1,
          sendInVisualDelay: 1,
        } : {}),
        ...(speciesTail ? {
          healthboxSlideElapsed: opponentSwitchInHealthboxSlideElapsed(incoming.field.species),
          sendInVisualDelay: opponentSwitchInVisualDelay(incoming.field.species),
        } : battler === 1 ? {
          // offs152: the Scene OFF opponent tail (no front animation).
          healthboxSlideElapsed: sceneOffOpponentSwitchInHealthboxSlideElapsed(incoming.field.species),
          sendInVisualDelay: sceneOffOpponentSwitchInVisualDelay(incoming.field.species),
          skipFrontAnimation: true as const,
          ...(() => {
            const lag = faintReplacement ? null : sceneOffOpponentSwitchInLagElapsed(incoming.field.species, incoming.field.name, incomingWeakCry);
            return lag === null ? {} : { sendInLagElapsed: lag };
          })(),
        } : {}),
      });
      const leadSendIn = aiSwitchLead === 0 ? sendIn : Object.freeze({
        ...sendIn,
        aiSwitch: true as const,
        timing: Object.freeze({ ...sendIn.timing, minimumFrames: sendIn.timing.minimumFrames + aiSwitchLead }),
        sendInVisualDelay: (sendIn.sendInVisualDelay ?? 0) + aiSwitchLead,
        healthboxSlideElapsed: (sendIn.healthboxSlideElapsed ?? 0) + aiSwitchLead,
        ...(sendIn.sendInLagElapsed === undefined ? {} : { sendInLagElapsed: sendIn.sendInLagElapsed + aiSwitchLead }),
      });
      // msp1: a shiny foe's controller waits for the gold stars (SE_SHINY at ball-open + 74), ending at a ball-relative row when that is later than its own tail.
      // par2: a shiny player's voluntary switch-in (DoSwitchOut) waits like the foe's; a faint replacement only carries the flag: its timing and SE_SHINY belong to the party-menu send-out (playerFaintReplacementSendOutTiming).
      commands.push(incoming.field.personality === undefined || !sendInShiny(incoming.field.personality) ? leadSendIn
        : forcedFoe ? shinySendIn(leadSendIn, sceneOn, sceneOn ? FOE_FORCED_SHINY_SEND_IN_MINIMUM_AFTER_BALL_OPEN_ON : FOE_FORCED_SHINY_SEND_IN_MINIMUM_AFTER_BALL_OPEN_OFF)
        : battler === 1 ? shinySendIn(leadSendIn, sceneOn)
        : sendInLabel === "BattleScript_FaintedMonSendOutNew" || sendInLabel === "BattleScript_EffectBatonPass" ? Object.freeze({ ...leadSendIn, shiny: true as const })
        : forcedPlayer ? shinySendIn(leadSendIn, sceneOn, PLAYER_FORCED_SHINY_SEND_IN_MINIMUM_AFTER_BALL_OPEN)
        : sendInLabel === "BattleScript_DoSwitchOut" ? shinySendIn(leadSendIn, sceneOn)
        : leadSendIn);
      if (battler === 0 && sendInLabel === "BattleScript_FaintedMonSendOutNew") playerSendInEnd = commands.length;
      if (battler === 1 && sendInLabel === "BattleScript_FaintedMonSendOutNew") foeSendInEnd = commands.length;
    }
  }
  if (pendingHealth.size !== 0) {
    throw new Error("battle resolution has an unpaired health-bar update");
  }
  if (pendingSwitch.size !== 0) {
    throw new Error(
      "battle resolution switch has no switch-in-animation presentation marker",
    );
  }
  for (const fade of substituteFades) {
    const at = commands.findIndex((command, index) => index >= fade.at && command.type === "message");
    const message = commands[at];
    if (message?.type === "message") {
      commands[at] = Object.freeze({ ...message, substituteFadeBattler: fade.battler });
    }
  }
  // The fade command itself, after whatever the queue last showed (the dismissed STRINGID_SUBSTITUTEDMG) and before the
  // "faded" message; and each stats-change command at its STATS_CHANGE event. Inserted in (position, event) order.
  const inserts = [
    ...substituteFades.map((fade) => ({ at: fade.at, sequence: fade.sequence, fade, statsChange: null, heldItem: null })),
    ...statsChanges.map((statsChange) => ({ at: statsChange.at, sequence: statsChange.sequence, fade: null, statsChange, heldItem: null })),
    ...heldItemEffects.map((heldItem) => ({ at: heldItem.at, sequence: heldItem.sequence, fade: null, statsChange: null, heldItem })),
  ].sort((a, b) => a.at - b.at || a.sequence - b.sequence);
  if (inserts.length !== 0) {
    const ordered: BattleResolutionPresentationCommand[] = [];
    let next = 0;
    for (let index = 0; index <= commands.length; index += 1) {
      for (; next < inserts.length && inserts[next]!.at === index; next += 1) {
        const { fade, statsChange, heldItem } = inserts[next]!;
        if (heldItem !== null) {
          const atStart = battleResolutionFieldBeforeCommand(field, ordered, ordered.length);
          if ((heldItem.battler === 0 ? atStart.player : atStart.opponent).substituteDoll === true) {
            if ((beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) === 0 && heldItem.animation !== "TURN_TRAP") {
              ordered.push(Object.freeze({
                type: "general-animation" as const, eventSequence: heldItem.sequence, battler: heldItem.battler,
                animation: "SKIPPED_BEHIND_SUBSTITUTE" as const,
                timing: Object.freeze({ minimumFrames: GATED_ANIMATION_SKIPPED_BEHIND_SUBSTITUTE_FRAMES }),
              }));
            }
          } else {
            const statusBefore = ordered[ordered.length - 1];
            const presented = heldItem.afterStatus && statusBefore?.type === "status"
              ? (heldItem.berryCureSlp === true && statusBefore.timing.minimumFrames === BERRY_CURE_SLP_STATUS_FRAMES ? HELD_ITEM_EFFECT_AFTER_STATUS_NOMINAL_PRESENTED : statusBefore.timing.minimumFrames) : 0;
            ordered.push(Object.freeze({
              type: "general-animation" as const, eventSequence: heldItem.sequence, battler: heldItem.battler,
              animation: heldItem.animation,
              ...(heldItem.trapMove === undefined ? {} : { trapMove: heldItem.trapMove }),
              timing: (heldItem.animation === "HELD_ITEM_EFFECT" ? (t: Record<string, number>) => t : Object.freeze)({
                minimumFrames: heldItem.frames - presented + (presented > 0 ? HELD_ITEM_EFFECT_AFTER_STATUS_EXTRA_FRAMES : 0),
                ...(heldItem.seGate === undefined ? {} : { seGateFrames: heldItem.seGate }),
              }),
            }));
          }
        } else if (fade !== null) {
          ordered.push(Object.freeze({
            type: "substitute-fade" as const, eventSequence: fade.sequence, battler: fade.battler,
            timing: Object.freeze({ minimumFrames: substituteFadeCommandRows(fade.battler === 0 ? "player" : "opponent") }),
          }));
        } else if (statsChange !== null && !statsChangePresented(field, ordered, statsChange.battler)) {
          const atStart = battleResolutionFieldBeforeCommand(field, ordered, ordered.length);
          if (!statsChangeOwnedByLiveMove(field, ordered, statsChange.battler)
            && (statsChange.battler === 0 ? atStart.player : atStart.opponent).substituteDoll === true) {
            ordered.push(Object.freeze({
              type: "general-animation" as const, eventSequence: statsChange.sequence, battler: statsChange.battler,
              animation: "SKIPPED_BEHIND_SUBSTITUTE" as const,
              timing: Object.freeze({ minimumFrames: (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) === 0 ? STATS_CHANGE_SKIPPED_BEHIND_SUBSTITUTE_FRAMES : STATS_CHANGE_SKIPPED_BEHIND_SUBSTITUTE_FRAMES_OFF }),
            }));
          }
        } else if (statsChange !== null) {
          ordered.push(Object.freeze({
            type: "stats-change" as const, eventSequence: statsChange.sequence, battler: statsChange.battler,
            argument: statsChange.argument, timing: Object.freeze({
              minimumFrames: statsChange.frames, ...(statsChange.seGate > 0 ? { seGateFrames: statsChange.seGate } : {}),
              ...(statsChange.extraHold > 0 ? { holdFrames: statsChange.extraHold } : {}),
            }),
          }));
        }
      }
      if (index < commands.length) ordered.push(commands[index]!);
    }
    for (let index = 0; index < ordered.length; index += 1) {
      const command = ordered[index]!;
      if (command.type !== "stats-change") continue;
      const holdFrames = statsChangeNextReceiptHoldFrames(events, command.eventSequence, ordered.slice(index + 1));
      if (holdFrames > 0) {
        ordered[index] = Object.freeze({
          ...command, timing: Object.freeze({ ...command.timing, holdFrames: holdFrames + (command.timing.holdFrames ?? 0) }),
        });
      }
    }
    commands.splice(0, commands.length, ...ordered);
  }
  for (let index = 0; index < commands.length; index += 1) {
    commands[index] = leechDrainBehindSubstitute(field, commands.slice(0, index), commands[index]!);
  }
  insertSpeedBoostAfterPrintPause(events, commands, (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) === 0);
  if ((beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) === 0) trimSpeedBoostPrintBeforeLeechDrainOn(events, commands);
  if ((beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0) delayBerryRaiseAfterWeatherPrint(events, commands);
  for (let index = 1; index < commands.length - 1; index += 1) {
    const command = commands[index]!;
    if (command.type !== "stat") continue;
    let before = index - 1;
    let skippedRows = 0;
    for (; before > 0; before -= 1) {
      const skipped = commands[before]!;
      if (skipped.type !== "general-animation" || skipped.animation !== "SKIPPED_BEHIND_SUBSTITUTE") break;
      skippedRows += skipped.timing.minimumFrames;
    }
    const rows = statBetweenPrintsFrames(events, commands[before]!, command, commands[index + 1]!) - skippedRows;
    if (rows > command.timing.minimumFrames) {
      commands[index] = Object.freeze({ ...command, timing: Object.freeze({ minimumFrames: rows }) });
    }
  }
  applyDraggedOutEntryScriptLead(events, commands, (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) === 0);
  const entryScriptEndsSegment = applyMidBattleEntryScriptBlocks(events, commands);
  // snd145: an opponent FAINT REPLACEMENT that ends the turn holds its settled send-in through the source's post-`switchinanim`
  // turn-end work (`switchineffects`, the rest of `BattleScript_HandleFaintedMon`, `BattleTurnPassed`) before the action prompt.
  const last = commands[commands.length - 1];
  if (last?.type === "switch-in" && last.battler === 1 && last.healthboxSlideElapsed !== undefined && last.skipFrontAnimation !== true
    && commands.some((command) => command.type === "faint" && command.battler === 1)) {
    commands[commands.length - 1] = Object.freeze({
      ...last,
      settleHoldFrames: (last.settleHoldFrames ?? 0) + OPPONENT_FAINT_REPLACEMENT_TURN_END_FRAMES,
    });
  }
  const isSpikesFaintHp = (command: BattleResolutionPresentationCommand): boolean =>
    command.type === "hp" && events.find((event) => event.sequence === command.eventSequence)?.provenance?.sourceLabel === "BattleScript_SpikesOnFaintedBattler";
  // sid4: the opponent's Baton Pass send-in reaches BattleScript_SpikesOnAttacker the same way (labs sid3-bp-lefto-{on,off}: its hp row sat 5 late with the 11-row hold)
  const isSpikesAttackerHp = (command: BattleResolutionPresentationCommand): boolean =>
    command.type === "hp" && events.find((event) => event.sequence === command.eventSequence)?.provenance?.sourceLabel === "BattleScript_SpikesOnAttacker";
  commands.forEach((command, index) => {
    if (command.type !== "switch-in" || index + 1 >= commands.length) return;
    const sendInLabel = events.find((event) => event.sequence === command.eventSequence)?.provenance?.sourceLabel;
    if (command.battler === 1 && sendInLabel === "BattleScript_EffectBatonPass" && isSpikesAttackerHp(commands[index + 1]!)) {
      commands[index] = Object.freeze({ ...command, settleHoldFrames: OPPONENT_SPIKES_SEND_IN_SETTLE_HOLD_FRAMES });
      return;
    }
    if (!isSpikesFaintHp(commands[index + 1]!) || sendInLabel !== "BattleScript_FaintedMonSendOutNew") return;
    commands[index] = command.battler === 1
      ? Object.freeze({ ...command, settleHoldFrames: OPPONENT_SPIKES_SEND_IN_SETTLE_HOLD_FRAMES })
      : Object.freeze({ ...command, spikesLanding: true as const });
  });
  // swt1: after an opponent faint replacement / AI switch the script's next print (the poison / burn tick, the weather line, the move's
  // "used" text) sits 12 rows after the `waitstate` release (`FaintedMonSendOutNew+0x10` -> `FaintedMonEnd` +5 -> next label +11 -> glyph +12);
  // the next command otherwise starts 3 rows after it.
  commands.forEach((command, index) => {
    if (command.type === "switch-in" && command.battler === 1 && command.aiSwitch === true && command.entryScriptHoldFrames === undefined
      && index + 1 < commands.length && commands[index + 1]!.type !== "turn-end" && !isSpikesFaintHp(commands[index + 1]!)) {
      const next = commands[index + 1]!;
      const weatherPrint = next.type === "message"
        && events.some((event) => event.sequence === next.eventSequence && event.provenance?.sourceLabel === "BattleScript_DamagingWeatherContinues");
      const weatherExtra = !weatherPrint ? 0
        : (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0 ? OPPONENT_SEND_IN_WEATHER_PRINT_EXTRA_ROWS_OFF : OPPONENT_SEND_IN_WEATHER_PRINT_EXTRA_ROWS_ON;
      commands[index] = Object.freeze({ ...command, settleHoldFrames: (command.settleHoldFrames ?? 0) + OPPONENT_SEND_IN_NEXT_PRINT_FRAMES + weatherExtra + switchInUsedPrintExtraRows(events, next) });
    }
  });
  commands.forEach((command, index) => {
    if (command.type !== "switch-in" || command.battler !== 0 || command.entryScriptHoldFrames !== undefined || index + 1 >= commands.length) return;
    if (events.find((event) => event.sequence === command.eventSequence)?.provenance?.sourceLabel !== "BattleScript_DoSwitchOut") return;
    const extra = switchInUsedPrintExtraRows(events, commands[index + 1]!);
    if (extra > 0) commands[index] = Object.freeze({ ...command, settleHoldFrames: (command.settleHoldFrames ?? 0) + extra });
  });
  if (!commands.some(
    (command) => command.type === "message" && command.advance === "button" && command.promptGate !== true,
  )) {
    const lastHp = commands[commands.length - 1];
    const baseTurnEnd = lastHp?.type === "hp" && lastHp.timing === SHELL_BELL_HP_TIMING ? SHELL_BELL_TURN_END_TIMING
      : turnEndTimingAfterRelease(commands, events);
    const sceneOnTurn = (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) === 0;
    const speedBoostMissTrim = speedBoostMissTurnEndTrim(commands, events, sceneOnTurn) || speedBoostPlainTurnEndTrim(commands, events, sceneOnTurn) || ingrainHealTurnEndTrim(commands, events, sceneOnTurn) || leechSeedPrintTurnEndTrim(commands, events, sceneOnTurn) || weatherTurnEndTrim(commands, events, sceneOnTurn);
    commands.push(Object.freeze({
      type: "turn-end",
      timing: sceneOffMissTurnEnd(commands, events, beforeRules) ? Object.freeze({ minimumFrames: baseTurnEnd.minimumFrames + SCENE_OFF_MISS_TURN_END_ROWS })
        : sceneOffPerishCountTurnEnd(commands, events, beforeRules) ? Object.freeze({ minimumFrames: baseTurnEnd.minimumFrames - SCENE_OFF_PERISH_COUNT_TURN_END_TRIM_ROWS })
        : speedBoostMissTrim !== 0 ? Object.freeze({ minimumFrames: baseTurnEnd.minimumFrames - speedBoostMissTrim })
        : baseTurnEnd,
    }));
  }
  const finalCommand = commands[commands.length - 1];
  if (finalCommand?.type === "turn-end" && commands[commands.length - 2]?.type === "switch-in"
    && events.some((event) => event.provenance?.sourceLabel === "BattleScript_PursuitDmgOnSwitchOut")) {
    const aiSwitch = commands.some((command) => command.type === "switch-out" && command.battler === 1);
    commands[commands.length - 1] = Object.freeze({ ...finalCommand, timing: Object.freeze({ ...finalCommand.timing, minimumFrames: finalCommand.timing.minimumFrames + (aiSwitch ? PURSUIT_INTERCEPT_AI_TURN_END_ROWS : -PURSUIT_INTERCEPT_TURN_END_TRIM_ROWS) }) });
  } else if (entryScriptEndsSegment === 0 && finalCommand?.type === "turn-end") {
    commands[commands.length - 1] = Object.freeze({ ...finalCommand, timing: Object.freeze({ ...finalCommand.timing, minimumFrames: finalCommand.timing.minimumFrames - ENTRY_SCRIPT_PLAYER_TURN_END_TRIM_FRAMES }) });
  }
  applyHpHitTails(commands, hpLeadRows);
  if (commands.some((command) => command.type === "switch-out" && command.battler === 1)
    && events.some((event) => event.provenance?.sourceLabel === "BattleScript_PursuitDmgOnSwitchOut")) {
    const hpAt = commands.findIndex((command) => command.type === "hp" && command.battler === 1);
    const hp = commands[hpAt];
    const afterHp = commands[hpAt + 1];
    if (hp?.type === "hp" && afterHp?.type === "message" && afterHp.timing.holdFrames !== undefined && "tailFrames" in hp.timing) {
      commands[hpAt] = Object.freeze({ ...hp, timing: Object.freeze({ ...hp.timing, tailFrames: (hp.timing.tailFrames ?? 0) + PURSUIT_INTERCEPT_AI_HP_TAIL_ROWS }) });
      commands[hpAt + 1] = Object.freeze({ ...afterHp, timing: Object.freeze({ ...afterHp.timing, holdFrames: afterHp.timing.holdFrames - PURSUIT_INTERCEPT_AI_HP_TAIL_ROWS }) });
    }
  }
  return Object.freeze(commands);
}

/**
 * contain213 (presentationContainment.ts "commands"): a resolution segment's presentation commands. A throw while projecting the
 * kernel receipt presents the span as containedResolutionSegmentCommands instead (the kernel's outcome is already decided).
 */
function projectResolutionSegmentCommands(
  events: readonly BattleKernelSemanticEvent[],
  beforeRules: BattleScriptRulesContext,
  transition: BattleDecisionTransitionResult<FactoryFullTurnDecisionRules>,
  field: BattleResolutionDisplayedField,
  opponentTrainer: BattleResolutionOpponentTrainer | null,
  usedMessageHoldFrames: number,
  requestId: number,
  prePassHandoffHeld = true,
  chargePauseInHandoff = false,
): readonly BattleResolutionPresentationCommand[] {
  try {
    return projectBattleResolutionCommands(
      events,
      beforeRules,
      transition.state.rules.rulesContext,
      field,
      fieldAfter(transition),
      opponentTrainer,
      usedMessageHoldFrames,
      prePassHandoffHeld,
      chargePauseInHandoff,
    );
  } catch (error) {
    let contained: readonly BattleResolutionPresentationCommand[];
    try {
      contained = containedResolutionSegmentCommands(events, beforeRules, transition.state.rules.rulesContext, field, opponentTrainer);
    } catch {
      throw error;
    }
    recordContainedPresentationError("commands", "segment", error,
      `request ${requestId} events ${events[0]?.sequence ?? "-"}..${events.at(-1)?.sequence ?? "-"}`);
    return contained;
  }
}

/**
 * contain213: the minimal command list of a span whose projection threw -- per active battler, its send-in message and typed
 * switch-in when the receipt changed its party slot (the display ledger and the forced send-out require both), else its HP bar /
 * status icon moved to the kernel's endpoint; then a turn-end, which settles the display ledger to the rules boundary.
 */
function containedResolutionSegmentCommands(
  events: readonly BattleKernelSemanticEvent[],
  beforeRules: BattleScriptRulesContext,
  afterRules: BattleScriptRulesContext,
  field: BattleResolutionDisplayedField,
  opponentTrainer: BattleResolutionOpponentTrainer | null,
): readonly BattleResolutionPresentationCommand[] {
  const settled = createBattleCommandDisplayedField(afterRules);
  const sceneOn = (beforeRules.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) === 0;
  const eventSequence = events.at(-1)?.sequence ?? 0;
  const commands: BattleResolutionPresentationCommand[] = [];
  for (const battler of [0, 1] as const) {
    const before = battler === 0 ? field.player : field.opponent;
    const after = battler === 0 ? settled.player : settled.opponent;
    const active = afterRules.battlers[battler]!;
    if (before.partyIndex !== after.partyIndex) {
      commands.push(Object.freeze({
        type: "message", eventSequence,
        lines: Object.freeze(battler === 0 || opponentTrainer === null
          ? [`Go! ${after.name}!`]
          : [`${opponentTrainer.className} ${opponentTrainer.name} sent`, `out ${after.name}!`]),
        advance: "automatic", noCursor: false, timing: SWITCH_IN_MESSAGE_TIMING,
      }));
      commands.push(Object.freeze({
        type: "switch-in", eventSequence, battler,
        fromPartyIndex: before.partyIndex, toPartyIndex: after.partyIndex,
        incoming: after, incomingStatus1: active.status1,
        timing: switchInTiming(battler, after.species, sceneOn, after.name, false, after.personality, cryModeFor(after.hp, after.maxHP, active.status1 !== 0) === CRY_MODE_WEAK),
        settleHoldFrames: SWITCH_IN_WAITSTATE_HOLD_FRAMES,
      }));
      continue;
    }
    if (before.hp !== after.hp) {
      commands.push(Object.freeze({
        type: "hp", eventSequence, battler, from: before.hp, to: after.hp, healthValue: before.hp - after.hp, timing: HP_TIMING,
      }));
    }
    if (before.status !== after.status) {
      commands.push(Object.freeze({
        type: "status-icon", eventSequence, battler, status1: active.status1, status2: active.status2, timing: STATUS_ICON_TIMING,
      }));
    }
  }
  commands.push(Object.freeze({ type: "turn-end", timing: TURN_END_TIMING }));
  return Object.freeze(commands);
}

/**
 * The player-side forced-switch request a freshly published boundary is
 * waiting on, if any. Every resolution owner -- the fresh one and all three
 * continuation appenders -- derives its `forcedRequest` from its own pending
 * boundary through this one reading. `HandleFaintedMonActions` re-runs its
 * whole battler scan after each replacement is sent out
 * (`battle_util.c:1899-1946`), so a continuation receipt can publish the very
 * next forced-switch request itself: the replacement can faint to an
 * end-of-turn effect (poison, weather, Leftovers-less residual damage) inside
 * the same receipt that sent it in, and the party menu must simply open again.
 */
function pendingPlayerForcedSwitchRequest(
  boundary: BattleBoundary,
): BattleForcedSwitchRequest | null {
  return boundary.kind === "decision-required"
    && boundary.request.kind === "forced-switch"
    && boundary.request.side === "player"
    ? boundary.request
    : null;
}

export function createBattleResolutionPresentation(
  input: CreateBattleResolutionPresentationInput,
): BattleResolutionPresentationState {
  if (input.sourceRequest.side !== "player" || input.sourceRequest.battler !== 0) {
    throw new Error("battle resolution requires a player-side singles source request");
  }
  if (!input.sourceRequest.legalDecisions.some((decision) =>
    JSON.stringify(decision) === JSON.stringify(input.sourceDecision)
  )) {
    throw new Error("battle resolution source decision is not legal for its source request");
  }
  if (input.sourceDecision.kind === "use-move") {
    if (
      input.confirmHandoff === undefined
      || input.sourceDecision.moveSlot !== input.confirmHandoff.fightDisplayCursor
    ) {
      throw new Error(
        "battle resolution confirm handoff requires the confirmed move cursor",
      );
    }
  } else if (input.sourceDecision.kind !== "switch") {
    throw new Error(
      "battle resolution source decision must be a confirmed move or a voluntary switch",
    );
  }
  const field = Object.freeze({
    player: input.fieldBoundary.player,
    opponent: input.fieldBoundary.opponent,
  });
  const playerEvents = input.sourceDecision.kind === "switch"
    ? withSynthesizedSwitchRecallEvents(input.transition.events, field, input.opponentHpOnSwitchout ?? field.opponent.maxHP)
    : input.transition.events;
  const events = input.opponentTrainer === undefined || input.opponentTrainer === null
    ? playerEvents
    : withSynthesizedAiSwitchRecallEvents(playerEvents);
  const segment = Object.freeze({
    field,
    beforeRules: input.beforeRules,
    afterRules: input.transition.state.rules,
    events,
    commands: projectResolutionSegmentCommands(
      events,
      input.beforeRules.rulesContext,
      input.transition,
      field,
      input.opponentTrainer ?? null,
      input.usedMessageHoldFrames ?? 0,
      input.sourceRequest.requestId,
      true,
      firstActionChargeMenuHoldRows(events, input.beforeRules.rulesContext, input.sourceDecision, input.confirmHandoff) > 0,
    ),
  });
  const boundary = input.transition.state.boundary;
  const forcedRequest = pendingPlayerForcedSwitchRequest(boundary);
  return Object.freeze({
    resolutionId: Object.freeze({
      requestId: input.sourceRequest.requestId,
      side: "player" as const,
      battler: 0 as const,
    }),
    sourceDecision: Object.freeze({ ...input.sourceDecision }),
    segments: Object.freeze([segment]),
    segmentIndex: 0,
    commandIndex: 0,
    lifecycle: Object.freeze({
      phase: "confirm-handoff" as const,
      phaseElapsed: 0,
    }),
    fadeTick: 0,
    confirmHandoff: input.sourceDecision.kind === "switch"
      ? null
      : Object.freeze({
          stage: "move-selection-response" as const,
          bounceReset: false,
          fightDisplayCursor: input.confirmHandoff!.fightDisplayCursor,
          idleBounceElapsed: input.confirmHandoff!.idleBounceElapsed,
          ...(input.confirmHandoff!.forced === "encore"
            ? { forced: Object.freeze({ kind: "encore" as const }) }
            : input.confirmHandoff!.forced === "struggle"
              ? {
                forced: (() => {
                  const sceneOff = (input.beforeRules.rulesContext.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0;
                  const holdTotal = struggleOpensResolution(events) ? struggleTurnAsleepHeadHold(events, sceneOff) ?? (sceneOff ? NO_MOVES_DISMISS_HOLD_OFF_FRAMES : NO_MOVES_DISMISS_HOLD_FRAMES)
                    : NO_MOVES_OTHER_FIRST_ACTION_HOLD_FRAMES;
                  return Object.freeze({ kind: "struggle" as const, holdRemaining: holdTotal, holdTotal, waitCursorAge: input.confirmHandoff!.forcedWaitCursorAge ?? 0 });
                })(),
              }
              : {}),
          ...(battleResolutionOpensWithFocusPunchPrePass(events) ? { focusPunchPrePass: true as const } : {}),
        }),
    field,
    pendingBoundary: boundary,
    pendingBattle: input.transition.state,
    forcedRequest,
    opponentTrainer: input.opponentTrainer ?? null,
  });
}

/**
 * bbk1 (T2W s2440 d57 / d59 / d61 / d63, both scenes): the dismissed no-moves box's hold (NO_MOVES_DISMISS_HOLD_FRAMES) was measured with the Struggle as the
 * turn's first action, so it carries Struggle's own `BattleScript_EffectRecoil` -> `HitFromAtkString+0x1` rows (ROM 43 -> 51 after the box). When the other side
 * acts first (`BattleScript_EffectAttract+0x0` is 7 rows after the box's last wait row, its used print 2 more) the Struggle's rows come after that action instead.
 * Either side's Struggle carries those rows (the first used print's current move).
 */
const MOVE_STRUGGLE_ID = 165;
export function struggleOpensResolution(events: readonly BattleKernelSemanticEvent[]): boolean {
  for (const event of events) {
    if (event.payload.kind === "message" && event.payload.messageId === "STRINGID_USEDMOVE") return event.payload.actionSnapshot === undefined || event.payload.actionSnapshot.currentMove === MOVE_STRUGGLE_ID;
  }
  return true;
}
/**
 * rcl1 (ROM labs rcl1-strug-rest-{on,off}; T2Q s8373 d45 / d46, T2J s4456 d48-50, T2C s3753 d55, Scene ON +6..+9, OFF +4..+7): the other side's asleep head
 * (`BattleScript_MoveUsedIsAsleep`, no used print) opens a Struggle turn, so `struggleOpensResolution` (the first used print is the Struggle) gave it the Struggle's
 * own dismiss hold. The ROM runs that battler's attackcanceler first and prints on its row u after the box, as on a plain turn: the hold is the plain asleep head's
 * (`turnOpensWithAsleepPrintHold`: Scene ON u - 2, OFF u - 1), every row of the turn then ROM-exact (lab u = 2: SE 197 ON +9 -> 0, Struggle SE 13 OFF +7 -> 0).
 */
function struggleTurnAsleepHeadHold(events: readonly BattleKernelSemanticEvent[], sceneOff: boolean): number | null {
  const first = events.find((event) => event.payload.kind !== "set-battler-status-data");
  if (first?.payload.kind !== "message" || first.payload.messageId !== "STRINGID_PKMNFASTASLEEP") return null;
  const u = first.provenance?.instructionExecution;
  if (u === undefined || u < USED_MOVE_LEAD_MIN_U || u > USED_MOVE_LEAD_MAX_U) return null;
  return sceneOff ? u - 1 : u - USED_MOVE_LEAD_MIN_U;
}
/**
 * pic9: Cmd_hpthresholds2 (battle_script_commands.c:6286-6306), the hpScale of STRINGID_RETURNMON's player branch
 * (battle_message.c:2081-2090: 0 "that's enough!", 1 "come back!", 2 "OK!", 3 "good!"). `hpSwitchout` is a u8 local, so the stored
 * HP is truncated to its low 8 bits (a foe above 255 HP compares against hp & 0xFF), as on the ROM.
 */
export function returnMonHpScale(opponentHpOnSwitchout: number, opponentHp: number): 0 | 1 | 2 | 3 {
  const hpSwitchout = opponentHpOnSwitchout & 0xff;
  if (opponentHp >= hpSwitchout) return 0;
  const result = Math.trunc(((hpSwitchout - opponentHp) * 100) / hpSwitchout);
  return result <= 29 ? 1 : result <= 69 ? 2 : 3;
}

/**
 * pic9: Cmd_hpthresholds (battle_script_commands.c:6258-6283), the hpScale of STRINGID_SWITCHINMON's player branch
 * (battle_message.c:2100-2110: 0 "Go! X!", 1 "Do it! X!", 2 "Go for it, X!", 3 "Your foe's weak! Get 'em, X!") from the opposing
 * battler's current HP percent; a fainted foe reads 0.
 */
export function switchInMonHpScale(opponentHp: number, opponentMaxHp: number): 0 | 1 | 2 | 3 {
  let result = Math.trunc((opponentHp * 100) / opponentMaxHp);
  if (result === 0) result = 1;
  if (result > 69 || opponentHp === 0) return 0;
  return result > 39 ? 1 : result > 9 ? 2 : 3;
}

/**
 * ISSUES #78 seam: the kernel deliberately treats the voluntary-switch
 * `BattleScript_ActionSwitch` prelude as "presentation bookkeeping"
 * (`factoryBattleScriptFullTurnDecision.ts`'s `runVoluntarySwitchAction`
 * comment -- the RETURNMON text and the return-to-ball controller round-trip
 * mutate no rules/RNG). The presentation therefore re-synthesizes those two
 * receipts ahead of the kernel's own `draw-party-status-summary` event so the
 * live voluntary-switch route shows the real recall message before "Go! X!",
 * exactly as the forced-switch and direct-resolution tests already do. The
 * negative sequences sort before every real kernel event
 * (`docs/mid-battle-switch-presentation-ground-truth.md` §2: recall printstring
 * 1044, return-to-ball 1077+).
 */
function withSynthesizedSwitchRecallEvents(
  events: readonly BattleKernelSemanticEvent[],
  field: BattleResolutionDisplayedField,
  opponentHpOnSwitchout: number,
): readonly BattleKernelSemanticEvent[] {
  // pic9: BattleScript_ActionSwitch runs `hpthresholds2 BS_ATTACKER` before STRINGID_RETURNMON, which scales the damage dealt to the
  // OPPOSING battler since its hpOnSwitchout (the switch runs first in the turn, so the foe's HP is the turn's start HP). It used to
  // read the outgoing mon's own HP: Kyle's MAGBY said "OK! Come back!" where the ROM said "good! Come back!".
  const hpScale = returnMonHpScale(opponentHpOnSwitchout, field.opponent.hp);
  // fpc180: CheckFocusPunch_ClearVarsBeforeTurnStarts runs the pre-pass before BattleScript_ActionSwitch, so the recall follows
  // the last FocusPunchSetUp event (the synthesized receipts keep their negative sequences; the sequence order check skips them).
  let recallAt = 0;
  while (events[recallAt]?.provenance?.sourceLabel === FOCUS_PUNCH_SETUP_SCRIPT) recallAt += 1;
  // psw1: Pursuit's interception runs between the RETURNMON print and `returnatktoball` (BattleScript_ActionSwitch's
  // jumpifnopursuitswitchdmg loop, battle_scripts_1.s:3093-3101), so the withdrawing mon is still on the field for the hit and the
  // recall (`returnatktoball`) follows it, right before BattleScript_DoSwitchOut's summary draw.
  const summaryAt = events.findIndex((event) => event.payload.kind === "draw-party-status-summary" && event.payload.battler === 0
    && event.provenance?.sourceLabel === "BattleScript_DoSwitchOut");
  const interception = summaryAt > recallAt
    && events.slice(recallAt, summaryAt).some((event) => event.provenance?.sourceLabel === "BattleScript_PursuitDmgOnSwitchOut");
  const returnToBall: BattleKernelSemanticEvent = Object.freeze({
    sequence: -1,
    payload: Object.freeze({
      kind: "set-battler-sprite-visibility",
      battler: 0 as const,
      invisible: true,
    }),
    provenance: Object.freeze({
      programCounter: -1,
      opcodeId: -1,
      opcodeName: "B_SCR_OP_RETURNATKTOBALL",
      dispatcher: SYNTHESIZED_SWITCH_DISPATCHER,
      sourceLabel: "BattleScript_ActionSwitch",
      sourceStatementLine: -1,
      instructionExecution: -1,
    }),
  });
  return Object.freeze([
    ...events.slice(0, recallAt),
    Object.freeze({
      sequence: -2,
      payload: Object.freeze({
        kind: "message",
        messageId: "STRINGID_RETURNMON",
        substitutions: Object.freeze([]),
        introBattler: 0 as const,
        introHpScale: hpScale,
      }),
      provenance: Object.freeze({
        programCounter: -1,
        opcodeId: -1,
        opcodeName: "B_SCR_OP_PRINTSTRING",
        dispatcher: SYNTHESIZED_SWITCH_DISPATCHER,
        sourceLabel: "BattleScript_ActionSwitch",
        sourceStatementLine: -1,
        instructionExecution: -1,
      }),
    }),
    ...(interception ? [] : [returnToBall]),
    ...events.slice(recallAt, interception ? summaryAt : undefined),
    ...(interception ? [returnToBall, ...events.slice(summaryAt)] : []),
  ]);
}

/**
 * ais1: the opponent's AI mid-battle switch is the same `BattleScript_ActionSwitch` prelude the kernel skips for either side
 * (`runVoluntarySwitchAction` begins at the Pursuit loop), so its first receipt is BattleScript_DoSwitchOut's summary draw. The
 * ROM prints STRINGID_RETURNMON ("<TRAINER> withdrew <MON>!") and runs `returnatktoball` (`OpponentHandleReturnMonToBall` ->
 * `DoSwitchOutAnimation`, B_ANIM_SWITCH_OUT_OPPONENT_MON, the same 32-frame span as the player's) before that draw: both receipts are
 * synthesized ahead of the summary exactly as the player's are (negative sequences, their own dispatcher so the Focus Punch
 * pre-pass / menu-SE terms keyed on the player's voluntary switch do not move). psw2: when the player's Pursuit intercepts the switch the
 * withdraw line leads the interception body and the recall follows it (the player-side order, docs/psw1-pursuit-switchout.md).
 */
function withSynthesizedAiSwitchRecallEvents(
  events: readonly BattleKernelSemanticEvent[],
): readonly BattleKernelSemanticEvent[] {
  // psw2: the player's Pursuit intercepts the AI's switch (battle_scripts_1.s BattleScript_DoSwitchOut :3103, BattleScript_PursuitDmgOnSwitchOut :3123; the psw1 order with the roles reversed): the
  // withdraw line comes first, the recall (`returnatktoball`) only after the interception's hp tail, right before BattleScript_DoSwitchOut's
  // summary draw. Any other earlier move body or hidden battler-1 event is a different turn shape and keeps the kernel's order.
  const isInterception = (event: BattleKernelSemanticEvent) => event.provenance?.sourceLabel === "BattleScript_PursuitDmgOnSwitchOut";
  const summaryAt = events.findIndex((event, index) =>
    event.payload.kind === "draw-party-status-summary" && event.payload.battler === 1
    && event.provenance?.sourceLabel === "BattleScript_DoSwitchOut"
    && !events.slice(0, index).some((earlier) =>
      (earlier.payload.kind === "animation" && earlier.payload.animationId === "MOVE_ANIMATION" && !isInterception(earlier))
      || (earlier.payload.kind === "set-battler-sprite-visibility" && earlier.payload.battler === 1 && earlier.payload.invisible)));
  if (summaryAt < 0) return events;
  const interceptionAt = events.slice(0, summaryAt).findIndex(isInterception);
  const provenance = (opcodeName: string) => Object.freeze({
    programCounter: -1,
    opcodeId: -1,
    opcodeName,
    dispatcher: SYNTHESIZED_AI_SWITCH_DISPATCHER,
    sourceLabel: "BattleScript_ActionSwitch",
    sourceStatementLine: -1,
    instructionExecution: -1,
  });
  const returnedMessage: BattleKernelSemanticEvent = Object.freeze({
    sequence: -4,
    payload: Object.freeze({
      kind: "message",
      messageId: "STRINGID_RETURNMON",
      substitutions: Object.freeze([]),
      introBattler: 1 as const,
    }),
    provenance: provenance("B_SCR_OP_PRINTSTRING"),
  });
  const returnToBall: BattleKernelSemanticEvent = Object.freeze({
    sequence: -3,
    payload: Object.freeze({ kind: "set-battler-sprite-visibility", battler: 1 as const, invisible: true }),
    provenance: provenance("B_SCR_OP_RETURNATKTOBALL"),
  });
  const messageAt = interceptionAt >= 0 ? interceptionAt : summaryAt;
  return Object.freeze([
    ...events.slice(0, messageAt),
    returnedMessage,
    ...events.slice(messageAt, summaryAt),
    returnToBall,
    ...events.slice(summaryAt),
  ]);
}

/**
 * hcr1 / hcr1b / hcr2 (docs/aud251-s11-scoreboard-refresh.md): a plain `use-move` turn's first used-move print (`attackstring`) is the ROM
 * `printstring` row at commit + 6 + u, u = the USEDMOVE print's `instructionExecution` (commands from the effect-script entry: `setmoveeffect` /
 * `goto` / `jumpifnotmove` / `incrementgamestat` are one frame each before `attackcanceler`, `accuracycheck`, `attackstring`); the oracle swaps
 * the text box one frame later, so the first glyph is at commit + 7 + u (hcr1b Scene OFF and hcr2 Scene ON pixel traces, u = 2 / 3 / 4 / 6 / 8,
 * exact). The fixed stage walk puts it at commit + 9, exact for u = 2; the adjustment is `u - 2` (a hold on `action-dispatch`), the same in both scenes.
 * The ROM plays the script-row sounds ahead of the frame the pixels reach them (the hcr2 labs / ROM sound log, ROM - engine with the hold only):
 * hit / effectiveness SE, faint cry and SE_FAINT one tick early at every u (hcr2b: both scenes); a Scene ON move body's table SEs min(u - 2, 2) ticks early
 * (hcr2c: the hold's own frames, capped at 2; the table clock is calibrated at a script lead of 7, so a body whose kernel lead L >= 4 is presented with
 * its own lead takes 7 - L instead: L = 5 -> 2, Seismic Toss 6 -> 1, Counter 4 -> 3, Dragon Rage 9 -> -2 at every u; the LSE2 / LEAD4 "S" bodies already carry that
 * difference in their sound-age shift and keep the cap); Scene OFF
 * stamps its stats-change / general-animation sounds one early as well (hcr1b). Scene ON's stat-change SEs (aud248 labs, T2 mass 25,108 -> 25,090) and Double Team stat SE
 * (34 frames after the body's last SE, aud252) take the body's lead; its general-animation sounds get none (a one-tick lead was worse). The lead is captured
 * per scheduled sound (`setSoundTickLead`), so battle-end, send-in and tray sounds keep their frames and the T1 census reads the emission tick back.
 * Forced (Encore / Struggle) and Focus Punch pre-pass handoffs keep their own leads; a turn that opens with anything but a USEDMOVE
 * print (status / ability / wake-up / confusion head) is not covered.
 */
const USED_MOVE_LEAD_MIN_U = 2;
const USED_MOVE_LEAD_MAX_U = 20;
const USED_MOVE_SOUND_LEAD = 1;
const USED_MOVE_ANIM_SOUND_LEAD_SCENE_ON = 2;
const PLAIN_BODY_SOUND_LEAD_MIN_L = 4;
const MOVE_BODY_SOUND_CLOCK_LEAD = 7;
// pml1: Shadow Ball 247's body SEs (Move_SHADOW_BALL: fadetobg BG_GHOST, waitbgfadein, delay 15, then SE_M_MIST x5 and SE_M_SAND_ATTACK) are 1 row after the plain shape-A tick in the ROM labs and 28 of 29 corpus windows
const SHAPE_A_BODY_SOUND_LATE_ROWS: ReadonlyMap<number, number> = new Map([[247, 1]]);
// rsx1: Recover 105 (Move_RECOVER: loopsewithpan SE_M_MEGA_KICK x3, then the absorb SE) and Milk Drink 208 (Move_MILK_DRINK: SE_M_CRABHAMMER x3, SE_M_MILK_DRINK, ...) run their body SEs 2 rows after the ROM's on the generic clock
// (labs aud242k-recover-player-on, etp3-recoverls4-on, aud261-milkdrink-{player,opponent}-on, etp3-milkdrinkls2-on: every body SE +2; 10 of 10 corpus windows for Recover): a 2-tick extra sound lead. Softboiled 135 is exact.
// msx1: Synthesis 235 (Move_SYNTHESIS: SE_M_MEGA_KICK, then HealingEffect's SE_M_ABSORB_2) and Moonlight 236 (Move_MOONLIGHT: setalpha + simple_palette_blend + waitforvisualfinish, then SE_M_MOONLIGHT, the five sparkles, HealingEffect's SE_M_ABSORB_2)
// have only two body SEs each and both run late by the same amount on the generic clock: Synthesis +1, Moonlight +4 (labs msx1-{moon,syn}-{pl,foe}-{fast,slow}-on, etp3-{moonlight,synthesis}ls2-on, aud242r-moonlight-player-on: every row of both SEs, player and foe user, fail-print and heal turns).
const HEAL_BODY_SOUND_EXTRA_LEAD: ReadonlyMap<number, number> = new Map([[105, 2], [208, 2], [235, 1], [236, 4]]);
/**
 * ohr1 (Scene OFF; ROM s499 d23 / s7295 / s830, the hse1m "pre-move head" windows): the pre-move head prints that attackcanceler jumps to
 * (MoveUsedIsConfused / ConfusedNoMore / InLove, kernel u = 2 .. 5) are `printstring` rows at commit + 6 + u like the used print, so
 * a head after a longer effect entry (SpeedDownHit u = 6, plain print row 12; confusion u = 5, ROM print row 11) starts u - 2 frames after the
 * stage walk's commit + 9, not on it. Asleep (walk ends on `before-turn`) and the wake-up (status command first) keep their own rules.
 */
const OFF_HEAD_PRINT_LABELS: ReadonlySet<string> = new Set([CONFUSION_HEAD_SCRIPT, CONFUSION_NO_MORE_HEAD_SCRIPT, IN_LOVE_HEAD_SCRIPT, LOAFING_HEAD_SCRIPT]);
function usedMovePrintLeadU(state: BattleResolutionPresentationState, handoff: BattleResolutionConfirmHandoff, forHold = false): number | null {
  // ofh1 (T2O s9106 d7 / d9 both scenes): an Encore press walks the ordinary stages and its used print is the same `printstring` row at commit + 6 + u, so it takes the
  // plain turn's hold and sound leads (without them Paralyze-hit Spark / Mud-Slap, u = 6, printed and hit 4 / 3 rows early). A Struggle whose foe acts first takes the
  // hold only, after bbk1's box hold (fitted on Attract, u = 2; T2J s5641 d69 Iron Tail u = 6, T2M s3375 d47 Thunder u = 7); a Struggle that opens the turn keeps its own hold.
  if (handoff.forced?.kind === "struggle" && (!forHold || struggleOpensResolution(state.segments[0]?.events ?? []))) return null;
  if (handoff.focusPunchPrePass === true) return null;
  // chg1's continuation segment and charge-turn box were measured in Scene OFF only (pixel labs); Scene ON keeps hcr2's first-segment USEDMOVE rule.
  const sceneOff = sceneOffOf(state);
  const segment = sceneOff || state.segmentIndex > 0 ? state.segments[state.segmentIndex] : state.segments[0];
  if (segment === undefined || state.sourceDecision.kind !== "use-move") return null;
  // sbm1: Solar Beam in sun runs SolarBeamOnFirstTurn's `ppreduce` before the used print (kernel u = 16), so the print is the first message, not the first event.
  const first = segment.events.find((event) => event.payload.kind !== "set-battler-pp-data");
  if (first === undefined || first.payload.kind !== "message") return null;
  const chargeBox = sceneOff && first.payload.messageId === "STRINGID_EMPTYSTRING3" && first.provenance?.sourceLabel === CHARGE_TURN_SCRIPT;
  // ecm1: Scene ON's ConfusedNoMore head waits the same u - 2 (the hold only: the sound leads and `usedMovePrintU` keep the plain turn's rule).
  const headLabel = first.provenance?.sourceLabel ?? "";
  // sac1: the InLove head waits u - 2 too (ROM lab sac1-inlove-facade-on: Facade u = 5, print and SE 212 -3 without it; Seismic Toss u = 2 was exact).
  const head = sceneOff ? OFF_HEAD_PRINT_LABELS.has(headLabel) : forHold && (headLabel === CONFUSION_NO_MORE_HEAD_SCRIPT || headLabel === CONFUSION_HEAD_SCRIPT || headLabel === IN_LOVE_HEAD_SCRIPT);
  if (first.payload.messageId !== "STRINGID_USEDMOVE" && !chargeBox && !head) return null;
  const u = first.provenance?.instructionExecution;
  return u === undefined || u < USED_MOVE_LEAD_MIN_U || u > USED_MOVE_LEAD_MAX_U ? null : u;
}
/**
 * gsp3 (ROM lab bdt1-rest3-player-on, Scene ON; T2 windows): a plain `use-move` turn whose first action is asleep (the sleep counter's status write, then
 * BattleScript_MoveUsedIsAsleep's "is fast asleep!" print) prints on the attackcanceler's row + 1: ROM label row 2072 against the engine's 2075, so the
 * statusanimation / SE 197 and the next action ran 3 rows late. attackcanceler jumps out before the dispatch / accuracy rows the walk holds
 * (`action-dispatch`, `attack-canceler`, `accuracy-check`), so the walk ends at `before-turn`.
 */
function turnOpensWithAsleepPrint(state: BattleResolutionPresentationState): boolean {
  if (state.sourceDecision?.kind !== "use-move") return false;
  const events = state.segments[state.segmentIndex]?.events;
  if (events === undefined) return false;
  const first = events.find((event) => event.payload.kind !== "set-battler-status-data");
  return first?.payload.kind === "message" && first.payload.messageId === "STRINGID_PKMNFASTASLEEP";
}
/**
 * ohr2 (Scene OFF; ROM T2 s830 / s1415 / s2230 / s5063 / s6079 / s7682): the asleep print `BattleScript_MoveUsedIsAsleep` is the `printstring` row at
 * commit + 6 + u, u = its instructionExecution (attackcanceler is the effect script's row u - 1: 2 / 3 / 5 after Earthquake / Hit / SpeedDownHit, ROM print
 * rows 8 / 9 / 11). The walk's `before-turn` end puts the status command + print on row 7 for every u, so the print waits u - 1 rows.
 */
function turnOpensWithAsleepPrintHold(state: BattleResolutionPresentationState): number {
  if (!turnOpensWithAsleepPrint(state)) return 0;
  const first = state.segments[state.segmentIndex]!.events.find((event) => event.payload.kind !== "set-battler-status-data");
  const u = first?.provenance?.instructionExecution;
  if (u === undefined || u < USED_MOVE_LEAD_MIN_U || u > USED_MOVE_LEAD_MAX_U) return 0;
  // sac2 (Scene ON, ROM labs sac2-asleep-*-on, no damage roll): the head's SE 197 / later rows are u - 2 early without a hold (u = 2 Rest / Rain Dance / Splash exact, 3 Double Team -1, 4 Swords Dance / Harden / Growl -2).
  return sceneOffOf(state) ? u - 1 : u - USED_MOVE_LEAD_MIN_U;
}
function sceneOffOf(state: BattleResolutionPresentationState): boolean {
  return ((state.segments[0]?.beforeRules.rulesContext.hitMarker ?? 0) & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0;
}
function usedMoveSoundLeadsOf(state: BattleResolutionPresentationState, u: number): Readonly<{ hit: number; script: number; anim: number }> {
  return sceneOffOf(state)
    ? { hit: USED_MOVE_SOUND_LEAD, script: USED_MOVE_SOUND_LEAD, anim: USED_MOVE_SOUND_LEAD }
    : { hit: USED_MOVE_SOUND_LEAD, script: 0, anim: Math.min(u - USED_MOVE_LEAD_MIN_U, USED_MOVE_ANIM_SOUND_LEAD_SCENE_ON) };
}
/**
 * mlb1 (Scene ON; ROM labs hie5-swordsdance-foe-on / cre1-conf-swordsdance-s1-on / mtl1-painsplit-leech-s1-on): the table-SE tick lead min(u - 2, 2) is the
 * lead of the action's OWN used print (its instructionExecution u), not of the turn's first one: a second action presents Swords Dance's command -> SE gap 12 / 13
 * (u 4 after a first u 3; u 73 after a confused head) against the ROM's 11, and Leech Seed's 42 (u 2 after a first u 3) against 43. Null for the turn's first action
 * (the turn-level lead stays), a continuation segment, Scene OFF or a command without a used print in front of it.
 */
function laterActionPrintU(state: BattleResolutionPresentationState): number | null {
  if (sceneOffOf(state) || state.usedMovePrintU === undefined || state.segmentIndex !== 0) return null;
  const segment = state.segments[0];
  const command = segment?.commands[state.commandIndex];
  if (segment === undefined || command === undefined || !("eventSequence" in command)) return null;
  const at = segment.events.findIndex((event) => event.sequence === command.eventSequence);
  const isUsed = (event: (typeof segment.events)[number]) => event.payload.kind === "message" && event.payload.messageId === "STRINGID_USEDMOVE";
  const firstUsed = segment.events.findIndex(isUsed);
  for (let i = at; i > firstUsed && i >= 0; i -= 1) {
    if (!isUsed(segment.events[i]!)) continue;
    // The called move's print inside a calling move's action (Metronome / Mirror Move / Sleep Talk / Assist / Nature Power) is not a later action: no Scene ON ROM row measures it, so it keeps the turn-level lead.
    for (let j = i - 1; j >= firstUsed; j -= 1) {
      if (!isUsed(segment.events[j]!)) continue;
      const previous = (segment.events[j]!.payload as { actionSnapshot?: { currentMove?: number } }).actionSnapshot?.currentMove;
      if (previous !== undefined && [118, 119, 214, 267, 274].includes(previous)) return null;
      break;
    }
    const u = segment.events[i]!.provenance?.instructionExecution;
    return u === undefined || u < USED_MOVE_LEAD_MIN_U ? null : u;
  }
  return null;
}
// eqk2: the Earthquake-class body (L 11 / 12) is the only one whose later-action clock after an unprinted head is ROM-measured; L 5 / 8 bodies stay on the turn lead.
const LONG_BODY_LEAD_MIN_L = 10;
// lfo1: gFirstTurnOfTwoStringIds' non-semi-invulnerable rows (Razor Wind / Solar Beam / Skull Bash / Sky Attack): the charge turn's BattleScriptFirstChargingTurn prints no used message either, so a later action's body keeps the calibrated 7 - L clock (ROM labs lfo1-tx-sb-s1-on / lfo1-tx-ff-s1-on: Toxic after a Solar Beam charge, SE 148 3 rows early without it).
const UNPRINTED_BODY_HEAD_MESSAGES: ReadonlySet<string> = new Set(["STRINGID_PKMNWOKEUP", "STRINGID_PKMNLOAFING", "STRINGID_PKMNINLOVE", "STRINGID_PKMNISCONFUSED", "STRINGID_PKMNFASTASLEEP",
  "STRINGID_PKMNWHIPPEDWHIRLWIND", "STRINGID_PKMNTOOKSUNLIGHT", "STRINGID_PKMNLOWEREDHEAD", "STRINGID_PKMNISGLOWING"]);
function laterActionAfterUnprintedBody(state: BattleResolutionPresentationState): boolean {
  const segment = state.segments[0];
  const command = segment?.commands[state.commandIndex];
  if (segment === undefined || command === undefined || !("eventSequence" in command)) return false;
  const at = segment.events.findIndex((event) => event.sequence === command.eventSequence);
  let ownUsed = -1;
  for (let i = at - 1; i >= 0 && ownUsed < 0; i -= 1) {
    const payload = segment.events[i]!.payload;
    if (payload.kind === "message" && payload.messageId === "STRINGID_USEDMOVE") ownUsed = i;
  }
  const before = segment.events.slice(0, Math.max(ownUsed, 0));
  const messageIds = before.flatMap((event) => (event.payload.kind === "message" ? [event.payload.messageId] : []));
  const longBody = command.type === "move-animation" && (command.timing.bodyLeadFrames ?? 0) >= LONG_BODY_LEAD_MIN_L;
  return ownUsed > 0 && messageIds.some((id) => SEMI_INVULNERABLE_CHARGE_MESSAGES.has(id) || UNPRINTED_BODY_HEAD_MESSAGES.has(id))
    && !messageIds.some((id) => id === "STRINGID_USEDMOVE" || (id === "STRINGID_ITHURTCONFUSION" && !longBody));
}
const SEMI_INVULNERABLE_STRIKE_MOVE_IDS: ReadonlySet<number> = new Set([19, 91, 291, 340]);
/** eqk2: a continuation segment's later action after the semi-invulnerable strike that opens it (the strike's own print is the head, no body clock ran for it). */
function laterActionAfterSemiInvulnerableStrike(state: BattleResolutionPresentationState): boolean {
  const segment = state.segments[state.segmentIndex];
  const command = segment?.commands[state.commandIndex];
  if (state.segmentIndex === 0 || segment === undefined || command === undefined || !("eventSequence" in command)) return false;
  // ROM labs eqk2-dig-*: only the long Earthquake-class body (L 11 / 12) runs the 7 - L clock here; L 5 / 8 bodies after the strike (T2 s2230 / s3738 / s1415, T2X s4037) stay on the turn lead.
  if (command.type !== "move-animation" || (command.timing.bodyLeadFrames ?? 0) < LONG_BODY_LEAD_MIN_L) return false;
  const at = segment.events.findIndex((event) => event.sequence === command.eventSequence);
  const used = segment.events.flatMap((event, i) => (i < at && event.payload.kind === "message" && event.payload.messageId === "STRINGID_USEDMOVE" ? [event] : []));
  if (used.length !== 2) return false;
  const strike = (used[0]!.payload as { actionSnapshot?: { currentMove?: number } }).actionSnapshot?.currentMove;
  return strike !== undefined && SEMI_INVULNERABLE_STRIKE_MOVE_IDS.has(strike);
}
function actionSoundLeadBase(state: BattleResolutionPresentationState): number {
  const u = laterActionPrintU(state);
  return u === null ? Math.min((state.usedMovePrintU ?? 0) - USED_MOVE_LEAD_MIN_U, USED_MOVE_ANIM_SOUND_LEAD_SCENE_ON) : Math.min(u - USED_MOVE_LEAD_MIN_U, USED_MOVE_ANIM_SOUND_LEAD_SCENE_ON);
}
export function usedMoveAnimSoundLeadOf(state: BattleResolutionPresentationState): number {
  const u = laterActionPrintU(state);
  return u === null ? state.usedMoveAnimSoundLead ?? 0 : Math.min(u - USED_MOVE_LEAD_MIN_U, USED_MOVE_ANIM_SOUND_LEAD_SCENE_ON);
}
/** ofb2: the stats-change command of a stat berry's raise (`BattleScript_BerryStatRaiseEnd2`: held-item animation, `stat`, stats-change). */
export function isBerryRaiseStatsChange(commands: readonly BattleResolutionPresentationCommand[], index: number): boolean {
  const beforeStat = commands[index - 2];
  return commands[index - 1]?.type === "stat" && beforeStat?.type === "general-animation" && beforeStat.animation === "HELD_ITEM_EFFECT";
}
/**
 * atr1: the stats-change command right after an S-lead body starts on the ROM's gAnimScriptActive edge + 1 (statsChangeSourceAge), and StatsChangeAnimation_Step2's SE is edge + 4
 * whatever the used print's kernel u was: the SE tick lead there is the Scene ON cap, not min(u - 2, cap) (Dragon Dance as a later action, u = 2: lead 0 put SE 239 at edge + 6, ROM lab atr1-heal-dragondance-foe-on 583 / 585).
 */
export function statsChangeSoundLeadOf(state: BattleResolutionPresentationState): number {
  const lead = usedMoveAnimSoundLeadOf(state);
  const current = state.segments[state.segmentIndex]?.commands[state.commandIndex];
  if (current?.type === "stats-change" && current.playerEntry !== undefined) return 0;
  if (sceneOffOf(state)) return lead;
  const commands = state.segments[state.segmentIndex]?.commands ?? [];
  const previous = commands[state.commandIndex - 1];
  if (current?.type === "stats-change" && previous?.type === "stat" && previous.timing.chargeBox === true) return 0;
  // ofb2: a berry raise's stats-change follows the held-item animation (the `stat` row between): the held-item animation's own lead, not the action's used-print lead.
  if (commands[state.commandIndex]?.type === "stats-change" && isBerryRaiseStatsChange(commands, state.commandIndex)) return state.usedMoveScriptSoundLead ?? 0;
  if (commands[state.commandIndex]?.type !== "stats-change" || previous?.type !== "move-animation" || previous.animation === undefined
    || (previous.timing.bodyLeadFrames ?? 0) <= 0 || !bodySLeadRuleApplies(previous.animation.moveId)) return lead;
  return Math.max(lead, USED_MOVE_ANIM_SOUND_LEAD_SCENE_ON);
}
/**
 * asl1 (Scene ON; ROM labs frs1-fo3-ice-s1-on, bdt1-rest3-{player,opponent}-on): hcr2b's one-tick hit / effectiveness SE lead belongs to every action's `effectivenesssound` row, but the turn-level
 * `usedMoveSoundLead` is only set when the turn's first message is a used print. After a turn-opening `BattleScript_MoveUsedIsAsleep` head the next action's hit SE 13 sat 1 row late (ROM start + 232, engine + 233).
 */
export function usedMoveHitSoundLeadOf(state: BattleResolutionPresentationState): number {
  if (state.usedMoveSoundLead !== undefined) return state.usedMoveSoundLead;
  if (!sceneOffOf(state) && state.segmentIndex !== 0 && segmentRunsSkullBashStrike(state.segments[state.segmentIndex]!)) return USED_MOVE_SOUND_LEAD;
  if (sceneOffOf(state) || state.segmentIndex !== 0) return 0;
  if (turnOpensWithSkullBashCharge(state)) return laterActionAfterSkullBashCharge(state) ? USED_MOVE_SOUND_LEAD : 0;
  if (!(turnOpensWithAsleepPrint(state) || turnOpensWithLoafingPrint(state))) return 0;
  const command = state.segments[0]?.commands[state.commandIndex];
  return command !== undefined && "eventSequence" in command && laterActionAfterUnprintedBody(state) ? USED_MOVE_SOUND_LEAD : 0;
}
const MOVE_SKULL_BASH_ID = 130;
/**
 * sbs1 (Scene ON; ROM labs mtr17-skullbash-next-{player,opp}-on): a turn that opens with Skull Bash's charge box has no used print, so no turn-level lead; the foe's Tackle after it hits
 * on the ROM's used-print rhythm (SE 13 29 rows after SE 139, engine 30 without the one-tick hit lead). Dig-class charge turns keep their measured rows (no lead).
 */
function turnOpensWithSkullBashCharge(state: BattleResolutionPresentationState): boolean {
  if (state.sourceDecision?.kind !== "use-move") return false;
  const events = state.segments[0]?.events;
  const first = events?.find((event) => event.payload.kind !== "set-battler-pp-data");
  if (events === undefined || first === undefined || first.payload.kind !== "message" || first.payload.messageId !== "STRINGID_EMPTYSTRING3" || first.provenance?.sourceLabel !== CHARGE_TURN_SCRIPT) return false;
  const animation = events.find((event) => event.payload.kind === "animation" && event.payload.animationId === "MOVE_ANIMATION");
  return animation !== undefined && animation.payload.kind === "animation" && battleMoveAnimationRequest(singlesBattler(animation.payload.battler ?? -1, "charge turn"), animation.payload.target, animation.payload.arguments).moveId === MOVE_SKULL_BASH_ID;
}
function laterActionAfterSkullBashCharge(state: BattleResolutionPresentationState): boolean {
  const segment = state.segments[0];
  const command = segment?.commands[state.commandIndex];
  if (segment === undefined || command === undefined || !("eventSequence" in command)) return false;
  const at = segment.events.findIndex((event) => event.sequence === command.eventSequence);
  for (let i = at - 1; i >= 0; i -= 1) {
    const payload = segment.events[i]!.payload;
    if (payload.kind === "message" && payload.messageId === "STRINGID_USEDMOVE") return true;
  }
  return false;
}
// ceh1 (Scene ON; ROM labs dtm1-rockslide-confendfirst-s3-on, ceh1-{eq,cr,ib,bs}-confendfirst-s*-on): a turn whose first action opens with BattleScript_MoveUsedIsConfusedNoMore keeps no used-print sound lead
// (`usedMovePrintU` unset), but the body's SEs still run the plain 7 - L clock of every other turn: Rock Slide, Crunch, Ice Beam, Body Slam +2 late, Earthquake (L 11) 3 early without it, exact with it.
function plainBodySoundClockApplies(moveId: number, lead: number): boolean {
  return lead >= PLAIN_BODY_SOUND_LEAD_MIN_L && !C_LEAD_WINDOW_ADJUST.has(moveId) && !MHS1_SHAPE_A_MOVE_IDS.has(moveId) && lse2BodySoundAgeShift(moveId, lead) === 0;
}
function ownActionOpensWithConfusionEndHead(state: BattleResolutionPresentationState): boolean {
  const segment = state.segments[0];
  const command = segment?.commands[state.commandIndex];
  if (state.segmentIndex !== 0 || segment === undefined || command === undefined || !("eventSequence" in command)) return false;
  const first = segment.events.find((event) => event.payload.kind !== "set-battler-pp-data");
  if (first?.payload.kind !== "message" || first.provenance?.sourceLabel !== CONFUSION_NO_MORE_HEAD_SCRIPT) return false;
  const at = segment.events.findIndex((event) => event.sequence === command.eventSequence);
  return segment.events.slice(0, Math.max(at, 0)).filter((event) => event.payload.kind === "message" && event.payload.messageId === "STRINGID_USEDMOVE").length === 1;
}
function ownBodyIsChargeTurnScript(state: BattleResolutionPresentationState, command: BattleResolutionPresentationCommand): boolean {
  const segment = state.segments[state.segmentIndex];
  if (segment === undefined || !("eventSequence" in command)) return false;
  return segment.events.find((event) => event.sequence === command.eventSequence)?.provenance?.sourceLabel === CHARGE_TURN_SCRIPT;
}
/**
 * A charge turn whose own action detoured through a wake-up / confusion head before `FirstChargingTurn` (the `chargeTurnSoundLead` detour branch: lnd1's
 * CHARGE_TURN_AFTER_WAKE_UP_SOUND_LEAD_ROWS, dgt1's confusion lead). Those leads were fitted with the used-print tick lead in place (ROM labs wcl1-*-player-on), so dgs1's
 * plain-opener rule does not apply to them.
 */
function ownChargeTurnAfterHeadDetour(state: BattleResolutionPresentationState, command: BattleResolutionPresentationCommand): boolean {
  const segment = state.segments[state.segmentIndex];
  if (segment === undefined || !("eventSequence" in command)) return false;
  const events = segment.events;
  const index = events.findIndex((event) => event.sequence === command.eventSequence);
  for (let i = index - 1; i >= 0; i -= 1) {
    const candidate = events[i]!;
    if (candidate.provenance?.sourceLabel !== CHARGE_TURN_SCRIPT) return false;
    if (candidate.payload.kind === "message" && candidate.payload.messageId === "STRINGID_EMPTYSTRING3") {
      const before = events[i - 1];
      return before !== undefined && instructionExecutionOf(before) < instructionExecutionOf(candidate)
        && (before.provenance?.sourceLabel === WAKE_UP_SCRIPT || before.provenance?.sourceLabel === CONFUSION_HEAD_SCRIPT);
    }
  }
  return false;
}
export function usedMoveBodySoundLeadOf(state: BattleResolutionPresentationState): number {
  // mvs1 x hcr1b (merge of the box's 2026-11-20 run with the Mac's 11-21 fixes): Scene OFF plays move-body SEs only for Transform and Substitute
  // (Cmd_attackanimation's HITMARKER_NO_ANIMATIONS exception), on mvs1's script clock (`moveAnimationScriptStartRow`), whose + 4 was fitted to the ROM's SE log
  // on a print that is pixel-exact (u = 2), so the one-tick Scene OFF lead of a ruled turn would count the pixel -> script-row tick twice. ROM: the
  // mvs1-transform-{player,opp}-off labs (SE_M_TELEPORT / SE_M_MINIMIZE 61 / 109, 65 / 113: the lead put them at 60 / 108, 64 / 112) and fcm1 s36-off-ws
  // METRONOME -> SUBSTITUTE (SE_M_ATTRACT on command row 8; the lead stamped it on row 7). The stat-change / Double Team / hit / general leads stay.
  if (sceneOffOf(state)) return 0;
  const u = state.usedMovePrintU;
  const commands = state.segments[state.segmentIndex]?.commands ?? [];
  const command = commands[state.commandIndex];
  // sbs3: the Skull Bash strike's SEs are placed on the ROM's script rows (animSoundOps' strike table), whatever print the turn-level lead came from (chg5: the foe's Water Gun u in front of it).
  if (command?.type === "move-animation" && command.animation?.moveId === MOVE_SKULL_BASH_ID && state.segmentIndex !== 0) return 0;
  // eqk1: a turn whose first action has no used print (a charge turn, a locked strike: `usedMovePrintU` unset) still runs a later action's body on the ROM-calibrated
  // body clock (ROM lab fsc1-dig-eq-on: the player's Earthquake after the foe's Dig charge, body lead 12, SE 234 ROM 383 / engine 378 without it; T2X s4827 d1 after the Dig strike).
  if (u === undefined && command?.type === "move-animation" && command.animation !== undefined && plainBodySoundClockApplies(command.animation.moveId, command.timing.bodyLeadFrames ?? 0) && ownActionOpensWithConfusionEndHead(state)) {
    return MOVE_BODY_SOUND_CLOCK_LEAD - (command.timing.bodyLeadFrames ?? 0) - (SHAPE_A_BODY_SOUND_LATE_ROWS.get(command.animation.moveId) ?? 0);
  }
  if (u === undefined && !(command?.type === "move-animation" && (state.segmentIndex === 0 ? laterActionAfterUnprintedBody(state) : laterActionAfterSemiInvulnerableStrike(state)))) return state.usedMoveAnimSoundLead ?? 0;
  const base = u === undefined ? state.usedMoveAnimSoundLead ?? 0 : actionSoundLeadBase(state);
  if (command?.type !== "move-animation" || command.animation === undefined) return base;
  // dgs1 (Scene ON; ROM labs dgs1-{harden,leer}-dig-on, ttb1-kc-dig-on): a charge turn's body clock is its own opener's (`chargeTurnSoundLead`: 16 - E), so the first action's used-print wait u
  // does not lead it: Harden (u 4) / Leer (u 6) / a hit stamped SE 175 two ticks early (ROM FirstChargingTurn+0x6 + 20), the u = 2 turns (Sandstorm, Wish) were already on the ROM tick.
  // A wake-up / confusion detour before the opener keeps the tick lead its lnd1 / dgt1 lead was fitted with (supervisor fix after the dgs1 fold: lnd1 wcl1-*-player-on +1 without it).
  if (command.timing.soundAgeLeadFrames !== undefined && ownBodyIsChargeTurnScript(state, command) && !ownChargeTurnAfterHeadDetour(state, command)) return 0;
  const lead = command.timing.bodyLeadFrames ?? 0;
  // b4l: a c-lead body presents its lead for real, so the sound clock follows it (`lse2BodySoundAgeShift`, L - 7) and the 7 - L tick lead is dropped.
  if (C_LEAD_WINDOW_ADJUST.has(command.animation.moveId)) return 0;
  if (lead >= PLAIN_BODY_SOUND_LEAD_MIN_L && MHS1_SHAPE_A_MOVE_IDS.has(command.animation.moveId)) return MHS1_BODY_SOUND_TICK_LEAD;
  if (lead < PLAIN_BODY_SOUND_LEAD_MIN_L || lse2BodySoundAgeShift(command.animation.moveId, lead) !== 0) return base + (HEAL_BODY_SOUND_EXTRA_LEAD.get(command.animation.moveId) ?? 0);
  return MOVE_BODY_SOUND_CLOCK_LEAD - lead - (SHAPE_A_BODY_SOUND_LATE_ROWS.get(command.animation.moveId) ?? 0);
}
function usedMovePrintLeadAdjust(state: BattleResolutionPresentationState, handoff: BattleResolutionConfirmHandoff): number {
  const u = usedMovePrintLeadU(state, handoff, true);
  return u === null ? 0 : u - 2;
}

const CONFIRM_HANDOFF_NEXT = Object.freeze({
  "move-selection-response": "selection-accepted",
  "selection-accepted": "stop-bounce-request",
  "stop-bounce-request": "actions-confirmed",
  "actions-confirmed": "turn-order",
  "turn-order": "before-turn",
  "before-turn": "action-dispatch",
  "action-dispatch": "attack-canceler",
  "attack-canceler": "accuracy-check",
  "accuracy-check": null,
} satisfies Readonly<
  Record<
    BattleResolutionConfirmHandoffStage,
    BattleResolutionConfirmHandoffStage | null
  >
>);

/**
 * Advances one source battle-main/controller callback. The bouncer sprite
 * runs before controllers each frame, so the selection-accepted and
 * stop-bounce-request callbacks still contribute a step; once the STOP_BOUNCE
 * controller completes, the confirmed field remains frozen.
 */
export function advanceBattleResolutionConfirmHandoff(
  state: BattleResolutionPresentationState,
): BattleResolutionPresentationState {
  const handoff = state.confirmHandoff;
  if (state.lifecycle.phase !== "confirm-handoff") {
    return state;
  }
  if (handoff === null) {
    // ISSUES #78: a voluntary-switch resolution enters the confirm phase with
    // a null handoff -- no fight-menu bounce to walk. The phase is the
    // settled-field hold between the party-menu close and the recall
    // printstring (docs/mid-battle-switch-presentation-ground-truth.md §2:
    // field idle 1035-1043), then the recall message's first glyph lands at
    // the fixture's 1044 edge.
    const nextElapsed = state.lifecycle.phaseElapsed + 1;
    // fpc180: a pre-pass-opening voluntary-switch turn's empty box begins at turn order + 4, not + 6.
    const closeHold = state.sourceDecision.kind === "switch" && state.segmentIndex === 0
      && battleResolutionOpensWithFocusPunchPrePass(state.segments[0]?.events ?? [])
      ? FOCUS_PUNCH_PRE_PASS_SWITCH_CLOSE_FIELD_HOLD_FRAMES
      : PARTY_SELECT_CLOSE_FIELD_HOLD_FRAMES;
    if (nextElapsed < closeHold) {
      return Object.freeze({
        ...state,
        lifecycle: Object.freeze({
          phase: "confirm-handoff" as const,
          phaseElapsed: nextElapsed,
        }),
        fadeTick: state.fadeTick + 1,
      });
    }
    return Object.freeze({
      ...state,
      lifecycle: Object.freeze({
        phase: "presenting" as const,
        phaseElapsed: 0,
      }),
      fadeTick: state.fadeTick + 1,
    });
  }
  if (handoff.forced?.kind === "struggle" && handoff.forced.holdRemaining > 0) {
    // enc276: the dismissed no-moves box stays up while the ROM finishes `BattleScript_NoMovesLeft` (measured +19 to the first
    // used-move glyph where an Encore/ordinary confirm needs +10); the idle bounce keeps running until the walk's own stop.
    return Object.freeze({
      ...state,
      lifecycle: Object.freeze({
        phase: "confirm-handoff" as const,
        phaseElapsed: 0,
      }),
      confirmHandoff: Object.freeze({
        ...handoff,
        bounceReset: handoff.bounceReset || handoff.forced.holdTotal - (handoff.forced.holdRemaining - 1) >= NO_MOVES_BOUNCE_STOP_AFTER,
        forced: Object.freeze({ kind: "struggle" as const, holdRemaining: handoff.forced.holdRemaining - 1, holdTotal: handoff.forced.holdTotal, waitCursorAge: handoff.forced.waitCursorAge }),
        idleBounceElapsed: handoff.idleBounceElapsed + 1,
      }),
      fadeTick: state.fadeTick + 1,
    });
  }
  if (handoff.stage === "action-dispatch") {
    const first = state.segmentIndex === 0 ? state.segments[0] : undefined;
    const hold = handoff.usedMoveLeadHold ?? Math.max(0, usedMovePrintLeadAdjust(state, handoff)) + (first === undefined ? 0 : firstActionChargeMenuHoldRows(first.events, first.beforeRules.rulesContext, state.sourceDecision, handoff));
    if (hold > 0) {
      return Object.freeze({
        ...state,
        lifecycle: Object.freeze({ phase: "confirm-handoff" as const, phaseElapsed: 0 }),
        confirmHandoff: Object.freeze({ ...handoff, usedMoveLeadHold: hold - 1 }),
        fadeTick: state.fadeTick + 1,
      });
    }
  }
  if (handoff.stage === "before-turn" && handoff.forced === undefined && handoff.focusPunchPrePass !== true) {
    const hold = handoff.usedMoveLeadHold ?? (turnOpensWithAsleepPrintHold(state) || turnOpensWithLoafingPrintHold(state));
    if (hold > 0) {
      return Object.freeze({
        ...state,
        lifecycle: Object.freeze({ phase: "confirm-handoff" as const, phaseElapsed: 0 }),
        confirmHandoff: Object.freeze({ ...handoff, usedMoveLeadHold: hold - 1 }),
        fadeTick: state.fadeTick + 1,
      });
    }
  }
  if (handoff.stage === "stop-bounce-request" && handoff.focusPunchPrePass === true) {
    const hold = handoff.usedMoveLeadHold ?? FOCUS_PUNCH_PRE_PASS_HANDOFF_HOLD_FRAMES;
    if (hold > 0) {
      return Object.freeze({
        ...state,
        lifecycle: Object.freeze({ phase: "confirm-handoff" as const, phaseElapsed: 0 }),
        confirmHandoff: Object.freeze({ ...handoff, usedMoveLeadHold: hold - 1, idleBounceElapsed: handoff.idleBounceElapsed + 1 }),
        fadeTick: state.fadeTick + 1,
      });
    }
  }
  const nextStage = handoff.focusPunchPrePass === true && handoff.stage === "stop-bounce-request"
    ? null
    : handoff.stage === "before-turn" && handoff.forced === undefined && turnOpensWithAsleepPrint(state)
      ? null
      : CONFIRM_HANDOFF_NEXT[handoff.stage];
  if (nextStage === null) {
    const printU = usedMovePrintLeadU(state, handoff);
    const lead = printU === null ? { hit: 0, script: 0, anim: 0 } : usedMoveSoundLeadsOf(state, printU);
    return Object.freeze({
      ...state,
      lifecycle: Object.freeze({
        phase: "presenting" as const,
        phaseElapsed: 0,
      }),
      confirmHandoff: null,
      fadeTick: state.fadeTick + 1,
      ...(lead.hit > 0 ? { usedMoveSoundLead: lead.hit } : {}),
      ...(lead.script > 0 ? { usedMoveScriptSoundLead: lead.script } : {}),
      ...(lead.anim > 0 ? { usedMoveAnimSoundLead: lead.anim } : {}),
      ...(printU !== null && !sceneOffOf(state) ? { usedMovePrintU: printU } : {}),
    });
  }
  const bounceRuns =
    nextStage === "selection-accepted"
    || nextStage === "stop-bounce-request";
  return Object.freeze({
    ...state,
    lifecycle: Object.freeze({
      phase: "confirm-handoff" as const,
      phaseElapsed: 0,
    }),
    confirmHandoff: Object.freeze({
      ...handoff,
      stage: nextStage,
      // EndBounceEffect destroys both invisible bouncers and writes x2/y2=0
      // when LINK_STANDBY_MSG_STOP_BOUNCE is handled
      // (battle_main.c:2940-2965).
      bounceReset:
        handoff.bounceReset || nextStage === "actions-confirmed",
      idleBounceElapsed:
        handoff.idleBounceElapsed + (bounceRuns ? 1 : 0),
    }),
    fadeTick: state.fadeTick + 1,
  });
}

export type AppendBattleResolutionContinuationInput = Readonly<{
  resolution: BattleResolutionPresentationState;
  transition: BattleDecisionTransitionResult<FactoryFullTurnDecisionRules>;
  fieldBoundary: BattleResolutionDisplayedField;
}>;

export type AppendBattleResolutionActionContinuationInput = Readonly<{
  resolution: BattleResolutionPresentationState;
  transition: BattleDecisionTransitionResult<FactoryFullTurnDecisionRules>;
  /** The completed prior segment's frozen display field. */
  fieldBoundary: BattleResolutionDisplayedField;
  /** The foe's `aiFlags` this battle (`GetAiScriptsInBattleFactory`); chg6c: the foe AI pass's switch-check ladder is the lag only at mask 0. */
  aiScriptMask?: number;
}>;

export type BattleResolutionLockedActionIdentity = Readonly<{
  battler: 0 | 1;
  currentMove: number;
  currentMovePosition: 0 | 1 | 2 | 3;
}>;

export type AppendBattleResolutionLockedActionContinuationInput = Readonly<{
  resolution: BattleResolutionPresentationState;
  transition: BattleDecisionTransitionResult<FactoryFullTurnDecisionRules>;
  /** The completed charge segment's frozen display field. */
  fieldBoundary: BattleResolutionDisplayedField;
  lockedAction: BattleResolutionLockedActionIdentity;
  /**
   * flow1: the player's own decision at the intervening command. A voluntary switch is presented as a fresh switch resolution's is
   * (the recall line, the return to the ball, the party-menu close hold); absent or a move = the segment as the kernel emits it.
   */
  sourceDecision?: BattleCommandDecision;
  /** flow1: as `CreateBattleResolutionPresentationInput.opponentHpOnSwitchout`, for the switch's "Come back!" line. */
  opponentHpOnSwitchout?: number;
  /** chg1: the player's confirmed move at the intervening command (the walk a Scene OFF continuation runs before the locked action's first print). */
  confirmHandoff?: Readonly<{ fightDisplayCursor: 0 | 1 | 2 | 3; idleBounceElapsed: number }>;
}>;

/**
 * `Cmd_printstring` freezes the action globals at every action-owned message.
 * A continuation need not print `STRINGID_USEDMOVE`: recharge and Bide-family
 * paths print their own source strings. The frozen action tuple is therefore
 * the narrow receipt that proves this driven transition resumed the retained
 * action rather than merely containing another battler's result text.
 */
function matchesRetainedLockedActionSnapshot(
  snapshot: BattleScriptActionMessageSnapshot | undefined,
  lockedAction: BattleResolutionLockedActionIdentity,
): boolean {
  return snapshot !== undefined
    && Object.isFrozen(snapshot)
    && snapshot.attacker === lockedAction.battler
    && snapshot.currentMove === lockedAction.currentMove
    && snapshot.currentMovePosition === lockedAction.currentMovePosition;
}

/**
 * Exported so a caller about to retain a resolution owner across a command
 * boundary (factoryRoundBattleOrchestrator.ts's beginCommandResolution) can
 * check the receipt before committing to the continuation: FaintClearSetData
 * (battle_main.c:3272) unconditionally zeroes status2 on faint, so a locked
 * battler that had STATUS2_MULTIPLETURNS/STATUS2_RECHARGE set can still be
 * KO'd by the other battler's own turn before its continuation ever prints —
 * a real, reachable game outcome, not a stale snapshot.
 */
export function hasRetainedLockedActionReceipt(
  events: readonly BattleKernelSemanticEvent[],
  lockedAction: BattleResolutionLockedActionIdentity,
): boolean {
  return events.some(({ payload }) =>
    payload.kind === "message"
    && matchesRetainedLockedActionSnapshot(payload.actionSnapshot, lockedAction)
  );
}

function appendResolutionSegment(
  resolution: BattleResolutionPresentationState,
  transition: BattleDecisionTransitionResult<FactoryFullTurnDecisionRules>,
  fieldBoundary: BattleResolutionDisplayedField,
  events: readonly BattleKernelSemanticEvent[] = transition.events,
  prePassHandoffHeld = false,
): BattleResolutionSegment {
  const priorSequence = resolution.segments
    .flatMap((segment) => segment.events)
    .at(-1)?.sequence ?? -1;
  const firstSequence = transition.events[0]?.sequence;
  if (firstSequence !== undefined && firstSequence <= priorSequence) {
    throw new Error(
      `battle resolution continuation event sequence ${firstSequence} is not after ${priorSequence}`,
    );
  }
  return Object.freeze({
    field: fieldBoundary,
    beforeRules: resolution.pendingBattle.rules,
    afterRules: transition.state.rules,
    events,
    commands: projectResolutionSegmentCommands(
      events,
      resolution.pendingBattle.rules.rulesContext,
      transition,
      fieldBoundary,
      resolution.opponentTrainer,
      0,
      resolution.resolutionId.requestId,
      prePassHandoffHeld,
    ),
  });
}

/**
 * Appends the genuine forced-switch submission receipt without minting a
 * second resolution identity. Presentation may continue to hold the forced
 * selector while Slice 5's send-out renderer consumes this segment.
 */
export function appendBattleResolutionContinuation(
  input: AppendBattleResolutionContinuationInput,
): BattleResolutionPresentationState {
  const { resolution, transition, fieldBoundary } = input;
  if (resolution.forcedRequest === null) {
    throw new Error("battle resolution continuation requires a forced-switch request");
  }
  if (
    resolution.pendingBoundary.kind !== "decision-required"
    || resolution.pendingBoundary.request.requestId
      !== resolution.forcedRequest.requestId
  ) {
    throw new Error("battle resolution continuation does not match its pending boundary");
  }
  const segment = appendResolutionSegment(resolution, transition, fieldBoundary);
  return Object.freeze({
    ...resolution,
    segments: Object.freeze([...resolution.segments, segment]),
    segmentIndex: resolution.segments.length,
    commandIndex: 0,
    lifecycle: Object.freeze({
      phase: "presenting-switch-in" as const,
      phaseElapsed: 0,
    }),
    field: fieldBoundary,
    pendingBoundary: transition.state.boundary,
    pendingBattle: transition.state,
    // NOT unconditionally null: the replacement this receipt sends out can
    // faint inside the very same receipt (end-of-turn poison etc.), which
    // publishes the *next* player forced-switch request. Dropping it left the
    // segment's own end routing to the ordinary next-command handoff, whose
    // player-command boundary invariant then failed (ISSUES #94).
    forcedRequest: pendingPlayerForcedSwitchRequest(transition.state.boundary),
  });
}

function isInLoveHeadPrint(event: BattleKernelSemanticEvent): boolean {
  return event.payload.kind === "message" && event.payload.messageId === IN_LOVE_TRANSITION_PRINT && event.provenance?.sourceLabel === IN_LOVE_HEAD_SCRIPT;
}
function isAsleepPrintEvent(event: BattleKernelSemanticEvent | undefined): boolean {
  return event?.payload.kind === "message" && event.payload.messageId === "STRINGID_PKMNFASTASLEEP";
}
/**
 * bbk1 item 3 (chg4's narrowed rule), widened by mmc1: a Scene ON continuation after the opponent's locked action whose first print is the other battler's
 * own used print (not the locked battler's unleash) runs the confirm walk as OFF's does: ROM Ice Beam printstring at commit + 12 (s830 d1). mmc1: a miss
 * ("But it missed!", `BattleScript_PrintMoveMissed`) or a status move (Sand-Attack, Follow Me) starts on the same row, 11 rows after the press (s3738 d47, ttb1 Dig / Fly labs).
 * s13a: the same when the other battler's turn opens with its asleep / woke-up head (attackcanceler status row, then "is fast asleep!" / "woke up!"): the
 * ROM gives the continuation turn the same commit + 9 first-command start (T2W s1397 d10 / d17 / d24 Dig strike turns, lab s13a-sleepdig).
 */
function sceneOnPlainHitContinuation(events: readonly BattleKernelSemanticEvent[], lockedAction: BattleResolutionLockedActionIdentity): boolean {
  const first = events[0];
  if (first !== undefined && first.payload.kind === "set-battler-status-data" && first.payload.battler !== lockedAction.battler && first.provenance?.opcodeName === "B_SCR_OP_ATTACKCANCELER"
    && (wakeUpPrintExecution(events, 0) !== null || isAsleepPrintEvent(events.find((event) => event.payload.kind !== "set-battler-status-data")))) return true;
  if (first?.payload.kind === "message" && first.payload.messageId === "STRINGID_PKMNMUSTRECHARGE") return true;
  if (first !== undefined && isChargeTurnOpener(first)) return first.payload.kind === "message" && first.payload.actionSnapshot?.attacker !== lockedAction.battler;
  if (first === undefined || first.payload.kind !== "message" || (first.payload.messageId !== "STRINGID_USEDMOVE" && !isInLoveHeadPrint(first))) return false;
  const attacker = first.payload.actionSnapshot?.attacker;
  return attacker !== undefined && attacker !== lockedAction.battler;
}

/**
 * oxr2 (Scene OFF; labs oxr2-{dig,fly,bounce}-sand-player-off, T2X s1328 d4 / d16, T2 s3738): when the FOE acts first in a locked turn, the ROM's action script starts later than a
 * locked-first turn's (+3 rows: lead = u; +7 after a weather-damage end of turn: dig5 598 -> 624 vs dig6 596 -> 615), so the foe's first print (u = 2 / 3) came 6 rows early.
 */
const LOCKED_TURN_FOE_FIRST_EXTRA_ROWS = 3;
const LOCKED_TURN_FOE_FIRST_AFTER_WEATHER_EXTRA_ROWS = 7;
/**
 * plk1 (both scenes; ROM labs lkc1-{iceball,rollout,outrage}-c-off, T2Z s1564 ON 386 -> 266 / OFF 19 -> 1; a 0-row lead is no command): the player's Rollout / Ice Ball / rampage continuation (no press) with the foe acting first:
 * BattleTurnPassed -> the foe's first script row is 13 rows against 12 with the locker first (HandleTurnActionSelectionState 9 / 8 rows), so the foe-first extra is +1, not oxr2's +3
 * (Dragon Rage u = 3 printed 2 rows late every turn: 349 vs 351, 676 vs 680; T2Z s1564 res2 +4 / +2 -> +1; T2 s3738 d47's Dig charge-tail window keeps +3).
 */
const LOCKED_TURN_FOE_FIRST_LOCKED_CONTINUATION_EXTRA_ROWS = 1;
function segmentRunsLockedContinuation(segment: BattleResolutionSegment): boolean {
  return segment.events.some((event) => LOCKED_CONTINUATION_PRINT_LABELS.has(event.provenance?.sourceLabel ?? ""));
}
/**
 * lkr1 (ROM labs lkr1-{rollout,iceball}-a, T2V s4941 d12 / s7770 d59): the player's locked turn (no menu) right after the foe's faint-replacement send-in. The send-in's turn-end hold
 * (OPPONENT_FAINT_REPLACEMENT_TURN_END_FRAMES) is fitted to the action menu, so the locked handoff after it is 3 rows long in Scene ON (the used print `BattleScript_EffectRollout` at the
 * ROM's 902, the engine's 905; every SE of the turn +3) and 8 rows short in Scene OFF (SE 13 738 against 730).
 */
export const LOCKED_CONTINUATION_AFTER_FOE_FAINT_REPLACEMENT_ON_TRIM_ROWS = 3;
export const LOCKED_CONTINUATION_AFTER_FOE_FAINT_REPLACEMENT_OFF_EXTRA_ROWS = 8;
export function lockedHandoffAfterFoeFaintReplacementDelta(previous: BattleResolutionSegment | undefined, hitMarker: number): number {
  if (!endsInFoeFaintReplacement(previous)) return 0;
  return (hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0 ? LOCKED_CONTINUATION_AFTER_FOE_FAINT_REPLACEMENT_OFF_EXTRA_ROWS : -LOCKED_CONTINUATION_AFTER_FOE_FAINT_REPLACEMENT_ON_TRIM_ROWS;
}
export function endsInFoeFaintReplacement(previous: BattleResolutionSegment | undefined): boolean {
  const commands = previous?.commands ?? [];
  let last = commands.length - 1;
  while (last >= 0 && commands[last]!.type === "turn-end") last -= 1;
  const send = commands[last];
  return send?.type === "switch-in" && send.battler === 1 && commands.some((command) => command.type === "faint" && command.battler === 1)
    && previous!.events.at(-1)?.provenance?.sourceLabel === "BattleScript_FaintedMonSendOutNew";
}
/**
 * ibd1 (ROM labs ibd1-wend-{iceball,rollout}-{on,off}) measured the player's locked turn after `BattleScript_SandStormHailEnds` 5 rows early; rpa17 found the cause one step earlier: the weather end print's
 * own turn end was 5 rows too long (`weatherTurnEndTrim`), so the locked handoff patch that lived here is gone (tests/ibd1LockedAfterWeatherEnd.test.ts keeps the ROM gaps).
 */
/**
 * ibl1 (ROM labs ibl1-{ib,ro}-{a,c}-rain-{on,off}, T2M s4963 d0 / T2L s6005 d1): the player's locked Ice Ball / Rollout turns (no menu) right after the turn-end rain tick
 * (`BattleScript_RainContinuesOrEnds`: printfromtable, waitmessage, `playanimation B_ANIM_RAIN_CONTINUES`, `end2`). The weather animation's end is the command the turn-end hold counts from, and the
 * ROM's next turn starts 5 rows sooner after it than after a turn that ends on a hit's MoveEnd (animation end 732 -> locker-first `EffectRollout+0x0` 746 against turn-end + 19 = 487 - 468 in rsl2-ib-a):
 * the fixed handoff left every row of the next locked turn 5 late and the drift grew by 5 (locker first) / 4 (foe first) per locked turn in Scene ON and by 2 / 1 in Scene OFF (no animation row; the trim is 2 there); the foe-first turn's first print therefore gets one lead row back in `lockedTurnPrintLead` (the handoff cannot know the order).
 */
export const LOCKED_CONTINUATION_AFTER_RAIN_TICK_TRIM_ROWS = 5;
export const LOCKED_CONTINUATION_AFTER_SUN_TICK_TRIM_ROWS = 10;
/** ROM labs ibl1-ib-{a,c}-wish-on, ibl1-ib-c-wish-off + T2L s6005 d1 (Scene ON): the locked turn after `BattleScript_WishComesTrue` (the foe's Wish heal) starts 6 rows late (locker first) / 5 (foe first) in both scenes. */
export const LOCKED_CONTINUATION_AFTER_WISH_COMES_TRUE_TRIM_ROWS = 6;
/** ROM lab ibl1-ib-a-wish-off + T2L s6005 d1 OFF (ctl-hit 14 -37 per locked turn): Scene OFF, the locked turn after the foe's Wish cast (`BattleScript_EffectWish`, then Pausex20) starts 37 rows after the engine's. */
export const LOCKED_CONTINUATION_AFTER_WISH_CAST_ROWS_SCENE_OFF = 37;
export const LOCKED_CONTINUATION_AFTER_WEATHER_TICK_TRIM_ROWS_SCENE_OFF = 2;
/** The rain-stopped print (no animation, the SandStormHailEnds shape) is not measured and keeps the fixed handoff. ROM labs ibl1-{ib,ro}-{a,c}-sun-{on,off}: `BattleScript_SunlightContinues` (printstring, waitmessage, `B_ANIM_SUN_CONTINUES`, end2) is the same shape; Scene ON leaves 10 rows (9 foe first) per locked turn, Scene OFF 2 / 1 like the rain tick. */
export function lockedHandoffAfterTurnEndScriptDelta(previous: BattleResolutionSegment | undefined, hitMarker: number): number {
  let lastLabel: string | undefined;
  for (const event of previous?.events ?? []) lastLabel = event.provenance?.sourceLabel ?? lastLabel;
  const rain = lastLabel === "BattleScript_RainContinuesOrEnds" || lastLabel === "BattleScript_RainContinuesOrEndsEnd";
  if (rain && !(previous?.events ?? []).some((event) => event.provenance?.sourceLabel === "BattleScript_RainContinuesOrEnds" && event.payload.kind === "message" && event.payload.messageId === "STRINGID_RAINCONTINUES")) return 0;
  if (lastLabel === "BattleScript_WishComesTrue") return -LOCKED_CONTINUATION_AFTER_WISH_COMES_TRUE_TRIM_ROWS;
  if ((hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0) {
    let beforeMoveEnd: string | undefined;
    for (const event of previous?.events ?? []) if (event.provenance?.sourceLabel !== "BattleScript_MoveEnd") beforeMoveEnd = event.provenance?.sourceLabel ?? beforeMoveEnd;
    if (beforeMoveEnd === "BattleScript_EffectWish") return LOCKED_CONTINUATION_AFTER_WISH_CAST_ROWS_SCENE_OFF;
  }
  if (!rain && lastLabel !== "BattleScript_SunlightContinues") return 0;
  if ((hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0) return -LOCKED_CONTINUATION_AFTER_WEATHER_TICK_TRIM_ROWS_SCENE_OFF;
  return -(rain ? LOCKED_CONTINUATION_AFTER_RAIN_TICK_TRIM_ROWS : LOCKED_CONTINUATION_AFTER_SUN_TICK_TRIM_ROWS);
}
/**
 * lkr2 (ROM labs lkr2-wish-{iceball,rollout}-{on,off}, T2V s192 d13): the player's locked turn (no menu) right after `BattleScript_WishButFullHp` ("<mon>'s wish came true!" on a full-HP mon,
 * here the foe's faint replacement). The Wish prints sit between the send-in and the end-of-turn hold, so lkr1's send-in rule does not apply and the fixed handoff leaves the locked turn's
 * used print and every SE of it 4 rows early in BOTH scenes (lab ON / OFF -4, corpus print -4 / SE -5), on top of the Wish prints' own -2.
 */
export const LOCKED_CONTINUATION_AFTER_WISH_BUT_FULL_HP_EXTRA_ROWS = 4;
export function lockedHandoffAfterWishButFullHpDelta(previous: BattleResolutionSegment | undefined): number {
  let lastLabel: string | undefined;
  for (const event of previous?.events ?? []) lastLabel = event.provenance?.sourceLabel ?? lastLabel;
  return lastLabel === "BattleScript_WishButFullHp" ? LOCKED_CONTINUATION_AFTER_WISH_BUT_FULL_HP_EXTRA_ROWS : 0;
}
/**
 * dig3 (ROM labs dig3-leech-{on,off}, T2M s4963 d21): the player's Dig strike turn (no menu, the digger underground) right after the foe's Leech Seed drain (`BattleScript_LeechSeedTurnPrintAndUpdateHp`) starts 4 rows
 * (Scene ON) / 3 rows (Scene OFF) sooner than the fixed handoff. rpa15 found the 3 / 2 rows of that are the drain print's own turn end (`leechSeedPrintTurnEndTrim`, `waitmessage; tryfaintmon x2; end2` against the hp-tick scripts
 * the 8 was fitted on), applied to every turn ending on that print, so this rule keeps only the remainder: 0 rows Scene OFF (the rule is gone there) and 2 rows Scene ON. The Leftovers analogue (2 / 1 rows, lab dig3-lefty)
 * is lab-exact but regressed T2J ON by +255 mass (the carried s4456 window), so it is not applied.
 */
const DIG_STRIKE_AFTER_LEECH_SEED_TRIM_ROWS = 2;
export function lockedHandoffDigStrikeAfterTailDelta(previous: BattleResolutionSegment | undefined, hitMarker: number, playerUnderground: boolean): number {
  if (!playerUnderground || previous === undefined) return 0;
  if ((hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0) return 0;
  let lastLabel: string | undefined;
  for (const event of previous.events) lastLabel = event.provenance?.sourceLabel ?? lastLabel;
  return lastLabel === LEECH_SEED_TURN_PRINT_SCRIPT ? -DIG_STRIKE_AFTER_LEECH_SEED_TRIM_ROWS : 0;
}
/**
 * rls1 (ROM labs sth1-chg-{growl,psychic}-on, rls1-chg-p{1g3,2g2,3g1}-on, sth1-psb-{growl,psychic}-on; T2G s7808 d11): the player's locked two-turn release (Solar Beam / Dig strike / Fly / Bounce: no action menu) runs the foe's
 * move choice on the critical path. `HandleTurnActionSelectionState` -> the foe's `ChooseMoveOrAction_Singles` runs `AI_CalcDmg` + `TypeCalc` once per foe move whose power is above 1
 * (`Cmd_if_can_faint`, battle_ai_script_commands.c:1743-1786; Mirror Coat / Counter have power 1 and skip it), and that CPU time is whole frames in the controller's exec flag (ex2, c0 4 -> 5): the ROM's
 * wait is 1 / 1 / 2 / 5 / 8 rows for 0 / 1 / 2 / 3 / 4 such moves (3n - 4); the fixed handoff stands for two of them (the labs' first print: +0 / +3 / +6 rows for 2 / 3 / 4). A locked foe (STATUS2_MULTIPLETURNS / RECHARGE) runs no AI. A Focus Punch slot adds no wait: the ROM's focus-punch foe labs (hic7-fpbounce-on, fpl2-focuspunch-forced-{,leftovers-}on, all four
 * slots Focus Punch) show no ex2 dwell between End2 and `FocusPunchSetUp+0x0` (the fpl2 pre-pass widening already stands on those rows); a mixed set is not labbed.
 * Both scenes (the AI is scene-blind). rls2: no AI script, no wait. `ChooseMoveOrAction_Singles` (battle_ai_script_commands.c:396-411) runs a script only per set bit of `aiFlags`, and a Factory battle takes them from
 * `GetAiScriptsInBattleFactory` (battle_factory.c:889-911): 0 below challenge 2 (and in the Tent), so the foe's choice there is a single `Random() % numOfBestMoves` with no `AI_CalcDmg`.
 * `aiScriptMask` is that source mask (`selectFactoryAiMask`); every score9 rls1 window the rule made worse in ON T2X / T2S / T2R / T2M / T2L / T2F was a challenge 0 / 1 battle, and so was
 * every OFF window that rls1's OFF exemption answered (OFF T2M +58, T2X +28, T2S +22 ...; the OFF challenge >= 2 windows sum -41), so OFF shares the rule (rls1 exempted it, commit 207e99de0).
 */
const AI_CHOICE_LOCKED_TURN_ROWS_PER_DAMAGING_MOVE = 3;
const AI_CHOICE_LOCKED_TURN_ROWS_OFFSET = 6;
export function lockedHandoffFoeAiChoiceDelta(
  playerLockedMove: number | undefined,
  foe: Readonly<{ moves: readonly number[]; pp: readonly number[]; status2: number }> | undefined,
  aiScriptMask: number,
): number {
  if (aiScriptMask === 0) return 0;
  if (playerLockedMove === undefined || !TWO_TURN_MOVES.has(playerLockedMove) || foe === undefined) return 0;
  if (foeSkipsAiChoice(foe)) return 0;
  return Math.max(0, AI_CHOICE_LOCKED_TURN_ROWS_PER_DAMAGING_MOVE * foeAiDamagingMoveCount(foe) - AI_CHOICE_LOCKED_TURN_ROWS_OFFSET);
}
/** rls1: a locked foe (STATUS2_MULTIPLETURNS / RECHARGE) gets its action forced in `HandleTurnActionSelectionState` and runs no AI. */
function foeSkipsAiChoice(foe: Readonly<{ status2: number }>): boolean {
  return (foe.status2 & (BATTLE_SCRIPT_STATUS2_MASKS.STATUS2_MULTIPLETURNS | BATTLE_SCRIPT_STATUS2_MASKS.STATUS2_RECHARGE)) !== 0;
}
/** rls1: the foe moves the AI runs `AI_CalcDmg` + `TypeCalc` for (power > 1, PP > 0, not Focus Punch). */
export function foeAiDamagingMoveCount(foe: Readonly<{ moves: readonly number[]; pp: readonly number[] }>): number {
  let damaging = 0;
  for (let slot = 0; slot < 4; slot += 1) {
    const move = foe.moves[slot] ?? 0;
    if (move !== 0 && move !== MOVE_FOCUS_PUNCH && (foe.pp[slot] ?? 0) > 0 && resolveBattleScriptCurrentMovePower(move) > 1) damaging += 1;
  }
  return damaging;
}
/**
 * aic3 (ISSUES #248, docs/aic1-ai-pass-input-block.md "aic3"): the action menu after a resolved turn is drawn in the main-loop pass that then runs the foe's
 * `BattleAI_ChooseMoveOrAction` (`OpponentHandleChooseMove`), so for B whole frames no `ReadKeys` and no `AnimateSprites` run. B by AI mask and rls1's
 * damaging-move count: the per-cell mode of 451 ROM turns (aic1 traces, 14 seeds, both scenes); a count with no ROM turn takes the nearest measured one.
 * Mask 0 (challenge < 2) runs no script: B = 0 on 106 / 106 turns. Leave-one-seed-out mean |err| 1.00 frames (B = 0: 2.47), exact 38.6 % (11.1 %).
 * Mask 1 with 4 damaging moves has no aic1 turn; its only ROM evidence is the tbd8 lab `tbd8-pu-dig-s1-on` (challenge 2, foe Dig x4), where the ROM takes a
 * 2-frame A pulse that starts on the menu's first frame, so B <= 1 there: 1 (supervisor, 2026-12-23; the nearest-count fill gave 2 and lost that pulse).
 */
export const ACTION_MENU_AI_PASS_INPUT_BLOCK_FRAMES: Readonly<Record<1 | 7, readonly [number, number, number, number, number]>> = Object.freeze({
  1: Object.freeze([0, 1, 1, 2, 1] as const),
  7: Object.freeze([1, 1, 2, 5, 4] as const),
});
export function actionMenuFoeAiPassInputBlockFrames(
  foe: Readonly<{ moves: readonly number[]; pp: readonly number[]; status2: number }> | undefined,
  aiScriptMask: number,
): number {
  if (aiScriptMask === 0 || foe === undefined || foeSkipsAiChoice(foe)) return 0;
  const table = ACTION_MENU_AI_PASS_INPUT_BLOCK_FRAMES[aiScriptMask === 1 ? 1 : 7];
  return table[Math.min(4, foeAiDamagingMoveCount(foe))]!;
}
/**
 * chg6f (docs/parity-mac/round-replay.md "chg6e" / "chg6f"): an ordinary turn end (the next action menu follows) whose segment ends on a move's print, its `moveend`
 * sprite rows and `turn-end`. After the print's `waitmessage` the ROM still runs the script's tail one instruction a frame before `moveend` (`RunBattleScriptCommands`,
 * battle_main.c:5266): 3 rows after a hit's result / effect print (`seteffectwithchance` or `return`, `tryfaintmon`, `setbyte sMOVEEND_STATE`), 2 after a status move's
 * (`goto BattleScript_MoveEnd`, `setbyte`), 5 after a critical-hit print. The engine starts its moveend rows at the print's wait end; after an hp bar the ROM runs 8 and the
 * hp command holds 7, so the menu handoff, fitted on that shape, carries 1: the term is rows - 1 (chg6e menu.txt, 1,058 turn ends: menu step about 5 - X).
 * rows = the first `moveend` event's `instructionExecution` - the print's - 1 - 64: the kernel counts the print's `waitmessage B_WAIT_TIME_LONG` once per frame of its hold.
 * A segment ending in a send-in or an end-turn script has other commands after the sprite rows and takes 0.
 */
const TURN_END_FIT_MOVEEND_ROWS = 1;
const PRINT_WAITMESSAGE_LONG_EXECUTIONS = 64;
export function turnEndAfterPrintMoveEndRows(previous: BattleResolutionSegment | undefined): number {
  const commands = previous?.commands ?? [];
  let index = commands.length - 1;
  if (index < 0 || commands[index]!.type !== "turn-end") return 0;
  while (index >= 0 && commands[index]!.type === "turn-end") index -= 1;
  const firstSprite = index;
  while (index >= 0 && commands[index]!.type === "sprite-visibility") index -= 1;
  const printed = commands[index];
  if (index === firstSprite || printed?.type !== "message" || printed.promptGate === true) return 0;
  const sprite = commands[index + 1]!;
  const print = previous!.events.find((event) => event.sequence === printed.eventSequence)?.provenance;
  const moveEnd = previous!.events.find((event) => sprite.type === "sprite-visibility" && event.sequence === sprite.eventSequence)?.provenance;
  if (print === undefined || moveEnd === undefined || moveEnd.opcodeName !== "B_SCR_OP_MOVEEND") return 0;
  const rows = moveEnd.instructionExecution - print.instructionExecution - 1 - PRINT_WAITMESSAGE_LONG_EXECUTIONS;
  return rows >= 1 && rows <= 8 ? rows - TURN_END_FIT_MOVEEND_ROWS : 0;
}
function endsInWeatherDamage(previous: BattleResolutionSegment | undefined): boolean {
  let lastLabel: string | undefined;
  for (const event of previous?.events ?? []) lastLabel = event.provenance?.sourceLabel ?? lastLabel;
  return lastLabel === "BattleScript_DamagingWeatherLoop" || lastLabel === "BattleScript_DamagingWeatherContinues";
}
/**
 * chg1: the player's locked action (no command menu) unleashing in Scene OFF: the app's turn start stands for a first print on row
 * `TURN_START_PRINT_BASE_U` (as a wake-up print's), so a first print on a later row u waits u - 3 frames more (ROM probes, Dig / Fly / ...).
 */
/**
 * tbd2 (ROM labs tbd2-{psn,brn}-{dig,fly,sb}-off, tbd2-psn-sb-lf-off): Scene OFF, a no-menu locked turn right after an end turn that ends on the poison / burn tick
 * (`BattleScript_PoisonTurnDmg` / `BattleScript_BurnTurnDmg`, then its hp bar). The locker's own first print is exact, the foe's first print (the foe is faster) opens 2 rows after the ROM's
 * (engine - ROM +2 in all 8 foe-first turns, Dig / Fly / Solar Beam locks, poison and burn; the locker-first Solar Beam lab is exact).
 */
export const LOCKED_TURN_FOE_FIRST_AFTER_STATUS_TICK_OFF_TRIM_ROWS = 2;
function endsInStatusTick(previous: BattleResolutionSegment | undefined): boolean {
  const events = previous?.events ?? [];
  for (let index = events.length - 1; index >= 0; index -= 1) {
    const event = events[index]!;
    if (event.payload.kind !== "message") continue;
    return event.provenance?.sourceLabel === "BattleScript_PoisonTurnDmg" || event.provenance?.sourceLabel === "BattleScript_BurnTurnDmg";
  }
  return false;
}
/**
 * tbd3 (Scene OFF; ROM labs tbd1-{bind-dig,wrap-dig,bind-fly,bind-digneu}-off): the same shape after the wrap tick (`BattleScript_WrapTurnDmg`, then its hp bar): the foe's first print of the locked turn
 * behind it (the Bind / Wrap that the Dig / Fly misses) opened 4 rows after the ROM's (tick print -> miss print ROM 126 / 126 / 128 / 123, engine +4 in all four).
 */
export const LOCKED_TURN_FOE_FIRST_AFTER_WRAP_TICK_OFF_TRIM_ROWS = 4;
function endsInWrapTick(previous: BattleResolutionSegment | undefined): boolean {
  const events = previous?.events ?? [];
  for (let index = events.length - 1; index >= 0; index -= 1) {
    const event = events[index]!;
    if (event.payload.kind !== "message") continue;
    return event.provenance?.sourceLabel === "BattleScript_WrapTurnDmg";
  }
  return false;
}
/**
 * sbs3 (Scene ON; ROM lab chg5-skullbash-foefirst-wg-on): the foe's first print of the player's Skull Bash strike turn (the foe is faster) opens 5 rows before the ROM's (684 against 679, every row of the turn after it
 * too): the fixed locked handoff stands for the Dig / Fly / Sky Attack strike turns' measured length, the Skull Bash charge turn's tail (the Defense rise) ends 5 rows earlier.
 */
const SKULL_BASH_STRIKE_FOE_FIRST_LEAD_ROWS = 5;
/**
 * sbs3 (Scene ON; ROM labs mvs1-skullbash-player-on against mtr17-skullbash-next-player-on): after the foe's Seismic Toss (`BattleScript_EffectLevelDamage`, hp bar 25) the player's strike print is 3 rows
 * later than the generic strike print puts it (ROM 790, engine 787; after the foe's Tackle the same print is exact): the level-damage action's tail to the turn end is longer than the hit script's.
 */
const SKULL_BASH_STRIKE_AFTER_LEVEL_DAMAGE_ROWS = 3;
function previousEndsInLevelDamage(previous: BattleResolutionSegment | undefined): boolean {
  return previous?.events.some((event) => event.provenance?.sourceLabel === "BattleScript_EffectLevelDamage") === true;
}
function segmentRunsSkullBashStrike(segment: BattleResolutionSegment): boolean {
  return segment.events.some((event) => event.payload.kind === "message" && event.payload.messageId === "STRINGID_USEDMOVE"
    && event.payload.actionSnapshot?.attacker === 0 && event.payload.actionSnapshot.currentMove === MOVE_SKULL_BASH_ID);
}
/**
 * snd5 (Scene ON; ROM labs snd5-{sw,sp,ss,st,sg,sh,sl,sm}-s1: Solar Beam's release turn after a faster foe's no-damage move): the foe's first used print of the locked release turn opens `u` rows after the engine's fixed
 * turn-end handoff, u being the print's instruction execution (the same 6 + u the turn's first print has after a menu press: charge glyph -> the next turn's foe print is ROM 113 + u: Splash 115, Thunder Wave 115,
 * Double Team 116, Harden 117, Growl / Leer 119 against the engine's 113 for every u). Razor Wind has the same start gap (-2 / -4 / -6); its "release body 5 rows long" was the strike print's press lead (chg6).
 * chg6 (ISSUES #254; round replay `.integration/evidence/chg6/`, the ROM's per-frame `gBattlescriptCurrInstr`, Scene ON 2180242 Bounce T1, 2180233 Fly T1, 2180117 Dive T0, 2180135 Razor Wind T2,
 * 2180120 Solar Beam T0): the same holds for every player charge print that ends the turn, command by command. From the charge print's `waitmessage B_WAIT_TIME_LONG` end W the ROM runs `return`, then
 * `setsemiinvulnerablebit` for the semi-invulnerable moves only (t = 1: `BattleScript_FirstTurnSemiInvulnerable`, battle_scripts_1.s:1992-1995; Razor Wind / Sky Attack / Solar Beam `call` then `goto`),
 * `goto BattleScript_MoveEnd`, `setbyte`, `moveend` (1 row plus one per MOVEEND_ATTACKER_VISIBLE / TARGET_VISIBLE sprite call: the engine's S 1-row sprite-visibility commands), `end` and the turn end
 * (main loop at W + 9 on all five rounds), `BattleTurnPassed`'s blank print (W + 11), the locked turn's action pass, `RunTurnActionsFunctions`, the foe's script head (u executions) and its `attackstring`:
 * the foe's first glyph at W + 21 + t + S + u + A, A being the foe AI pass's lag rows (#226 / #248: 0 on 2180117 / 2180135, 1 on 2180242 / 2180233 and snd5's labs, 5 on 2180120 at challengeNum 4).
 * The engine's fixed tail puts it at W + 22 + S + (H - 64), H the charge print's hold (dgt1's player hold 3 + tbd3's opener shortfall: Bounce 67, Dive 68, Fly 70, Razor Wind / Solar Beam 64).
 * So the foe's print waits t + u - 1 + A - (H - 64) rows, A taken as snd5's measured 1 (a D4 constant: the residual is the AI pass's 0 / 1, not a move's): Bounce 4, Fly 1, Dive 1 (ROM 0),
 * Razor Wind u (ROM u - 1), Solar Beam u (snd5, also when the player faints before the release). Razor Wind's strike print after that foe action then drops its press lead (`twoTurnSecondPrintLead`).
 */
function endsInChargeTurnPrint(previous: BattleResolutionSegment | undefined): boolean {
  const events = previous?.events ?? [];
  for (let index = events.length - 1; index >= 0; index -= 1) {
    const event = events[index]!;
    if (event.payload.kind === "message") return event.provenance?.sourceLabel === CHARGE_TURN_SCRIPT;
  }
  return false;
}
/** chg6: the foe AI pass's lag rows on a full ladder over a bench of 2 (snd5's labs, Bounce 2180242, Fly 2180233). */
export const CHARGE_PRINT_FOE_FIRST_AI_PASS_ROWS = 1;
/**
 * chg6b (ROM per-frame `gCurrentMove` / `gRngValue`, 33 such locked turns at challenge 0 / 1 in the score9 corpora + chg6's rounds): A is not the AI script (mask 0 there: no `AI_CalcDmg`; rls1 /
 * `lockedHandoffFoeAiChoiceDelta` owns the script's rows) but `AI_TrySwitchOrUseItem`'s `ShouldSwitch`, which runs in every trainer battle before the choice draw: turn end -> foe move
 * 12 + bench - SE rows (12 with a gate or no bench), 10 for a foe that does not choose (STATUS2_MULTIPLETURNS / RECHARGE); the rule's fixed tail is 13. 30 / 33 exact (D4, docs/faithful-timing.md).
 * chg6c: only at AI mask 0. At mask >= 1 `lockedHandoffFoeAiChoiceDelta` (rls1) already adds the script's rows and its fit includes the switch check, so the ladder double-counted there (score9: T2N ON +24, T2I +8): A = 1.
 */
export function chargePrintFoeFirstAiPassRows(rules: BattleScriptRulesContext, aiScriptMask = 0): number {
  if (aiScriptMask !== 0) return CHARGE_PRINT_FOE_FIRST_AI_PASS_ROWS;
  const foe = rules.battlers[1];
  if (foe === undefined || rules.battlers[0] === undefined || rules.party?.opponent === undefined || rules.monToSwitchIntoId === undefined) return CHARGE_PRINT_FOE_FIRST_AI_PASS_ROWS;
  if ((foe.status2 & (BATTLE_SCRIPT_STATUS2_MASKS.STATUS2_MULTIPLETURNS | BATTLE_SCRIPT_STATUS2_MASKS.STATUS2_RECHARGE)) !== 0) return -3;
  const ladder = factoryAiSwitchLadderShape(rules);
  if (ladder.gated || ladder.bench === 0) return -1;
  return ladder.bench - 1 - (ladder.activeSuperEffective ? 1 : 0);
}
/** chg6: t + u - 1 + A - (the player's charge print's hold - 64); null unless the previous turn's last print is the player's charge print. */
export function chargePrintToFoeFirstPrintRows(previous: BattleResolutionSegment, u: number, aiPassRows = CHARGE_PRINT_FOE_FIRST_AI_PASS_ROWS): number | null {
  const events = previous.events;
  let index = events.length - 1;
  while (index >= 0 && events[index]!.payload.kind !== "message") index -= 1;
  const charge = events[index];
  if (charge === undefined || charge.payload.kind !== "message" || charge.payload.actionSnapshot?.attacker !== 0) return null;
  const command = previous.commands.find((candidate) => candidate.type === "message" && candidate.eventSequence === charge.sequence);
  if (command?.type !== "message") return null;
  const semiInvulnerableTail = SEMI_INVULNERABLE_STRIKE_MOVE_IDS.has(charge.payload.actionSnapshot.currentMove ?? -1) ? 1 : 0;
  return semiInvulnerableTail + u - 1 + aiPassRows - ((command.timing.holdFrames ?? 0) - WAITMESSAGE_LONG_TIMING.holdFrames);
}
function lockedTurnPrintLead(segment: BattleResolutionSegment, previous?: BattleResolutionSegment, aiScriptMask = 0): BattleResolutionPresentationCommand | null {
  const sceneOff = (segment.beforeRules.rulesContext.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0;
  const first = segment.events[0];
  if (first === undefined || first.payload.kind !== "message" || first.payload.messageId !== "STRINGID_USEDMOVE") return null;
  if (!sceneOff && first.payload.actionSnapshot?.attacker === 1 && endsInChargeTurnPrint(previous)) {
    const u = first.provenance?.instructionExecution;
    const rows = u === undefined || u > USED_MOVE_LEAD_MAX_U ? null : chargePrintToFoeFirstPrintRows(previous!, u, chargePrintFoeFirstAiPassRows(segment.beforeRules.rulesContext, aiScriptMask));
    if (rows === null) return null;
    if (rows <= 0) return null;
    return Object.freeze({
      type: "move-animation" as const,
      timingPause: true as const,
      eventSequence: first.sequence,
      battler: 0 as const,
      timing: Object.freeze({ minimumFrames: rows }),
    });
  }
  if (!sceneOff && first.payload.actionSnapshot?.attacker === 1 && segmentRunsSkullBashStrike(segment)) {
    return Object.freeze({
      type: "move-animation" as const,
      timingPause: true as const,
      eventSequence: first.sequence,
      battler: 0 as const,
      timing: Object.freeze({ minimumFrames: SKULL_BASH_STRIKE_FOE_FIRST_LEAD_ROWS }),
    });
  }
  if (!sceneOff && first.payload.actionSnapshot?.attacker === 0 && segmentRunsSkullBashStrike(segment) && previousEndsInLevelDamage(previous)) {
    return Object.freeze({
      type: "move-animation" as const,
      timingPause: true as const,
      eventSequence: first.sequence,
      battler: 0 as const,
      timing: Object.freeze({ minimumFrames: SKULL_BASH_STRIKE_AFTER_LEVEL_DAMAGE_ROWS }),
    });
  }
  if (!sceneOff && (first.payload.actionSnapshot?.attacker !== 1 || !segmentRunsLockedContinuation(segment))) return null;
  const u = first.provenance?.instructionExecution;
  const foeFirst = first.payload.actionSnapshot?.attacker !== 1 ? 0
    : endsInWeatherDamage(previous) ? LOCKED_TURN_FOE_FIRST_AFTER_WEATHER_EXTRA_ROWS
    : segmentRunsLockedContinuation(segment) ? LOCKED_TURN_FOE_FIRST_LOCKED_CONTINUATION_EXTRA_ROWS : LOCKED_TURN_FOE_FIRST_EXTRA_ROWS;
  if (u === undefined || u > USED_MOVE_LEAD_MAX_U || (foeFirst === 0 && u <= TURN_START_PRINT_BASE_U)) return null;
  const lead = u - TURN_START_PRINT_BASE_U + foeFirst + (foeFirst > 0 && lockedHandoffAfterTurnEndScriptDelta(previous, 0) !== 0 ? 1 : 0) - (sceneOff && foeFirst > 0 && endsInStatusTick(previous) ? LOCKED_TURN_FOE_FIRST_AFTER_STATUS_TICK_OFF_TRIM_ROWS : 0) - (sceneOff && foeFirst > 0 && endsInWrapTick(previous) ? LOCKED_TURN_FOE_FIRST_AFTER_WRAP_TICK_OFF_TRIM_ROWS : 0);
  if (lead <= 0) return null;
  return Object.freeze({
    type: "move-animation" as const,
    ...(sceneOff ? {} : { timingPause: true as const }),
    eventSequence: first.sequence,
    battler: 0 as const,
    timing: Object.freeze({ minimumFrames: lead }),
  });
}

/**
 * mix3 (Scene ON; labs mix3-dighail-plr{,-ss}-on, T2O s4669 d4): the player's charge-turn print's 3 hold rows (dgt1) sit in the locked turn's handoff, not before the end-turn tick - the ROM's
 * `DamagingWeatherContinues+0x5` print is 3 rows earlier than the hold put it while the locked strike turn after the tick still starts on the same row. The rows come back here as the locked
 * turn's lead.
 */
function playerChargeTickHandoffRows(previous: BattleResolutionSegment | undefined): number {
  const events = previous?.events ?? [];
  for (let i = 0; i < events.length; i += 1) {
    const event = events[i]!;
    if (event.payload.kind !== "message" || event.provenance?.sourceLabel !== CHARGE_TURN_SCRIPT || event.payload.messageId === "STRINGID_EMPTYSTRING3") continue;
    const snapshot = event.payload.actionSnapshot;
    if (snapshot?.attacker === 0 && playerChargePrintAfterModelledAction(events, i, previous!.beforeRules.rulesContext, snapshot) && (nextMessageIsDamagingWeatherTick(events, i) || nextMessageIsSpeedBoostTick(events, i))) return CHARGE_TURN_PLAYER_AFTER_ACTION_HOLD_ROWS + chargeAfterActionOpenerShortfall(events, i);
  }
  return 0;
}
function lockedTurnWithChargeTickHandoff(
  segment: BattleResolutionSegment,
  lead: BattleResolutionPresentationCommand | null,
  previous: BattleResolutionSegment | undefined,
): BattleResolutionPresentationCommand | null {
  const rows = playerChargeTickHandoffRows(previous);
  const first = segment.events[0];
  if (rows === 0 || first === undefined) return lead;
  if (lead?.type === "move-animation" && lead.timing !== undefined) return Object.freeze({ ...lead, timing: Object.freeze({ ...lead.timing, minimumFrames: lead.timing.minimumFrames + rows }) });
  if (lead !== null) return lead;
  return Object.freeze({ type: "move-animation" as const, timingPause: true as const, eventSequence: first.sequence, battler: 0 as const, timing: Object.freeze({ minimumFrames: rows }) });
}

/**
 * stk1 (Scene ON; ROM lab stk1-hhsand-dig, T2X s1328 d16 / d4): a no-menu locked turn (the player's Dig / Fly / Dive strike) after a sandstorm / hail tick that hit the battler ahead in the turn order
 * runs `BattleScript_DamagingWeatherLoop` once more for the battler after it (its undamaged iteration: `Increment` -> `Loop` -> `Increment`, 6 rows) before `ContinuesEnd`, so the ROM's next turn
 * (the foe's first print, or the strike's own `EffectSemiInvulnerable` -> `SecondTurnSemiInvulnerable`) starts 6 rows later than the engine's fixed turn-end + 22 (lab: every row of the turn -4 / -6 against the
 * ticked-last order's exact +1; the corpus strike SE 141 -4). The tick's own hp command is unchanged (a turn with a menu absorbs the rows in its press).
 */
export function lockedTurnAfterWeatherLoopLead(segment: BattleResolutionSegment, previous: BattleResolutionSegment | undefined): BattleResolutionPresentationCommand | null {
  if ((segment.beforeRules.rulesContext.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0 || !endsInWeatherDamage(previous)) return null;
  const first = segment.events[0];
  if (first === undefined || first.payload.kind !== "message" || first.payload.messageId !== "STRINGID_USEDMOVE") return null;
  const tickedBattlers = new Set<number>();
  for (const event of previous!.events) if (hpTickKind(event) === "weather" && event.payload.kind === "hp-change") tickedBattlers.add(event.payload.battler);
  if (tickedBattlers.size !== 1) return null;
  const [ticked] = tickedBattlers;
  const firstActor = previous!.events.flatMap((event) => (event.payload.kind === "message" && event.payload.actionSnapshot != null ? [event.payload.actionSnapshot.attacker] : []))[0];
  const order = firstActor === undefined ? previous!.beforeRules.rulesContext.battlerByTurnOrder : [firstActor, 1 - firstActor];
  const iterationsAfter = Math.max(0, singlesBattlerCount - 1 - order.indexOf(ticked!));
  if (iterationsAfter === 0) return null;
  return Object.freeze({
    type: "move-animation" as const,
    timingPause: true as const,
    eventSequence: first.sequence,
    battler: 0 as const,
    timing: Object.freeze({ minimumFrames: WEATHER_LOOP_UNDAMAGED_ITERATION_ROWS * iterationsAfter }),
  });
}

/**
 * hic7 (Scene ON; ROM lab hic7-fpbounce-on, T2 s1415 d50): a turn that ends in the holder's item heal printed without the HELD_ITEM_EFFECT animation (a semi-invulnerable Bounce
 * holder after the foe's MoveMissed; itemHealPrintAfterMissNoAnimationRows) and hands over to a no-menu locked turn. The ROM's next `FocusPunchSetUp+0x0` is the heal's turn-end command + 16
 * rows (not fpl2's animated heal) and its playanimation is fpl3's unheld one (the command 4 rows ahead of the script row, SE age 5): the pre-pass opening such a turn starts the engine's
 * command 10 rows before the fixed turn-end + 22 handoff (the orchestrator peeks the continuation's first event) and needs no fpl2 widening. A turn that does not open with the pre-pass keeps the 22.
 */
export const LOCKED_CONTINUATION_AFTER_MISSED_ITEM_HEAL_PRE_PASS_TRIM_ROWS = 10;
export function endsInItemHealAfterMissNoAnimation(previous: BattleResolutionSegment | undefined): boolean {
  if (previous === undefined) return false;
  const events = previous.events;
  let lastLabel: string | undefined;
  for (const event of events) lastLabel = event.provenance?.sourceLabel ?? lastLabel;
  if (lastLabel === undefined || !lastLabel.startsWith("BattleScript_ItemHealHP")) return false;
  for (let index = events.length - 1; index >= 0; index -= 1) {
    if (events[index]!.payload.kind !== "message") continue;
    return itemHealPrintAfterMissNoAnimationRows(events, index) > 0 && (previous.beforeRules.rulesContext.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) === 0;
  }
  return false;
}

export const MISSED_ITEM_HEAL_PRE_PASS_PRINT_EXTRA_ROWS = 4;
export const MISSED_ITEM_HEAL_PRE_PASS_ACTION_LEAD_TRIM_ROWS = 8;
/** hic7: behind that pre-pass the tightening print sits on the ROM's row (the unheld clock's 4) and the locked action's print carries no press lead (its 8 counted the pre-pass's rows twice). */
function missedItemHealPrePassTail(segment: BattleResolutionSegment): BattleResolutionSegment {
  const first = segment.events[0];
  if (first === undefined || first.provenance?.sourceLabel !== FOCUS_PUNCH_SETUP_SCRIPT || first.payload.kind !== "message") return segment;
  const tightening = segment.commands.findIndex((command) => command.type === "message"
    && segment.events.some((event) => event.sequence === command.eventSequence && event.payload.kind === "message" && event.payload.messageId === "STRINGID_PKMNTIGHTENINGFOCUS"));
  if (tightening < 0) return segment;
  const commands = segment.commands.map((command, index) => {
    if (command.type !== "message") return command;
    if (index === tightening) return Object.freeze({ ...command, leadFrames: (command.leadFrames ?? 0) + MISSED_ITEM_HEAL_PRE_PASS_PRINT_EXTRA_ROWS });
    if (index === tightening + 1 && (command.leadFrames ?? 0) >= MISSED_ITEM_HEAL_PRE_PASS_ACTION_LEAD_TRIM_ROWS) {
      const { leadFrames, ...rest } = command;
      const trimmed = leadFrames! - MISSED_ITEM_HEAL_PRE_PASS_ACTION_LEAD_TRIM_ROWS;
      return Object.freeze(trimmed > 0 ? { ...rest, leadFrames: trimmed } : rest);
    }
    return command;
  });
  return Object.freeze({ ...segment, commands: Object.freeze(commands) });
}

/**
 * fpl2 (Scene ON; T2 s1415 d50, ROM lab fpl2-focuspunch-forced-leftovers-on): the foe's Focus Punch pre-pass opening a turn the player's locked action takes without a
 * menu, right after an end-of-turn item heal (Leftovers `ItemHealHP_Ret`). With no press to absorb the handoff the engine's empty box starts on the ROM's `ItemHealHP_Ret+0x18`
 * healthbarupdate row and the ROM's `FocusPunchSetUp+0x0` is 14 / 15 rows after it (`End2+0x5`, then the next turn's choose-action rows), so the SE 171 sat 10 / 11 early (lab -10, T2 -11;
 * the same handoff after a MoveMissed print is exact, lab fpl2-focuspunch-forced-on). The pre-pass's `playanimation` has no menu SE to wait for here (fpo187's 2 rows), so the box
 * runs the whole 13 + 3 - 2 rows longer: +11.
 */
export const FOCUS_PUNCH_PRE_PASS_FORCED_AFTER_ITEM_HEAL_ROWS = 11;
export function forcedTurnPrePassAfterItemHeal(previous: BattleResolutionSegment | undefined, segment: BattleResolutionSegment): BattleResolutionSegment {
  if ((segment.beforeRules.rulesContext.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0) return segment;
  if (endsInItemHealAfterMissNoAnimation(previous)) return missedItemHealPrePassTail(segment);
  let lastLabel: string | undefined;
  for (const event of previous?.events ?? []) lastLabel = event.provenance?.sourceLabel ?? lastLabel;
  if (lastLabel === undefined || !lastLabel.startsWith("BattleScript_ItemHealHP")) return segment;
  const first = segment.events[0];
  const command = segment.commands[0];
  if (first === undefined || command?.type !== "message" || command.eventSequence !== first.sequence) return segment;
  if (first.provenance?.sourceLabel !== FOCUS_PUNCH_SETUP_SCRIPT || first.payload.kind !== "message" || first.payload.messageId !== "STRINGID_EMPTYSTRING3") return segment;
  const widened = Object.freeze({
    ...command,
    timing: Object.freeze({ ...command.timing, minimumFrames: command.timing.minimumFrames + FOCUS_PUNCH_PRE_PASS_FORCED_AFTER_ITEM_HEAL_ROWS }),
  });
  return Object.freeze({ ...segment, commands: Object.freeze([widened, ...segment.commands.slice(1)]) });
}

/**
 * Groups the automatic follow-up after a multi-turn player action without
 * pretending its two reducer passes were one event list. After the charge
 * turn, HandleTurnActionSelectionState has auto-confirmed the player's locked
 * action and published only the real trainer command. The round controller
 * drives that command, then appends its untouched receipt as a new segment.
 */
export function appendBattleResolutionActionContinuation(
  input: AppendBattleResolutionActionContinuationInput,
): BattleResolutionPresentationState {
  const { resolution, transition, fieldBoundary } = input;
  if (resolution.forcedRequest !== null) {
    throw new Error("automatic action continuation cannot replace a forced-switch receipt");
  }
  if (
    resolution.pendingBoundary.kind !== "decision-required"
    || resolution.pendingBoundary.request.kind !== "command"
    || resolution.pendingBoundary.request.side !== "trainer"
  ) {
    throw new Error("automatic action continuation requires a genuine trainer command boundary");
  }
  // flow1: the trainer's command here can be a voluntary switch (seed 18: the player's AZUMARILL underground after Dig, the AI
  // switches to BAYLEEF). The ROM runs BattleScript_ActionSwitch's prelude for it ("<TRAINER> withdrew <MON>!" and the recall,
  // SE_BALL_OPEN) as for any AI switch; the kernel skips it and only the fresh resolution re-made it.
  const baseSegment = appendResolutionSegment(
    resolution,
    transition,
    fieldBoundary,
    resolution.opponentTrainer === null ? transition.events : withSynthesizedAiSwitchRecallEvents(transition.events),
  );
  const lead = lockedTurnWithChargeTickHandoff(
    baseSegment,
    lockedTurnPrintLead(baseSegment, resolution.segments.at(-1), input.aiScriptMask) ?? lockedTurnAfterWeatherLoopLead(baseSegment, resolution.segments.at(-1)),
    resolution.segments.at(-1),
  );
  const leadSegment = lead === null ? baseSegment : Object.freeze({ ...baseSegment, commands: Object.freeze([lead, ...baseSegment.commands]) });
  const segment = forcedTurnPrePassAfterItemHeal(resolution.segments.at(-1), leadSegment);
  return Object.freeze({
    ...resolution,
    segments: Object.freeze([...resolution.segments, segment]),
    segmentIndex: resolution.segments.length,
    commandIndex: 0,
    lifecycle: Object.freeze({
      phase: "presenting" as const,
      phaseElapsed: 0,
    }),
    field: fieldBoundary,
    pendingBoundary: transition.state.boundary,
    pendingBattle: transition.state,
    forcedRequest: pendingPlayerForcedSwitchRequest(transition.state.boundary),
  });
}

/**
 * Reclaims a resolution owner after the opposing battler's locked action has
 * survived a genuine command request. The command request remains a distinct
 * kernel/UI identity; only the immutable charge and strike presentation
 * segments share an owner.
 */
export function appendBattleResolutionLockedActionContinuation(
  input: AppendBattleResolutionLockedActionContinuationInput,
): BattleResolutionPresentationState {
  const { resolution, transition, fieldBoundary, lockedAction } = input;
  const pending = resolution.pendingBoundary;
  if (
    resolution.forcedRequest !== null
    || pending.kind !== "decision-required"
    || pending.request.kind !== "command"
  ) {
    throw new Error("locked action continuation requires a genuine command boundary");
  }
  const pendingBattler = pending.request.battler;
  if (pendingBattler === lockedAction.battler) {
    throw new Error("locked action continuation must cross the opposing battler's command");
  }
  if (!hasRetainedLockedActionReceipt(transition.events, lockedAction)) {
    throw new Error(
      "locked action continuation receipt has no immutable matching action snapshot",
    );
  }
  // flow1: the player switching while the foe is locked into a two-turn move (Dig, Fly, Bide, Thrash, recharge, ...) runs the
  // same BattleScript_ActionSwitch prelude on the ROM as any voluntary switch (hpthresholds2, STRINGID_RETURNMON, returnatktoball:
  // "GROWLITHE, that's enough! Come back!", the recall and its SE_BALL_OPEN). The kernel skips that prelude for presentation to
  // re-make (withSynthesizedSwitchRecallEvents), which only the fresh resolution did: this segment started at "Go! VOLBEAT!". The
  // segment now gets the recall receipts, the switch's own decision and the fresh switch's party-menu close hold + recall clock.
  const switching = input.sourceDecision?.kind === "switch";
  const sceneOffWalk = !switching && input.confirmHandoff !== undefined
    && ((resolution.pendingBattle.rules.rulesContext.hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0
      || sceneOnPlainHitContinuation(transition.events, lockedAction));
  // fpc1 (Scene ON): a locked continuation opening with the player's Focus Punch pre-pass runs the confirm walk and the handoff-held pre-pass.
  const focusPunchWalk = !switching && !sceneOffWalk && input.confirmHandoff !== undefined && battleResolutionOpensWithFocusPunchPrePass(transition.events);
  const segment = appendResolutionSegment(
    resolution,
    transition,
    fieldBoundary,
    switching
      ? withSynthesizedSwitchRecallEvents(
        transition.events,
        fieldBoundary,
        input.opponentHpOnSwitchout ?? fieldBoundary.opponent.maxHP,
      )
      : transition.events,
    focusPunchWalk,
  );
  return Object.freeze({
    ...resolution,
    ...(switching
      ? {
        sourceDecision: Object.freeze({ ...input.sourceDecision! }),
        confirmHandoff: null,
        fadeTick: 0,
      }
      : {}),
    segments: Object.freeze([...resolution.segments, segment]),
    segmentIndex: resolution.segments.length,
    commandIndex: 0,
    ...(sceneOffWalk || focusPunchWalk
      ? {
        confirmHandoff: Object.freeze({
          stage: "move-selection-response" as const,
          bounceReset: false,
          fightDisplayCursor: input.confirmHandoff!.fightDisplayCursor,
          idleBounceElapsed: input.confirmHandoff!.idleBounceElapsed,
          ...(focusPunchWalk ? { focusPunchPrePass: true as const } : {}),
        }),
      }
      : {}),
    lifecycle: Object.freeze(switching || sceneOffWalk || focusPunchWalk
      ? { phase: "confirm-handoff" as const, phaseElapsed: 0 }
      : { phase: "presenting" as const, phaseElapsed: 0 }),
    field: fieldBoundary,
    pendingBoundary: transition.state.boundary,
    pendingBattle: transition.state,
    forcedRequest: pendingPlayerForcedSwitchRequest(transition.state.boundary),
  });
}

/** Rows the last print stays drawn after its wait and the script's remaining rows (BattleTurnPassed's first rows; measured on the ROM, Trace and Intimidate agree). */
export const ENTRY_SCRIPT_END_HELD_ROWS = 3;
/**
 * pau5: the rows an entry script runs after its print's `waitmessage` before its `end3` (instructions only; the `end3` halts and is not
 * a row): BattleScript_IntimidateActivatesLoopIncrement's addbyte + goto, the loop head's trygetintimidatetarget and the return = 4;
 * BattleScript_TraceActivates goes straight to end3 = 0. They equal the kernel's whole-script rows minus the print's last row and wait
 * (the battle-start scripts: 114 and 98 rows), so a mid-battle block lasts as long as pau4's.
 */
/** pau5: rows of the send-in's post-`switchinanim` hold (SWITCH_IN_WAITSTATE_HOLD_FRAMES) that follow the script instead of preceding it: the script starts 7 rows into the hold and the next action's load (4 rows) comes after its end (ROM probes: the print / stat row is this many frames late otherwise). */
const ENTRY_SCRIPT_SETTLE_OVERLAP_FRAMES = 4;
/** pau5: the opponent's replacement runs its entry script this many rows later than the player's send-in does (ROM probes, a frame-shift scan of all four opponent traces: -12 in both scenes, Intimidate and Trace). */
const ENTRY_SCRIPT_OPPONENT_RELEASE_EXTRA_FRAMES = 12;
/** pau5: an opponent replacement whose entry script ends the turn reaches the action prompt this many rows after pau4's end rows (ROM probes: all four opponent traces, the app's prompt was 8 early). */
const ENTRY_SCRIPT_OPPONENT_TAIL_EXTRA_FRAMES = 8;
/** pau5: a forced player replacement whose entry script ends the turn: the app's turn-end block was this many rows late (ROM probes, both scenes). */
const ENTRY_SCRIPT_PLAYER_TURN_END_TRIM_FRAMES = 5;
/** psw1: an intercepted switch ends the turn at its send-in (the foe's action was consumed): the box clear / prompt come 5 rows sooner (ROM dense, both scenes). */
const PURSUIT_INTERCEPT_TURN_END_TRIM_ROWS = 5;
/**
 * psw2: the player's Pursuit hit on the foe ends its hp bar 1 row later than the foe's own hit does: the effectiveness print's first glyph
 * is ROM row +1 (Scene ON 2396 / OFF 1884, labs psw2-pursuit-ai-switch-{on,off}); its hold shortens by the same row so the recall
 * (BattleScript_DoSwitchOut+0x9) keeps its row.
 */
const PURSUIT_INTERCEPT_AI_HP_TAIL_ROWS = 1;
/**
 * psw2: the turn ends at the AI's intercepted send-in (the player's Pursuit consumed the foe's action) and "What will X do?" opens 3 rows
 * past the generic turn-end block (ROM 2247 OFF / 2795 ON), where the player's own intercepted switch ends 5 rows sooner.
 */
const PURSUIT_INTERCEPT_AI_TURN_END_ROWS = 3;
const ENTRY_SCRIPT_TRAILING_ROWS: Readonly<Record<string, number>> = Object.freeze({
  BattleScript_IntimidateActivatesLoop: 4,
  BattleScript_TraceActivates: 0,
});
/**
 * msg2 (docs/msg2-roar-wish-messages.md): the rows from a "dragged out!" release to the dragged-in battler's entry script's own
 * start. Fitted on the ROM: the hold after the release is the script's lead + 9 in all three catcher cases (Scene OFF; Intimidate
 * lead 41 -> 50, Trace lead 33 -> 42).
 */
export const DRAGGED_OUT_ENTRY_SCRIPT_RELEASE_ROWS = 9;
/**
 * msg2: Roar / Whirlwind's drag-in (BattleScript_TrainerBattleForceOut, battle_scripts_1.s:3334-3341: switchinanim, the "dragged
 * out!" print, switchineffects, then BattleScript_MoveEnd) reaches the dragged-in battler's entry script (Intimidate / Trace) only
 * after the press: the kernel emits moveend's two sprite-visibility receipts first, then the script, whose first event's
 * `instructionExecution` is its leading rows (the pause and the loop set-up), as in pau5. pau5's block needs the send-in directly
 * before the script, so here the script had no lead: "X's INTIMIDATE cuts ..." printed 51 rows and "X TRACED ..." 42 rows after the
 * press too early (fcm1 catcher: s36-off-ws, s89-off-ws, s118-off-wc). A hold of lead + DRAGGED_OUT_ENTRY_SCRIPT_RELEASE_ROWS goes
 * before the script (the released print and its frozen cursor stay up, as on the ROM), and the stat row lasts up to the
 * STATS_CHANGE animation as in pau5. The script's closing rows are left as they were (ROM within 2 rows: Intimidate's turn-end 2
 * later, Trace's 2 earlier).
 */
function applyDraggedOutEntryScriptLead(
  events: readonly BattleKernelSemanticEvent[],
  commands: BattleResolutionPresentationCommand[],
  sceneOn: boolean,
): void {
  const inScript = (event: BattleKernelSemanticEvent): boolean =>
    event.provenance !== undefined && event.provenance.sourceLabel in ENTRY_SCRIPT_TRAILING_ROWS;
  const first = events.findIndex(inScript);
  if (first < 0) return;
  const script = events.filter((event) => inScript(event) && event.provenance!.sourceLabel === events[first]!.provenance!.sourceLabel);
  const sequences = new Set(script.map((event) => event.sequence));
  const execution = (sequence: number): number | undefined => script.find((event) => event.sequence === sequence)?.provenance?.instructionExecution;
  const start = commands.findIndex((command) => "eventSequence" in command && sequences.has(command.eventSequence));
  if (start < 1) return;
  let gate = start - 1;
  while (gate > 0 && commands[gate]!.type === "sprite-visibility") gate -= 1;
  const printed = commands[gate];
  if (printed?.type !== "message" || printed.promptGate !== true || commands[gate - 1]?.type !== "switch-in") return;
  const payload = events.find((event) => event.sequence === printed.eventSequence)?.payload;
  if (payload?.kind !== "message" || payload.messageId !== "STRINGID_PKMNWASDRAGGEDOUT") return;
  const firstCommand = commands[start] as { eventSequence: number };
  const lead = execution(firstCommand.eventSequence);
  if (lead === undefined) return;
  for (let index = start; index + 1 < commands.length; index += 1) {
    const command = commands[index]!;
    if (!("eventSequence" in command) || !sequences.has(command.eventSequence)) break;
    const following = commands[index + 1]!;
    if (command.type === "stat" && following.type === "stats-change") {
      const from = execution(command.eventSequence);
      const to = execution(following.eventSequence);
      if (from !== undefined && to !== undefined && to - from > command.timing.minimumFrames) {
        commands[index] = Object.freeze({ ...command, timing: Object.freeze({ ...command.timing, minimumFrames: to - from }) });
      }
      if ((commands[gate - 1] as { battler: 0 | 1 }).battler === 1) commands[index + 1] = Object.freeze({ ...following, entryScript: true as const });
    }
  }
  const switchIn = commands[gate - 1] as Extract<BattleResolutionPresentationCommand, { type: "switch-in" }>;
  commands.splice(start, 0, Object.freeze({
    type: "move-animation",
    ...(sceneOn ? { actionTransition: true as const } : {}),
    eventSequence: firstCommand.eventSequence,
    battler: switchIn.battler,
    timing: Object.freeze({ minimumFrames: lead + DRAGGED_OUT_ENTRY_SCRIPT_RELEASE_ROWS }),
  }));
}
/**
 * spk1 (ISSUES #219, T2S s6683 d6): a faint replacement that takes Spikes damage and then runs Intimidate. ROM: BattleScript_FaintedMonSendOutEnd's
 * switchineffects calls BattleScript_SpikesOnFaintedBattler (hp, print), returns, and only then runs IntimidateActivates (PauseIntimidateActivates's
 * 32 rows first), so the pau5 lead sits after the Spikes print and not on the send-in.
 */
export const SPIKES_INTIMIDATE_RETURN_ROWS = 14;
export const SPIKES_INTIMIDATE_OPPONENT_EXTRA_ROWS = 2;
/** wtk1: SPIKES_INTIMIDATE_RETURN_ROWS was fitted with the Spikes hp command's 28-row floor; its no-floor timing (bar + 12) is 2 rows longer in all three spk1 labs, so the return trims them. */
const SPIKES_FAINT_HP_INTIMIDATE_TRIM_ROWS = 2;
const SPIKES_SEND_IN_LABELS: ReadonlySet<string> = new Set(["BattleScript_SpikesOnFaintedBattler", "BattleScript_SpikesOnAttacker", "BattleScript_PrintHurtBySpikes"]);
/**
 * pau5 (docs/pau1-script-pauses.md "pau5"): a mid-battle switch-in whose ability runs an entry script (Intimidate / Trace; a faint
 * replacement, a voluntary switch or the opponent's replacement). The script's rows count from its own start exactly like the
 * battle-start scripts (pau4): the first event's `instructionExecution` is the leading rows (`pause B_WAIT_TIME_SHORT` and the loop
 * set-up) that the "Go! X!" box stays up for, the stat row lasts up to the STATS_CHANGE animation, and the last print holds
 * through its wait and the script's closing rows. A battle-start script has no switch-in command before it (pau4 times that one).
 */
function applyMidBattleEntryScriptBlocks(
  events: readonly BattleKernelSemanticEvent[],
  commands: BattleResolutionPresentationCommand[],
): 0 | 1 | null {
  const inScript = (event: BattleKernelSemanticEvent): boolean =>
    event.provenance !== undefined && event.provenance.sourceLabel in ENTRY_SCRIPT_TRAILING_ROWS;
  const first = events.findIndex(inScript);
  if (first < 0) return null;
  const script = events.filter((event) => inScript(event) && event.provenance!.sourceLabel === events[first]!.provenance!.sourceLabel);
  const sequences = new Set(script.map((event) => event.sequence));
  const execution = (sequence: number): number | undefined => script.find((event) => event.sequence === sequence)?.provenance?.instructionExecution;
  const start = commands.findIndex((command) => "eventSequence" in command && sequences.has(command.eventSequence));
  if (start < 1) return null;
  const isSpikesCommand = (command: BattleResolutionPresentationCommand | undefined): boolean =>
    command !== undefined && (command.type === "hp" || command.type === "message") && "eventSequence" in command
    && SPIKES_SEND_IN_LABELS.has(events.find((event) => event.sequence === command.eventSequence)?.provenance?.sourceLabel ?? "");
  // sid3: Baton Pass's send-in reaches the entry script through BattleScript_MoveEnd, whose sprite-visibility receipts sit after the Spikes print (if any)
  let sendInIndex = start - 1;
  let moveEndRows = 0;
  let spikesIndex = -1;
  while (sendInIndex > 0 && (isSpikesCommand(commands[sendInIndex]) || commands[sendInIndex]!.type === "sprite-visibility")) {
    if (commands[sendInIndex]!.type === "sprite-visibility") moveEndRows += commands[sendInIndex]!.timing!.minimumFrames;
    else if (spikesIndex < 0 && commands[sendInIndex]!.type === "message") spikesIndex = sendInIndex;
    sendInIndex -= 1;
  }
  const before = commands[sendInIndex];
  if (before?.type !== "switch-in") return null;
  if (moveEndRows > 0 && events.find((event) => event.sequence === before.eventSequence)?.provenance?.sourceLabel !== "BattleScript_EffectBatonPass") return null;
  const lead = execution((commands[start] as { eventSequence: number }).eventSequence);
  if (lead === undefined) return null;
  if (spikesIndex >= 0) {
    const spikesPrint = commands[spikesIndex]!;
    const spikesHp = commands[spikesIndex - 1];
    const spikesFaintHpTrim = spikesHp?.type === "hp" && events.find((event) => event.sequence === spikesHp.eventSequence)?.provenance?.sourceLabel === "BattleScript_SpikesOnFaintedBattler" ? SPIKES_FAINT_HP_INTIMIDATE_TRIM_ROWS : 0;
    if (spikesPrint.type !== "message") return null;
    commands[spikesIndex] = Object.freeze({ ...spikesPrint, timing: Object.freeze({ ...spikesPrint.timing, holdFrames: (spikesPrint.timing.holdFrames ?? 0) + lead - ENTRY_SCRIPT_SETTLE_OVERLAP_FRAMES + SPIKES_INTIMIDATE_RETURN_ROWS - spikesFaintHpTrim + (before.battler === 1 ? SPIKES_INTIMIDATE_OPPONENT_EXTRA_ROWS : 0) - moveEndRows }) });
  } else {
    commands[sendInIndex] = Object.freeze({ ...before, entryScriptHoldFrames: lead - ENTRY_SCRIPT_SETTLE_OVERLAP_FRAMES + (before.battler === 1 ? ENTRY_SCRIPT_OPPONENT_RELEASE_EXTRA_FRAMES : 0) - moveEndRows });
  }
  let end = start;
  while (end + 1 < commands.length && "eventSequence" in commands[end + 1]! && sequences.has((commands[end + 1] as { eventSequence: number }).eventSequence)) end += 1;
  for (let index = start; index <= end; index += 1) {
    const command = commands[index]!;
    const following = commands[index + 1];
    if (command.type === "stat" && following?.type === "stats-change") {
      const from = execution(command.eventSequence);
      const to = execution(following.eventSequence);
      if (from !== undefined && to !== undefined && to - from > command.timing.minimumFrames) {
        commands[index] = Object.freeze({ ...command, timing: Object.freeze({ ...command.timing, minimumFrames: to - from }) });
      }
      if (before.battler === 1) commands[index + 1] = Object.freeze({ ...following, entryScript: true as const });
      else {
        const sendInLabel = events.find((event) => event.sequence === before.eventSequence)?.provenance?.sourceLabel;
        if (sendInLabel === "BattleScript_DoSwitchOut" || sendInLabel === "BattleScript_FaintedMonSendOutNew") {
          commands[index + 1] = Object.freeze({ ...following, entryScript: true as const, playerEntry: sendInLabel === "BattleScript_DoSwitchOut" ? "switch" as const : "faint-replacement" as const });
        }
      }
    }
  }
  const last = [...script].reverse().find((event) => event.payload.kind === "message");
  const printed = commands[end];
  if (last === undefined || printed?.type !== "message") return null;
  const closing = ENTRY_SCRIPT_TRAILING_ROWS[last.provenance!.sourceLabel]! + ENTRY_SCRIPT_END_HELD_ROWS
    + (end + 1 < commands.length ? ENTRY_SCRIPT_SETTLE_OVERLAP_FRAMES : before.battler === 1 ? ENTRY_SCRIPT_OPPONENT_TAIL_EXTRA_FRAMES : 0);
  commands[end] = Object.freeze({ ...printed, timing: Object.freeze({ ...printed.timing, holdFrames: (printed.timing.holdFrames ?? 0) + closing }) });
  return end + 1 < commands.length ? null : before.battler;
}
