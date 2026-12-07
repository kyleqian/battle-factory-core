// sth1 (docs/aud251-s11-scoreboard-refresh.md "sth1"; t2g1 / T2I s2704 d5, T2M s4963 d16): the foe's locked Thrash / Rollout continuation that misses the digging player prints its
// used string and `BattleScript_MoveMissed` 59 / 63 rows apart (ROM labs sth1-dig-thrash-on 625 -> 684, sth1-dig-rollout-on 628 -> 691); the charge turn's 8-row chain carry is not added to that hold.
// Engine replay through b4mEngine.ts. No emulator.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

type Engine = { cmds: Array<[number, number, number, string, ...unknown[]]> };
function run(lab: string): Engine {
  const out = join(mkdtempSync(join(tmpdir(), "sth1-")), "eng.json");
  execFileSync("node", ["--experimental-strip-types", "--no-warnings", "tools/integration/b4mEngine.ts", lab, out, "--scene", "on"], { stdio: "pipe" });
  return JSON.parse(readFileSync(out, "utf8")) as Engine;
}
function usedToMissedGap(lab: string): number {
  const messages = run(lab).cmds.filter((row) => row[1] === 0 && row[3] === "message");
  const used = messages.find((row) => row[2] === 12)!;
  const missed = messages.find((row) => row[2] === 13)!;
  return missed[0] - used[0];
}

describe("sth1: the foe's locked move that misses a digger (ROM labs)", () => {
  it("Scene ON: Thrash used -> MoveMissed print gap is the ROM's 59 (it was 67)", () => {
    expect(usedToMissedGap("sth1-dig-thrash-on")).toBe(59);
  }, 120000);
  it("Scene ON: Rollout used -> MoveMissed print gap is the ROM's 63 (it was 71)", () => {
    expect(usedToMissedGap("sth1-dig-rollout-on")).toBe(63);
  }, 120000);
});
