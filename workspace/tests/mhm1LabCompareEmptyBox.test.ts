import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";

// mhm1: the multi-hit loop's EMPTYSTRING3 box is a 1-frame printer pulse in the ROM (rom_prints drops it); the engine's empty `message` command, flagged emptyBox by b4mEngine, is not counted as a print either.
function printsLine(emptyBox: boolean): string {
  const d = mkdtempSync(join(tmpdir(), "mhm1-labcmp-"));
  const rows = [] as number[][];
  const ptr = 0x08000000 + 0x100;
  for (let f = 1; f <= 300; f++) rows.push([f, ptr, 0, 0, ptr, 0, 0, 0, 0, (f >= 31 && f < 45) || (f >= 181 && f < 195) ? 1 : 0]);
  writeFileSync(join(d, "k.rom.json"), JSON.stringify({ rows, names: { [`0x${ptr.toString(16)}`]: "BattleScript_X" } }));
  writeFileSync(join(d, "k.se.json"), JSON.stringify({ events: [] }));
  const cmds = [[32, 0, 0, "message", null, null, null, null], [100, 0, 1, "message", null, null, emptyBox ? { emptyBox: true } : null, null], [182, 0, 2, "message", null, null, null, null]];
  writeFileSync(join(d, "k.eng.json"), JSON.stringify({ cmds, sounds: [], se: [], noBody: [], hps: [] }));
  const r = spawnSync("python3", ["tools/integration/labCompare.py", "table", d, "k"], { cwd: process.cwd(), encoding: "utf8" });
  expect(r.status, r.stderr).toBe(0);
  return r.stdout.split("\n").find((l) => l.startsWith("PRINTS")) ?? r.stdout;
}

describe("labCompare: loop empty box (mhm1)", () => {
  it("an emptyBox engine message is not a print; the same message unflagged is an extra print", () => {
    expect(printsLine(true)).toMatch(/exact 2 \/ offset 0 \/ missing 0 \/ extra 0/);
    expect(printsLine(false)).toMatch(/extra 1/);
  });
});
