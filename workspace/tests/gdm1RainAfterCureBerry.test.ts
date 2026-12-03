// gdm1 (ROM labs gdm1-rain{berry,lum}-{on,off}, T2S s1242 d10 SE 127 -10): the turn-end rain print after a confusion cure berry opens 10 rows later than the print box alone gives.
import { describe, expect, it } from "vitest";
import { berryCureNextUsedPrintIconTiming, weatherPrintAfterConfusionCureBerryLeadRows } from "../src/engine/battleResolutionPresentation";

type Row = [kind: string, label: string, execution: number, extra?: Record<string, unknown>];
const events = (rows: Row[]) => rows.map(([kind, sourceLabel, instructionExecution, extra], sequence) => ({ sequence, payload: { kind, ...extra }, provenance: { sourceLabel, instructionExecution } })) as never;
const RAIN = "BattleScript_RainContinuesOrEnds";
const rainPrint = (execution = 1): Row => ["message", RAIN, execution, { messageId: "STRINGID_RAINCONTINUES" }];

describe("gdm1: rain print after a confusion cure berry", () => {
  it("leads the rain print 10 rows after a Persim-style berry print (a removeitem row in between is skipped)", () => {
    const rows: Row[] = [["message", "BattleScript_BerryCureConfusionRet", 5, { messageId: "STRINGID_PKMNSITEMSNAPPEDOUT" }], ["set-battler-item", "BattleScript_BerryCureConfusionRet", 6], rainPrint()];
    expect(weatherPrintAfterConfusionCureBerryLeadRows(events(rows), 2)).toBe(10);
    expect(weatherPrintAfterConfusionCureBerryLeadRows(events([["message", "BattleScript_MoveEnd", 5, { messageId: "STRINGID_USEDMOVE" }], rainPrint()]), 1)).toBe(0);
  });
  it("holds a Lum-style berry's status icon 10 rows before the rain print, but not before other prints", () => {
    const icon: Row = ["status-icon", "BattleScript_BerryCureChosenStatusRet", 20];
    const rows: Row[] = [["animation", "BattleScript_BerryCureChosenStatusRet", 5, { animationId: "HELD_ITEM_EFFECT" }], icon, rainPrint()];
    expect(berryCureNextUsedPrintIconTiming(events(rows), 1)).toEqual({ minimumFrames: 10 });
    expect(berryCureNextUsedPrintIconTiming(events(rows), 1, true)).toEqual({ minimumFrames: 10 });
    rows[2] = ["message", "BattleScript_SunlightContinues", 1, { messageId: "STRINGID_SUNLIGHTSTRONG" }];
    expect(berryCureNextUsedPrintIconTiming(events(rows), 1)).toBeNull();
  });
});
