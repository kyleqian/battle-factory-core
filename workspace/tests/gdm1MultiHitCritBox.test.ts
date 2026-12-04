// gdm1 (ROM labs gdm1-dkcrit-s{2,26}-{on,off}, T2V s2746 d0): a crit hit of a DoMultiHit loop (`critmessage; waitmessage LONG; printstring EMPTYSTRING3`) closes like a plain hit and hands the 2 post-wait rows to the box.
import { describe, expect, it } from "vitest";
import { hitAllLoopEmptyBoxTiming, multiHitLoopCritBeforeBox, nextMessageIsActionHead } from "../src/engine/battleResolutionPresentation";

type Row = [kind: string, label: string, execution: number, extra?: Record<string, unknown>, opcodeName?: string];
const events = (rows: Row[]) => rows.map(([kind, sourceLabel, instructionExecution, extra, opcodeName], sequence) => ({ sequence, payload: { kind, ...extra }, provenance: { sourceLabel, instructionExecution, opcodeName } })) as never;
const LOOP = "BattleScript_DoMultiHit";
const anim = (execution: number): Row => ["animation", LOOP, execution, { animationId: "MOVE_ANIMATION", battler: 0, target: 1, arguments: ["24", "0", "0", "0", "0", "0"] }];
const box = (execution: number): Row => ["message", LOOP, execution, { messageId: "STRINGID_EMPTYSTRING3" }];
const crit = (execution: number): Row => ["message", LOOP, execution, { messageId: "STRINGID_CRITICALHIT" }, "B_SCR_OP_CRITMESSAGE"];
const hits = (critOnHit2: boolean): Row[] => [
  ["message", LOOP, 90, { messageId: "STRINGID_USEDMOVE" }],
  anim(93), box(100), anim(104),
  ...(critOnHit2 ? [crit(110)] : []),
  box(112),
  ["message", "BattleScript_MultiHitPrintStrings", 120, { messageId: "STRINGID_HITXTIMES" }],
];

const critOnFirstHitOfThree: Row[] = [anim(93), crit(96), box(98), anim(104), box(112), anim(116), box(124), ["message", "BattleScript_MultiHitPrintStrings", 130, { messageId: "STRINGID_HITXTIMES" }]];
describe("gdm1: crit hit of a multi-hit loop", () => {
  it("rec7 / rcp2 b: hands the crit print's rows to the box of a hit that is not the last one too (ROM labs gdm1-dkcrit-s2-on, rcp2-dkp-on-s3 / -s5; gdm1 had no hand-off here, which only cancelled Fury Swipes' +2 per hit in T2Y s2736 d1)", () => {
    expect(multiHitLoopCritBeforeBox(events(critOnFirstHitOfThree), 1)).toBe(true);
  });
  it("closes the last hit's box at the PrintStrings print + 5 rows with or without a crit message before it", () => {
    expect(hitAllLoopEmptyBoxTiming(events(hits(false)), 4)).toEqual({ minimumFrames: 14, holdFrames: 0 });
    expect(hitAllLoopEmptyBoxTiming(events(hits(true)), 5)).toEqual({ minimumFrames: 14, holdFrames: 0 });
  });
  it("hands the crit print's 2 post-wait rows to the box of the same loop, not to another script's print", () => {
    expect(multiHitLoopCritBeforeBox(events(hits(true)), 4)).toBe(true);
    expect(multiHitLoopCritBeforeBox(events(hits(false)), 4)).toBe(false);
    const offScene = hits(true);
    offScene[1] = ["animation", LOOP, 93, { animationId: "SCENE_OFF_ATTACK_PAUSE" }];
    offScene[3] = ["animation", LOOP, 104, { animationId: "SCENE_OFF_ATTACK_PAUSE" }];
    expect(multiHitLoopCritBeforeBox(events(offScene), 4)).toBe(true);
    const other = hits(true);
    other[5] = ["message", "BattleScript_MoveEnd", 112, { messageId: "STRINGID_EMPTYSTRING3" }];
    expect(multiHitLoopCritBeforeBox(events(other), 4)).toBe(false);
  });
  it("gdm2: Scene OFF closes the last hit's box at the PrintStrings print - 1 with or without a crit message before it (T2X s7778 d4 Double Kick crit)", () => {
    const off = (critOnHit2: boolean) => {
      const rows = hits(critOnHit2);
      for (let i = 0; i < rows.length; i += 1) if (rows[i]![0] === "animation") rows[i] = ["animation", LOOP, rows[i]![2], { animationId: "SCENE_OFF_ATTACK_PAUSE" }];
      return rows;
    };
    expect(hitAllLoopEmptyBoxTiming(events(off(false)), 4)).toEqual({ minimumFrames: 7, holdFrames: 0 });
    expect(hitAllLoopEmptyBoxTiming(events(off(true)), 5)).toEqual({ minimumFrames: 7, holdFrames: 0 });
  });
  it("gdm2: the HITXTIMES hold takes the full rows before the turn-end Future Sight print (ROM 93 = 15 + 64 + 13 + 1), not the Leftovers tail's 4-row give-back", () => {
    const hitsPrint: Row = ["message", "BattleScript_MultiHitPrintStrings", 130, { messageId: "STRINGID_HITXTIMES" }];
    const tookFuture: Row = ["message", "BattleScript_MonTookFutureAttack", 160, { messageId: "STRINGID_PKMNTOOKATTACK" }];
    const leftovers: Row = ["message", "BattleScript_ItemHealHP_End2", 160, { messageId: "STRINGID_PKMNSITEMRESTOREDHEALTH" }];
    expect(nextMessageIsActionHead(events([hitsPrint, tookFuture]), 0)).toBe(true);
    expect(nextMessageIsActionHead(events([hitsPrint, leftovers]), 0)).toBe(false);
  });
});
