// sdn2 (docs/aud251-s11-scoreboard-refresh.md "sdn2", ISSUES #219): sdn1's secondary stat-drop rule (BattleScript_StatDown+0x7 SE 245 -> +0xc print = 74 rows, STAT_DOWN_SECONDARY_PRINT_HOLD_ROWS) on ten more labs (Speed: Icy Wind, Rock Tomb, Mud Shot;
// Accuracy: Mud-Slap; Defense: Iron Tail, Crush Claw; SpDef: Crunch; SpAtk: Mist Ball; Attack: Aurora Beam; both sides of the hit). ROM SE -> glyph is 74 in every lab; the ENGINE_RNG_SEED is the --seek-damage --want-text fell seed (undefined = the default seed already matches).
// Engine rows are the ROM's plus the known first-mover +1 / -1 (the SE row, carried to the print and the turn end); the pin is SE -> print = 74 and the engine rows below (ROM rows in the comments).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, rngSeed: number | undefined, scene: "on" | "off", romTrainer?: boolean) => any;
};

function dropRows(name: string, seed: number | undefined, scene: "on" | "off"): { se: number | undefined; print: number | undefined; turnEnd: number | undefined } {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), seed, scene, true);
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  let se: number | undefined;
  let print: number | undefined;
  let turnEnd: number | undefined;
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total || turnEnd !== undefined) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id === 245 && se === undefined) se = e.frame ?? undefined;
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const cmd = res?.segments?.[res.segmentIndex]?.commands?.[res.commandIndex];
    const key = cmd === undefined || res.lifecycle?.phase !== "presenting" ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key !== last) {
      last = key;
      if (se !== undefined && print === undefined && cmd?.type === "message") print = state.frame;
      if (se !== undefined && turnEnd === undefined && cmd?.type === "turn-end") turnEnd = state.frame;
    }
  }
  return { se, print, turnEnd };
}

// [lab, engine seed, ON engine SE / print / turn end (ROM SE / glyph / MoveEnd+0), OFF engine SE / print / turn end (ROM)]
const LABS: [string, number | undefined, number[], number[]][] = [
  ["sdn2-iw-phit-s1-on", 43, [936, 1010, 1099], [482, 556, 645]], // ROM ON 935 / 1009 / 1098, OFF 482 / 556 / 645
  ["sdn2-iw-ohit-s1-on", 43, [936, 1010, 1095], [482, 556, 641]], // ROM ON 935 / 1009 / 1094, OFF 482 / 556 / 641
  ["sdn2-rt-phit-s1-on", undefined, [790, 864, 953], [449, 523, 612]], // ROM ON 789 / 863 / 952, OFF 449 / 523 / 612
  ["sdn2-ms-ohit-s1-on", 2, [567, 641, 730], [350, 424, 513]], // ROM ON 568 / 642 / 731, OFF 350 / 424 / 513
  ["sdn2-mshot-phit-s1-on", undefined, [673, 747, 837], [362, 436, 526]], // ROM ON 673 / 747 / 837, OFF 362 / 436 / 526
  ["sdn2-cc-phit-s4-on", 12, [587, 661, 752], [352, 426, 517]], // ROM ON 587 / 661 / 752, OFF 352 / 426 / 517
  ["sdn2-mb-phit-s4-on", 12, [851, 925, 1016], [471, 545, 636]], // ROM ON 850 / 924 / 1015, OFF 471 / 545 / 636
  ["sdn2-ab-phit-s1-on", 122, [882, 956, 1046], [499, 573, 663]], // ROM ON 880 / 954 / 1044, OFF 499 / 573 / 663
  ["sdn2-cr-phit-s1-on", 107, [663, 737, 828], [355, 429, 520]], // ROM ON 663 / 737 / 828, OFF 355 / 429 / 520
  ["sdn2-it-phit-s1-on", 43, [663, 737, 828], [362, 436, 527]], // ROM ON 663 / 737 / 828, OFF 362 / 436 / 527
];

describe("sdn2: a secondary stat drop's SE -> print is 74 rows (ROM StatDown+0x7 -> +0xc)", () => {
  for (const [name, seed, on, off] of LABS) {
    it(`${name}: Scene ON ${on.join(" / ")}`, () => {
      const r = dropRows(name, seed, "on");
      expect([r.se, r.print, r.turnEnd]).toEqual(on);
      expect(r.print! - r.se!).toBe(74);
    }, 90000);
    it(`${name}: Scene OFF ${off.join(" / ")}`, () => {
      const r = dropRows(name, seed, "off");
      expect([r.se, r.print, r.turnEnd]).toEqual(off);
      expect(r.print! - r.se!).toBe(74);
    }, 90000);
  }
});
