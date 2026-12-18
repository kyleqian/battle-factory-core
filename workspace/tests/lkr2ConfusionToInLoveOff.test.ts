// lkr2 (docs/aud251-s11-scoreboard-refresh.md "lkr2"): Scene OFF, a confusion head print (MoveUsedIsConfused / MoveUsedIsConfusedNoMore) followed by the in-love head. ROM lab lov1-confinlove-seismic-off:
// first glyph -> in-love first glyph is 93 rows after Confused (1914 -> 2007) and 104 after NoMore (4740 -> 4844); the engine made it 90 / 100. The test measures from the command start, 9 rows before the glyph. No emulator.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";
import { PRE_MOVE_OFF_CONFUSION_NO_MORE_TO_IN_LOVE_HEAD_EXTRA_ROWS, PRE_MOVE_OFF_CONFUSION_TO_IN_LOVE_HEAD_EXTRA_ROWS } from "../src/engine/battleResolutionPresentation.ts";
import type { BattleResolutionPresentationState } from "../src/engine/battleResolutionPresentation.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (name: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer?: boolean) => ReturnType<typeof createInitialState>;
};

function headToInLoveGaps(): Array<{ label: string; gap: number }> {
  const request = JSON.parse(readFileSync(new URL("../tools/battle-lab/lov1-confinlove-seismic-off.json", import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number; buttons?: string[] }> } };
  let state = labBackedStage("lov1-confinlove-seismic-off.json", createInitialState({ appRoute: "generated-orchestrator", battleScene: "off" }), 124482551, "off", true);
  const seen = new Set<unknown>();
  let frame = 0;
  let head: { label: string; frame: number } | null = null;
  const gaps: Array<{ label: string; gap: number }> = [];
  for (const advance of traceAdvances(request.trace.segments as never)) {
    state = tick(state, advance.buttons);
    frame += 1;
    const resolution = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation as BattleResolutionPresentationState | null | undefined;
    if (resolution === undefined || resolution === null) continue;
    const segment = resolution.segments[resolution.segmentIndex];
    const command = segment?.commands[resolution.commandIndex] as { type: string; eventSequence: number } | undefined;
    if (segment === undefined || command?.type !== "message" || seen.has(command)) continue;
    seen.add(command);
    const label = segment.events.find((candidate) => candidate.sequence === command.eventSequence)?.provenance?.sourceLabel ?? "";
    if (head !== null && label === "BattleScript_MoveUsedIsInLove") gaps.push({ label: head.label, gap: frame - head.frame });
    head = label === "BattleScript_MoveUsedIsConfused" || label === "BattleScript_MoveUsedIsConfusedNoMore" ? { label, frame } : null;
  }
  return gaps;
}

describe("lkr2: Scene OFF confusion head -> in-love head", () => {
  it("lab lov1-confinlove-seismic-off: the head -> in-love print gap is the ROM's 93 (Confused) and 104 (NoMore), measured from the command start (9 rows before the first glyph): 102 and 113", () => {
    const gaps = headToInLoveGaps();
    expect(gaps.find((entry) => entry.label === "BattleScript_MoveUsedIsConfused")?.gap).toBe(102);
    expect(gaps.find((entry) => entry.label === "BattleScript_MoveUsedIsConfusedNoMore")?.gap).toBe(113);
  });
  it("the extra rows are 3 (Confused) and 4 (NoMore)", () => {
    expect(PRE_MOVE_OFF_CONFUSION_TO_IN_LOVE_HEAD_EXTRA_ROWS).toBe(3);
    expect(PRE_MOVE_OFF_CONFUSION_NO_MORE_TO_IN_LOVE_HEAD_EXTRA_ROWS).toBe(4);
  });
});
