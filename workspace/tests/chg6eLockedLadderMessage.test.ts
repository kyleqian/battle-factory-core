// chg6e (docs/parity-mac/round-replay.md "chg6e"): the player's non-charge locked turn at AI mask 0. The fixed handoff is the bench-2 / hp-bar fit; the foe's ShouldSwitch ladder (chg6b)
// moves it by A - 1, and a last action that ends on a print moves it by the ROM's script rows between that print's waitmessage and moveend, less the 1 the hp-bar fit carries
// (ROM per-frame gBattlescriptCurrInstr: T2L s4664 res11 confusion print 3 rows, T2O s7658 res7 stat-up print 2 rows, hp bar 8 rows against the hp command's 7). Tier 1, no ROM.
import { describe, expect, it } from "vitest";
import { lockedHandoffAfterMessageMoveEndRows, lockedHandoffSwitchLadderAndMessageDelta } from "../src/engine/battleResolutionPresentation.ts";

const CLAMPERL = 373; // Water: the target
const ROLLOUT = 205;
const SOLAR_BEAM = 76;
const STATUS2_MULTIPLETURNS = 1 << 12;
const member = (hp: number) => ({ hp, species: 133, isEgg: false, moves: [33, 0, 0, 0], abilityNum: 0 });
const rules = (foeMoves: number[], benchHp: number[], options: { foeStatus2?: number; locked?: number } = {}) => ({
  battlers: [
    { species: CLAMPERL, ability: 75, status2: 0, status3: 0, partyIndex: 0, moves: [ROLLOUT, 0, 0, 0], types: ["TYPE_WATER", "TYPE_WATER"] },
    { species: 239, ability: 9, status2: options.foeStatus2 ?? 0, status3: 0, partyIndex: 0, moves: foeMoves, types: ["TYPE_ELECTRIC", "TYPE_ELECTRIC"] },
  ],
  absentBattlerFlags: 0,
  battleTopology: { battlersCount: 2, battleTypeFlags: 8 },
  battleMoveDamage: 0,
  monToSwitchIntoId: [6, 6, 6, 6],
  lockedMoves: [options.locked ?? ROLLOUT, 0, 0, 0],
  party: { opponent: [member(100), ...benchHp.map(member), member(0), member(0), member(0)].slice(0, 6) },
}) as never;
const NO_SE = [204, 213, 175, 203];
const SE = [9, 98, 129, 113]; // Thunder Punch is super effective on Water

const event = (sequence: number, kind: string, opcodeName: string, instructionExecution: number) =>
  ({ sequence, payload: { kind }, provenance: { opcodeName, instructionExecution, sourceLabel: "x" } });
/** A hit that ends on its hp bar (the fit): datahpupdate 16, moveend 24 / 25 (s4664 res11 turn 1). */
const hpEnding = {
  events: [event(204, "health-bar-update", "B_SCR_OP_HEALTHBARUPDATE", 15), event(205, "hp-change", "B_SCR_OP_DATAHPUPDATE", 16),
    event(206, "set-battler-sprite-visibility", "B_SCR_OP_MOVEEND", 24), event(207, "set-battler-sprite-visibility", "B_SCR_OP_MOVEEND", 25)],
  commands: [{ type: "hp", eventSequence: 204 }, { type: "sprite-visibility", eventSequence: 206 }, { type: "sprite-visibility", eventSequence: 207 }, { type: "turn-end" }],
} as never;
/** A print with `waitmessage B_WAIT_TIME_LONG` then `return; tryfaintmon; setbyte` (printstring 25, moveend 93: s4664 res11's confusion print). */
const printEnding = (moveEndExecution: number, promptGate?: true) => ({
  events: [event(224, "message", "B_SCR_OP_PRINTSTRING", 25), event(225, "set-battler-sprite-visibility", "B_SCR_OP_MOVEEND", moveEndExecution),
    event(226, "set-battler-sprite-visibility", "B_SCR_OP_MOVEEND", moveEndExecution + 1)],
  commands: [{ type: "message", eventSequence: 224, ...(promptGate ? { promptGate } : {}) }, { type: "sprite-visibility", eventSequence: 225 }, { type: "sprite-visibility", eventSequence: 226 }, { type: "turn-end" }],
}) as never;

describe("chg6e: the print's script rows before moveend", () => {
  it("an hp-bar ending is the fit: 0", () => {
    expect(lockedHandoffAfterMessageMoveEndRows(hpEnding)).toBe(0);
  });
  it("a hit's result / effect print (3 rows) waits 2, a status move's (2 rows) 1, a critical-hit print (5 rows) 4", () => {
    expect(lockedHandoffAfterMessageMoveEndRows(printEnding(93))).toBe(2);
    expect(lockedHandoffAfterMessageMoveEndRows(printEnding(92))).toBe(1);
    expect(lockedHandoffAfterMessageMoveEndRows(printEnding(95))).toBe(4);
  });
  it("no moveend rows, a button-gated print, or no previous segment: 0", () => {
    expect(lockedHandoffAfterMessageMoveEndRows(undefined)).toBe(0);
    expect(lockedHandoffAfterMessageMoveEndRows(printEnding(93, true))).toBe(0);
    expect(lockedHandoffAfterMessageMoveEndRows({ events: [event(224, "message", "B_SCR_OP_PRINTSTRING", 25)], commands: [{ type: "message", eventSequence: 224 }, { type: "turn-end" }] } as never)).toBe(0);
  });
});

describe("chg6e: the locked handoff's ladder + print term at AI mask 0", () => {
  it("bench 2, no super-effective move, hp ending: the fit, 0 (T2J s6821 res4, T2Z s1564: ROM 14)", () => {
    expect(lockedHandoffSwitchLadderAndMessageDelta(hpEnding, rules(NO_SE, [80, 80]), 0)).toBe(0);
  });
  it("the ladder: bench 1 -1, bench 2 + SE -1, no bench -2, a locked foe -4", () => {
    expect(lockedHandoffSwitchLadderAndMessageDelta(hpEnding, rules(NO_SE, [80, 0]), 0)).toBe(-1);
    expect(lockedHandoffSwitchLadderAndMessageDelta(hpEnding, rules(SE, [80, 80]), 0)).toBe(-1);
    expect(lockedHandoffSwitchLadderAndMessageDelta(hpEnding, rules(NO_SE, [0, 0]), 0)).toBe(-2);
    expect(lockedHandoffSwitchLadderAndMessageDelta(hpEnding, rules(NO_SE, [80, 80], { foeStatus2: STATUS2_MULTIPLETURNS }), 0)).toBe(-4);
  });
  it("ladder + print: a bench-0 turn ending on a hit's print is the fit again (T2G s8643, T2V s192: ROM 12, engine exact)", () => {
    expect(lockedHandoffSwitchLadderAndMessageDelta(printEnding(93), rules(NO_SE, [0, 0]), 0)).toBe(0);
    expect(lockedHandoffSwitchLadderAndMessageDelta(printEnding(93), rules(NO_SE, [80, 80]), 0)).toBe(2);
  });
  it("AI mask >= 1 or a two-turn move's strike: 0 (rls1 / chg6b own those)", () => {
    expect(lockedHandoffSwitchLadderAndMessageDelta(printEnding(93), rules(NO_SE, [0, 0]), 1)).toBe(0);
    expect(lockedHandoffSwitchLadderAndMessageDelta(printEnding(93), rules(NO_SE, [80, 80], { locked: SOLAR_BEAM }), 0)).toBe(0);
  });
});
