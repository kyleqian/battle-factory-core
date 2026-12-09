// dig5 (docs/aud251-s11-scoreboard-refresh.md "dig5"; T2D s48 d10 / T2Q s4333 d27 Scene ON: the foe's Fly release after the player's Earthquake missed it, SE 135 / 136 / 13 +15): BattleScript_HitAllWithUndergroundBonusMissed ends
// with `end` and no BattleScript_MoveEnd receipt, so the release's used print kept the press lead the action transition already carries after a MoveEnd (ROM miss print -> release print gap 107, engine 123).
// ROM lab dig5-eqmiss-fly-on (Rattata L100 Earthquake vs Wartortle L100 Fly, turn 2: SE 135 ROM 1765, SE 136 1787, SE 13 1825). Engine replay through b4mEngine.ts. No emulator.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

type Engine = { se: Array<[number, number, number]> };
function run(lab: string): Engine {
  const out = join(mkdtempSync(join(tmpdir(), "dig5um-")), "eng.json");
  execFileSync("node", ["--experimental-strip-types", "--no-warnings", "tools/integration/b4mEngine.ts", lab, out, "--scene", "on"], { stdio: "pipe" });
  return JSON.parse(readFileSync(out, "utf8")) as Engine;
}

describe("dig5: the foe's release after an Earthquake miss", () => {
  it("lab dig5-eqmiss-fly-on: SE 135 / 136 / 13 within 3 of ROM 1765 / 1787 / 1825 (were 16 late)", () => {
    const data = run("dig5-eqmiss-fly-on");
    const first = (id: number) => data.se.find(([frame, seId]) => seId === id && frame > 1500)?.[0];
    expect(Math.abs(first(135)! - 1765)).toBeLessThanOrEqual(3);
    expect(Math.abs(first(136)! - 1787)).toBeLessThanOrEqual(3);
    expect(Math.abs(first(13)! - 1825)).toBeLessThanOrEqual(3);
  }, 120000);
});
