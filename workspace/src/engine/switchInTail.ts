/**
 * snd145 (S10A, ISSUES #146 remainder; docs/send-in-tail-model.md §1, docs/snd145-send-in-tail-live.md): the species-keyed OPPONENT
 * send-in tail of a Scene ON `switch-in` command (voluntary switch, forced Roar / Whirlwind switch and faint replacement all emit it;
 * Scene OFF skips the front animation -- HITMARKER_NO_ANIMATIONS -> SKIP_FRONT_ANIM, pokemon.c:6803 -- so its slide does not wait
 * for it and keeps the calibrated constants). The healthbox slide waits for the species front animation (`SwitchIn_ShowHealthbox`,
 * battle_controller_opponent.c:482-498) and the next printstring follows the controller end (`SwitchIn_HandleSoundAndEnd`), so both are
 * `sendInTail(species, "opponent")` (src/data/sendInTail.ts). The command's elapsed 0 is the send-in start (the model's frame 0:
 * the ball shows from elapsed 2, opens at 18), so the model's frames are the command's elapsed directly (ROM-verified on dense Scene ON
 * windows, docs/snd145-send-in-tail-live.md). The player side keeps its calibrated constants (slide 66, span 91 + 11).
 */
import speciesStatsData from "../data/gen/species-stats.json" with { type: "json" };
import { selectBackSendOutAnimation } from "../animation/backSendOutAnim.ts";
import { BACK_SEND_OUT_REDUCERS } from "../animation/sendOutDispatcher.ts";
import { SEND_IN_TAIL_CASTFORM, sendInTail } from "../data/sendInTail.ts";
import { CRY_WEAK_FRAMES } from "../data/cryModeFrames.ts";
import { SEND_IN_TAIL_OFF_CRY_FRAMES } from "../data/sendInTailOff.ts";
import { PARTY_SENDOUT_ACTION_MENU_START, PARTY_SENDOUT_BLANK_MESSAGE_START, type PartySendOutTiming } from "./partySelect.ts";
import { natureFromPersonality } from "./opponentGen.ts";
import { SEND_IN_OT_ID, sendInShiny } from "./shinyMon.ts";

/** Opponent send-in: the `switch-in` elapsed of the healthbox slide's first frame (x2 -110). */
export function opponentSwitchInHealthboxSlideElapsed(species: number): number {
  return sendInTail(species, "opponent").slideStart;
}

/** Opponent send-in: the `switch-in` command's whole duration (controller span + waitstate hold) = the next command's first frame. */
export function opponentSwitchInDuration(species: number, weakCry = false): number {
  const tail = sendInTail(species, "opponent").messageStart!;
  // sid2: a CRY_MODE_WEAK send-in cry (a status / yellow-or-worse HP bar) is the controller's end when it outlasts the front animation (the swept cry-bound species end at cry + 37, as Scene OFF).
  return weakCry ? Math.max(tail, SCENE_OFF_SEND_IN_CRY_TO_MESSAGE + opponentSwitchInVisualDelay(species) + sceneOffSendInCryFrames(species, true)) : tail;
}

/**
 * Opponent send-in: frames the whole send-in (ball, emerge, fade, particles) starts late. CASTFORM's ball shows one frame later
 * than every other species' on the same timeline (dense Scene ON windows; the sweep's +1 on y2 start, slide and message alike), so
 * its +1 is a whole-send-in shift (its slide / message frames above already include it).
 */
export function opponentSwitchInVisualDelay(species: number): number {
  return species === SEND_IN_TAIL_CASTFORM ? 1 : 0;
}

/**
 * offs152 (ISSUES #146 remainder; docs/offs152-scene-off-send-in-tail.md): the Scene OFF OPPONENT send-in tail. Scene OFF skips the
 * front animation (HITMARKER_NO_ANIMATIONS -> SKIP_FRONT_ANIM, pokemon.c:6803), so the healthbox slide starts at a constant elapsed
 * 36, and the next printstring waits for the controller end: the slide (+ 26) or the send-in cry (`SwitchIn_HandleSoundAndEnd` waits
 * for !IsCryPlayingOrClearCrySongs; the cry starts when the emerge affine animation ends), whichever is later. Direct-mGBA Scene OFF
 * sweep of the 339 stageable Factory species, twice fresh (tools/integration/fixtures/offs152/): slide 339 / 339, message 339 / 339 with
 *   message = shift + max(SLIDE + 26 + (nickname >= 7 glyphs ? 1 : 0), cryFrames(species) + 37)
 * where cryFrames is SOURCE-derived (src/data/sendInTailOff.ts: the compiled cry sample's length) and shift = 1 for CASTFORM and SPINDA,
 * whose whole send-in runs one frame late in both scenes (y2 start +1; ON models CASTFORM's only). The long-nickname +1 is a measured
 * rule (57 / 57 non-cry-bound species: 6 glyphs or fewer -> 62, 7 or more -> 63), mechanism not proven (the healthbox nickname render
 * at the slide start while the cry still plays; a lag-frame class). Unmeasured: shiny send-ins.
 * sid1: an incoming mon with a status or an HP bar at or below yellow sends out with CRY_MODE_WEAK (ShouldPlayNormalMonCry,
 * battle_gfx_sfx_util.c:1328; Task_PlayCryWhenReleasedFromBall, pokeball.c:681), a lower pitch, so the same cry-bound wait uses
 * CRY_WEAK_FRAMES (src/data/cryModeFrames.ts, source-derived): T2 s1914 d11 GYARADOS at HP 86 = 64 cry frames (normal 57), the ROM's
 * controller end +7 rows.
 */
export const SCENE_OFF_SEND_IN_SLIDE = 36;
export const SCENE_OFF_SEND_IN_SLIDE_TO_MESSAGE = 26;
export const SCENE_OFF_SEND_IN_CRY_TO_MESSAGE = 37;
export const SCENE_OFF_SEND_IN_LONG_NICKNAME = 7;
const SPECIES_SPINDA = 308;

/** Scene OFF opponent send-in: frames the whole send-in starts late (CASTFORM, SPINDA: 1). */
export function sceneOffOpponentSwitchInVisualDelay(species: number): number {
  return species === SEND_IN_TAIL_CASTFORM || species === SPECIES_SPINDA ? 1 : 0;
}

/** Scene OFF opponent send-in: the `switch-in` elapsed of the healthbox slide's first frame. */
export function sceneOffOpponentSwitchInHealthboxSlideElapsed(species: number): number {
  return SCENE_OFF_SEND_IN_SLIDE + sceneOffOpponentSwitchInVisualDelay(species);
}

/**
 * Scene OFF opponent send-in with a long nickname (>= 7 glyphs): a lag frame at the slide start, so every send-in visual (white fade,
 * particles, slide) runs one frame late from this `switch-in` elapsed on: the slide's first frame itself when the cry is at least
 * SCENE_OFF_SEND_IN_LAG_CRY_FRAMES long, else the frame after it (the first slide frame shows twice). Dense Scene OFF windows, measured
 * rule: cry 12 / 17 / 23 -> slide + 1; cry 24 / 25 / 25 / 26 / 27 / 29 / 36 / 37 / 108 -> slide; nicknames of 6 glyphs or fewer (SPHEAL,
 * ONIX, SPINDA) have none. null = no lag frame.
 */
export const SCENE_OFF_SEND_IN_LAG_CRY_FRAMES = 24;
export function sceneOffOpponentSwitchInLagElapsed(species: number, nickname: string, weakCry = false): number | null {
  if (nickname.length < SCENE_OFF_SEND_IN_LONG_NICKNAME) return null;
  return sceneOffOpponentSwitchInHealthboxSlideElapsed(species)
    + (sceneOffSendInCryFrames(species, weakCry) >= SCENE_OFF_SEND_IN_LAG_CRY_FRAMES ? 0 : 1);
}

/** The send-in cry's length in frames: CRY_MODE_WEAK (pitch 15000) when the incoming mon has a status or a yellow-or-worse HP bar. */
export function sceneOffSendInCryFrames(species: number, weakCry: boolean): number {
  return (weakCry ? CRY_WEAK_FRAMES[species] : SEND_IN_TAIL_OFF_CRY_FRAMES[species]) ?? 0;
}

/** Scene OFF opponent send-in: the `switch-in` command's whole duration (= the next printstring's first frame). */
export function sceneOffOpponentSwitchInDuration(species: number, nickname: string, weakCry = false): number {
  const slideBound = SCENE_OFF_SEND_IN_SLIDE + SCENE_OFF_SEND_IN_SLIDE_TO_MESSAGE
    + (nickname.length >= SCENE_OFF_SEND_IN_LONG_NICKNAME ? 1 : 0);
  const cryBound = sceneOffSendInCryFrames(species, weakCry) + SCENE_OFF_SEND_IN_CRY_TO_MESSAGE;
  return sceneOffOpponentSwitchInVisualDelay(species) + Math.max(slideBound, cryBound);
}

/**
 * plr162 (ISSUES #146; docs/plr162-player-forced-send-in.md, from offs152 R2): the Scene OFF PLAYER send-in after a FORCED switch
 * (Roar / Whirlwind `returntoball BS_TARGET` on the player). `PlayerHandleSwitchInAnim` -> `SwitchIn_HandleSoundAndEnd` waits for the
 * send-in cry (!IsCryPlayingOrClearCrySongs), and the next printstring ("... was dragged out!") follows the controller end directly,
 * so the command lasts
 *   shift + max(SLIDE_TO_MESSAGE_FLOOR 91, cryFrames(species) + 66)
 * with the healthbox slide at 65 + shift (shift 1 = CASTFORM only on the player side; SPINDA's opponent-side +1 does not apply).
 * Direct-mGBA Scene OFF sweep of the 339 stageable Factory species with the player as the Roar target, twice fresh
 * (tools/integration/fixtures/offs152/species-sweep-player-target-off.txt): slide 339 / 339, message 339 / 339 with the source-derived
 * cry (src/data/sendInTailOff.ts). A VOLUNTARY player switch keeps the calibrated 66 / 91 + 11 (its next print is the opponent's move,
 * after the move-load hold; ISSUES #78). Scene ON's forced player send-in is `sceneOnPlayerForcedSwitchInDuration` below.
 */
export const SCENE_OFF_PLAYER_FORCED_SEND_IN_SLIDE = 65;
export const SCENE_OFF_PLAYER_FORCED_SEND_IN_FLOOR = 91;
export const SCENE_OFF_PLAYER_FORCED_SEND_IN_CRY_TO_MESSAGE = 66;

/** Scene OFF forced player send-in: CASTFORM's whole send-in runs one frame late (sweep: y2 start, slide and message +1). */
function sceneOffPlayerForcedSwitchInShift(species: number): number {
  return species === SEND_IN_TAIL_CASTFORM ? 1 : 0;
}

/**
 * Scene OFF forced player send-in: frames the send-in visuals run late against the renderer's player cadence (calibrated on the
 * voluntary switch: ball from elapsed 3). The forced send-in's ball, emerge, fade and particles run ONE FRAME EARLIER than that
 * cadence (dense Scene OFF windows aligned on the offs152-proven removal row: the ROM ball shows at elapsed 2), so -1 (+ CASTFORM's 1).
 */
export function sceneOffPlayerForcedSwitchInVisualDelay(species: number): number {
  return sceneOffPlayerForcedSwitchInShift(species) - 1;
}

/** Scene OFF forced player send-in: the `switch-in` elapsed of the healthbox slide's first frame. */
export function sceneOffPlayerForcedSwitchInHealthboxSlideElapsed(species: number): number {
  return SCENE_OFF_PLAYER_FORCED_SEND_IN_SLIDE + sceneOffPlayerForcedSwitchInShift(species);
}

/** Scene OFF forced player send-in: the `switch-in` command's whole duration (= the "dragged out!" print's first frame). */
export function sceneOffPlayerForcedSwitchInDuration(species: number, weakCry = false): number {
  return sceneOffPlayerForcedSwitchInShift(species) + Math.max(
    SCENE_OFF_PLAYER_FORCED_SEND_IN_FLOOR,
    sceneOffSendInCryFrames(species, weakCry) + SCENE_OFF_PLAYER_FORCED_SEND_IN_CRY_TO_MESSAGE,
  );
}

/**
 * snd182 (ISSUES #146; docs/snd179-scene-on-forced-player-send-in.md, docs/snd182-scene-on-forced-player-send-in-live.md): the Scene ON
 * PLAYER send-in after a FORCED switch. `SwitchIn_CleanShinyAnimShowSubstitute` waits for the back animation (Scene ON runs it;
 * HITMARKER_NO_ANIMATIONS makes it a no-op in Scene OFF), `SwitchIn_HandleSoundAndEnd` for the cry, and the next printstring follows:
 *   shift + max(91, cryFrames(species) + 66, T_back(species, nature) + 70)
 * T_back = the first tick the species' back-animation reducer (selectBackSendOutAnimation -> BACK_SEND_OUT_REDUCERS) reports WaitAnimEnd.
 * The attacker's Roar cry does not matter (it ends before the send-in starts). 339 / 339 sweep rows, 27 fresh ROM probes (snd179).
 */
export const SCENE_ON_PLAYER_FORCED_SEND_IN_BACK_ANIM_TO_MESSAGE = 70;

const BACK_ANIM_WAIT_TICK_LIMIT = 400;
const SPECIES_NAME_BY_ID: ReadonlyMap<number, string> = new Map(
  (speciesStatsData as { species: { id: number; name: string }[] }).species.map((row) => [row.id, row.name.replace(/^SPECIES_/, "")]),
);
const backAnimWaitTickCache = new Map<number, number | null>();

/** First back-animation tick at which the reducer's callback is WaitAnimEnd (null: the species has no back-animation reducer). */
export function backAnimWaitTick(species: number, natureId: number): number | null {
  const key = species * 32 + natureId;
  const cached = backAnimWaitTickCache.get(key);
  if (cached !== undefined) return cached;
  let found: number | null = null;
  const name = SPECIES_NAME_BY_ID.get(species);
  const selection = name === undefined ? null : selectBackSendOutAnimation(name, natureId);
  const reducer = selection === null ? undefined : BACK_SEND_OUT_REDUCERS[selection.backAnimSet];
  if (name !== undefined && reducer !== undefined) {
    for (let tick = 0; tick < BACK_ANIM_WAIT_TICK_LIMIT; tick += 1) {
      const result = reducer(name, natureId, tick) as { callback?: string } | null;
      if (result === null) break;
      if (result.callback === "WaitAnimEnd") { found = tick; break; }
    }
  }
  backAnimWaitTickCache.set(key, found);
  return found;
}

/** The sent-in mon's nature (`GetNature`: personality % 25). */
export function sendInNature(personality: number): number {
  return natureFromPersonality(personality >>> 0);
}

/** Scene ON forced player send-in: the `switch-in` command's whole duration (= the "dragged out!" print's first frame). */
export function sceneOnPlayerForcedSwitchInDuration(species: number, personality: number, weakCry = false): number {
  const back = backAnimWaitTick(species, sendInNature(personality));
  return sceneOffPlayerForcedSwitchInShift(species) + Math.max(
    SCENE_OFF_PLAYER_FORCED_SEND_IN_FLOOR,
    sceneOffSendInCryFrames(species, weakCry) + SCENE_OFF_PLAYER_FORCED_SEND_IN_CRY_TO_MESSAGE,
    back === null ? 0 : back + SCENE_ON_PLAYER_FORCED_SEND_IN_BACK_ANIM_TO_MESSAGE,
  );
}

/**
 * pfr192 (ISSUES #146 remainder; docs/pfr185-player-faint-replacement-send-in.md, docs/pfr192-player-faint-replacement-production.md):
 * the PLAYER faint-replacement send-in, counted from the SEND OUT confirm. The ROM chain is the forced-player one: the ball spawns at
 * B = 86 + the "Go!" print's glyph count (fsi1: one glyph per frame; "Go! X!" = length(nickname) + 5, "Do it! X!" +3, "Go for it, X!" +7:
 * STRINGID_SWITCHINMON follows the foe's HP scale), the controller idles at B + D - 2, the next print is at B + D + 10 (CASTFORM + 11) and the action prompt
 * at B + D + 17, with D the forced duration above (`sceneOn` picks Scene ON's back-animation bound).  The healthbox slide is ball-relative
 * (B + 65, CASTFORM + 1) in both scenes.  `followingFrames` = the turn-end + next-command-handoff frames production runs after the span
 * (they sit inside the ROM's B + D + 17), so the span ends that much earlier.
 */
export function playerFaintReplacementSendOutTiming(input: Readonly<{
  species: number; personality: number; sceneOn: boolean; followingFrames: number; goTextChars: number;
  /** sid2: the incoming mon has a status or a yellow-or-worse HP bar (CRY_MODE_WEAK send-out cry). */
  weakCry?: boolean;
  /** par2: the incoming mon is shiny; the frames from a bare turn-end's start to the prompt (its 8 rows + the next-command handoff). */
  shinyTurnEndTail?: number;
}>): PartySendOutTiming {
  const ball = SCENE_OFF_PLAYER_SEND_IN_PRINT_START_TO_BALL_BASE + input.goTextChars;
  const duration = input.sceneOn
    ? sceneOnPlayerForcedSwitchInDuration(input.species, input.personality, input.weakCry === true)
    : sceneOffPlayerForcedSwitchInDuration(input.species, input.weakCry === true);
  const ballShift = ball - MAGBY_SEND_IN_BALL_SPAWN;
  const releaseExtra = sceneOffPlayerForcedSwitchInHealthboxSlideElapsed(input.species) - SCENE_OFF_PLAYER_FORCED_SEND_IN_SLIDE;
  // par2: `SwitchIn_ShowHealthbox` waits for the star animation, so the controller release is ball-open + 123 when that is later than the species' own tail.
  const prompt = Math.max(
    ball + duration + 17,
    input.shinyTurnEndTail === undefined ? 0
      : PARTY_SEND_OUT_BALL_OPEN_RELEASE_CLOCK + ballShift + releaseExtra + PLAYER_SHINY_TURN_END_AFTER_BALL_OPEN + input.shinyTurnEndTail,
  );
  return Object.freeze({
    ...(input.shinyTurnEndTail === undefined ? {} : { shiny: true as const }),
    ballShift,
    releaseExtra,
    readyAt: prompt - input.followingFrames,
    blankStart: prompt - (PARTY_SENDOUT_ACTION_MENU_START - PARTY_SENDOUT_BLANK_MESSAGE_START),
    goTextChars: input.goTextChars,
  });
}
const MAGBY_SEND_IN_BALL_SPAWN = 96;
/** fsi1: the ball spawns 86 frames after the confirm plus one frame per printed glyph (print starts at 83, ends 3 + chars later; "Go! MAGBY!" = 10 -> 96). */
const SCENE_OFF_PLAYER_SEND_IN_PRINT_START_TO_BALL_BASE = 86;

export { SEND_IN_OT_ID, sendInShiny };

/**
 * msp1 (ROM labs msp1-{rat,star}-{shiny,ctl}-{on,off}; ISSUES #219): a shiny OPPONENT send-in (`SwitchIn_TryShinyAnim` -> `TryShinyAnimation` ->
 * `Task_ShinyStars`, battle_anim_throw.c:2228) plays SE_SHINY (102, pan +63) 74 rows after SE_BALL_OPEN, the same in both scenes and for RATTATA and
 * STARLY. `SwitchIn_ShowHealthbox` then waits for the whole star animation, so the controller release (`FaintedMonSendOutNew+0x10` ex0) is a
 * species-free ball-relative row, ball-open + 132 in both scenes (ROM 1237 for ball-open 1105 OFF, 987 for 855 ON, both species), and the
 * command's `minimumFrames` is fitted per scene (OFF 131, ON 124 after ball-open) so that, with the settle / next-print holds added later, the next
 * ROM rows land (OFF print 1285, ON held-item SE 1008).
 * A slower species' own tail (Scene ON front animation / OFF cry) still wins when later.
 */
export const SHINY_SE_AFTER_BALL_OPEN = 74;
export const SCENE_OFF_SHINY_SEND_IN_MINIMUM_AFTER_BALL_OPEN = 131;
/**
 * par2 (ROM labs par2-pf-{shiny,ctl}-{on,off}: the player's faint replacement, a shiny RATTATA in slot 1): the player's SE_SHINY (pan -64) is 75 rows after
 * SE_BALL_OPEN (981 vs 906, both scenes), and the controller release (`FaintedMonEnd+0x0`, ROM 1029) is the same ball-relative row in both scenes
 * (ball-open + 123; the controls' are 973 ON / 961 OFF). The engine's turn-end command starts 8 rows before that release: ball-open + 115.
 */
export const SHINY_SE_AFTER_BALL_OPEN_PLAYER = 75;
export const PLAYER_SHINY_TURN_END_AFTER_BALL_OPEN = 115;
/**
 * par2 (ROM labs par2-pv-{shiny,ctl}-{on,off}: the player's VOLUNTARY switch to a shiny RATTATA, both sides Splash): SE_SHINY is again 75 rows after SE_BALL_OPEN
 * (1660 vs 1585, both scenes) and the foe's next "used" print is ball-open + 123 in both scenes (1708; the controls' 1640 OFF / 1652 ON), i.e. the `switch-in`
 * command's minimumFrames is ball-open + 112 (the 11-frame waitstate hold follows it).
 */
export const PLAYER_SHINY_SEND_IN_MINIMUM_AFTER_BALL_OPEN = 112;
/** The party send-out's SE_BALL_OPEN / SE_SHINY / cry rows (and a shiny's stars, shn2) of a Baton Pass run this many frames before a faint replacement's clock (btp3: T2X s4037 / s7778, labs btp3-bp-pl-*). */
export const BATON_PASS_PARTY_SEND_OUT_SOUND_LEAD_FRAMES = 3;
/**
 * shn2 (ROM labs shn2-rpl-{shiny,ctl}-{on,off}: the foe's Roar drags a shiny RATTATA in): `BattleScript_TrainerBattleForceOut`'s SE_SHINY is 75 rows after SE_BALL_OPEN (636 vs 561 ON,
 * 373 vs 298 OFF) and the "Go!" print (`+0xb`) is ball-open + 113 in both scenes (674 / 411; the controls' 618 ON / 343 OFF), so the command's minimumFrames is ball-open + 102.
 */
export const PLAYER_FORCED_SHINY_SEND_IN_MINIMUM_AFTER_BALL_OPEN = 102;
/** shn2 (ROM labs shn2-rfo-{shiny,ctl}-{on,off}: the player's Roar drags a shiny foe RATTATA in): the print after the drag is ball-open + 135 in both scenes (646 / 388), one / seven rows earlier than the plain foe send-in's tail (ON 124, OFF 131 after ball-open). */
export const FOE_FORCED_SHINY_SEND_IN_MINIMUM_AFTER_BALL_OPEN_ON = 123;
export const FOE_FORCED_SHINY_SEND_IN_MINIMUM_AFTER_BALL_OPEN_OFF = 124;
/** `SwitchIn`'s SE_BALL_OPEN in the party-menu send-out clock (counted from the SEND OUT confirm, MAGBY calibration; ballShift / releaseExtra move it). */
export const PARTY_SEND_OUT_BALL_OPEN_RELEASE_CLOCK = 143;
export const SCENE_ON_SHINY_SEND_IN_MINIMUM_AFTER_BALL_OPEN = 124;
