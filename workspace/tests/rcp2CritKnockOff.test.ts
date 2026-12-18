// rcp2 (ROM labs rcp2-ko-{on,off}-s7, matched damage ENGINE_RNG_SEED 69; T2W s2299 d10 "Facade -4" ON + OFF): a crit hit's `critmessage; waitmessage LONG; resultmessage; waitmessage; seteffectwithchance` reaches
// `BattleScript_KnockedOff` 83 rows after the crit glyph (the engine had 79), so the knocked-off print and the next action ran -4. The Facade user was not statused (toxic / wisp / twave Facade labs are exact).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { critMessageBeforeKnockOff } from "../src/engine/battleResolutionPresentation.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function commandRows(name: string, scene: "on" | "off", _seed: number): Array<{ type: string; start: number }> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
  const rows: Array<{ type: string; start: number }> = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const command = res?.lifecycle?.phase === "presenting" ? res.segments[res.segmentIndex]?.commands[res.commandIndex] : undefined;
    const key = command === undefined ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key === last) continue;
    last = key;
    if (command !== undefined) rows.push({ type: command.type, start: state.frame });
  }
  return rows;
}

type Row = [kind: string, label: string, extra?: Record<string, unknown>];
const events = (rows: Row[]) => rows.map(([kind, sourceLabel, extra], sequence) => ({ sequence, payload: { kind, ...extra }, provenance: { sourceLabel, instructionExecution: sequence } })) as never;
const HIT = "BattleScript_HitFromAtkAnimation";
const crit: Row = ["message", HIT, { messageId: "STRINGID_CRITICALHIT" }];

describe("rcp2: crit print -> BattleScript_KnockedOff", () => {
  it.each([["rcp2-ko-on-s7", "on"], ["rcp2-ko-off-s7", "off"]] as const)("%s: the crit print's command is followed by the knocked-off command 83 rows later (ROM 255 - 172)", (name, scene) => {
    const rows = commandRows(name, scene, 69);
    const at = rows.findIndex((row, index) => row.type === "message" && rows[index - 1]?.type === "hp");
    expect(at).toBeGreaterThan(0);
    expect(rows[at + 1]!.start - rows[at]!.start).toBe(83);
  });
  it("matches a crit print followed by the knock-off animation, not by a result message or another animation", () => {
    const knockoff: Row = ["animation", "BattleScript_KnockedOff", { animationId: "ITEM_KNOCKOFF", battler: 1 }];
    expect(critMessageBeforeKnockOff(events([crit, knockoff]), 0)).toBe(true);
    expect(critMessageBeforeKnockOff(events([crit, ["set-battler-pp-data", HIT], knockoff]), 0)).toBe(true);
    expect(critMessageBeforeKnockOff(events([crit, ["message", HIT, { messageId: "STRINGID_SUPEREFFECTIVE" }], knockoff]), 0)).toBe(false);
    expect(critMessageBeforeKnockOff(events([crit, ["animation", HIT, { animationId: "ITEM_STEAL", battler: 1 }]]), 0)).toBe(false);
    expect(critMessageBeforeKnockOff(events([["message", "BattleScript_DoMultiHit", { messageId: "STRINGID_CRITICALHIT" }], knockoff]), 0)).toBe(false);
  });
});
