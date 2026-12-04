// sub2 (docs/aud251-s11-scoreboard-refresh.md "sub2"): a gated table animation behind a Substitute is skipped by TryHandleLaunchBattleTableAnimation (battle_gfx_sfx_util.c:458-520),
// but the script's playanimation -> controller round trip still costs rows. Scene ON engine: a placeholder "SKIPPED_BEHIND_SUBSTITUTE" command (12 rows for HELD_ITEM_EFFECT / WISH_HEAL /
// INGRAIN_HEAL, 3 for STATS_CHANGE); no placeholder in Scene OFF (Pausex20 on the ROM) or without a Substitute. ROM labs: tools/integration/sub2/genLabs.py (sub2-lo-on: Leftovers print mass 36 -> 0).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

type Engine = ReturnType<typeof createInitialState>;
const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as { labBackedStage: (file: string, state: Engine, rngSeed?: number, scene?: "on" | "off", romTrainer?: boolean) => Engine };

function skippedRows(lab: string, scene: "on" | "off"): number[] {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number }> } };
  let state: Engine = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
  const total = request.trace.segments.reduce((n, s) => n + s.frames, 0);
  const rows: number[] = [];
  let last = "";
  for (const advance of traceAdvances(request.trace.segments as never)) {
    if (advance.frame > total) break;
    state = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons)).result;
    const res = (state as any).factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const command = res?.segments?.[res.segmentIndex]?.commands?.[res.commandIndex];
    const key = command === undefined || res.lifecycle?.phase !== "presenting" ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key !== last && key !== "" && command.type === "general-animation" && command.animation === "SKIPPED_BEHIND_SUBSTITUTE") rows.push(command.timing.minimumFrames);
    last = key;
  }
  return rows;
}

describe("skipped gated animations behind a Substitute keep the controller round trip (sub2)", () => {
  it("sub2-lo-on: each Leftovers heal behind the doll is a 12-row placeholder", { timeout: 180_000 }, () => {
    const rows = skippedRows("sub2-lo-on", "on");
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((n) => n === 12)).toBe(true);
  });
  it("sub2-bds-on: a self stat change behind the doll is a 3-row placeholder (berry heals 12)", { timeout: 180_000 }, () => {
    const rows = skippedRows("sub2-bds-on", "on");
    expect(rows).toContain(3);
    expect(rows.every((n) => n === 3 || n === 12)).toBe(true);
  });
  it("controls: no placeholder without a Substitute (sub2-loc-on) or in Scene OFF (sub2-lo-off)", { timeout: 180_000 }, () => {
    expect(skippedRows("sub2-loc-on", "on")).toEqual([]);
    expect(skippedRows("sub2-lo-off", "off")).toEqual([]);
  });
});
