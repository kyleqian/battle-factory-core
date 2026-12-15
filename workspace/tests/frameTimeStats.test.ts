// Pins the pure helpers of tools/perf/frameTime.mjs (pft2): percentile / over-budget accounting, the per-state ranking, run medians, trace agreement.
import { describe, expect, it } from "vitest";
import {
  BUDGET_MS,
  median,
  medianRanking,
  parseScenes,
  parseSeeds,
  percentile,
  prettyLabel,
  rankStates,
  summarizeCosts,
  toSegments,
  tracesAgree,
} from "../tools/perf/frameTimeStats.mjs";

describe("frame time statistics", () => {
  it("nearest-rank percentiles", () => {
    const sorted = Array.from({ length: 100 }, (_, i) => i + 1);
    expect(percentile(sorted, 50)).toBe(50);
    expect(percentile(sorted, 95)).toBe(95);
    expect(percentile(sorted, 99)).toBe(99);
    expect(percentile(sorted, 100)).toBe(100);
    expect(percentile([7], 99)).toBe(7);
    expect(percentile([], 50)).toBeNull();
  });

  it("counts a frame over budget only when strictly above it, and sums the excess", () => {
    const s = summarizeCosts([1, BUDGET_MS, 20, 36.7]);
    expect(s.frames).toBe(4);
    expect(s.over).toBe(2);
    expect(s.overShare).toBe(0.5);
    expect(s.overMs).toBeCloseTo(3.3 + 20, 6);
    expect(s.max).toBe(36.7);
    expect(summarizeCosts([]).p50).toBeNull();
  });

  it("ranks states by total over-budget time, ties by over-budget frame count", () => {
    const ranked = rankStates([
      { cost: 30, label: "move:19" },
      { cost: 5, label: "move:19" },
      { cost: 40, label: "battle:intro" },
      { cost: 17.7, label: "room" },
      { cost: 17.7, label: "swap" },
      { cost: 3, label: "swap" },
    ]);
    expect(ranked.map((r) => r.label)).toEqual(["battle:intro", "move:19", "room", "swap"]);
    expect(ranked[1]).toMatchObject({ frames: 2, over: 1, max: 30 });
    expect(ranked[1].overMs).toBeCloseTo(13.3, 6);
  });

  it("medians across runs; a run without a state counts as zero for its totals", () => {
    expect(median([3, 1, 2])).toBe(2);
    expect(median([1, 2, 3, 4])).toBe(2.5);
    expect(median([])).toBeNull();
    const rows = medianRanking([
      [{ label: "a", frames: 10, over: 5, overMs: 100, p95: 30, max: 50 }],
      [{ label: "a", frames: 10, over: 7, overMs: 120, p95: 32, max: 60 }],
      [{ label: "b", frames: 4, over: 1, overMs: 9, p95: 20, max: 20 }],
    ]);
    expect(rows[0]).toMatchObject({ label: "a", over: 5, overMs: 100, frames: 10 });
    expect(rows[1]).toMatchObject({ label: "b", over: 0, overMs: 0 });
  });

  it("labels and option parsing", () => {
    expect(prettyLabel("move:19", { 19: "FLY" })).toBe("move FLY (19)");
    expect(prettyLabel("move:19")).toBe("move ? (19)");
    expect(prettyLabel("cmd:hp", { 19: "FLY" })).toBe("cmd:hp");
    expect(parseSeeds("1, 2,5")).toEqual([1, 2, 5]);
    expect(() => parseSeeds("1,x")).toThrow();
    expect(() => parseSeeds("")).toThrow();
    expect(parseScenes("on,off")).toEqual(["on", "off"]);
    expect(() => parseScenes("on,both")).toThrow();
  });

  it("run-length traces and the agreement check", () => {
    const rle = toSegments([["A"], ["A"], [], ["B", "A"], ["A", "B"]]);
    expect(rle).toEqual([
      { frames: 2, buttons: ["A"] },
      { frames: 1, buttons: [] },
      { frames: 2, buttons: ["A", "B"] },
    ]);
    expect(tracesAgree(rle, [...rle, { frames: 3, buttons: [] }])).toEqual({ ok: true, firstDifference: null, compared: 5 });
    const other = [{ frames: 3, buttons: ["A"] }, { frames: 2, buttons: ["B", "A"] }];
    expect(tracesAgree(rle, other)).toEqual({ ok: false, firstDifference: 2, compared: 5 });
  });
});
