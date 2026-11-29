// asr2 (b) (docs/aud251-s11-scoreboard-refresh.md "asr2"): the lead rows of a switch-out behind a Substitute (42 player / 40 foe, asr1 + asr2 (a)) show the swap task
// (AnimTask_SwapMonSpriteToFromSubstitute: the doll slides away 5 px per row, one load row, the mon slides back), not the battler at rest. The ROM draws row 0 three rows after
// the dispatch (Scene ON dense compare: tools/compare/traces/asr2-{psub,asub}-switch-on.json, 0 differing frames over the lead window).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createBattleResolutionPresentationRenderView } from "../src/engine/battleResolutionPresentationRender.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { SUBSTITUTE_SWAP_LEAD_DISPLAY_LATCH, substituteSwapRows, substituteSwitchOutLeadRow } from "../src/engine/liveSubstituteSwap.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

type Engine = ReturnType<typeof createInitialState>;
const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as { labBackedStage: (file: string, state: Engine, rngSeed?: number, scene?: "on" | "off", romTrainer?: boolean) => Engine };

interface Sample { readonly x: number; readonly doll: boolean; readonly lead: boolean }
function samples(lab: string, side: "player" | "opponent", frames: readonly number[]): Map<number, Sample> {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number }> } };
  let state: Engine = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on", true);
  const last = Math.max(...frames);
  const out = new Map<number, Sample>();
  for (const advance of traceAdvances(request.trace.segments as never)) {
    state = tick(state, advance.buttons);
    const presentation = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    if (frames.includes(state.frame) && presentation) {
      const view = createBattleResolutionPresentationRenderView(presentation);
      const command = presentation.segments[presentation.segmentIndex]?.commands[presentation.commandIndex];
      out.set(state.frame, { x: view.fieldArt[side].origin.x, doll: view.field[side].substituteDoll === true,
        lead: command?.type === "switch-out" && command.substituteSwapLead === true });
    }
    if (state.frame >= last) break;
  }
  return out;
}

describe("switch-out lead rows draw the Substitute swap (asr2)", () => {
  it("the row table: row 0 shows three rows after the dispatch, the last row holds", () => {
    expect(SUBSTITUTE_SWAP_LEAD_DISPLAY_LATCH).toBe(3);
    expect(substituteSwitchOutLeadRow("player", 2)).toBeNull();
    expect(substituteSwitchOutLeadRow("player", 3)).toEqual(substituteSwapRows("player", true)[0]);
    expect(substituteSwitchOutLeadRow("opponent", 3 + 20)).toEqual({ x2: 100, doll: false });
    expect(substituteSwitchOutLeadRow("opponent", 3 + 40)).toEqual({ x2: 0, doll: false });
  });
  it("player lab (asr2-psub-switch-on, dispatch 1484): rest through 1486, doll slides -5 per row from 1487, the mon is back before the ball return", { timeout: 180_000 }, () => {
    const s = samples("asr2-psub-switch-on", "player", [1483, 1484, 1486, 1487, 1488, 1490, 1507, 1508, 1509, 1526]);
    const rest = s.get(1483)!;
    expect(rest.lead).toBe(false);
    expect(s.get(1484)).toMatchObject({ lead: true, x: rest.x });
    expect(s.get(1486)).toMatchObject({ lead: true, x: rest.x });
    expect(s.get(1487)).toMatchObject({ lead: true, x: rest.x - 5, doll: true });
    expect(s.get(1488)!.x).toBe(rest.x - 10);
    expect(s.get(1490)!.x).toBe(rest.x - 20);
    expect(s.get(1507)).toMatchObject({ x: rest.x - 105, doll: true });
    expect(s.get(1508)).toMatchObject({ x: rest.x - 105, doll: false });
    expect(s.get(1509)).toMatchObject({ x: rest.x - 100, doll: false });
    expect(s.get(1526)!.x).toBeGreaterThan(rest.x - 25);
  });
  it("foe lab (asr1-sub-ai-switch-on, dispatch 3294): the doll slides +5 per row from 3297", { timeout: 180_000 }, () => {
    const s = samples("asr1-sub-ai-switch-on", "opponent", [3293, 3296, 3297, 3298, 3300]);
    const rest = s.get(3293)!;
    expect(s.get(3296)).toMatchObject({ lead: true, x: rest.x });
    expect(s.get(3297)).toMatchObject({ lead: true, x: rest.x + 5, doll: true });
    expect(s.get(3298)!.x).toBe(rest.x + 10);
    expect(s.get(3300)!.x).toBe(rest.x + 20);
  });
  it("the no-Substitute control (asr2-pnosub-switch-on) has no lead and no slide", { timeout: 180_000 }, () => {
    const s = samples("asr2-pnosub-switch-on", "player", [1483, 1484, 1490]);
    expect(s.get(1490)).toMatchObject({ lead: false, x: s.get(1483)!.x });
  });
});
