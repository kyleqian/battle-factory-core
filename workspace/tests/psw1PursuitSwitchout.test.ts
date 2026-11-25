// psw1 (docs/psw1-pursuit-switchout.md): Pursuit on a switching player. The player switches RATTATA -> BLASTOISE while DELIBIRD (four Pursuit
// moves) holds the turn. Source order (BattleScript_ActionSwitch -> PursuitDmgOnSwitchOut -> DoSwitchOut): "RATTATA, that's enough! Come back!"
// (+33 row pause), the interception body (Pursuit animTurn 1), hit, hp, THEN the recall (return-to-ball), party summary, "Go! BLASTOISE!".
// The kernel event order is the ROM's; this pins the presentation commands, the live body wiring and the damage against the no-switch control.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import {
  PURSUIT_INTERCEPT_RECALL_LEAD_ROWS,
  nextResolutionFadeTick,
  pursuitInterceptionSpan,
} from "../src/engine/battleResolutionPresentation.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off") => any;
};

// The engine's kernel RNG stream is not the ROM's (tests/issue135PursuitSwitchReceipt.test.ts); these seeds make the 85..100% roll match the ROM lab.
const SEEDS = { switch: 356, stay: 3 } as const;

function firstResolution(name: string, scene: "on" | "off", seed: number) {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), seed, scene);
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    if (res !== null && res !== undefined) return res;
  }
  throw new Error(`${name}: no resolution`);
}

const eventLine = (e: any) => `${e.provenance?.opcodeName ?? e.payload.kind}@${e.provenance?.sourceLabel ?? ""}`;

describe.each(["on", "off"] as const)("psw1 Pursuit on a switching player, Scene %s", (scene) => {
  const res = firstResolution(`psw1-pursuit-switch-${scene}`, scene, SEEDS.switch);
  const events = res.segments[0]!.events as readonly any[];
  const commands = res.segments[0]!.commands as readonly any[];

  it("keeps the ROM event order: withdraw line, Pursuit body, hp, recall, summary, Go!", () => {
    const labels = events.map(eventLine);
    const at = (needle: string) => labels.findIndex((l) => l.startsWith(needle));
    expect(events[0].sequence).toBe(-2);
    expect(labels[0]).toBe("B_SCR_OP_PRINTSTRING@BattleScript_ActionSwitch");
    const hp = at("B_SCR_OP_DATAHPUPDATE@BattleScript_PursuitDmgOnSwitchOut");
    const recall = at("B_SCR_OP_RETURNATKTOBALL");
    const summary = at("B_SCR_OP_DRAWPARTYSTATUSSUMMARY@BattleScript_DoSwitchOut");
    expect(hp).toBeGreaterThan(0);
    expect(recall).toBe(hp + 1);
    expect(summary).toBe(recall + 1);
    expect(at("B_SCR_OP_ATTACKANIMATION@BattleScript_PursuitDmgOnSwitchOut")).toBeLessThan(recall);
  });

  it("plays the interception damage (seed 356: 105 -> 61) with the animTurn 1 body", () => {
    const hp = events.find((e) => e.payload.kind === "hp-change" && e.payload.battler === 0);
    expect([hp.payload.from, hp.payload.to]).toEqual([105, 61]);
    if (scene === "on") {
      const body = commands.find((c) => c.type === "move-animation");
      expect(body.animation.moveId).toBe(228);
      expect(body.animation.turn & 1).toBe(1);
    }
  });

  it("holds the withdraw line 33 rows longer and starts the recall 17 rows into its command", () => {
    expect(commands[0]).toMatchObject({ type: "message", eventSequence: -2, timing: { minimumFrames: 24, holdFrames: 42 } });
    const types = commands.map((c) => c.type);
    const out = types.indexOf("switch-out");
    expect(types.slice(0, out)).toEqual(["message", "message", "move-animation", "hit-animation", "hp"]);
    expect(commands[out].leadFrames).toBe(PURSUIT_INTERCEPT_RECALL_LEAD_ROWS);
    expect(commands[out].timing.minimumFrames).toBe(48);
    expect(types.slice(out)).toEqual(["switch-out", "sprite-visibility", "party-summary", "message", "party-summary", "switch-in", "turn-end"]);
    // The foe's action was consumed, so the turn ends at the send-in: the turn-end block is the generic one minus 5 rows (ROM box clear / prompt).
    expect(commands.at(-1).timing.minimumFrames).toBe(8 - 5);
  });

  it("gates the recall ball-fade clock until the recall starts", () => {
    const span = pursuitInterceptionSpan(res);
    expect(span).toEqual({ returned: 0, recalled: 5 });
    const at = (commandIndex: number, phaseElapsed: number, prev: number) =>
      nextResolutionFadeTick({ ...res, commandIndex: prev, fadeTick: 100 }, commandIndex, phaseElapsed);
    expect(at(1, 0, 0)).toBe(101 - 33);
    expect(at(3, 4, 3)).toBe(100);
    expect(at(5, PURSUIT_INTERCEPT_RECALL_LEAD_ROWS - 1, 5)).toBe(100);
    expect(at(5, PURSUIT_INTERCEPT_RECALL_LEAD_ROWS, 5)).toBe(101);
    expect(at(6, 0, 5)).toBe(101);
    expect(at(0, 3, 0)).toBe(101);
  });

  it("the no-switch control has no interception span, no withdraw line and the damage roll of its seed", () => {
    const control = firstResolution(`psw1-pursuit-stay-${scene}`, scene, SEEDS.stay);
    const cEvents = control.segments[0]!.events as readonly any[];
    expect(pursuitInterceptionSpan(control)).toBeNull();
    expect(cEvents.some((e) => e.sequence === -2)).toBe(false);
    const hp = cEvents.find((e) => e.payload.kind === "hp-change" && e.payload.battler === 0);
    expect([hp.payload.from, hp.payload.to]).toEqual([105, 81]);
    if (scene === "on") {
      const body = control.segments[0]!.commands.find((c: any) => c.type === "move-animation") as any;
      expect(body.animation.turn & 1).toBe(0);
    }
  });
});
