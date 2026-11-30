// hyp1 (ISSUES #219 / S11): a Shell Bell holder's Earthquake. The bell's `BattleScript_ItemHealHP_Ret` runs nested in the hit-all loop (`DoHitAllWithUndergroundBonus+0x20`) and its animation opens on the script's own `+0x7` row:
// the first SE 152 follows by 8 rows, so the continue lead 9 (a MoveEnd continuation) put the whole chain (SE 152 x3, 228, 102) 9 rows late (labs hyp1-eqsb-{,f-}on, T2V s7770 d54: +9).
// Labs: tools/integration/hyp1/makeEqLabs.py -> tools/battle-lab/hyp1-eqsb-*; engine seeds from `labCompare.sh --match-damage`.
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

function se(name: string, seed: number, scene: "on" | "off"): Record<number, number[]> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state: any = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), seed, scene, true);
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  const out: Record<number, number[]> = {};
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id !== null) (out[e.id] ??= []).push(e.frame);
  }
  return out;
}

// [lab, engine seed matching the ROM's damage, ROM SE 152 x3 + 228 + 102]
const LABS: ReadonlyArray<readonly [string, number, readonly number[]]> = [
  ["hyp1-eqsb-on", 11, [767, 799, 831, 863, 935]],
  ["hyp1-eqsb-f-on", 2, [768, 800, 832, 864, 936]],
];

describe("hyp1: Shell Bell heal inside the hit-all loop (Scene ON)", () => {
  for (const [lab, seed, rom] of LABS) {
    it(`${lab}: the item chain (SE 152 x3, 228, 102) is on the ROM rows`, () => {
      const out = se(lab, seed, "on");
      const rows = [...out[152]!.slice(0, 3), out[228]![0]!, out[102]![0]!];
      expect(rows.map((frame, i) => frame - rom[i]!)).toEqual([0, 0, 0, 0, 0]);
    });
  }
});
