// lfo2 (docs/aud251-s11-scoreboard-refresh.md "lfo2"): Scene OFF, the end-turn Leftovers print after ANY message -> MoveEnd script opens on the ROM row
// (ItemHealHP_Ret+0xa = MoveEnd + 44 + the MoveEnd receipts): ROM labs hie5-{curse,swordsdance,yawn}-foe-on (OFF twin), engine default seed (damage equal to the ROM's).
// Before the rule: 596 / 515 / 417 (+6 each).
// Second rule: the Leech Seed drain print -> waitmessage -> end2 shape (lsk1-leechuse-foe-on, last turn 2116; before 2125, +9; hih1-leech-off turn 1: 587, before 596).
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

function lastMessageStart(lab: string): number {
  const out = join(mkdtempSync(join(tmpdir(), "lfo2-")), "eng.json");
  execFileSync("node", ["--experimental-strip-types", "--no-warnings", "tools/integration/b4mEngine.ts", lab, out, "--scene", "off"], { stdio: "pipe" });
  const rows = JSON.parse(readFileSync(out, "utf8")).cmds as Array<[number, number, number, string]>;
  let hp = rows.length - 1;
  while (rows[hp]![3] !== "hp") hp -= 1;
  let message = hp - 1;
  while (rows[message]![3] !== "message") message -= 1;
  return rows[message]![0];
}

describe("lfo2: Scene OFF Leftovers print after a message -> MoveEnd script", () => {
  it.each([["hie5-curse-foe-on", 590], ["hie5-swordsdance-foe-on", 509], ["hie5-yawn-foe-on", 411]])("%s: print at ROM row %i", (lab, row) => {
    expect(lastMessageStart(lab)).toBe(row);
  }, 120000);
  it.each([["lsk1-leechuse-foe-on", 2116]])("%s: print after the end2 shape at ROM row %i", (lab, row) => {
    expect(lastMessageStart(lab)).toBe(row);
  }, 120000);
});
