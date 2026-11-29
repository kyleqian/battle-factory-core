// lsd3: the Scene ON Leech Seed drain right after BattleScript_SideStatusWoreOff's print is 5 rows earlier than after a hit's print + MoveEnd rows (ROM lab lsd3-wore-on: SideStatusWoreOff+0x3
// printstring -> LeechSeedTurnDrain+0x7 is 96 rows; T2X s4827 d12 / d23). Was +5 on every drain row of the turn-5 chain. The first four turns (drain after the move's MoveEnd rows) stay exact.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function seFrames(name: string, ids: readonly number[]): Record<number, number[]> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on", true);
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  const out: Record<number, number[]> = Object.fromEntries(ids.map((id) => [id, []]));
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id !== null && ids.includes(e.id)) out[e.id]!.push(e.frame);
  }
  return out;
}

describe("lsd3: Leech Seed drain after the side-status wore-off print (Scene ON)", () => {
  it("lsd3-wore-on: SE 180 / 179 on the ROM rows of all five turns (turn 5 = after the Light Screen wore-off print)", () => {
    const frames = seFrames("lsd3-wore-on", [180, 179]);
    expect(frames[180]).toEqual([590, 1698, 2832, 3966, 5197]);
    expect(frames[179]).toEqual([703, 1811, 2945, 4079, 5310]);
  });
});
