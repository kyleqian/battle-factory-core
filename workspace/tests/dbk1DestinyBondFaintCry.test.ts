// dbk1 (docs/aud251-s11-scoreboard-refresh.md "dbk1", t2k20 lead 2): the Destiny Bond KO chain. BattleScript_DestinyBondTakesLife's "took its attacker down with it" print starts at the kernel execution gap
// after the hit's anchor (health-bar-update, or the result message's 64-row wait) plus the 2-row controller pick-up, and its waitmessage holds 2 rows longer, so the attacker's FaintAttacker cry (SE 16) was 11-16 rows early.
// ROM frames are labCompare rows of dbk1-db-{se,ef}-{plr,foe}-{on,off} (Arcanine + Surf SE / Ninjask L15 + Surf vs Slowbro Destiny Bond); the se labs need the ROM-matched ENGINE_RNG_SEED.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, rngSeed: number | undefined, scene: "on" | "off", romTrainer?: boolean) => any;
};

function se16Frames(name: string, scene: "on" | "off", _seed: number | undefined): number[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
  const out: number[] = [];
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id === 16 && e.frame !== null) out.push(e.frame);
  }
  return out;
}

describe("dbk1: the Destiny Bond KO chain's FaintAttacker cry", () => {
  it.each([
    ["dbk1-db-ef-plr-on", "on", undefined, 978, 1114],
    ["dbk1-db-ef-foe-on", "on", undefined, 982, 1114],
    ["dbk1-db-ef-plr-off", "off", undefined, 708, 834],
    ["dbk1-db-ef-foe-off", "off", undefined, 712, 834],
    ["dbk1-db-se-foe-on", "on", 26, 1939, 2074],
    ["dbk1-db-se-plr-off", "off", 13, 1388, 1514],
    ["dbk1-db-se-foe-off", "off", 26, 1389, 1514],
  ] as const)("%s Scene %s: SE 16 frames equal the ROM's", (name, scene, seed, first, second) => {
    expect(se16Frames(name, scene, seed)).toEqual([first, second]);
  }, 120000);
});

// lead 7: Mirror Coat's ON body is leadless; its 5-row tail puts the hit / hp commands on the ROM's `healthbarupdate` row (hp 476), so the KO's FaintTarget cry (SE 16) was 5 rows early.
// ROM frames: labCompare rows of dbk1-mc-{foe,plr}-{on,off} (Abra Surf vs Wobbuffet Mirror Coat); ENGINE_RNG_SEED 21 / 4 match the ROM damage.
describe("dbk1: the Mirror Coat KO's FaintTarget cry", () => {
  it.each([
    ["dbk1-mc-foe-on", "on", 124482551, 651],
    ["dbk1-mc-plr-on", "on", 4, 659],
    ["dbk1-mc-foe-off", "off", 124482551, 483],
  ] as const)("%s Scene %s: SE 16 equals the ROM's", (name, scene, seed, rom) => {
    expect(se16Frames(name, scene, seed)[0]).toBe(rom);
  }, 120000);
});
