// hic5 (ROM probes T2R s9949 d26 / s5089 d8 / s2369 d0 / s6359 d7 / s8922 d3, T2U s733 d24): the held-item chain's start after a non-print-wait predecessor.
import { describe, expect, it } from "vitest";
import {
  HELD_ITEM_EFFECT_AFTER_DRAG_IN_LEAD_FRAMES,
  HELD_ITEM_EFFECT_AFTER_FULL_PARALYSIS_LEAD_FRAMES,
  HELD_ITEM_EFFECT_AFTER_INTIMIDATE_PLAYER_WHITE_HERB_LEAD_FRAMES,
  HELD_ITEM_EFFECT_AFTER_INTIMIDATE_WHITE_HERB_LEAD_FRAMES,
  HELD_ITEM_EFFECT_AFTER_ITEM_HEAL_LEAD_ROWS,
  HELD_ITEM_EFFECT_AFTER_SATK_DOWN2_WHITE_HERB_LEAD_FRAMES,
  HELD_ITEM_EFFECT_CONTINUE_LEAD_FRAMES,
  HELD_ITEM_EFFECT_RESTART_LEAD_FRAMES,
  heldItemEffectAfterItemHealLead,
  heldItemEffectAfterNonPrintPredecessorLead,
} from "../src/engine/battleResolutionPresentation.ts";

type Events = Parameters<typeof heldItemEffectAfterNonPrintPredecessorLead>[0];
const ev = (kind: string, sourceLabel: string, extra: Record<string, unknown> = {}) => ({ payload: { kind, ...extra }, provenance: { sourceLabel } });
const moveEnd = ev("set-battler-sprite-visibility", "BattleScript_MoveEnd");
const item = (label: string) => ev("animation", label, { animationId: "HELD_ITEM_EFFECT" });
const lead = (events: unknown[], base: number) => heldItemEffectAfterNonPrintPredecessorLead(events as unknown as Events, events.length - 1, base);

describe("held-item lead after a non-print predecessor (hic5)", () => {
  it("full paralysis print (status animation) -> MoveEnd -> a heal item: lead 11", () => {
    const events = [ev("message", "BattleScript_MoveUsedIsParalyzed"), ev("status-animation", "BattleScript_MoveUsedIsParalyzed"), moveEnd, item("BattleScript_ItemHealHP_Ret")];
    expect(lead(events, HELD_ITEM_EFFECT_RESTART_LEAD_FRAMES)).toBe(11);
    expect(HELD_ITEM_EFFECT_AFTER_FULL_PARALYSIS_LEAD_FRAMES).toBe(11);
    expect(lead([ev("message", "BattleScript_MoveUsedIsParalyzed"), moveEnd, item("BattleScript_ItemHealHP_Ret")], HELD_ITEM_EFFECT_RESTART_LEAD_FRAMES)).toBeNull();
  });

  it("drag-in print -> MoveEnd -> a Sitrus-style heal item: lead 12", () => {
    const events = [ev("message", "BattleScript_TrainerBattleForceOut", { messageId: "STRINGID_PKMNWASDRAGGEDOUT" }), moveEnd, moveEnd, item("BattleScript_ItemHealHP_RemoveItem")];
    expect(lead(events, HELD_ITEM_EFFECT_RESTART_LEAD_FRAMES)).toBe(12);
    expect(HELD_ITEM_EFFECT_AFTER_DRAG_IN_LEAD_FRAMES).toBe(12);
  });

  it("Overheat's SAtkDown2 print continuing into a White Herb: lead 6", () => {
    const events = [ev("message", "BattleScript_SAtkDown2"), moveEnd, moveEnd, item("BattleScript_WhiteHerbRet")];
    expect(lead(events, HELD_ITEM_EFFECT_CONTINUE_LEAD_FRAMES)).toBe(6);
    expect(HELD_ITEM_EFFECT_AFTER_SATK_DOWN2_WHITE_HERB_LEAD_FRAMES).toBe(6);
  });

  it("Intimidate's print -> a White Herb: lead 1 (only straight after the print)", () => {
    const events = [ev("stat-stage-change", "BattleScript_IntimidateActivatesLoop", { battler: 1 }), ev("animation", "BattleScript_IntimidateActivatesLoop"), ev("message", "BattleScript_IntimidateActivatesLoop"), item("BattleScript_WhiteHerbRet")];
    expect(lead(events, HELD_ITEM_EFFECT_RESTART_LEAD_FRAMES)).toBe(1);
    expect(HELD_ITEM_EFFECT_AFTER_INTIMIDATE_WHITE_HERB_LEAD_FRAMES).toBe(1);
    const playerHolder = [ev("stat-stage-change", "BattleScript_IntimidateActivatesLoop", { battler: 0 }), ev("animation", "BattleScript_IntimidateActivatesLoop"), ev("message", "BattleScript_IntimidateActivatesLoop"), item("BattleScript_WhiteHerbRet")];
    expect(lead(playerHolder, HELD_ITEM_EFFECT_RESTART_LEAD_FRAMES)).toBe(HELD_ITEM_EFFECT_AFTER_INTIMIDATE_PLAYER_WHITE_HERB_LEAD_FRAMES);
    expect(HELD_ITEM_EFFECT_AFTER_INTIMIDATE_PLAYER_WHITE_HERB_LEAD_FRAMES).toBe(-5);
  });

  it("a second item right after the first item's `removeitem` takes the same lead as after the first heal's hp bar (15 - 6)", () => {
    const afterRemove = [ev("set-battler-item", "BattleScript_ItemHealHP_RemoveItem"), item("BattleScript_ItemHealHP_Ret")];
    const afterHeal = [ev("hp-change", "BattleScript_ItemHealHP_Ret"), item("BattleScript_ItemHealHP_Ret")];
    expect(heldItemEffectAfterItemHealLead(afterRemove as unknown as Events, 1)).toBe(HELD_ITEM_EFFECT_RESTART_LEAD_FRAMES - HELD_ITEM_EFFECT_AFTER_ITEM_HEAL_LEAD_ROWS);
    expect(heldItemEffectAfterItemHealLead(afterHeal as unknown as Events, 1)).toBe(9);
    expect(heldItemEffectAfterItemHealLead([ev("hp-change", "BattleScript_HitFromAtkAnimation"), item("BattleScript_ItemHealHP_Ret")] as unknown as Events, 1)).toBeNull();
  });
});
