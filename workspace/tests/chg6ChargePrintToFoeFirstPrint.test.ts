// chg6 (ISSUES #254; docs/parity-mac/round-replay.md "chg6"): Scene ON, a no-menu locked turn opened by the foe's used print after the player's charge print. ROM per-frame
// `gBattlescriptCurrInstr` from the charge print's waitmessage end W: `return`, `setsemiinvulnerablebit` (t = 1, semi-invulnerable moves only, battle_scripts_1.s:1992-1995), `goto
// BattleScript_MoveEnd`, `setbyte`, `moveend` (+1 row per sprite call), `end`, the turn end, `BattleTurnPassed`, the action pass (A AI lag rows), the foe's script head (u): the foe's
// glyph at W + 21 + t + S + u + A; the engine's fixed tail gives W + 22 + S + (H - 64), H the charge print's hold. So the pause is t + u - 1 + A - (H - 64), A = 1 (snd5's labs).
// Round replay (Scene ON, ROM / engine foe glyph after the change): Bounce 2180242 354 / 354 (was 350), Fly 2180233 575 / 575 (574), Razor Wind 2180135 759 / 760 (754), Dive 2180117
// 399 / 400 (399), Solar Beam 2180120 960 / 954 (952; 5 rows of A on that ROM round and a 5-row Focus Band tail before the charge turn). Tier 1, no ROM.
import { describe, expect, it } from "vitest";
import { CHARGE_PRINT_FOE_FIRST_AI_PASS_ROWS, chargePrintToFoeFirstPrintRows } from "../src/engine/battleResolutionPresentation.ts";

const previous = (currentMove: number, holdFrames: number, attacker = 0) => ({
  events: [
    { sequence: 24, payload: { kind: "animation" } },
    { sequence: 25, payload: { kind: "message", messageId: "STRINGID_FIRSTTURNOFTWO", actionSnapshot: { attacker, currentMove } }, provenance: { sourceLabel: "BattleScriptFirstChargingTurn" } },
    { sequence: 26, payload: { kind: "set-battler-sprite-visibility" } },
  ],
  commands: [{ type: "message", eventSequence: 25, lines: ["x"], timing: { minimumFrames: 0, holdFrames } }],
}) as never;

describe("chg6: the foe's first print after the player's charge print", () => {
  it("takes one AI-pass row (snd5's measured value)", () => {
    expect(CHARGE_PRINT_FOE_FIRST_AI_PASS_ROWS).toBe(1);
  });
  it("Bounce (hold 64 + 3, t 1) waits 1 + 6 - 1 + 1 - 3 = 4 rows for Charm (u 6)", () => {
    expect(chargePrintToFoeFirstPrintRows(previous(340, 67), 6)).toBe(4);
  });
  it("Fly (hold 64 + 3 + the opener shortfall 3) waits 1 row for Cotton Spore (u 6)", () => {
    expect(chargePrintToFoeFirstPrintRows(previous(19, 70), 6)).toBe(1);
  });
  it("Dive (hold 64 + 3 + shortfall 1) waits 1 row for the missed Swift (u 4)", () => {
    expect(chargePrintToFoeFirstPrintRows(previous(291, 68), 4)).toBe(1);
  });
  it("Dig after Light Screen (chg4: hold 67, u 2) adds nothing", () => {
    expect(chargePrintToFoeFirstPrintRows(previous(91, 67), 2)).toBe(0);
  });
  it("Razor Wind and Solar Beam (hold 64, no setsemiinvulnerablebit) wait u: snd5's Solar Beam rule unchanged", () => {
    expect(chargePrintToFoeFirstPrintRows(previous(13, 64), 6)).toBe(6);
    expect(chargePrintToFoeFirstPrintRows(previous(76, 64), 2)).toBe(2);
    expect(chargePrintToFoeFirstPrintRows(previous(76, 64), 6)).toBe(6);
  });
  it("a foe's charge print is not this rule", () => {
    expect(chargePrintToFoeFirstPrintRows(previous(340, 67, 1), 6)).toBeNull();
  });
});
