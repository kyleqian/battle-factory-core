// chn1: Absorb into the foe's Substitute (STRINGID_SUBSTITUTEDAMAGED, a `\p` print), then the drain heal bar and "energy drained" print: the ROM waits ~12 rows after the press
// (print ex0 2 -> AbsorbUpdateHp+0x0 10 -> print 5) that the engine skipped (ROM lab chn1-abs-sub-on / -off, T2R s5211 d20; every later row was 10 .. 13 early). No emulator.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";
import type { BattleResolutionPresentationState } from "../src/engine/battleResolutionPresentation.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (name: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", flag: boolean) => ReturnType<typeof createInitialState>;
};

type Command = { type: string; lines?: string[]; advance?: string; timing: { minimumFrames: number; holdFrames?: number; tailFrames?: number } };
function commandsAfterDamaged(lab: string, scene: "on" | "off", _seed: number): string[] {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number; buttons?: string[] }> } };
  let state = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
  for (const advance of traceAdvances(request.trace.segments as never)) {
    state = tick(state, advance.buttons);
    const resolution = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation as BattleResolutionPresentationState | null | undefined;
    const commands = (resolution?.segments[0]?.commands ?? []) as Command[];
    const damaged = commands.map((c) => (c.lines ?? []).join(" ").includes("took damage")).indexOf(true);
    if (damaged >= 0) {
      return commands.slice(damaged, damaged + 4).map((c) => `${c.type}${c.advance === undefined ? "" : `/${c.advance}`}:${c.timing.minimumFrames}${c.timing.holdFrames ? `+${c.timing.holdFrames}` : ""}${c.timing.tailFrames ? `t${c.timing.tailFrames}` : ""}`);
    }
  }
  throw new Error("no Substitute damaged message");
}

describe("chn1: Absorb into a Substitute -> drain bar (ROM lab, engine seed 2)", () => {
  for (const scene of ["on", "off"] as const) {
    it(`chn1-abs-sub-${scene}: the press-dismissed damaged print is followed by a 12-row automatic hold, then the drain bar and print`, () => {
      expect(commandsAfterDamaged(`chn1-abs-sub-${scene}`, scene, 2)).toEqual([
        "message/button:0+6", "message/automatic:0+12", "hp:0t4", "message/automatic:0+64",
      ]);
    });
  }
});
