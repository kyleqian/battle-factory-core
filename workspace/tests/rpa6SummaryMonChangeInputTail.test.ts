// rpa6 RNG-timing change: Task_ChangeSummaryMon hands input back 3 advances after the last visible change (23 advances from a DOWN / UP on the Info and Skills pages, 24 on the Moves pages),
// not at the engine's former 20 / 22. The rental SUMMARY's LCG draws (one VBlank Random() per advance) move with it. ROM, 2026-12-19 (`.integration/evidence/rpa6/batch`): 15 of 19 Info /
// Skills mon changes 23 (22 / 24 in the rest: CPU-time slips), the Moves pages 24 in 3 of 4. Tier 1, no ROM.
import { describe, expect, it } from "vitest";
import { measureEngineDraftSummary } from "../tools/integration/draftSummaryFrames.ts";
import type { EngineSummaryKey } from "../tools/integration/draftSummaryReplay.ts";

const AT = 63;
const keys = (hold: number, sequence: [string, number][], slot = 1) => measureEngineDraftSummary(hold, sequence.map(([key, at]) => ({ key, at })), slot).keys as EngineSummaryKey[];

describe("rpa6 RNG-timing change: the summary's mon change takes the next key 23 advances after the press", () => {
  it("DOWN and UP on the Info page: 23 advances and 23 draws each, the mon and page shown", () => {
    const out = keys(200, [["DOWN", AT], ["UP", AT + 23]]);
    expect(out.map((k) => [k.accepted, k.advances, k.draws, k.page, k.mon])).toEqual([[true, 23, 23, 0, 2], [true, 23, 23, 0, 1]]);
  });
  it("the Skills page: 23; the Moves pages: 24", () => {
    const out = keys(300, [["RIGHT", AT], ["DOWN", AT + 10], ["RIGHT", AT + 33], ["DOWN", AT + 43], ["RIGHT", AT + 67], ["UP", AT + 77]]);
    expect(out.map((k) => [k.key, k.page, k.mon, k.advances])).toEqual([["RIGHT", 1, 1, 10], ["DOWN", 1, 2, 23], ["RIGHT", 2, 2, 10], ["DOWN", 2, 3, 24], ["RIGHT", 3, 3, 10], ["UP", 3, 2, 24]]);
  });
  it("the view's hold stays anchored (the total draws are the plain view's) while the press's own draws are 23", () => {
    const plain = measureEngineDraftSummary(150);
    const changed = measureEngineDraftSummary(150, [{ key: "DOWN", at: AT }], 1);
    expect(changed.draws).toBe(plain.draws);
    expect((changed.keys as EngineSummaryKey[])[0]!.draws).toBe(23);
  });
});
