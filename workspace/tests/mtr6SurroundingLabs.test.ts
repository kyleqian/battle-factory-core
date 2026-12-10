// mtr6 surrounding-timing labs: a live body followed by the other side's Tackle (live since mtr4, shape-A since mtr5). ROM = tools/audio/fixtures/mtr6-<name>-next-<side>-on.json
// (soundEventProbe.py lab); the engine runs the same generic mechanicLab (tools/battle-lab/mtr6-<name>-next-<side>-on.json) through labBackedStage. labCompare.sh --match-damage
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

// Slack Off: only the SE rows are exact; its heal message print (BattleScript_EffectRestoreHp+0x1b) is 5 rows early in the engine in both orientations (not pinned here).
const MOVES: readonly { name: string; ids: readonly number[]; seeds: Readonly<Record<"player" | "opp", number>> }[] = [
  { name: "constrict", ids: [155, 170, 139, 13], seeds: { player: 0, opp: 0 } },
  { name: "scratch", ids: [155, 139, 13], seeds: { player: 21, opp: 8 } },
  { name: "vinewhip", ids: [143, 155, 139, 13], seeds: { player: 21, opp: 21 } },
  { name: "sharpen", ids: [194, 239, 139, 13], seeds: { player: 0, opp: 0 } },
  { name: "meditate", ids: [162, 152, 239, 139, 13], seeds: { player: 0, opp: 0 } },
  { name: "slackoff", ids: [139, 13, 237, 179], seeds: { player: 111, opp: 15 } },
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

describe.each(MOVES)("mtr6 $name: the surrounding timing lab", ({ name, ids, seeds }) => {
  it.each(["player", "opp"] as const)("%s: the body's SEs and the other side's Tackle rows are the ROM's frames and pans", (side) => {
    const lab = `mtr6-${name}-next-${side}-on`;
    const rom = JSON.parse(readFileSync(new URL(`../tools/audio/fixtures/${lab}.json`, import.meta.url), "utf8")) as { events: { frame: number; kind: string; id: number | null; pan: number | null }[] };
    const romRows = rom.events.filter((e) => e.kind === "se" && e.id !== null && ids.includes(e.id)).map((e) => `${e.frame}:${e.id}:${e.pan}`);
    expect(romRows.length).toBeGreaterThanOrEqual(4);
    expect(engineRows(lab, ids, seeds[side])).toEqual(romRows);
  }, 120000);
});
