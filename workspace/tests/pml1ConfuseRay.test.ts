// pml1 (docs/aud251-s11-scoreboard-refresh.md "pml1", lead 3): Confuse Ray (109) c-lead window adjust 2 -> 1.
// ROM labs pml1-cr-{pplain,phit,oplain}-on (Crobat / Baltoy; the Confuse Ray user moves second after a plain / hit predecessor): the body animation is 268 rows (A0 -> A1), the engine's 269,
// so the Confusion status animation (SE 176 x 6) was one row late. Turn-1 first-mover labs (aud242n-*, pml1-cr-pfirst-on) keep the 269-row animation and are one row early now.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { C_LEAD_WINDOW_ADJUST } from "../src/engine/battleResolutionPresentation.ts";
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

describe("pml1: Confuse Ray as a second mover, Scene ON", () => {
  it("the c-lead window adjust is 1", () => {
    expect(C_LEAD_WINDOW_ADJUST.get(109)).toBe(1);
  });
  it.each([
    ["pml1-cr-pplain-on", [717, 731, 745, 759, 773, 787]],
    ["pml1-cr-phit-on", [712, 726, 740, 754, 768, 782]],
    ["pml1-cr-oplain-on", [713, 727, 741, 755, 769, 783]],
  ])("%s: the Confusion SE 176 on the ROM's frames", (name, frames) => {
    expect(seFrames(name).get(176)?.slice(0, 6)).toEqual(frames);
  }, 60000);
});
