// flc1 (ISSUES #219 / S11): the flinched action's print (BattleScript_MoveUsedFlinched: printstring, waitmessage) opens on the action-transition rule like the other pre-move prints
// (E + 1 + d + n + 6 + u). Without STRINGID_PKMNFLINCHED in ACTION_TRANSITION_NEXT_PRINTS the flinch print ran 3 rows early after a plain hit, 5 after a Rough Skin tail and 13 after a
// not-very-effective hit (labs tools/integration/flc1/makeLabs.py -> tools/battle-lab/flc1-*, ROM first-glyph rows from labCompare; engine seeds from b4mEngine --seek-damage --want-flinch, both scenes).
// Fake Out's first-turn flinch in Scene ON is pinned separately (the Fake Out body window, fsl1-fo-*-s1-on below).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { ACTION_TRANSITION_NEXT_PRINTS } from "../src/engine/battleResolutionPresentation.ts";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

/** SE frames by id and every message command's first-glyph frame (start + leadFrames) of the lab's engine run. */
function run(name: string, _seed: number, scene: "on" | "off"): { se: Record<number, number[]>; prints: number[] } {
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

// [lab, engine seed matching the ROM's damage and flinch, ROM flinch first-glyph row Scene ON, Scene OFF]
const SECONDARY_FLINCH: ReadonlyArray<readonly [string, number, number, number]> = [
  ["hb-pl-s1", 68, 229, 212], // player Headbutt, foe Rattata flinches (plain hit)
  ["hb-pl-s8", 12, 234, 217],
  ["hb-fo-s4", 45, 232, 215], // the foe's Headbutt flinches the player
  ["hb-nve-pl-s1", 1, 271, 254], // not very effective vs Geodude: the effectiveness print lengthens the tail, the flinch print was 13 rows early
  ["hb-nve-pl-s8", 10, 272, 255],
  ["bite-pl-s1", 1, 179, 169],
  ["bite-pl-s8", 12, 181, 171],
];

describe("flc1: the flinched action's print is an action-transition print (secondary-flinch labs, ROM rows)", () => {
  it("STRINGID_PKMNFLINCHED is in ACTION_TRANSITION_NEXT_PRINTS", () => {
    expect(ACTION_TRANSITION_NEXT_PRINTS.has("STRINGID_PKMNFLINCHED")).toBe(true);
  });
  for (const [lab, seed, on, off] of SECONDARY_FLINCH) {
    it(`flc1-${lab}: flinch print ${on} (Scene ON) / ${off} (Scene OFF)`, () => {
      expect(run(`flc1-${lab}-on`, seed, "on").prints.filter((f) => f > 100 && f < 400)).toContain(on);
      expect(run(`flc1-${lab}-off`, seed, "off").prints.filter((f) => f > 100 && f < 400)).toContain(off);
    }, 240000);
  }
  it("Rough Skin tail (flc1-hb-rough-pl-s1): the flinch print follows the Rough Skin print by the ROM's 116 rows in both scenes", () => {
    const on = run("flc1-hb-rough-pl-s1-on", 124482551, "on").prints.filter((f) => f > 100 && f < 500);
    const off = run("flc1-hb-rough-pl-s1-off", 124482551, "off").prints.filter((f) => f > 100 && f < 500);
    expect([on[on.length - 1]! - on[on.length - 2]!, off[off.length - 1]! - off[off.length - 2]!]).toEqual([116, 116]);
  }, 240000);
  it("Fake Out's hit-turn flinch in Scene OFF (ROM fsl1-fo-pl-s1-off 192, fsl1-fo-fo-s1-off 194)", () => {
    expect(run("fsl1-fo-pl-s1-off", 0, "off").prints.filter((f) => f > 100 && f < 400)).toContain(192);
    expect(run("fsl1-fo-fo-s1-off", 21, "off").prints.filter((f) => f > 100 && f < 400)).toContain(194);
  }, 240000);
});

// flc1 (b): Fake Out's Scene ON body (labs fsl1-fo-{pl,fo,sand}-s1-on: the A script runs 65 -> 150, effectiveness SE 13 at 153, hit controller 154 = A end + 4, hp bar 188) is a shape-A body:
// its window was the ROM's A length + 3 rows, so the hit controller, the hp bar and the flinched action's print after it ran 7 rows early (hit animation 146, flinch print 244 / 236 with the rule above).
describe("flc1: Fake Out's first-turn hit in Scene ON is a shape-A body (ROM rows)", () => {
  const FAKE_OUT_ON: ReadonlyArray<readonly [string, number, number, number]> = [
    ["fsl1-fo-pl-s1-on", 124482551, 153, 247], // player Fake Out, foe Harden
    ["fsl1-fo-fo-s1-on", 124482551, 157, 249], // the foe's Fake Out (the player is slower)
    ["fsl1-fo-sand-s1-on", 124482551, 153, 245], // the foe answers with Sandstorm
  ];
  for (const [lab, seed, se13, flinch] of FAKE_OUT_ON) {
    it(`${lab}: hit SE 13 at ${se13}, flinch print ${flinch}`, () => {
      const { se, prints } = run(lab, seed, "on");
      expect(se[13]![0]).toBe(se13);
      expect(prints.filter((f) => f > 100 && f < 400)).toContain(flinch);
    }, 240000);
  }
});
