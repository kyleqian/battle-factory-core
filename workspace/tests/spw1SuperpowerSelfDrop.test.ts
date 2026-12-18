// spw1 (docs/aud251-s11-scoreboard-refresh.md "spw1", ISSUES #219): Superpower's self-drop is BattleScript_AtkDefDown (setbyte; playstatchangeanimation, SE 245 at +0xa; Attack print +0x2a; Defense print _TryDef+0x20),
// the same attacker self-drop shape as Overheat / Psycho Boost BattleScript_SAtkDown2 (fmh1). Before spw1 the engine's hit-hp tail and after-result lead ignored it (engine 8-9 rows early on a neutral hit, 2-4 rows early after a result print).
// Pinned: the engine's SE 245 / Attack print / Defense print / turn end rows on the Marill (neutral) and Snorlax (super effective, "after result") labs, both hit sides, both scenes (ROM rows in the comments).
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

function dropRows(name: string, seed: number | undefined, scene: "on" | "off"): number[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), seed, scene, true);
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  let se: number | undefined;
  const rows: number[] = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total || rows.length >= 4) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id === 245 && se === undefined) { se = e.frame ?? undefined; rows.push(se!); }
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const cmd = res?.segments?.[res.segmentIndex]?.commands?.[res.commandIndex];
    const key = cmd === undefined || res.lifecycle?.phase !== "presenting" ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key !== last) {
      last = key;
      if (se !== undefined && cmd?.type === "message" && rows.length < 3) rows.push(state.frame);
      if (se !== undefined && cmd?.type === "turn-end" && rows.length === 3) rows.push(state.frame);
    }
  }
  return rows;
}

// [lab, engine seed, ON engine SE / Attack print / Defense print / turn end, OFF engine rows]; ROM SE / Attack glyph / Defense glyph / second-mover MoveEnd+0 in the comments
// (the s2 labs repeat the s1 rows). Snorlax = after a "super effective" print (exact ON, OFF SE -1); Marill = neutral (ON SE +1, prints -1; OFF prints -1): the residuals are the Overheat labs' too, below the D4 +-2 noise.
const LABS: [string, number | undefined, number[], number[]][] = [
  ["spw1-snor-phit-s1-on", 13, [569, 647, 738, 1202], [351, 430, 521, 788]], // ROM ON 569 647 738 / 1200, OFF 352 430 521 / 786
  ["spw1-snor-ohit-s1-on", 2, [574, 652, 747, 1211], [356, 435, 530, 797]], // ROM ON 574 652 747 / 1209, OFF 357 435 530 / 795
  ["spw1-mar-phit-s1-on", 13, [437, 513, 604, 1067], [219, 296, 387, 653]], // ROM ON 436 514 605 / 1066, OFF 219 297 388 / 652
  ["spw1-mar-ohit-s1-on", 124482551, [434, 510, 605, 1068], [216, 293, 388, 654]], // ROM ON 433 511 606 / 1067, OFF 216 294 389 / 653
];

describe("spw1: Superpower's self-drop rows (BattleScript_AtkDefDown) follow the attacker self-drop rule", () => {
  for (const [name, seed, on, off] of LABS) {
    it(`${name}: Scene ON ${on.join(" / ")}`, () => {
      expect(dropRows(name, seed, "on")).toEqual(on);
    }, 90000);
    it(`${name}: Scene OFF ${off.join(" / ")}`, () => {
      expect(dropRows(name, seed, "off")).toEqual(off);
    }, 90000);
  }
});
