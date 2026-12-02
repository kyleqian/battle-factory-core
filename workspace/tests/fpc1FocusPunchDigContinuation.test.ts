// fpc1 (docs/aud251-s11-scoreboard-refresh.md "fpc1", t2k24 lead 4): the foe's Dig strike turn opening with the player's Focus Punch pre-pass runs the confirm walk
// with the handoff-held pre-pass in Scene ON, and the strike's used print drops the locked-continuation lead the pre-pass hold already carries.
// Lab fpc1-fpdig-on turn 2 (ROM SE 171 1157 exact, SE 141 1448, SE 13 1486): setup row 1146 -> 1153, strike body 1418 -> 1408, hit 1497 -> 1487 (SE 171 -3 -> 0, SE 141 +12 -> +2).
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

describe("fpc1: Scene ON Focus Punch pre-pass in a locked continuation (player Focus Punch into the foe's Dig strike)", () => {
  it("turn 2 setup, strike body and hit rows", () => {
    const out = join(mkdtempSync(join(tmpdir(), "fpc1-")), "eng.json");
    execFileSync("node", ["--experimental-strip-types", "--no-warnings", "tools/integration/b4mEngine.ts", "fpc1-fpdig-on", out, "--scene", "on"], {
      stdio: "pipe", env: { ...process.env, ENGINE_RNG_SEED: "0" },
    });
    const rows = JSON.parse(readFileSync(out, "utf8")).cmds as Array<[number, number, number, string, ...unknown[]]>;
    const turn2 = rows.filter((row) => row[1] === 1);
    const at = (type: string) => turn2.find((row) => row[3] === type)![0];
    expect(turn2.find((row) => row[3] === "general-animation")![0]).toBe(1153);
    expect(at("move-animation")).toBe(1408);
    expect(at("hit-animation")).toBe(1487);
  }, 120000);
});
