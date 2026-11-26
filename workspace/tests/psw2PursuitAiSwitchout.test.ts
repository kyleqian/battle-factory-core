// psw2 (docs/psw2-pursuit-ai-switchout.md): the player's Pursuit on a switching AI. EXPLOUD (four Pursuit) holds turn 4 while the Factory AI
// switches REGISTEEL out. Source order (BattleScript_ActionSwitch -> PursuitDmgOnSwitchOut -> DoSwitchOut): the foe's withdraw line, the
// interception body (Pursuit animTurn 1), hit, hp, THEN the foe's recall, party summary, "sent out" and the send-in. The kernel event order is
// the ROM's; this pins the synthesized withdraw / recall placement, the AI-side presentation constants and the damage against the stay control.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { pursuitInterceptionSpan } from "../src/engine/battleResolutionPresentation.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off") => any;
};

// The engine's kernel RNG stream is not the ROM's; this seed makes the four Pursuit damage rolls match the ROM labs (-6, -7, -6, -12).
const SEED = 16;

function resolutions(name: string, scene: "on" | "off") {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), SEED, scene);
  const seen: any[] = [];
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    if (res !== null && res !== undefined && !seen.some((earlier) => earlier.segments[0].events === res.segments[0].events)) seen.push(res);
  }
  return seen;
}

const eventLine = (e: any) => `${e.provenance?.opcodeName ?? e.payload.kind}@${e.provenance?.sourceLabel ?? ""}`;
const hpChanges = (events: readonly any[]) => events.filter((e) => e.payload.kind === "hp-change" && e.payload.battler === 1).map((e) => [e.payload.from, e.payload.to]);

describe.each(["on", "off"] as const)("psw2 Pursuit on a switching AI, Scene %s", (scene) => {
  const all = resolutions(`psw2-pursuit-ai-switch-${scene}`, scene);
  const res = all[3]!;
  const events = res.segments[0]!.events as readonly any[];
  const commands = res.segments[0]!.commands as readonly any[];

  it("keeps the ROM event order: withdraw line, Pursuit body, hp, recall, summary, sent out", () => {
    expect(all).toHaveLength(4);
    const labels = events.map(eventLine);
    const at = (needle: string) => labels.findIndex((l) => l.startsWith(needle));
    expect(events[0].sequence).toBe(-4);
    expect(labels[0]).toBe("B_SCR_OP_PRINTSTRING@BattleScript_ActionSwitch");
    const hp = at("B_SCR_OP_DATAHPUPDATE@BattleScript_PursuitDmgOnSwitchOut");
    const recall = events.findIndex((e) => e.sequence === -3);
    const summary = at("B_SCR_OP_DRAWPARTYSTATUSSUMMARY@BattleScript_DoSwitchOut");
    expect(hp).toBeGreaterThan(0);
    expect(events[recall].provenance.opcodeName).toBe("B_SCR_OP_RETURNATKTOBALL");
    expect(recall).toBeGreaterThan(hp);
    expect(summary).toBe(recall + 1);
    expect(at("B_SCR_OP_ATTACKANIMATION@BattleScript_PursuitDmgOnSwitchOut")).toBeLessThan(recall);
    expect(pursuitInterceptionSpan(res)).toBeNull();
  });

  it("plays the interception damage (seed 16: 136 -> 124) with the animTurn 1 body", () => {
    expect(hpChanges(events)).toEqual([[136, 124]]);
    if (scene === "on") {
      const body = commands.find((c) => c.type === "move-animation");
      expect(body.animation.moveId).toBe(228);
      expect(body.animation.turn & 1).toBe(1);
    }
  });

  it("holds the withdraw line 33 rows longer, delays the recall to 12 rows into a 44-row command and ends 3 rows past the generic turn end", () => {
    expect(commands[0]).toMatchObject({ type: "message", eventSequence: -4, timing: { minimumFrames: 24, holdFrames: 42 } });
    const types = commands.map((c) => c.type);
    const out = types.indexOf("switch-out");
    expect(types.slice(0, out)).toEqual(["message", "message", "move-animation", "hit-animation", "hp", "message"]);
    expect(commands[out]).toMatchObject({ battler: 1, leadFrames: 12, timing: { minimumFrames: 44 } });
    expect(types.slice(out)).toEqual(["switch-out", "sprite-visibility", "party-summary", "message", "party-summary", "switch-in", "turn-end"]);
    expect(commands.at(-1).timing.minimumFrames).toBe(8 + 3);
    // The effectiveness print types 1 row later than the hp tail's generic row; the hold gives the row back so the recall keeps its place.
    expect(commands[out - 2].timing.tailFrames).toBe(6);
    expect(commands[out - 1].timing.holdFrames).toBe(63);
  });

  it("the stay control (no switch) has no withdraw line, no recall and the same damage rolls", () => {
    const control = resolutions(`psw2-pursuit-ai-stay-${scene}`, scene);
    const rolls = [[155, 149], [149, 142], [142, 136]].slice(0, scene === "on" ? 3 : 2);
    expect(control).toHaveLength(rolls.length);
    const cEvents = control[0]!.segments[0]!.events as readonly any[];
    expect(cEvents.some((e) => e.sequence === -4 || e.sequence === -3)).toBe(false);
    expect(cEvents.some((e) => e.provenance?.sourceLabel === "BattleScript_PursuitDmgOnSwitchOut")).toBe(false);
    expect(control.map((r) => hpChanges(r.segments[0]!.events as readonly any[])[0])).toEqual(rolls);
    if (scene === "on") {
      const body = control[0]!.segments[0]!.commands.find((c: any) => c.type === "move-animation") as any;
      expect(body.animation.turn & 1).toBe(0);
    }
  });
});
