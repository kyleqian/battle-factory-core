// etk1 (A1): a Wish heal behind any move's last print + MoveEnd (here the foe's repeated Leech Seed tail; T2O s5928 d20..d38: a stat-up / Leech Seed tail) starts its heal chain 4 rows later (Scene ON command 205 like the failed-print / recoil shapes):
// ROM lab etk1-wsf-38-on (player Snorlax Wish / Reflect seeded by the foe Snorlax's Leech Seed) turn 2: Wish SE 140 / 179 1635 / 1710, the drain's SE 180 / 179 2028 / 2141 (engine before: 180@2025 / 179@2138, -3).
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
    for (const e of result.events) if (e.kind === "se" && (e.id === 180 || e.id === 179 || e.id === 140)) rows.push(`${e.id}@${e.frame}`);
  }
  return rows;
}

describe("etk1 (A1): the Leech Seed drain after a Wish heal behind a move tail", () => {
  it("etk1-wsf-38-on: Wish SE 140 / 179 at 1636 / 1711 and the drain's SE 180 / 179 at 2029 / 2142 (ROM 1635 / 1710 / 2028 / 2141)", { timeout: 180_000 }, () => {
    const rows = seRows("etk1-wsf-38-on", "on");
    for (const row of ["140@1636", "179@1711", "180@2029", "179@2142", "180@3879"]) expect(rows).toContain(row);
  });
});
