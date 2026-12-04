// cnf2 (ROM labs cnf2-td-psychic-s{1,2}-{on,off}, cnf2-tdp-psychic-s{1,2}-{on,off}; T2N s5427 d4 / T2O s1034 d13): Teeter Dance's MoveEnd receipt is inside its target loop,
// so the next action's transition pause carries the loop tail: 7 rows after the opponent's Teeter Dance (it visits the player, then itself), 2 after the player's (13 + 7, 13 + 2).
import { describe, expect, it } from "vitest";
import { trn176Production } from "../tools/integration/trn176Predict.ts";

const TEETER_DANCE = 298;
const TACKLE = 33;
const pauses = (rows: readonly { type: string; frames: number }[]) =>
  rows.flatMap((row, i) => (row.type === "move-animation" && rows[i + 1]?.type === "sprite-visibility" ? [row.frames] : []));

describe("cnf2: Teeter Dance loop tail before the next action", () => {
  it("the transition pause carries the loop tail rows, both scenes", () => {
    for (const scene of ["on", "off"] as const) {
      expect([scene, "opponent", pauses(trn176Production("PRIMEAPE", TACKLE, "ONIX", TEETER_DANCE, false, scene).rows)]).toEqual([scene, "opponent", [20]]);
      expect([scene, "player", pauses(trn176Production("PRIMEAPE", TEETER_DANCE, "ONIX", TACKLE, true, scene).rows)]).toEqual([scene, "player", [15]]);
    }
  });
});
