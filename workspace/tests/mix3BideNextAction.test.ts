// mix3 (docs/aud251-s11-scoreboard-refresh.md "mix3", ISSUES #219, the mtr3 Metronome-route residual): Scene ON, the action after Bide's set-up turn (`BideSetUp`, a print-less animation) opens 16 rows after the
// animation's last active row; the engine's was 15 rows early (the lead-class anchor of lse4 covered only bodies with a body lead). ROM labs mix3-bide-direct-on (Bide x4 vs Seismic Toss: foe print row 131) and
// mtr1-s439-on (Metronome calls Bide in the ROM; engine seed 1428747028 calls it too: foe print row 322). Engine replay through b4mEngine.ts. No emulator.
import { describe, expect, it } from "vitest";
import { runB4mEngine } from "./helpers/b4mEngine.ts";

type Row = [number, number, number, string, unknown, unknown, unknown, unknown];
function run(lab: string, seed: string): Row[] {
  return (runB4mEngine(lab, Number(seed), "on") as { cmds: Row[] }).cmds;
}

describe("mix3: the action after Bide's set-up turn (Scene ON)", () => {
  it.each([
    ["mix3-bide-direct-on", "0", 131],
    ["mtr1-s439-on", "1428747028", 322],
  ] as const)("%s (engine seed %s): the foe's print command is the ROM's row %s", (lab, seed, row) => {
    expect(run(lab, seed).find((cmd) => cmd[0] === row)?.[3]).toBe("message");
  }, 120000);
});
