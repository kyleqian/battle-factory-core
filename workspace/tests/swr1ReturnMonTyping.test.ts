// swr1 (docs/aud251-s11-scoreboard-refresh.md "swr1"): the player's STRINGID_RETURNMON (BattleScript_ActionSwitch, printed without waitmessage) types its L-1 rows and holds 9
// before returnatktoball; there is no 24-row minimum. ROM labs (labCompare.sh, one lab per hpScale text variant of the foe, battle_message.c:2081-2090): the ball-return SE 15 is
// 29..33 rows after the print starts, as the glyph count of "that's enough!\nCome back!" / ", come back!" / "OK!\nCome back!" / "good!\nCome back!" says.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

type Engine = ReturnType<typeof createInitialState>;
const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as { labBackedStage: (file: string, state: Engine, rngSeed?: number, scene?: "on" | "off", romTrainer?: boolean) => Engine };

function se15(lab: string, scene: "on" | "off"): number[] {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number }> } };
  let state: Engine = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
  const total = request.trace.segments.reduce((n, s) => n + s.frames, 0);
  const frames: number[] = [];
  for (const advance of traceAdvances(request.trace.segments as never)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id === 15) frames.push(e.frame);
  }
  return frames;
}

const ROM_RECALL_SE15: Record<string, number> = {
  "swr1-rs2-switch-off": 1486,
  "swr1-rs2-switch-on": 2336,
  "swr1-rs3-switch-off": 1483,
  "swr1-rs3-switch-on": 2338,
};

describe("player recall print rows (swr1)", () => {
  for (const [lab, rom] of Object.entries(ROM_RECALL_SE15)) {
    it(`${lab}: the recall's ball-return SE 15 lands on ROM row ${rom}`, { timeout: 180_000 }, () => {
      expect(se15(lab, lab.endsWith("-on") ? "on" : "off")[0]).toBe(rom);
    });
  }
});
