// etk1 (a): a Truant loaf head (`BattleScript_MoveUsedLoafingAround`) opens the turn u - 2 rows late (u = its print's instructionExecution), the next action's Earthquake body runs the unprinted-head clock
// (Scene ON) and its hit SE the asl1 one-row lead. ROM labs etk1-tru-1 (foe Slaking Harden, u 5) and etk1-trs-1 (Shadow Ball, u 6), player Earthquake, loaf turns 2 and 4: SE 234 / 13 rows below; engine before:
// ON 234 -7 / -4, 13 -2 / -3; OFF 13 -2 / -3 (T2E s2466 d1 / d3 / d9 / d11, T2J s9724 d9 / d11: SE 234 -8 / -7).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function seRows(name: string, scene: "on" | "off"): string[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
  const rows: string[] = [];
  for (const advance of traceAdvances(lab.trace.segments)) {
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && (e.id === 234 || e.id === 13)) rows.push(`${e.id}@${e.frame}`);
  }
  return rows;
}

describe("etk1 (a): the Truant loaf head and the Earthquake after it", () => {
  it("etk1-tru-1-on: SE 234 / 13 of the loaf turns 1320 / 1529 and 3612 / 3821", { timeout: 180_000 }, () => {
    const rows = seRows("etk1-tru-1-on", "on");
    for (const row of ["234@1320", "13@1529", "234@3612", "13@3821", "234@2675"]) expect(rows).toContain(row);
  });
  it("etk1-trs-1-on (Shadow Ball, u 6): SE 234 / 13 1322 / 1531 and 3614 / 3823", { timeout: 180_000 }, () => {
    const rows = seRows("etk1-trs-1-on", "on");
    for (const row of ["234@1322", "13@1531", "234@3614", "13@3823"]) expect(rows).toContain(row);
  });
  it("Scene OFF (etk1-tru-1-off / etk1-trs-1-off): hit SE 13 1352 / 3644 and 1354 / 3646", { timeout: 180_000 }, () => {
    const harden = seRows("etk1-tru-1-off", "off");
    for (const row of ["13@1352", "13@3644"]) expect(harden).toContain(row);
    const shadow = seRows("etk1-trs-1-off", "off");
    for (const row of ["13@1354", "13@3646"]) expect(shadow).toContain(row);
  });
});
