// shn1: the Task_ShinyStars timeline (battle_anim_throw.c:2267-2390), state not pixels.
import { describe, expect, it } from "vitest";
import { SHINY_STAR_ANCHOR, SHINY_STARS_LAST_AGE, shinyStarsAt } from "../src/engine/shinyStars.ts";

const { x, y } = SHINY_STAR_ANCHOR.opponent;

describe("shn1 Task_ShinyStars timeline", () => {
  it("nothing before the first callback; the first encircling big star sits at (x, y + 24)", () => {
    expect(shinyStarsAt(0, { x, y })).toEqual([]);
    expect(shinyStarsAt(1, { x, y })).toEqual([{ size: "big", move: "encircle", x, y: y + 24 }]);
  });

  it("the diagonal stars wait four callbacks invisible, then step (+5, -5) from (-32, +32)", () => {
    expect(shinyStarsAt(4, { x, y }).filter((s) => s.move === "diagonal")).toEqual([]);
    expect(shinyStarsAt(5, { x, y }).filter((s) => s.move === "diagonal")).toEqual([{ size: "big", move: "diagonal", x: x - 27, y: y + 27 }]);
    expect(shinyStarsAt(16, { x, y }).filter((s) => s.move === "diagonal" && s.size === "big")).toEqual([{ size: "big", move: "diagonal", x: x + 28, y: y - 28 }]);
    expect(shinyStarsAt(17, { x, y }).filter((s) => s.move === "diagonal" && s.size === "big")).toEqual([]);
  });

  it("the encircling star runs 21 drawn callbacks (phase 0..240) and is gone at callback 22", () => {
    const big = (age: number) => shinyStarsAt(age, { x, y }).filter((s) => s.move === "encircle" && s.size === "big");
    expect(big(21)).toHaveLength(1);
    expect(big(22)).toHaveLength(0);
  });

  it("one big, three medium and one small star per task, created every 4 frames; all gone after the last", () => {
    const seen = new Set<string>();
    let peak = 0;
    for (let age = 0; age <= SHINY_STARS_LAST_AGE; age += 1) {
      const stars = shinyStarsAt(age, { x, y });
      peak = Math.max(peak, stars.length);
      for (const s of stars) seen.add(`${s.move}/${s.size}`);
    }
    expect([...seen].sort()).toEqual(["diagonal/big", "diagonal/medium", "diagonal/small", "encircle/big", "encircle/medium", "encircle/small"]);
    expect(peak).toBeGreaterThan(6);
    expect(shinyStarsAt(SHINY_STARS_LAST_AGE, { x, y }).map((s) => [s.move, s.size])).toEqual([["encircle", "small"]]);
    expect(shinyStarsAt(SHINY_STARS_LAST_AGE + 1, { x, y })).toEqual([]);
  });
});
