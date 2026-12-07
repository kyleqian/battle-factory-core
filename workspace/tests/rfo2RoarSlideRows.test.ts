import { describe, expect, it } from "vitest";
import { roarAtAge, roarFoeSlideSteps } from "../src/animation/roar.ts";
import type { BattleMoveAnimationRequest } from "../src/engine/battleMoveAnimation.ts";
import type { BattleResolutionDisplayedField } from "../src/engine/battleResolutionPresentation.ts";
import { liveMoveAnimationDuration } from "../src/engine/liveMoveAnimation.ts";

// rfo2: Move_ROAR's last row is AnimTask_SlideOffScreen on the target, which starts from the target's x2 (the foe's front-idle rest:
// 1 for the RAPID_H_HOPS species Rattata / Onix, 0 for every other species), so the body is 99 rows at rest 1 and 100 at rest 0
// (ROM-measured active rows 98 / 99, tools/battle-lab/rfo1-*.json, docs/aud251-s11-scoreboard-refresh.md "rfo2").
const mon = (species: number, battler: 0 | 1) => ({
  species, name: "MON", side: battler === 0 ? "player" as const : "trainer" as const, battler, partyIndex: 0 as const, level: 50,
  hp: 100, maxHP: 100, gender: "male" as const, status: "none" as const, moveIds: [0, 0, 0, 0] as const,
  currentPP: [0, 0, 0, 0] as const, ppBonuses: 0,
});
const field = (foe: number) => ({ player: mon(53, 0), opponent: mon(foe, 1) }) as unknown as BattleResolutionDisplayedField;
const roar = (attacker: 0 | 1) =>
  ({ moveId: 46, attacker, target: attacker === 0 ? 1 : 0, turn: 0, power: 0, damage: 0, friendship: 70, multihit: 0 }) as BattleMoveAnimationRequest;

describe("rfo2 Roar slide rows", () => {
  it("the foe slide runs floor((96 - x2) / 2) + 1 steps", () => {
    expect([0, 1].map(roarFoeSlideSteps)).toEqual([49, 48]);
  });

  it("a player Roar lasts 100 rows on an x2 0 foe and 99 on Rattata / Onix", () => {
    for (const foe of [6, 16, 25, 38, 134, 143, 297, 313]) expect(liveMoveAnimationDuration(roar(0), field(foe)), `species ${foe}`).toBe(100);
    for (const foe of [19, 95]) expect(liveMoveAnimationDuration(roar(0), field(foe)), `species ${foe}`).toBe(99);
  });

  it("a zeroed Rattata (x2 history) slides like every other species", () => {
    expect(liveMoveAnimationDuration(roar(0), field(19), "first", { zeroed: ["opponent"] })).toBe(100);
    expect(liveMoveAnimationDuration(roar(0), field(16), "first", { zeroed: [] })).toBe(100);
  });

  it("the opponent's Roar on the player stays 104 whatever the foe is", () => {
    for (const foe of [16, 19, 95]) expect(liveMoveAnimationDuration(roar(1), field(foe))).toBe(104);
  });

  it("the Scene ON reducer follows the target rest", () => {
    const at = (age: number, rest?: number) => roarAtAge(age, "player", { x: 72, y: 80 }, rest);
    expect(at(0).frameCount).toBe(99);
    expect(at(0, 1).frameCount).toBe(99);
    expect(at(0, 0).frameCount).toBe(100);
    expect(at(98, 1).active).toBe(false);
    expect(at(98, 0).active).toBe(true);
    expect(at(99, 0).active).toBe(false);
    expect(roarAtAge(0, "opponent", { x: 176, y: 40 }, 0).frameCount).toBe(104);
  });
});
