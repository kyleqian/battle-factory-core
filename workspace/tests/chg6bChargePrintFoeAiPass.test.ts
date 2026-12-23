// chg6b (docs/parity-mac/round-replay.md "chg6b"): chg6's A (the foe's rows between the turn end and its move on the player's locked turn after the charge print) is the foe's
// `ShouldSwitch` ladder, not the AI script: ROM per-frame `gCurrentMove` / `gRngValue` over 33 such turns at challenge 0 / 1 (mask 0) give turn end -> foe move = 12 + bench - SE
// (12 with a hard gate or no bench, 10 for a foe that does not choose), 30 / 33 exact; chg6's fixed tail is 13, so A = that - 13. Tier 1, no ROM.
import { describe, expect, it } from "vitest";
import { chargePrintFoeFirstAiPassRows, chargePrintToFoeFirstPrintRows } from "../src/engine/battleResolutionPresentation.ts";

const CLAMPERL = 373; // Water: the target
const SHADOW_TAG = 23;
const STATUS2_MULTIPLETURNS = 1 << 12;
const member = (hp: number) => ({ hp, species: 133, isEgg: false, moves: [33, 0, 0, 0], abilityNum: 0 });
const rules = (foeMoves: number[], benchHp: number[], options: { targetAbility?: number; foeStatus2?: number } = {}) => ({
  battlers: [
    { species: CLAMPERL, ability: options.targetAbility ?? 75, status2: 0, status3: 0, partyIndex: 0, moves: [291, 0, 0, 0], types: ["TYPE_WATER", "TYPE_WATER"] },
    { species: 239, ability: 9, status2: options.foeStatus2 ?? 0, status3: 0, partyIndex: 0, moves: foeMoves, types: ["TYPE_ELECTRIC", "TYPE_ELECTRIC"] },
  ],
  absentBattlerFlags: 0,
  battleTopology: { battlersCount: 2, battleTypeFlags: 8 },
  battleMoveDamage: 0,
  monToSwitchIntoId: [6, 6, 6, 6],
  party: { opponent: [member(100), ...benchHp.map(member), member(0), member(0), member(0)].slice(0, 6) },
}) as never;
const NO_SE = [204, 213, 175, 203]; // 2180242's Eevee against Water: Charm, Attract, Flail, Endure
const SE = [9, 98, 129, 113]; // 2180117's Elekid: Thunder Punch is super effective
const STATUS_SE = [86, 0, 0, 0]; // Thunder Wave: Electric against Water, power 0 (not a super-effective move for the AI)

describe("chg6b: the foe's ShouldSwitch rows after the player's charge print", () => {
  it("bench 2, no super-effective move: the full ladder, 1 row (2180242 / 2180233: ROM 14)", () => {
    expect(chargePrintFoeFirstAiPassRows(rules(NO_SE, [80, 80]))).toBe(1);
  });
  it("bench 2 with a super-effective move: the early exit, 0 rows (2180117 / 2180135: ROM 13)", () => {
    expect(chargePrintFoeFirstAiPassRows(rules(SE, [80, 80]))).toBe(0);
  });
  it("a power-0 move of a super-effective type is no exit", () => {
    expect(chargePrintFoeFirstAiPassRows(rules(STATUS_SE, [80, 80]))).toBe(1);
  });
  it("bench 1: 0 rows, -1 with the super-effective exit (T2V s3871 res10: ROM 12)", () => {
    expect(chargePrintFoeFirstAiPassRows(rules(NO_SE, [80, 0]))).toBe(0);
    expect(chargePrintFoeFirstAiPassRows(rules(SE, [80, 0]))).toBe(-1);
  });
  it("no bench, or a hard gate: ShouldSwitch returns before any helper, -1", () => {
    expect(chargePrintFoeFirstAiPassRows(rules(NO_SE, [0, 0]))).toBe(-1);
    expect(chargePrintFoeFirstAiPassRows(rules(NO_SE, [80, 80], { targetAbility: SHADOW_TAG }))).toBe(-1);
  });
  it("a foe that does not choose (its own locked move) runs no switch check and no AI, -3", () => {
    expect(chargePrintFoeFirstAiPassRows(rules(NO_SE, [80, 80], { foeStatus2: STATUS2_MULTIPLETURNS }))).toBe(-3);
  });
  it("chg6c: at AI mask >= 1 the ladder is not used (rls1's script rows already include it): A = 1 whatever the bench / exit / gate / lock", () => {
    expect(chargePrintFoeFirstAiPassRows(rules(SE, [80, 80]), 1)).toBe(1);
    expect(chargePrintFoeFirstAiPassRows(rules(SE, [80, 0]), 3)).toBe(1);
    expect(chargePrintFoeFirstAiPassRows(rules(NO_SE, [0, 0]), 1)).toBe(1);
    expect(chargePrintFoeFirstAiPassRows(rules(NO_SE, [80, 80], { targetAbility: SHADOW_TAG }), 1)).toBe(1);
    expect(chargePrintFoeFirstAiPassRows(rules(NO_SE, [80, 80], { foeStatus2: STATUS2_MULTIPLETURNS }), 1)).toBe(1);
    expect(chargePrintFoeFirstAiPassRows(rules(SE, [80, 80]), 0)).toBe(0);
  });
  it("the pause takes it: Dive (hold 68, u 4) after the super-effective exit waits 0 rows (2180117 ROM 399), after the full ladder 1", () => {
    const previous = {
      events: [{ sequence: 25, payload: { kind: "message", messageId: "STRINGID_FIRSTTURNOFTWO", actionSnapshot: { attacker: 0, currentMove: 291 } } }],
      commands: [{ type: "message", eventSequence: 25, lines: ["x"], timing: { minimumFrames: 0, holdFrames: 68 } }],
    } as never;
    expect(chargePrintToFoeFirstPrintRows(previous, 4, 0)).toBe(0);
    expect(chargePrintToFoeFirstPrintRows(previous, 4, 1)).toBe(1);
  });
});
