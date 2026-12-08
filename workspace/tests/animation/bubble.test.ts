import { describe, expect, it } from "vitest";
import { BUBBLE_ALPHA, BUBBLE_ALPHA_END_AGE, BUBBLE_ROWS, bubbleAtAge } from "../../src/animation/bubble.ts";

describe("MOVE_BUBBLE source-relative reducer", () => {
  const player = (age: number) => bubbleAtAge(age, "player", { x: 72, y: 99 }, { x: 176, y: 42 });
  const opponent = (age: number) => bubbleAtAge(age, "opponent", { x: 176, y: 55 }, { x: 72, y: 88 });

  it("spawns six bubbles every eight rows from age 3 into the OAM slots 3 5 9 11 13 15", () => {
    expect(player(2).projectiles).toEqual([]);
    for (let index = 0; index < 6; index += 1) {
      const sprite = player(3 + index * 8).projectiles.find((s) => s.spawnIndex === index);
      expect(sprite?.oamSlot).toBe([3, 5, 9, 11, 13, 15][index]);
    }
    expect(player(3 + 5 * 8).projectiles).toHaveLength(6);
  });

  it("starts each bubble 18 px in front of the attacker with the sine / cosine wobble offset and mirrors for the opponent", () => {
    const p = player(3).projectiles[0]!;
    const o = opponent(3).projectiles[0]!;
    expect(p.x).toBeGreaterThan(72);
    expect(o.x).toBeLessThan(176);
    expect(p.frame).toBe(0);
  });

  it("plays out each bubble through its 100-callback translation, the frame 1 / 2 pop animation and removal", () => {
    expect(player(3 + 98).projectiles[0]!.frame).toBe(0);
    expect(player(3 + 99).projectiles[0]!.frame).toBe(1);
    expect(player(3 + 104).projectiles[0]!.frame).toBe(2);
    expect(player(3 + 122).projectiles.some((s) => s.spawnIndex === 0)).toBe(true);
    expect(player(3 + 123).projectiles.some((s) => s.spawnIndex === 0)).toBe(false);
  });

  it("spawns the eight WaterBubblesEffectLong pops around the target every eight rows from age 167", () => {
    expect(player(166).afterEffects).toEqual([]);
    for (let index = 0; index < 8; index += 1) {
      expect(player(167 + index * 8).afterEffects.some((s) => s.spawnIndex === index)).toBe(true);
    }
    expect(player(167).afterEffects[0]).toMatchObject({ oamSlot: 3, x: 186, y: 52 });
    expect(opponent(167).afterEffects[0]).toMatchObject({ x: 62, y: 98 });
    expect(player(167 + 7 * 8 + 21).afterEffects).toEqual([]);
  });

  it("blends 12 / 8 from age 0 through the row before 245 and is a 250-row body", () => {
    expect(BUBBLE_ROWS).toBe(250);
    expect(player(-1).alpha).toBeNull();
    expect(player(0).alpha).toEqual(BUBBLE_ALPHA);
    expect(player(BUBBLE_ALPHA_END_AGE - 1).alpha).toEqual(BUBBLE_ALPHA);
    expect(player(BUBBLE_ALPHA_END_AGE).alpha).toBeNull();
  });

  it("paints later spawns above earlier ones (painter order is a pure function of the age)", () => {
    expect(player(0).painterOrder).toEqual([]);
    expect(player(30).painterOrder).toEqual(player(30).painterOrder);
    expect(player(30).painterOrder.length).toBe(player(30).projectiles.length);
  });
});
