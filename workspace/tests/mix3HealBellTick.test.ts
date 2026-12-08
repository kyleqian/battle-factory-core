// mix3 (docs/aud251-s11-scoreboard-refresh.md "mix3", ISSUES #219; ROM T2E s4180 d3 `BattleScript_DamagingWeatherContinues+0x5` -4): the end-turn Hail tick after a Heal Bell starts HEAL_BELL_TAIL_ROWS (4) behind the status-icon
// anchor like the next action's print (hbt1). ROM labs mix3-healbellhail-{on,off}: the Heal Bell turn's tick print is row 2480 (Scene ON) / 2210 (Scene OFF); the engine's was 4 / 4 early. Engine replay through b4mEngine.ts. No emulator.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

type Row = [number, number, number, string, unknown, unknown, unknown, unknown];
function run(lab: string, scene: "on" | "off"): { cmds: Row[]; se: Array<[number, number, number]> } {
  const out = join(mkdtempSync(join(tmpdir(), "mix3hb-")), "eng.json");
  execFileSync("node", ["--experimental-strip-types", "--no-warnings", "tools/integration/b4mEngine.ts", lab, out, "--scene", scene], { stdio: "pipe" });
  return JSON.parse(readFileSync(out, "utf8")) as { cmds: Row[]; se: Array<[number, number, number]> };
}

describe("mix3: the Hail tick after a Heal Bell", () => {
  it.each([
    ["mix3-healbellhail-on", "on", 2480],
    ["mix3-healbellhail-off", "off", 2210],
  ] as const)("%s (Scene %s): the tick's print command is the ROM's row %s", (lab, scene, row) => {
    const { cmds } = run(lab, scene);
    expect(cmds.find((cmd) => cmd[0] === row)?.[3]).toBe("message");
  }, 120000);

  it("Scene ON: the tick's first SE 242 follows the print by the ROM's 121 rows", () => {
    const { se } = run("mix3-healbellhail-on", "on");
    expect(se.find(([row, id]) => id === 242 && row > 2400)?.[0]).toBe(2601);
  }, 120000);
});
