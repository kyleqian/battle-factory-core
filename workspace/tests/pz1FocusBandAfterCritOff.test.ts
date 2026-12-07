// pz1 (docs/aud251-s11-scoreboard-refresh.md "pz1", ISSUES #219; ROM T2G s7065 d7 / s7943 d17): Scene OFF, a Focus Band activation right behind a critical-hit print prints 116 rows after the crit print
// (ROM lab pz1-fbcrit-s2-off: crit `HitFromAtkAnimation+0xb` 915, `FocusBandActivates+0xa` 1031). The Pausex20 hold had counted the crit's waitmessage retries twice (97 rows, print 1091: +60).
// Engine replay through b4mEngine.ts with ENGINE_RNG_SEED=12 (the seed whose crit roll agrees with the ROM lab's). No emulator.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FOCUS_BAND_AFTER_CRIT_OFF_PAUSE_EARLY_ROWS } from "../src/engine/battleResolutionPresentation.ts";

type Row = [number, number, number, string, unknown, unknown, { minimumFrames?: number } | null, unknown];
function cmds(lab: string, seed: string): Row[] {
  const out = join(mkdtempSync(join(tmpdir(), "pz1-")), "eng.json");
  execFileSync("node", ["--experimental-strip-types", "--no-warnings", "tools/integration/b4mEngine.ts", lab, out, "--scene", "off"], { stdio: "pipe", env: seed === "" ? process.env : { ...process.env, ENGINE_RNG_SEED: seed } });
  return (JSON.parse(readFileSync(out, "utf8")) as { cmds: Row[] }).cmds;
}

describe("pz1: Focus Band after a crit print, Scene OFF (ROM lab)", () => {
  const rows = cmds("pz1-fbcrit-s2-off", "12");
  const crit = rows.find((row) => row[0] === 915)!;
  const band = rows.find((row) => row[0] === 1031);
  it("pins the early rows", () => {
    expect(FOCUS_BAND_AFTER_CRIT_OFF_PAUSE_EARLY_ROWS).toBe(60);
  });
  it("the Focus Band print is the ROM's 116 rows after the crit print (it was 176)", () => {
    expect(crit[3]).toBe("message");
    expect(band?.[3]).toBe("message");
    expect(band![0] - crit[0]).toBe(116);
  }, 120000);
  it("the next action's used print is the ROM's 122 rows after the Focus Band print (it was 127: the print's +5 hold was counted again by the head)", () => {
    const next = rows.find((row) => row[0] === 1153);
    expect(next?.[3]).toBe("message");
  }, 120000);
  it("wsh1-fb-off: the Focus Band print 226 -> the next action's print 343 (ROM; it was 348)", () => {
    expect(cmds("wsh1-fb-off", "").find((row) => row[0] === 343)?.[3]).toBe("message");
  }, 120000);
  it("the hold between them is 37 rows (it was 97)", () => {
    const hold = rows[rows.indexOf(band!) - 1]!;
    expect(hold[3]).toBe("move-animation");
    expect(hold[6]?.minimumFrames).toBe(37);
  }, 120000);
});
