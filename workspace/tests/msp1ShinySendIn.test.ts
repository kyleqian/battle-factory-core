// msp1 (ISSUES #219 / S11): a SHINY mon's send-in plays SE_SHINY (102) and holds the send-in controller for the gold-star animation
// (`TryShinyAnimation` -> `Task_ShinyStars`, battle_anim_throw.c:2228 / 2315; SwitchIn_ShowHealthbox waits for finishedShinyMonAnim).
// ROM labs tools/battle-lab/msp1-{rat,star}-{shiny,ctl}-{on,off}.json (foe faint replacement: Seismic Toss KOs a level-3 foe, the next foe is a
// shiny RATTATA / STARLY against the anchor trainer id; -ctl = the same lab with a non-shiny foe). ROM rows from labCompare: SE_BALL_OPEN 855 / 1105
// (ON / OFF), SE_SHINY 74 rows after it (929 / 1179: both scenes, both species), and the next print / action 1214 (ON, held-item effect SE 152 at 1008)
// / 1285 (OFF) for both species: the controller ends at a fixed ball-relative row, not at the species' own send-in tail.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { sendInShiny, SEND_IN_OT_ID } from "../src/engine/switchInTail.ts";
import { ANCHOR_FACTORY_METADATA } from "../src/engine/factoryAnchorSession.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function run(name: string, scene: "on" | "off"): { se: Record<number, number[]>; prints: number[] } {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state: any = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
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

describe("msp1: the shiny send-in (SE_SHINY + the gold-star controller hold)", () => {
  it("the OT id is the anchor trainer id, and the shiny value is GET_SHINY_VALUE < 8", () => {
    expect(SEND_IN_OT_ID).toBe(ANCHOR_FACTORY_METADATA.playerTrainerId);
    expect(sendInShiny(1641615500)).toBe(true);
    expect(sendInShiny(150)).toBe(false);
  });

  for (const species of ["rat", "star"] as const) {
    it(`${species}: shiny foe faint replacement, Scene OFF: SE_SHINY 1179 (ball-open 1105 + 74), ROM controller release 1237 (+132), next command 1249`, () => {
      const r = run(`msp1-${species}-shiny-off`, "off");
      expect(r.se[15]).toContain(1105);
      expect(r.se[102]).toEqual([1179]);
      expect(r.prints).toContain(1285);
    });
    it(`${species}: shiny foe faint replacement, Scene ON: SE_SHINY 929 (ball-open 855 + 74), held-item effect row 1008`, () => {
      const r = run(`msp1-${species}-shiny-on`, "on");
      expect(r.se[15]).toContain(855);
      expect(r.se[102]).toContain(929);
      expect(r.se[152]![0]).toBe(1008);
    });
  }

  it("the non-shiny controls keep their send-in (no SE_SHINY, ON held-item rows 1005 / 993 as the ROM)", () => {
    expect(run("msp1-rat-ctl-off", "off").se[102]).toBeUndefined();
    const rat = run("msp1-rat-ctl-on", "on");
    expect(rat.se[102]).toEqual([1173]);
    expect(rat.se[152]![0]).toBe(1005);
    expect(run("msp1-star-ctl-on", "on").se[152]![0]).toBe(993);
  });
});
