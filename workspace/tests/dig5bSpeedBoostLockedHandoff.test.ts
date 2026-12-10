// dig5b (docs/aud251-s11-scoreboard-refresh.md "dig5b"; T2J s3431 d1 ON): the locked turn right after the end-turn Speed Boost print (`BattleScript_SpeedBoostActivates`). With dig5's own segment
// for that turn the fixed locked handoff counts from the Speed Boost print and starts the next turn 9 rows after the ROM's (the ibl1 / ibd1 per-tail family). ROM lab dig5b-sboost-dig-on
// (Slowpoke L100 Harden / Dig vs Yanma L50 Dig x4, Speed Boost; ENGINE_RNG_SEED 5 reproduces the ROM's hp changes): turn 3's Speed Boost SE 239 2996, the foe's first Dig charge SE 175 3223 (gap 227;
// engine 234 before). Engine replay through b4mEngine.ts. No emulator.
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

describe("dig5b: the locked handoff after a Speed Boost tail", () => {
  it("Scene ON (lab dig5b-sboost-dig-on): Speed Boost SE 239 -> the next locked turn's first SE 175 within 2 of the ROM's 227 rows (was 234)", () => {
    const data = run("dig5b-sboost-dig-on", 5);
    const boost = data.se.find(([frame, id]) => id === 239 && frame > 2900 && frame < 3100)?.[0];
    const charge = data.se.find(([frame, id]) => id === 175 && frame > boost!)?.[0];
    expect(boost).toBeDefined();
    expect(Math.abs(charge! - boost! - 227)).toBeLessThanOrEqual(2);
  }, 120000);
});
