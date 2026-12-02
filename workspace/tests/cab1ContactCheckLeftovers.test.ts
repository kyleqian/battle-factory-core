// cab1 (ISSUES #219 / S11; mix2 "Left" a): a contact hit into a foe whose ability has a contact check (Static / Poison Point / Flame Body / Effect Spore / Cute Charm / Rough Skin)
// whose roll passes but whose effect is silent runs BattleScript_ApplySecondaryEffect (+4 script rows, the engine emits no event); the end-turn Leftovers heal after that hit starts 4 rows later.
// ROM rows (cab1-lf-s2-on, Scene ON, kernel seed 15 reproduces the ROM's hp changes): SE 152 at 699 and 2221; engine 694 / 2216 without the rows, 698 / 2220 with them (residual -1 is the plain Leftovers-after-hit offset).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function seRows(name: string, seed: number, id: number): number[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state: any = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), seed, "on", true);
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  const rows: number[] = [];
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const out = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = out.result;
    for (const e of out.events) if (e.kind === "se" && e.id === id && e.frame !== null) rows.push(e.frame);
  }
  return rows;
}

describe("cab1: the end-turn Leftovers heal after a silent contact-ability check starts 4 rows later (Scene ON)", () => {
  it("lab cab1-lf-s2-on: heal SE 152 at 698 / 730 / 762 and 2220 / 2252 / 2284 (ROM +1), not 694", () => {
    expect(seRows("cab1-lf-s2-on", 15, 152)).toEqual([698, 730, 762, 2220, 2252, 2284]);
  });
});
