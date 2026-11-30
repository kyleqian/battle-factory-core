// sdn1 (docs/aud251-s11-scoreboard-refresh.md "sdn1", ISSUES #219): Growl (45) is an S-lead body like every other Level 50 stat-down move (Tail Whip, Leer, Screech, Charm, Scary Face, Sweet Scent, Cotton Spore ...):
// BattleScript_StatDownDoAnim's STATS_CHANGE `playanimation` SE 245 is on the ROM's frame and the print after it (StatDownPrintString+0x5) is SE + 74, not sbs1's SE + 72 (every later row was 2 rows early).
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

function growlRows(name: string): { se: number | undefined; print: number | undefined } {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on");
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  let se: number | undefined;
  let print: number | undefined;
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total || print !== undefined) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id === 245 && se === undefined) se = e.frame ?? undefined;
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const cmd = res?.segments?.[res.segmentIndex]?.commands?.[res.commandIndex];
    const key = cmd === undefined || res.lifecycle?.phase !== "presenting" ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key !== last) {
      last = key;
      if (se !== undefined && cmd?.type === "message") print = state.frame;
    }
  }
  return { se, print };
}

describe("sdn1: the Growl stat-down SE and print, Scene ON", () => {
  // [lab, ROM SE 245 frame, ROM first glyph of "fell!" (StatDownPrintString+0x5)]
  it.each([
    ["hcr2-growl-plr-on", 118, 192],
    ["hcr2-growl-foe-on", 122, 196],
    ["sbs1-growl-s215-on", 122, 196],
    ["sbs1-growl-s200-on", 129, 203],
    ["sbs1-growl-s25-on", 140, 214],
    ["pml1-sb-pstat-on", 158, 232],
    ["pml1-sb-ostat-on", 154, 228],
    ["sbs1-growl-s124-on", 189, 263],
  ])("%s: SE 245 on ROM frame %i, the print on %i", (name, romSe, romPrint) => {
    expect(growlRows(name)).toEqual({ se: romSe, print: romPrint });
  }, 60000);
});
