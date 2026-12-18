// prs1: Scene ON, Present's damage branch (presentdamagecalculation -> BattleScript_HitFromAtkAnimation) is a plain hit's shape A: its body leads by the kernel's 7 script rows
// (attackstring exec 3 -> attackanimation exec 11, the Slash lab's 5 + 2), so the hit animation, the hp bar and the foe's next used print sit on the ROM rows (labs prs1-presentslash-s{2,3}-on, T2Y s4954 d0).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function commandRows(name: string, seed: number): Array<{ type: string; start: number; bodyLeadFrames: number | undefined }> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), seed, "on", true);
  const rows: Array<{ type: string; start: number; bodyLeadFrames: number | undefined }> = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const command = res?.lifecycle?.phase === "presenting" ? res.segments[res.segmentIndex]?.commands[res.commandIndex] : undefined;
    const key = command === undefined ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key === last) continue;
    last = key;
    if (command !== undefined) rows.push({ type: command.type, start: state.frame, bodyLeadFrames: command.timing?.bodyLeadFrames });
  }
  return rows;
}

describe("prs1: Present's hit body is shape A (Scene ON, ROM labs)", () => {
  it.each([
    ["prs1-presentslash-s2-on", 653785646, 265, 369],
    ["prs1-presentslash-s3-on", 2433557815, 265, 343],
  ] as const)("%s (seed %i): Present body lead 7, hit animation and the Slash used print on the ROM rows", (name, seed, hitAt, slashPrintAt) => {
    const rows = commandRows(name, seed);
    const present = rows.findIndex((r) => r.type === "move-animation" && r.start === 51);
    expect(present).toBeGreaterThan(0);
    expect(rows[present]!.bodyLeadFrames).toBe(7);
    const hit = rows.slice(present).find((r) => r.type === "hit-animation");
    expect(hit!.start).toBe(hitAt);
    const prints = rows.slice(present).filter((r) => r.type === "message");
    expect(prints[0]!.start).toBe(slashPrintAt);
  });
});
