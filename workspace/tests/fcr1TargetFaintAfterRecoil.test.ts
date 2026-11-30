// fcr1 (docs/aud251-s11-scoreboard-refresh.md "fcr1", t2k19 lead 1): a recoil KO of the attacker followed by the target's FaintTarget cry. The target's cry (SE 16) came 5 rows after the ROM's: the engine
// presented 0 rows between the attacker's "fainted!" button print and the FaintTarget cry (ROM: printstring exec, RecoilEnd, HitFromAtkAnimation+0x13, FaintTarget+0x0 = 3 script rows plus the 2-row controller pick-up).
// ROM gaps are labCompare rows of fcr1-{de,td}-{plr,foe}-{on,off} (Shedinja attacker, level-5 Rattata target): SE 16 attacker -> target.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: undefined, scene: "on" | "off") => any;
};

function soundFrames(name: string, scene: "on" | "off"): Map<string, number[]> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene);
  const out = new Map<string, number[]>();
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if ((e.kind === "se" || e.kind === "cry") && e.id !== null && e.frame !== null) out.set(`${e.kind}${e.id}`, [...(out.get(`${e.kind}${e.id}`) ?? []), e.frame]);
  }
  return out;
}

describe("fcr1: the target's faint cry after the attacker's recoil KO", () => {
  it.each([
    ["fcr1-de-plr-on", "on", 521, 635],
    ["fcr1-de-foe-on", "on", 529, 675],
    ["fcr1-de-plr-off", "off", 411, 555],
    ["fcr1-de-foe-off", "off", 419, 555],
    ["fcr1-td-plr-on", "on", 476, 595],
    ["fcr1-td-foe-on", "on", 484, 595],
    ["fcr1-td-plr-off", "off", 409, 515],
    ["fcr1-td-foe-off", "off", 417, 555],
  ] as const)("%s Scene %s: attacker SE 16 -> target SE 16 gap equals the ROM's", (name, scene, attacker, target) => {
    const cries = soundFrames(name, scene).get("se16") ?? [];
    expect(cries).toHaveLength(2);
    expect(cries[1]! - cries[0]!).toBe(target - attacker);
  }, 90000);
});
