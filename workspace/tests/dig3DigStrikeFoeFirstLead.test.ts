// dig3 / dig4 (docs/aud251-s11-scoreboard-refresh.md "dig3", "dig4"): the two kept Dig strike-turn rules (Leech Seed tail, Spikes at a digging foe). dig3's rule 1 (the player's Dig strike
// turn with the foe first, labs dig1-player-*) was dropped in dig4: every corpus window it fired on was already exact or near it (T2U s2058 OFF +63, T2V s3871 ON +20 / OFF +12, T2R s1333,
// T2J s9065 OFF). ROM rows of the labs below, engine replay through b4mEngine.ts. No emulator.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

type Engine = { se: Array<[number, number, number]>; cmds: Array<[number, number, number, string, ...unknown[]]> };
function run(lab: string, scene: "on" | "off", seed?: number): Engine {
  const out = join(mkdtempSync(join(tmpdir(), "dig3-")), "eng.json");
  execFileSync("node", ["--experimental-strip-types", "--no-warnings", "tools/integration/b4mEngine.ts", lab, out, "--scene", scene], { stdio: "pipe", env: seed === undefined ? process.env : { ...process.env, ENGINE_RNG_SEED: String(seed) } });
  return JSON.parse(readFileSync(out, "utf8")) as Engine;
}
const strikeSe = (data: Engine) => data.se.find(([, id]) => id === 141)?.[0];
const turn2Se13 = (data: Engine) => data.se.filter(([row, id]) => id === 13 && row > 1500)[0]?.[0];

// dig3 (T2M s4963 d21): the player's strike-first Dig turn right after the foe's Leech Seed drain starts 4 rows (Scene ON) / 3 rows (Scene OFF) sooner
// than the fixed handoff. ROM rows of labs dig3-leech-{on,off} (turn 2: SE 141 on the strike's animation, Scene OFF the SE 13 of the hit; the engine's first message row is its own 2-row-early lead).
describe("dig3: the player's Dig strike turn after a Leech Seed tail (ROM labs)", () => {
  it("Scene ON: SE 141 on the ROM's rows", () => {
    expect(strikeSe(run("dig3-leech-on", "on", 12))).toBe(1902);
  }, 120000);
  it("Scene OFF: the strike's hit SE on the ROM's rows", () => {
    expect(turn2Se13(run("dig3-leech-off", "off", 12))).toBe(1773);
  }, 120000);
});

// dig3 (T2L s1489 d19 +4): the player's Spikes at a digging foe prints "scattered" 4 rows sooner (ROM lab dig3-spikes-on: turn 2 glyph 1289, the foe's Dig strike SE 141 1485; Scene OFF exact without a rule).
describe("dig3: the player's Spikes at a digging foe (ROM lab)", () => {
  it("Scene ON: the scattered print and the foe's strike SE 141 on the ROM's rows", () => {
    const data = run("dig3-spikes-on", "on", 0);
    expect(data.cmds.filter((row) => row[1] === 1 && row[3] === "message").map((row) => row[0]).slice(0, 2)).toEqual([1153, 1289]);
    expect(strikeSe(data)).toBe(1485);
  }, 120000);
});
