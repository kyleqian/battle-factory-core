import { describe, expect, it } from "vitest";
import { clampEffectAtAge } from "../../src/animation/clamp.ts";

describe("MOVE_CLAMP source-relative reducer", () => {
  const effect = (age: number) => clampEffectAtAge(age, "opponent", { x: 176, y: 42 });

  it("ports the two AnimBite jaws on the horizontal axis with signed 8.8 translation", () => {
    expect(effect(-1).sprites).toEqual([]);
    expect(effect(0).sprites).toMatchObject([
      { kind: "clampJaw", x: 144, y: 42, x2: 3, y2: 0, matrix: { a: 0, b: -256, c: 256, d: 0 }, oamSlot: 3 },
      { kind: "clampJaw", x: 208, y: 42, x2: -4, y2: 0, matrix: { a: 0, b: 256, c: -256, d: 0 }, oamSlot: 4 },
    ]);
    expect([0, 8, 9, 10, 18, 19].map((age) => effect(age).sprites.filter((s) => s.kind === "clampJaw").map((s) => s.x + s.x2)))
      .toEqual([[147, 204], [172, 179], [175, 176], [172, 179], [147, 204], []]);
  });

  it("composes the delayed IMPACT and source ShakeMon(3, 0, 5, 1)", () => {
    expect(effect(11).sprites).toHaveLength(2);
    expect(effect(12).sprites[2]).toMatchObject({ kind: "impact", x: 176, y: 42, matrix: { a: 372, d: 372 }, oamSlot: 5 });
    expect(effect(11).targetOffset).toEqual({ x2: 0, y2: 0 });
    expect(effect(22).sprites).toEqual([]);
    expect(effect(24).alpha).toEqual({ eva: 12, evb: 8 });
    expect(effect(25).alpha).toBeNull();
    expect(effect(0).soundPan).toBe(63);
    expect(clampEffectAtAge(0, "player", { x: 72, y: 88 }).soundPan).toBe(-63);
  });
});
