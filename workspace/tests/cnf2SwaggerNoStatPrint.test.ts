// cnf2 (docs/aud251-s11-scoreboard-refresh.md "cnf2"): Swagger on a target whose Attack is already +6 (Belly Drum) prints no stat message; the confusion status animation's SE 176 opens on the ROM's
// rows (tools/battle-lab/cnf2-swm-s1-on.json: ROM SE 176 at 609; it was 604) and the confusion print on 708. Scene OFF (cnf2-swm-s1-off) has no SE; its confusion print is on 391.
import { describe, expect, it } from "vitest";
import { runB4mEngine } from "./helpers/b4mEngine.ts";

function run(lab: string, scene: "on" | "off"): { cmds: Array<[number, number, number, string]>; se: number[][] } {
  return runB4mEngine(lab, undefined, scene);
}

describe("cnf2: Swagger with no stat print", () => {
  it("Scene ON: SE 176 on ROM frame 609 and the confusion print on 708", () => {
    const result = run("cnf2-swm-s1-on", "on");
    expect(result.se.filter((row) => row[1] === 176)[0]![0]).toBe(609);
    expect(result.cmds.filter((row) => row[3] === "message" && row[0] > 600).map((row) => row[0])[0]).toBe(708);
  });
  it("Scene OFF (lab cnf2-swm-s1-off): the confusion print is on 391", () => {
    expect(run("cnf2-swm-s1-off", "off").cmds.filter((row) => row[3] === "message" && row[0] > 350).map((row) => row[0])[0]).toBe(391);
  });
});
