// fpr1 (docs/aud251-s11-scoreboard-refresh.md "fpr1"; sth1 follow-up, T2M s7921 d14): the foe's locked Petal Dance continuation that misses the digging player, right after a Sunlight tick (no menu press),
// prints its used string 14 rows after the tick's last exec (ROM `BattleScript_PrintMoveMissed+0x1` ex2; engine message opens 5 rows after the tick): a 6 + u = 9 row lead, no extra row.
// ROM lab fpr1-pdsun-s1-on: used print 2305, `MoveMissed` print 2369 (64 apart). Engine replay through b4mEngine.ts. No emulator.
import { describe, expect, it } from "vitest";
import { runB4mEngine } from "./helpers/b4mEngine.ts";

type Row = [number, number, number, string, unknown, unknown, { msgLead?: number } | null, unknown];
function foeMessages(lab: string): Row[] {
  return (runB4mEngine(lab, undefined, "on") as { cmds: Row[] }).cmds.filter((row) => row[1] === 1 && row[3] === "message");
}

describe("fpr1: the locked foe's used print that misses a digger after a Sunlight tick (ROM lab)", () => {
  const messages = foeMessages("fpr1-pdsun-s1-on");
  const used = messages.find((row) => row[2] === 14)!;
  const missed = messages.find((row) => row[2] === 15)!;
  it("the used print carries a 9-row lead (it had 0: 8-9 rows early)", () => {
    // ROM first glyph 2305; lab1b: at the ROM's own start (damage equal to the ROM's) the engine's glyph is 2307, 2 rows late after the Sunlight tick before it (+3 at the tick print, labCompare); the old 2293 was a damage-mismatched seed's row.
    expect(used[6]?.msgLead).toBe(9);
    expect(Math.abs(used[0] + 9 - 2305)).toBeLessThanOrEqual(3);
  }, 120000);
  it("used -> MoveMissed first glyphs are the ROM's 64 rows apart", () => {
    expect(missed[0] - (used[0] + (used[6]?.msgLead ?? 0))).toBe(64);
  }, 120000);
});
