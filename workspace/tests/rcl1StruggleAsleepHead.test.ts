// rcl1 (docs/aud251-s11-scoreboard-refresh.md "rcl1"): a Struggle turn (FIGHT -> "has no moves left!" -> A) opened by the other side's asleep head. The head has no used print,
// so the Struggle's own dismiss hold (9 ON / 8 OFF) used to run before it; the ROM prints it on the plain asleep head's row (hold u - 2 ON / u - 1 OFF). ROM rows = labCompare on
// tools/battle-lab/rcl1-strug-rest-{on,off} (damage-free: Endeavor against a faster Pressure Aerodactyl that Rests; turn 4 is the Struggle, the foe still asleep, u = 2).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

type Engine = ReturnType<typeof createInitialState>;
const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as { labBackedStage: (file: string, state: Engine, options?: unknown, scene?: "on" | "off") => Engine };

function seFrames(lab: string, scene: "on" | "off", after: number): Array<[number, number]> {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number }> } };
  let state: Engine = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene);
  const total = request.trace.segments.reduce((n, s) => n + s.frames, 0);
  const out: Array<[number, number]> = [];
  for (const advance of traceAdvances(request.trace.segments as never)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const event of result.events) if (event.kind === "se" && event.id !== 5 && event.frame > after) out.push([event.id ?? -1, event.frame]);
  }
  return out;
}

describe("rcl1: Struggle turn opened by the foe's asleep head", () => {
  it("Scene ON: the head's SE 197 and the Struggle's hit SE 13 on the ROM rows", { timeout: 180_000 }, () => {
    const rows = seFrames("rcl1-strug-rest-on", "on", 3900);
    expect(rows.find(([id]) => id === 197)?.[1]).toBe(4116);
    expect(rows.find(([id]) => id === 13)?.[1]).toBe(4370);
  });
  it("Scene OFF: the Struggle's hit SE 13 on the ROM row", { timeout: 180_000 }, () => {
    const rows = seFrames("rcl1-strug-rest-off", "off", 3900);
    expect(rows.find(([id]) => id === 13)?.[1]).toBe(4192);
  });
});
