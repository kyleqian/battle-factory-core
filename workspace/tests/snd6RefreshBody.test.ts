// snd6 (docs/snd2-sound-residual-ranking.md "snd6"): Refresh's body (Move_REFRESH, battle_anim_scripts.s:8472), Scene ON. BattleScript_EffectRefresh runs `cureifburnedparalyzedorpoisoned` between the used print and
// `attackanimation`; the engine presents it as a 1-row `status` command, and commandsPresentedSinceUsedPrint returned null behind it, so no body lead was presented (SE 239 +6, 228 / 102 +2, the
// "status returned to normal" print -2). It now counts that command (only the cure opcode: Rest's trysetrest `status` is unchanged) and Refresh joins the S-class body lead and the StatusClearedEffect load lag.
// ROM rows (labCompare, ROM == engine): SE 239 / 228 / 102 at the frames below.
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

function soundFrames(name: string, ids: readonly number[], until = Infinity): Array<[number, number]> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on");
  const out: Array<[number, number]> = [];
  const total = Math.min(until, lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0));
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id !== null && ids.includes(e.id)) out.push([e.frame, e.id]);
  }
  return out;
}

const body = [239, 228, 102];
describe("snd6: Refresh body", () => {
  it("aud261-refresh-player-on: SE 239 / 228 / 102 at 1258 / 1352 / 1424 (were 1264 / 1354 / 1426)", () => {
    expect(soundFrames("aud261-refresh-player-on", body)).toEqual([[1258, 239], [1352, 228], [1424, 102]]);
  }, 180000);
  it("snd6-rpb-s1 (player Ninetales refreshes a Toxic): SE at 1086 / 1180 / 1252", () => {
    expect(soundFrames("snd6-rpb-s1", body)).toEqual([[1086, 239], [1180, 228], [1252, 102]]);
  }, 180000);
  it("snd6-rpa-s1 (the foe moves first, Refresh works in turn 1): SE at 461 / 555 / 627", () => {
    expect(soundFrames("snd6-rpa-s1", body, 1000)).toEqual([[461, 239], [555, 228], [627, 102]]);
  }, 180000);
  it("snd6-roa-s1 (the foe Chansey refreshes a Will-O-Wisp): SE at 466 / 560 / 632", () => {
    expect(soundFrames("snd6-roa-s1", body, 1000)).toEqual([[466, 239], [560, 228], [632, 102]]);
  }, 180000);
  it("snd6-rob-s1 (the foe Ninetales refreshes a Toxic): SE at 1090 / 1184 / 1256", () => {
    expect(soundFrames("snd6-rob-s1", body)).toEqual([[1090, 239], [1184, 228], [1256, 102]]);
  }, 180000);
  it("control, Heal Bell (snd6-hbp-s1): SE 195 x3 / 228 / 102 unchanged at 491 / 526 / 561 / 599 / 674", () => {
    expect(soundFrames("snd6-hbp-s1", [195, 228, 102], 1000)).toEqual([[491, 195], [526, 195], [561, 195], [599, 228], [674, 102]]);
  }, 180000);
});
