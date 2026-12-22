/**
 * Pure port of `AI_TryToFaint` (`data/battle_ai_scripts.s:2616-2634`,
 * `docs/factory-ai-ground-truth.md` §1.3/§4 item 3). Delegates damage
 * estimation to the kernel's own `damageCalc.ts` pipeline
 * (`calculateBaseDamage`/`applyStab`/`applyTypeEffectiveness` -- the *same*
 * functions the real hit chain uses), crit forced x1 (`Cmd_if_can_faint`,
 * `battle_ai_script_commands.c:1743-1767`, never assumes a crit) and the
 * 85-100% variance replaced by the per-slot `simulatedRNG[i]` value drawn
 * once at setup, not a fresh `Random()` call -- so this script itself draws
 * **at most one** fresh `Random()`: the `if_random_less_than 80` gate inside
 * the can't-faint, exactly-x4-effective branch
 * (`AI_TryToFaint_DoubleSuperEffective`, `:2624-2626`).
 *
 * `get_how_powerful_move_is` (`Cmd_get_how_powerful_move_is`,
 * `battle_ai_script_commands.c:1174-1234`) is ported in full: it estimates
 * damage for every move in the AI's own 4-move moveset (each using ITS OWN
 * `simulatedRNG` slot, same pipeline) and reports whether the considered
 * move is strictly out-damaged by any other -- `MOVE_NOT_MOST_POWERFUL`
 * costs the considered move a flat `-1` (`Score_Minus1`); a tied or
 * strictly-highest damage estimate, or a `power<=1`/ignored-effect move
 * (`MOVE_POWER_OTHER`, the same `sIgnoredPowerfulMoveEffects` list
 * `factoryAiCheckBadMove.ts` already exports), takes no penalty. Draws zero
 * fresh `Random()` -- it reuses the setup-time `simulatedRNG` values, never
 * a new roll.
 */
import {
  IGNORED_POWERFUL_MOVE_EFFECTS,
  MOVES_BY_ID,
  TYPE_EFFECTIVENESS,
  type CheckBadMoveDamageWriter,
} from "./factoryAiCheckBadMove.ts";
import { advanceRngValue } from "./rng.ts";
import type { BattleRngState } from "./battleDecisionBoundary.ts";
import {
  applyStab,
  applyTypeEffectiveness,
  calculateBaseDamage,
  calculateBaseDamageWithPower,
  damageCalcInputForMove,
  type DamageCalcInput,
  type DamageCalcTerms,
  type StatStages,
} from "./damageCalc.ts";

const U16_MAX = 0xffff;
const MOVE_EXPLOSION_EFFECT = "EFFECT_EXPLOSION";
const MOVE_QUICK_ATTACK_EFFECT = "EFFECT_QUICK_ATTACK";

export type FactoryAiTryToFaintBattler = Readonly<{
  attack: number;
  defense: number;
  spAttack: number;
  spDefense: number;
  level: number;
  types: readonly [string, string];
  statStages: StatStages;
}>;

export type FactoryAiTryToFaintTarget = FactoryAiTryToFaintBattler & Readonly<{
  hp: number;
  /** Real (not guessed) ability -- TypeCalc reads live battle state, not an AI_TARGET guess. */
  ability: string;
  /**
   * `gSideStatuses[GET_BATTLER_SIDE(defender)]` as `AI_CalcDmg` passes it to `CalculateBaseDamage`
   * (`battle_script_commands.c:1306-1309`): the TARGET's own side screens. Optional, default false.
   */
  targetSideReflectUp?: boolean;
  targetSideLightScreenUp?: boolean;
  /**
   * `STATUS2_FORESIGHT` on the target. `TypeCalc` (`battle_script_commands.c:1536-1591`) breaks out of the type table at the
   * `TYPE_FORESIGHT` row when it is set (`:1560-1566`), so Normal / Fighting -> Ghost x0 is not applied to the AI's damage
   * estimate or to its x4 probe. Optional, default false (docs/parity-mac/ai-effectiveness-foresight.md).
   */
  isForesighted?: boolean;
  /**
   * The live `CalculateBaseDamage` terms for (AI battler -> target) from `battleScriptDamageTerms`, the SAME builder
   * the real hit chain uses: species, hold effect and param (Choice Band, type-boost items, Thick Club, Light Ball,
   * Deep Sea Tooth / Scale, Soul Dew, Metal Powder) and status1 / burn / pinch HP for both battlers, plus weather,
   * Mud / Water Sport, Flash Fire. `AI_CalcDmg` reads the TRUE `gBattleMons[]` of both sides, including the
   * defender's real item (not the battle-history item view the AI scripts use). When absent (hermetic tests) the
   * flat stat fields above are used with no item terms.
   */
  damageTerms?: DamageCalcTerms;
}>;

export type FactoryAiTryToFaintDraw = Readonly<{
  ordinal: number;
  reason: string;
  kind: "double-super-effective";
  before: BattleRngState;
  after: BattleRngState;
  rawRngValue: number;
  randomValue: number;
  succeeded: boolean;
}>;

export type FactoryAiMostPowerful = "most-powerful" | "not-most-powerful" | "power-other";

export type FactoryAiTryToFaintResult = Readonly<{
  kind: "scored";
  rng: BattleRngState;
  draws: readonly FactoryAiTryToFaintDraw[];
  scoreDelta: number;
  canFaint: boolean;
  mostPowerful: FactoryAiMostPowerful | null;
}>;

function nextDraw(
  rng: BattleRngState,
  ordinal: number,
  reason: string,
): Readonly<{
  before: BattleRngState;
  after: BattleRngState;
  rawRngValue: number;
  randomValue: number;
  ordinal: number;
  reason: string;
}> {
  const rawRngValue = advanceRngValue(rng.value);
  const after: BattleRngState = Object.freeze({ value: rawRngValue, calls: rng.calls + 1 });
  return Object.freeze({
    ordinal,
    reason,
    before: rng,
    after,
    rawRngValue,
    randomValue: (rawRngValue >>> 16) & U16_MAX,
  });
}

/** `AI_CalcDmg`'s `CalculateBaseDamage` call: `gCurrentMove` = the move, no power override, no crit. */
function aiDamageCalcInput(
  attacker: FactoryAiTryToFaintBattler,
  defender: FactoryAiTryToFaintTarget,
  move: Readonly<{ id: number; power: number; type: string; effect: string }>,
): DamageCalcInput {
  const sideStatus = (defender.targetSideReflectUp === true ? 1 : 0) | (defender.targetSideLightScreenUp === true ? 2 : 0);
  if (defender.damageTerms !== undefined) {
    return damageCalcInputForMove(defender.damageTerms, move, 0, sideStatus, false);
  }
  return {
    attacker: { ...attacker },
    defender: { ...defender },
    movePower: move.power,
    moveType: move.type,
    isCriticalHit: false,
    sideStatusReflect: defender.targetSideReflectUp === true,
    sideStatusLightScreen: defender.targetSideLightScreenUp === true,
  };
}

/**
 * `AI_CalcDmg` + `TypeCalc` + the caller's own
 * `* simulatedRNG[slot] / 100` variance step and zero-floor
 * (`Cmd_if_can_faint`/`Cmd_get_how_powerful_move_is`, identical shape both
 * call sites). Levitate-vs-Ground short-circuits `TypeCalc`'s whole type
 * loop (`battle_script_commands.c:1553-1556`) -- the multiplier step is
 * skipped entirely, not zeroed.
 */
export function estimateDamage(
  attacker: FactoryAiTryToFaintBattler,
  defender: FactoryAiTryToFaintTarget,
  moveId: number,
  simulatedRngPercent: number,
): number {
  let damage = aiCalcDmgTypeCalc(attacker, defender, moveId);
  damage = Math.trunc((damage * simulatedRngPercent) / 100);
  if (damage === 0) damage = 1;
  return damage;
}

/** `AI_CalcDmg` + `TypeCalc` on `gBattleMoveDamage`, before the caller's `simulatedRNG` scaling. */
function aiCalcDmgTypeCalc(
  attacker: FactoryAiTryToFaintBattler,
  defender: FactoryAiTryToFaintTarget,
  moveId: number,
): number {
  const move = MOVES_BY_ID.get(moveId);
  if (!move) throw new Error(`factory-ai-try-to-faint: unknown move ${moveId}`);

  let damage = calculateBaseDamage(aiDamageCalcInput(attacker, defender, move));
  if (defender.damageTerms?.chargedUp === true && move.type === "TYPE_ELECTRIC") damage *= 2;
  damage = applyStab(damage, attacker.types, move.type);
  if (!(defender.ability === "ABILITY_LEVITATE" && move.type === "TYPE_GROUND")) {
    damage = applyTypeEffectiveness(damage, move.type, defender.types, TYPE_EFFECTIVENESS, defender.isForesighted === true).damage;
  }
  return damage;
}

/**
 * `Cmd_if_type_effectiveness AI_EFFECTIVENESS_x4` (`:1515-1554`): the AI's
 * own "effectiveness class" probe, distinct from a real damage estimate --
 * it feeds a fixed baseline (40, `AI_EFFECTIVENESS_x1`) through STAB + the
 * type-effectiveness loop and checks whether the *result* lands on the x4
 * sentinel (160 direct, or 240 which a STAB'd x4 hit collapses to via the
 * source's own magic-number remap). `gMoveResultFlags` is read but never
 * reassigned by this call site in the shipped (non-`BUGFIX`) build
 * (`reference/pokeemerald/include/config.h:48`), so the Levitate/Ground
 * immunity flag TypeCalc sets locally never reaches this check -- the type
 * loop is still skipped for Levitate+Ground (TypeCalc's own short-circuit),
 * it just never reads as x0 here. Neither banked scenario's target has
 * Levitate, so this quirk is inert for all 3 fixtures; ported for fidelity.
 */
function isQuadrupleEffective(
  attackerTypes: readonly [string, string],
  moveType: string,
  defenderTypes: readonly [string, string],
  defenderAbility: string,
  defenderHasForesight = false,
): boolean {
  if (defenderAbility === "ABILITY_LEVITATE" && moveType === "TYPE_GROUND") return false;
  const stab = attackerTypes[0] === moveType || attackerTypes[1] === moveType;
  let value = stab ? 60 : 40;
  // The same table walk as the damage estimate, row by row with the Foresight break (the x4 result itself needs two x2 rows,
  // which a Foresighted Ghost never gives; the walk is shared so the two probes cannot drift apart).
  value = applyTypeEffectiveness(value, moveType, defenderTypes, TYPE_EFFECTIVENESS, defenderHasForesight).damage;
  if (value === 240) value = 160;
  return value === 160;
}

/** `Cmd_get_how_powerful_move_is` (`:1174-1234`). */
export function computeMostPowerful(
  attacker: FactoryAiTryToFaintBattler,
  defender: FactoryAiTryToFaintTarget,
  moveset: readonly [number, number, number, number],
  simulatedRng: readonly [number, number, number, number],
  movesetIndex: 0 | 1 | 2 | 3,
): FactoryAiMostPowerful {
  const consideredMoveId = moveset[movesetIndex];
  const consideredMove = MOVES_BY_ID.get(consideredMoveId);
  if (!consideredMove) throw new Error(`factory-ai-try-to-faint: unknown move ${consideredMoveId}`);
  const consideredEligible = consideredMove.power > 1
    && !IGNORED_POWERFUL_MOVE_EFFECTS.has(consideredMove.effect);
  if (!consideredEligible) return "power-other";

  const moveDmgs: number[] = [0, 0, 0, 0];
  for (let i = 0; i < 4; i += 1) {
    const moveId = moveset[i]!;
    const move = moveId === 0 ? undefined : MOVES_BY_ID.get(moveId);
    const eligible = move !== undefined && move.power > 1 && !IGNORED_POWERFUL_MOVE_EFFECTS.has(move.effect);
    moveDmgs[i] = eligible ? estimateDamage(attacker, defender, moveId, simulatedRng[i]!) : 0;
  }
  const consideredDamage = moveDmgs[movesetIndex]!;
  const hasStrictlyGreater = moveDmgs.some((damage) => damage > consideredDamage);
  return hasStrictlyGreater ? "not-most-powerful" : "most-powerful";
}

/**
 * `AI_TryToFaint` for one move slot (`:2616-2634`). `moveset`/`simulatedRng`
 * are the AI battler's own full 4-slot moveset and setup draws (source needs
 * the whole moveset for `get_how_powerful_move_is`'s cross-comparison, not
 * just the considered slot).
 */
export function runTryToFaint(input: Readonly<{
  rng: BattleRngState;
  moveId: number;
  movesetIndex: 0 | 1 | 2 | 3;
  moveset: readonly [number, number, number, number];
  simulatedRng: readonly [number, number, number, number];
  attacker: FactoryAiTryToFaintBattler;
  target: FactoryAiTryToFaintTarget;
  drawOrdinalStart: number;
  reasonPrefix: string;
}>): FactoryAiTryToFaintResult {
  const move = MOVES_BY_ID.get(input.moveId);
  if (!move) throw new Error(`factory-ai-try-to-faint: unknown move ${input.moveId}`);

  let canFaint = false;
  if (move.power >= 2) {
    const estimatedDamage = estimateDamage(
      input.attacker,
      input.target,
      input.moveId,
      input.simulatedRng[input.movesetIndex],
    );
    canFaint = input.target.hp <= estimatedDamage;
  }

  if (canFaint) {
    // AI_TryToFaint_TryToEncourageQuickAttack (:2628-2634): Explosion gets no
    // bonus (it's already the AI's own last resort), Quick Attack stacks both
    // `score +2` and the fallthrough `score +4` (a real +6), everything else
    // gets the flat +4.
    let scoreDelta = 4;
    if (move.effect === MOVE_EXPLOSION_EFFECT) scoreDelta = 0;
    else if (move.effect === MOVE_QUICK_ATTACK_EFFECT) scoreDelta = 6;
    return Object.freeze({
      kind: "scored",
      rng: input.rng,
      draws: Object.freeze([]),
      scoreDelta,
      canFaint: true,
      mostPowerful: null,
    });
  }

  const mostPowerful = computeMostPowerful(
    input.attacker,
    input.target,
    input.moveset,
    input.simulatedRng,
    input.movesetIndex,
  );
  let scoreDelta = mostPowerful === "not-most-powerful" ? -1 : 0;

  let rng = input.rng;
  const draws: FactoryAiTryToFaintDraw[] = [];
  // `if_equal MOVE_NOT_MOST_POWERFUL, Score_Minus1` (:2620) JUMPS to `Score_Minus1` (`score -1` / `end`): a move
  // that is not the strongest never reaches the x4 test (:2621) and never spends its roll. ROM seed 236: Cross Chop
  // (x4 into Steel / Rock, not the strongest) scored -1 with no Random() (docs/parity-mac/ai-try-to-faint-not-strongest.md).
  if (
    mostPowerful !== "not-most-powerful"
    && isQuadrupleEffective(input.attacker.types, move.type, input.target.types, input.target.ability, input.target.isForesighted === true)
  ) {
    const draw = nextDraw(rng, input.drawOrdinalStart, `${input.reasonPrefix}-double-super-effective`);
    rng = draw.after;
    // if_random_less_than 80, AI_TryToFaint_End (:2624): the JUMP (roll < 80,
    // ~31.25% of rolls) skips the bonus; falling through (roll >= 80) is what
    // grants +2 (battle_ai_script_commands.c:663-670).
    const succeeded = draw.randomValue % 256 >= 80;
    draws.push(Object.freeze({ ...draw, kind: "double-super-effective", succeeded }));
    if (succeeded) scoreDelta += 2;
  }

  return Object.freeze({
    kind: "scored",
    rng,
    draws: Object.freeze(draws),
    scoreDelta,
    canFaint: false,
    mostPowerful,
  });
}

/**
 * Rule R (docs/rollout-endeavor-prep.md s0.2, measured 16/16 movesets x 2 AI levels): the ROM makes dozens of
 * `AI_CalcDmg` -> `CalculateBaseDamage` calls per decision but only the LAST one survives in `gBattleMovePower`: the last
 * slot (0..3) with `power > 1` and, unless the full flag set (TRY_TO_FAINT, mask 7) runs, an effect outside
 * `sIgnoredPowerfulMoveEffects`. Returns that slot's modified power, or null when no slot calculates (register untouched).
 * Presentation-only: nothing in gameplay reads the register.
 */
export function factoryAiLastCalcMovePower(
  attacker: FactoryAiTryToFaintBattler,
  defender: FactoryAiTryToFaintTarget,
  moveset: readonly [number, number, number, number],
  fullFlags: boolean,
): number | null {
  for (let slot = 3; slot >= 0; slot -= 1) {
    const move = moveset[slot] === 0 ? undefined : MOVES_BY_ID.get(moveset[slot]!);
    if (move === undefined || move.power <= 1) continue;
    if (!fullFlags && IGNORED_POWERFUL_MOVE_EFFECTS.has(move.effect)) continue;
    return calculateBaseDamageWithPower(aiDamageCalcInput(attacker, defender, MOVES_BY_ID.get(moveset[slot]!)!)).movePower;
  }
  return null;
}

/**
 * `gBattleMoveDamage` after `Cmd_if_type_effectiveness`'s own probe (`battle_ai_script_commands.c:1515-1554`): 40 through STAB and the
 * type table, then the AI's constant remap (120 -> 80, 240 -> 160, 30 -> 20, 15 -> 10). The Levitate / Ground case skips the table
 * but not STAB, so a STAB Ground move leaves the unmapped 60. `gMoveResultFlags` is never assigned from `TypeCalc` here (non-`BUGFIX`
 * build), so an immune row leaves the 0 that `ModulateDmgByType2` wrote.
 */
export function aiTypeEffectivenessProbeDamage(
  attackerTypes: readonly [string, string],
  moveType: string,
  defender: Pick<FactoryAiTryToFaintTarget, "types" | "ability" | "isForesighted">,
): number {
  let value = applyStab(40, attackerTypes, moveType);
  if (!(defender.ability === "ABILITY_LEVITATE" && moveType === "TYPE_GROUND")) {
    value = applyTypeEffectiveness(value, moveType, defender.types, TYPE_EFFECTIVENESS, defender.isForesighted === true).damage;
  }
  if (value === 120) value = 80;
  if (value === 240) value = 160;
  if (value === 30) value = 20;
  if (value === 15) value = 10;
  return value;
}

/** `AI_CheckViability` handlers whose first commands are `if_type_effectiveness` (`data/battle_ai_scripts.s`, `if_effect` chain at :652-780). */
const CHECK_VIABILITY_TYPE_PROBE_EFFECTS: ReadonlySet<string> = new Set([
  "EFFECT_ABSORB",
  "EFFECT_DREAM_EATER",
  "EFFECT_RAZOR_WIND",
  "EFFECT_HIGH_CRITICAL",
  "EFFECT_SKY_ATTACK",
  "EFFECT_RECHARGE",
  "EFFECT_SKULL_BASH",
  "EFFECT_SOLAR_BEAM",
  "EFFECT_FOCUS_PUNCH",
  "EFFECT_SUPERPOWER",
  "EFFECT_ERUPTION",
  "EFFECT_BLAZE_KICK",
  "EFFECT_OVERHEAT",
  "EFFECT_POISON_TAIL",
]);

/**
 * What the full AI flag set (mask 7: CheckBadMove, TryToFaint, CheckViability; the scripts run one `aiLogicId` at a time over
 * movesetIndex 0..3, `battle_ai_script_commands.c:405-415`) leaves in `gBattleMoveDamage` for the action phase; `null` when no
 * considered slot ran a writer (the switch precheck's value then survives).
 *
 * The last writer wins. CheckViability writes only through the type-probe handlers above (every write inside one handler is the same
 * 40-based probe). Failing that, every considered slot writes in TryToFaint: `Cmd_if_can_faint` leaves the scaled estimate when the
 * move can faint the target; otherwise `get_how_powerful_move_is` leaves the unscaled estimate of the last slot with `power > 1` (any
 * PP), and the x4 probe `if_type_effectiveness` that follows overwrites it unless the move was not the most powerful (then
 * `Score_Minus1` ends the script first). CheckBadMove always runs before and is overwritten by TryToFaint.
 */
export function factoryAiFullMaskDamageScratch(input: Readonly<{
  attacker: FactoryAiTryToFaintBattler;
  target: FactoryAiTryToFaintTarget;
  moveset: readonly [number, number, number, number];
  simulatedRng: readonly [number, number, number, number];
  considered: readonly [boolean, boolean, boolean, boolean];
}>): number | null {
  const { attacker, target, moveset, simulatedRng, considered } = input;
  let viability: number | null = null;
  let tryToFaint: number | null = null;
  for (let slot = 0; slot < 4; slot += 1) {
    if (!considered[slot]) continue;
    const moveId = moveset[slot]!;
    const move = MOVES_BY_ID.get(moveId);
    if (!move) throw new Error(`factory-ai-try-to-faint: unknown move ${moveId}`);
    if (CHECK_VIABILITY_TYPE_PROBE_EFFECTS.has(move.effect)) {
      viability = aiTypeEffectivenessProbeDamage(attacker.types, move.type, target);
    }
    const estimated = move.power >= 2 ? estimateDamage(attacker, target, moveId, simulatedRng[slot]!) : 0;
    if (move.power >= 2 && target.hp <= estimated) {
      tryToFaint = estimated;
      continue;
    }
    const mostPowerful = computeMostPowerful(attacker, target, moveset, simulatedRng, slot as 0 | 1 | 2 | 3);
    if (mostPowerful === "not-most-powerful") {
      let lastRaw = 0;
      for (let i = 0; i < 4; i += 1) {
        const other = moveset[i] === 0 ? undefined : MOVES_BY_ID.get(moveset[i]!);
        if (other !== undefined && other.power > 1 && !IGNORED_POWERFUL_MOVE_EFFECTS.has(other.effect)) {
          lastRaw = aiCalcDmgTypeCalc(attacker, target, moveset[i]!);
        }
      }
      tryToFaint = lastRaw;
    } else {
      tryToFaint = aiTypeEffectivenessProbeDamage(attacker.types, move.type, target);
    }
  }
  return viability ?? tryToFaint;
}

/**
 * What `AI_CheckBadMove` alone (mask 1: the scripts run one slot after another, `battle_ai_script_commands.c:405-415`) leaves in
 * `gBattleMoveDamage` for the action phase; `null` when no considered slot wrote it (the switch precheck's value then survives).
 * `writers[slot]` is the last command that wrote it in that slot's script (`CheckBadMoveDamageWriter`, recorded by the script port
 * so ability-guess exits and handler gates are the ones the slot really took); the last slot with a writer wins. `raw` is the
 * unscaled `AI_CalcDmg` + `TypeCalc` of the last slot with power > 1 and a non-ignored effect (any PP), `probe` the 40-based
 * `if_type_effectiveness` probe of that slot's own move.
 */
export function factoryAiCheckBadMoveDamageScratch(input: Readonly<{
  attacker: FactoryAiTryToFaintBattler;
  target: FactoryAiTryToFaintTarget;
  moveset: readonly [number, number, number, number];
  writers: readonly (CheckBadMoveDamageWriter | null)[];
}>): number | null {
  const { attacker, target, moveset, writers } = input;
  for (let slot = 3; slot >= 0; slot -= 1) {
    const writer = writers[slot];
    if (writer === null || writer === undefined || writer === "none") continue;
    if (writer === "probe") {
      const move = MOVES_BY_ID.get(moveset[slot]!);
      if (!move) throw new Error(`factory-ai-try-to-faint: unknown move ${moveset[slot]}`);
      return aiTypeEffectivenessProbeDamage(attacker.types, move.type, target);
    }
    let raw = 0;
    for (let i = 0; i < 4; i += 1) {
      const other = moveset[i] === 0 ? undefined : MOVES_BY_ID.get(moveset[i]!);
      if (other !== undefined && other.power > 1 && !IGNORED_POWERFUL_MOVE_EFFECTS.has(other.effect)) {
        raw = aiCalcDmgTypeCalc(attacker, target, moveset[i]!);
      }
    }
    return raw;
  }
  return null;
}
