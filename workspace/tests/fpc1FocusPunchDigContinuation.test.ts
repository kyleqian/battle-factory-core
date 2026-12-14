// fpc1 (docs/aud251-s11-scoreboard-refresh.md "fpc1", t2k24 lead 4): the foe's Dig strike turn opening with the player's Focus Punch pre-pass runs the confirm walk
// with the handoff-held pre-pass in Scene ON, and the strike's used print drops the locked-continuation lead the pre-pass hold already carries.
// Lab fpc1-fpdig-on turn 2 (ROM SE 171 1157 exact, SE 141 1448, SE 13 1486): setup row 1146 -> 1153, strike body 1418 -> 1408, hit 1497 -> 1487 (SE 171 -3 -> 0, SE 141 +12 -> +2).
import { describe, expect, it } from "vitest";
import { runB4mEngine } from "./helpers/b4mEngine.ts";

describe("fpc1: Scene ON Focus Punch pre-pass in a locked continuation (player Focus Punch into the foe's Dig strike)", () => {
  it("turn 2 setup, strike body and hit rows", () => {
    const rows = runB4mEngine("fpc1-fpdig-on", 0, "on").cmds as Array<[number, number, number, string, ...unknown[]]>;
    const turn2 = rows.filter((row) => row[1] === 1);
    const at = (type: string) => turn2.find((row) => row[3] === type)![0];
    expect(turn2.find((row) => row[3] === "general-animation")![0]).toBe(1153);
    expect(at("move-animation")).toBe(1408);
    expect(at("hit-animation")).toBe(1487);
  }, 120000);
});
