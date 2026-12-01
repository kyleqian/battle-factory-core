// scf2 (docs/aud251-s11-scoreboard-refresh.md "scf2", sws1 "Left"): Toxic used behind the attacker's own Substitute. ROM lab sws1-jynx-toxic-confuse-player-on: the status animation's SE 148 x6 sit at 1205 + 14k;
// the engine's presented command held STA5's 7 script-tail rows (the unsubbed body's) on top of the swap composite (316) + 10 lead + 4 status tail, so every one was +7 late (1212 ...).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off") => any;
};

function soundFrames(name: string, seed: number, scene: "on" | "off"): Map<number, number[]> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), seed, scene);
  const out = new Map<number, number[]>();
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id !== null && e.frame !== null) out.set(e.id, [...(out.get(e.id) ?? []), e.frame]);
  }
  return out;
}


describe("scf2: Toxic behind the attacker's Substitute", () => {
  it("sws1-jynx-toxic-confuse-player-on: the status animation SEs sit on the ROM rows 1205 .. 1275", () => {
    const sounds = soundFrames("sws1-jynx-toxic-confuse-player-on", 0, "on");
    const status = (sounds.get(148) ?? []).filter((frame) => frame >= 1200 && frame <= 1290);
    expect(status).toEqual([1205, 1219, 1233, 1247, 1261, 1275]);
  });
});
