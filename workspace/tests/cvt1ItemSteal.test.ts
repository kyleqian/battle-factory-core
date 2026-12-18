// cvt1 (ISSUES #219; T2V s4941 d11): BattleScript_ItemSteal's `playanimation BS_TARGET, B_ANIM_ITEM_STEAL` (Covet / Thief stealing a held item) as a
// general-animation command with SE_M_BUBBLE2 (125) x3 (Scene ON) / a Pausex20 hold (Scene OFF), from the staged ROM labs tools/battle-lab/cvt1-*.json
// (tools/integration/cvt1/makeLabs.py; Rattata vs Chansey holding a Cheri Berry, Covet 343 / Thief 168, both sides, controls with nothing to steal).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";
import {
  ITEM_STEAL_ANIMATION_ROWS, ITEM_STEAL_OFF_HOLD_FRAMES, ITEM_STEAL_SCRIPT_TAIL_ROWS, ITEM_STEAL_SE_ROWS, itemStealCommandFrames,
  type BattleResolutionPresentationCommand,
} from "../src/engine/battleResolutionPresentation.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (scenario: string, state: ReturnType<typeof createInitialState>, seed: number, scene: "on" | "off", romTrainer: boolean) => ReturnType<typeof createInitialState>;
};

// ENGINE_RNG_SEED that reproduces the ROM lab's damage (labCompare --match-damage).
function run(name: string, seed: number) {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8")) as {
    profile: string; trace: { segments: Array<{ frames: number; buttons?: string[] }> };
  };
  const scene = lab.profile === "battle-scene-on" ? "on" : "off";
  let state: any = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), seed, scene, true);
  const frames = lab.trace.segments.reduce((n, s) => n + s.frames, 0);
  const commands: Array<{ frame: number; command: BattleResolutionPresentationCommand }> = [];
  const se: Array<[number, number, number | null]> = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > frames) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se") se.push([e.frame, e.id ?? -1, e.pan ?? null]);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const command = res?.segments?.[res.segmentIndex]?.commands?.[res.commandIndex] as BattleResolutionPresentationCommand | undefined;
    const key = command === undefined || res.lifecycle?.phase !== "presenting" ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key !== last) { last = key; if (command !== undefined && key !== "") commands.push({ frame: state.frame, command }); }
  }
  return { commands, se };
}

const steals = (r: ReturnType<typeof run>) => r.commands.filter((c) => c.command.type === "general-animation" && c.command.animation === "ITEM_STEAL");
const sound125 = (r: ReturnType<typeof run>) => r.se.filter((s) => s[1] === 125);

describe("cvt1 constants", () => {
  it("pins the ROM rows (117-row General_ItemSteal + 3 script rows, SE rows 28 / 50 / 66, Pausex20 hold)", () => {
    expect([ITEM_STEAL_ANIMATION_ROWS, ITEM_STEAL_SCRIPT_TAIL_ROWS, [...ITEM_STEAL_SE_ROWS], ITEM_STEAL_OFF_HOLD_FRAMES]).toEqual([117, 3, [28, 50, 66], 37]);
    expect(itemStealCommandFrames(0)).toBe(121);
    expect(itemStealCommandFrames(23)).toBe(144);
  });
});

describe("cvt1 Scene ON", () => {
  it("Covet, player thief: one ITEM_STEAL command (121 frames) after the hp bar's 6-row tail; SE 125 at +29 / +51 / +67 with pans 63 / 63 / -64 (ROM 339 / 361 / 377 on a command at 310)", () => {
    const r = run("cvt1-covet-player-on", 124482551);
    const [steal] = steals(r);
    expect(steals(r)).toHaveLength(1);
    expect(steal!.command).toMatchObject({ battler: 1, timing: { minimumFrames: 121 } });
    const hp = r.commands.find((c) => c.command.type === "hp")!.command;
    expect(hp).toMatchObject({ timing: { minimumFrames: 0, tailFrames: 6 } });
    expect(sound125(r)).toEqual([[steal!.frame + 29, 125, 63], [steal!.frame + 51, 125, 63], [steal!.frame + 67, 125, -64]]);
    expect(steal!.frame).toBe(310);
    expect(sound125(r).map((s) => s[0])).toEqual([339, 361, 377]);
  });

  it("Covet, opponent thief: the same rows with the pans mirrored (ROM 343 / 365 / 381)", () => {
    const r = run("cvt1-covet-opponent-on", 124482551);
    const [steal] = steals(r);
    expect(steal!.command).toMatchObject({ battler: 0, timing: { minimumFrames: 121 } });
    expect(sound125(r)).toEqual([[343, 125, -63], [365, 125, -63], [381, 125, 63]]);
  });

  it("control (nothing to steal): no ITEM_STEAL command and no SE 125", () => {
    const r = run("cvt1-covet-player-control-on", 21);
    expect(steals(r)).toHaveLength(0);
    expect(sound125(r)).toHaveLength(0);
  });

  it("Thief (6-HP bar): the SE gate holds the launch (command 144 = 121 + 23) and the bar has no 28-row floor", () => {
    const r = run("cvt1-thief-player-on", 124482551);
    const [steal] = steals(r);
    expect(steal!.command).toMatchObject({ timing: { minimumFrames: 144, seGateFrames: 23 } });
    expect(r.commands.find((c) => c.command.type === "hp")!.command).toMatchObject({ timing: { minimumFrames: 0 } });
    expect(sound125(r)).toHaveLength(3);
  });
});

describe("cvt1 Scene OFF", () => {
  it("no animation command: the steal print follows the bar by 5 tail rows + a 37-row hold (ROM exact, Covet and Thief)", () => {
    for (const [name, seed] of [["cvt1-covet-player-off", 21], ["cvt1-thief-player-off", 6]] as const) {
      const r = run(name, seed);
      expect(steals(r), name).toHaveLength(0);
      expect(r.commands.find((c) => c.command.type === "hp")!.command, name).toMatchObject({ timing: { minimumFrames: 0, tailFrames: 5 } });
      const index = r.commands.findIndex((c) => c.command.type === "message" && JSON.stringify(c.command).includes("stole"));
      expect(r.commands[index - 1]!.command, name).toMatchObject({ type: "move-animation", timing: { minimumFrames: ITEM_STEAL_OFF_HOLD_FRAMES } });
      expect(sound125(r), name).toHaveLength(0);
    }
  });
});
