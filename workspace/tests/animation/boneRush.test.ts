import { describe, expect, it } from "vitest";
import { BONE_RUSH_BONE_ROWS, BONE_RUSH_SPLAT_FIRST_ROW, boneRushEffectAtRow } from "../../src/animation/boneRush.ts";

describe("MOVE_BONE_RUSH source-relative reducer", () => {
  const player = (row: number) => boneRushEffectAtRow(row, "player", { x: 176, y: 42 });
  const opponent = (row: number) => boneRushEffectAtRow(row, "opponent", { x: 72, y: 88 });

  it("starts the bone (-42, -25) from the target centre and translates it onto the target in 15 callbacks (ROM rows 0 / 1 / 14: x2, y2 = 2, 1 / 5, 3 / 41, 24)", () => {
    expect(player(-1).bone).toBeNull();
    expect(player(0).bone).toMatchObject({ x: 134, y: 17, x2: 2, y2: 1 });
    expect(player(1).bone).toMatchObject({ x2: 5, y2: 3 });
    expect(player(14).bone).toMatchObject({ x2: 41, y2: 24 });
    expect(player(BONE_RUSH_BONE_ROWS - 1).bone).toMatchObject({ x2: 41, y2: 24 });
    expect(player(BONE_RUSH_BONE_ROWS).bone).toBeNull();
  });

  it("mirrors the start for the opponent attacker (ROM: (114, 63), x2 -2 .. -42)", () => {
    expect(opponent(0).bone).toMatchObject({ x: 114, y: 63, x2: -2, y2: 1 });
    expect(opponent(14).bone).toMatchObject({ x2: -42, y2: 24 });
  });

  it("spins the bone 20 sine units per row from 40 (ROM matrices row 0 / 1 / 14 / 15)", () => {
    expect(player(0).bone!.matrix).toEqual([142, -212, 212, 142]);
    expect(player(1).bone!.matrix).toEqual([25, -254, 254, 25]);
    expect(player(14).bone!.matrix).toEqual([0, -256, 256, 0]);
    expect(player(15).bone!.matrix).toEqual([-120, -225, 225, -120]);
  });

  it("shows the hit splat (matrix 372) for rows 14..23 with the target's ShakeMon 0 / 3 y2 sequence 0 0 3 3 0 0 3 3 0 0", () => {
    expect(player(BONE_RUSH_SPLAT_FIRST_ROW - 1).splat).toBeNull();
    expect(player(BONE_RUSH_SPLAT_FIRST_ROW - 1).targetShake).toBeNull();
    expect(player(14).splat).toEqual({ x: 176, y: 42, matrix: 372 });
    expect(player(23).splat).not.toBeNull();
    expect(player(24).splat).toBeNull();
    expect([14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24].map((row) => player(row).targetShake!.y2)).toEqual([0, 0, 3, 3, 0, 0, 3, 3, 0, 0, 0]);
    expect(player(30).targetShake).toEqual({ x2: 0, y2: 0 });
  });

  it("blends 12 / 8 from the first bone row through row 24", () => {
    expect(player(-1).alpha).toBeNull();
    expect(player(0).alpha).toEqual({ eva: 12, evb: 8 });
    expect(player(24).alpha).toEqual({ eva: 12, evb: 8 });
    expect(player(25).alpha).toBeNull();
  });
});
