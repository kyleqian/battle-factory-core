// mtr15 surrounding-timing labs: a live body followed by the other side's Tackle. ROM = tools/audio/fixtures/mtr15-<name>-next-<side>-on.json
// (soundEventProbe.py lab); the engine runs the same generic mechanicLab (tools/battle-lab/mtr15-<name>-next-<side>-on.json) through labBackedStage. labCompare.sh --match-damage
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
  { name: "psychoboost", ids: [200, 203, 192, 13], rows: 23, seeds: { player: 284, opp: 301 } },
  { name: "mindreader", ids: [196, 192, 139, 13], rows: 4, seeds: { player: 2, opp: 1 } },
  { name: "charge", ids: [213, 119, 139, 13], rows: 14, seeds: { player: 1, opp: 1 } },
  { name: "lockon", ids: [210, 192, 139, 13], rows: 23, seeds: { player: 2, opp: 1 } },
];
// Lock-On: SE 210 x20 (five sprites on four hops), 192 and the foe's Tackle 139 / 13 after it; shape-A class, idle lead 4, no body tail needed: every SE row and the three prints are +0 on both sides.
// Charge: SE 213 x11, 119 and the foe's Tackle 139 / 13 after it (the move is the turn's first body, Lv50 against a Lv25 Tackle foe); shape-A class, idle lead 16, body tail 3: every SE row and the three prints are +0 on both sides.
// Mind Reader: SE 196 / 192 and the foe's Tackle 139 / 13 after it (the move is the turn's first body, Lv50 against a Lv25 Tackle foe); shape-A class, idle lead 13, no body tail needed: all four SE rows and the two prints are +0 on both sides.
// Psycho Boost: SE 200 x20 (the two loops), 203, 192, the hit's 13, on both sides; shape-A class, idle lead 8, body tail 3, opponent trail trim 1. labCompare.sh --match-damage --max-seed 2047
// (the seeds): the SE rows and the hp deltas are exact; the move's own BattleScript_SAtkDown2 rows after the body (SE 245 +1, its print, the foe's Tackle print / 139 / 13 -1) carry the engine-wide
// Overheat residual (lab ark1-ohdrop2-on shows the same +1 / -1) and are not pinned here.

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

describe.each(MOVES)("mtr15 $name: the surrounding timing lab", ({ name, ids, rows, seeds }) => {
  it.each(["player", "opp"] as const)("%s: every SE row is the ROM's frame and pan", (side) => {
    const lab = `mtr15-${name}-next-${side}-on`;
    const rom = JSON.parse(readFileSync(new URL(`../tools/audio/fixtures/${lab}.json`, import.meta.url), "utf8")) as { events: { frame: number; kind: string; id: number | null; pan: number | null }[] };
    const romRows = rom.events.filter((e) => e.kind === "se" && e.id !== null && ids.includes(e.id)).map((e) => `${e.frame}:${e.id}:${e.pan}`).slice(0, rows);
    expect(romRows.length).toBe(rows);
    expect(engineRows(lab, ids, seeds[side]).slice(0, rows)).toEqual(romRows);
  }, 120000);
});
