// syn2 (docs/aud251-s11-scoreboard-refresh.md "syn2"): a Synchronize reflection the attacker cannot take (Poison type vs poison, Fire type vs burn, Limber vs paralysis) reaches BattleScript_{PSN,BRN,PRLZ}Prevention
// (`pause B_WAIT_TIME_SHORT; printfromtable; waitmessage`) after the first script's rest + MoveEnd. ROM labs tools/battle-lab/syn2-{toxicpsn,wispfire,limber}-s1-{on,off}.json: the prevention print's first glyph is
// 45 / 43 / 43 rows after the first status's icon request in both scenes (OFF 342 -> 387, 346 -> 389 ...); the status-icon command carries 2 + the interpreter's executions to the print + 1. No emulator.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";
import type { BattleResolutionPresentationState } from "../src/engine/battleResolutionPresentation.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (name: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", flag: boolean) => ReturnType<typeof createInitialState>;
};

type Command = { type: string; lines?: string[]; leadFrames?: number; animation?: string; timing: { minimumFrames: number; seGateFrames?: number } };
function iconRowsBeforePrevention(lab: string, scene: "on" | "off"): number {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number; buttons?: string[] }> } };
  let state = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
  for (const advance of traceAdvances(request.trace.segments as never)) {
    state = tick(state, advance.buttons);
    const resolution = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation as BattleResolutionPresentationState | null | undefined;
    const commands = (resolution?.segments[0]?.commands ?? []) as Command[];
    const icon = commands.findIndex((c, i) => c.type === "status-icon" && commands[i + 1]?.type === "message" && (commands[i + 2]?.type === "move-animation" || commands[i + 2]?.type === "message") && c.timing.minimumFrames > 2);
    if (icon >= 0 && commands.length > icon + 2) return commands[icon]!.timing.minimumFrames;
  }
  throw new Error(`${lab}: no status icon carrying the prevention lead`);
}

describe("syn2: Synchronize-reflected status prevented (ROM labs)", () => {
  for (const scene of ["on", "off"] as const) {
    it(`Poison-type attacker vs reflected poison (syn2-toxicpsn-s1-${scene}): icon request -> print 45 rows`, () => {
      expect(iconRowsBeforePrevention(`syn2-toxicpsn-s1-${scene}`, scene)).toBe(45);
    }, 120000);
    it(`Fire-type attacker vs reflected burn (syn2-wispfire-s1-${scene}): icon request -> print 43 rows`, () => {
      expect(iconRowsBeforePrevention(`syn2-wispfire-s1-${scene}`, scene)).toBe(43);
    }, 120000);
    it(`Limber attacker vs reflected paralysis (syn2-limber-s1-${scene}): icon request -> print 45 rows`, () => {
      expect(iconRowsBeforePrevention(`syn2-limber-s1-${scene}`, scene)).toBe(45);
    }, 120000);
  }
});

// A recoil hit into Cute Charm (labs syn2-charmrecoil-s5-{on,off}, T2Z s6454 d0): RecoilEnd + the MoveEnd dispatch run 6 (ON, before the INFATUATION animation) / 8 (OFF, before the print) script rows after the recoil print.
function cuteCharmAfterRecoil(scene: "on" | "off"): number {
  const lab = `syn2-charmrecoil-s5-${scene}`;
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number; buttons?: string[] }> } };
  let state = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
  for (const advance of traceAdvances(request.trace.segments as never)) {
    state = tick(state, advance.buttons);
    const resolution = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation as BattleResolutionPresentationState | null | undefined;
    const commands = (resolution?.segments[0]?.commands ?? []) as Command[];
    const recoil = commands.findIndex((c) => c.type === "hp");
    const charm = scene === "on" ? commands.findIndex((c) => c.type === "status-animation" && c.animation === "INFATUATION")
      : commands.findIndex((c, i) => i > recoil && c.type === "message" && c.leadFrames !== undefined && c.leadFrames > 0);
    if (recoil >= 0 && charm > recoil) return scene === "on" ? (commands[charm]!.timing.seGateFrames ?? 0) : commands[charm]!.leadFrames!;
  }
  return 0;
}
describe("syn2: Cute Charm after a recoil print (ROM labs)", () => {
  it("Scene ON: the INFATUATION animation starts 6 rows later", () => { expect(cuteCharmAfterRecoil("on")).toBe(6); }, 120000);
  it("Scene OFF: the Cute Charm print is 8 rows later", () => { expect(cuteCharmAfterRecoil("off")).toBe(8); }, 120000);
});
