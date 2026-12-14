// tbd3b (Scene ON): the animation-less Leftovers print of a Dive-hidden holder behind a foe's poison tick (docs/tbd1-trap-residual-after-charge.md "tbd3b"). ROM labs tbd3b-dd-dive-psnfoe-bd-lefty-on (T2G s3356 d4: the heal print 12 rows late in the ROM) and the Gyarados L45 variant.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

/** First-glyph frames (command start + its print lead) of the non-empty message commands, in order. */
function messageStarts(name: string, scene: "on" | "off"): { text: string; start: number }[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), 1, scene, true);
  const rows: { text: string; start: number }[] = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const command = res?.lifecycle?.phase === "presenting" ? res.segments[res.segmentIndex]?.commands[res.commandIndex] : undefined;
    const key = command === undefined ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key !== last) {
      last = key;
      if (command?.type === "message" && command.lines.some((line: string) => line.trim() !== "")) rows.push({ text: command.lines.join(" "), start: state.frame + (command.leadFrames ?? 0) });
    }
    if (rows.length >= 40) break;
  }
  return rows;
}


describe("tbd3b: hidden holder's Leftovers print behind the foe's poison tick (Scene ON)", () => {
  for (const name of ["tbd3b-dd-dive-psnfoe-bd-lefty-on", "tbd3b-dd-dive-psnfoe-bd-lefty-l45-on"]) {
    it(`${name}: poison tick print -> Leftovers print is the ROM's 199 / 197 rows`, { timeout: 240_000 }, () => {
      const rows = messageStarts(name, "on");
      const charge = rows.findIndex((row) => /hid underwater/.test(row.text));
      const tickAt = rows.findIndex((row, i) => i > charge && /hurt by/.test(row.text));
      const healAt = rows.findIndex((row, i) => i > tickAt && /restored/.test(row.text));
      expect(rows[healAt]!.start - rows[tickAt]!.start).toBe(name.endsWith("l45-on") ? 197 : 199);
    });
  }
});
