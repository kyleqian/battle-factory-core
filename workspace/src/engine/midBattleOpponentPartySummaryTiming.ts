// obr251: timing of the opponent's mid-battle party-status summary. Pure numbers, so the presentation modules can import it
// without pulling in battleScene.ts. The drawing lives in midBattleOpponentPartySummary.ts.

/** Controller hold: partyStatusDelayTimer `++ > 92` completes on the 94th tick and the script's four commands add 6 to the first glyph. */
export const OPPONENT_SUMMARY_HOLD_FRAMES = 100;
/** The script's per-frame commands from the faint print's end (MoveEnd, GiveExp, HandleFaintedMon, openpartyscreen, switchhandleorder) to drawpartystatussummary. */
export const OPPONENT_SUMMARY_FAINT_LEAD_FRAMES = 23;
/** BattleScript_DoSwitchOut's `switchhandleorder BS_ATTACKER, 1` between drawpartystatussummary and getswitchedmondata: one more script frame after the draw. */
export const OPPONENT_SUMMARY_SWITCH_ORDER_FRAMES = 1;
/** SpriteCB_StatusSummaryBar_Enter: x2 -95 .. 0 in 5-px steps. */
export const OPPONENT_SUMMARY_SLIDE_FRAMES = 20;
/** Task_HidePartyStatusSummary_DuringBattle: tBlend 16 -> 0, one step per frame. */
export const OPPONENT_SUMMARY_FADE_FRAMES = 16;
/** Frames from the hide command's start to the first blended frame (script command -> controller task -> first display). */
export const OPPONENT_SUMMARY_FADE_DELAY_FRAMES = 2;

/**
 * fnt2 (fnt2-shellbell-ko lab, ROM `FaintedMonSendOutNew` / SE 114 at the heal's `datahpupdate` + 20 + choice extra; seed 2 res6 +23): a Shell Bell heal's hp command (bar + 1 + 3 tail rows) runs
 * between the faint print and the draw. The heal returns into `MoveEnd` past its first rows, so the lead from the heal's `datahpupdate` is 3 rows shorter than from a faint print's end, and the
 * hp command's own 3 tail rows already run those script rows: 6 rows off the lead.
 */
export const OPPONENT_SUMMARY_SHELL_BELL_LEAD_FRAMES = 6;

/**
 * fkt1 / aic1m (ROM s8108): a faint raised inside BattleScript_DamagingWeatherLoop returns into the loop before the faint script's tail (HandleFaintedMon, the ball tray) runs:
 * `checkteamslost` (1 row) and the Increment block (jumpifbyte gBattleOutcome, addbyte, jumpifbytenotequal: 3 rows) = 4 rows, then every battler left in the turn order runs an undamaged
 * iteration (copyarraywithindex, weatherdamage, jumpifword -> Increment: 3 + 3 = 6 rows), then the ContinuesEnd rows already inside the 23-row lead.
 */
export const OPPONENT_SUMMARY_WEATHER_TAIL_BASE_FRAMES = 4;
export const OPPONENT_SUMMARY_WEATHER_TAIL_ITERATION_FRAMES = 6;

export function weatherTailFrames(battlersAfterFaintedInTurnOrder: number): number {
  return OPPONENT_SUMMARY_WEATHER_TAIL_BASE_FRAMES + OPPONENT_SUMMARY_WEATHER_TAIL_ITERATION_FRAMES * battlersAfterFaintedInTurnOrder;
}

/**
 * psm1 (labs psm1-bothko-{player,foe}-{on,off}, ROM `FaintedMonTryChoose+0x6` ex2 -> `FaintedMonSendOutNew+0x2` SE 114 7 rows after the command's first row, both scenes; T2U s5959 d1, T2V s9995 d1, T2Y s4392 d9 / s6449 d1, T2Z s235 d5):
 * the foe's summary after the player's replacement of a double faint. The segment starts at the player's send-in, so it holds no faint of its own and the script's HandleFaintedMon -> TryChoose rows run inside this command.
 */
export const OPPONENT_SUMMARY_AFTER_PLAYER_REPLACEMENT_LEAD_FRAMES = 7;

export type OpponentPartySummaryTiming = Readonly<{ minimumFrames: number; leadFrames: number }>;

/** The opponent draw command's duration: the optional script lead, then the controller hold to the next print's first glyph. */
export function opponentPartySummaryDrawTiming(afterFaint: boolean, voluntarySwitch = false, choiceExtraFrames = 0, afterShellBellHeal = false, weatherTailRows = 0, afterPlayerReplacement = false): OpponentPartySummaryTiming {
  const leadFrames = afterPlayerReplacement ? OPPONENT_SUMMARY_AFTER_PLAYER_REPLACEMENT_LEAD_FRAMES : afterFaint ? OPPONENT_SUMMARY_FAINT_LEAD_FRAMES + choiceExtraFrames + weatherTailRows - (afterShellBellHeal ? OPPONENT_SUMMARY_SHELL_BELL_LEAD_FRAMES : 0) : 0;
  const switchOrder = voluntarySwitch ? OPPONENT_SUMMARY_SWITCH_ORDER_FRAMES : 0;
  return Object.freeze({ minimumFrames: leadFrames + OPPONENT_SUMMARY_HOLD_FRAMES + switchOrder, leadFrames });
}
