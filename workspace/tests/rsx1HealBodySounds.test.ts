// rsx1 (docs/aud251-s11-scoreboard-refresh.md "rsx1", t2k18 lead 2): Recover (105, Move_RECOVER) and Milk Drink (208, Move_MILK_DRINK) body SEs were 2 rows after the ROM's on the generic body clock.
// ROM frames below are the labCompare ROM rows of each lab (Scene ON); Softboiled (135) was exact and stays so.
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

describe("rsx1: Recover / Milk Drink body SEs, Scene ON", () => {
  it.each([
    ["aud242k-recover-player-on", 140, [1087, 1100, 1114], 179, 1207],
    ["etp3-recoverls4-on", 140, [1392, 1405, 1419], 179, 1512],
    ["aud261-milkdrink-player-on", 142, [1135, 1149, 1171], 179, 1229],
    ["aud261-milkdrink-opponent-on", 142, [1139, 1153, 1175], 179, 1233],
  ])("%s: the body SEs are on the ROM's frames", (name, bodyId, body, endId, end) => {
    const frames = seFrames(name);
    expect(frames.get(bodyId)?.slice(0, 3)).toEqual(body);
    expect(frames.get(endId)?.find((f) => f >= end - 2 && f <= end + 2)).toBe(end);
  }, 60000);
  it("Softboiled keeps the generic clock (lab exact)", () => {
    const frames = seFrames("aud242r-softboiled-player-on");
    expect([frames.get(167)?.[0], frames.get(166)?.[0], frames.get(179)?.[0]]).toEqual([1093, 1224, 1298]);
  }, 60000);
});
