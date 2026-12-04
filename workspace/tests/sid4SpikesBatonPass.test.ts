// sid4 (ISSUES #219 / S11, sid3 "What is left"): the opponent's Baton Pass send-in onto Spikes. ROM: BattleScript_EffectBatonPass+0x33 `switchinanim` ->
// SpikesOnAttacker hp row 4 rows after the animation's exec end, the same 6-row settle as a faint replacement (spk1), not the 11-row waitstate hold (hp row, Spikes print
// and every later row of the turn were +5 late). Rows are labCompare ROM rows of tools/battle-lab/sid3-bp-lefto-*.json.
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

function seRows(name: string, scene: "on" | "off", id: number): number[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state: any = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  const rows: number[] = [];
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id === id) rows.push(e.frame);
  }
  return rows;
}

describe("sid4: Baton Pass send-in onto Spikes (sid3-bp-lefto-on)", () => {
  it("the Leftovers heal's SEs 152 / 228 / 102 sit on the ROM rows", () => {
    expect(seRows("sid3-bp-lefto-on", "on", 152)).toEqual([937, 969, 1001]);
    expect(seRows("sid3-bp-lefto-on", "on", 228)).toEqual([1033]);
    expect(seRows("sid3-bp-lefto-on", "on", 102)).toEqual([1105]);
  }, 240000);
});

function messageStarts(name: string, scene: "on" | "off"): number[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state: any = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  const starts: number[] = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    state = tick(state, advance.buttons);
    const res: any = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const cmd = res?.segments?.[res.segmentIndex]?.commands?.[res.commandIndex];
    const key = cmd === undefined || res.lifecycle?.phase !== "presenting" ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key !== last) {
      last = key;
      if (key !== "" && cmd.type === "message") starts.push(state.frame);
    }
  }
  return starts;
}

describe("sid4: Scene OFF Leftovers heal after a Trace print (sid3-bp-lefto-off)", () => {
  // ROM first glyphs (labCompare): Spikes 447, Trace 585, Leftovers 731 (Pausex20 696 .. 728, +0x7 729); the heal print was 23 rows early before
  it("the Spikes, Trace and Leftovers prints sit on the ROM rows", () => {
    const starts = messageStarts("sid3-bp-lefto-off", "off");
    for (const rom of [447, 585, 731]) expect(starts).toContain(rom);
  }, 240000);
  it("sid3-bp-lefto-on prints are unchanged on the ROM rows", () => {
    const starts = messageStarts("sid3-bp-lefto-on", "on");
    for (const rom of [680, 818, 1143]) expect(starts).toContain(rom);
  }, 240000);
});
