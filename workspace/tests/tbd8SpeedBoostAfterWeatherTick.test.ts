// tbd8 (docs/tbd1-trap-residual-after-charge.md "tbd8"): the Speed Boost print right after the battler's own sandstorm tick ("X is buffeted by the sandstorm! | X's Speed Boost raised its Speed!").
// ROM labs tbd8-sd-*: buffeted print -> Speed Boost print is 251 rows in both scenes whatever the bar (hit SE wait in PlayerHandleBattleAnimation); the engine's bar-dependent sum was 23..33 rows short.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function messageStarts(name: string, scene: "on" | "off", seed: number): { text: string; start: number }[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), seed, scene, true);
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
    if (rows.length >= 80) break;
  }
  return rows;
}



function gaps(name: string, scene: "on" | "off", seed = 1): number[] {
  const rows = messageStarts(name, scene, seed);
  const out: number[] = [];
  rows.forEach((row, i) => {
    if (i > 0 && /Speed Boost/i.test(row.text) && /buffeted/i.test(rows[i - 1]!.text)) out.push(row.start - rows[i - 1]!.start);
  });
  return out;
}

describe("tbd8: Speed Boost print behind the battler's own sandstorm tick", () => {
  // The foe's tick prints 4 rows earlier relative to its hit animation (ROM 255 instead of 251); both are 153 rows from the hit animation start to the Speed Boost print.
  it.each([
    ["tbd8-sd-dig-s1", "off", 251],
    ["tbd8-sd-splash-s1", "off", 251],
    ["tbd8-sd-slow-s1", "off", 251],
    ["tbd8-sd-splash-l10-s1", "off", 251],
    ["tbd8-sd-splash-l80-s1", "off", 251],
    ["tbd8-sd-foe-s1", "off", 255],
    ["tbd8-sd-foeslow-s1", "off", 255],
    ["tbd8-sd-dig-s1", "on", 251],
    ["tbd8-sd-splash-s1", "on", 251],
    ["tbd8-sd-slow-s1", "on", 251],
    ["tbd8-sd-splash-l35-s1", "on", 251],
    ["tbd8-sd-splash-l60-s1", "on", 251],
    ["tbd8-sd-foe-s1", "on", 255],
  ] as const)("%s-%s: buffeted print -> Speed Boost print is %i rows every turn", { timeout: 240_000 }, (name, scene, rows) => {
    const g = gaps(`${name}-${scene}`, scene);
    expect(g.length).toBeGreaterThan(0);
    expect(new Set(g)).toEqual(new Set([rows]));
  });
});

// tbd8 (b): the turn that ends on the Speed Boost print after a Splash / a charge turn's first print hands over to the next turn 5 (OFF) / 6 (ON) rows sooner than the generic 8-row turn end
// (ROM labs tbd8-pv-* / tbd8-pu-*, 2- / 4-frame A pulses so the next turn starts the row the menu is ready: Speed Boost print -> the next turn's first print).
function tails(name: string, scene: "on" | "off"): number[] {
  const rows = messageStarts(name, scene, 1);
  const out: number[] = [];
  rows.forEach((row, i) => {
    if (/Speed Boost/i.test(row.text) && i + 1 < rows.length && !/Speed Boost/i.test(rows[i + 1]!.text)) out.push(rows[i + 1]!.start - row.start);
  });
  return out;
}

describe("tbd8 (b): the Speed Boost print's turn-end handoff after a Splash / charge head", () => {
  // [lab, scene, ROM gap per turn]: the engine's gap is the ROM's + 0 .. 2 (it was +5 / +6 and +6 on the Dig charge turn)
  it.each([
    ["tbd8-pv-splash-s1", "off", [125, 125, 125]],
    ["tbd8-pv-slow-s1", "off", [125, 125, 125]],
    ["tbd8-pv-foe-s1", "off", [129, 129, 129]],
    ["tbd8-pu-splash-s1", "off", [129, 129, 129]],
    ["tbd8-pu-dig-s1", "off", [128, 133, 128]],
    ["tbd8-pv-splash-s1", "on", [125, 125]],
    ["tbd8-pv-foeslow-s1", "on", [129, 129]],
    ["tbd8-pu-dig-s1", "on", [128, 132]],
  ] as const)("%s-%s: Speed Boost print -> next turn's first print", { timeout: 240_000 }, (name, scene, rom) => {
    const gaps = tails(`${name}-${scene}`, scene).slice(0, rom.length);
    expect(gaps.length).toBe(rom.length);
    gaps.forEach((gap, i) => {
      expect(gap - rom[i]!).toBeGreaterThanOrEqual(0);
      expect(gap - rom[i]!).toBeLessThanOrEqual(2);
    });
  });
});
