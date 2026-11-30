// pml1 (docs/aud251-s11-scoreboard-refresh.md "pml1", lead 4/b): Shadow Ball (247), a lead3 shape-A body (data/battle_anim_scripts.s Move_SHADOW_BALL).
// ROM labs: the body SEs (SE_M_MIST x5, SE_M_SAND_ATTACK) are 1 row after the plain shape-A tick and the hit command / hit SE 3 rows after the engine's window (A end -> hitanimation +4).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { LSE4_WINDOW_SHORT_ROWS } from "../src/engine/battleResolutionPresentation.ts";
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

describe("pml1: Shadow Ball, Scene ON", () => {
  it("the shape-A window is 3 rows longer", () => {
    expect(LSE4_WINDOW_SHORT_ROWS.get(247)).toBe(3);
  });
  it.each([
    ["lead3-shadowball-player-on", [126, 131, 137, 143, 149], 167, 224],
    ["pml1-sb-pplain-on", [504, 509, 515, 521, 527], 545, 602],
  ])("%s: body SE 168 / 159 and the hit SE 13 on the ROM's frames", (name, mist, sand, hit) => {
    const frames = seFrames(name);
    expect(frames.get(168)?.slice(0, 5)).toEqual(mist);
    expect(frames.get(159)?.[0]).toBe(sand);
    expect(frames.get(13)?.at(-1)).toBe(hit);
  }, 60000);
});
