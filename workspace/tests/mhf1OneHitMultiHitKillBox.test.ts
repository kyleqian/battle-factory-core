// mhf1 (ISSUES #219; ROM labs mhf1-{dk1,bm1}-{p,f}-{on,off}, T2T s8651 d4): in both scenes a DoMultiHit loop that ends after hit 1 (the kill) closes its box at the PrintStrings print (-1) like hit 2+, not at the 24-row text minimum.
import { describe, expect, it } from "vitest";
import { hitAllLoopEmptyBoxTiming } from "../src/engine/battleResolutionPresentation";

type Row = [kind: string, label: string, execution: number, extra?: Record<string, unknown>];
const events = (rows: Row[]) => rows.map(([kind, sourceLabel, instructionExecution, extra], sequence) => ({ sequence, payload: { kind, ...extra }, provenance: { sourceLabel, instructionExecution } })) as never;
const loop = (loopLabel: string, printLabel: string, pause: string, kill = true): Row[] => [
  ["message", loopLabel, 90, { messageId: "STRINGID_USEDMOVE" }],
  ["animation", loopLabel, 93, pause === "MOVE_ANIMATION" ? { animationId: pause, battler: 0, target: 1, arguments: ["24", "0", "0", "0", "0", "0"] } : { animationId: pause }],
  ["message", loopLabel, 100, { messageId: "STRINGID_EMPTYSTRING3" }],
  ["message", printLabel, 111, { messageId: "STRINGID_HITXTIMES" }],
  ...(kill ? [["play-faint-cry", "BattleScript_FaintTarget", 130] as Row] : [["message", "BattleScript_MoveEnd", 130, { messageId: "STRINGID_SANDSTORMRAGES" }] as Row]),
];

describe("mhf1: one-hit multi-hit kill closing box", () => {
  it("lasts to the PrintStrings print less 1 row in Scene OFF and ON", () => {
    expect(hitAllLoopEmptyBoxTiming(events(loop("BattleScript_DoMultiHit", "BattleScript_MultiHitPrintStrings", "SCENE_OFF_ATTACK_PAUSE")), 2)).toEqual({ minimumFrames: 10, holdFrames: 0 });
  });
  it("leaves a one-hit loop that does not end in a faint on the generic box (T2X s7778)", () => {
    expect(hitAllLoopEmptyBoxTiming(events(loop("BattleScript_DoMultiHit", "BattleScript_MultiHitPrintStrings", "SCENE_OFF_ATTACK_PAUSE", false)), 2)).toBeNull();
  });
  it("applies in Scene ON too and keeps the generic box for Triple Kick", () => {
    expect(hitAllLoopEmptyBoxTiming(events(loop("BattleScript_DoMultiHit", "BattleScript_MultiHitPrintStrings", "MOVE_ANIMATION")), 2)).toEqual({ minimumFrames: 10, holdFrames: 0 });
    expect(hitAllLoopEmptyBoxTiming(events(loop("BattleScript_DoTripleKickAttack", "BattleScript_TripleKickPrintStrings", "SCENE_OFF_ATTACK_PAUSE")), 2)).toBeNull();
  });
});
