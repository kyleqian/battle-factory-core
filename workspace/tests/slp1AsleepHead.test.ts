// slp1 (docs/aud251-s11-scoreboard-refresh.md "slp1"): Scene ON, the asleep head after a first mover's message / status-icon anchor no longer counts the anchor -> MoveEnd rows d twice
// (was SE 197 +2..+9 late). ROM rows = labCompare on tools/battle-lab/slp1-asleep-*-on.json (tools/integration/slp1/mklab.py): turn-2 SE 197 at ROM frames Confuse Ray 1773 / Curse 1739 (engine +1) / Swords Dance 1560.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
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

describe("Scene ON asleep head SE 197 after a status first mover (slp1)", () => {
  const pins: Array<[string, number]> = [
    ["slp1-asleep-confuseray-on", 1773],
    ["slp1-asleep-curse-on", 1740],
    ["slp1-asleep-swordsdance-on", 1560],
  ];
  for (const [lab, frame] of pins) {
    it(`${lab}: the asleep head's first SE 197 on frame ${frame}`, { timeout: 120_000 }, () => {
      expect(firstSeAfter(lab, 197, 1000)).toBe(frame);
    });
  }
});
