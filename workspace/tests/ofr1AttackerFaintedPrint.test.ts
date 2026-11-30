// ofr1 (ISSUES #219 / S11): Scene ON, the attacker's own "fainted!" print of an Explosion / Self-Destruct that KOs its target. ROM: FaintAttacker+0x7 ex0 (613) -> +0xc printstring row (615) -> first glyph 616
// (sd: 533 -> 535 -> 536); the engine's faint command ended on the +0x7 row, so the print started 2 early (614 / 534). Labs rsx1-{ex,sd}-{player,foe}-on (labCompare PRINTS exact 3 / 3 after).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as any;

function lastMessageStart(name: string): number {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state: any = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on");
  const frames = lab.trace.segments.reduce((n: number, s: any) => n + s.frames, 0);
  let last = "";
  let start = -1;
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > frames) break;
    state = tick(state, advance.buttons);
    const res: any = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const cmd = res?.segments?.[res.segmentIndex]?.commands?.[res.commandIndex];
    const key = cmd === undefined || res.lifecycle?.phase !== "presenting" ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key === last) continue;
    last = key;
    if (key !== "" && cmd.type === "message") start = state.frame;
  }
  return start;
}

describe("ofr1: Scene ON Explosion / Self-Destruct attacker fainted print", () => {
  it.each([
    ["rsx1-ex-player-on", 616],
    ["rsx1-ex-foe-on", 616],
    ["rsx1-sd-player-on", 536],
    ["rsx1-sd-foe-on", 536],
  ] as const)("%s: the attacker's print starts on the ROM frame %i", (name, rom) => {
    expect(lastMessageStart(name)).toBe(rom);
  }, 90000);
});
