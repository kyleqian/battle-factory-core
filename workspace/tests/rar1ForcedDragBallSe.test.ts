// rar1 (docs/aud251-s11-scoreboard-refresh.md "rar1", ISSUES #219): a Scene ON Roar / Whirlwind drag-in (BattleScript_TrainerBattleForceOut's switchinanim) opens the ball
// (SE_BALL_OPEN 15) and plays the dragged-in cry one row after the voluntary send-in's elapsed. ROM labs rar1w-roar-*-on (the Roar user's cry length does not matter:
// Move_ROAR's ROAR_2 is length 60, over before the 99 / 104-row body ends), both sides.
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

function eventFrames(name: string): { se15: number | undefined; cry: number[] } {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on");
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  let se15: number | undefined;
  const cry: number[] = [];
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) {
      if (e.kind === "se" && e.id === 15 && se15 === undefined) se15 = e.frame ?? undefined;
      if (e.kind === "cry") cry.push(e.frame ?? -1);
    }
  }
  return { se15, cry };
}

describe("rar1: the Scene ON forced drag-in's ball SE and cry", () => {
  // [lab, ROM SE 15 frame, ROM drag-in cry frame]
  it.each([
    ["rar1w-roar-aron-player-on", 509, 525],
    ["rar1w-roar-wailord-player-on", 512, 528],
    ["rar1w-roar-charizard-opp-on", 558, 574],
    ["rar1w-roar-jynx-opp-on", 555, 571],
  ])("%s: SE 15 on ROM frame %i, drag-in cry on %i", (name, rom, romCry) => {
    const { se15, cry } = eventFrames(name);
    expect(se15).toBe(rom);
    expect(cry[cry.length - 1]).toBe(romCry);
  }, 60000);
});
