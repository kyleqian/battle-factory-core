// dgo1 (docs/aud251-s11-scoreboard-refresh.md "dgo1"): Scene OFF, the foe's Razor Wind release that misses a Dig charge turn's digger prints 9 rows later (ROM lab dig3-rwmiss-off: miss print 350, the strike's hit SE 13 581 /
// 1703 / 2825). ROM rows of the lab, engine replay through b4mEngine.ts. No emulator.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

type Engine = { se: Array<[number, number, number]> };
function run(lab: string, scene: "on" | "off", seed: number): Engine {
  const out = join(mkdtempSync(join(tmpdir(), "dgo1-")), "eng.json");
  execFileSync("node", ["--experimental-strip-types", "--no-warnings", "tools/integration/b4mEngine.ts", lab, out, "--scene", scene], { stdio: "pipe", env: { ...process.env, ENGINE_RNG_SEED: String(seed) } });
  return JSON.parse(readFileSync(out, "utf8")) as Engine;
}

describe("dgo1: the foe's Razor Wind miss at a digger, Scene OFF (ROM lab)", () => {
  it("the Dig strike's hit SE 13 on the ROM's rows in every turn", () => {
    expect(run("dig3-rwmiss-off", "off", 0).se.filter(([, id]) => id === 13).map(([row]) => row)).toEqual([581, 1703, 2825]);
  }, 120000);
});
