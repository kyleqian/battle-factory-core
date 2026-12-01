// msx1 (docs/aud251-s11-scoreboard-refresh.md "msx1", rsx1 "Left"): Synthesis (235) and Moonlight (236) run only two body SEs each (Move_SYNTHESIS: SE_M_MEGA_KICK 140 then HealingEffect's SE_M_ABSORB_2 179;
// Move_MOONLIGHT: SE_M_MOONLIGHT 211 then 179) and both were late on the generic body clock: Synthesis +1, Moonlight +4. ROM frames are the labCompare ROM rows of each lab (Scene ON).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: undefined, scene: "on" | "off") => any;
};

function seFrames(name: string): Map<number, number[]> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on");
  const out = new Map<number, number[]>();
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id !== null && e.frame !== null) out.set(e.id, [...(out.get(e.id) ?? []), e.frame]);
  }
  return out;
}

describe("msx1: Synthesis / Moonlight body SEs, Scene ON", () => {
  it.each([
    ["msx1-syn-pl-fast-on", 140, 1085, 1167],
    ["msx1-syn-foe-fast-on", 140, 1089, 1171],
    ["msx1-syn-pl-slow-on", 140, 1085, 1167],
    ["msx1-moon-pl-fast-on", 211, 1119, 1376],
    ["msx1-moon-foe-fast-on", 211, 1123, 1380],
    ["msx1-moon-pl-slow-on", 211, 429, 686],
  ])("%s: the first body SE and the HealingEffect SE are on the ROM's frames", (name, bodyId, body, end) => {
    const frames = seFrames(name);
    expect(frames.get(bodyId)?.[0]).toBe(body);
    expect(frames.get(179)?.find((f) => f >= end - 6 && f <= end + 6)).toBe(end);
  }, 60000);
});
