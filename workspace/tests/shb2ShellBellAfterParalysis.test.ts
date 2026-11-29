// shb2 (docs/aud251-s11-scoreboard-refresh.md "shb2"): the Shell Bell chain after a paralysis secondary effect starts on the ROM's rows.
// ROM labs tools/battle-lab/shb2-{bslf,dbrf,bslp}-*.json (Body Slam / Dragon Breath paralyzes the Shell Bell holder's target, Dragonite L50, Zapdos Dragon Rage opens; the engine seeds
// below reproduce the ROM's hp changes AND its paralysis roll, tools/integration/shb2/seekPar.sh). The ROM keeps SE 119 (status animation) -> SE 152 (first Shell Bell tick) 166 rows
// apart (ItemHealHP_Ret+0x7 after MoveEffectParalysis+0x2) and the paralysis message -> heal message 155 rows apart in Scene OFF; before shb2 the engine put the chain +3 / +4 rows late.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

function engine(lab: string, seed: number, scene: "on" | "off"): { se: number[][]; cmds: unknown[][] } {
  const out = join(mkdtempSync(join(tmpdir(), "shb2-")), "eng.json");
  execFileSync("node", ["--experimental-strip-types", "--no-warnings", "tools/integration/b4mEngine.ts", lab, out, "--scene", scene], {
    env: { ...process.env, ENGINE_RNG_SEED: String(seed) }, stdio: "pipe",
  });
  return JSON.parse(readFileSync(out, "utf8"));
}

function onGaps(lab: string, seed: number): { chain: number[] } {
  const se = engine(lab, seed, "on").se;
  const par = se.find((row) => row[1] === 119)![0]!;
  const chain = se.filter((row) => row[0]! > par && [152, 228, 102].includes(row[1]!)).map((row) => row[0]! - par);
  return { chain };
}

function offMessageGap(lab: string, seed: number): number {
  const cmds = engine(lab, seed, "off").cmds;
  const icon = cmds.findIndex((cmd) => cmd[3] === "status-icon");
  const before = cmds.slice(0, icon).filter((cmd) => cmd[3] === "message").pop()!;
  const after = cmds.slice(icon).find((cmd) => cmd[3] === "message")!;
  return (after[0] as number) - (before[0] as number);
}

describe("shb2: Shell Bell chain after a paralysis secondary effect", () => {
  it.each([
    ["shb2-bslf-s7-on", 33],
    ["shb2-bslf-s8-on", 19],
    ["shb2-dbrf-s7-on", 42],
  ])("Scene ON %s (seed %i): SE 152 x3 / 228 / 102 on the ROM rows 166 / 198 / 230 / 262 / 334 after the paralysis SE 119", (lab, seed) => {
    const { chain } = onGaps(lab, seed);
    expect(chain.slice(0, 5)).toEqual([166, 198, 230, 262, 334]);
  });

  it("Scene ON shb2-bslp-s1-on (seed 43, the holder is the player): the ROM rows are 170 / 202 / 234 / 266 / 338 after the paralysis SE 119", () => {
    expect(onGaps("shb2-bslp-s1-on", 43).chain.slice(0, 5)).toEqual([170, 202, 234, 266, 338]);
  });

  it.each([
    ["shb2-bslf-s7-off", 33],
    ["shb2-bslf-s8-off", 19],
    ["shb2-dbrf-s7-off", 42],
  ])("Scene OFF %s (seed %i): the Shell Bell heal message starts 155 rows after the paralysis message", (lab, seed) => {
    expect(offMessageGap(lab, seed)).toBe(155);
  });
});
