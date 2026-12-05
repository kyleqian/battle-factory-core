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

// Scene OFF (labs sbr2-*-off): ROM SE 239 rows. A status icon head was 11 .. 13 rows early (the OFF dispatch rows never ran after an icon), the print heads 1 .. 3.
import { runLab } from "./helpers/sub3LabRun.ts";

const ROM_SE_239_OFF: Record<string, number[]> = {
  "sbr2-absorb-off": [101, 611, 1435, 1945],
  "sbr2-dig-off": [101, 447, 1435, 1810, 2781, 3127],
  "sbr2-ingrain-off": [101, 464, 1435, 1780],
  "sbr2-leer-off": [101, 537, 1435, 1871],
  "sbr2-lscreen-off": [101, 473, 1435, 1788],
  "sbr2-seed-off": [101, 491, 1435, 1831],
  "sbr2-wisp-off": [101, 472, 1435, 1798],
  "sbr2-toxic-off": [101, 476, 1435, 1827],
};

describe("sbr2: Speed Boost after other heads (Scene OFF), ROM SE 239 rows", () => {
  for (const [name, rows] of Object.entries(ROM_SE_239_OFF)) {
    it(`${name}: ${rows.join(", ")}`, { timeout: 180000 }, () => {
      expect(runLab(name, "off").se.get(239)).toEqual(rows);
    });
  }
  it("sbr2-spowder-off / sbr2-stun-off: the sleep / paralysis icon heads on ROM 471 / 501", { timeout: 180000 }, () => {
    expect(runLab("sbr2-spowder-off", "off").se.get(239)?.[1]).toBe(471);
    expect(runLab("sbr2-stun-off", "off").se.get(239)?.[1]).toBe(501);
  });
});

// Scene ON, the tick after a Speed Boost print (labs sbr2-{seed,toxic,wisp}-on): Leech Seed drain SE 180 was 6 late, the poison / burn tick print 4 early.
describe("sbr2: end-turn tick after a Speed Boost print (Scene ON), ROM rows", () => {
  it("sbr2-seed-on: Leech Seed drain SE 180 on ROM 846 / 2076", { timeout: 180000 }, () => {
    expect(runLab("sbr2-seed-on", "on").se.get(180)).toEqual([846, 2076]);
  });
  it("sbr2-toxic-on: poison tick SE 148 (first / last of each turn) on ROM 1056 / 1126 / 2136", { timeout: 180000 }, () => {
    const rows = runLab("sbr2-toxic-on", "on").se.get(148) ?? [];
    expect(rows).toContain(1056);
    expect(rows).toContain(1126);
    expect(rows).toContain(2136);
  });
  it("sbr2-wisp-on: burn tick SE 144 on ROM 1008 / 2113", { timeout: 180000 }, () => {
    const rows = runLab("sbr2-wisp-on", "on").se.get(144) ?? [];
    expect(rows).toContain(1008);
    expect(rows).toContain(2113);
  });
});
