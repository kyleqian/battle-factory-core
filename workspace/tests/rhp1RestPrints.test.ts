// rhp1 (ISSUES #219 / S11; rst1 "Left"): in every Scene ON Rest shape the second print (BattleScript_EffectRest+0x1f, "slept and became healthy") started 6 rows early and the heal print
// (BattleScript_PresentHealTarget+0x12) 10 rows early (hidden by a +10 hold tail). ROM rows (rst1-pl-dig-s1-on): printstring 1164, printfromtable first glyph 1219 (pause 32 + 38-row status),
// updatestatusicon 1304, attackanimation 1308, healthbarupdate 1423 / datahpupdate 1424, heal print first glyph 1545 (= datahpupdate + 121).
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

function restRows(name: string): { cmds: [number, string][]; se197: number[] } {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state: any = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on", true);
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  const cmds: [number, string][] = [];
  const se197: number[] = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const out = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = out.result;
    for (const e of out.events) if (e.kind === "se" && e.id === 197) se197.push(e.frame);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const cmd = res?.segments?.[res.segmentIndex]?.commands?.[res.commandIndex];
    const key = cmd === undefined || res.lifecycle?.phase !== "presenting" ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key !== last) {
      last = key;
      if (key !== "") cmds.push([state.frame, cmd.type]);
    }
  }
  return { cmds, se197 };
}

describe("rhp1: Rest's prints and heal on the ROM rows (Scene ON)", () => {
  it("Dig foe, player Rest: print 1219, status-icon 1304, hp 1424, heal print 1545 (rst1-pl-dig-s1-on, not 1213 / 1298 / 1414 / 1535)", () => {
    const { cmds, se197 } = restRows("rst1-pl-dig-s1-on");
    const rows = (type: string) => cmds.filter(([f, t]) => t === type && f >= 1100 && f < 1700).map(([f]) => f);
    expect(rows("message")).toEqual([1164, 1219, 1545, 1652]);
    expect(rows("status-icon")).toEqual([1304]);
    expect(rows("hp")).toEqual([1424]);
    expect(se197).toEqual([1312]);
  });
});
