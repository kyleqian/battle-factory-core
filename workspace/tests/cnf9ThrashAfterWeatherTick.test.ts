// cnf9 (rules 1 and 2): rule 2 = a decision window that starts at the forced send-in (the faint is the previous window's) drops the hit-tail 8 as cnf5's in-window faint does; labs cnf9-snd-{3,4}-on (SE 176 ROM 2277 = engine 2277; +8 without it; T2M s4963 d16 +9).
// cnf10: the send-out counts only when it is the event right before the animation; T2G s7177 d17 (a Wish end-turn print between the send-in and ThrashConfuses) keeps the 8 (SE 176 -6 without it).
// Rule 1: ThrashConfuses' SE gate right after the turn's weather tick (RAIN_CONTINUES / SUN_CONTINUES general-animation) is the tick's own rows, not rcp2's hit-tail 8.
// ROM labs cnf9-wfo-{1,3}-on (rain), cnf9-wfs-1-on (sun): foe Thrash second, SE 176 minus the weather SE = 125 (rain) / 145 (sun) rows; T2M s6261 d4 (+3), s7921 d15 (+4).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";
import { thrashConfusesAfterFaint } from "../src/engine/battleResolutionPresentation.ts";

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

describe("cnf9: ThrashConfuses behind a forced send-in that opens the decision window (Scene ON)", () => {
  for (const lab of ["cnf9-snd-3-on", "cnf9-snd-4-on"]) {
    it(`${lab}: the confusion animation has no SE gate and no hit of this window precedes it`, { timeout: 180_000 }, () => {
      const data = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8"));
      let state = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on", true);
      let found: { hpBefore: boolean; seGate: number } | null = null;
      for (const advance of traceAdvances(data.trace.segments)) {
        state = tick(state, advance.buttons);
        const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
        const segment = res?.lifecycle?.phase === "presenting" ? res.segments[res.segmentIndex] : undefined;
        const command = segment?.commands[res.commandIndex];
        if (command?.type === "status-animation" && command.animation === "CONFUSION") {
          found = { hpBefore: segment.commands.slice(0, res.commandIndex).some((c: { type: string }) => c.type === "hp"), seGate: command.timing?.seGateFrames ?? 0 };
          break;
        }
      }
      expect(found).toEqual({ hpBefore: false, seGate: 0 });
    });
  }
});

// Event shapes of the corpus windows (payload kind, script label), read from the engine's semantic events.
const event = (kind: string, sourceLabel: string) => ({ payload: { kind }, provenance: { sourceLabel } });
const SEND_OUT = ["draw-party-status-summary", "switch", "message", "hide-party-status-summary", "switch-in-animation"].map((kind) => event(kind, "BattleScript_FaintedMonSendOutNew"));
const THRASH = event("status-animation", "BattleScript_ThrashConfuses");

describe("cnf10: the forced send-in counts as the faint only right before ThrashConfuses", () => {
  it("T2M s4963 d16: send-in, then ThrashConfuses -> no hit-tail 8", () => {
    const events = [...SEND_OUT, THRASH];
    expect(thrashConfusesAfterFaint(events as never, events.length - 1)).toBe(true);
  });
  it("T2G s7177 d17: send-in, the field's Wish (BattleScript_WishButFullHp prints), then ThrashConfuses -> keeps the hit-tail 8", () => {
    const events = [...SEND_OUT, event("message", "BattleScript_WishButFullHp"), event("message", "BattleScript_WishButFullHp"), THRASH];
    expect(thrashConfusesAfterFaint(events as never, events.length - 1)).toBe(false);
  });
});
