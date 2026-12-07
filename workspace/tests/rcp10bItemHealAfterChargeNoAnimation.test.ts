// rcp10b: a Leftovers heal after a semi-invulnerable charge turn (Dig / Bounce print, no HELD_ITEM_EFFECT animation) opens 11 rows (player holder) / 14 rows (foe holder) after the engine's message command.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function leads(name: string, seed: number | undefined, frames: readonly number[]): { start: number; lead: number }[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), seed, "on", true);
  const rows: { start: number; lead: number }[] = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const command = res?.lifecycle?.phase === "presenting" ? res.segments[res.segmentIndex]?.commands[res.commandIndex] : undefined;
    const key = command === undefined ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key !== last) {
      last = key;
      if (command !== undefined && command.type === "message" && frames.includes(state.frame)) rows.push({ start: state.frame, lead: command.leadFrames ?? 0 });
    }
  }
  return rows;
}

describe("rcp10b: the heal print after a Dig / Bounce charge turn", () => {
  it("slp2-digheal-on (seed 8): the player's Leftovers print, ROM glyph 2200 = command 2189 + 11", { timeout: 180_000 }, () => {
    expect(leads("slp2-digheal-on", 8, [2189])).toEqual([{ start: 2189, lead: 11 }]);
  });
  it("hic7-bounce-plr-on: the player's heal after the Bounce charge turn carries the 11 rows (ROM glyph 584)", { timeout: 180_000 }, () => {
    expect(leads("hic7-bounce-plr-on", undefined, [573])).toEqual([{ start: 573, lead: 11 }]);
  });
  it("rcp10-digheal-foe-on / hic7-bounce-foe-on: the foe holder's heal opens 14 rows after its command (ROM glyphs 716 / 584)", { timeout: 180_000 }, () => {
    expect(leads("rcp10-digheal-foe-on", 0, [702])).toEqual([{ start: 702, lead: 14 }]);
    expect(leads("hic7-bounce-foe-on", undefined, [570])).toEqual([{ start: 570, lead: 14 }]);
  });
});
