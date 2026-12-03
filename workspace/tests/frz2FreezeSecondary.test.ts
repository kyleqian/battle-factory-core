// frz2: BattleScript_MoveEffectFreeze (a freezing hit's secondary) takes the tnl1 status-icon shape of Burn / Paralysis (animation -> print +2, print hold +1, icon 2 rows),
// so the print, the icon and everything after it were 4 rows early (ROM labs frz1-after-s1-{on,off}, T2R s5387 d22); a held-item effect after the freeze icon was fitted to that early chain.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { HELD_ITEM_EFFECT_AFTER_FREEZE_ICON_EARLY_ROWS, heldItemEffectAfterFreezeIconEarlyRows } from "../src/engine/battleResolutionPresentation.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function run(name: string, seed: number, scene: "on" | "off"): { se: Record<number, number[]>; prints: number[] } {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state: any = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), seed, scene, true);
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  const se: Record<number, number[]> = {};
  const prints: number[] = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id !== null) (se[e.id] ??= []).push(e.frame);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const cmd = res?.segments?.[res.segmentIndex]?.commands?.[res.commandIndex];
    const key = cmd === undefined || res.lifecycle?.phase !== "presenting" ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key !== last) {
      last = key;
      if (key !== "" && cmd.type === "message") prints.push(state.frame + (cmd.leadFrames ?? 0));
    }
  }
  return { se, prints };
}

describe("frz2: the freeze secondary's print, icon and head", () => {
  it("Scene ON (frz1-after-s1-on): freeze print 1667 (ROM 1668), SE 137 1548 (ROM 1549), the frozen head 1777 (ROM 1777)", () => {
    const result = run("frz1-after-s1-on", 529, "on");
    expect(result.prints).toContain(1667);
    expect(result.se[137]).toContain(1548);
    expect(result.prints).toContain(1777);
  }, 240000);

  it("Scene OFF (frz1-after-s1-off): freeze print 1378 (ROM 1379), the frozen head 1488 (ROM 1488; was 4 rows early)", () => {
    const result = run("frz1-after-s1-off", 529, "off");
    expect(result.prints).toContain(1378);
    expect(result.prints).toContain(1488);
  }, 240000);
});

describe("frz2: a held-item effect after a freeze icon (T2R s5387 d22: ROM SE 152 957 / 989 / 1021, 228 1053, 102 1125)", () => {
  const event = (kind: string, sourceLabel: string): any => ({ payload: { kind }, provenance: { sourceLabel } });
  const chain = (messageLabel: string): any[] => [
    event("message", messageLabel), event("status-icon-update", "BattleScript_UpdateEffectStatusIconRet"),
    event("set-battler-sprite-visibility", "BattleScript_MoveEnd"), event("set-battler-sprite-visibility", "BattleScript_MoveEnd"),
    event("animation", "BattleScript_ItemHealHP_Ret"),
  ];
  it("starts 4 rows earlier after the freeze secondary's icon, and only there", () => {
    expect(HELD_ITEM_EFFECT_AFTER_FREEZE_ICON_EARLY_ROWS).toBe(4);
    expect(heldItemEffectAfterFreezeIconEarlyRows(chain("BattleScript_MoveEffectFreeze"), 4)).toBe(4);
    expect(heldItemEffectAfterFreezeIconEarlyRows(chain("BattleScript_MoveEffectBurn"), 4)).toBe(0);
  });
});
