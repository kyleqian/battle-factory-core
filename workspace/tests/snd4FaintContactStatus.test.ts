// snd4 (docs/snd2-sound-residual-ranking.md "snd4"): the status animation of a contact ability (Static / Poison Point / Flame Body / Effect Spore) that follows the holder's own faint
// starts 9 rows after the faint print's dismissal (MoveEnd+0 / ApplySecondaryEffect+0 / MoveEffect*+0 / statusanimation, BattleScript_FaintTarget return chain), as pft1 measured for Poison Point.
// ROM labs (Scene ON, mechanicLab, Machamp Cross Chop KOs a lv 5 holder): snd4-es-o3-s1 (Electabuzz, Static: ROM script rows 366 accept / 368 / 369 / 371 / 373 / 374 statusanimation / 377 anim start / SE 119 at 380).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import { FAINT_CONTACT_STATUS_SCRIPTS } from "../src/engine/battleResolutionPresentation.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

type Engine = ReturnType<typeof createInitialState>;
const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as { labBackedStage: (file: string, state: Engine, rngSeed?: number, scene?: "on" | "off", romTrainer?: boolean) => Engine };

function statusAnimationStart(lab: string, rngSeed: number, scene: "on" | "off"): { start: number | null; animation: string | null } {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number }> } };
  let state: Engine = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), rngSeed, scene, true);
  for (const advance of traceAdvances(request.trace.segments as never)) {
    state = tick(state, advance.buttons);
    const presentation = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const command = presentation?.segments[presentation.segmentIndex]?.commands[presentation.commandIndex];
    if (command?.type === "status-animation") return { start: state.frame, animation: command.animation };
    if (state.frame > 700) break;
  }
  return { start: null, animation: null };
}

describe("snd4: contact-ability status animation after the holder's faint", () => {
  it("names the status scripts the lead and the SE_FAINT gate cover", () => {
    expect([...FAINT_CONTACT_STATUS_SCRIPTS].sort()).toEqual(["BattleScript_MoveEffectBurn", "BattleScript_MoveEffectParalysis", "BattleScript_MoveEffectPoison", "BattleScript_MoveEffectSleep", "BattleScript_MoveEffectToxic"]);
  });
  it("Static (lab snd4-es-o3-s1, engine seed 3 rolls the proc): the PRZ animation starts at the ROM's frame 377 (SE 119 at 380)", { timeout: 180_000 }, () => {
    expect(statusAnimationStart("snd4-es-o3-s1", 3, "on")).toEqual({ start: 377, animation: "PRZ" });
  });
  it("control (engine seed 0: no proc): no status animation", { timeout: 180_000 }, () => {
    expect(statusAnimationStart("snd4-es-o3-s1", 0, "on").start).toBeNull();
  });
});
