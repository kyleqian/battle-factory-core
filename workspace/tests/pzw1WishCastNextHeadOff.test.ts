// pzw1 (docs/aud251-s11-scoreboard-refresh.md "pzw1", ISSUES #219; T2E s9801 OFF): after a Wish cast's Pausex20 gap the next action's in-love / confusion-ends head print
// opens on the same rows as the USEDMOVE head (it opened 49 rows early). ROM labs pzw1-wishlove-hd-off (print 1231, SE 239 1402; engine +1), pzw1-wishconf-off (print 1231).
// Engine replay through b4mEngine.ts. No emulator.
import { describe, expect, it } from "vitest";
import { runB4mEngine } from "./helpers/b4mEngine.ts";

type Row = [number, number, number, string, unknown, unknown, unknown, unknown];
function run(lab: string, _seed = "0"): { cmds: Row[]; se: Array<[number, number, number]> } {
  return runB4mEngine(lab, undefined, "off") as { cmds: Row[]; se: Array<[number, number, number]> };
}

describe("pzw1: the head print after a Wish cast (Scene OFF)", () => {
  it("in-love head opens at the ROM row 1231 and its SE 239 lands at 1403 (ROM 1402)", () => {
    const { cmds, se } = run("pzw1-wishlove-hd-off");
    expect(cmds.some((row) => row[0] === 1231 && row[3] === "message")).toBe(true);
    expect(se.some((row) => row[1] === 239 && row[0] === 1403)).toBe(true);
  }, 120000);

  it("confusion-ends head opens at the ROM row 1231", () => {
    const { cmds } = run("pzw1-wishconf-off", "124482551");
    expect(cmds.some((row) => row[0] === 1231 && row[3] === "message")).toBe(true);
  }, 120000);
});
