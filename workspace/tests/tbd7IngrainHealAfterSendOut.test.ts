// tbd7 (docs/tbd1-trap-residual-after-charge.md "tbd7"): the Ingrain heal print right after a faint replacement's send-out ("X fainted! | Go for it, Y! | Foe Z absorbed nutrients with its roots!").
// ROM labs tbd7-faint-ingrain-atk-s10-off (the foe's Tackle KOs the player's Voltorb; engine seed 3721358681 reproduces the ROM's hp changes) and tbd7-faint-ingrain-s1-off (the player's Explosion; engine seed 23).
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
    if (rows.length >= 60) break;
  }
  return rows;
}

const lastHeal = (rows: { text: string; start: number }[]) => rows.filter((row) => /nutrients/i.test(row.text)).at(-1)!;

describe("tbd7: Ingrain heal print after a faint replacement's send-out (Scene OFF)", () => {
  it("tbd7-faint-ingrain-atk-s10-off: the heal print is ROM frame 4777 (4765 without the rule)", { timeout: 240_000 }, () => {
    const rows = messageStarts("tbd7-faint-ingrain-atk-s10-off", "off", 3721358681);
    expect(rows.some((row) => /fainted/i.test(row.text))).toBe(true);
    expect(lastHeal(rows).start).toBe(4777);
  });

  it("tbd7-faint-ingrain-s1-off: the heal print is ROM frame 2576 (2564 without the rule)", { timeout: 240_000 }, () => {
    expect(lastHeal(messageStarts("tbd7-faint-ingrain-s1-off", "off", 23)).start).toBe(2576);
  });

  it("control: the heal behind a damaging move keeps its place (the turn-2 heal of atk-s10, ROM 1558)", { timeout: 240_000 }, () => {
    const heals = messageStarts("tbd7-faint-ingrain-atk-s10-off", "off", 3721358681).filter((row) => /nutrients/i.test(row.text));
    expect(heals[0]!.start).toBe(1558);
  });
});

describe("tbd7: Ingrain heal print after a faint replacement's send-out (Scene ON)", () => {
  it("tbd7-faint-ingrain-atk-s10-on: the heal print is ROM frame 4945 (4953 without the rule)", { timeout: 240_000 }, () => {
    expect(lastHeal(messageStarts("tbd7-faint-ingrain-atk-s10-on", "on", 3721358681)).start).toBe(4945);
  });

  it("tbd7-faint-ingrain-s1-on: the heal print is ROM frame 2744 (ROM 2752 without the rule)", { timeout: 240_000 }, () => {
    expect(lastHeal(messageStarts("tbd7-faint-ingrain-s1-on", "on", 23)).start).toBe(2744);
  });

  it("control: the turn-2 heal of atk-s10-on keeps its place (ROM 1858)", { timeout: 240_000 }, () => {
    const heals = messageStarts("tbd7-faint-ingrain-atk-s10-on", "on", 3721358681).filter((row) => /nutrients/i.test(row.text));
    expect(heals[0]!.start).toBe(1858);
  });
});
