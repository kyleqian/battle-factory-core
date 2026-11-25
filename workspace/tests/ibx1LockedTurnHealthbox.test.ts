// ibx1 (docs/ibx1-locked-turn-healthbox.md): the player's healthbox in the locked turns that follow a switch turn. Kyle's report (handoff 4b (i)):
// BEEDRILL -> WARTORTLE on the turn DELIBIRD started Ice Ball; in the next two turns (locked) the player's box was missing through the foe's text and
// animation, back after the resolution. The locked turns are appended as segments 1 and 2 to the SAME resolution as the switch (sourceDecision still
// {kind: "switch"}); hpb1 (30fee6b57) made the render view replay the earlier segment's switch-in, which restores the box the recall hid.
// The four labs (switch turn, then two locked turns; ROM lab dense captures show the box in every frame, docs/ibx1) run through the production tick:
// every frame of segments 1 and 2 must draw the player's box (render view flag AND the rendered pixels). Undo hpb1's four lines and 96 of 232
// sampled frames lose it.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, render, tick } from "../src/engine/core.ts";
import { createBattleResolutionPresentationRenderView } from "../src/engine/battleResolutionPresentationRender.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: undefined, scene: "on" | "off") => any;
};

const BOX_BODY = [255, 255, 222] as const;
const BOX_REGION = { x0: 126, y0: 86, x1: 240, y1: 120 } as const;

function boxBodyPixels(rgba: Uint8ClampedArray | Uint8Array): number {
  let n = 0;
  for (let y = BOX_REGION.y0; y < BOX_REGION.y1; y += 1) {
    for (let x = BOX_REGION.x0; x < BOX_REGION.x1; x += 1) {
      const i = (y * 240 + x) * 4;
      if (rgba[i] === BOX_BODY[0] && rgba[i + 1] === BOX_BODY[1] && rgba[i + 2] === BOX_BODY[2]) n += 1;
    }
  }
  return n;
}

interface LockedTurnFrames {
  readonly framesBySegment: number[];
  readonly missingFlag: number[];
  readonly missingPixels: number[];
  readonly lockedMoveAnimations: number;
  readonly sourceKinds: Set<string>;
}

function lockedTurnFrames(name: string, scene: "on" | "off", lockedMove: number): LockedTurnFrames {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene);
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  const out: LockedTurnFrames = { framesBySegment: [0, 0, 0], missingFlag: [], missingPixels: [], lockedMoveAnimations: 0, sourceKinds: new Set() };
  let lastCommand = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    state = tick(state, advance.buttons);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    if (res === null || res === undefined || res.segmentIndex < 1) continue;
    out.sourceKinds.add(res.sourceDecision.kind);
    const command = res.segments[res.segmentIndex]?.commands[res.commandIndex];
    const key = `${res.segmentIndex}.${res.commandIndex}`;
    if (command?.type === "move-animation" && command.animation?.moveId === lockedMove && key !== lastCommand) out.lockedMoveAnimations += 1;
    lastCommand = key;
    out.framesBySegment[res.segmentIndex] = (out.framesBySegment[res.segmentIndex] ?? 0) + 1;
    // The foe's faint (turn 3 here) ends the box's own subject; the player's box is checked until the resolution is over.
    if (!createBattleResolutionPresentationRenderView(res).visibility.player.healthbox) out.missingFlag.push(advance.frame);
    // Pixels: every 3rd frame (render is the expensive half).
    if (advance.frame % 3 === 0 && boxBodyPixels(render(state)) < 200) out.missingPixels.push(advance.frame);
  }
  return out;
}

const LABS = [
  { name: "ibx1-iceball-switch-on", scene: "on", move: 301 },
  { name: "ibx1-iceball-switch-off", scene: "off", move: 301 },
  { name: "ibx1-rollout-switch-on", scene: "on", move: 205 },
  { name: "ibx1-rollout-switch-off", scene: "off", move: 205 },
] as const;

describe("ibx1: the player's healthbox in the locked turns after the turn that switched", () => {
  for (const lab of LABS) {
    it(`${lab.name}: the box is drawn in every frame of both locked turns`, () => {
      const frames = lockedTurnFrames(lab.name, lab.scene, lab.move);
      // The two locked turns are continuation segments of the switch turn's resolution (source decision = switch).
      expect([...frames.sourceKinds]).toEqual(["switch"]);
      expect(frames.framesBySegment[1]).toBeGreaterThan(300);
      expect(frames.framesBySegment[2]).toBeGreaterThan(250);
      // The foe's locked move plays again in the continuation (turn 2 at least).
      if (lab.scene === "on") expect(frames.lockedMoveAnimations).toBeGreaterThanOrEqual(1);
      expect(frames.missingFlag).toEqual([]);
      expect(frames.missingPixels).toEqual([]);
    }, 180000);
  }
});
