// spk1 (ISSUES #219, T2S s6683 d6): a faint replacement that takes Spikes damage and then runs Intimidate. ROM labs spk1-foe-spikes-intimidate-{on,off} (the foe's replacement) and
// spk1-plr-spikes-intimidate-off (the player's): BattleScript_SpikesOnFaintedBattler (hp) -> BattleScript_PrintHurtBySpikes -> IntimidateActivates after PauseIntimidateActivates's 32 rows.
// ROM frames = labCompare.sh ROM rows (frame k = the lab's k-th advance = engine state.frame k).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

type Engine = ReturnType<typeof createInitialState>;
const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as { labBackedStage: (file: string, state: Engine, seed: number | undefined, scene: "on" | "off", flag: boolean) => Engine };

function seFrames(lab: string, scene: "on" | "off", ids: number[], seed?: number): Array<[number, number]> {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number }> } };
  const state0 = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), seed, scene, true);
  let state: Engine = state0;
  const total = request.trace.segments.reduce((n, s) => n + s.frames, 0);
  const rows: Array<[number, number]> = [];
  for (const advance of traceAdvances(request.trace.segments as never)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.frame !== null && e.id !== null && ids.includes(e.id)) rows.push([e.frame, e.id]);
  }
  return rows;
}

describe("Spikes faint replacement into Intimidate (spk1)", () => {
  // [lab, scene, ROM rows: the send-in SE 15, then the Intimidate stat-down SE 245]
  const labs: Array<[string, "on" | "off", Array<[number, number]>]> = [
    ["spk1-foe-spikes-intimidate-on", "on", [[1671, 15], [1945, 245]]],
    ["spk1-foe-spikes-intimidate-off", "off", [[1671, 15], [1924, 245]]],
    ["spk1-plr-spikes-intimidate-off", "off", [[4224, 15], [4473, 245]]],
  ];
  for (const [lab, scene, rom] of labs) {
    it(`${lab}: SE 245 is on the ROM row after the Spikes print and the 32-row Intimidate pause`, { timeout: 180_000 }, () => {
      const rows = seFrames(lab, scene, [245]);
      const se245 = rows.filter(([, id]) => id === 245);
      expect(se245.map(([frame]) => frame)).toEqual([rom[1]![0]]);
    });
  }
});

// spk1 lead 2 (the spk1-se-* control labs' damage roll matches the ROM with engine seed 0, labCompare --match-damage) (ISSUES #219, T2S s237 d16): an Endure-d / super effective hit on a Speed Boost holder. ROM labs spk1-endure-{plr,opp}-ninjask-{on,off} and spk1-se-plr-ninjask-{on,off}: the Endure print
// (BattleScript_EnduredMsg+0x3) follows the hp bar by the print's setup rows, the effectiveness print follows the Endure wait + 3, and SE 239 (SpeedBoostActivates+0x7) is 101 rows after that print.
describe("Endure / super effective hit -> Speed Boost (spk1)", () => {
  const labs: Array<[string, "on" | "off", number]> = [
    ["spk1-endure-plr-ninjask-on", "on", 745],
    ["spk1-endure-opp-ninjask-on", "on", 753],
    ["spk1-se-plr-ninjask-on", "on", 588],
    ["spk1-endure-plr-ninjask-off", "off", 635],
    ["spk1-endure-opp-ninjask-off", "off", 643],
    ["spk1-se-plr-ninjask-off", "off", 498],
  ];
  for (const [lab, scene, rom] of labs) {
    it(`${lab}: SE 239 is on the ROM row`, { timeout: 180_000 }, () => {
      expect(seFrames(lab, scene, [239], lab.startsWith("spk1-se-") ? 0 : undefined).filter(([, id]) => id === 239).map(([frame]) => frame).slice(-1)).toEqual([rom]);
    });
  }
});
