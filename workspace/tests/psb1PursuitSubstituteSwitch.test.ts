// psb1 (docs/aud251-s11-scoreboard-refresh.md "psb1"): Pursuit intercepting a switch-out behind a Substitute. ROM labs asr2-psubpursuit-switch-{on,off}
// (the player's doll, the foe's Pursuit) and asr2-asubpursuit-switch-{on,off} (the foe AI's doll, the player's Pursuit): the doll takes the hit (prints), then
// BattleScript_DoSwitchOut dispatches and the Substitute-to-mon swap (ASR1_SUBSTITUTE_TO_MON_ROWS) runs BEFORE the ball return / SE 15. The kernel events
// are unchanged; this pins the switch-out command's timing against the no-Substitute controls (psw1 / psw2).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off") => any;
};

// Engine kernel seeds that reproduce the ROM lab's rolls (psb1 player labs: the ROM's crit; psw1 / psw2: the existing pins' seeds).
function interception(name: string, scene: "on" | "off", seed: number | undefined) {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), seed, scene);
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const segment = res?.segments[0];
    if (segment !== undefined && segment.events.some((e: any) => String(e.provenance?.sourceLabel ?? "").startsWith("BattleScript_PursuitDmgOnSwitchOut"))) {
      const commands = segment.commands as readonly any[];
      return { events: segment.events as readonly any[], commands, out: commands.find((c) => c.type === "switch-out") };
    }
  }
  throw new Error(`${name}: no Pursuit interception`);
}

describe.each(["on", "off"] as const)("psb1 Pursuit-intercepted recall behind a Substitute, Scene %s", (scene) => {
  it("player: the swap rows follow the interception lead (17), the recall starts after them", () => {
    const { out } = interception(`asr2-psubpursuit-switch-${scene}`, scene, 27);
    expect(out).toMatchObject({ battler: 0, substituteSwapLead: true, substituteSwapAfterFrames: 17, leadFrames: 17 + 42 });
    expect(out.timing.minimumFrames).toBe(32 + 16 + 42);
  });

  it("foe AI: the same, with the opponent's 40 swap rows (lead 17, not the no-Substitute AI's 12)", () => {
    const { out } = interception(`asr2-asubpursuit-switch-${scene}`, scene, undefined);
    expect(out).toMatchObject({ battler: 1, substituteSwapLead: true, substituteSwapAfterFrames: 17, leadFrames: 17 + 40 });
    expect(out.timing.minimumFrames).toBe(32 + 17 + 40);
  });

  it("controls without a Substitute keep the psw1 / psw2 switch-out (no swap fields)", () => {
    const player = interception(`psw1-pursuit-switch-${scene}`, scene, 356).out;
    expect(player.substituteSwapLead).toBeUndefined();
    expect(player.substituteSwapAfterFrames).toBeUndefined();
    expect(player.leadFrames).toBe(17);
    expect(player.timing.minimumFrames).toBe(48);
    const foe = interception(`psw2-pursuit-ai-switch-${scene}`, scene, 16).out;
    expect(foe.substituteSwapLead).toBeUndefined();
    expect(foe.substituteSwapAfterFrames).toBeUndefined();
    expect(foe.leadFrames).toBe(12);
    expect(foe.timing.minimumFrames).toBe(32 + 12);
  });

  it("keeps the kernel order: hit animation, SUBSTITUTEDAMAGED print, crit print, then the recall (events are not reordered)", () => {
    const { events } = interception(`asr2-psubpursuit-switch-${scene}`, scene, 27);
    const labels = events.map((e) => e.payload.messageId ?? e.provenance?.opcodeName ?? e.payload.kind);
    const doll = labels.indexOf("STRINGID_SUBSTITUTEDAMAGED");
    expect(doll).toBeGreaterThan(labels.indexOf("B_SCR_OP_HITANIMATION"));
    expect(labels.slice(doll, doll + 3)).toEqual(["STRINGID_SUBSTITUTEDAMAGED", "STRINGID_CRITICALHIT", "B_SCR_OP_RETURNATKTOBALL"]);
  });
});
