// btn2 (ISSUES #219 / S11, t2k17 lead 2): the next action's first glyph after a Baton Pass replacement's switch-in. After `switchinanim; waitstate; switchineffects; goto BattleScript_MoveEnd` the
// engine's MoveEnd receipt sits on the ROM's MoveEnd+0 row, but the next action's first glyph is 14 rows after it (the E + 1 + d + n + 6 + u transition): the engine printed it 13 rows early in every lab
// and in T2V s7770 d59. Labs: tools/integration/btn2/cloneLabs.py (the btp1 foe Baton Pass labs with the player's lead using Body Slam), ROM first-glyph rows from labCompare --rows.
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

function run(name: string, scene: "on" | "off"): { se15: number; prints: number[] } {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state: any = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  let se15 = -1;
  const prints: number[] = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id === 15 && se15 < 0) se15 = e.frame;
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const cmd = res?.segments?.[res.segmentIndex]?.commands?.[res.commandIndex];
    const key = cmd === undefined || res.lifecycle?.phase !== "presenting" ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key !== last) {
      last = key;
      if (key !== "" && cmd.type === "message") prints.push(state.frame + (cmd.leadFrames ?? 0));
    }
  }
  return { se15, prints };
}

// [lab, ROM SE 15 row, ROM Scene ON next-action first glyph, ROM SE 15 row Scene OFF, ROM Scene OFF first glyph]
const LABS: ReadonlyArray<readonly [string, number, number, number, number]> = [
  ["s10a-jolteon-player-golbat", 194, 343, 172, 242],
  ["s10a-onix-player-golbat", 191, 340, 169, 239],
  ["p27-repl-golem", 193, 326, 171, 245],
  ["p27-repl-sableye", 195, 384, 173, 240],
  ["p27-repl-shuckle", 195, 384, 173, 236],
  ["p27-player-golem", 195, 307, 173, 265],
];
// The Scene OFF send-in tail is 3 rows early in these labs before the window (SE 15 ENG = ROM - 3; not part of btn2), so the OFF pin is the ROM's SE 15 -> next glyph distance.
describe("btn2: the first action after a Baton Pass replacement's switch-in opens on the ROM row (foe Baton Pass labs, Body Slam follows)", () => {
  for (const [lab, romSe, romPrint, romSeOff, romPrintOff] of LABS) {
    it(`btn2-slam-${lab}: Scene ON glyph ${romPrint} (SE 15 ${romSe}), Scene OFF SE 15 -> glyph ${romPrintOff - romSeOff} rows`, () => {
      const on = run(`btn2-slam-${lab}-on`, "on");
      expect(on.se15).toBe(romSe);
      expect(on.prints.filter((f) => f > romSe)).toContain(romPrint);
      const off = run(`btn2-slam-${lab}-off`, "off");
      expect(off.prints.filter((f) => f > off.se15).map((f) => f - off.se15)).toContain(romPrintOff - romSeOff);
    }, 240000);
  }
});
