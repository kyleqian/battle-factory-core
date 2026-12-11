// mvs2: the other side of the mvs1 called-move labs is derived (tools/integration/mvs1-other-side.json + move priority), shared by mvs1Labs.py and appTrace.ts.
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { mvs1OtherSide } from "../tools/integration/mvs1OtherSide.ts";

const VITAL_THROW = 233;
const SEISMIC_TOSS = 69;

describe("mvs1OtherSide", () => {
  it("a priority < 0 move gets the same-move foe at the default level (Vital Throw, from src/data/gen/moves.json)", () => {
    expect(mvs1OtherSide("vitalthrow", VITAL_THROW)).toEqual({ move: VITAL_THROW, level: 25 });
  });
  it("a priority >= 0 move gets the Seismic Toss foe", () => {
    expect(mvs1OtherSide("tackle", 33)).toEqual({ move: SEISMIC_TOSS, level: 25 });
  });
  it("the derivation follows the supplied priority (Counter-like -5, Fake Out-like +1)", () => {
    const priority = (id: number) => (id === 68 ? -5 : id === 252 ? 1 : 0);
    expect(mvs1OtherSide("counter", 68, priority).move).toBe(68);
    expect(mvs1OtherSide("fakeout", 252, priority).move).toBe(SEISMIC_TOSS);
  });
  it("an exception from the JSON is applied (Morning Sun's Lv51 foe) and may override the move", () => {
    expect(mvs1OtherSide("morningsun", 234)).toEqual({ move: SEISMIC_TOSS, level: 51 });
    expect(mvs1OtherSide("x", 33, () => 0, { x: { move: 10, level: 7 } })).toEqual({ move: 10, level: 7 });
    expect(mvs1OtherSide("x", VITAL_THROW, () => -1, { x: { level: 7 } })).toEqual({ move: VITAL_THROW, level: 7 });
  });
  it("matches the other side of every committed mvs1 lab", () => {
    const dir = "tools/battle-lab";
    const labs = readdirSync(dir).filter((f) => /^mvs1-.*-(player|opp)-(on|off)\.json$/.test(f));
    expect(labs.length).toBeGreaterThan(40);
    for (const file of labs) {
      const [, name, side] = /^mvs1-(.*)-(player|opp)-(on|off)\.json$/.exec(file)!;
      const parties = JSON.parse(readFileSync(`${dir}/${file}`, "utf8")).overrides.parties;
      const user = parties[side === "player" ? "player" : "opponent"][0];
      const other = parties[side === "player" ? "opponent" : "player"][0];
      expect({ file, move: other.moves[0], level: other.level }).toEqual({ file, ...mvs1OtherSide(name, user.moves[0]) });
    }
  });
});
