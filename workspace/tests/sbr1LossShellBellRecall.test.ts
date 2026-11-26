// sbr1: Scene OFF loss recall after an opponent Shell Bell KO. The recall's dispatch lead is 17 when the events between the last faint and the recall are the
// ItemHealHP print + hp (no `animation` event in Scene OFF), not the plain target-faint 24. Lab sbr1-loss-shellbell-ko-off (a Dusclops with Shell Bell + Double-Edge
// KOs the player's three level-3 mons): ROM SE_BALL_OPEN of the loss recall at lab frame 5907 (BattleScript_LocalBattleLostPrintTrainersWinText+0x11), labCompare.sh.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { LOSS_RECALL_ITEM_HEAL_LEAD_FRAMES, LOSS_RECALL_LEAD_FRAMES } from "../src/engine/battleResolutionPresentation.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

type Engine = ReturnType<typeof createInitialState>;
const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as { labBackedStage: (file: string, state: Engine) => Engine };

describe("loss recall after a Shell Bell heal (sbr1, Scene OFF)", () => {
  it("lead 17 (not the target-faint 24): the loss recall's SE_BALL_OPEN is on the ROM's lab frame", { timeout: 180_000 }, () => {
    const lab = "sbr1-loss-shellbell-ko-off";
    const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number }> } };
    let state: Engine = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "off" }));
    const total = request.trace.segments.reduce((n, s) => n + s.frames, 0);
    const ballOpen: number[] = [];
    for (const advance of traceAdvances(request.trace.segments as never)) {
      if (advance.frame > total) break;
      const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
      state = result.result;
      for (const e of result.events) if (e.kind === "se" && e.id === 15) ballOpen.push(e.frame);
    }
    expect(LOSS_RECALL_ITEM_HEAL_LEAD_FRAMES).toBe(17);
    expect(LOSS_RECALL_ITEM_HEAL_LEAD_FRAMES).toBeLessThan(LOSS_RECALL_LEAD_FRAMES);
    expect(ballOpen.at(-1)).toBe(5907);
  });
});
