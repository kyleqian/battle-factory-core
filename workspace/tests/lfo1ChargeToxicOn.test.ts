// lfo1 (c) (ISSUES #219 / S11; Scene ON labs tools/battle-lab/lfo1-tx-{sb,sbl,rw}-s1-on.json from tools/integration/lfo1/makeToxLabs.py): the foe's Toxic as the second action after the player's
// Solar Beam / Razor Wind charge turn (BattleScriptFirstChargingTurn, no used print) plays its first body SE 148 on the calibrated 7 - L clock; it was 3 rows early. ROM rows from labCompare (lab c4).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function firstSe(name: string, id: number): number | undefined {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state: any = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on", true);
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const out = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = out.result;
    const hit = out.events.find((e) => e.kind === "se" && e.id === id);
    if (hit !== undefined) return hit.frame;
  }
  return undefined;
}

describe("lfo1: Toxic's body SE after a charge turn (ROM rows, Scene ON)", () => {
  it("SE 148 at 299 after a Solar Beam charge (lfo1-tx-sb-s1-on, not 296)", () => {
    expect(firstSe("lfo1-tx-sb-s1-on", 148)).toBe(299);
  });
  it("SE 148 at 299 after a Solar Beam charge with the foe holding Leftovers (lfo1-tx-sbl-s1-on)", () => {
    expect(firstSe("lfo1-tx-sbl-s1-on", 148)).toBe(299);
  });
  it("SE 148 at 240 after a Razor Wind charge (lfo1-tx-rw-s1-on, not 237)", () => {
    expect(firstSe("lfo1-tx-rw-s1-on", 148)).toBe(240);
  });
  it("SE 148 stays at 328 after a Focus Energy (the unchanged exact shape, lfo1-tx-fe-s1-on)", () => {
    expect(firstSe("lfo1-tx-fe-s1-on", 148)).toBe(328);
  });
});
