// mix3 (docs/aud251-s11-scoreboard-refresh.md "mix3", ISSUES #219, the mtr3 Metronome-route residual): Scene ON, the action after Bide's set-up turn (`BideSetUp`, a print-less animation) opens 16 rows after the
// animation's last active row; the engine's was 15 rows early (the lead-class anchor of lse4 covered only bodies with a body lead). ROM labs mix3-bide-direct-on (Bide x4 vs Seismic Toss: foe print row 131) and
// mtr1-s439-on (Metronome calls Bide in the ROM; engine seed 183 calls it too: foe print row 322). Engine replay through b4mEngine.ts. No emulator.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

type Row = [number, number, number, string, unknown, unknown, unknown, unknown];
function run(lab: string, seed: string): Row[] {
  const out = join(mkdtempSync(join(tmpdir(), "mix3bide-")), "eng.json");
  execFileSync("node", ["--experimental-strip-types", "--no-warnings", "tools/integration/b4mEngine.ts", lab, out, "--scene", "on"], { stdio: "pipe", env: { ...process.env, ENGINE_RNG_SEED: seed } });
  return (JSON.parse(readFileSync(out, "utf8")) as { cmds: Row[] }).cmds;
}

describe("mix3: the action after Bide's set-up turn (Scene ON)", () => {
  it.each([
    ["mix3-bide-direct-on", "0", 131],
    ["mtr1-s439-on", "183", 322],
  ] as const)("%s (engine seed %s): the foe's print command is the ROM's row %s", (lab, seed, row) => {
    expect(run(lab, seed).find((cmd) => cmd[0] === row)?.[3]).toBe("message");
  }, 120000);
});
