// pzw1 (docs/aud251-s11-scoreboard-refresh.md "pzw1", ISSUES #219; T2E s9801 OFF): after a Wish cast's Pausex20 gap the next action's in-love / confusion-ends head print
// opens on the same rows as the USEDMOVE head (it opened 49 rows early). ROM labs pzw1-wishlove-hd-off (print 1231, SE 239 1402; engine +1), pzw1-wishconf-off (print 1231).
// Engine replay through b4mEngine.ts. No emulator.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

type Row = [number, number, number, string, unknown, unknown, unknown, unknown];
function run(lab: string, seed = "0"): { cmds: Row[]; se: Array<[number, number, number]> } {
  const out = join(mkdtempSync(join(tmpdir(), "pzw1-")), "eng.json");
  execFileSync("node", ["--experimental-strip-types", "--no-warnings", "tools/integration/b4mEngine.ts", lab, out, "--scene", "off"], { stdio: "pipe", env: { ...process.env, ENGINE_RNG_SEED: seed } });
  return JSON.parse(readFileSync(out, "utf8")) as { cmds: Row[]; se: Array<[number, number, number]> };
}

describe("pzw1: the head print after a Wish cast (Scene OFF)", () => {
  it("in-love head opens at the ROM row 1231 and its SE 239 lands at 1403 (ROM 1402)", () => {
    const { cmds, se } = run("pzw1-wishlove-hd-off");
    expect(cmds.some((row) => row[0] === 1231 && row[3] === "message")).toBe(true);
    expect(se.some((row) => row[1] === 239 && row[0] === 1403)).toBe(true);
  }, 120000);

  it("confusion-ends head opens at the ROM row 1231", () => {
    const { cmds } = run("pzw1-wishconf-off", "2");
    expect(cmds.some((row) => row[0] === 1231 && row[3] === "message")).toBe(true);
  }, 120000);
});
