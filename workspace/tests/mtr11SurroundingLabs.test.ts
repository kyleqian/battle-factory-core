// mtr11 surrounding-timing labs: a live body followed by the other side's Tackle (live since mtr4, shape-A since mtr5). ROM = tools/audio/fixtures/mtr11-<name>-next-<side>-on.json
// (soundEventProbe.py lab); the engine runs the same generic mechanicLab (tools/battle-lab/mtr11-<name>-next-<side>-on.json) through labBackedStage. labCompare.sh --match-damage
// reads every print and SE row of both Camouflage labs at +0 (SUMMARY exact 3 / offset 0, PRINTS exact 3 / offset 0); the ROM's own damage is reproduced by the per-lab ENGINE_RNG_SEED in MOVES (labCompare.sh --match-damage).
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

// Camouflage (a Surskit user: a Normal type fails against the lab's environment): its SE_M_FAINT_ATTACK row, the "changed type" print, then the foe's Tackle SEs (139 / 13), with the engine seed that reproduces the ROM's damage.
const MOVES: readonly { name: string; ids: readonly number[]; rows: number; seeds: Readonly<Record<"player" | "opp", number>> }[] = [
  { name: "camouflage", ids: [190, 139, 13], rows: 3, seeds: { player: 3, opp: 0 } },
  // Mist: the fifteen looped SE_M_MIST rows (wait 20), then the foe's Tackle SEs (139 / 13); labCompare.sh --match-damage reads every print and SE row of both labs at +0 (SUMMARY exact 17, PRINTS exact 3).
  { name: "mist", ids: [168, 139, 13], rows: 17, seeds: { player: 0, opp: 0 } },
  // Conversion (a Surskit user: a Normal user fails against the lab's environment): four SE_M_SWIFT, SE_M_BARRIER, the "changed type" print, then the foe's Tackle SEs (139 / 13); the engine seed that hits like the ROM's Tackle is 1 (labCompare.sh --match-damage: SUMMARY exact 7 / offset 0, PRINTS exact 3 / offset 0, DAMAGE same on both labs).
  { name: "conversion", ids: [206, 208, 139, 13], rows: 7, seeds: { player: 1, opp: 1 } },
  // Growl: the stat-down SE 245 after the double cry (SoundTask_WaitForCry), then the foe's Tackle SEs (139 / 13).
  { name: "growl", ids: [245, 139, 13], rows: 3, seeds: { player: 1, opp: 1 } },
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

describe.each(MOVES)("mtr11 $name: the surrounding timing lab", ({ name, ids, rows, seeds }) => {
  it.each(["player", "opp"] as const)("%s: every SE row is the ROM's frame and pan", (side) => {
    const lab = `mtr11-${name}-next-${side}-on`;
    const rom = JSON.parse(readFileSync(new URL(`../tools/audio/fixtures/${lab}.json`, import.meta.url), "utf8")) as { events: { frame: number; kind: string; id: number | null; pan: number | null }[] };
    const romRows = rom.events.filter((e) => e.kind === "se" && e.id !== null && ids.includes(e.id)).map((e) => `${e.frame}:${e.id}:${e.pan}`).slice(0, rows);
    expect(romRows.length).toBe(rows);
    expect(engineRows(lab, ids, seeds[side]).slice(0, rows)).toEqual(romRows);
  }, 120000);
});
