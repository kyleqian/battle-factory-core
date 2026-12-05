// sbr2 (docs/aud251-s11-scoreboard-refresh.md, section "sbr2"): the Scene ON Speed Boost chain (BattleScript_SpeedBoostActivates) after the foe's last action of the turn, one ROM lab per head
// (tools/integration/sbr2/genLabs.py). Every frame below is a ROM SE 239 row (the Swords Dance rows 140 / 1474 are the player's own stat animation, exact before and after): before sbr2 the Speed Boost rows were
// 6 .. 13 rows early (SE -6 Ingrain / Light Screen / Leech Seed / Yawn / "already" heads, -8 stat-change prints, -9 drain, -10 paralysis / poison icon / Dig, -11 sleep icon, -8 burn icon).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: number | undefined, scene: "on" | "off", romTrainer?: boolean) => any;
};

function se239(name: string): number[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on", true);
  const frames: number[] = [];
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id === 239) frames.push(e.frame);
  }
  return frames;
}

const ROM_SE_239: Record<string, number[]> = {
  "sbr2-ingrain-on": [140, 636, 1474, 1819],
  "sbr2-lscreen-on": [140, 567, 1474, 1827],
  "sbr2-yawn-on": [140, 690, 1474, 1823],
  "sbr2-leer-on": [140, 615, 1474, 1949],
  "sbr2-spowder-on": [140, 770, 1732],
  "sbr2-stun-on": [140, 742, 1646, 1841],
  "sbr2-twave-on": [140, 670, 1648, 1843],
  "sbr2-dig-on": [140, 649, 1474, 1849, 2820, 3329],
};

describe("sbr2: Speed Boost after other heads (Scene ON), ROM SE 239 rows", () => {
  for (const [name, rows] of Object.entries(ROM_SE_239)) {
    it(`${name}: ${rows.join(", ")}`, () => {
      expect(se239(name)).toEqual(rows);
    }, 180000);
  }
});
