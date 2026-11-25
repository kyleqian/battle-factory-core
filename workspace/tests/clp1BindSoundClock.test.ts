// clp1: Bind's first SE (SE_M_BIND 170, `playsewithpan` of BindWrap) is on the ROM's frame in the trp1-bind labs, like Wrap's identical script
// (ROM trp1-bind-player-on 65, trp1-bind-opp-on 61, trp1-wrap-player-on 65; the engine was 3 rows early because Bind's masked pre rows left the sound clock).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

type Engine = ReturnType<typeof createInitialState>;
const appTracePath = "../tools/compare/appTrace.ts";
const { APP_STAGES, labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  APP_STAGES: Record<string, (state: Engine) => Engine>;
  labBackedStage: (file: string, state: Engine) => Engine;
};

function firstBindSe(lab: string): number {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number }> } };
  let state: Engine = createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" });
  state = APP_STAGES[lab] !== undefined ? APP_STAGES[lab]!(state) : labBackedStage(`${lab}.json`, state);
  const total = request.trace.segments.reduce((n, s) => n + s.frames, 0);
  for (const advance of traceAdvances(request.trace.segments as never)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    const se = result.events.find((e) => e.kind === "se" && e.id === 170);
    if (se !== undefined) return se.frame;
  }
  throw new Error(`${lab}: no SE_M_BIND`);
}

describe("clp1 Bind body SE clock (Scene ON)", () => {
  it.each([["trp1-bind-player-on", 65], ["trp1-bind-opp-on", 61], ["trp1-wrap-player-on", 65]] as const)("%s: SE_M_BIND at ROM frame %i", (lab, frame) => {
    expect(firstBindSe(lab)).toBe(frame);
  });
});
