// mtr18 surrounding-timing labs: a live body followed by the other side's Tackle. ROM = tools/audio/fixtures/mtr18-<name>-next-<side>-on.json
// (soundEventProbe.py lab); the engine runs the same generic mechanicLab (tools/battle-lab/mtr18-<name>-next-<side>-on.json) through labBackedStage. labCompare.sh --match-damage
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

const MOVES: readonly { name: string; ids: readonly number[]; rows: number; rowsBySide?: Readonly<Record<"player" | "opp", number>>; seeds: Readonly<Record<"player" | "opp", number>> }[] = [
  { name: "volttackle", ids: [213, 118, 177, 119, 13, 139], rows: 11, seeds: { player: 126, opp: 126 } },
  { name: "powdersnow", ids: [132, 133, 137, 13, 139], rows: 16, seeds: { player: 21, opp: 21 } },
  { name: "weatherballnormal", ids: [193, 209, 141, 13, 139], rows: 6, seeds: { player: 6, opp: 6 } },
  { name: "weatherballfire", ids: [193, 209, 141, 144, 145, 12, 13, 139, 202], rows: 13, rowsBySide: { player: 13, opp: 15 }, seeds: { player: 52, opp: 52 } },
  { name: "weatherballsandstorm", ids: [193, 209, 141, 131, 214, 13, 16, 139], rows: 13, rowsBySide: { player: 13, opp: 14 }, seeds: { player: 1505, opp: 32 } },
  { name: "weatherballice", ids: [193, 209, 137, 13, 139], rows: 16, rowsBySide: { player: 17, opp: 16 }, seeds: { player: 1505, opp: 67 } },
  { name: "weatherballwater", ids: [193, 209, 141, 142, 199, 12, 13, 14, 16, 139], rows: 9, rowsBySide: { player: 9, opp: 12 }, seeds: { player: 52, opp: 6 } },
];
// Volt Tackle: SE 213, five 118, 177, 119, the move's own hit 13, then the foe's (Lv45 Snorlax, slower) Tackle 139 / 13; the recoil, the foe's Tackle and both prints are at +0 on both sides.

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

describe.each(MOVES)("mtr18 $name: the surrounding timing lab", ({ name, ids, rows: defaultRows, rowsBySide, seeds }) => {
  it.each(["player", "opp"] as const)("%s: every SE row is the ROM's frame and pan", (side) => {
    const rows = rowsBySide?.[side] ?? defaultRows;
    const lab = `mtr18-${name}-next-${side}-on`;
    const rom = JSON.parse(readFileSync(new URL(`../tools/audio/fixtures/${lab}.json`, import.meta.url), "utf8")) as { events: { frame: number; kind: string; id: number | null; pan: number | null }[] };
    const romRows = rom.events.filter((e) => e.kind === "se" && e.id !== null && ids.includes(e.id)).map((e) => `${e.frame}:${e.id}:${e.pan}`).slice(0, rows);
    expect(romRows.length).toBe(rows);
    expect(engineRows(lab, ids, seeds[side]).slice(0, rows)).toEqual(romRows);
  }, 120000);
});
