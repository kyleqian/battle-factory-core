// fcs1 (docs/fcs1-synthetic-catcher.md): two catcher tool gaps found by the first synthetic round-2 traces. No emulator.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const root = new URL("..", import.meta.url).pathname;
const { isGuardedRestPress } = await import(`${root}tools/frame-catcher/traceFilters.mjs`);
const menu = { continuationCursorPos: 2, disableRecordBattle: false, dialoguePage: 0, question: null };

describe("makeTrace drops the A on the engine's unselectable REST", () => {
  it("only on the 4-option GO ON menu's cursor 2, with A held", () => {
    expect(isGuardedRestPress(menu, new Set(["A"]))).toBe(true);
    expect(isGuardedRestPress(menu, new Set(["A", "UP"]))).toBe(true);
    expect(isGuardedRestPress(menu, new Set(["DOWN"]))).toBe(false);
    expect(isGuardedRestPress({ ...menu, continuationCursorPos: 3 }, new Set(["A"]))).toBe(false);
    expect(isGuardedRestPress({ ...menu, continuationCursorPos: 1 }, new Set(["A"]))).toBe(false);
    // the 3-option menu (no record offered): cursor 2 is RETIRE, which both sides take
    expect(isGuardedRestPress({ ...menu, disableRecordBattle: true }, new Set(["A"]))).toBe(false);
    expect(isGuardedRestPress({ ...menu, question: { kind: "retire" } }, new Set(["A"]))).toBe(false);
    expect(isGuardedRestPress(null, new Set(["A"]))).toBe(false);
  });
  it("makeTrace uses it", () => {
    expect(readFileSync(`${root}tools/frame-catcher/makeTrace.mjs`, "utf8")).toContain("isGuardedRestPress(session.state.postwin, decided)");
  });
});

describe("engineStates keys a battle round * 7 + battleIndex, as the ROM side's", () => {
  it("counts rounds by the orchestrator's initialRentalGeneration", () => {
    const src = readFileSync(`${root}tools/frame-catcher/engineStates.mjs`, "utf8");
    expect(src).toContain("initialRentalGeneration");
    expect(src).toContain("Math.max(0, round) * 7 + orch.round.rules.battleIndex");
  });
});
