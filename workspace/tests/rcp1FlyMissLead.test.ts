// rcp1 (docs/aud251-s11-scoreboard-refresh.md "rcp1"): a FOE's locked second turn that misses (BattleScript_SemiInvulnerableMiss -> PrintMoveMissed) starts its used print
// 6 + instructionExecution + 1 rows after the player's confirm press, like the hit path (ROM labs rcp1-flymiss-on / rcp1-flymissls-on: every row after the miss lands exactly, mass 158 / 378 -> 0).
import { describe, expect, it } from "vitest";
import { TWO_TURN_MISS_PRINT_EXTRA_ROWS } from "../src/engine/battleResolutionPresentation";

describe("rcp1: the foe's second-turn miss print lead", () => {
  it("is one row past the hit path's lead", () => {
    expect(TWO_TURN_MISS_PRINT_EXTRA_ROWS).toBe(1);
  });
});
