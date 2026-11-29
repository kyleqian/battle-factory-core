// cbr1 (ISSUES #219): a cure berry right after a status application reaches its animation row E + 2 rows after the status icon (ROM labs cbr1-*-on: secondary Burn / Paralysis / Poison and Will-O-Wisp E = 8,
// Thunder Wave / Toxic E = 10), so the chain starts 12 - E rows earlier than the generic lead; Sleep (T2Z s5877 d2) is not that shape.
import { describe, expect, it } from "vitest";
import { BERRY_CURE_AFTER_STATUS_ICON_ROWS, berryCureAfterStatusIconEarlyRows } from "../src/engine/battleResolutionPresentation";

type Row = [kind: string, label: string, execution: number];
const events = (rows: Row[]) => rows.map(([kind, sourceLabel, instructionExecution], sequence) => ({ sequence, payload: { kind }, provenance: { sourceLabel, instructionExecution } })) as never;
const chain = (effect: string, cure: string, icon: number, animation: number): Row[] => [
  ["message", effect, icon - 2], ["status-icon-update", "BattleScript_UpdateEffectStatusIconRet", icon],
  ["set-battler-sprite-visibility", "BattleScript_MoveEnd", icon + 5], ["animation", cure, animation],
];

describe("cbr1: cure berry after a status application", () => {
  it("names the ROM row count", () => {
    expect(BERRY_CURE_AFTER_STATUS_ICON_ROWS).toBe(12);
  });
  it("starts the chain 4 rows early after a secondary Burn (E = 8) and 2 after Toxic (E = 10)", () => {
    const burn = events(chain("BattleScript_MoveEffectBurn", "BattleScript_BerryCureChosenStatusRet", 80, 88));
    expect(berryCureAfterStatusIconEarlyRows(burn, 3)).toBe(4);
    const toxic = events(chain("BattleScript_MoveEffectToxic", "BattleScript_BerryCurePsnRet", 80, 90));
    expect(berryCureAfterStatusIconEarlyRows(toxic, 3)).toBe(2);
  });
  it("leaves Sleep and a berry with no status icon before it on the generic lead", () => {
    expect(berryCureAfterStatusIconEarlyRows(events(chain("BattleScript_MoveEffectSleep", "BattleScript_BerryCureChosenStatusRet", 80, 88)), 3)).toBe(0);
    expect(berryCureAfterStatusIconEarlyRows(events([["animation", "BattleScript_BerryCureChosenStatusRet", 88]]), 0)).toBe(0);
  });
});
