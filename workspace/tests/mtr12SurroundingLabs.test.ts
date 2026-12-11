// mtr12 surrounding-timing labs: a live body followed by the other side's Tackle (live since mtr4, shape-A since mtr5). ROM = tools/audio/fixtures/mtr12-<name>-next-<side>-on.json
// (soundEventProbe.py lab); the engine runs the same generic mechanicLab (tools/battle-lab/mtr12-<name>-next-<side>-on.json) through labBackedStage. labCompare.sh --match-damage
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

// Rage: two SE_M_SWAGGER2, SE_M_VITAL_THROW2 and the hit SE 13, then the foe's Tackle SEs (139 / 13); the engine seed that hits like the ROM's Tackle is 21 (labCompare.sh --match-damage: SUMMARY exact 6 / offset 0 on both labs, the first Tackle print +0; the later "Rage is building" print is +5 on both labs).
const MOVES: readonly { name: string; ids: readonly number[]; rows: number; seeds: Readonly<Record<"player" | "opp", number>> }[] = [
  { name: "rage", ids: [194, 123, 13, 139], rows: 6, seeds: { player: 21, opp: 21 } },
  { name: "furyattack", ids: [139, 166, 13], rows: 4, seeds: { player: 66, opp: 66 } },
  { name: "wingattack", ids: [139, 157, 134, 13], rows: 7, seeds: { player: 21, opp: 21 } },
  { name: "iciclespear", ids: [139, 137, 166, 13], rows: 7, seeds: { player: 66, opp: 66 } },
];
// Fury Attack: the faster foe's Tackle first (Lv35 vs the Lv30 Fury user), then the first Fury hit (SE_M_HORN_ATTACK 166, hit SE 13); labCompare.sh --match-damage --max-seed 255: seed 66, SUMMARY exact 5 / offset 1 on both labs, both prints +0.
// Wing Attack: the faster foe's Tackle first (Lv35 vs the Lv30 Wing Attack user), then two SE_M_WING_ATTACK, two SE_M_DOUBLE_SLAP and the hit SE: seed 21, SUMMARY exact 7 / offset 0 on both labs, both prints +0.
// Icicle Spear: the faster foe's Tackle first (Lv35 vs the Lv30 Icicle Spear user), then SE_M_ICY_WIND, three SE_M_HORN_ATTACK and the hit SE: labCompare.sh --match-damage --max-seed 255: seed 66, the first turn exact 7 / +0 on both labs. The engine prints an extra multi-hit message after the first turn and the second use is +4 on both labs (PAPERCUT in the mtr12 scoreboard section).
// The multi-hit pin is the first hit only: the second hit's 166 is +2 on both labs (PAPERCUT in the mtr12 scoreboard section).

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

describe.each(MOVES)("mtr12 $name: the surrounding timing lab", ({ name, ids, rows, seeds }) => {
  it.each(["player", "opp"] as const)("%s: every SE row is the ROM's frame and pan", (side) => {
    const lab = `mtr12-${name}-next-${side}-on`;
    const rom = JSON.parse(readFileSync(new URL(`../tools/audio/fixtures/${lab}.json`, import.meta.url), "utf8")) as { events: { frame: number; kind: string; id: number | null; pan: number | null }[] };
    const romRows = rom.events.filter((e) => e.kind === "se" && e.id !== null && ids.includes(e.id)).map((e) => `${e.frame}:${e.id}:${e.pan}`).slice(0, rows);
    expect(romRows.length).toBe(rows);
    expect(engineRows(lab, ids, seeds[side]).slice(0, rows)).toEqual(romRows);
  }, 120000);
});
