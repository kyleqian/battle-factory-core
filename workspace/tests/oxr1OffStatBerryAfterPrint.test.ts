// oxr1 (docs/aud251-s11-scoreboard-refresh.md "oxr1"): Scene OFF stat berry after a hit that ends in a PRINT (the effectiveness message), labs tools/integration/oxr1/makeLabs.py.
// ROM rows = labCompare.sh (soundEventProbe.py lab --profile off): the super-effective hit's SE 14 -> BattleScript_BerryStatRaiseEnd2's 33-row Pausex20 + BattleScript_StatUp's SE 239.
// The gap grows 1:1 with the hit's hp bar (the lab stage's engine rolls its own damage), so each pin is ROM gap + (engine bar - ROM bar).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

type Engine = ReturnType<typeof createInitialState>;
const appTracePath = "../tools/compare/appTrace.ts";
const { APP_STAGES, labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  APP_STAGES: Record<string, (state: Engine) => Engine>;
  labBackedStage: (file: string, state: Engine) => Engine;
};

type HpResolution = { segments: ReadonlyArray<{ commands: ReadonlyArray<{ type: string; from?: number; to?: number }> }>; segmentIndex: number; commandIndex: number };

function gapAfterLastHit(lab: string, statSe = 239): { gap: number; bar: number } {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number }> } };
  let state: Engine = createInitialState({ appRoute: "generated-orchestrator", battleScene: "off" });
  state = APP_STAGES[lab] !== undefined ? APP_STAGES[lab]!(state) : labBackedStage(`${lab}.json`, state);
  const total = request.trace.segments.reduce((n, s) => n + s.frames, 0);
  let lastHit = -1;
  let bar = 0;
  for (const advance of traceAdvances(request.trace.segments as never)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    const resolution = (state as unknown as { factoryRoundBattleOrchestrator?: { battleResolutionPresentation?: HpResolution } }).factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const command = resolution?.segments[resolution.segmentIndex]?.commands[resolution.commandIndex];
    if (command?.type === "hp") bar = command.from! - command.to!;
    for (const event of result.events) {
      if (event.kind !== "se") continue;
      if (event.id === 13 || event.id === 14) lastHit = event.frame;
      if (event.id === statSe && event.frame > 25 && lastHit > 0) return { gap: event.frame - lastHit, bar };
    }
  }
  throw new Error(`${lab}: no stat SE after a hit`);
}

describe("Scene OFF stat berry after a print-ended hit (oxr1)", () => {
  // [lab, ROM gap SE 14 -> SE 239, ROM bar of the hit]
  const pins: Array<[string, number, number]> = [
    ["oxr1-bry-se-player-off", 232, 52],
    ["oxr1-bry-se-opponent-off", 229, 49],
  ];
  for (const [lab, romGap, romBar] of pins) {
    it(`${lab}: SE 239 ${romGap} rows after the hit's SE 14 + (engine bar - ROM bar ${romBar}), +-1`, { timeout: 120_000 }, () => {
      const { gap, bar } = gapAfterLastHit(lab);
      expect(Math.abs(gap - (romGap + (bar - romBar)))).toBeLessThanOrEqual(1);
    });
  }
});

// Speed Boost's print, then the Liechi Berry (BattleScript_BerryStatRaiseEnd2 -> StatUp, 33-row Pausex20 first): tools/integration/oxr1/makeLabs.py bry-sb. ROM SE 239 rows (Speed Boost, berry): player 342 / 562, opponent 340 / 564.
// The lab stage's engine damage roll is ENGINE_RNG_SEED-dependent, so the pin is the gap between the two SE 239 rows (ROM 220 / 224), +-1 for each row's D4 phase.
function stat239Frames(lab: string): number[] {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number }> } };
  let state: Engine = createInitialState({ appRoute: "generated-orchestrator", battleScene: "off" });
  state = labBackedStage(`${lab}.json`, state);
  const total = request.trace.segments.reduce((n, s) => n + s.frames, 0);
  const frames: number[] = [];
  for (const advance of traceAdvances(request.trace.segments as never)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const event of result.events) if (event.kind === "se" && event.id === 239) frames.push(event.frame);
  }
  return frames;
}

describe("Scene OFF stat berry after Speed Boost's print (oxr1)", () => {
  for (const [lab, romGap] of [["oxr1-bry-sb-player-off", 220], ["oxr1-bry-sb-opponent-off", 224]] as const) {
    it(`${lab}: the berry's SE 239 is ${romGap} rows after Speed Boost's, +-2`, { timeout: 120_000 }, () => {
      const frames = stat239Frames(lab);
      expect(frames).toHaveLength(2);
      expect(Math.abs(frames[1]! - frames[0]! - romGap)).toBeLessThanOrEqual(2);
    });
  }
});

// A hit that falls straight into its own stat drop (Overheat's BattleScript_SAtkDown2, no MoveEnd between), ROM labs oxr1-ovh-*: SE 245 is 77 rows after the hit's SE 13 (the 8-point bar is under the 28-row floor, so the gap does not depend on the engine's damage roll while its bar stays under 27 rows).
describe("Scene OFF hit -> SAtkDown2 (oxr1)", () => {
  for (const lab of ["oxr1-ovh-player-off", "oxr1-ovh-opponent-off"]) {
    it(`${lab}: SE 245 is 77 rows after the hit's SE 13, +-1`, { timeout: 120_000 }, () => {
      const { gap, bar } = gapAfterLastHit(lab, 245);
      expect(bar).toBeLessThan(27);
      expect(Math.abs(gap - 77)).toBeLessThanOrEqual(1);
    });
  }
});
