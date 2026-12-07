// pz1 (docs/aud251-s11-scoreboard-refresh.md "pz1", ISSUES #219; ROM T2G s9034 d20): the end of a turn that prints a full-HP Wish and then the sandstorm tick.
// ROM labs pz1-wishsand-{on,off} (Wish turn 1, Sandstorm turn 2, a Splashing foe): the first `WishButFullHp+0x3` print is 11 rows after the last MoveEnd
// row's controller (it was 11 early) and the weather tick after the HP-full print's `waitmessage; end2` starts 5 rows later (ptc1; it was 5 early).
// Engine replay through b4mEngine.ts. No emulator.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

type Row = [number, number, number, string, unknown, unknown, { minimumFrames?: number; msgLead?: number } | null, unknown];
function run(scene: "on" | "off"): { cmds: Row[]; se: Array<[number, number, number]> } {
  const out = join(mkdtempSync(join(tmpdir(), "pz1-")), "eng.json");
  execFileSync("node", ["--experimental-strip-types", "--no-warnings", "tools/integration/b4mEngine.ts", `pz1-wishsand-${scene}`, out, "--scene", scene], { stdio: "pipe" });
  return JSON.parse(readFileSync(out, "utf8")) as { cmds: Row[]; se: Array<[number, number, number]> };
}

describe("pz1: Wish on a full-HP mon, then the weather tick", () => {
  it("Scene ON: WishButFullHp +0x3 / +0xc and the tick's print and SE 219 are the ROM rows (2392 / 2514 / 2603 - 5 / SE 2691)", () => {
    const { cmds, se } = run("on");
    const messages = cmds.filter((row) => row[3] === "message" && row[0] >= 2380 && row[0] <= 2600).map((row) => row[0]);
    expect(messages).toEqual([2392, 2514, 2598]);
    expect(cmds.find((row) => row[0] === 2598)![6]?.msgLead).toBe(5);
    expect(se.find((row) => row[1] === 219 && row[0] > 2600)?.[0]).toBe(2691);
  }, 120000);

  it("Scene OFF: the HP-full print and the tick's print keep the ROM rows (2349 / 2433; the tick's lead is 5 behind the print)", () => {
    const { cmds } = run("off");
    expect(cmds.find((row) => row[0] === 2349)?.[3]).toBe("message");
    const tick = cmds.find((row) => row[0] === 2433);
    expect(tick?.[3]).toBe("message");
    expect(tick![6]?.msgLead).toBe(5);
  }, 120000);
});
