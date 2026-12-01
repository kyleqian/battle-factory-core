// tdb1 (docs/aud251-s11-scoreboard-refresh.md "tdb1"): Teeter Dance (298) joins the c-lead body class (window adjust 3).
// The ROM's script runs 17 rows (attackstring release -> `BattleScript_TeeterDanceLoop+0x46` attackanimation) before the body; the engine had none, so SE 244 was 9 rows early and
// the Confusion SE 176 that follows 19 rows early (T2S s9289 d11). Labs tdb1-teeterdance-{,sand-}{player,opponent}-on: the five SE 244 and the six Confusion SE 176 sit on the ROM frames.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { C_LEAD_WINDOW_ADJUST } from "../src/engine/battleResolutionPresentation.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: undefined, scene: "on" | "off") => any;
};

function seFrames(name: string): Map<number, number[]> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on");
  const out = new Map<number, number[]>();
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id !== null && e.frame !== null) out.set(e.id, [...(out.get(e.id) ?? []), e.frame]);
  }
  return out;
}

const ROM_FRAMES: ReadonlyArray<readonly [lab: string, dance: number[], confusion: number[]]> = [
  ["tdb1-teeterdance-player-on", [81, 107, 133, 159, 185], [249, 263, 277, 291, 305, 319]],
  ["tdb1-teeterdance-opponent-on", [80, 106, 132, 158, 184], [248, 262, 276, 290, 304, 318]],
  ["tdb1-teeterdance-sand-player-on", [83, 109, 135, 161, 187], [251, 265, 279, 293, 307, 321]],
  ["tdb1-teeterdance-sand-opponent-on", [82, 108, 134, 160, 186], [250, 264, 278, 292, 306, 320]],
];

describe("tdb1: Teeter Dance body, Scene ON", () => {
  it("the c-lead window adjust is 3", () => {
    expect(C_LEAD_WINDOW_ADJUST.get(298)).toBe(3);
  });
  for (const [lab, dance, confusion] of ROM_FRAMES) {
    it(`${lab}: SE 244 x 5 and the Confusion SE 176 x 6 on the ROM's frames`, () => {
      const se = seFrames(lab);
      expect(se.get(244)).toEqual(dance);
      expect(se.get(176)?.slice(0, 6)).toEqual(confusion);
    }, 60000);
  }
});
