// lsk1 (docs/aud251-s11-scoreboard-refresh.md "lsk1"): Flatter on an already confused target (BattleScript_EffectFlatter+0x40 print -> FlatterTryConfuse -> MoveEnd, no confusion animation) hands the
// next action over on the ROM's rows. ROM lab tools/battle-lab/lsk1-flatsand5-on.json (turn 2; damage-matched engine seed 3): the confused attacker's BattleScript_MoveUsedIsConfused+0xc status animation
// SE 176 opens on ROM frame 2475 (Scene ON; it was +5 = 2480, T2V s2174 d7). Scene OFF: the head print (MoveUsedIsConfused+0x3) is on ROM frame 2200.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

function run(scene: "on" | "off"): { cmds: Array<[number, number, number, string]>; se: number[][] } {
  const out = join(mkdtempSync(join(tmpdir(), "lsk1f-")), "eng.json");
  execFileSync("node", ["--experimental-strip-types", "--no-warnings", "tools/integration/b4mEngine.ts", "lsk1-flatsand5-on", out, "--scene", scene], {
    env: { ...process.env, ENGINE_RNG_SEED: "3" }, stdio: "pipe",
  });
  return JSON.parse(readFileSync(out, "utf8"));
}

describe("lsk1: the confused head after a Flatter that cannot confuse", () => {
  it("Scene ON: SE 176 of the second turn's confusion head starts on ROM frame 2475", () => {
    const se = run("on").se.filter((row) => row[0]! > 2300 && row[1] === 176).map((row) => row[0]);
    expect(se[0]).toBe(2475);
  });

  it("Scene OFF: the head's message command follows the Flatter message by the ROM's rows (print 2200)", () => {
    const messages = run("off").cmds.filter((row) => row[3] === "message" && row[0] > 2090 && row[0] < 2250).map((row) => row[0]);
    expect(messages).toEqual([2098, 2200]);
  });
});
