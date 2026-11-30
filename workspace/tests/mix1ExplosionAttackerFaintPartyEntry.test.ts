// mix1 (ISSUES #219 / S11): Scene OFF, the forced party menu after an Explosion / Self-Destruct attacker's own "fainted!" print. ROM (labs rsx1-{ex,sd}-{player,foe}-on run in OFF, the A press on the
// print at trace frame 562): FaintAttacker+0xc -> ExplosionLoop+0x38 -> GiveExp (12 rows) -> HandleFaintedMon -> FaintedMonTryChoose+0x6, 19 rows after the print row where the ordinary target faint takes 17;
// fade captures mix1-ex-player-cap-off: first fade step at frame 586 (ordinary pic7: press 560 -> 582). The engine's selector started at the dismiss edge and faded at 584.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { partySelectEntryPhase } from "../src/engine/partySelect.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as any;

function firstFadeFrame(name: string, scene: "on" | "off"): { fade: number; entryElapsed: number } {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state: any = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene);
  const frames = lab.trace.segments.reduce((n: number, s: any) => n + s.frames, 0);
  let entryElapsed = Number.NaN;
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > frames) break;
    state = tick(state, advance.buttons);
    const selector = state.factoryRoundBattleOrchestrator?.battleForcedPartySelect;
    if (selector === null || selector === undefined) continue;
    if (Number.isNaN(entryElapsed)) entryElapsed = selector.elapsed;
    if (partySelectEntryPhase(selector.elapsed) === "fadingOut") return { fade: state.frame, entryElapsed };
  }
  return { fade: -1, entryElapsed };
}

describe("mix1: Scene OFF Explosion / Self-Destruct attacker faint -> party menu entry", () => {
  it.each(["rsx1-ex-player-on", "rsx1-ex-foe-on", "rsx1-sd-player-on", "rsx1-sd-foe-on"])("%s: the first fade step is the ROM's frame 586", (name) => {
    expect(firstFadeFrame(name, "off")).toEqual({ fade: 586, entryElapsed: -2 });
  }, 90000);
  it("the ordinary player faint (pic7) keeps its ROM frame 582", () => {
    expect(firstFadeFrame("pic7-player-faint-send-in-off", "off").fade).toBe(582);
  }, 90000);
});
