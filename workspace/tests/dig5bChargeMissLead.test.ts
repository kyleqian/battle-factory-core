// dig5b (docs/aud251-s11-scoreboard-refresh.md "dig5b"; T2D s7048 d13 ON): the foe's Dig charge opens the player's locked turn (dig5's own segment; chb2 presents the charge's 8 chain rows
// BEFORE the box, so no chain carry is left), and the player's Dig release then misses the underground foe. dvd1's missing-MoveEnd-receipt lead (30 rows, of which those 8 are already on the
// clock) was keyed on the carry and dropped: the miss print and every later row of the turn were 21 rows early. ROM lab dig5-rain-digslow-on (Slowpoke L100 Rain Dance / Dig vs Wartortle L50 Dig x4;
// ENGINE_RNG_SEED 5 reproduces the ROM's hp changes): the foe's turn-3 charge SE 175 2697 (last of five), `PrintMoveMissed+0x1` print 2855, the rain tick SE 127 3099 (gap 402). Engine replay through b4mEngine.ts. No emulator.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

type Engine = { se: Array<[number, number, number]> };
function run(lab: string, seed: number): Engine {
  const out = join(mkdtempSync(join(tmpdir(), "dig5b-")), "eng.json");
  execFileSync("node", ["--experimental-strip-types", "--no-warnings", "tools/integration/b4mEngine.ts", lab, out, "--scene", "on"], {
    stdio: "pipe",
    env: { ...process.env, ENGINE_RNG_SEED: String(seed) },
  });
  return JSON.parse(readFileSync(out, "utf8")) as Engine;
}

describe("dig5b: dvd1's miss lead after a charge whose chain rows were presented before the box", () => {
  it("Scene ON (lab dig5-rain-digslow-on): the foe's last charge SE 175 -> the rain tick SE 127 after the player's miss is within 2 of the ROM's 402 rows (was 381)", () => {
    const data = run("dig5-rain-digslow-on", 5);
    const charge = data.se.filter(([frame, id]) => id === 175 && frame > 2500 && frame < 2800).at(-1)?.[0];
    const tick = data.se.find(([frame, id]) => id === 127 && frame > 2900)?.[0];
    expect(charge).toBeDefined();
    expect(Math.abs(tick! - charge! - 402)).toBeLessThanOrEqual(2);
  }, 120000);
});
