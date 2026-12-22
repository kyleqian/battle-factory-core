// rpa22 (ISSUES #250, ROM labs dca10-psnleech-pfirst / dca10-sanddouble, Scene OFF and ON): after an end-turn "fainted!" box the next end-turn tick's print opens later than the engine's
// command chain: the poison tick after a Leech Seed KO (9 rows, Scene OFF too; ON already had it) and the second Sandstorm buffet (12 rows, both scenes). Frames = message command starts;
// ROM first glyphs: poison tick 9608 (both scenes), second buffet 935 (OFF) / 1237 (ON).
import "../src/engine/monPicPixelsInstall.ts";
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import { labBackedStage } from "../tools/compare/appTrace.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";
import { readFileSync } from "node:fs";

function commands(lab: string, scene: "on" | "off", seed: number | undefined): { frame: number; type: string; text: string }[] {
  let state: any = createInitialState({ appRoute: "generated-orchestrator", battleScene: scene });
  state = labBackedStage(`${lab}.json`, state, seed, scene, true);
  const segments = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")).trace.segments;
  const out: { frame: number; type: string; text: string }[] = [];
  let last = "";
  for (const advance of traceAdvances(segments)) {
    state = tick(state, advance.buttons);
    const res: any = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const cmd = res?.segments?.[res.segmentIndex]?.commands?.[res.commandIndex];
    const key = cmd === undefined ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key !== last && cmd !== undefined) out.push({ frame: state.frame, type: cmd.type, text: cmd.lines?.join(" ") ?? "" });
    last = key;
  }
  return out;
}

// The message command starts at the press (923 / 1225 / 9599); the lead rows lengthen the command, so the NEXT command's start carries them (ROM first glyph = message start + the lead).
function nextAfter(lab: string, scene: "on" | "off", seed: number | undefined, messageFrame: number): { frame: number; type: string } {
  const all = commands(lab, scene, seed);
  const i = all.findIndex((c) => c.frame === messageFrame && c.type === "message");
  expect(i).toBeGreaterThan(0);
  return { frame: all[i + 1]!.frame, type: all[i + 1]!.type };
}

describe("rpa22: the next end-turn tick after an end-turn faint box", () => {
  it("dca10-psnleech-pfirst off: the poison tick after the Leech Seed KO's box opens 9 rows later (hp 9703, was 9694; ROM first glyph 9608)", () => {
    expect(nextAfter("dca10-psnleech-pfirst-off", "off", 24, 9599)).toEqual({ frame: 9703, type: "hp" });
  }, 240000);
  it("dca10-psnleech-pfirst on: the same tick (the Scene ON lead existed; control)", () => {
    expect(nextAfter("dca10-psnleech-pfirst-off", "on", 24, 9599)).toEqual({ frame: 9703, type: "status-animation" });
  }, 240000);
  it("dca10-sanddouble off: the second buffet opens 12 rows later (hit animation 1040, was 1028; ROM first glyph 935)", () => {
    expect(nextAfter("dca10-sanddouble-off", "off", undefined, 923)).toEqual({ frame: 1040, type: "hit-animation" });
  }, 240000);
  it("dca10-sanddouble on: the second buffet opens 12 rows later (hit animation 1342, was 1330; ROM first glyph 1237)", () => {
    expect(nextAfter("dca10-sanddouble-off", "on", undefined, 1225)).toEqual({ frame: 1342, type: "hit-animation" });
  }, 240000);
});
