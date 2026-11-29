// eti2: the poison / burn tick right after Rain's / Sun's end-turn animation opens END_TURN_TICK_AFTER_WEATHER_ANIMATION_ROWS later than the weather command ends (ROM labs eti2-*-on, tools/integration/eti2/makeLabs.py;
// BattleScript_RainContinuesOrEndsEnd `playanimation; end2`, then the end-turn hand-off: the tick's print, SE 148 x6 / SE 144 and hp row were 6 (rain) / 1 (sun) rows early). ROM SE rows; ENGINE_RNG_SEED 2 / matched seeds pick the engine's damage rolls.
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

function seFrames(name: string, seed: number | undefined, ids: readonly number[]): Record<number, number[]> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), seed, "on", true);
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  const out: Record<number, number[]> = Object.fromEntries(ids.map((id) => [id, []]));
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id !== null && ids.includes(e.id)) out[e.id]!.push(e.frame);
  }
  return out;
}

describe("eti2: the end-turn tick after a weather animation (Scene ON)", () => {
  it("eti2-rain-psn-pl-on: SE 148 x6 per turn on the ROM rows", () => {
    expect(seFrames("eti2-rain-psn-pl-on", undefined, [148])[148]!.filter((f) => f > 1000)).toEqual([1107, 1121, 1135, 1149, 1163, 1177, 2323, 2337, 2351, 2365, 2379, 2393, 3807, 3821, 3835, 3849, 3863, 3877, 5291, 5305, 5319, 5333, 5347, 5361]);
  }, 180000);
  it("eti2-rain-brn-pl-on: the burn tick's SE 144", () => {
    expect(seFrames("eti2-rain-brn-pl-on", undefined, [144])[144]!.filter((f) => f > 1000)).toEqual([1059, 2300, 3784, 5268]);
  }, 180000);
  it("eti2-sun-psn-pl-on: Sun's command ends 5 rows after its end2 row, so only 1 row is added", () => {
    expect(seFrames("eti2-sun-psn-pl-on", undefined, [148])[148]!.filter((f) => f > 1000)).toEqual([1118, 1132, 1146, 1160, 1174, 1188, 2358, 2372, 2386, 2400, 2414, 2428, 3842, 3856, 3870, 3884, 3898, 3912, 5326, 5340, 5354, 5368, 5382, 5396]);
  }, 180000);

  it("eti2-cr-berry-seed-on: the foe's Leech Seed print after its Persim cure print opens 8 + u rows later (SE 169 / 167 -10 before)", () => {
    expect(seFrames("eti2-cr-berry-seed-on", undefined, [169])[169]!.slice(0, 3)).toEqual([951, 961, 971]);
  }, 180000);
  it("eti2-cr-berry-drain-on: the foe's Harden print after the cure (+12) and the seeded foe's drain SE 180 / 179", () => {
    const rows = seFrames("eti2-cr-berry-drain-on", 0, [180, 179]);
    expect(rows[180]!.slice(0, 2)).toEqual([676, 2706]);
    expect(rows[179]!.slice(0, 2)).toEqual([789, 2819]);
  }, 180000);
  it("eti2-fs-psn-pl-on: Future Sight's cast print opens 3 rows later (Toxic's SE 148 x6 and the end-turn tick follow it)", () => {
    expect(seFrames("eti2-fs-psn-pl-on", 2, [148])[148]!.slice(0, 1).concat(seFrames("eti2-fs-psn-pl-on", 2, [148])[148]!.filter((f) => f > 800 && f < 900).slice(0, 2))).toEqual([323, 822, 836]);
  }, 180000);
});
