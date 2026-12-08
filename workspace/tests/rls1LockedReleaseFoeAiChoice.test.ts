// rls1 (docs/aud251-s11-scoreboard-refresh.md "rls1"; t2f1 lead 3, T2G s7808 d11): the player's locked Solar Beam release (no action menu) waits for the foe's move choice,
// whose AI runs AI_CalcDmg + TypeCalc once per foe move with power > 1 (Cmd_if_can_faint, battle_ai_script_commands.c:1743-1786). ROM rows of lab sth1-chg-psychic-on
// (the foe's four moves are Psychic): turn 2's used print glyph 547, SE 201 on the release animation 620, its hit SE 13 at 817; sth1-chg-growl-on (Growl x4, no AI damage calc) stays on the fixed handoff. No emulator.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { lockedHandoffFoeAiChoiceDelta } from "../src/engine/battleResolutionPresentation.ts";

type Engine = { se: Array<[number, number, number]>; cmds: Array<[number, number, number, string, ...unknown[]]> };
function run(lab: string, scene: "on" | "off"): Engine {
  const out = join(mkdtempSync(join(tmpdir(), "rls1-")), "eng.json");
  execFileSync("node", ["--experimental-strip-types", "--no-warnings", "tools/integration/b4mEngine.ts", lab, out, "--scene", scene], { stdio: "pipe" });
  return JSON.parse(readFileSync(out, "utf8")) as Engine;
}
const MOVE_SOLAR_BEAM = 76;
// GetAiScriptsInBattleFactory (battle_factory.c:889-911): challenge 2-3 -> AI_SCRIPT_CHECK_BAD_MOVE (the labs' challengeNum 2), 4+ -> 7, 0-1 -> 0.
const AI_CHECK_BAD_MOVE = 1;
const foe = (moves: number[], status2 = 0) => ({ moves, pp: moves.map(() => 10), status2 });

describe("rls1: the locked release's foe AI move-choice wait", () => {
  it("rows: 3 per damaging foe move beyond two; Mirror Coat (power 1), a locked foe and a non-two-turn lock add none", () => {
    expect(lockedHandoffFoeAiChoiceDelta(MOVE_SOLAR_BEAM, foe([94, 94, 94, 94]), 0, AI_CHECK_BAD_MOVE)).toBe(6);
    expect(lockedHandoffFoeAiChoiceDelta(MOVE_SOLAR_BEAM, foe([94, 94, 94, 45]), 0, AI_CHECK_BAD_MOVE)).toBe(3);
    expect(lockedHandoffFoeAiChoiceDelta(MOVE_SOLAR_BEAM, foe([94, 94, 45, 45]), 0, AI_CHECK_BAD_MOVE)).toBe(0);
    expect(lockedHandoffFoeAiChoiceDelta(MOVE_SOLAR_BEAM, foe([94, 243, 243, 243]), 0, AI_CHECK_BAD_MOVE)).toBe(0);
    expect(lockedHandoffFoeAiChoiceDelta(MOVE_SOLAR_BEAM, foe([94, 94, 94, 94], 0x0000_1000), 0, AI_CHECK_BAD_MOVE)).toBe(0);
    expect(lockedHandoffFoeAiChoiceDelta(37, foe([94, 94, 94, 94]), 0, AI_CHECK_BAD_MOVE)).toBe(0);
    expect(lockedHandoffFoeAiChoiceDelta(undefined, foe([94, 94, 94, 94]), 0, AI_CHECK_BAD_MOVE)).toBe(0);
    expect(lockedHandoffFoeAiChoiceDelta(340, foe([264, 264, 264, 264]), 0, AI_CHECK_BAD_MOVE)).toBe(0);
  });

  it("rls2: challenge 0 / 1 (aiFlags 0) runs no AI script, so no wait; challenge 4+ (mask 7) waits as challenge 2", () => {
    expect(lockedHandoffFoeAiChoiceDelta(MOVE_SOLAR_BEAM, foe([94, 94, 94, 94]), 0, 0)).toBe(0);
    expect(lockedHandoffFoeAiChoiceDelta(MOVE_SOLAR_BEAM, foe([94, 94, 94, 94]), 0, 7)).toBe(6);
  });

  it("semi-invulnerable locks (labs rls1-semi-fly-on / rls1-semi-dig-on, Psychic x4 foe): the strike SE rows within 2 of ROM 415 (SE 135) / 591 (SE 141) (were 10 early)", () => {
    const fly = run("rls1-semi-fly-on", "on").se.find(([frame, id]) => id === 135 && frame > 300)?.[0];
    expect(Math.abs(fly! - 415)).toBeLessThanOrEqual(2);
    const dig = run("rls1-semi-dig-on", "on").se.find(([frame, id]) => id === 141 && frame > 400)?.[0];
    expect(Math.abs(dig! - 591)).toBeLessThanOrEqual(2);
  }, 120000);

  it("Scene ON, four damaging foe moves: the release print on ROM row 547 (command 539 + lead 8) and its SE rows within 1 of ROM 620 / 817 (were 540 / 614 / 811)", () => {
    const data = run("sth1-chg-psychic-on", "on");
    expect(data.cmds.find((row) => row[1] === 1 && row[3] === "message")?.[0]).toBe(539);
    const se201 = data.se.find(([frame, id]) => id === 201 && frame > 500)?.[0];
    expect(Math.abs(se201! - 620)).toBeLessThanOrEqual(1);
    const se13 = data.se.find(([frame, id]) => id === 13 && frame > 700)?.[0];
    expect(Math.abs(se13! - 817)).toBeLessThanOrEqual(1);
  }, 120000);

  it("Scene OFF keeps the fixed handoff (lab sth1-chg-psychic-off: hit SE 13 at 570, ROM 575; the OFF corpus rows disagree with the press-free OFF lab, see the doc comment)", () => {
    expect(lockedHandoffFoeAiChoiceDelta(MOVE_SOLAR_BEAM, foe([94, 94, 94, 94]), 0x80, AI_CHECK_BAD_MOVE)).toBe(0);
    const data = run("sth1-chg-psychic-off", "off");
    const se13 = data.se.filter(([frame, id]) => id === 13 && frame > 500).map(([frame]) => frame)[0];
    expect(se13).toBe(570);
  }, 120000);

  it("Scene ON, four non-damaging foe moves keep the fixed handoff (lab sth1-chg-growl-on: command 532)", () => {
    const data = run("sth1-chg-growl-on", "on");
    expect(data.cmds.find((row) => row[1] === 1 && row[3] === "message")?.[0]).toBe(532);
  }, 120000);
});
