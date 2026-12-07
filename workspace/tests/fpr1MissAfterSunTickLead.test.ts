// fpr1 (docs/aud251-s11-scoreboard-refresh.md "fpr1"; sth1 follow-up, T2M s7921 d14): the foe's locked Petal Dance continuation that misses the digging player, right after a Sunlight tick (no menu press),
// prints its used string 14 rows after the tick's last exec (ROM `BattleScript_PrintMoveMissed+0x1` ex2; engine message opens 5 rows after the tick): a 6 + u = 9 row lead, no extra row.
// ROM lab fpr1-pdsun-s1-on: used print 2305, `MoveMissed` print 2369 (64 apart). Engine replay through b4mEngine.ts. No emulator.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

type Row = [number, number, number, string, unknown, unknown, { msgLead?: number } | null, unknown];
function foeMessages(lab: string): Row[] {
  const out = join(mkdtempSync(join(tmpdir(), "fpr1-")), "eng.json");
  execFileSync("node", ["--experimental-strip-types", "--no-warnings", "tools/integration/b4mEngine.ts", lab, out, "--scene", "on"], { stdio: "pipe" });
  return (JSON.parse(readFileSync(out, "utf8")) as { cmds: Row[] }).cmds.filter((row) => row[1] === 1 && row[3] === "message");
}

describe("fpr1: the locked foe's used print that misses a digger after a Sunlight tick (ROM lab)", () => {
  const messages = foeMessages("fpr1-pdsun-s1-on");
  const used = messages.find((row) => row[2] === 14)!;
  const missed = messages.find((row) => row[2] === 15)!;
  it("the used print carries a 9-row lead (it had 0: 8-9 rows early)", () => {
    expect(used[0]).toBe(2293);
    expect(used[6]?.msgLead).toBe(9);
  }, 120000);
  it("used -> MoveMissed first glyphs are the ROM's 64 rows apart", () => {
    expect(missed[0] - (used[0] + (used[6]?.msgLead ?? 0))).toBe(64);
  }, 120000);
});
