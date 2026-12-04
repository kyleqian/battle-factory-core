// prz3 (docs/aud251-s11-scoreboard-refresh.md "prz3"): a Shell Bell heal whose next command is the foe's `BattleScript_MoveUsedIsParalyzed` head opens that head on the
// same rows as a used print (3 + 1 + ACTION_TRANSITION_ROWS + u, less the head's own -1 hold). Lab tools/battle-lab/prz3-sbell-s1-on.json (Dragonite Shell Bell vs a paralysed
// Tackle Snorlax); the engine's RNG only rolls a full-paralysis head after the heal for some seeds, so the seeds pin the shape: the head's offset to the ROM now equals the
// heal print's offset less 1 (seed 6: heal print +2 -> head +1, was -8; seed 16: heal print -2 -> head -3, was -12; ROM heal print 3894 / head 4026).
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

function cmds(seed: number): { frame: number; type: string }[] {
  const out = join(mkdtempSync(join(tmpdir(), "prz3-")), "eng.json");
  execFileSync("node", ["--experimental-strip-types", "--no-warnings", "tools/integration/b4mEngine.ts", "prz3-sbell-s1-on", out, "--scene", "on"], {
    env: { ...process.env, ENGINE_RNG_SEED: String(seed) }, stdio: "pipe",
  });
  return (JSON.parse(readFileSync(out, "utf8")).cmds as [number, number, number, string][]).map((row) => ({ frame: row[0], type: row[3] }));
}

function headAfterLastHeal(seed: number): { heal: number; head: number } {
  const rows = cmds(seed);
  const hp = rows.map((row, index) => ({ row, index })).filter(({ row }) => row.type === "hp").map(({ index }) => index);
  const index = hp[hp.length - 1]!;
  return { heal: rows[index - 1]!.frame, head: rows[index + 1]!.frame };
}

describe("prz3: Shell Bell heal before a paralysis head", () => {
  it("seed 6 and 16: the head print opens on the heal print's rows less the head's own hold (ROM heal 3894, head 4026)", () => {
    expect(headAfterLastHeal(6)).toEqual({ heal: 3896, head: 4027 });
    expect(headAfterLastHeal(16)).toEqual({ heal: 3892, head: 4023 });
  });
});
