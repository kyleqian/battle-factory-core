// rsx1 (docs/aud251-s11-scoreboard-refresh.md "rsx1", t2k18 lead 4): the attacker's own faint cry (cry 19 and SE 16) of an Explosion / Self-Destruct that KOs its target came 7 rows early in both scenes
// (ROM FaintTarget printstring exec 126 -> FaintAttacker+0x2 cry exec 134), and 2 more in Scene OFF. ROM frames are the labCompare rows of rsx1-{sd,ex}-{player,foe}-on.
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

function soundFrames(name: string, scene: "on" | "off"): Map<string, number[]> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene);
  const out = new Map<string, number[]>();
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if ((e.kind === "se" || e.kind === "cry") && e.id !== null && e.frame !== null) out.set(`${e.kind}${e.id}`, [...(out.get(`${e.kind}${e.id}`) ?? []), e.frame]);
  }
  return out;
}

describe("rsx1: Explosion / Self-Destruct attacker faint cry after the target's faint", () => {
  it.each([
    ["rsx1-sd-player-on", "on", 453, 519],
    ["rsx1-sd-foe-on", "on", 453, 519],
    ["rsx1-ex-player-on", "on", 533, 599],
    ["rsx1-ex-foe-on", "on", 533, 599],
    ["rsx1-sd-player-on", "off", 453, 519],
    ["rsx1-sd-foe-on", "off", 453, 519],
    ["rsx1-ex-player-on", "off", 453, 519],
    ["rsx1-ex-foe-on", "off", 453, 519],
  ] as const)("%s Scene %s: attacker cry 19 / SE 16 on the ROM's frames", (name, scene, cry, se) => {
    const frames = soundFrames(name, scene);
    expect(frames.get("cry19")?.[0]).toBe(cry);
    expect(frames.get("se16")?.at(-1)).toBe(se);
  }, 90000);
});
