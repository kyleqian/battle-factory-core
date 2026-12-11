// mtr13 surrounding-timing labs: a live body followed by the other side's Tackle (live since mtr4, shape-A since mtr5). ROM = tools/audio/fixtures/mtr13-<name>-next-<side>-on.json
// (soundEventProbe.py lab); the engine runs the same generic mechanicLab (tools/battle-lab/mtr13-<name>-next-<side>-on.json) through labBackedStage. labCompare.sh --match-damage
// reads every SE row and the print after the body at +0; the ROM's own damage is reproduced by the per-lab ENGINE_RNG_SEED in MOVES (labCompare.sh --match-damage).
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

const MOVES: readonly { name: string; ids: readonly number[]; rows: number; seeds: Readonly<Record<"player" | "opp", number>> }[] = [
  { name: "thundershock", ids: [118, 119, 13, 139], rows: 5, seeds: { player: 21, opp: 21 } },
  { name: "stringshot", ids: [129, 130, 245, 139, 13], rows: 10, seeds: { player: 2, opp: 2 } },
  { name: "kinesis", ids: [189, 196, 176, 194, 245, 139, 13], rows: 10, seeds: { player: 2, opp: 2 } },
];
// Thundershock: SE_M_THUNDERBOLT, SE_M_THUNDERBOLT2 and the hit SE, then the slower foe's Tackle (139 / 13): seed 21, labCompare.sh --match-damage --max-seed 255: SUMMARY exact 5 / offset 0 on both labs, both prints +0.
// String Shot: SE_M_STRING_SHOT x6, SE_M_STRING_SHOT2, the Speed-down stat SE 245, then the slower foe's Tackle (139 / 13): seed 2, S-lead class (lead 15, trail -1): SUMMARY exact 10 / offset 0 and PRINTS exact 3 / offset 0 on both labs.// Kinesis: SE_M_PSYBEAM, SE_M_CONFUSE_RAY x2, SE_M_DIZZY_PUNCH x3, SE_M_SWAGGER2, the accuracy-down stat SE 245, then the slower foe's Tackle (139 / 13): seed 2, S-lead class (lead 8, trail -1): SUMMARY exact 10 / offset 0 and PRINTS exact 3 / offset 0 on both labs, damage equal.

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

describe.each(MOVES)("mtr13 $name: the surrounding timing lab", ({ name, ids, rows, seeds }) => {
  it.each(["player", "opp"] as const)("%s: every SE row is the ROM's frame and pan", (side) => {
    const lab = `mtr13-${name}-next-${side}-on`;
    const rom = JSON.parse(readFileSync(new URL(`../tools/audio/fixtures/${lab}.json`, import.meta.url), "utf8")) as { events: { frame: number; kind: string; id: number | null; pan: number | null }[] };
    const romRows = rom.events.filter((e) => e.kind === "se" && e.id !== null && ids.includes(e.id)).map((e) => `${e.frame}:${e.id}:${e.pan}`).slice(0, rows);
    expect(romRows.length).toBe(rows);
    expect(engineRows(lab, ids, seeds[side]).slice(0, rows)).toEqual(romRows);
  }, 120000);
});
