import { shakeMonOffsetAtTick } from "./shakeMon.ts";

export interface QuickAttackOffset {
  readonly x2: number;
  readonly y2: number;
}

export interface QuickAttackAfterimage extends QuickAttackOffset {
  readonly slot: 3 | 4;
}

export interface QuickAttackAnimationState {
  readonly attackerOffset: QuickAttackOffset;
  readonly afterimages: readonly QuickAttackAfterimage[];
  readonly targetShakeX2: number;
  /**
   * Offset from the target's drawn rest once the impact begins: AnimTask_ShakeMon writes the target's x2 absolutely
   * (its rest is replaced, ending at 0), so a target resting at a non-zero x2 moves by -rest (qa91).
   */
  readonly targetBaseX2: number;
  readonly impactVisible: boolean;
  /**
   * AnimTask_TranslateMonElliptical writes the attacker's x2 / y2 absolutely (`battle_anim_mon_movement.c:442-445`) from its creation
   * step, replacing the species front-idle rest the monbg copy was made at; the first displayed frame is the first travel age
   * (ROM-measured, rqa1: RATTATA rest +1 stays through the age before, then sits 1 px left to the end of the body).
   */
  readonly attackerRestReplaced: boolean;
}

/**
 * Scene-ON presentation ages are relative to the controller's gCurrentMove
 * installation (oracle frame 39 in the portable mechanicLab case). The task
 * script itself is source-relative: no battle number or absolute battle tick
 * participates.
 */
export const QUICK_ATTACK_FIRST_TRAVEL_AGE = 52;
export const QUICK_ATTACK_LAST_BODY_AGE = 69;
export const QUICK_ATTACK_IMPACT_FIRST_AGE = 58;
export const QUICK_ATTACK_IMPACT_LAST_AGE = 67;

/**
 * `Sin(angle, amplitude)` multiplies signed values and then performs an
 * arithmetic `>> 8`. The +24 player amplitude therefore produces 16 on the
 * positive half-wave but -17 on the negative half-wave; the opponent's -24
 * amplitude has the opposite asymmetry. These are not mirrorable tables.
 */
const PLAYER_TRAVEL: readonly QuickAttackOffset[] = Object.freeze([
  Object.freeze({ x2: 16, y2: 2 }),
  Object.freeze({ x2: 24, y2: 6 }),
  Object.freeze({ x2: 16, y2: 11 }),
  Object.freeze({ x2: 0, y2: 12 }),
  Object.freeze({ x2: -17, y2: 11 }),
  Object.freeze({ x2: -24, y2: 6 }),
]);

const OPPONENT_TRAVEL: readonly QuickAttackOffset[] = Object.freeze([
  Object.freeze({ x2: -17, y2: 2 }),
  Object.freeze({ x2: -24, y2: 6 }),
  Object.freeze({ x2: -17, y2: 11 }),
  Object.freeze({ x2: 0, y2: 12 }),
  Object.freeze({ x2: 16, y2: 11 }),
  Object.freeze({ x2: 24, y2: 6 }),
]);

function afterimageOffsetForSide(
  playerOffset: QuickAttackOffset,
  opponentOffset: QuickAttackOffset,
  attackerSide: "player" | "opponent",
): QuickAttackOffset {
  return attackerSide === "player" ? playerOffset : opponentOffset;
}

/** Source `AnimTask_TranslateMonEllipticalRespectSide(...,24,6,1,5)`. */
export function quickAttackTravelAtAge(
  age: number,
  attackerSide: "player" | "opponent",
): QuickAttackOffset {
  const entry = (
    attackerSide === "player" ? PLAYER_TRAVEL : OPPONENT_TRAVEL
  )[age - QUICK_ATTACK_FIRST_TRAVEL_AGE];
  return entry
    ? entry
    : { x2: 0, y2: 0 };
}

/**
 * Source `AnimTask_TraceMonBlended(0,4,7,3)`: four clones are created, but
 * the allocator reuses two slots across the two separated slot-3 lives.
 * The accepted player-side prefix currently ends before these BG/OBJ lives;
 * do not infer opposite-side clone acceptance from this opponent-side table.
 */
export function quickAttackAfterimagesAtAge(
  age: number,
  attackerSide: "player" | "opponent",
): readonly QuickAttackAfterimage[] {
  const images: QuickAttackAfterimage[] = [];
  if (age >= 53 && age <= 59) {
    images.push({
      slot: 3,
      ...afterimageOffsetForSide(
        { x2: 16, y2: 2 },
        { x2: -17, y2: 2 },
        attackerSide,
      ),
    });
  }
  if (age >= 63 && age <= 69) {
    images.push({
      slot: 3,
      ...afterimageOffsetForSide(
        { x2: 0, y2: 0 },
        { x2: 0, y2: 0 },
        attackerSide,
      ),
    });
  }
  if (age >= 58 && age <= 64) {
    images.push({
      slot: 4,
      ...afterimageOffsetForSide(
        { x2: -24, y2: 6 },
        { x2: 24, y2: 6 },
        attackerSide,
      ),
    });
  }
  return images;
}

/**
 * Source `AnimTask_ShakeMon(ANIM_TARGET,5,0,6,1)`, created the same age
 * impact becomes visible — ported generically via `shakeMonOffsetAtTick`
 * (`src/animation/shakeMon.ts`), including the task's creation/display latch.
 * Dense-oracle pinned at ages 58/61/62/65/66.
 */
function quickAttackTargetShakeX2(age: number): number {
  return shakeMonOffsetAtTick(
    5,
    0,
    6,
    1,
    age - QUICK_ATTACK_IMPACT_FIRST_AGE,
  ).x2;
}

/**
 * `targetRestX2` is the target battler's x2 at the activation, i.e. the rest the renderer draws it at: the opponent's tracked front
 * idle rest (ONIX / RATTATA 1 until a body zeroes it, liveBattlerX2History.ts), 0 for a player-side target. qa91 RAM probe
 * (tools/integration/fixtures/qa91/x2/): opponent ONIX holds x2 1 through the activation of its first Quick Attack body and 0 on the
 * later ones; NIDORINO 0 throughout. prep7's former constant -1 (player attacker) was ONIX's first-body -rest.
 */
export function quickAttackAnimationAtAge(
  age: number,
  attackerSide: "player" | "opponent",
  targetRestX2: number,
): QuickAttackAnimationState {
  return {
    attackerOffset: quickAttackTravelAtAge(age, attackerSide),
    afterimages: quickAttackAfterimagesAtAge(age, attackerSide),
    targetShakeX2: quickAttackTargetShakeX2(age),
    targetBaseX2:
      age >= QUICK_ATTACK_IMPACT_FIRST_AGE && targetRestX2 !== 0
        ? -targetRestX2
        : 0,
    impactVisible:
      age >= QUICK_ATTACK_IMPACT_FIRST_AGE
      && age <= QUICK_ATTACK_IMPACT_LAST_AGE,
    attackerRestReplaced: age >= QUICK_ATTACK_FIRST_TRAVEL_AGE,
  };
}
