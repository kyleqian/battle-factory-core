// dig2 (docs/aud251-s11-scoreboard-refresh.md "dig2", t2l1 lead 3): the turn's Focus Punch set-up script before the foe's Dig charge turn is not a head detour of Dig's own action,
// so the charge body keeps its 16 - E sound lead and the charge print its E - 2 chain rows. ROM lab fpc1-fpdig-on turn 1 (SE 175 x5 287 .. 423, the charge print 471, the miss print 573):
// before the fix SE 175 +6 (293 ..), the charge print 463 (-8) and the miss print 565 (-8). No emulator.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

describe("dig2: Focus Punch set-up -> the foe's Dig charge turn (Scene ON)", () => {
  it("SE 175 train and the charge / miss prints sit on the ROM rows of fpc1-fpdig-on turn 1", () => {
    const out = join(mkdtempSync(join(tmpdir(), "dig2-")), "eng.json");
    execFileSync("node", ["--experimental-strip-types", "--no-warnings", "tools/integration/b4mEngine.ts", "fpc1-fpdig-on", out, "--scene", "on"], {
      stdio: "pipe", env: { ...process.env, ENGINE_RNG_SEED: "0" },
    });
    const data = JSON.parse(readFileSync(out, "utf8")) as { se: Array<[number, number, number]>; cmds: Array<[number, number, number, string, ...unknown[]]> };
    expect(data.se.filter(([frame, id]) => id === 175 && frame < 1000).map(([frame]) => frame)).toEqual([287, 321, 355, 389, 423]);
    const turn1 = data.cmds.filter((row) => row[1] === 0);
    const messages = turn1.filter((row) => row[3] === "message").map((row) => row[0]);
    expect(messages).toContain(471);
    expect(messages).toContain(573);
  }, 120000);
});
