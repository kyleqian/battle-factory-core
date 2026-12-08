// mix3 (docs/aud251-s11-scoreboard-refresh.md "mix3", ISSUES #219; ROM T2O s4669 d4 `BattleScript_DamagingWeatherContinues+0x12` SE 242 +3): the player's Dig charge-turn print is the turn's last action and the Hail tick follows.
// ROM labs mix3-dighail-plr-on / mix3-dighail-plr-ss-on: tick print 2399 / 2403, first SE 242 2520 / 2524 (the engine's 3-row charge-print hold ran the tick 3 rows late); the locked strike turn's SE 141 stays on
// its row (3052 / 3050 against the engine's 3051 / 3049: the hold moved into the strike turn's lead). Engine replay through b4mEngine.ts (the damage-matching seed). No emulator.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

type Row = [number, number, number, string, unknown, unknown, unknown, unknown];
function run(lab: string, seed: string): { cmds: Row[]; se: Array<[number, number, number]> } {
  const out = join(mkdtempSync(join(tmpdir(), "mix3-")), "eng.json");
  execFileSync("node", ["--experimental-strip-types", "--no-warnings", "tools/integration/b4mEngine.ts", lab, out, "--scene", "on"], {
    stdio: "pipe", env: { ...process.env, ENGINE_RNG_SEED: seed },
  });
  return JSON.parse(readFileSync(out, "utf8")) as { cmds: Row[]; se: Array<[number, number, number]> };
}

describe("mix3: the player's charge print before the Hail tick", () => {
  it.each([
    ["mix3-dighail-plr-on", "45", 2399, 2520, 3051],
    ["mix3-dighail-plr-ss-on", "5", 2403, 2524, 3049],
  ] as const)("%s (seed %s): the tick print is the ROM's row %s (it was 3 late), SE 242 the ROM's %s, the strike turn's SE 141 at %s", (lab, seed, printRow, seRow, strikeRow) => {
    const { cmds, se } = run(lab, seed);
    expect(cmds.find((cmd) => cmd[0] === printRow)?.[3]).toBe("message");
    expect(se.filter(([, id]) => id === 242).map(([row]) => row).find((row) => row > 2400)).toBe(seRow);
    expect(se.find(([row, id]) => id === 141 && row > 2900)?.[0]).toBe(strikeRow);
  }, 120000);
});
