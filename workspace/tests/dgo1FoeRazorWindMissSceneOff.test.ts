// dgo1 (docs/aud251-s11-scoreboard-refresh.md "dgo1"): Scene OFF, the foe's Razor Wind release that misses a Dig charge turn's digger prints 9 rows later (ROM lab dig3-rwmiss-off: miss print 350, the strike's hit SE 13 581 /
// 1703 / 2825). ROM rows of the lab, engine replay through b4mEngine.ts. No emulator.
import { describe, expect, it } from "vitest";
import { runB4mEngine } from "./helpers/b4mEngine.ts";

type Engine = { se: Array<[number, number, number]> };
function run(lab: string, scene: "on" | "off", seed: number): Engine {
  return runB4mEngine(lab, seed, scene) as Engine;
}

describe("dgo1: the foe's Razor Wind miss at a digger, Scene OFF (ROM lab)", () => {
  it("the Dig strike's hit SE 13 on the ROM's rows in every turn", () => {
    expect(run("dig3-rwmiss-off", "off", 0).se.filter(([, id]) => id === 13).map(([row]) => row)).toEqual([581, 1703, 2825]);
  }, 120000);
});
