// pz1 (docs/aud251-s11-scoreboard-refresh.md "pz1", ISSUES #219; ROM T2G s8246 d6 SE 150 -21): the trapped mon's `BattleScript_WrapTurnDmg` tick right after the end-turn weather loop's last bar.
// ROM labs pz1-{wrapsand,wrapgate,firesand}-{on,off}: Scene ON launches the trap animation at the later of the script's exec row (bar end + 10 / 14) and the weather hit's SE 13 + 73 + 10 (the first trap SE is SE 13 + 76
// in every lab); Scene OFF's Pausex20 before "X is hurt by Y!" starts 3 rows later. Engine replay through b4mEngine.ts (the damage-matching seed where the lab's own seed differs). No emulator.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { TURN_TRAP_AFTER_WEATHER_HIT_SCRIPT_ROWS, TURN_TRAP_OFF_AFTER_WEATHER_HIT_LATE_ROWS } from "../src/engine/battleResolutionPresentation.ts";

type Row = [number, number, number, string, unknown, unknown, unknown, unknown];
function run(lab: string, scene: "on" | "off", seed: string): { cmds: Row[]; se: Array<[number, number, number]> } {
  const out = join(mkdtempSync(join(tmpdir(), "pz1-")), "eng.json");
  execFileSync("node", ["--experimental-strip-types", "--no-warnings", "tools/integration/b4mEngine.ts", lab, out, "--scene", scene], {
    stdio: "pipe", env: seed === "" ? process.env : { ...process.env, ENGINE_RNG_SEED: seed },
  });
  return JSON.parse(readFileSync(out, "utf8")) as { cmds: Row[]; se: Array<[number, number, number]> };
}

describe("pz1: the Wrap / Fire Spin tick after the weather loop", () => {
  it("pins the constants", () => {
    expect([TURN_TRAP_AFTER_WEATHER_HIT_SCRIPT_ROWS, TURN_TRAP_OFF_AFTER_WEATHER_HIT_LATE_ROWS]).toEqual([10, 3]);
  });

  // [lab, seed, the trap SEs (id, ROM row) of the first tick]
  it.each([
    ["pz1-wrapsand-on", "29", [[155, 1202], [155, 1209], [170, 1238]]],
    ["pz1-wrapgate-on", "", [[155, 1177], [155, 1184], [170, 1213]]],
    ["pz1-firesand-on", "", [[150, 1261]]],
  ] as const)("Scene ON %s (seed '%s'): the first tick's trap SEs are the ROM rows (they were 10 early / 4 late / 10 early)", (lab, seed, expected) => {
    const { se } = run(lab, "on", seed);
    const rows = se.filter(([row, id]) => (id === 155 || id === 170 || id === 150) && row > 1100 && row < 1400).map(([row, id]) => [id, row]);
    expect(rows.slice(0, expected.length)).toEqual(expected.map(([id, row]) => [id, row]));
  }, 120000);

  it.each([
    ["pz1-wrapsand-off", "29", 911],
    ["pz1-wrapgate-off", "", 878],
    ["pz1-firesand-off", "", 904],
  ] as const)("Scene OFF %s (seed '%s'): the tick's print command is the ROM's row %s (it was 3 early)", (lab, seed, row) => {
    const { cmds } = run(lab, "off", seed);
    expect(cmds.find((cmd) => cmd[0] === row)?.[3]).toBe("message");
  }, 120000);
});
