import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// mtr1 (ISSUES #219 lead 1 + 2): BattleScript_EffectMetronome is `attackstring; pause B_WAIT_TIME_SHORT; attackanimation; waitanimation; setbyte; setbyte; metronome`,
// so in Scene ON the Metronome animation starts one 32-row pause after the print (the engine used to start it on the print: every Metronome SE 25 rows early),
// and the called move's own script then spends one ROM row per instruction before its print. ROM rows: tools/integration/mtr1/mtr1Labs.py labs on the ROM
// (Metronome user vs Seismic Toss foe, the lab seed picks the called move), engine seeds from the called-move map in the mtr1 doc section.
const METRONOME_SES: ReadonlyArray<readonly [number, number]> = [[94, 186], [128, 167], [150, 167], [173, 167]];
function engineSounds(lab: string, seed: number, scene: "on" | "off"): Array<readonly [number, number]> {
  const dir = mkdtempSync(join(tmpdir(), "mtr1-"));
  try {
    const out = join(dir, "eng.json");
    execFileSync("node", ["--experimental-strip-types", "--no-warnings", "tools/integration/b4mEngine.ts", lab, out, "--scene", scene],
      { stdio: "ignore", env: { ...process.env, ENGINE_RNG_SEED: String(seed) } });
    const { sounds } = JSON.parse(readFileSync(out, "utf8")) as { sounds: Array<[number, string, number]> };
    return sounds.filter(([, kind, id]) => kind === "se" && id !== 5).map(([row, , id]) => [row, id] as const);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

describe("mtr1 Metronome pause (Scene ON)", () => {
  it("Metronome's body SEs and the called Sandstorm's SE land on the ROM rows (ROM 94/128/150/173, then 253)", () => {
    const sounds = engineSounds("mtr1-s22-on", 61, "on");
    expect(sounds.slice(0, 5)).toEqual([...METRONOME_SES, [253, 219]]);
  });
  it("Leech Seed called by Metronome: the three SE_M_LEECH_SEEDs on ROM rows 287 / 297 / 307", () => {
    const sounds = engineSounds("mtr1-s40-on", 255, "on");
    expect(sounds.slice(0, 7)).toEqual([...METRONOME_SES, [287, 169], [297, 169], [307, 169]]);
  });
  it("Roar called by Metronome: the forced switch-in SE on ROM row 374", () => {
    const sounds = engineSounds("mtr1-s10-on", 1, "on");
    expect(sounds.slice(0, 6)).toEqual([...METRONOME_SES, [374, 15]]);
  });
});
