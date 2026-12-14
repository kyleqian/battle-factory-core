// tbd5 (Scene ON and OFF): the animation-less Leftovers print of a Dive-hidden foe after the player's Earthquake misses it (docs/tbd1-trap-residual-after-charge.md "tbd5"). ROM lab tbd5-lefty-psn-s1-on (fcs7 t13611 b3): miss print -> heal print 100 rows.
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

describe("tbd5: hidden holder's Leftovers print after Earthquake's own miss", () => {
  it("tbd5-lefty-psn-s1-on: Earthquake miss print -> Leftovers print is the ROM's 100 rows", { timeout: 240_000 }, () => {
    const rows = messageStarts("tbd5-lefty-psn-s1-on", "on");
    const heals = rows.map((row, i) => (/restored/.test(row.text) ? i : -1)).filter((i) => i > 0);
    const heal = heals[heals.length - 1]!;
    expect(rows[heal - 1]!.text).toMatch(/avoided|missed/i);
    expect(rows[heal]!.start - rows[heal - 1]!.start).toBe(100);
  });

  it("tbd5-lefty-psn-s1-off: Earthquake miss print -> Leftovers print is the ROM's 133 rows", { timeout: 240_000 }, () => {
    const rows = messageStarts("tbd5-lefty-psn-s1-off", "off");
    const heals = rows.map((row, i) => (/restored/.test(row.text) ? i : -1)).filter((i) => i > 0);
    const heal = heals[heals.length - 1]!;
    expect(rows[heal - 1]!.text).toMatch(/avoided|missed/i);
    expect(rows[heal]!.start - rows[heal - 1]!.start).toBe(133);
  });
});

describe("tbd5: Dive charge print after a foe's Rest + Chesto Berry cure (Scene OFF)", () => {
  it("tbd4-rest-dive-off: berry message -> the charge print is the ROM's 174 rows", { timeout: 240_000 }, () => {
    const rows = messageStarts("tbd4-rest-dive-off", "off");
    const berry = rows.findIndex((row) => /Chesto|woke|cured/i.test(row.text));
    expect(berry).toBeGreaterThan(0);
    expect(rows[berry + 1]!.text).toMatch(/hid/i);
    expect(rows[berry + 1]!.start - rows[berry]!.start).toBe(174);
  });
});

describe("tbd5: the poison tick print behind an Ingrain heal", () => {
  for (const scene of ["on", "off"] as const) {
    it(`tbd5-ingrain-psn-s1-${scene}: Ingrain heal print -> poison tick print is the ROM's 124 rows`, { timeout: 240_000 }, () => {
      const rows = messageStarts(`tbd5-ingrain-psn-s1-${scene}`, scene);
      const heal = rows.map((row, i) => (/nutrients/i.test(row.text) ? i : -1)).filter((i) => i >= 0).pop()!;
      expect(rows[heal + 1]!.text).toMatch(/hurt by poison/i);
      expect(rows[heal + 1]!.start - rows[heal]!.start).toBe(124);
    });
  }
});
