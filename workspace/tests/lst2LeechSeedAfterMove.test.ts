// lst2: the end-turn Leech Seed drain after the foe's last move (ROM labs lst2-*, tools/integration/lst2/genLabs.py; T2L s7102 d15 / d19, s8070 d21, T2O s5928 recoil rows).
// Sleep (Spore / Sleep Powder) icon -> MoveEnd -> drain: ROM 14 rows (ON SE 180 -5 / OFF "drained" print -3); paralysis icon: -4 both scenes; recoil print: -2 both scenes;
// Rest + Chesto cure icon straight before the drain: the icon holds 1 row, not 12 (+11 both scenes). Scene OFF Wish cast turn: the cast's Pausex20 runs before the seeded tick (351 / 3477, was -37). Scene ON asserts the ROM SE 180 rows, Scene OFF the ROM "drained" print's first row.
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

function seFrames(name: string, seed: number | undefined, id: number): number[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), seed, "on", true);
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  const out: number[] = [];
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id === id) out.push(e.frame);
  }
  return out;
}

function messageStarts(name: string, seed: number | undefined): number[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "off" }), seed, "off", true);
  const starts: number[] = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const command = res?.lifecycle?.phase === "presenting" ? res.segments[res.segmentIndex]?.commands[res.commandIndex] : undefined;
    const key = command === undefined ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key === last) continue;
    last = key;
    if (command?.type === "message") starts.push(state.frame);
  }
  return starts;
}

describe("lst2: Scene ON drain SE 180 after the foe's last move", () => {
  it("after Spore (sleep icon, lst2-spore-on): ROM 802", () => {
    expect(seFrames("lst2-spore-on", undefined, 180)).toEqual([802]);
  });
  it("after Thunder Wave (paralysis icon, lst2-twave-on): the first turn's ROM 696", () => {
    expect(seFrames("lst2-twave-on", undefined, 180)[0]).toBe(696);
  });
  it("after Double-Edge recoil (lst2-recoil1-on, seed 124482551): ROM 807", () => {
    expect(seFrames("lst2-recoil1-on", 124482551, 180)).toEqual([807]);
  });
  it("after Rest + Chesto (lst2-rest-on): ROM 519 / 2570 / 3783", () => {
    expect(seFrames("lst2-rest-on", undefined, 180)).toEqual([519, 2570, 3783]);
  });
});

describe("lst2: Scene OFF drained print after the foe's last move", () => {
  it.each([
    ["lst2-spore-off", undefined, 450],
    ["lst2-twave-off", undefined, 489],
    ["lst2-recoil1-off", 124482551, 654],
    ["lst2-rest-off", undefined, 2321],
    ["lst2-wish-off", undefined, 351],
    ["lst2-wish-off", undefined, 3477],
  ] as const)("%s: a message opens on the ROM row %i", (name, seed, row) => {
    expect(messageStarts(name, seed)).toContain(row);
  });
});
