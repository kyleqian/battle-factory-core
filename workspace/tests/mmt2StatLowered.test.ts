import { describe, expect, it } from "vitest";
import { handleBattleActionFinished } from "../src/engine/battleActionFinished.ts";
import {
  createBattleScriptRngState,
  createBattleScriptSchedulerState,
  stepBattleScriptMachine,
  type BattleScriptMachineState,
} from "../src/engine/battleScriptMachine.ts";
import {
  createBattleScriptRulesContext,
  createBattleScriptStatusRulesExecution,
  type BattleScriptRulesBattler,
  type BattleScriptRulesContext,
  type BattleScriptRulesContextInput,
  type BattleScriptStatusRulesExternalPorts,
} from "../src/engine/battleScriptRulesContext.ts";
import { loadBattleScriptProgram, resolveBattleScriptLabel } from "../src/engine/battleScriptProgram.ts";

// mmt2: gSpecialStatuses[].statLowered (battle_script_commands.c:6962-7005). Memento's two `statbuffchange
// STAT_CHANGE_ALLOW_PTR` calls print the Mist / Clear Body / White Smoke block message once.
const program = loadBattleScriptProgram();
const MEMENTO = 262;
const TAIL_WHIP = 39;
const ABILITY_CLEAR_BODY = 29;
const ABILITY_WHITE_SMOKE = 73;
const ABILITY_KEEN_EYE = 51;
const ABILITY_HYPER_CUTTER = 52;

function battler(changes: Partial<BattleScriptRulesBattler>): BattleScriptRulesBattler {
  return Object.freeze({
    side: 0, ability: 0, hp: 100,
    moves: Object.freeze([MEMENTO, 0, 0, 0]), pp: Object.freeze([20, 0, 0, 0]),
    status1: 0, status2: 0, status3: 0, substituteHP: 0, rolloutTimer: 0, furyCutterCounter: 0,
    truantCounter: 0, rechargeTimer: 0, flinchImmobility: 0, disabledMove: 0, usedDisabledMove: 0,
    tauntTimer: 0, usedTauntedMove: 0, usedImprisonedMove: 0, item: 0,
    statStages: [6, 6, 6, 6, 6, 6, 6, 6],
    types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const,
    species: 0, attack: 0, defense: 0, spAttack: 0, spDefense: 0, level: 50, friendship: 0, partyIndex: 0,
    ...changes,
  } as BattleScriptRulesBattler);
}

function context(
  currentMove: number,
  statChanger: number,
  targetChanges: Partial<BattleScriptRulesBattler>,
  contextChanges: Partial<BattleScriptRulesContextInput> = {},
): BattleScriptRulesContext {
  return createBattleScriptRulesContext({
    battlers: [battler({ side: 0 }), battler({ side: 1, ...targetChanges }), battler({ side: 0 }), battler({ side: 1 })],
    selectorRoles: { attacker: 0, target: 1, effectBattler: null },
    scriptingBattler: 0, atkCancelerTracker: 0, battleOutcome: 0,
    currentMove, currentMovePosition: 0, moveResultFlags: 0, dmgMultiplier: 1, critMultiplier: 1,
    moveEffectByte: 0, missType: 0, hitMarker: 0, multiHitCounter: 0, statChanger,
    ...contextChanges,
  });
}

const ports: BattleScriptStatusRulesExternalPorts = Object.freeze({
  isControllerIdle: () => true,
  prepareMessage: (_c, operand) =>
    operand.expression.startsWith("STRINGID_")
      ? Object.freeze({ kind: "message" as const, messageId: operand.expression, substitutions: Object.freeze([]) })
      : null,
  prepareSelectionMessage: () => null,
  prepareSelectionMessageFromTable: () => null,
  resolveAttackerBattler: () => null,
  resolveBattlerAtPosition: () => null,
  resolveHalfwordOperand: (_c, operand) =>
    operand.expression === "B_WAIT_TIME_LONG" || operand.expression === "B_WAIT_TIME_SHORT" ? 1 : null,
  resolveByteOperand: () => null,
});

function pc(label: string): number {
  return resolveBattleScriptLabel(program, label)!.programCounter;
}

/** Runs the real script from its first STATBUFFCHANGE after `entry` to `end`; returns the visit counts of the block scripts and the final rules. */
function run(entry: string, end: string, rules: BattleScriptRulesContext) {
  const execution = createBattleScriptStatusRulesExecution(program, entry, rules, 1, ports);
  const first = program.instructions.find(
    (i) => i.opcodeName === "B_SCR_OP_STATBUFFCHANGE" && i.programCounter >= pc(entry),
  )!.programCounter;
  let state: BattleScriptMachineState<BattleScriptRulesContext> = Object.freeze({ ...execution.state, programCounter: first });
  const visits = { ability: 0, mist: 0, specific: 0 };
  for (let steps = 0; steps < 400 && state.programCounter !== pc(end); steps++) {
    const result = stepBattleScriptMachine(program, state, execution.handlers);
    if (result.kind !== "advanced" && result.kind !== "scheduler-progressed") break;
    state = result.state;
    if (state.programCounter === pc("BattleScript_AbilityNoStatLoss")) visits.ability++;
    if (state.programCounter === pc("BattleScript_MistProtected")) visits.mist++;
    if (state.programCounter === pc("BattleScript_AbilityNoSpecificStatLoss")) visits.specific++;
  }
  expect(state.programCounter).toBe(pc(end));
  return { visits, rules: state.rulesContext, rngCalls: state.rng.calls };
}

const mementoRun = (targetChanges: Partial<BattleScriptRulesBattler>, extra: Partial<BattleScriptRulesContextInput> = {}) =>
  run("BattleScript_EffectMemento", "BattleScript_EffectMementoTryFaint", context(MEMENTO, 0xa1 /* ATK, by 2, decrease */, targetChanges, extra));

describe("statLowered: the block message prints once per action", () => {
  it.each([
    ["Clear Body", ABILITY_CLEAR_BODY],
    ["White Smoke", ABILITY_WHITE_SMOKE],
  ])("Memento into %s prints BattleScript_AbilityNoStatLoss once (the second call jumps silently)", (_n, ability) => {
    const { visits, rules, rngCalls } = mementoRun({ ability });
    expect(visits).toEqual({ ability: 1, mist: 0, specific: 0 });
    expect(rules.battlers[1]!.specialStatus.statLowered).toBe(1);
    expect(rules.battlers[1]!.statStages).toEqual([6, 6, 6, 6, 6, 6, 6, 6]);
    expect(rngCalls).toBe(0); // statbuffchange draws no RNG
  });

  it("Memento into a Mist side prints BattleScript_MistProtected once", () => {
    const { visits, rules } = mementoRun({}, { mistTimers: [0, 5] });
    expect(visits).toEqual({ ability: 0, mist: 1, specific: 0 });
    expect(rules.battlers[1]!.specialStatus.statLowered).toBe(1);
  });

  it("an unblocked Memento target drops both stats and never sets the bit", () => {
    const { visits, rules } = mementoRun({});
    expect(visits).toEqual({ ability: 0, mist: 0, specific: 0 });
    expect(rules.battlers[1]!.statStages.slice(1, 5)).toEqual([4, 6, 6, 4]);
    expect(rules.battlers[1]!.specialStatus.statLowered).toBeUndefined();
  });

  it("Hyper Cutter / Keen Eye do not use the bit: they print on every blocked call and never set it", () => {
    const hc = mementoRun({ ability: ABILITY_HYPER_CUTTER });
    expect(hc.visits.specific).toBe(1); // Atk blocked once; SpAtk really drops
    expect(hc.rules.battlers[1]!.specialStatus.statLowered).toBeUndefined();
    expect(hc.rules.battlers[1]!.statStages[4]).toBe(4);
    const twice = run(
      "BattleScript_EffectMemento",
      "BattleScript_EffectMementoTryFaint",
      context(MEMENTO, 0xa1, { ability: ABILITY_KEEN_EYE }),
    );
    expect(twice.rules.battlers[1]!.specialStatus.statLowered).toBeUndefined();
  });

  it("a Clear Body target whose bit is already set (earlier call this action) is skipped silently, with no print and no stat change", () => {
    const rules = context(TAIL_WHIP, 0x92, { ability: ABILITY_CLEAR_BODY, specialStatus: { statLowered: 1 } });
    const { visits, rules: after } = run("BattleScript_EffectDefenseDown", "BattleScript_MoveEnd", rules);
    expect(visits.ability).toBe(0);
    expect(after.battlers[1]!.statStages[2]).toBe(6);
  });

  it("the same Tail Whip with a clear bit prints the block message once (control)", () => {
    const rules = context(TAIL_WHIP, 0x92, { ability: ABILITY_CLEAR_BODY });
    const { visits, rules: after } = run("BattleScript_EffectDefenseDown", "BattleScript_MoveEnd", rules);
    expect(visits.ability).toBe(1);
    expect(after.battlers[1]!.specialStatus.statLowered).toBe(1);
  });
});

describe("statLowered: SpecialStatusesClear (HandleAction_ActionFinished) resets it per action", () => {
  it("clears the bit on both singles battlers after an action finishes, so the next action prints again", () => {
    const blocked = mementoRun({ ability: ABILITY_CLEAR_BODY }).rules;
    expect(blocked.battlers[1]!.specialStatus.statLowered).toBe(1);
    const state = Object.freeze({
      programCounter: 0,
      callStack: Object.freeze([]),
      instructionsExecuted: 0,
      haltReason: null,
      rulesContext: blocked,
      rng: createBattleScriptRngState(1),
      scheduler: createBattleScriptSchedulerState(),
      events: Object.freeze([]),
    }) as unknown as BattleScriptMachineState<BattleScriptRulesContext>;
    const finished = handleBattleActionFinished(state, 0);
    expect(finished.rulesContext.battlers[1]!.specialStatus.statLowered).toBeUndefined();
    const next = run("BattleScript_EffectDefenseDown", "BattleScript_MoveEnd", Object.freeze({
      ...finished.rulesContext,
      currentMove: TAIL_WHIP,
      statChanger: 0x92,
    }) as BattleScriptRulesContext);
    expect(next.visits.ability).toBe(1);
  });
});
