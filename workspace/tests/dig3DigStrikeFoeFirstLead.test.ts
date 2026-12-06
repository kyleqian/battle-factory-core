// dig3 (docs/aud251-s11-scoreboard-refresh.md "dig3", t2j1 lead 1, T2J s9065 d24 -5): the player's Dig strike turn with the foe acting first. After the Dig charge turn the ROM starts the foe's first
// print later than the engine's fixed handoff by a row count that follows the foe's script (the foe's attack that misses the digger +5 ON / +4 OFF, a failed Fake Out +4 / +4, Harden +2 / +1,
// Heal Bell exact). ROM rows (first turn of labs dig1-player-{shadowpunch,fakeout,harden,bell}-{on,off}, ROM glyph rows from labCompare; the engine's message command starts on the glyph row). No emulator.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

type Engine = { se: Array<[number, number, number]>; cmds: Array<[number, number, number, string, ...unknown[]]> };
function run(lab: string, scene: "on" | "off"): Engine {
  const out = join(mkdtempSync(join(tmpdir(), "dig3-")), "eng.json");
  execFileSync("node", ["--experimental-strip-types", "--no-warnings", "tools/integration/b4mEngine.ts", lab, out, "--scene", scene], { stdio: "pipe" });
  return JSON.parse(readFileSync(out, "utf8")) as Engine;
}
const turn2Messages = (data: Engine) => data.cmds.filter((row) => row[1] === 1 && row[3] === "message").map((row) => row[0]);
const strikeSe = (data: Engine) => data.se.find(([, id]) => id === 141)?.[0];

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
