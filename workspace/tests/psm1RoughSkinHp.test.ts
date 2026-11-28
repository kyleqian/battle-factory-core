// psm1: the Rough Skin recoil hp command (BattleScript_RoughSkinActivates `healthbarupdate; datahpupdate`) has no 28-row floor: ROM labs psm1-roughskin-foe-{on,off}
// (a Scratch KOs a level-5 Sharpedo, Rough Skin hurts the attacker): hp command -> bar 7 rows (383 -> 390), bar 7 rows, "is hurt by" glyph E + 3 later (400): 17 rows command -> print.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import { labBackedStage } from "../tools/compare/appTrace.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

function rows(scene: "on" | "off") {
  const name = `psm1-roughskin-foe-${scene}`;
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number; buttons?: string[] }> } };
  const total = lab.trace.segments.reduce((n, s) => n + s.frames, 0);
  let state: any = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
  const hp: Array<{ frame: number; battler: number; from: number; to: number; timing: unknown }> = [];
  let hpFrame = -1;
  let printFrame = -1;
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    state = tick(state, advance.buttons);
    const res: any = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const cmd = res?.segments?.[res.segmentIndex]?.commands?.[res.commandIndex];
    const key = cmd === undefined || res.lifecycle?.phase !== "presenting" ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key === last) continue;
    last = key;
    if (key === "") continue;
    if (cmd.type === "hp" && cmd.battler === 0 && cmd.to < cmd.from) {
      hp.push({ frame: state.frame, battler: cmd.battler, from: cmd.from, to: cmd.to, timing: cmd.timing });
      hpFrame = state.frame;
    } else if (hpFrame >= 0 && printFrame < 0 && cmd.type === "message") printFrame = state.frame;
  }
  return { hp, hpFrame, printFrame };
}

describe("Rough Skin recoil hp command (psm1)", () => {
  for (const scene of ["on", "off"] as const) {
    it(`Scene ${scene}: the attacker's recoil hp command has tail 10 and no minimum, the print starts 17 rows after the command (ROM 383 -> 400)`, () => {
      const { hp, hpFrame, printFrame } = rows(scene);
      expect(hp).toHaveLength(1);
      expect(hp[0]!.timing).toEqual({ minimumFrames: 0, tailFrames: 10 });
      expect(printFrame - hpFrame).toBe(17);
    });
  }
});
