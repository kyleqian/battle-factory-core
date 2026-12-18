// dre1 (docs/dre1-dream-eater-heal-lead.md): BattleScript_DreamEaterWorked's attacker `healthbarupdate; datahpupdate` is not DRAIN_PC, so it kept the 28-row floor and the "dreams were eaten" print
// (+0x3b) was +16 / +17 rows late on a full-hp user (ROM labs dre1-pnfl-on / dre1-psfl-on / -off). With HP_DREAM_EATER_LEAD_ROWS = 4 the print is -3 (ON) / -2 (OFF) from the ROM (pin1 closed the crit-message gap: the crit print holds 2 rows more).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";
import type { BattleResolutionPresentationCommand } from "../src/engine/battleResolutionPresentation.ts";

type Engine = ReturnType<typeof createInitialState>;
const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as { labBackedStage: (file: string, state: Engine, rngSeed?: number, scene?: "on" | "off", romTrainer?: boolean) => Engine };

function commandsOf(lab: string, scene: "on" | "off", _seed?: number): BattleResolutionPresentationCommand[] {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number }> } };
  let state: Engine = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
  const total = request.trace.segments.reduce((n, s) => n + s.frames, 0);
  const all: BattleResolutionPresentationCommand[] = [];
  const seen = new Set<string>();
  for (const advance of traceAdvances(request.trace.segments as never)) {
    if (advance.frame > total) break;
    state = tick(state, advance.buttons);
    for (const segment of state.factoryRoundBattleOrchestrator?.battleResolutionPresentation?.segments ?? []) {
      for (const command of segment.commands) {
        const key = `${command.type}:${"eventSequence" in command ? command.eventSequence : ""}`;
        if (!seen.has(key)) { seen.add(key); all.push(command); }
      }
    }
  }
  return all;
}

describe("Dream Eater heal bar lead (dre1)", () => {
  for (const [lab, scene] of [["dre1-psfl-on", "on"], ["dre1-psfl-off", "off"]] as const) {
    it(`${lab}: the heal bar follows its message hold by the drain shape's 4 rows, not the 28-row floor`, { timeout: 180_000 }, () => {
      const commands = commandsOf(lab, scene);
      const heal = commands.map((c) => c.type).lastIndexOf("hp");
      expect(commands[heal - 1]).toMatchObject({ type: "message", timing: { holdFrames: 68 } });
      expect(commands[heal]).toMatchObject({ type: "hp", timing: { minimumFrames: 0, tailFrames: 4 } });
    });
  }
  // pin1: the crit print's wait ends 2 rows later (resultmessage + its waitmessage rows): ROM crit -> SE 81 rows / crit first glyph -> heal bar 84 (labs dre1-p{s,n}fl-{on,off} at ENGINE_RNG_SEED 2, labCompare --match-damage: the ROM lab's crit).
  for (const [lab, scene, critHold, resultHold] of [["dre1-psfl-on", "on", 66, 68], ["dre1-psfl-off", "off", 66, 68], ["dre1-pnfl-on", "on", 70, null], ["dre1-pnfl-off", "off", 70, null]] as const) {
    it(`${lab}: the crit print holds ${critHold} rows`, { timeout: 180_000 }, () => {
      const commands = commandsOf(lab, scene, 2);
      const heal = commands.map((c) => c.type).lastIndexOf("hp");
      if (resultHold === null) expect(commands[heal - 1]).toMatchObject({ type: "message", timing: { holdFrames: critHold } });
      else {
        expect(commands[heal - 2]).toMatchObject({ type: "message", timing: { holdFrames: critHold } });
        expect(commands[heal - 1]).toMatchObject({ type: "message", timing: { holdFrames: resultHold } });
      }
    });
  }
});
