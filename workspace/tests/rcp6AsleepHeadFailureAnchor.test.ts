// rcp6c (docs/aud251-s11-scoreboard-refresh.md "rcp6"): Scene ON, the asleep head after a failure-script anchor (ButItFailed / AlreadyAsleep / AlreadyConfused / WasntAffected) moves back
// ASLEEP_HEAD_FAILURE_ANCHOR_ROWS (-2): SE 197 was +2 on the ROM (print exact). ROM rows = labCompare on tools/battle-lab/slp1-asleep-*-on.json (tools/integration/slp1/mklab.py attract / encore).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { ASLEEP_HEAD_FAILURE_ANCHOR_ROWS } from "../src/engine/battleResolutionPresentation.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

type Engine = ReturnType<typeof createInitialState>;
const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as { labBackedStage: (file: string, state: Engine) => Engine };

function firstSeAfter(lab: string, id: number, after: number): number {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number }> } };
  let state: Engine = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }));
  const total = request.trace.segments.reduce((n, s) => n + s.frames, 0);
  for (const advance of traceAdvances(request.trace.segments as never)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const event of result.events) if (event.kind === "se" && event.id === id && event.frame > after) return event.frame;
  }
  throw new Error(`${lab}: no SE ${id}`);
}

describe("Scene ON asleep head SE 197 after a failure-script anchor (rcp6c)", () => {
  it("the head row constant is -2", () => {
    expect(ASLEEP_HEAD_FAILURE_ANCHOR_ROWS).toBe(-2);
  });
  const pins: Array<[string, number, number]> = [
    ["slp1-asleep-attract-on", 1000, 1406],
    ["slp1-asleep-attract-on", 2000, 2540],
    ["slp1-asleep-encore-on", 2000, 2539],
    ["slp1-asleep-confuseray-on", 2000, 2562],
  ];
  for (const [lab, after, frame] of pins) {
    it(`${lab}: the asleep head's SE 197 after frame ${after} is on ROM frame ${frame}`, { timeout: 120_000 }, () => {
      expect(firstSeAfter(lab, 197, after)).toBe(frame);
    });
  }
});
