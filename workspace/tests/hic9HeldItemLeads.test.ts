// hic9: the Sitrus after the Ingrain tick lead 7 (labs hic9-ingr-{plr,foe}-on; T2I s8561 d6).
// hic9: Curse clamped-stat prints +4 (labs hic9-curse-plr-{on,off}; T2Q s8373 d20 / d23).
// hic9: WishButFullHp after a stat-drop print +11 (labs hic9-wishcharm-{on,off}; T2I s4905 d2, T2G s9034 d20).
// hic9: held-item heal leads (Scene ON): after a White Herb restore the end-turn berry lead 8 (labs hic9-herb-{plr,foe}-on; T2O s9300 d7, T2J s4649 d0); after a Wrap tick the Burn tick lead 10 (labs hic9-wrap-{plr,foe}-on); after a paralysis secondary effect's status icon the burn / poison lead 12 (lab hic9-para-plr-on; T2G s5663 d40, s9420 d6).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";
import { HELD_ITEM_EFFECT_AFTER_BURN_POISON_ICON_LEAD_FRAMES, HELD_ITEM_EFFECT_AFTER_TURN_DMG_LEAD_FRAMES, HELD_ITEM_EFFECT_AFTER_WHITE_HERB_ITEM_LEAD_FRAMES, WISH_BUT_FULL_HP_AFTER_STAT_DROP_LEAD_FRAMES, CURSE_CLAMPED_STAT_PRINT_LEAD_FRAMES, HELD_ITEM_EFFECT_AFTER_INGRAIN_HEAL_LEAD_FRAMES } from "../src/engine/battleResolutionPresentation.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function commandStarts(name: string, scene: "on" | "off", seed: number | undefined, lastTurn = false): Map<string, { type: string; start: number }> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), seed, scene, true);
  const rows = new Map<string, { type: string; start: number }>();
  let previousKey = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const command = res?.lifecycle?.phase === "presenting" ? res.segments[res.segmentIndex]?.commands[res.commandIndex] : undefined;
    const key = command === undefined ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (command !== undefined && key !== previousKey && (lastTurn || !rows.has(key))) rows.set(key, { type: command.type, start: state.frame });
    previousKey = key;
  }
  return rows;
}

describe("hic9: heal item after a paralysis move's status icon (Scene ON)", () => {
  it("the lead is the burn / poison icon lead 12", () => {
    expect(HELD_ITEM_EFFECT_AFTER_BURN_POISON_ICON_LEAD_FRAMES).toBe(12);
  });
  it("hic9-para-plr-on (engine seed 24): the icon 1022, the heal animation 1026, its print 1252 (ROM print 1252, first SE 152 1046; the 15-row lead gave 1255 / 1049)", () => {
    const rows = commandStarts("hic9-para-plr-on", "on", 24);
    expect(rows.get("0.14")?.type).toBe("status-icon");
    expect(rows.get("0.17")).toEqual({ type: "general-animation", start: 1026 });
    expect(rows.get("0.18")).toEqual({ type: "message", start: 1252 });
  });
});

describe("hic9: berry after a Wrap tick (Scene ON)", () => {
  it("the lead is the turn-damage lead 10", () => {
    expect(HELD_ITEM_EFFECT_AFTER_TURN_DMG_LEAD_FRAMES).toBe(10);
  });
  it.each([["hic9-wrap-plr-on", 4], ["hic9-wrap-foe-on", 3]] as const)("%s (engine seed %i): the berry animation 1914, its print 2138 (ROM first SE 152 1931, print 2137: the carried +1; the 15-row lead gave +6)", (name, seed) => {
    const rows = commandStarts(name, "on", seed, true);
    expect(rows.get("0.14")).toEqual({ type: "general-animation", start: 1914 });
    expect(rows.get("0.15")).toEqual({ type: "message", start: 2138 });
  });
});

describe("hic9: end-turn berry after a White Herb restore (Scene ON)", () => {
  it("the lead is 8", () => {
    expect(HELD_ITEM_EFFECT_AFTER_WHITE_HERB_ITEM_LEAD_FRAMES).toBe(8);
  });
  it.each([["hic9-herb-plr-on", 1324], ["hic9-herb-foe-on", 1332]] as const)("%s (engine seed 15): the Sitrus animation starts %i (ROM first SE 152 1341 / 1349, the carried -1; the 15-row lead gave +6)", (name, start) => {
    const rows = commandStarts(name, "on", 15, true);
    expect(rows.get("0.18")).toEqual({ type: "general-animation", start });
  });
});

describe("hic9: WishButFullHp after a stat-drop print (both scenes)", () => {
  it("the lead is 11", () => {
    expect(WISH_BUT_FULL_HP_AFTER_STAT_DROP_LEAD_FRAMES).toBe(11);
  });
  it.each([["hic9-wishcharm-on", "on", 2260, 2382], ["hic9-wishcharm-off", "off", 1996, 2118]] as const)("%s (Scene %s): the Wish print starts %i, the HP-full print %i (ROM first glyphs; the engine was 11 rows early)", (name, scene, first, second) => {
    const rows = commandStarts(name, scene, undefined, true);
    expect(rows.get("0.15")).toEqual({ type: "message", start: first });
    expect(rows.get("0.17")).toEqual({ type: "message", start: second });
  });
});

describe("hic9: Curse's clamped-stat prints (both scenes)", () => {
  it("the lead is 4", () => {
    expect(CURSE_CLAMPED_STAT_PRINT_LEAD_FRAMES).toBe(4);
  });
  it.each([["hic9-curse-plr-on", "on", 7273, 7373], ["hic9-curse-plr-off", "off", 7127, 7227]] as const)("%s (Scene %s): the Attack / Defense 'won't go higher' prints start %i / %i (ROM first glyphs 7272 / 7372 and 7127 / 7227; the engine was 4 rows short each)", (name, scene, attack, defense) => {
    const rows = commandStarts(name, scene, undefined, true);
    expect(rows.get("0.9")).toEqual({ type: "message", start: attack });
    expect(rows.get("0.11")).toEqual({ type: "message", start: defense });
  });
});

describe("hic9: Sitrus after the Ingrain tick (Scene ON)", () => {
  it("the lead is 7", () => {
    expect(HELD_ITEM_EFFECT_AFTER_INGRAIN_HEAL_LEAD_FRAMES).toBe(7);
  });
  it.each([["hic9-ingr-plr-on", undefined, "0.14", 3414], ["hic9-ingr-foe-on", 9, "0.15", 2418]] as const)("%s: the berry print starts %i (ROM print 3416 / 2420 + the carried -2 of the Ingrain tick; the 15-row lead was 8 rows later)", (name, seed, key, start) => {
    const rows = commandStarts(name, "on", seed, true);
    expect(rows.get(key)).toEqual({ type: "message", start });
  });
});
