// tbd3 (Scene ON): the poison / burn tick after the player's Dig / Fly charge print. ROM labs tbd2-{psn,brn,pp}-{dig,fly}-on: charge print -> tick print, and tick print -> the next turn's first print (docs/tbd1-trap-residual-after-charge.md "tbd3").
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

/** Start frames of the non-empty message commands, in order. */
function messageStarts(name: string, scene: "on" | "off"): { text: string; start: number; lead: number }[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), 1, scene, true);
  const rows: { text: string; start: number; lead: number }[] = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const command = res?.lifecycle?.phase === "presenting" ? res.segments[res.segmentIndex]?.commands[res.commandIndex] : undefined;
    const key = command === undefined ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key !== last) {
      last = key;
      if (command?.type === "message" && command.lines.some((line: string) => line.trim() !== "")) rows.push({ text: command.lines.join(" "), start: state.frame, lead: command.leadFrames ?? 0 });
    }
    if (rows.length >= 40) break;
  }
  return rows;
}

/** [charge print -> tick print, tick print -> the next print] start-frame gaps; the charge print is the Dig / Fly line, the tick the first "hurt by" after it. */
function gaps(name: string, scene: "on" | "off"): [number, number] {
  const rows = messageStarts(name, scene);
  const charge = rows.findIndex((row) => /dug a hole|flew up high/.test(row.text));
  const tickAt = rows.findIndex((row, i) => i > charge && /hurt by/.test(row.text));
  return [rows[tickAt]!.start - rows[charge]!.start, rows[tickAt + 1]!.start - rows[tickAt]!.start];
}

// [lab, ROM charge print -> tick print, ROM tick print -> next print] glyph-row gaps; the charge message command starts CHARGE_PRINT_LEAD frames before its glyph row, the tick / next ones on it
const CHARGE_PRINT_LEAD = 8;
// Fly's opener is execution 7 (Dig 10): its after-action lead is 3 frames shorter, the glyph row 3 earlier (ROM tbd1-bind-fly-on Bind print -> charge print 181, was 184)
const FLY_CHARGE_PRINT_LEAD = 5;
const CASES: [string, number, number][] = [
  ["psn-dig", 96, 117],
  ["psn-fly", 97, 121],
  ["brn-dig", 96, 124],
  ["brn-fly", 97, 132],
  ["pp-dig", 96, 121],
];

describe("tbd3: poison / burn tick after the player's Dig / Fly charge print (Scene ON)", () => {
  for (const [lab, chargeToTick, tickToNext] of CASES) {
    it(`tbd2-${lab}-on: charge -> tick ${chargeToTick}, tick -> next ${tickToNext}`, { timeout: 180_000 }, () => {
      expect(gaps(`tbd2-${lab}-on`, "on")).toEqual([chargeToTick + (lab.endsWith("fly") ? FLY_CHARGE_PRINT_LEAD : CHARGE_PRINT_LEAD), tickToNext]);
    });
  }
  it("control tbd2-psn-sb-on (Solar Beam charge): charge -> tick 103 unchanged", { timeout: 180_000 }, () => {
    const rows = messageStarts("tbd2-psn-sb-on", "on");
    const charge = rows.findIndex((row) => /took in sunlight/.test(row.text));
    const tickAt = rows.findIndex((row, i) => i > charge && /hurt by/.test(row.text));
    // dgh3: a first-action charge print's lead (the box rows after the body) precedes its glyph, so the gap is glyph to glyph.
    expect(rows[tickAt]!.start - (rows[charge]!.start + rows[charge]!.lead)).toBe(103);
  });
});
