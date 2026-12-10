// cdg1: romRoundFixture.py keeps every ROM timeline row the round compare (soundCensusRomReplay.ts compareBattle) can align an engine state to, not only the rows the recording engine matched.
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";

const cwd = new URL("..", import.meta.url);
// rows: [frame, currentMove, hp0, hp1, rng, last0, last1]; the compare key is columns 2..6.
const rom = [
  [0, 0, 100, 100, 1, 0, 0], [10, 5, 100, 100, 2, 0, 0], [20, 0, 90, 100, 3, 5, 0],   // turn 1 ends at index 2
  [30, 7, 90, 100, 4, 5, 0], [40, 0, 90, 80, 5, 5, 7],                                 // index 4: a real state between turns
  [50, 5, 90, 80, 6, 5, 7], [60, 0, 70, 80, 7, 5, 5], [70, 9, 0, 80, 8, 5, 5],        // the last row has currentMove 9 (battle ends)
];
const engineSubset = [[0, 0, 100, 100, 1, 0, 0], [12, 0, 90, 100, 3, 5, 0], [55, 0, 70, 80, 7, 5, 5]];
const engineShowsMore = [[0, 0, 100, 100, 1, 0, 0], [12, 0, 90, 100, 3, 5, 0], [40, 0, 90, 80, 5, 5, 7], [55, 0, 70, 80, 7, 5, 5]];

function rows(engine: number[][], timeline: number[][]) {
  const prog = `import json,sys; sys.path.insert(0,"tools/audio"); import romRoundFixture as m; a=json.loads(sys.argv[1]); b=json.loads(sys.argv[2]); print(json.dumps(m.fixture_rom_rows(a,b)))`;
  const r = spawnSync("python3", ["-c", prog, JSON.stringify(engine), JSON.stringify(timeline)], { cwd, encoding: "utf8" });
  return { rows: r.status === 0 ? (JSON.parse(r.stdout) as number[][]) : null, err: r.stderr };
}
// The compare's look-up (soundCensusRomReplay.ts compareBattle): each engine state, in order, at or after the previous match.
function aligns(engine: number[][], timeline: number[][]): boolean {
  const key = (r: number[]) => r.slice(2, 7).join();
  let at = 0;
  for (const row of engine.slice(1)) {
    const found = timeline.findIndex((r, i) => i >= at && key(r) === key(row));
    if (found < 0) return false;
    at = found;
  }
  return true;
}

describe("cdg1 romRoundFixture.py row selection", () => {
  it("keeps the between-action ROM states (currentMove 0) and the last row, drops mid-action rows", () => {
    const { rows: kept } = rows(engineSubset, rom);
    expect(kept!.map((r) => r[0])).toEqual([0, 20, 40, 60, 70]);
  });

  it("an engine that shows a subset of the ROM states aligns, and so does one that later shows one more real state", () => {
    const { rows: kept } = rows(engineSubset, rom);
    expect(aligns(engineSubset, kept!)).toBe(true);
    expect(aligns(engineShowsMore, kept!)).toBe(true);
    expect(aligns(engineShowsMore, [rom[0]!, rom[2]!, rom[6]!])).toBe(false); // the old matched-only rows (indices 0, 2, 6) fail this
  });

  it("every matched row is kept, even one with a non-zero currentMove", () => {
    const engine = [[0, 0, 100, 100, 1, 0, 0], [5, 0, 100, 100, 2, 0, 0]];
    const { rows: kept } = rows(engine, rom);
    expect(kept!.some((r) => r[0] === 10)).toBe(true);
  });

  it("an engine state that is not on the ROM timeline is refused", () => {
    const { rows: kept, err } = rows([[0, 0, 100, 100, 1, 0, 0], [1, 0, 1, 1, 1, 1, 1]], rom);
    expect(kept).toBeNull();
    expect(err).toContain("an engine state is not on the ROM timeline");
  });
});
