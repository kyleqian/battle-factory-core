// cnp1: ROM labs measured after the press / head of the attack-canceler prints (labCompare.sh --scene auto, DAMAGE same, ENGINE_RNG_SEED = the seed below).
// (A) Disabled shares Taunt's `\p` press release: after the blocked print's press the weather tick (print ROM 3122, SE 219 3210) was ENG -2 in both scenes (lab dit1-dis-sand-plr-{on,off}).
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

/** Every message command's first-glyph frame (start + leadFrames) of the lab's engine run. */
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

const CASES: ReadonlyArray<readonly [string, number, "on" | "off", readonly number[], number | null]> = [
  ["dit1-dis-sand-plr-on", 1, "on", [1806, 3122], 3210],
  ["dit1-dis-sand-plr-off", 1, "off", [1724, 3122], null],
];

describe("cnp1: the Disabled press release is on the ROM's rows", () => {
  for (const [lab, seed, scene, prints, se219] of CASES) {
    it(`${lab}: prints ${prints.join(" / ")}${se219 === null ? "" : `, SE 219 ${se219}`}`, () => {
      const result = run(lab, seed, scene);
      for (const row of prints) expect(result.prints).toContain(row);
      if (se219 !== null) expect(result.se[219]).toContain(se219);
    }, 240000);
  }
});
