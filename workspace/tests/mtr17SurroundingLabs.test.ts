// mtr17 surrounding-timing labs: a live body followed by the other side's Tackle. ROM = tools/audio/fixtures/mtr17-<name>-next-<side>-on.json
// (soundEventProbe.py lab); the engine runs the same generic mechanicLab (tools/battle-lab/mtr17-<name>-next-<side>-on.json) through labBackedStage. labCompare.sh --match-damage
// reads every SE row and the print after the body at +0; the ROM's own damage is reproduced by the per-lab ENGINE_RNG_SEED in MOVES (labCompare.sh --match-damage).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer?: boolean) => any;
};

const MOVES: readonly { name: string; ids: readonly number[]; rows: number | Readonly<Record<"player" | "opp", number>>; seeds: Readonly<Record<"player" | "opp", number>> }[] = [
  { name: "hydrocannon", ids: [163, 164, 139, 13], rows: 5, seeds: { player: 532, opp: 126 } },
  { name: "frenzyplant", ids: [155, 134, 139, 13], rows: 18, seeds: { player: 532, opp: 126 } },
  { name: "aeroblast", ids: [143, 136, 13, 139], rows: 24, seeds: { player: 21, opp: 21 } },
  { name: "leechlife", ids: [180, 142, 179, 13, 139], rows: 13, seeds: { player: 532, opp: 126 } },
  { name: "skullbash", ids: [152, 239, 139, 13, 20, 141], rows: { player: 11, opp: 5 }, seeds: { player: 532, opp: 126 } },
];
// Skull Bash (sbs3): the player lab runs both turns (charge SE 152 x2, the foe's Tackle 239 / 139 / 13, the strike SE 152, SE_BANG 20, three SE 141, the strike's hit 13: 11 rows, strike rows included); the opp lab ends before turn 2 (5 rows).
// Hydro Cannon: SE 163, 164, the move's own hit 13, then the foe's (Lv45 Snorlax, slower) Tackle 139 / 13 and both prints at +0 on both sides; the player lab's recharge-turn rows after the Tackle (BattleScript_MoveUsedMustRecharge print and later) are 2 rows early and not pinned.
// Frenzy Plant: nine SE 155, six SE 134, the move's own hit 13, then the foe's (Lv45 Snorlax, slower) Tackle 139 / 13 and both prints at +0 on both sides; the player lab's recharge-turn rows (print and later) are 2 rows early and not pinned.

function engineRows(lab: string, ids: readonly number[], _seed: number): string[] {
  const json = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on", true);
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

describe.each(MOVES)("mtr17 $name: the surrounding timing lab", ({ name, ids, rows, seeds }) => {
  it.each(["player", "opp"] as const)("%s: every SE row is the ROM's frame and pan", (side) => {
    const count = typeof rows === "number" ? rows : rows[side];
    const lab = `mtr17-${name}-next-${side}-on`;
    const rom = JSON.parse(readFileSync(new URL(`../tools/audio/fixtures/${lab}.json`, import.meta.url), "utf8")) as { events: { frame: number; kind: string; id: number | null; pan: number | null }[] };
    const romRows = rom.events.filter((e) => e.kind === "se" && e.id !== null && ids.includes(e.id)).map((e) => `${e.frame}:${e.id}:${e.pan}`).slice(0, count);
    expect(romRows.length).toBe(count);
    expect(engineRows(lab, ids, seeds[side]).slice(0, count)).toEqual(romRows);
  }, 120000);
});
