// sub3: replay a battle lab through the app and return its SE frames (by id) and message command start frames.
import { readFileSync } from "node:fs";
import "../../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick } from "../../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../../src/engine/core.ts";
import { traceAdvances } from "../../tools/compare/traceReplay.ts";

const appTracePath = "../../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: number | undefined, scene: "on" | "off", romTrainer?: boolean) => any;
};

export function runLab(name: string, scene: "on" | "off"): { se: Map<number, number[]>; messages: number[] } {
  const lab = JSON.parse(readFileSync(new URL(`../../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
  const se = new Map<number, number[]>();
  const messages: number[] = [];
  let last = "";
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id !== null) se.set(e.id, [...(se.get(e.id) ?? []), e.frame]);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const command = res?.segments?.[res.segmentIndex]?.commands?.[res.commandIndex];
    const key = command === undefined || res.lifecycle?.phase !== "presenting" ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key !== last && key !== "" && command?.type === "message") messages.push(state.frame);
    last = key;
  }
  return { se, messages };
}

