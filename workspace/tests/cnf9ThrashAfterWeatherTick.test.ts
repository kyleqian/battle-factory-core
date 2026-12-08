// cnf9 (rule 1): ThrashConfuses' SE gate right after the turn's weather tick (RAIN_CONTINUES / SUN_CONTINUES general-animation) is the tick's own rows, not rcp2's hit-tail 8.
// ROM labs cnf9-wfo-{1,3}-on (rain), cnf9-wfs-1-on (sun): foe Thrash second, SE 176 minus the weather SE = 125 (rain) / 145 (sun) rows; T2M s6261 d4 (+3), s7921 d15 (+4).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

type Row = { type: string; animation?: string; start: number; seGate: number };

function weatherThenThrashAnimation(name: string): { weather: Row; confusion: Row } | null {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on", true);
  const rows: Row[] = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const command = res?.lifecycle?.phase === "presenting" ? res.segments[res.segmentIndex]?.commands[res.commandIndex] : undefined;
    const key = command === undefined ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key === last) continue;
    last = key;
    if (command === undefined) continue;
    rows.push({ type: command.type, animation: command.animation, start: state.frame, seGate: command.timing?.seGateFrames ?? 0 });
    const n = rows.length;
    if (n >= 2 && rows[n - 1]!.type === "status-animation" && rows[n - 1]!.animation === "CONFUSION" && rows[n - 2]!.type === "general-animation") {
      return { weather: rows[n - 2]!, confusion: rows[n - 1]! };
    }
  }
  return null;
}

const cases = [
  ["cnf9-wfo-1-on", "RAIN_CONTINUES", 5, 122],
  ["cnf9-wfo-3-on", "RAIN_CONTINUES", 5, 122],
  ["cnf9-wfs-1-on", "SUN_CONTINUES", 0, 162],
] as const;

describe("cnf9: ThrashConfuses after a weather tick (Scene ON)", () => {
  for (const [lab, animation, seGate, startDelta] of cases) {
    it(`${lab}: ${animation} tick, confusion animation ${startDelta} rows later with SE gate ${seGate}`, { timeout: 180_000 }, () => {
      const pair = weatherThenThrashAnimation(lab);
      expect(pair?.weather.animation).toBe(animation);
      expect(pair!.confusion.start - pair!.weather.start).toBe(startDelta);
      expect(pair!.confusion.seGate).toBe(seGate);
    });
  }
});
