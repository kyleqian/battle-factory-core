// mtr8 surrounding-timing labs: a live body followed by the other side's Tackle (live since mtr4, shape-A since mtr5). ROM = tools/audio/fixtures/mtr8-<name>-next-<side>-on.json
// (soundEventProbe.py lab); the engine runs the same generic mechanicLab (tools/battle-lab/mtr8-<name>-next-<side>-on.json) through labBackedStage. labCompare.sh --match-damage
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

// Arm Thrust hits 2-5 times and the engine's multi-hit RNG draws never reproduce the ROM's hit count / damage (labCompare.sh --match-damage: NOSEED over 0..120), so every row after the first hit
// is shifted by the hp bar length and is not timing evidence. Only the first hit's three SE rows (193 / 134 / 14, +0 in both orientations) are pinned; the ROM labs run 900 frames to record the later hits and the foe's Tackle.
const MOVES: readonly { name: string; ids: readonly number[]; seeds: Readonly<Record<"player" | "opp", number>> }[] = [
  { name: "armthrust", ids: [193, 134, 14], seeds: { player: 0, opp: 0 } },
  // Vital Throw (priority -1) moves second after the faster Lv25 side's Tackle: ROM 213 / 280 / 327 (player) and 214 / 281 / 328 (opp), and the faint prints (labCompare: PRINTS exact 4 / 4, SE exact 5, +0).
  { name: "vitalthrow", ids: [122, 123, 14], seeds: { player: 0, opp: 2 } },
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

describe.each(MOVES)("mtr8 $name: the surrounding timing lab", ({ name, ids, seeds }) => {
  it.each(["player", "opp"] as const)("%s: the first hit's SE rows are the ROM's frames and pans", (side) => {
    const lab = `mtr8-${name}-next-${side}-on`;
    const rom = JSON.parse(readFileSync(new URL(`../tools/audio/fixtures/${lab}.json`, import.meta.url), "utf8")) as { events: { frame: number; kind: string; id: number | null; pan: number | null }[] };
    const romRows = rom.events.filter((e) => e.kind === "se" && e.id !== null && ids.includes(e.id)).map((e) => `${e.frame}:${e.id}:${e.pan}`).slice(0, 3);
    expect(romRows.length).toBe(3);
    expect(engineRows(lab, ids, seeds[side]).slice(0, 3)).toEqual(romRows);
  }, 120000);
});
