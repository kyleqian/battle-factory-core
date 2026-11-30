// fcr1 (docs/aud251-s11-scoreboard-refresh.md "fcr1", t2k19 lead 2): Scene ON, a faint after the confusion self-hit's KO. The faint SE (SE 16) sat 5 rows after the ROM's: the full SCENE_ON_LAG
// compensation over-corrected, because the self-hit's hit-animation -> hp chain is only 3 rows short in the engine. ROM gap SE 13 (self-hit) -> SE 16 is 161 rows in labs fcr1-conf-{foe-s2,plr-s5}-on.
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

function soundFrames(name: string, seed: number): Map<number, number[]> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), seed, "on");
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

describe("fcr1: the Scene ON faint SE after the confusion self-hit KO", () => {
  it.each(["fcr1-conf-foe-s2-on", "fcr1-conf-plr-s5-on"])("%s: self-hit SE 13 -> faint SE 16 is the ROM's 161 rows", (name) => {
    const sounds = soundFrames(name, 3);
    const hit = sounds.get(13) ?? [];
    const faint = sounds.get(16) ?? [];
    expect(faint).toHaveLength(1);
    expect(faint[0]! - hit[hit.length - 1]!).toBe(161);
  }, 90000);
});
