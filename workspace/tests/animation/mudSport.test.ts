import { describe, expect, it } from "vitest";
import { MUD_SPORT_ROWS, mudSportAtAge, mudSportSplashAtCalls } from "../../src/animation/mudSport.ts";

// Pinned from the fresh direct-mGBA poisonFangProbe.py 300 runs (a SURSKIT carrier against ONIX, both orientations); age 0 = the third script row (idle lead 3).
const PLAYER = { x: 72, y: 99 };
const OPPONENT = { x: 176, y: 55 };

describe("MOVE_MUD_SPORT source-relative reducer", () => {
  it("runs six 38-call Splash hops: scale, lift and the identity row at the end of each hop", () => {
    expect(MUD_SPORT_ROWS).toBe(232);
    expect(mudSportSplashAtCalls(0, 42)).toEqual({ scale: { x: 256, y: 256 }, y2: 0 });
    expect(mudSportSplashAtCalls(1, 42)).toEqual({ scale: { x: 250, y: 260 }, y2: 3 });
    expect(mudSportSplashAtCalls(2, 42)).toEqual({ scale: { x: 244, y: 264 }, y2: 7 });
    expect(mudSportSplashAtCalls(8, 42)).toEqual({ scale: { x: 208, y: 288 }, y2: 26 });
    expect(mudSportSplashAtCalls(16, 42)).toEqual({ scale: { x: 288, y: 208 }, y2: 20 });
    expect(mudSportSplashAtCalls(29, 42)).toEqual({ scale: { x: 288, y: 208 }, y2: -4 });
    expect(mudSportSplashAtCalls(37, 42).scale).toEqual({ x: 256, y: 256 });
    for (const hop of [0, 1, 5]) expect(mudSportSplashAtCalls(hop * 38 + 38, 42)).toEqual({ scale: { x: 256, y: 256 }, y2: 0 });
    expect(mudSportSplashAtCalls(229, 42)).toEqual({ scale: { x: 256, y: 256 }, y2: 0 });
    expect(mudSportAtAge(8, PLAYER, 34).attackerY2).toBe(mudSportSplashAtCalls(8, 34).y2);
  });

  it("throws three rising pairs from the attacker's picture offset (x +-1 every second row, y -4 per row, gone below -4)", () => {
    const first = mudSportAtAge(27, PLAYER, 42).clods;
    expect(first.map((c) => [c.kind, c.x, c.y])).toEqual([["rising", 68, 79], ["rising", 76, 83]]);
    expect(mudSportAtAge(28, PLAYER, 42).clods.map((c) => [c.x, c.y])).toEqual([[67, 75], [77, 79]]);
    expect(mudSportAtAge(61, PLAYER, 42).clods).toHaveLength(2);
    expect(mudSportAtAge(95, PLAYER, 42).clods).toHaveLength(2);
    expect(mudSportAtAge(118, PLAYER, 42).clods.filter((c) => c.kind === "rising")).toHaveLength(0);
    expect(mudSportAtAge(27, OPPONENT, 34).clods.map((c) => [c.x, c.y])).toEqual([[172, 35], [180, 39]]);
  });

  it("drops ten falling clods every fourth row from age 113 that land, blink for ten calls and vanish", () => {
    const at = (age: number) => mudSportAtAge(age, PLAYER, 42).clods.filter((c) => c.kind === "falling");
    expect(at(113).map((c) => [c.x, c.y, c.y2])).toEqual([[220, 60, -56]]);
    expect(at(117).map((c) => [c.x, c.y, c.y2])).toEqual([[220, 60, -40], [60, 100, -96]]);
    expect(at(127).find((c) => c.index === 0)).toMatchObject({ y2: 0 });
    expect(at(128).find((c) => c.index === 0)).toBeUndefined();
    expect(at(129).find((c) => c.index === 0)).toMatchObject({ y2: 0 });
    expect(at(137).find((c) => c.index === 0)).toBeUndefined();
    expect(at(168)).toHaveLength(0);
    expect(at(229)).toHaveLength(0);
  });
});
