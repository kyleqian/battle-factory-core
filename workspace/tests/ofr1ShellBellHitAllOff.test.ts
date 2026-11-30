// ofr1 (ISSUES #219 / S11): Scene OFF, a Shell Bell heal nested in the hit-all loop (Earthquake: DoHitAllWithUndergroundBonus+0x20 -> ItemHealHP_Ret). The ROM's heal print (first glyph ItemHealHP_Ret+0xa)
// starts 10 rows before the engine's 45-row item hold ended; the bar and the turn end were already exact, so the hold moved from the print's lead to its body.
// Labs hyp1-eqsb-{,f-}off (T2V s7770 d54): ROM first glyph 420 / 421, engine command start 430 / 431 before. Engine seeds from labCompare --match-damage.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as any;

function messageStarts(name: string, seed: number): { frame: number; hold: number | undefined; bodyEnd: number }[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state: any = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "off" }), seed, "off", true);
  const frames = lab.trace.segments.reduce((n: number, s: any) => n + s.frames, 0);
  const rows: { frame: number; hold: number | undefined; bodyEnd: number }[] = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > frames) break;
    state = tick(state, advance.buttons);
    const res: any = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const cmd = res?.segments?.[res.segmentIndex]?.commands?.[res.commandIndex];
    const key = cmd === undefined || res.lifecycle?.phase !== "presenting" ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key === last) continue;
    last = key;
    if (key === "") continue;
    if (cmd.type === "hp" && rows.length > 0 && rows[rows.length - 1]!.bodyEnd < 0) rows[rows.length - 1]!.bodyEnd = state.frame;
    if (cmd.type === "message") rows.push({ frame: state.frame, hold: cmd.timing?.holdFrames, bodyEnd: -1 });
  }
  return rows;
}

describe("ofr1: Scene OFF Shell Bell print in the hit-all loop", () => {
  for (const [lab, seed, rom, bar] of [["hyp1-eqsb-off", 11, 420, 539], ["hyp1-eqsb-f-off", 2, 421, 544]] as const) {
    it(`${lab}: the heal print starts on the ROM frame ${rom} and its bar still ends on the ROM row`, () => {
      const heal = messageStarts(lab, seed).filter((r) => r.hold !== undefined && r.hold > 0 && r.frame > 400);
      expect(heal[0]!.frame).toBe(rom);
      expect(heal[0]!.bodyEnd).toBe(bar);
    });
  }
});
