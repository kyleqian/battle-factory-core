// hyp1 (ISSUES #219 / S11): a Chesto Berry that cures a primary sleep move (BattleScript_MoveEffectSleep -> UpdateEffectStatusIconRet -> BerryCureSlpRet) runs on the generic status-command row count (32), like the Lum Berry
// after the same move: the ROM's SE 152 chain starts on the same row for Chesto and Lum (labs hyp1-hyp-{chesto,lum}-on, 440 / 440). The Rest -> Chesto row count (26, tnl1) put the whole chain 5 (player first) / 6 (foe first) rows early
// (T2V s2746 d3: the next action's SEs were -5). Labs: tools/integration/hyp1/makeLabs.py -> tools/battle-lab/hyp1-*; engine seeds from tools/integration/hyp1/seekEng.sh.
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

// [lab, engine seed matching the ROM's hit / berry, ROM SE 152 x3 + 228 + 102, ROM hit SE 13 of the next action (the tank's Seismic Toss)]
const CHESTO: ReadonlyArray<readonly [string, number, readonly number[], number]> = [
  ["hyp1-hyp-chesto-on", 124482551, [440, 472, 504, 536, 608], 1040],
  ["hyp1-hyp-chesto-f-on", 10, [440, 472, 504, 536, 608], 1032],
  ["hyp1-spw-chesto-on", 1, [469, 501, 533, 565, 637], 1069],
  ["hyp1-spw-chesto-f-on", 0, [469, 501, 533, 565, 637], 1061],
  ["hyp1-hyp-lum-on", 124482551, [440, 472, 504, 536, 608], 1038],
];

describe("hyp1: Chesto Berry after a primary sleep move (Scene ON)", () => {
  for (const [lab, seed, rom, hit] of CHESTO) {
    it(`${lab}: the cure chain and the next action's hit SE are within one row of the ROM`, () => {
      const out = se(lab, seed, "on");
      const rows = [...out[152]!.slice(0, 3), out[228]![0]!, out[102]![0]!];
      expect(rows.map((frame, i) => frame - rom[i]!).every((d) => d >= -1 && d <= 1)).toBe(true);
      expect(Math.abs(out[13]![0]! - hit)).toBeLessThanOrEqual(2);
    });
  }
});
