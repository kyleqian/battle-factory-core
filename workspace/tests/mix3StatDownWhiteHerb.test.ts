// mix3 (docs/aud251-s11-scoreboard-refresh.md "mix3", ISSUES #219; ROM T2I s8561 d3 / s1185 d19, T2E s7662 d5 `BattleScript_WhiteHerbRet` +5): a White Herb restoring a stat-drop move's own drop
// (BattleScript_StatDownPrintString -> MoveEnd -> WhiteHerbRet) runs 6 rows sooner than the post-print lead gave. ROM labs mix3-herb-tw-{foe,plr}-on (Tail Whip into a White Herb holder): Scene ON SE 152 / print
// +0xa rows below, Scene OFF print rows (the engine's were +5 / +6 late). Engine replay through b4mEngine.ts. No emulator.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

type Row = [number, number, number, string, unknown, unknown, unknown, unknown];
function run(lab: string, scene: "on" | "off"): { cmds: Row[]; se: Array<[number, number, number]> } {
  const out = join(mkdtempSync(join(tmpdir(), "mix3wh-")), "eng.json");
  execFileSync("node", ["--experimental-strip-types", "--no-warnings", "tools/integration/b4mEngine.ts", lab, out, "--scene", scene], { stdio: "pipe" });
  return JSON.parse(readFileSync(out, "utf8")) as { cmds: Row[]; se: Array<[number, number, number]> };
}

describe("mix3: a White Herb after a stat-drop move's own drop", () => {
  it.each([
    ["mix3-herb-tw-plr-on", 348, 554, 329],
    ["mix3-herb-tw-foe-on", 629, 835, 570],
  ] as const)("%s: ROM SE 152 %s / print %s (Scene ON), print %s (Scene OFF)", (lab, se152, printOn, printOff) => {
    const on = run(lab, "on");
    expect(on.se.find(([, id]) => id === 152)?.[0]).toBe(se152);
    expect(on.cmds.find((cmd) => cmd[0] === printOn)?.[3]).toBe("message");
    expect(run(lab, "off").cmds.find((cmd) => cmd[0] === printOff)?.[3]).toBe("message");
  }, 240000);
});
