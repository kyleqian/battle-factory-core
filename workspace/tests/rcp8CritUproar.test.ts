// rcp8 (ROM labs rcp8-uproar-{on,off}-s5 / -s7 / -s9, matched damage ENGINE_RNG_SEED 211 / 69 / 69; T2L 1364 d16 "Uproar's hit -5"): a crit hit's print reaches `BattleScript_MoveEffectUproar`'s print 83 rows later
// (the same hand-off as Knock Off; the engine had 79), so the Uproar print and every row after it ran -5. The remaining -1 is the non-crit Uproar offset (rcp8-uproar-*-s12).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { critMessageBeforeUproarSecondary } from "../src/engine/battleResolutionPresentation.ts";
import { loadBattleScriptProgram } from "../src/engine/battleScriptProgram.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function commandRows(name: string, scene: "on" | "off", seed: number): Array<{ type: string; start: number }> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), seed, scene, true);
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
const events = (rows: Row[]) => rows.map(([kind, sourceLabel, extra], sequence) => ({ sequence, payload: { kind, ...extra }, provenance: { sourceLabel, instructionExecution: sequence } })) as any[];
const HIT = "BattleScript_HitFromAtkAnimation";
const crit: Row = ["message", HIT, { messageId: "STRINGID_CRITICALHIT" }];

describe("rcp8: crit print -> BattleScript_MoveEffectUproar", () => {
  it.each([["rcp8-uproar-on-s5", "on", 3754135867], ["rcp8-uproar-off-s5", "off", 3754135867], ["rcp8-uproar-on-s7", "on", 4031546523], ["rcp8-uproar-off-s9", "off", 4031546523]] as const)("%s: crit print -> the Uproar print is 83 rows", (name, scene, seed) => {
    const rows = commandRows(name, scene, seed);
    const at = rows.findIndex((row, index) => row.type === "message" && rows[index - 1]?.type === "hp");
    expect(at).toBeGreaterThan(0);
    expect(rows[at + 1]!.start - rows[at]!.start).toBe(83);
  });
  it("matches a crit print followed by the Uproar secondary print only", () => {
    const pc = loadBattleScriptProgram().labelEntries["BattleScript_MoveEffectUproar"]!.programCounter;
    const uproar = ["message", "BattleScript_MoveEffectUproar", { messageId: "STRINGID_PKMNCAUSEDUPROAR" }] as Row;
    const withPc = (rows: Row[]) => events(rows).map((event: any) => (event.provenance.sourceLabel === "BattleScript_MoveEffectUproar" ? { ...event, provenance: { ...event.provenance, programCounter: pc } } : event)) as never;
    expect(critMessageBeforeUproarSecondary(withPc([crit, uproar]), 0)).toBe(true);
    expect(critMessageBeforeUproarSecondary(withPc([crit, ["hp-change", HIT], uproar]), 0)).toBe(true);
    expect(critMessageBeforeUproarSecondary(withPc([crit, ["message", HIT, { messageId: "STRINGID_SUPEREFFECTIVE" }], uproar]), 0)).toBe(false);
    expect(critMessageBeforeUproarSecondary(withPc([crit, ["message", "BattleScript_DoRecoil", { messageId: "STRINGID_PKMNHITWITHRECOIL" }]]), 0)).toBe(false);
    expect(critMessageBeforeUproarSecondary(withPc([["message", "BattleScript_DoMultiHit", { messageId: "STRINGID_CRITICALHIT" }], uproar]), 0)).toBe(false);
  });
});
