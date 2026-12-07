// sth1 (docs/aud251-s11-scoreboard-refresh.md "sth1"; t2g1 lead 1, T2G s2594 d14): the foe's Solar Beam release after the player's MoveEnd held-item heal (Shell Bell,
// BattleScript_ItemHealHP_Ret -> MoveEnd+0x6 -> EffectSolarBeam) prints on its ROM row; the twoTurnSecondPrintLead press lead (18 rows) belongs to the locked continuation, not to this transition.
// ROM rows of lab sth1-sbeam-shellbell-on (turn 2: used print glyph 1977, SE 201 on the release animation 2054). Engine replay through b4mEngine.ts. No emulator.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

type Engine = { se: Array<[number, number, number]>; cmds: Array<[number, number, number, string, ...unknown[]]> };
function run(lab: string, scene: "on" | "off"): Engine {
  const out = join(mkdtempSync(join(tmpdir(), "sth1-")), "eng.json");
  execFileSync("node", ["--experimental-strip-types", "--no-warnings", "tools/integration/b4mEngine.ts", lab, out, "--scene", scene], { stdio: "pipe" });
  return JSON.parse(readFileSync(out, "utf8")) as Engine;
}

describe("sth1: the foe's Solar Beam release after a Shell Bell heal tail (ROM lab)", () => {
  it("Scene ON: the used print on ROM row 1977 and its SE 201 within 1 row of ROM 2054 (the lead was +18 / +17)", () => {
    const data = run("sth1-sbeam-shellbell-on", "on");
    const messages = data.cmds.filter((row) => row[1] === 1 && row[3] === "message").map((row) => row[0]);
    expect(messages).toContain(1977);
    const se = data.se.find(([, id]) => id === 201)?.[0];
    expect(Math.abs(se! - 2054)).toBeLessThanOrEqual(1);
  }, 120000);
});
