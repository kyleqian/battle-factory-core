// dig5b (docs/aud251-s11-scoreboard-refresh.md "dig5b"; T2J s3431 d1 / d19 ON): the player's locked Dig release right after the FOE's Baton Pass / Future Sight (the foe acts first in the locked
// turn). Neither move has a BODY_LEAD_RULE, so twoTurnSecondPrintLead kept its 7-row placeholder cover, but both bodies already sit on the ROM's rows up to the MoveEnd: the release print and every
// later row of the turn were 7 rows late. ROM lab dig5b-bp-dig-on (Slowpoke L100 Dig vs Rattata L50 Baton Pass x4; tools/integration/dig5b/mklabs.py): the second Baton Pass's send-in SE 15 829,
// the release's SE 141 1037 (gap 208; engine 215 with the cover). Engine replay through b4mEngine.ts. No emulator.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

type Engine = { se: Array<[number, number, number]> };
function run(lab: string): Engine {
  const out = join(mkdtempSync(join(tmpdir(), "dig5b-")), "eng.json");
  execFileSync("node", ["--experimental-strip-types", "--no-warnings", "tools/integration/b4mEngine.ts", lab, out, "--scene", "on"], { stdio: "pipe" });
  return JSON.parse(readFileSync(out, "utf8")) as Engine;
}

describe("dig5b: no placeholder cover on a locked release after Baton Pass", () => {
  it("Scene ON (lab dig5b-bp-dig-on): the second Baton Pass's SE 15 -> the Dig release SE 141 is within 2 of the ROM's 208 rows (was 215)", () => {
    const data = run("dig5b-bp-dig-on");
    const sendIn = data.se.find(([frame, id]) => id === 15 && frame > 700 && frame < 900)?.[0];
    const hit = data.se.find(([frame, id]) => id === 141 && frame > 900)?.[0];
    expect(sendIn).toBeDefined();
    expect(Math.abs(hit! - sendIn! - 208)).toBeLessThanOrEqual(2);
  }, 120000);
});
