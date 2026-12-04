// sid3 (ISSUES #219 / S11, T2O s8960 d26): the entry script (Trace / Intimidate) of a Baton Pass send-in starts through BattleScript_MoveEnd, so the
// send-in command is followed by moveend's sprite-visibility receipt and the pau5 lead block did not apply: the script ran ~40 rows early and every
// later row of the turn carried it (ROM: switchinanim end -> TraceActivates+0x0 8 rows -> print 41 rows, the same as a faint replacement).
// sid3-bp-lefto: the same send-in after Spikes, then the end-turn Leftovers heal's HELD_ITEM_EFFECT lead (T2O s8960 d17 / d20, SE 152 +16 late).
// Rows are labCompare ROM rows of tools/integration/sid3Labs.py (before the fix: SE 245 / 238 were -42 / -45 / -33 / -58 rows early).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function firstSeRow(name: string, scene: "on" | "off", id: number): number {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state: any = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  let row = -1;
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total || row >= 0) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id === id && row < 0) row = e.frame;
  }
  return row;
}

describe("sid3: Baton Pass send-in entry script rows against the ROM", () => {
  // [lab, scene, SE id, ROM row]; the engine keeps its pau5 residual of +2 / +3 rows (same as the faint-replacement send-in)
  const cases = [
    ["sid3-bp-intim-on", "on", 245, 448],
    ["sid3-bp-intim-on", "off", 245, 406],
    ["sid3-bp-on", "on", 238, 601],
    ["sid3-bp-on", "off", 13, 572],
    ["sid3-plr-bp-on", "on", 238, 944],
    ["sid3-plr-bp-on", "off", 13, 945],
    // Spikes hurt the entering mon: the entry script follows the Spikes print + MoveEnd; the +5 is the Spikes print's own residual (before: Trace print -39, SE 152 -31)
    ["sid3-bp-lefto-on", "on", 152, 937],
  ] as const;
  for (const [lab, scene, id, rom] of cases) {
    it(`${lab} (${scene}): SE ${id} within 3 rows of ROM ${rom}`, () => {
      const row = firstSeRow(lab, scene, id);
      expect(row - rom).toBeGreaterThanOrEqual(0);
      expect(row - rom).toBeLessThanOrEqual(lab === "sid3-bp-lefto-on" ? 5 : 3);
    }, 240000);
  }
});
