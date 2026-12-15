// sbs3: the Skull Bash strike turn after the foe's action (chg5-skullbash-foefirst-wg-on, Scene ON, romTrainer, ENGINE seed 29).
// ROM rows (labCompare): turn 2 SE 152 / 20 / 141 x3 / 16 at 951 / 1003 / 1003 / 1011 / 1020 / 1309, all +0 (the foe's Water Gun SE 13 is -1 in turn 1 and 2, pre-existing).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: number | undefined, scene: "on" | "off", romTrainer?: boolean) => any;
};

describe("sbs3: Skull Bash strike turn after the foe's action", () => {
  it("chg5-skullbash-foefirst-wg-on turn 2: SE 152 / 20 / 141 / 16 match the ROM rows", () => {
    const name = "chg5-skullbash-foefirst-wg-on";
    const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
    let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), 29, "on", true);
    const out: Array<[number, number]> = [];
    const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
    for (const advance of traceAdvances(lab.trace.segments)) {
      if (advance.frame > total) break;
      const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
      state = result.result;
      for (const e of result.events) if (e.kind === "se" && e.id !== null && [152, 20, 141, 16].includes(e.id) && e.frame > 900) out.push([e.frame, e.id]);
    }
    expect(out).toEqual([[951, 152], [1003, 20], [1003, 141], [1011, 141], [1020, 141], [1309, 16]]);
  }, 120000);
});
