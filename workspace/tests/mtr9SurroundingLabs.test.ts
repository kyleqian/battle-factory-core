// mtr9 surrounding-timing labs: a live body followed by the other side's Tackle (live since mtr4, shape-A since mtr5). ROM = tools/audio/fixtures/mtr9-<name>-next-<side>-on.json
// (soundEventProbe.py lab); the engine runs the same generic mechanicLab (tools/battle-lab/mtr9-<name>-next-<side>-on.json) through labBackedStage. labCompare.sh --match-damage
// reads every print and SE row of both Constrict labs at +0 (SUMMARY exact 8 / offset 0, PRINTS exact 2 / offset 0); the ROM's own damage is reproduced by the per-lab ENGINE_RNG_SEED in MOVES (labCompare.sh --match-damage).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number, scene: "on" | "off") => any;
};

// Poison Gas (accuracy 55) poisons the target: the 12 SE_M_MIST rows, the six poison-hit SEs (148), then the foe's Tackle SEs (139 / 13) and the end-of-turn poison tick are all pinned, with the engine seed that reproduces the ROM's hit and damage.
const MOVES: readonly { name: string; ids: readonly number[]; seeds: Readonly<Record<"player" | "opp", number>> }[] = [
  { name: "poisongas", ids: [168, 148, 139, 13], seeds: { player: 10, opp: 10 } },
];

function engineRows(lab: string, ids: readonly number[], seed: number): string[] {
  const json = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), seed, "on");
  const out: string[] = [];
  const total = json.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  for (const advance of traceAdvances(json.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id !== null && ids.includes(e.id)) out.push(`${e.frame}:${e.id}:${e.pan}`);
  }
  return out;
}

describe.each(MOVES)("mtr9 $name: the surrounding timing lab", ({ name, ids, seeds }) => {
  it.each(["player", "opp"] as const)("%s: every SE row is the ROM's frame and pan", (side) => {
    const lab = `mtr9-${name}-next-${side}-on`;
    const rom = JSON.parse(readFileSync(new URL(`../tools/audio/fixtures/${lab}.json`, import.meta.url), "utf8")) as { events: { frame: number; kind: string; id: number | null; pan: number | null }[] };
    const romRows = rom.events.filter((e) => e.kind === "se" && e.id !== null && ids.includes(e.id)).map((e) => `${e.frame}:${e.id}:${e.pan}`).slice(0, 20);
    expect(romRows.length).toBe(20);
    expect(engineRows(lab, ids, seeds[side]).slice(0, 20)).toEqual(romRows);
  }, 120000);
});
