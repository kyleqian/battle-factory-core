import { describe, expect, it } from "vitest";
import { EGG_BOMB_EXPLOSION_FIRST_ROW, EGG_BOMB_THROW_ROWS, eggBombEffectAtRow } from "../../src/animation/eggBomb.ts";

describe("MOVE_EGG_BOMB source-relative reducer", () => {
  const player = (row: number) => eggBombEffectAtRow(row, "player", { x: 72, y: 99 }, { x: 176, y: 42 });
  const opponent = (row: number) => eggBombEffectAtRow(row, "opponent", { x: 176, y: 52 }, { x: 72, y: 88 });

  it("throws the egg for 25 rows along the AnimThrowProjectile arc (ROM rows: frame 80 x2 3 / y2 -6, frame 104 x2 93 / y2 -57, from the centre (72, 99) to (176, 42))", () => {
    expect(player(-1).egg).toBeNull();
    expect(player(0).egg).toMatchObject({ x: 82, y: 99, x2: 3, y2: -6 });
    expect(player(EGG_BOMB_THROW_ROWS - 1).egg).toMatchObject({ x: 82, y: 99, x2: 93, y2: -57 });
    expect(player(EGG_BOMB_THROW_ROWS).egg).toBeNull();
  });

  it("starts the opponent's egg 10 px to the left of its centre and throws it toward the player", () => {
    expect(opponent(0).egg).toMatchObject({ x: 166, y: 52 });
    expect(opponent(EGG_BOMB_THROW_ROWS - 1).egg!.x2).toBeLessThan(0);
  });

  it("matches the opponent-attacker ROM rows (frames 84 / 96 / 108: x2, y2 = -3, -3 / -48, -12 / -94, 37 from the centre (176, 49) to (72, 88))", () => {
    const opponentRow = (row: number) => eggBombEffectAtRow(row, "opponent", { x: 176, y: 49 }, { x: 72, y: 88 });
    expect(opponentRow(0).egg).toMatchObject({ x: 166, y: 49, x2: -3, y2: -3 });
    expect(opponentRow(12).egg).toMatchObject({ x2: -48, y2: -12 });
    expect(opponentRow(24).egg).toMatchObject({ x2: -94, y2: 37 });
  });

  it("starts five target-centred explosions every 5 rows from row 26, each living 20 rows, with the target's ShakeMon2 4 x 16 beside them", () => {
    expect(player(EGG_BOMB_EXPLOSION_FIRST_ROW - 1).explosions).toEqual([]);
    expect(player(EGG_BOMB_EXPLOSION_FIRST_ROW - 1).targetShake).toBeNull();
    expect(player(26).explosions.map((e) => [e.spawnIndex, e.x, e.y])).toEqual([[0, 182, 47]]);
    expect([26, 31, 36, 41, 45, 46, 66].map((row) => player(row).explosions.length)).toEqual([1, 2, 3, 4, 4, 4, 0]);
    expect(player(26).targetShake).toEqual({ x2: 4, y2: 0 });
    expect(player(27).targetShake).toEqual({ x2: -4, y2: 0 });
    expect(player(29).targetShake).toEqual({ x2: 4, y2: 0 });
    expect(player(56).targetShake).toEqual({ x2: -4, y2: 0 }); // ROM frame 135 (row 55) is the last -4 the hardware shows
    expect(player(57).targetShake).toEqual({ x2: 0, y2: 0 });
  });
});
