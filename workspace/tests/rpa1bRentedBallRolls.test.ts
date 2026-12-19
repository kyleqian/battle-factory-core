// rpa1b: rented balls over a held LEFT/RIGHT, the ROM's own views (tools/audio/romRoundDriver.py DraftHoldScript, scene off, oracle ROM): the engine's changes, rolls and draws against the ROM trace.
// rng / balls are the ROM's gRngValue and the rented balls' data[0] at the hold's first advance; rolls are [advance, LCG steps] of the advances that rolled.
import { describe, expect, it } from "vitest";
import { measureEngineDraftHold } from "../tools/integration/draftHoldFrames.ts";
import { holdLagClass, shiftRolls } from "../tools/integration/draftHoldReplay.ts";

const EXACT = [
  { name: "2994204 (LEFT 170, rents 2)", ids: [186,132,129,184,139,166], dir: "LEFT" as const, frames: 170, rents: 2, rng: 1376961858, balls: [[0,0,1,10,2,0],[1,0,1,4,1,0]], changes: [[1,0],[42,5],[47,4],[53,3],[59,2],[65,1],[71,0],[77,5],[82,4],[88,3],[94,2],[100,1],[106,0],[112,5],[117,4],[123,3],[129,2],[135,1],[141,0],[147,5],[152,4],[158,3],[164,2],[170,1]], rolls: [[56,2],[125,2],[202,2]], draws: 213 },
  { name: "2994205 (RIGHT 130, rents 2)", ids: [116,157,156,158,132,175], dir: "RIGHT" as const, frames: 130, rents: 2, rng: 3845280905, balls: [[0,0,1,10,2,0],[1,0,1,4,1,0]], changes: [[1,2],[42,3],[48,4],[54,5],[60,0],[66,1],[72,2],[78,3],[84,4],[90,5],[96,0],[102,1],[108,2],[114,3],[120,4],[126,5]], rolls: [[57,2],[128,2]], draws: 172 },
  { name: "2994211 (RIGHT 300, rents 2)", ids: [159,119,145,180,134,179], dir: "RIGHT" as const, frames: 300, rents: 2, rng: 3457865532, balls: [[0,32,1,10,2,0],[1,0,1,4,1,0]], changes: [[1,2],[42,3],[47,4],[53,5],[58,0],[64,1],[69,2],[75,3],[80,4],[86,5],[91,0],[97,1],[102,2],[108,3],[113,4],[119,5],[124,0],[130,1],[135,2],[141,3],[146,4],[152,5],[157,0],[163,1],[168,2],[174,3],[179,4],[185,5],[190,0],[196,1],[201,2],[207,3],[212,4],[218,5],[223,0],[229,1],[234,2],[240,3],[245,4],[251,5],[256,0],[262,1],[267,2],[273,3],[278,4],[284,5],[289,0],[295,1],[300,2]], rolls: [[90,2],[120,2],[232,2],[262,2]], draws: 344 },
  { name: "2994202 (LEFT 150, rents 1)", ids: [163,111,191,193,165,130], dir: "LEFT" as const, frames: 150, rents: 1, rng: 1177979117, balls: [[0,32,1,4,2,0]], changes: [[1,5],[41,4],[47,3],[53,2],[59,1],[65,0],[71,5],[76,4],[82,3],[88,2],[94,1],[100,0],[106,5],[111,4],[117,3],[123,2],[129,1],[135,0],[141,5],[146,4]], rolls: [[161,2]], draws: 191 },
];
const SHIFTED =   { name: "2994206 (LEFT 120, rents 1)", ids: [110,183,127,143,157,182], dir: "LEFT" as const, frames: 120, rents: 1, rng: 1546637978, balls: [[0,0,1,4,1,0]], changes: [[1,5],[42,4],[48,3],[54,2],[60,1],[66,0],[72,5],[78,4],[84,3],[90,2],[96,1],[102,0],[107,5],[113,4],[119,3]], rolls: [[126,2]], draws: 161 };

describe("rpa1b rented-ball rolls over a held move, the ROM's views", () => {
  for (const v of EXACT) {
    it(`${v.name}: changes, rolls and draws match the ROM`, () => {
      const m = measureEngineDraftHold({ dir: v.dir, frames: v.frames, early: null, rents: v.rents }, v.ids, v.rng, v.balls);
      expect(m.changes).toEqual(v.changes);
      expect(m.rolls).toEqual(v.rolls);
      expect(m.draws).toBe(v.draws);
    });
  }
  it(`${SHIFTED.name}: a phase-band landing moves a lag frame; the shifted rolls are the ROM's`, () => {
    const m = measureEngineDraftHold({ dir: SHIFTED.dir, frames: SHIFTED.frames, early: null, rents: SHIFTED.rents }, SHIFTED.ids, SHIFTED.rng, SHIFTED.balls);
    expect(holdLagClass(m.changes, SHIFTED.changes as [number, number][], m.phaseSlots, m.lagSlots, SHIFTED.frames, SHIFTED.dir).accepted).toBe(true);
    expect(shiftRolls(m.rolls, m.changes, SHIFTED.changes as [number, number][])).toEqual(SHIFTED.rolls);
    expect(m.rolls).not.toEqual(SHIFTED.rolls);
  });
  it("shiftRolls: an interval the ROM lengthens moves the rolls after its lag frame; one past the ROM last advance drops", () => {
    const engine: [number, number][] = [[1, 1], [6, 2], [11, 3]];
    const rom: [number, number][] = [[1, 1], [7, 2], [12, 3]];
    expect(shiftRolls([[5, 2], [8, 2], [20, 2]], engine, rom, 20)).toEqual([[6, 2], [9, 2]]);
  });
});
