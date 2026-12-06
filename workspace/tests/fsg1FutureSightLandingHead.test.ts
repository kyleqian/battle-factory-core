// fsg1: the delayed Future Sight landing's head after another end-turn step (labs tools/integration/fsg1/makeLabs.py -> tools/battle-lab/fsg1-*.json; ROM rows from labCompare, engine seeds from --match-damage):
// (1) the landing print (`BattleScript_MonTookFutureAttack`) after the weather's last hp bar opens 4 rows later than the engine's old lead, both scenes, and 6 rows more per undamaged (immune) weather iteration after it (sandi labs);
// (2) the landing print after a Yawn sleep print opens 7 rows later (the ywn1 tick rule), both scenes.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

/** SE frames by id and every message command's first-glyph frame (start + leadFrames) of the lab's engine run. */
function run(name: string, seed: number, scene: "on" | "off"): { se: Record<number, number[]>; prints: number[] } {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state: any = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), seed, scene, true);
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  const se: Record<number, number[]> = {};
  const prints: number[] = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id !== null) (se[e.id] ??= []).push(e.frame);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const cmd = res?.segments?.[res.segmentIndex]?.commands?.[res.commandIndex];
    const key = cmd === undefined || res.lifecycle?.phase !== "presenting" ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key !== last) {
      last = key;
      if (key !== "" && cmd.type === "message") prints.push(state.frame + (cmd.leadFrames ?? 0));
    }
  }
  return { se, prints };
}


const inWindow = (frames: number[], lo: number, hi: number): number[] => frames.filter((f) => f > lo && f < hi);

describe("fsg1: the Future Sight landing after the weather tick (ROM labs fsg1-sand / sandi)", () => {
  it("fsg1-sand-s1-off: both battlers damaged, took-attack print 3804, SE 13 3949", () => {
    const { se, prints } = run("fsg1-sand-s1-off", 8, "off");
    expect([inWindow(prints, 3750, 3900), inWindow(se[13] ?? [], 3900, 4000)]).toEqual([[3804], [3949]]);
  }, 240000);
  it("fsg1-sand-s1-on: took-attack print 4042, SE 189 4155", () => {
    const { se, prints } = run("fsg1-sand-s1-on", 8, "on");
    expect([inWindow(prints, 4000, 4100), inWindow(se[189] ?? [], 4100, 4200)]).toEqual([[4042], [4155]]);
  }, 240000);
  it("fsg1-sandi-fo-s1-off: the foe Geodude is immune and later in the loop, print 3651 (4 + 6), SE 13 3796", () => {
    const { se, prints } = run("fsg1-sandi-fo-s1-off", 8, "off");
    expect([inWindow(prints, 3600, 3700), inWindow(se[13] ?? [], 3700, 3900)]).toEqual([[3651], [3796]]);
  }, 240000);
  it("fsg1-sandi-pl-s1-off: the player Geodude is immune and later in the loop, print 3655, SE 13 3800", () => {
    const { se, prints } = run("fsg1-sandi-pl-s1-off", 4, "off");
    expect([inWindow(prints, 3600, 3700), inWindow(se[13] ?? [], 3700, 3900)]).toEqual([[3655], [3800]]);
  }, 240000);
});

describe("fsg1: the Future Sight landing after a Yawn sleep print (ROM labs fsg1-yawn)", () => {
  it("fsg1-yawn-s1-off: Yawn print 3393, took-attack print 3489, SE 13 3634", () => {
    const { se, prints } = run("fsg1-yawn-s1-off", 4, "off");
    expect([inWindow(prints, 3350, 3550), inWindow(se[13] ?? [], 3600, 3700)]).toEqual([[3393, 3489], [3634]]);
  }, 240000);
  it("fsg1-yawn-s1-on: the landing print sits 96 rows after the Yawn sleep print (ROM 3561 -> 3657)", () => {
    const { prints } = run("fsg1-yawn-s1-on", 4, "on");
    const [yawn, landing] = inWindow(prints, 3500, 3700);
    expect(landing! - yawn!).toBe(96);
  }, 240000);
});
