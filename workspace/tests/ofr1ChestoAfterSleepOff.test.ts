// ofr1 (ISSUES #219 / S11): Scene OFF Chesto (and Lum) Berry after a primary sleep move (BattleScript_MoveEffectSleep -> UpdateEffectStatusIconRet -> BerryCureSlpRet). The ROM prints the cure 42 rows after the status icon
// (BerryCureSlpRet+0x0 -> Pausex20 -> +0x7 -> +0xa, glyph +1); the engine's held-item hold ran 2 rows longer, so the cure print, the icon and the next action's print / hit SE were all +2
// (labs hyp1-{spw,hyp}-chesto[-f]-off: Chesto print ROM 236 / 232, next hit SE 13 ROM 433 / 429 (player first) and 425 / 421 (foe first), engine 435 / 431 / 427 / 423 before). Labs: tools/integration/hyp1/makeLabs.py.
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

function se13(name: string, seed: number): number[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state: any = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "off" }), seed, "off", true);
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  const rows: number[] = [];
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id === 13) rows.push(e.frame);
  }
  return rows;
}

// [lab, engine seed matching the ROM's hit / berry, ROM hit SE 13 of the next action (the tank's Seismic Toss)]
const LABS: ReadonlyArray<readonly [string, number, number]> = [
  ["hyp1-spw-chesto-off", 1, 433],
  ["hyp1-spw-chesto-f-off", 1, 425],
  ["hyp1-hyp-chesto-off", 124482551, 429],
  ["hyp1-hyp-chesto-f-off", 10, 421],
  // Lum Berry after the same move: its cure print was +2 and the next action -10 (BerryCureChosenStatusRet icon -> next print 11 rows, the engine's icon lasted 1)
  ["hyp1-spw-lum-off", 1, 431],
  ["hyp1-spw-lum-f-off", 1, 423],
  ["hyp1-hyp-lum-off", 124482551, 427],
  ["hyp1-hyp-lum-f-off", 10, 419],
];

describe("ofr1: Chesto / Lum Berry after a primary sleep move (Scene OFF)", () => {
  for (const [lab, seed, rom] of LABS) {
    it(`${lab}: the next action's hit SE is on the ROM row`, () => {
      expect(se13(lab, seed)).toEqual([rom]);
    });
  }
});
