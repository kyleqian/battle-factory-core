// scf2 (docs/aud251-s11-scoreboard-refresh.md "scf2", fcr1 "Left"): Scene OFF, a faint after the confusion self-hit's KO. ROM labs fcr1-conf-{plr-s4,plr-s7,foe-s3}-off: self-hit SE 13 -> faint SE 16 is 161 rows
// (the same 161 as Scene ON's fcr1-conf-*-on); the engine's hit-animation -> hp bar chain is one row short of the ROM's (hit 35 vs the ROM's 36 to the bar), so the faint, its cry and its print were 1 row early.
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

describe("scf2: the faint SE after the confusion self-hit KO", () => {
  it.each([
    ["fcr1-conf-plr-s4-off", 0, "off", 720, 881],
    ["fcr1-conf-plr-s7-off", 0, "off", 1280, 1441],
    ["fcr1-conf-foe-s3-off", 0, "off", 724, 885],
    ["fcr1-conf-foe-s2-on", 3, "on", 1224, 1385],
    ["fcr1-conf-plr-s5-on", 3, "on", 1220, 1381],
  ] as const)("%s: self-hit SE 13 / faint SE 16 sit on the ROM rows", (name, seed, scene, se13, se16) => {
    // the engine seed whose self-hit lands on the ROM's SE 13 row (the lab's own RNG is not the engine's); the ON labs use the fcr1 seed.
    const sounds = [seed, ...Array.from({ length: 16 }, (_, at) => at)].map((s) => soundFrames(name, s, scene)).find((found) => (found.get(13) ?? []).includes(se13));
    expect(sounds).toBeDefined();
    const faint = (sounds!.get(16) ?? []).filter((frame) => frame > se13);
    expect(faint[0]).toBe(se16);
  }, 90000);
});
