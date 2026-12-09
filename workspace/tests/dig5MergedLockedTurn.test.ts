// dig5 (docs/aud251-s11-scoreboard-refresh.md "dig5"; T2C s255 d20 ON/OFF, s397 d19 ON/OFF): a turn whose slots are both locked (here the foe's Dig release while the player charges its own two-turn move)
// ends in the next turn's foe command only, because the player's locked release has no menu. The orchestrator ran that second turn inside the first turn's presentation segment, so the tail print
// (the rain tick, a screen wearing off) was followed by the release's used print with no turn-end hold and no locked handoff: the print and every SE of the release were 26..32 rows early.
// ROM labs dig5-rain-dive-on (player Dive after Rain Dance vs the foe's Dig; ROM used print `HitFromAtkString+0x1` 2456, SE 178 / 216 on `HitFromAtkAnimation+0x1` 2497 / 2511, SE 12 2576, ENGINE_RNG_SEED 7
// reproduces the ROM's hp changes) and dig5-rain-dig-off (Scene OFF, ROM release print 2279, SE 13 2336). Engine replay through b4mEngine.ts. No emulator.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

type Engine = { se: Array<[number, number, number]>; cmds: Array<[number, number, number, string, ...unknown[]]> };
function run(lab: string, scene: "on" | "off", seed?: number): Engine {
  const out = join(mkdtempSync(join(tmpdir(), "dig5-")), "eng.json");
  execFileSync("node", ["--experimental-strip-types", "--no-warnings", "tools/integration/b4mEngine.ts", lab, out, "--scene", scene], {
    stdio: "pipe",
    env: seed === undefined ? process.env : { ...process.env, ENGINE_RNG_SEED: String(seed) },
  });
  return JSON.parse(readFileSync(out, "utf8")) as Engine;
}

describe("dig5: a fully locked turn after a tail print is its own segment", () => {
  it("Scene ON (lab dig5-rain-dive-on): the player's Dive release after the rain tick lands within 3 of ROM SE 178 2497 / SE 216 2511 / SE 12 2576 (were 32 early)", () => {
    const data = run("dig5-rain-dive-on", "on", 7);
    const first = (id: number) => data.se.find(([frame, seId]) => seId === id && frame > 2000)?.[0];
    expect(Math.abs(first(178)! - 2497)).toBeLessThanOrEqual(3);
    expect(Math.abs(first(216)! - 2511)).toBeLessThanOrEqual(3);
    expect(Math.abs(first(12)! - 2576)).toBeLessThanOrEqual(3);
  }, 120000);

  it("Scene OFF (lab dig5-rain-dig-off): the Dig release's hit SE 13 within 3 of ROM 2336 (was 30 early)", () => {
    const data = run("dig5-rain-dig-off", "off");
    const hit = data.se.find(([frame, id]) => id === 13 && frame > 2000)?.[0];
    expect(Math.abs(hit! - 2336)).toBeLessThanOrEqual(3);
  }, 120000);
});
