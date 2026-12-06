// dig3 (docs/aud251-s11-scoreboard-refresh.md "dig3", t2j1 lead 1, T2J s9065 d24 -5): the player's Dig strike turn with the foe acting first. After the Dig charge turn the ROM starts the foe's first
// print later than the engine's fixed handoff by a row count that follows the foe's script (the foe's attack that misses the digger +5 ON / +4 OFF, a failed Fake Out +4 / +4, Harden +2 / +1,
// Heal Bell exact). ROM rows (first turn of labs dig1-player-{shadowpunch,fakeout,harden,bell}-{on,off}, ROM glyph rows from labCompare; the engine's message command starts on the glyph row). No emulator.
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
const turn2Messages = (data: Engine) => data.cmds.filter((row) => row[1] === 1 && row[3] === "message").map((row) => row[0]);
const strikeSe = (data: Engine) => data.se.find(([, id]) => id === 141)?.[0];
const turn2Se13 = (data: Engine) => data.se.filter(([row, id]) => id === 13 && row > 1500)[0]?.[0];

describe("dig3: the player's Dig strike turn, foe first (ROM labs)", () => {
  it.each([
    ["dig1-player-shadowpunch-on", [593, 659], 828],
    ["dig1-player-fakeout-on", [1631, 1692], 1846],
    ["dig1-player-harden-on", [670, 882], 1048],
    ["dig1-player-bell-on", [744, 1040], 1200],
  ] as const)("%s: Scene ON, the foe's first print and the strike's SE 141 on the ROM's rows", (lab, messages, se) => {
    const data = run(lab, "on");
    expect(turn2Messages(data).slice(0, 2)).toEqual(messages);
    expect(strikeSe(data)).toBe(se);
  }, 120000);
  it.each([
    ["dig1-player-shadowpunch-off", [351, 417]],
    ["dig1-player-fakeout-off", [1468, 1529]],
    ["dig1-player-harden-off", [436, 577]],
    ["dig1-player-bell-off", [351, 417]],
  ] as const)("%s: Scene OFF, the foe's first print on the ROM's rows", (lab, messages) => {
    expect(turn2Messages(run(lab, "off")).slice(0, 2)).toEqual(messages);
  }, 120000);
});

// dig3 (T2M s4963 d21 / T2N s7298 d21): the player's strike-first Dig turn right after the foe's Leech Seed drain / the holder's Leftovers heal starts 4 / 2 rows (Scene ON) and 3 / 1 rows (Scene OFF) sooner
// than the fixed handoff. ROM rows of labs dig3-{leech,lefty}-{on,off} (turn 2: SE 141 on the strike's animation, Scene OFF the SE 13 of the hit; the engine's first message row is its own 2-row-early lead).
describe("dig3: the player's Dig strike turn after a Leech Seed / Leftovers tail (ROM labs)", () => {
  it("Scene ON: SE 141 on the ROM's rows", () => {
    expect(strikeSe(run("dig3-leech-on", "on", 12))).toBe(1902);
    expect(strikeSe(run("dig3-lefty-on", "on"))).toBe(2213);
  }, 120000);
  it("Scene OFF: the strike's hit SE on the ROM's rows", () => {
    expect(turn2Se13(run("dig3-leech-off", "off", 12))).toBe(1773);
    expect(turn2Se13(run("dig3-lefty-off", "off"))).toBe(1801);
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
