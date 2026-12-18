// snd5 (docs/snd2-sound-residual-ranking.md "snd5"): Solar Beam's locked release turn, Scene ON, when the foe moves first. The ROM's foe print comes 113 + u rows after the charge
// glyph (u = the print's script-instruction count, as for the Scene OFF locked turns); the engine used a constant 113. SE 201 / the hit SE 12 were 2..7 rows early.
// ROM rows (labCompare, mechanicLab snd5-*-s1, Venusaur Solar Beam vs a faster foe (Splash / Growl / Double Team / Thunder Wave)): SE 201 at 845 / 967 / 1123 / 870, SE 12 at 1042 / 1164 / 1320 / 1067.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: number | undefined, scene: "on" | "off") => any;
};

function soundFrames(name: string, ids: readonly number[]): Array<[number, number]> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on");
  const out: Array<[number, number]> = [];
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id !== null && ids.includes(e.id)) out.push([e.frame, e.id]);
  }
  return out;
}

describe("snd5: Solar Beam release turn after a foe-first move", () => {
  it("Splash foe (snd5-ss-s1): SE 140 / 201 / 12 at 293 / 844 / 1042 (201 / 12 were 842 / 1040)", () => {
    expect(soundFrames("snd5-ss-s1", [140, 201, 12])).toEqual([[293, 140], [844, 201], [1042, 12]]);
  }, 180000);
  it("Growl foe (snd5-sg-s1): SE 140 / 201 / 12 at 354 / 966 / 1164 (201 / 12 were 960 / 1158)", () => {
    expect(soundFrames("snd5-sg-s1", [140, 201, 12])).toEqual([[354, 140], [966, 201], [1164, 12]]);
  }, 180000);
  it("Double Team foe (snd5-sm-s1): SE 140 / 201 / 12 at 432 / 1122 / 1320 (201 / 12 were 1119 / 1317)", () => {
    expect(soundFrames("snd5-sm-s1", [140, 201, 12])).toEqual([[432, 140], [1122, 201], [1320, 12]]);
  }, 180000);
  it("Thunder Wave foe (snd5-st-s1): SE 140 / 201 / 12 at 387 / 870 / 1068 (201 / 12 were 868 / 1066)", () => {
    expect(soundFrames("snd5-st-s1", [140, 201, 12])).toEqual([[387, 140], [870, 201], [1068, 12]]);
  }, 180000);
  it("control, the player moves first (snd5-cw-s1 / snd5-cs-s1): SE 201 unchanged at 914 / 596", () => {
    expect(soundFrames("snd5-cw-s1", [201])).toEqual([[914, 201]]);
    expect(soundFrames("snd5-cs-s1", [201])).toEqual([[596, 201]]);
  }, 180000);
});

// snd5 lead B: Aromatherapy's body (Move_AROMATHERAPY, battle_anim_scripts.s:4137): the body lead of the S class (first SEs were +4 late) and AnimTask_StatusClearedEffect's load lag (StartMonScrollingBgMask decompresses a
// tilemap, image and palette in the creating step, as AnimTask_MetallicShine / ScaryFace do): SE_M_STAT_INCREASE -> SE_M_MORNING_SUN is 94 rows on the ROM (was 90). ROM rows == engine rows below.
describe("snd5: Aromatherapy body", () => {
  const body = [202, 239, 228, 102];
  it("aud261-aromatherapy-player-on: SE 202 / 239 / 228 / 102 at 62 / 259 / 353 / 425 (were 66 / 263 / 353 / 425)", () => {
    expect(soundFrames("aud261-aromatherapy-player-on", body)).toEqual([[62, 202], [259, 239], [353, 228], [425, 102]]);
  }, 180000);
  it("aud261-aromatherapy-opponent-on: SE 202 / 239 / 228 / 102 at 66 / 259 / 353 / 425 (were 70 / 263 / 353 / 425)", () => {
    expect(soundFrames("aud261-aromatherapy-opponent-on", body)).toEqual([[66, 202], [259, 239], [353, 228], [425, 102]]);
  }, 180000);
  it("mechanic-aromatherapy-player-vileplume-opponent-onix: SE at 76 / 273 / 367 / 439", () => {
    expect(soundFrames("mechanic-aromatherapy-player-vileplume-opponent-onix", body)).toEqual([[76, 202], [273, 239], [367, 228], [439, 102]]);
  }, 180000);
  it("control, Heal Bell (aud242r-healbell-player-on): SE 195 x3 / 228 / 102 unchanged at 92 / 127 / 162 / 200 / 275", () => {
    expect(soundFrames("aud242r-healbell-player-on", [195, 228, 102])).toEqual([[92, 195], [127, 195], [162, 195], [200, 228], [275, 102]]);
  }, 180000);
});
