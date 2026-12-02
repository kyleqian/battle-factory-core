// shn2: the shiny mon reached by a FORCED drag-in or a Baton Pass (ROM labs tools/battle-lab/shn2-{rpl,rfo,bp}-{shiny,ctl}-{on,off}.json, tools/integration/shn2/mklabs.py).
// rpl = the foe's Roar drags the player's shiny RATTATA in: SE_BALL_OPEN 561 ON / 298 OFF, SE_SHINY +75 (636 / 373), the "Go!" print (ForceOut+0xb) 674 / 411 = ball-open + 113 (controls 618 / 343).
// rfo = the player's Roar drags a shiny foe in: SE_BALL_OPEN 511 / 253, SE_SHINY +74 (585 / 327), the print 646 / 388 = ball-open + 135.
// bp = the player's Baton Pass hands to a shiny RATTATA (btp3-bp-pl-swd): SE_BALL_OPEN 2183, SE_SHINY 2258 (+75), both scenes (the control has no SE_SHINY).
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

function run(name: string, scene: "on" | "off"): { se: Record<number, number[]>; turnEnd: number[]; prints: number[] } {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state: any = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  const se: Record<number, number[]> = {};
  const turnEnd: number[] = [];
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
      if (key !== "" && cmd.type === "turn-end") turnEnd.push(state.frame);
      if (key !== "" && cmd.type === "message") prints.push(state.frame + (cmd.leadFrames ?? 0));
    }
  }
  return { se, turnEnd, prints };
}


const CASES = [
  ["rpl", "on", 561, 636, 675], ["rpl", "off", 298, 373, 411],
  ["rfo", "on", 511, 585, 646], ["rfo", "off", 253, 327, 388],
  ["bp", "on", 2183, 2258, undefined], ["bp", "off", 2183, 2258, undefined],
] as const;

describe("shn2: a shiny mon dragged in by Roar / passed to by Baton Pass (SE_SHINY + the star hold)", () => {
  for (const [kind, scene, open, shinySe, print] of CASES) {
    it(`${kind} Scene ${scene.toUpperCase()}: SE_BALL_OPEN ${open}, SE_SHINY ${shinySe}${print === undefined ? "" : `, print ${print}`}; the control has no SE_SHINY`, () => {
      const shiny = run(`shn2-${kind}-shiny-${scene}`, scene);
      expect(shiny.se[15]).toContain(open);
      expect(shiny.se[102]).toEqual([shinySe]);
      if (print !== undefined) expect(shiny.prints).toContain(print);
      const ctl = run(`shn2-${kind}-ctl-${scene}`, scene);
      expect(ctl.se[15]).toContain(open);
      expect(ctl.se[102]).toBeUndefined();
    });
  }
});
